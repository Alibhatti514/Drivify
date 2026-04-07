from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from app.models import RoleEnum, PaymentMethodEnum, PaymentStatusEnum, RentalStatusEnum, NotificationTypeEnum

# Token
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[RoleEnum] = None

# User
class UserBase(BaseModel):
    name: str
    email: EmailStr

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(UserBase):
    id: int
    role: RoleEnum
    is_active: bool
    is_verified: bool
    profile_picture: Optional[str] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

# Car
class CarBase(BaseModel):
    model: str
    year: int
    category: str
    fuel_type: Optional[str] = "Petrol"
    picture: str
    location: str
    daily_rent: float
    quantity: int = 3

class CarCreate(CarBase):
    pass

class CarUpdate(BaseModel):
    model: Optional[str] = None
    year: Optional[int] = None
    category: Optional[str] = None
    fuel_type: Optional[str] = None
    picture: Optional[str] = None
    location: Optional[str] = None
    daily_rent: Optional[float] = None
    quantity: Optional[int] = None
    
class CarResponse(CarBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Rental
class RentalBase(BaseModel):
    car_id: Optional[int] = None
    start_date: datetime
    end_date: datetime
    payment_method: Optional[PaymentMethodEnum] = None

class RentalCreate(RentalBase):
    otp_code: str
    coupon_code: Optional[str] = None

class RentalResponse(RentalBase):
    id: int
    user_id: int
    days: Optional[int] = None
    total_cost: Optional[float] = None
    payment_status: Optional[PaymentStatusEnum] = None
    status: Optional[RentalStatusEnum] = None
    fine_amount: Optional[float] = 0.0
    created_at: datetime
    
    class Config:
        from_attributes = True

# Notification
class NotificationBase(BaseModel):
    message: str
    type: NotificationTypeEnum
    rental_id: Optional[int] = None
    is_read: bool = False

class NotificationCreate(NotificationBase):
    user_id: Optional[int] = None

class NotificationResponse(NotificationBase):
    id: int
    user_id: Optional[int] = None
    created_at: datetime
    
    class Config:
        from_attributes = True
