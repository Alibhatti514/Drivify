import sys
sys.path.append('.')
from app.database import SessionLocal
from app.models import Rental
from app.schemas import RentalResponse

db = SessionLocal()
rentals = db.query(Rental).all()
for r in rentals:
    try:
        res = RentalResponse.from_orm(r)
        print(f"Rental {r.id} success")
    except Exception as e:
        print(f"Rental {r.id} failed: {e}")
