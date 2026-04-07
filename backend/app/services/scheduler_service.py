import random
import string
from datetime import datetime, timezone, timedelta
from app.database import SessionLocal
from app.models import Subscriber, Coupon
from app.services.email_service import send_recurring_promo_email
import asyncio

def generate_unique_coupon_code() -> str:
    # Example: DRIVE5-A9B3Z1
    suffix = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
    return f"DRIVE5-{suffix}"

async def run_promo_scanner():
    """
    Scans the subscribers and sends a newly generated 5% coupon
    if they haven't received one in the past 5 days.
    """
    db = SessionLocal()
    try:
        now = datetime.now(timezone.utc).replace(tzinfo=None)
        threshold_date = now - timedelta(days=5)
        
        # We need to find subscribers who:
        # 1. Have never received a promo (last_promo_sent_at IS NULL) and subscribed > 5 days ago (or we can just send it immediately, but safer to respect some boundary)
        # OR 2. Received it more than 5 days ago.
        # Actually, let's just trigger if last_promo_sent_at is NULL or < threshold_date.
        # But wait, if they literally just subscribed today, they get the WELCOME10 coupon immediately. 
        # We shouldn't bombard them. Let's assume if last_promo_sent_at is None, we check created_at.
        
        subscribers = db.query(Subscriber).all()
        for sub in subscribers:
            should_send = False
            
            if sub.last_promo_sent_at is None:
                if sub.created_at and sub.created_at < threshold_date:
                    should_send = True
            else:
                if sub.last_promo_sent_at < threshold_date:
                    should_send = True
                    
            if should_send:
                code = generate_unique_coupon_code()
                
                # Verify absolute uniqueness (extremely rare collision)
                while db.query(Coupon).filter(Coupon.code == code).first():
                    code = generate_unique_coupon_code()
                
                new_coupon = Coupon(
                    code=code,
                    discount_percent=5,
                    is_used=False,
                    subscriber_email=sub.email
                )
                
                db.add(new_coupon)
                sub.last_promo_sent_at = now
                
                db.commit()
                
                # Dispatch natively
                try:
                    await send_recurring_promo_email(sub.email, code)
                except Exception as e:
                    print(f"Failed to securely send promo email to {sub.email}: {e}")
                    
    except Exception as e:
        print(f"Fatal error securely scanning promo schedule: {e}")
    finally:
        db.close()
