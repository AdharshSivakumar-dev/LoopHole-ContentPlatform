from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional, List
from app.dependencies import get_db, get_current_user, get_optional_user, require_creator
from app.models.user import User
from app.models.content import Content
from app.schemas.content import ContentCreate, ContentUpdate, ContentOut
from app.services.access_service import can_access

router = APIRouter(prefix="/content", tags=["Content"])


def _content_to_out(c: Content, db: Session, user=None, check_access=True) -> ContentOut:
    creator = db.query(User).filter(User.id == c.creator_id).first()
    has_access = can_access(user, c, db) if check_access else True
    return ContentOut(
        id=c.id,
        creator_id=c.creator_id,
        title=c.title,
        description=c.description,
        body=c.body if has_access else None,
        content_type=c.content_type,
        is_premium=c.is_premium,
        thumbnail_url=c.thumbnail_url,
        view_count=c.view_count,
        created_at=c.created_at,
        updated_at=c.updated_at,
        creator_name=creator.full_name if creator else None,
        creator_avatar=creator.avatar_url if creator else None,
        is_locked=c.is_premium and not has_access,
    )


@router.post("", response_model=ContentOut)
def create_content(
    data: ContentCreate,
    user: User = Depends(require_creator),
    db: Session = Depends(get_db),
):
    content = Content(
        creator_id=user.id,
        title=data.title,
        description=data.description,
        body=data.body,
        content_type=data.content_type,
        is_premium=data.is_premium,
        thumbnail_url=data.thumbnail_url,
    )
    db.add(content)
    db.commit()
    db.refresh(content)
    return _content_to_out(content, db, user, check_access=False)


@router.get("", response_model=List[ContentOut])
def list_content(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    is_premium: Optional[bool] = None,
    creator_id: Optional[str] = None,
    user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    q = db.query(Content)
    if search:
        q = q.filter(Content.title.ilike(f"%{search}%"))
    if is_premium is not None:
        q = q.filter(Content.is_premium == is_premium)
    if creator_id is not None:
        q = q.filter(Content.creator_id == creator_id)
    q = q.order_by(Content.created_at.desc())
    items = q.offset(skip).limit(limit).all()
    return [_content_to_out(c, db, user) for c in items]


@router.get("/{content_id}", response_model=ContentOut)
def get_content(
    content_id: str,
    user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    content = db.query(Content).filter(Content.id == content_id).first()
    if not content:
        raise HTTPException(status_code=404, detail="Content not found")
    content.view_count += 1
    db.commit()
    db.refresh(content)
    return _content_to_out(content, db, user)


@router.put("/{content_id}", response_model=ContentOut)
def update_content(
    content_id: str,
    data: ContentUpdate,
    user: User = Depends(require_creator),
    db: Session = Depends(get_db),
):
    content = db.query(Content).filter(Content.id == content_id).first()
    if not content:
        raise HTTPException(status_code=404, detail="Content not found")
    if content.creator_id != user.id and user.role != "admin":
        raise HTTPException(status_code=403, detail="Not the content owner")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(content, field, value)
    db.commit()
    db.refresh(content)
    return _content_to_out(content, db, user, check_access=False)


@router.delete("/{content_id}")
def delete_content(
    content_id: str,
    user: User = Depends(require_creator),
    db: Session = Depends(get_db),
):
    content = db.query(Content).filter(Content.id == content_id).first()
    if not content:
        raise HTTPException(status_code=404, detail="Content not found")
    if content.creator_id != user.id and user.role != "admin":
        raise HTTPException(status_code=403, detail="Not the content owner")
    db.delete(content)
    db.commit()
    return {"detail": "Content deleted"}
