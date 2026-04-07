from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Subscriber
from app.schemas import UserCreate, UserResponse, Token, UserLogin
from app.services.auth_service import get_password_hash, verify_password, create_access_token
from app.services.email_service import send_verification_email, send_forgot_password_email
from app.core.config import settings
from jose import jwt
from datetime import timedelta, timezone, datetime
import random
from pydantic import BaseModel
from app.routers.deps import get_current_active_user
from app.services.email_service import send_verification_email, send_forgot_password_email, send_otp_email, send_booking_otp_email, send_subscription_email

class SubscribeRequest(BaseModel):
    email: str

class ResendVerification(BaseModel):
    email: str

router = APIRouter()

@router.post("/signup", response_model=UserResponse)
async def signup(user_in: UserCreate, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == user_in.email).first()
    print(user)
    if user:
        if user.is_verified:
            raise HTTPException(
                status_code=400,
                detail="The user with this email already exists in the system.",
            )
        else:
            user.name = user_in.name
            user.password_hash = get_password_hash(user_in.password)
            db.commit()
            db.refresh(user)
    else:
        user = User(
            name=user_in.name,
            email=user_in.email,
            password_hash=get_password_hash(user_in.password),
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    
    # Send verification email securely
    token_data = {"sub": str(user.id), "type": "verify"}
    verify_token = create_access_token(data=token_data, expires_delta=timedelta(minutes=5))
    background_tasks.add_task(send_verification_email, user.email, verify_token)
    
    return user

@router.post("/login", response_model=Token)
def login(login_data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == login_data.email).first()
    if not user or not verify_password(login_data.password, user.password_hash):
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    if not user.is_verified:
        raise HTTPException(status_code=400, detail="Email not verified")
    
    access_token = create_access_token(data={"sub": str(user.id), "role": user.role.value})
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/verify/{token}")
def verify_email(token: str, db: Session = Depends(get_db)):
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id = payload.get("sub")
        token_type = payload.get("type")
        if token_type != "verify":
            raise HTTPException(status_code=400, detail="Invalid token type")
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid or expired token")
        
    user = db.query(User).filter(User.id == int(user_id)).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    user.is_verified = True
    db.commit()
    return {"message": "Email verified successfully"}

@router.post("/forgot-password")
async def forgot_password(email: str, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email).first()
    if user:
        import string
        import random
        from datetime import datetime, timezone, timedelta
        
        reset_token = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
        user.reset_token = reset_token
        user.reset_token_expires_at = datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(minutes=15)
        db.commit()
        
        background_tasks.add_task(send_forgot_password_email, user.email, reset_token)
    # Return 200 regardless of whether user exists for security
    return {"message": "If that email exists, a reset link has been sent"}

@router.post("/reset-password")
def reset_password(token: str, new_password: str, db: Session = Depends(get_db)):
    from datetime import datetime, timezone
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    
    user = db.query(User).filter(
        User.reset_token == token.upper(),
        User.reset_token_expires_at >= now
    ).first()
    
    if not user:
        raise HTTPException(status_code=400, detail="Invalid or expired reset token")
        
    user.password_hash = get_password_hash(new_password)
    user.reset_token = None
    user.reset_token_expires_at = None
    db.commit()
    return {"message": "Password updated successfully"}

@router.post("/resend-verification")
async def resend_verification(request: ResendVerification, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == request.email).first()
    if not user:
        return {"message": "If the email is registered, a new verification link was sent."}
    if user.is_verified:
        raise HTTPException(status_code=400, detail="Account already verified.")
    
    token_data = {"sub": str(user.id), "type": "verify"}
    verify_token = create_access_token(data=token_data, expires_delta=timedelta(minutes=5))
    background_tasks.add_task(send_verification_email, user.email, verify_token)
    return {"message": "Verification email resent successfully."}

@router.post("/request-profile-otp")
async def request_profile_otp(background_tasks: BackgroundTasks, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    otp = str(random.randint(100000, 999999))
    current_user.otp_code = otp
    current_user.otp_expires_at = datetime.now(timezone.utc) + timedelta(minutes=1)
    db.commit()
    
    background_tasks.add_task(send_otp_email, current_user.email, otp)
    return {"message": "OTP dispatched."}

@router.post("/request-booking-otp")
async def request_booking_otp(background_tasks: BackgroundTasks, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    otp = str(random.randint(100000, 999999))
    current_user.otp_code = otp
    current_user.otp_expires_at = datetime.now(timezone.utc) + timedelta(minutes=1)
    db.commit()
    
    background_tasks.add_task(send_booking_otp_email, current_user.email, otp)
    return {"message": "Booking OTP dispatched."}

@router.post("/subscribe")
async def subscribe_newsletter(request: SubscribeRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    subscriber = db.query(Subscriber).filter(Subscriber.email == request.email).first()
    if not subscriber:
        new_sub = Subscriber(email=request.email)
        db.add(new_sub)
        db.commit()
        
    # Triggers strictly the Support Configuration email securely 
    background_tasks.add_task(send_subscription_email, request.email)
    return {"message": "Successfully subscribed to Drivify Newsletters."}
