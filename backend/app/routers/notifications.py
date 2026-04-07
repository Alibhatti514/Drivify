from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import Notification, User, RoleEnum
from app.schemas import NotificationResponse
from app.routers.deps import get_current_active_user, get_current_active_admin

router = APIRouter()

@router.get("/", response_model=List[NotificationResponse])
def get_notifications(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    if current_user.role == RoleEnum.ADMIN:
        # Admins see global alerts (user_id=None) OR their own
        notifications = db.query(Notification).filter(
            (Notification.user_id == current_user.id) | (Notification.user_id.is_(None))
        ).order_by(Notification.created_at.desc()).all()
    else:
        notifications = db.query(Notification).filter(
            Notification.user_id == current_user.id
        ).order_by(Notification.created_at.desc()).all()
    return notifications

@router.put("/{notification_id}/read")
def mark_read(notification_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    notification = db.query(Notification).filter(Notification.id == notification_id).first()
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")
        
    if notification.user_id is not None and notification.user_id != current_user.id and current_user.role != RoleEnum.ADMIN:
        raise HTTPException(status_code=403, detail="Not authorized")
        
    notification.is_read = True
    db.commit()
    return {"message": "Marked as read"}

@router.delete("/clear-read")
def clear_read_notifications(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    if current_user.role == RoleEnum.ADMIN:
        db.query(Notification).filter(
            ((Notification.user_id == current_user.id) | (Notification.user_id.is_(None))) & (Notification.is_read == True)
        ).delete(synchronize_session=False)
    else:
        db.query(Notification).filter(
            (Notification.user_id == current_user.id) & (Notification.is_read == True)
        ).delete(synchronize_session=False)
    db.commit()
    return {"message": "Read notifications cleared successfully"}
