from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.dependencies import get_db, get_current_user, require_creator
from app.models.user import User
from app.models.content import Content
from app.models.subscription import Subscription

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

from datetime import datetime, timedelta

@router.get("/creator")
def get_creator_dashboard(user: User = Depends(require_creator), db: Session = Depends(get_db)):
    subs_q = db.query(Subscription).filter(Subscription.creator_id == user.id, Subscription.status == "active")
    total_subscribers = subs_q.distinct(Subscription.subscriber_id).count()
    
    all_subs = subs_q.all()
    total_revenue = sum([s.amount_paid for s in all_subs])
    
    content_count = db.query(Content).filter(Content.creator_id == user.id).count()
    views_total = db.query(func.sum(Content.view_count)).filter(
        Content.creator_id == user.id
    ).scalar() or 0
    
    # Calculate past 7 days chart data
    today = datetime.utcnow().date()
    dates = [(today - timedelta(days=i)) for i in range(6, -1, -1)]
    
    chart_data = []
    for d in dates:
        day_str = d.strftime("%a")
        amount = sum([s.amount_paid for s in all_subs if s.created_at and s.created_at.date() == d])
        chart_data.append({"date": day_str, "amount": amount})
    
    recent_subs = subs_q.order_by(Subscription.created_at.desc()).limit(10).all()
    recent_sub_list = []
    for sub in recent_subs:
        subscriber = db.query(User).filter(User.id == sub.subscriber_id).first()
        recent_sub_list.append({
            "id": sub.id,
            "subscriber_id": sub.subscriber_id,
            "subscriber_name": subscriber.full_name if subscriber else "Unknown",
            "subscriber_email": subscriber.email if subscriber else "Unknown",
            "amount_paid": sub.amount_paid,
            "date": sub.created_at
        })
        
    return {
        "total_subscribers": total_subscribers,
        "total_revenue": total_revenue,
        "content_count": content_count,
        "views_total": views_total,
        "recent_subscriptions": recent_sub_list,
        "chart_data": chart_data
    }

@router.get("/user")
def get_user_dashboard(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    subs = db.query(Subscription).filter(Subscription.subscriber_id == user.id).order_by(Subscription.created_at.desc()).all()
    active_subs = [s for s in subs if s.status == "active"]
    
    active_subs_list = []
    for sub in active_subs:
        creator = db.query(User).filter(User.id == sub.creator_id).first()
        active_subs_list.append({
            "id": sub.id,
            "creator_id": sub.creator_id,
            "creator_name": creator.full_name if creator else "Unknown",
            "creator_avatar": creator.avatar_url if creator else None,
            "expiry_date": sub.expiry_date
        })
        
    accessible_content_count = 0
    for sub in active_subs:
        accessible_content_count += db.query(Content).filter(Content.creator_id == sub.creator_id, Content.is_premium == True).count()
        
    billing_history = [{
        "id": s.id,
        "creator_id": s.creator_id,
        "amount_paid": s.amount_paid,
        "date": s.created_at,
        "status": s.status
    } for s in subs]
    
    return {
        "active_subscriptions": active_subs_list,
        "accessible_content_count": accessible_content_count,
        "billing_history": billing_history
    }
