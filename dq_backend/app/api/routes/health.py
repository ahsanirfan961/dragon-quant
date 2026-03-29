from datetime import datetime, timezone

from fastapi import APIRouter

from app.core.settings import settings
from app.schemas.health import HealthResponse

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    return HealthResponse(
        service=settings.app_name,
        status="ok",
        environment=settings.environment,
        timestamp=datetime.now(timezone.utc),
    )
