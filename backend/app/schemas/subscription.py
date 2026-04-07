from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime


class CheckoutSessionOut(BaseModel):
    checkout_url: str


class CreateSessionIn(BaseModel):
    creator_id: str


class SubscriptionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    subscriber_id: str
    creator_id: str
    status: str
    start_date: datetime
    expiry_date: datetime
    stripe_session_id: Optional[str] = None
    amount_paid: Optional[float] = None
    currency: str = "usd"
    created_at: datetime
    creator_name: Optional[str] = None
    creator_avatar: Optional[str] = None
    subscriber_name: Optional[str] = None
    subscriber_email: Optional[str] = None
