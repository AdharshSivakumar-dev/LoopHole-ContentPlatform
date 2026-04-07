from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.dependencies import get_db
from app.models.user import User
from app.models.content import Content
from app.models.subscription import Subscription

router = APIRouter(prefix="/creators", tags=["Creators"])

@router.get("/")
def get_all_creators(db: Session = Depends(get_db)):
    creators = db.query(User).filter(User.role == "creator").all()
    result = []
    for c in creators:
        content_count = db.query(Content).filter(Content.creator_id == c.id).count()
        subscriber_count = db.query(Subscription).filter(Subscription.creator_id == c.id, Subscription.status == "active").count()
        result.append({
            "id": c.id,
            "full_name": c.full_name,
            "avatar_url": c.avatar_url,
            "bio": c.bio,
            "content_count": content_count,
            "subscriber_count": subscriber_count
        })
    return result

@router.get("/{creator_id}")
def get_creator_profile(creator_id: str, db: Session = Depends(get_db)):
    c = db.query(User).filter(User.id == creator_id, User.role == "creator").first()
    if not c:
        raise HTTPException(status_code=404, detail="Creator not found")
        
    content_count = db.query(Content).filter(Content.creator_id == c.id).count()
    subscriber_count = db.query(Subscription).filter(Subscription.creator_id == c.id, Subscription.status == "active").count()
    
    return {
        "id": c.id,
        "full_name": c.full_name,
        "avatar_url": c.avatar_url,
        "bio": c.bio,
        "content_count": content_count,
        "subscriber_count": subscriber_count
    }
