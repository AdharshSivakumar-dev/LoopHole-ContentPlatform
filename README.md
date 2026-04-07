<div align="center">

# LoopHole

A subscription-based content platform where creators publish premium content, subscribers pay to unlock it, and admins oversee everything.

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/Frontend-React_+_Vite-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://sqlite.org)
[![Stripe](https://img.shields.io/badge/Payments-Stripe-635BFF?style=flat-square&logo=stripe&logoColor=white)](https://stripe.com)

</div>

---

## Architecture

```
┌──────────────────────────────────────────────────────┐
│                  React Frontend (Vite)               │
│  Auth · Content Feed · Creator Dashboard ·          │
│  Subscriber Dashboard · Admin Panel · Stripe Flow   │
└─────────────────────┬────────────────────────────────┘
                      │  REST / JSON + JWT
┌─────────────────────▼────────────────────────────────┐
│                   FastAPI Backend                    │
│  /auth  /content  /subscriptions  /dashboard        │
│  /admin  /comments                                  │
│  JWT Auth · RBAC · SQLAlchemy ORM                   │
└──────────┬───────────────────────┬───────────────────┘
           │                       │
    ┌──────▼──────┐       ┌────────▼────────┐
    │   SQLite    │       │   Stripe API    │
    │  loophole   │       │  Checkout +     │
    │    .db      │       │  Webhooks       │
    └─────────────┘       └─────────────────┘
```

## Database Schema

```mermaid
erDiagram
    USERS {
        string id PK
        string full_name
        string email
        string hashed_pw
        string role
        boolean is_active
        boolean is_blocked
        datetime created_at
    }
    CONTENT {
        string id PK
        string creator_id FK
        string title
        string body
        string content_type
        boolean is_premium
        int view_count
        datetime created_at
    }
    SUBSCRIPTIONS {
        string id PK
        string subscriber_id FK
        string creator_id FK
        string stripe_session_id
        string status
        float amount_paid
        datetime start_date
        datetime expiry_date
    }
    COMMENTS {
        string id PK
        string content_id FK
        string user_id FK
        string body
        datetime created_at
    }

    USERS ||--o{ CONTENT : "creates"
    USERS ||--o{ SUBSCRIPTIONS : "subscribes"
    USERS ||--o{ SUBSCRIPTIONS : "receives"
    USERS ||--o{ COMMENTS : "writes"
    CONTENT ||--o{ COMMENTS : "has"
```

---

## Setup

### Requirements
- Python 3.10+
- Node.js 18+

### Backend
```bash
cd backend
python -m venv venv

# Windows: venv\Scripts\activate
# Mac/Linux: source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env        # fill in your values
python seed.py              # seed test data
uvicorn app.main:app --reload --port 8000
```
API docs available at `http://localhost:8000/docs`

### Frontend
```bash
cd frontend
npm install
cp .env.example .env        # set VITE_API_URL=http://localhost:8000
npm run dev
```
App available at `http://localhost:5173`

> SQLite database is created automatically on first boot — no database installation needed.

---

## Stripe Setup

1. Create a free account at [dashboard.stripe.com](https://dashboard.stripe.com) and enable **Test Mode**
2. Go to **Developers → API Keys** → copy the `sk_test_...` secret key
3. Go to **Product Catalog → Add Product** → create a price → copy the `price_...` ID
4. Install the [Stripe CLI](https://stripe.com/docs/stripe-cli) and run:
```bash
stripe listen --forward-to localhost:8000/subscriptions/webhook
```
5. Copy the `whsec_...` secret from the CLI output into `backend/.env`

---

## Environment Variables

**`backend/.env`**

| Variable | Value |
|---|---|
| `DATABASE_URL` | `sqlite:///./loophole.db` |
| `SECRET_KEY` | Any long random string |
| `STRIPE_SECRET_KEY` | `sk_test_...` from Stripe dashboard |
| `STRIPE_WEBHOOK_SECRET` | `whsec_...` from Stripe CLI |
| `STRIPE_PRICE_ID` | `price_...` from Stripe dashboard |
| `FRONTEND_URL` | `http://localhost:5173` |

**`frontend/.env`**

| Variable | Value |
|---|---|
| `VITE_API_URL` | `http://localhost:8000` |

---

## Test Credentials

Seeded by `seed.py` — ready to use immediately.

| Role | Email | Password |
|---|---|---|
| Admin | admin@loophole.com | admin@123 |
| Creator | marques@loophole.com | creator123 |
| Creator | arun@loophole.com | creator123 |
| Subscriber | walter@loophole.com | sub123 |
| Subscriber | jon@loophole.com | sub123 |

**Stripe test card:** `4242 4242 4242 4242` · Any future expiry · Any CVC

---

## API Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | — | Register a new user |
| POST | `/auth/login` | — | Login and receive JWT |
| GET | `/auth/me` | Any | Get current user |
| GET | `/content` | — | List all content |
| POST | `/content` | Creator | Create content |
| PUT | `/content/{id}` | Creator | Update content |
| DELETE | `/content/{id}` | Creator | Delete content |
| POST | `/subscriptions/create-session` | Any | Start Stripe checkout |
| POST | `/subscriptions/webhook` | — | Stripe webhook handler |
| GET | `/subscriptions/status` | Any | Get user subscriptions |
| GET | `/dashboard/creator` | Creator | Creator analytics |
| GET | `/dashboard/user` | Any | Subscriber dashboard |
| GET | `/admin/analytics/summary` | Admin | Platform summary |
| GET | `/admin/users` | Admin | All users |
| PATCH | `/admin/users/{id}/block` | Admin | Block/unblock user |
| DELETE | `/admin/users/{id}` | Admin | Delete user |
| GET | `/admin/content` | Admin | All content |
| DELETE | `/admin/content/{id}` | Admin | Remove content |
| GET | `/admin/subscriptions` | Admin | All subscriptions |