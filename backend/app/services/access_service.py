from datetime import datetime
from sqlalchemy.orm import Session
from app.models.content import Content
from app.models.subscription import Subscription


def can_access(user, content: Content, db: Session) -> bool:
    if not content.is_premium:
        return True
    if user is None:
        return False
    if user.role == "admin":
        return True
    if user.id == content.creator_id:
        return True
    sub = db.query(Subscription).filter(
        Subscription.subscriber_id == user.id,
        Subscription.creator_id == content.creator_id,
        Subscription.status == "active",
        Subscription.expiry_date > datetime.utcnow()
    ).first()
    return sub is not None
