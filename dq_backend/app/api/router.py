from fastapi import APIRouter

from app.api.routes.analytics import router as analytics_router
from app.api.routes.health import router as health_router
from app.api.routes.navigation import router as navigation_router
from app.api.routes.relative import router as relative_router

api_router = APIRouter()
api_router.include_router(health_router)
api_router.include_router(navigation_router)
api_router.include_router(analytics_router)
api_router.include_router(relative_router)
