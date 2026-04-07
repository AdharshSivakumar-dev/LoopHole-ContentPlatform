import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey, Numeric, Index
from sqlalchemy.sql import func
from app.database import Base


class Subscription(Base):
    __tablename__ = "subscriptions"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    subscriber_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    creator_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    status = Column(String, default="active")
    start_date = Column(DateTime, nullable=False)
    expiry_date = Column(DateTime, nullable=False)
    stripe_session_id = Column(String, unique=True, nullable=True)
    stripe_customer_id = Column(String, nullable=True)
    amount_paid = Column(Numeric(10, 2), nullable=True)
    currency = Column(String(3), default="usd")
    created_at = Column(DateTime, default=datetime.utcnow)

    __table_args__ = (
        Index("ix_sub_subscriber_creator", "subscriber_id", "creator_id"),
        Index("ix_sub_status_expiry", "status", "expiry_date"),
    )
