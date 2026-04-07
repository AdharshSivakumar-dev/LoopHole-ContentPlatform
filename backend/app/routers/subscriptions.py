from fastapi import APIRouter, Depends, Request, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Dict, Any
from app.dependencies import get_db, get_current_user
from app.models.user import User
from app.models.subscription import Subscription
from app.services.stripe_service import create_checkout_session, handle_webhook

router = APIRouter(prefix="/subscriptions", tags=["Subscriptions"])

class SessionCreate(BaseModel):
    creator_id: str

@router.post("/create-session")
def create_session(data: SessionCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if user.id == data.creator_id:
        raise HTTPException(status_code=400, detail="You cannot subscribe to yourself.")
        
    existing_sub = db.query(Subscription).filter(
        Subscription.subscriber_id == user.id,
        Subscription.creator_id == data.creator_id,
        Subscription.status == "active"
    ).first()
    if existing_sub:
        raise HTTPException(status_code=400, detail="You already have an active subscription to this creator.")

    session = create_checkout_session(user.id, data.creator_id, db)
    return {"checkout_url": session.url}

@router.post("/webhook")
async def stripe_webhook(request: Request, db: Session = Depends(get_db)):
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")
    if not sig_header:
        raise HTTPException(status_code=400, detail="Missing signature")
    return handle_webhook(payload, sig_header, db)

@router.get("/status")
def get_status(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    subs = db.query(Subscription).filter(Subscription.subscriber_id == user.id).all()
    result = []
    for sub in subs:
        creator = db.query(User).filter(User.id == sub.creator_id).first()
        result.append({
            "id": sub.id,
            "creator_id": sub.creator_id,
            "creator_name": creator.full_name if creator else "Unknown",
            "creator_avatar": creator.avatar_url if creator else None,
            "status": sub.status,
            "start_date": sub.start_date,
            "expiry_date": sub.expiry_date,
            "amount_paid": sub.amount_paid,
            "currency": sub.currency
        })
    return result

@router.post("/{subscription_id}/cancel")
def cancel_subscription(subscription_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    sub = db.query(Subscription).filter(Subscription.id == subscription_id, Subscription.subscriber_id == user.id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="Subscription not found")
        
    sub.status = "canceled"
    db.commit()
    return {"message": "Subscription canceled successfully."}
