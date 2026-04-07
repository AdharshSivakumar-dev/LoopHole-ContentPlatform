import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from app.database import Base, engine
from app.config import settings

from app.routers import auth, content, subscriptions, dashboard, admin, comments, users, creators
from app.exceptions import LoopHoleException

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables verified.")
    yield

# Create SQLite DB tables on load
Base.metadata.create_all(bind=engine)

app = FastAPI(title="LoopHole API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(content.router)
app.include_router(subscriptions.router)
app.include_router(dashboard.router)
app.include_router(admin.router)
app.include_router(comments.router)
app.include_router(users.router)
app.include_router(creators.router)

@app.exception_handler(LoopHoleException)
async def loophole_exception_handler(request: Request, exc: LoopHoleException):
    return JSONResponse(
        status_code=exc.status_code,
        content=exc.detail,
    )

@app.get("/health")
def health_check():
    return {"status": "ok"}
