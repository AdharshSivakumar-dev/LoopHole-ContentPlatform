from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime


class ContentCreate(BaseModel):
    title: str
    description: Optional[str] = None
    body: Optional[str] = None
    content_type: str = "text"
    is_premium: bool = False
    thumbnail_url: Optional[str] = None


class ContentUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    body: Optional[str] = None
    content_type: Optional[str] = None
    is_premium: Optional[bool] = None
    thumbnail_url: Optional[str] = None


class ContentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    creator_id: str
    title: str
    description: Optional[str] = None
    body: Optional[str] = None
    content_type: str
    is_premium: bool
    thumbnail_url: Optional[str] = None
    view_count: int = 0
    created_at: datetime
    updated_at: Optional[datetime] = None
    creator_name: Optional[str] = None
    creator_avatar: Optional[str] = None
    is_locked: bool = False
