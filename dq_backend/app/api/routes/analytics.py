from fastapi import APIRouter

from app.schemas.analytics import DomainOverviewResponse
from app.services.analytics_service import get_domain_overview

router = APIRouter(tags=["analytics"])


@router.get("/analytics/{domain_id}/overview", response_model=DomainOverviewResponse)
def get_overview(domain_id: str) -> DomainOverviewResponse:
    return get_domain_overview(domain_id)
