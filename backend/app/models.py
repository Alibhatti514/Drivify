from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, DateTime, Enum
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
import enum
from app.database import Base

class RoleEnum(str, enum.Enum):
    ADMIN = 'ADMIN'
    USER = 'USER'

class PaymentMethodEnum(str, enum.Enum):
    CARD = 'CARD'
    CASH = 'CASH'
    WALLET = 'WALLET'

class PaymentStatusEnum(str, enum.Enum):
    PAID = 'PAID'

class RentalStatusEnum(str, enum.Enum):
    PENDING_APPROVAL = 'PENDING_APPROVAL'
    ACTIVE = 'ACTIVE'
    RETURNED = 'RETURNED'

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    password_hash = Column(String)
    role = Column(Enum(RoleEnum), default=RoleEnum.USER)
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    profile_picture = Column(String, nullable=True)
    otp_code = Column(String, nullable=True)
    otp_expires_at = Column(DateTime, nullable=True)
    reset_token = Column(String, nullable=True)
    reset_token_expires_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    
    rentals = relationship("Rental", back_populates="user")
    notifications = relationship("Notification", back_populates="user")

class NotificationTypeEnum(str, enum.Enum):
    INFO = 'INFO'
    APPROVAL = 'APPROVAL'
    FINE = 'FINE'

class Notification(Base):
    __tablename__ = "notifications"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True) # Nullable for massive global Admin announcements optionally
    rental_id = Column(Integer, ForeignKey("rentals.id"), nullable=True) # Pin to exact car request securely
    message = Column(String)
    type = Column(Enum(NotificationTypeEnum), default=NotificationTypeEnum.INFO)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    
    user = relationship("User", back_populates="notifications")
    rental = relationship("Rental")

class Car(Base):
    __tablename__ = "cars"
    
    id = Column(Integer, primary_key=True, index=True)
    model = Column(String, index=True)
    year = Column(Integer)
    category = Column(String)
    fuel_type = Column(String, default='Petrol')
    picture = Column(String)
    location = Column(String)
    daily_rent = Column(Float)
    quantity = Column(Integer, default=3, server_default='3')
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
    
    rentals = relationship("Rental", back_populates="car")

class Rental(Base):
    __tablename__ = "rentals"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    car_id = Column(Integer, ForeignKey("cars.id"))
    start_date = Column(DateTime)
    end_date = Column(DateTime)
    days = Column(Integer)
    total_cost = Column(Float)
    payment_method = Column(Enum(PaymentMethodEnum))
    payment_status = Column(Enum(PaymentStatusEnum))
    status = Column(Enum(RentalStatusEnum), default=RentalStatusEnum.PENDING_APPROVAL)
    fine_amount = Column(Float, default=0.0)
    coupon_code = Column(String, nullable=True) # Tracks coupon usage per rental
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    
    user = relationship("User", back_populates="rentals")
    car = relationship("Car", back_populates="rentals")

class Subscriber(Base):
    __tablename__ = "subscribers"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    last_promo_sent_at = Column(DateTime, nullable=True) # Tracks when 5% was last sent
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class Coupon(Base):
    __tablename__ = "coupons"
    
    id = Column(Integer, primary_key=True, index=True)
    code = Column(String, unique=True, index=True)
    discount_percent = Column(Integer, default=5)
    is_used = Column(Boolean, default=False)
    subscriber_email = Column(String, ForeignKey("subscribers.email"))
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    
    subscriber = relationship("Subscriber")
