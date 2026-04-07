from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
from app.dependencies import get_db, get_current_user
from app.models.user import User
from app.models.content import Content
from app.models.comment import Comment
from app.schemas.comment import CommentCreate, CommentOut

router = APIRouter(prefix="/content/{content_id}/comments", tags=["Comments"])

@router.post("", response_model=CommentOut)
def create_comment(
    content_id: str,
    data: CommentCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    content = db.query(Content).filter(Content.id == content_id).first()
    if not content:
        raise HTTPException(status_code=404, detail="Content not found")
        
    comment = Comment(
        content_id=content_id,
        user_id=user.id,
        body=data.body
    )
    db.add(comment)
    db.commit()
    db.refresh(comment)
    
    return CommentOut(
        id=comment.id,
        content_id=comment.content_id,
        user_id=comment.user_id,
        body=comment.body,
        created_at=comment.created_at,
        user_name=user.full_name,
        user_avatar=user.avatar_url
    )

@router.get("", response_model=List[CommentOut])
def get_comments(
    content_id: str,
    skip: int = Query(0),
    limit: int = Query(20),
    db: Session = Depends(get_db)
):
    comments = db.query(Comment).filter(Comment.content_id == content_id).order_by(Comment.created_at.desc()).offset(skip).limit(limit).all()
    result = []
    for c in comments:
        user = db.query(User).filter(User.id == c.user_id).first()
        result.append(CommentOut(
            id=c.id,
            content_id=c.content_id,
            user_id=c.user_id,
            body=c.body,
            created_at=c.created_at,
            user_name=user.full_name if user else "Unknown",
            user_avatar=user.avatar_url if user else None
        ))
    return result
