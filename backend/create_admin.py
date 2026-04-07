import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from app.database import SessionLocal
from app.models import User, RoleEnum
from app.services.auth_service import get_password_hash

def create_admin(name: str, email: str, password: str):
    db = SessionLocal()
    existing_admin = db.query(User).filter(User.email == email).first()
    if existing_admin:
        print(f"Admin with email {email} already exists!")
        return
        
    admin = User(
        name=name,
        email=email,
        password_hash=get_password_hash(password),
        role=RoleEnum.ADMIN,
        is_verified=True,
        is_active=True
    )
    db.add(admin)
    db.commit()
    db.refresh(admin)
    print(f"Admin user '{name}' created successfully with email '{email}'.")
    db.close()

if __name__ == "__main__":
    create_admin("Super Admin", "admin@drivify.com", "admin123")
