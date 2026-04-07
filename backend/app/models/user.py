import uuid
from datetime import datetime
from sqlalchemy import Column, String, Boolean, DateTime
from sqlalchemy.sql import func
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String(255), unique=True, nullable=False, index=True)
    hashed_pw = Column(String, nullable=False)
    full_name = Column(String(100), nullable=True)
    role = Column(String, nullable=False, default="subscriber")
    is_active = Column(Boolean, default=True)
    is_blocked = Column(Boolean, default=False)
    avatar_url = Column(String, nullable=True)
    bio = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
