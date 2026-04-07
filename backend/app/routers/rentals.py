from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from app.database import get_db
from app.models import Rental, Car, User, RentalStatusEnum, PaymentStatusEnum, Notification, NotificationTypeEnum, Coupon
from app.schemas import RentalCreate, RentalResponse
from app.routers.deps import get_current_active_user, get_current_active_admin
from app.services.invoice_service import generate_invoice_pdf
from app.services.email_service import send_invoice_email, send_fine_email
import math

router = APIRouter()

@router.post("/", response_model=RentalResponse)
async def rent_car(rental_in: RentalCreate, background_tasks: BackgroundTasks, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    # Check if car exists
    car = db.query(Car).filter(Car.id == rental_in.car_id).first()
    if not car:
        raise HTTPException(status_code=404, detail="Car not found")
        
    # Check if car is available (quantity > 0)
    if car.quantity <= 0:
        raise HTTPException(status_code=400, detail="Car is entirely out of stock")
        
    if not current_user.otp_code or current_user.otp_code != rental_in.otp_code:
        raise HTTPException(status_code=400, detail="Invalid checkout OTP code.")
        
    from datetime import timezone
    expires_at = current_user.otp_expires_at
    if expires_at and expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
        
    if not expires_at or expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Booking OTP time expired.")

    current_user.otp_code = None
    current_user.otp_expires_at = None

    start_date = rental_in.start_date.replace(tzinfo=None)
    end_date = rental_in.end_date.replace(tzinfo=None)
    
    if start_date >= end_date:
        raise HTTPException(status_code=400, detail="End date must be after start date")
        
    days = (end_date - start_date).days
    if days < 1:
        days = 1 # Minimum 1 day rental
        
    total_cost = days * car.daily_rent

    coupon_code = getattr(rental_in, 'coupon_code', None)
    if coupon_code == "WELCOME10":
        # Check explicit native coupon tracking
        existing_usage = db.query(Rental).filter(Rental.user_id == current_user.id, Rental.coupon_code == "WELCOME10").first()
        if existing_usage:
            raise HTTPException(status_code=400, detail="You have already utilized the 'WELCOME10' promo code. It can only be used once per user.")
            
        existing_rentals = db.query(Rental).filter(Rental.user_id == current_user.id).all()
        for r in existing_rentals:
            # Check legacy math markdown for older rentals that did not track coupon natively
            if not r.coupon_code:
                theoretical_cost = r.days * r.car.daily_rent if r.car else getattr(r, 'total_cost', 0)
                if r.total_cost < theoretical_cost:
                    raise HTTPException(status_code=400, detail="You have already utilized the 'WELCOME10' promo code. It can only be used once per user.")
        total_cost = total_cost * 0.90 # 10% off promotion
    elif coupon_code:
        # Explicit check for dynamically generated unique coupons
        db_coupon = db.query(Coupon).filter(Coupon.code == coupon_code).first()
        if not db_coupon:
            raise HTTPException(status_code=400, detail="Invalid coupon code.")
        if db_coupon.is_used:
            raise HTTPException(status_code=400, detail="This coupon code has strictly already been used.")
        if db_coupon.subscriber_email and db_coupon.subscriber_email != current_user.email:
            raise HTTPException(status_code=403, detail="This coupon belongs to a different subscripton email footprint.")
            
        discount_fraction = db_coupon.discount_percent / 100.0
        total_cost = total_cost * (1.0 - discount_fraction)
        
        # Enforce one-time use securely
        db_coupon.is_used = True
    
    rental = Rental(
        user_id=current_user.id,
        car_id=car.id,
        start_date=rental_in.start_date,
        end_date=rental_in.end_date,
        days=days,
        total_cost=total_cost,
        payment_method=rental_in.payment_method,
        payment_status=PaymentStatusEnum.PAID,
        status=RentalStatusEnum.PENDING_APPROVAL,
        fine_amount=0.0,
        coupon_code=coupon_code
    )
    
    # Deduct from global inventory
    car.quantity -= 1
    
    db.add(rental)
    db.flush()
    
    # Global Admin Alert
    admin_notif = Notification(
        user_id=None,
        rental_id=rental.id,
        message=f"New rental request pending for {car.model} by {current_user.name}.",
        type=NotificationTypeEnum.APPROVAL
    )
    db.add(admin_notif)
    db.commit()
    db.refresh(rental)
    
    return rental

@router.post("/{rental_id}/return", response_model=RentalResponse)
def return_car(rental_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    rental = db.query(Rental).filter(Rental.id == rental_id).first()
    if not rental:
        raise HTTPException(status_code=404, detail="Rental not found")
        
    if rental.user_id != current_user.id and current_user.role.value != "ADMIN":
        raise HTTPException(status_code=403, detail="Not authorized to return this rental")
        
    if rental.status == RentalStatusEnum.RETURNED:
        raise HTTPException(status_code=400, detail="Car is already returned")
        
    if rental.fine_amount and rental.fine_amount > 0:
        raise HTTPException(status_code=400, detail="Cannot return the vehicle. Please pay the active penalty fine first.")
        
    rental.status = RentalStatusEnum.RETURNED
    # Restock inventory natively
    if rental.car:
        rental.car.quantity += 1
        
    db.commit()
    db.refresh(rental)
    return rental

@router.get("/history", response_model=List[RentalResponse])
def get_rental_history(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    rentals = db.query(Rental).filter(Rental.user_id == current_user.id).all()
    return rentals

@router.get("/", response_model=List[RentalResponse])
def get_all_rentals(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_admin)):
    rentals = db.query(Rental).all()
    return rentals

@router.post("/check-fines")
def evaluate_overdue_fines(background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    from datetime import datetime, timezone
    rentals = db.query(Rental).filter(Rental.status.in_([RentalStatusEnum.ACTIVE])).all()
    for rental in rentals:
        now = datetime.now(timezone.utc).replace(tzinfo=None)
        if rental.end_date < now:
            # Overdue aggressively using raw hours/seconds converting to ceiling math
            days_overdue = max(1, math.ceil((now - rental.end_date).total_seconds() / 86400.0))
            if days_overdue > 0:
                fine = float(days_overdue * 2000.0)
                if rental.fine_amount != fine:
                    rental.fine_amount = fine
                    
                    notif = Notification(
                        user_id=rental.user_id,
                        rental_id=rental.id,
                        message=f"Fine Alert: Your {rental.car.model} is overdue by {days_overdue} days. A penalty of PKR {fine} has been issued.",
                        type=NotificationTypeEnum.FINE
                    )
                    db.add(notif)
                    background_tasks.add_task(send_fine_email, rental.user.email, rental.car.model, days_overdue, fine)
    db.commit()
    return {"message": "Fines scanned and securely updated."}

@router.post("/{rental_id}/approve", response_model=RentalResponse)
def approve_rental(rental_id: int, background_tasks: BackgroundTasks, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_admin)):
    rental = db.query(Rental).filter(Rental.id == rental_id).first()
    if not rental:
        raise HTTPException(status_code=404, detail="Rental not found.")
    if rental.status != RentalStatusEnum.PENDING_APPROVAL:
        raise HTTPException(status_code=400, detail="Rental is strictly not pending approval.")
    
    rental.status = RentalStatusEnum.ACTIVE
    
    notif = Notification(
        user_id=rental.user_id,
        rental_id=rental.id,
        message=f"Your rental request for the {rental.car.model} has been thoroughly APPROVED! You may check out the details.",
        type=NotificationTypeEnum.INFO
    )
    db.add(notif)
    db.commit()
    db.refresh(rental)

    # Generate Invoice and send email automatically during execution!
    pdf_bytes = generate_invoice_pdf(rental, rental.car, rental.user)
    
    invoice_date = rental.created_at.strftime('%Y-%m-%d') if rental.created_at else "N/A"
    safe_name = str(rental.user.name).replace(' ', '_')
    filename = f"{safe_name}_{invoice_date}.pdf"
    
    background_tasks.add_task(send_invoice_email, rental.user.email, pdf_bytes, filename)
    
    return rental

@router.post("/{rental_id}/pay-fine")
def pay_overdue_fine(rental_id: int, payload: dict, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    rental = db.query(Rental).filter(Rental.id == rental_id).first()
    if not rental:
        raise HTTPException(status_code=404, detail="Rental not found.")
    if rental.user_id != current_user.id and current_user.role.value != "ADMIN":
        raise HTTPException(status_code=403, detail="Unauthorised security intercept.")
    rental.fine_amount = 0.0
    
    # Strictly reset their overdue timer granting a 24-hour grace period to physically return the vehicle
    from datetime import datetime, timezone, timedelta
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    if rental.end_date < now:
        rental.end_date = now + timedelta(days=1)
    
    notif = Notification(
        user_id=rental.user_id,
        rental_id=rental.id,
        message=f"Penalty securely resolved via proxy dummy. You can now successfully physically return the {rental.car.model} anytime.",
        type=NotificationTypeEnum.INFO
    )
    db.add(notif)
    db.commit()
    return {"message": "Fine strictly paid and registered successfully."}

@router.post("/verify-coupon")
def verify_coupon(payload: dict, db: Session = Depends(get_db)):
    code = payload.get("coupon_code", "").strip().upper()
    if code == "WELCOME10":
        return {"valid": True, "discount_percent": 10}
        
    db_coupon = db.query(Coupon).filter(Coupon.code == code).first()
    if not db_coupon or db_coupon.is_used:
        raise HTTPException(status_code=400, detail="Invalid or expired coupon code.")
        
    return {"valid": True, "discount_percent": db_coupon.discount_percent}
