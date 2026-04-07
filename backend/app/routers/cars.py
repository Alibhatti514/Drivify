from fastapi import APIRouter, Depends, HTTPException, File, UploadFile, Form
from sqlalchemy.orm import Session
from typing import List, Optional
import uuid
import shutil
from pathlib import Path
from app.database import get_db
from app.models import Car, User, Rental, RentalStatusEnum
from app.schemas import CarResponse
from app.routers.deps import get_current_active_admin, get_current_active_user

router = APIRouter()

UPLOAD_DIR = Path("uploads/cars")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

@router.get("/", response_model=List[CarResponse])
def get_cars(db: Session = Depends(get_db)):
    return db.query(Car).all()

@router.post("/", response_model=CarResponse)
def create_car(
    model: str = Form(...),
    year: int = Form(...),
    category: str = Form(...),
    fuel_type: str = Form("Petrol"),
    location: str = Form(...),
    daily_rent: float = Form(...),
    quantity: int = Form(3),
    picture: UploadFile = File(...),
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_active_admin)
):
    file_extension = picture.filename.split(".")[-1]
    file_name = f"{uuid.uuid4()}.{file_extension}"
    file_path = UPLOAD_DIR / file_name
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(picture.file, buffer)
        
    picture_url = f"/static/uploads/cars/{file_name}"

    car = Car(
        model=model,
        year=year,
        category=category,
        fuel_type=fuel_type,
        location=location,
        daily_rent=daily_rent,
        quantity=quantity,
        picture=picture_url
    )
    db.add(car)
    db.commit()
    db.refresh(car)
    return car

@router.put("/{car_id}", response_model=CarResponse)
def update_car(
    car_id: int,
    model: Optional[str] = Form(None),
    year: Optional[int] = Form(None),
    category: Optional[str] = Form(None),
    fuel_type: Optional[str] = Form(None),
    location: Optional[str] = Form(None),
    daily_rent: Optional[float] = Form(None),
    quantity: Optional[int] = Form(None),
    picture: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_active_admin)
):
    car = db.query(Car).filter(Car.id == car_id).first()
    if not car:
        raise HTTPException(status_code=404, detail="Car not found")
        
    if model is not None: car.model = model
    if year is not None: car.year = year
    if category is not None: car.category = category
    if fuel_type is not None: car.fuel_type = fuel_type
    if location is not None: car.location = location
    if daily_rent is not None: car.daily_rent = daily_rent
    if quantity is not None: car.quantity = quantity
    
    if picture is not None:
        file_extension = picture.filename.split(".")[-1]
        file_name = f"{uuid.uuid4()}.{file_extension}"
        file_path = UPLOAD_DIR / file_name
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(picture.file, buffer)
            
        car.picture = f"/static/uploads/cars/{file_name}"
        
    db.add(car)
    db.commit()
    db.refresh(car)
    return car

@router.delete("/{car_id}")
def delete_car(car_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_admin)):
    car = db.query(Car).filter(Car.id == car_id).first()
    if not car:
        raise HTTPException(status_code=404, detail="Car not found")
        
    active_rentals = db.query(Rental).filter(Rental.car_id == car_id, Rental.status == RentalStatusEnum.ACTIVE).count()
    if active_rentals > 0:
        raise HTTPException(status_code=400, detail="Cannot delete a car with active rentals")
        
    db.delete(car)
    db.commit()
    return {"message": "Car deleted successfully"}
