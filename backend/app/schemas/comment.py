from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime


class CommentCreate(BaseModel):
    body: str


class CommentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    content_id: str
    user_id: str
    body: str
    created_at: datetime
    user_name: Optional[str] = None
    user_avatar: Optional[str] = None
