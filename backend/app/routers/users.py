from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.dependencies import get_db
from app.models.user import User
from app.models.content import Content

router = APIRouter(prefix="/users", tags=["Users"])

@router.get("/{user_id}/profile")
def get_user_profile(user_id: str, db: Session = Depends(get_db)):
    creator = db.query(User).filter(User.id == user_id, User.role == "creator").first()
    if not creator:
        raise HTTPException(status_code=404, detail="Creator not found")
        
    contents = db.query(Content).filter(Content.creator_id == user_id).order_by(Content.created_at.desc()).all()
    
    content_list = []
    for c in contents:
        content_list.append({
            "id": c.id,
            "title": c.title,
            "thumbnail_url": c.thumbnail_url,
            "is_premium": c.is_premium,
            "view_count": c.view_count,
            "created_at": c.created_at
        })
        
    return {
        "creator": {
            "id": creator.id,
            "full_name": creator.full_name,
            "email": creator.email,
            "avatar_url": creator.avatar_url,
            "bio": creator.bio if hasattr(creator, "bio") else ""
        },
        "content": content_list
    }
