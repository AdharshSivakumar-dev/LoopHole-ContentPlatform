from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from app.dependencies import get_db, require_admin
from app.models.user import User
from app.models.content import Content
from app.models.subscription import Subscription

router = APIRouter(prefix="/admin", tags=["Admin"], dependencies=[Depends(require_admin)])

@router.get("/analytics/summary")
def get_summary(db: Session = Depends(get_db)):
    total_users = db.query(User).count()
    total_creators = db.query(User).filter(User.role == "creator").count()
    total_subscribers = db.query(User).filter(User.role == "subscriber").count()
    active_subscriptions = db.query(Subscription).filter(Subscription.status == "active").count()
    total_revenue = db.query(func.sum(Subscription.amount_paid)).scalar() or 0
    content_count = db.query(Content).count()
    blocked_users = db.query(User).filter(User.is_blocked == True).count()
    
    return {
        "total_users": total_users,
        "total_creators": total_creators,
        "total_subscribers": total_subscribers,
        "active_subscriptions": active_subscriptions,
        "total_revenue": total_revenue,
        "content_count": content_count,
        "blocked_users": blocked_users
    }

@router.get("/analytics/revenue")
def get_revenue(period: int = Query(30), db: Session = Depends(get_db)):
    start_date = datetime.utcnow() - timedelta(days=period)
    records = db.query(
        func.date(Subscription.created_at).label("date"),
        func.sum(Subscription.amount_paid).label("amount")
    ).filter(Subscription.created_at >= start_date).group_by(func.date(Subscription.created_at)).all()
    
    return [{"date": str(r.date), "amount": float(r.amount) if r.amount else 0} for r in records]

@router.get("/analytics/users")
def get_users_growth(period: int = Query(30), db: Session = Depends(get_db)):
    start_date = datetime.utcnow() - timedelta(days=period)
    records = db.query(
        func.date(User.created_at).label("date"),
        func.count(User.id).label("count")
    ).filter(User.created_at >= start_date).group_by(func.date(User.created_at)).all()
    
    return [{"date": str(r.date), "count": r.count} for r in records]

@router.get("/analytics/subscriptions")
def get_subs_analytics(db: Session = Depends(get_db)):
    active = db.query(Subscription).filter(Subscription.status == "active").count()
    expired = db.query(Subscription).filter(Subscription.status == "expired").count()
    cancelled = db.query(Subscription).filter(Subscription.status == "cancelled").count()
    
    # Pie chart data
    creators_stats = db.query(
        Subscription.creator_id,
        func.count(Subscription.id).label("subscriber_count"),
        func.sum(Subscription.amount_paid).label("revenue")
    ).group_by(Subscription.creator_id).all()
    
    pie_data = []
    for stat in creators_stats:
        c = db.query(User).filter(User.id == stat.creator_id).first()
        pie_data.append({
            "creator_name": c.full_name if c else "Unknown",
            "subscriber_count": stat.subscriber_count,
            "revenue": float(stat.revenue) if stat.revenue else 0
        })
        
    return {
        "breakdown": {"active": active, "expired": expired, "cancelled": cancelled},
        "pie_data": pie_data
    }

@router.get("/users")
def get_users(
    skip: int = Query(0), limit: int = Query(20), search: str = None, role: str = None,
    db: Session = Depends(get_db)
):
    q = db.query(User)
    if search:
        q = q.filter(User.email.ilike(f"%{search}%") | User.full_name.ilike(f"%{search}%"))
    if role:
        q = q.filter(User.role == role)
    items = q.order_by(User.created_at.desc()).offset(skip).limit(limit).all()
    return items

@router.patch("/users/{user_id}/block")
def toggle_block(user_id: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_blocked = not user.is_blocked
    db.commit()
    return {"detail": "User blocked status updated", "is_blocked": user.is_blocked}

@router.delete("/users/{user_id}")
def delete_user(user_id: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()
    return {"detail": "User deleted"}

@router.get("/content")
def get_all_content(
    skip: int = Query(0), limit: int = Query(20), search: str = None, creator_id: str = None,
    db: Session = Depends(get_db)
):
    q = db.query(Content)
    if search:
        q = q.filter(Content.title.ilike(f"%{search}%"))
    if creator_id:
        q = q.filter(Content.creator_id == creator_id)
    items = q.order_by(Content.created_at.desc()).offset(skip).limit(limit).all()
    return items

@router.delete("/content/{content_id}")
def delete_content_admin(content_id: str, db: Session = Depends(get_db)):
    c = db.query(Content).filter(Content.id == content_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Content not found")
    db.delete(c)
    db.commit()
    return {"detail": "Content deleted"}

@router.get("/subscriptions")
def get_all_subscriptions(skip: int = Query(0), limit: int = Query(20), status: str = None, db: Session = Depends(get_db)):
    q = db.query(Subscription)
    if status:
        q = q.filter(Subscription.status == status)
    items = q.order_by(Subscription.created_at.desc()).offset(skip).limit(limit).all()
    return items
