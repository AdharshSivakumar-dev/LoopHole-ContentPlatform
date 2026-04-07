from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional
from datetime import datetime


class RegisterIn(BaseModel):
    email: EmailStr
    password: str
    full_name: Optional[str] = None
    role: str = "subscriber"


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserOut"


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    email: str
    full_name: Optional[str] = None
    role: str
    is_active: bool
    is_blocked: bool = False
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
    created_at: datetime

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None
