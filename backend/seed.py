import uuid
from datetime import datetime, timedelta
from app.database import SessionLocal, engine, Base
from app.models.user import User
from app.models.content import Content
from app.models.subscription import Subscription
from app.services.auth_service import hash_password

def seed_data():
    print("Creating tables...")
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()

    # Create Admin
    admin_id = str(uuid.uuid4())
    admin = db.query(User).filter(User.email == "admin@loophole.com").first()
    if not admin:
        admin = User(
            id=admin_id,
            email="admin@loophole.com",
            hashed_pw=hash_password("admin@123"),
            full_name="admin",
            role="admin",
            is_active=True
        )
        db.add(admin)

    # Create Creators
    mkbhd_id = str(uuid.uuid4())
    if not db.query(User).filter(User.email == "marques@loophole.com").first():
        mkbhd = User(
            id=mkbhd_id,
            email="marques@loophole.com",
            hashed_pw=hash_password("creator123"),
            full_name="MKBHD",
            role="creator",
            is_active=True,
            avatar_url="https://ui-avatars.com/api/?name=MKBHD&background=random"
        )
        db.add(mkbhd)
    else:
        mkbhd_id = db.query(User).filter(User.email == "marques@loophole.com").first().id

    mrwhosetheboss_id = str(uuid.uuid4())
    if not db.query(User).filter(User.email == "arun@loophole.com").first():
        arun = User(
            id=mrwhosetheboss_id,
            email="arun@loophole.com",
            hashed_pw=hash_password("creator123"),
            full_name="Mrwhosetheboss",
            role="creator",
            is_active=True,
            avatar_url="https://ui-avatars.com/api/?name=Mr&background=random"
        )
        db.add(arun)
    else:
        mrwhosetheboss_id = db.query(User).filter(User.email == "arun@loophole.com").first().id

    # Create Subscribers
    heisenberg_id = str(uuid.uuid4())
    if not db.query(User).filter(User.email == "walter@loophole.com").first():
        walter = User(
            id=heisenberg_id,
            email="walter@loophole.com",
            hashed_pw=hash_password("sub123"),
            full_name="Heisenberg",
            role="subscriber",
            is_active=True,
            avatar_url="https://ui-avatars.com/api/?name=Walter&background=random"
        )
        db.add(walter)
    else:
        heisenberg_id = db.query(User).filter(User.email == "walter@loophole.com").first().id

    jon_id = str(uuid.uuid4())
    if not db.query(User).filter(User.email == "jon@loophole.com").first():
        jon = User(
            id=jon_id,
            email="jon@loophole.com",
            hashed_pw=hash_password("sub123"),
            full_name="Jon Snow",
            role="subscriber",
            is_active=True,
            avatar_url="https://ui-avatars.com/api/?name=Jon&background=random"
        )
        db.add(jon)
    else:
        jon_id = db.query(User).filter(User.email == "jon@loophole.com").first().id

    db.commit()

    # Seed Content MKBHD
    if db.query(Content).filter(Content.creator_id == mkbhd_id).count() == 0:
        c1 = Content(
            id=str(uuid.uuid4()),
            creator_id=mkbhd_id,
            title="iPhone 16 Pro Max Review: The Truth!",
            description="Deep dive into the new camera system and battery life.",
            body="The new iPhone brings subtle but important changes. Mostly the action button logic... [Premium Content Hidden]",
            content_type="text",
            is_premium=True,
            view_count=1500,
            thumbnail_url="https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=600&auto=format&fit=crop"
        )
        c2 = Content(
            id=str(uuid.uuid4()),
            creator_id=mkbhd_id,
            title="My Desk Setup 2026",
            description="A free look into the gear I use everyday.",
            body="I have upgraded my monitors to the new Pro Display XDR... This is a free article for everyone to enjoy.",
            content_type="text",
            is_premium=False,
            view_count=3500,
            thumbnail_url="https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?q=80&w=600&auto=format&fit=crop"
        )
        db.add_all([c1, c2])

    # Seed Content Mrwhosetheboss
    if db.query(Content).filter(Content.creator_id == mrwhosetheboss_id).count() == 0:
        c3 = Content(
            id=str(uuid.uuid4()),
            creator_id=mrwhosetheboss_id,
            title="Samsung Galaxy S26 Ultra - What Went Wrong?",
            description="We test the 200x zoom and it's interesting.",
            body="So Samsung decided to remove the screen... just kidding. But seriously the AI features... [Premium Content Hidden]",
            content_type="text",
            is_premium=True,
            view_count=2100,
            thumbnail_url="https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?q=80&w=600&auto=format&fit=crop"
        )
        c4 = Content(
            id=str(uuid.uuid4()),
            creator_id=mrwhosetheboss_id,
            title="10 Gadgets under $50 that actually rock",
            description="Affordable tech you actually need.",
            body="Gadget 1: A smart mug heater. Gadget 2: A cable organizer...",
            content_type="text",
            is_premium=False,
            view_count=5500,
            thumbnail_url="https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=600&auto=format&fit=crop"
        )
        db.add_all([c3, c4])

    db.commit()

    # Seed Subscriptions
    # Heisenberg subscribes to MKBHD
    if db.query(Subscription).filter(Subscription.subscriber_id == heisenberg_id, Subscription.creator_id == mkbhd_id).count() == 0:
        sub1 = Subscription(
            id=str(uuid.uuid4()),
            subscriber_id=heisenberg_id,
            creator_id=mkbhd_id,
            status="active",
            start_date=datetime.utcnow() - timedelta(days=5),
            expiry_date=datetime.utcnow() + timedelta(days=25),
            stripe_session_id=str(uuid.uuid4()),
            amount_paid=9.99
        )
        db.add(sub1)

    # Adding mock subscriptions for MKBHD history matching last 7 days
    for i in range(1, 6):
        email = f"mocksub{i}@loophole.com"
        u = db.query(User).filter(User.email == email).first()
        if not u:
            sub_id = str(uuid.uuid4())
            u = User(
                id=sub_id,
                email=email,
                hashed_pw=hash_password("sub123"),
                full_name=f"Mock Sub {i}",
                role="subscriber",
                is_active=True
            )
            db.add(u)
            db.flush()
        else:
            sub_id = u.id
        
        # Add subscription if it doesn't exist
        if db.query(Subscription).filter(Subscription.subscriber_id == sub_id, Subscription.creator_id == mkbhd_id).count() == 0:
            days_ago = [1, 2, 2, 4, 6]
            sub_mock = Subscription(
                id=str(uuid.uuid4()),
                subscriber_id=sub_id,
                creator_id=mkbhd_id,
                status="active",
                start_date=datetime.utcnow() - timedelta(days=days_ago[i-1]),
                expiry_date=datetime.utcnow() + timedelta(days=30-days_ago[i-1]),
                stripe_session_id=str(uuid.uuid4()),
                amount_paid=9.99
            )
            db.add(sub_mock)

    # Jon Snow subscribes to Mrwhosetheboss
    if db.query(Subscription).filter(Subscription.subscriber_id == jon_id, Subscription.creator_id == mrwhosetheboss_id).count() == 0:
        sub2 = Subscription(
            id=str(uuid.uuid4()),
            subscriber_id=jon_id,
            creator_id=mrwhosetheboss_id,
            status="active",
            start_date=datetime.utcnow() - timedelta(days=15),
            expiry_date=datetime.utcnow() + timedelta(days=15),
            stripe_session_id=str(uuid.uuid4()),
            amount_paid=9.99
        )
        db.add(sub2)

    db.commit()

    # Seed Comments
    from app.models.comment import Comment
    if db.query(Comment).count() == 0:
        comm1 = Comment(
            id=str(uuid.uuid4()),
            content_id=c1.id,
            user_id=walter.id,
            body="Best review of the Pro Max yet! Thanks for sharing.",
            created_at=datetime.utcnow() - timedelta(days=2)
        )
        comm2 = Comment(
            id=str(uuid.uuid4()),
            content_id=c2.id,
            user_id=jon.id,
            body="That display looks incredibly sharp.",
            created_at=datetime.utcnow() - timedelta(days=1)
        )
        comm3 = Comment(
            id=str(uuid.uuid4()),
            content_id=c3.id,
            user_id=jon.id,
            body="I had the same issue with the zoom quality.",
            created_at=datetime.utcnow() - timedelta(hours=5)
        )
        db.add_all([comm1, comm2, comm3])
        db.commit()

    print("Database seeded successfully with Users, Creators, Content, Subscriptions, and Comments.")
    db.close()

if __name__ == "__main__":
    seed_data()
