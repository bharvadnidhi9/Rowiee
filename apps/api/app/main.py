from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.health import router as health_router
from app.api.auth import router as auth_router
from app.api.me import router as me_router
from app.api.library import router as library_router
from app.api.sources import router as sources_router
from app.api.ai import router as ai_router

app = FastAPI(title="ROWIEE API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router, tags=["health"])
app.include_router(auth_router)
app.include_router(me_router)
app.include_router(library_router)
app.include_router(sources_router)
app.include_router(ai_router)
