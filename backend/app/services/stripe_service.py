import stripe
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.config import settings
from app.models.subscription import Subscription

stripe.api_key = settings.STRIPE_SECRET_KEY


def create_checkout_session(subscriber_id: str, creator_id: str, db: Session):
    is_placeholder = not settings.STRIPE_PRICE_ID or settings.STRIPE_PRICE_ID == "price_placeholder"
    
    line_item = {}
    if is_placeholder:
        line_item = {
            "price_data": {
                "currency": "inr",
                "product_data": {
                    "name": "LoopHole Premium Subscription",
                    "description": "30 days of unlimited access to premium content.",
                },
                "unit_amount": 99900, # 999.00 INR
            },
            "quantity": 1,
        }
    else:
        line_item = {"price": settings.STRIPE_PRICE_ID, "quantity": 1}

    session = stripe.checkout.Session.create(
        mode="payment",
        line_items=[line_item],
        success_url=f"{settings.FRONTEND_URL}/payment/success?session_id={{CHECKOUT_SESSION_ID}}",
        cancel_url=f"{settings.FRONTEND_URL}/payment/cancel",
        metadata={"subscriber_id": subscriber_id, "creator_id": creator_id},
    )
    return session


def handle_webhook(payload: bytes, sig_header: str, db: Session):
    try:
        event = stripe.Webhook.construct_event(payload, sig_header, settings.STRIPE_WEBHOOK_SECRET)
    except (ValueError, stripe.error.SignatureVerificationError):
        raise Exception("Invalid webhook signature")

    if event["type"] == "checkout.session.completed":
        session = event["data"]["object"]
        
        # Safely extract session ID and metadata
        session_id = getattr(session, "id", None)
        meta = getattr(session, "metadata", {})
        
        # In modern Stripe SDK (v8+), Metadata objects do NOT have .get()
        subscriber_id = getattr(meta, "subscriber_id", None)
        creator_id = getattr(meta, "creator_id", None)

        if session_id and subscriber_id and creator_id:
            existing = db.query(Subscription).filter(
                Subscription.stripe_session_id == session_id
            ).first()
            if not existing:
                sub = Subscription(
                    subscriber_id=subscriber_id,
                    creator_id=creator_id,
                    status="active",
                    start_date=datetime.utcnow(),
                    expiry_date=datetime.utcnow() + timedelta(days=30),
                    stripe_session_id=session_id,
                    stripe_customer_id=getattr(session, "customer", None),
                    amount_paid=(getattr(session, "amount_total", 0) / 100),
                    currency=getattr(session, "currency", "usd"),
                )
                db.add(sub)
                db.commit()

    return {"received": True}
