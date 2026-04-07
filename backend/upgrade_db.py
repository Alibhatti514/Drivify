import psycopg2
from app.core.config import settings
from app.database import Base, engine

from app import models

print("Creating new metadata tables dynamically...")
Base.metadata.create_all(bind=engine)

print("Connecting explicitly for ALTER modifications")
conn = psycopg2.connect(settings.DATABASE_URL)
conn.autocommit = True
cur = conn.cursor()

try:
    print("Injecting PENDING_APPROVAL into ENUM...")
    cur.execute("ALTER TYPE rentalstatusenum ADD VALUE 'PENDING_APPROVAL';")
    print("Success Enum!")
except Exception as e:
    print(e)
    
try:
    print("Appending fine_amount column into Rentals...")
    cur.execute("ALTER TABLE rentals ADD COLUMN fine_amount FLOAT DEFAULT 0.0;")
    print("Success Column!")
except Exception as e:
    print(e)

print("Database Upgrade Operations Complete!")
