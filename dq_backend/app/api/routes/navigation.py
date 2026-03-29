from fastapi import APIRouter

from app.schemas.navigation import DomainNavigationResponse, DomainSummary
from app.services.navigation_service import get_domains, get_navigation_for_domain

router = APIRouter(tags=["navigation"])


@router.get("/domains", response_model=list[DomainSummary])
def list_domains() -> list[DomainSummary]:
    return get_domains()


@router.get("/navigation/{domain_id}", response_model=DomainNavigationResponse)
def get_domain_navigation(domain_id: str) -> DomainNavigationResponse:
    return get_navigation_for_domain(domain_id)
