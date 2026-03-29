from fastapi import APIRouter, HTTPException, status

from app.schemas.relative import (
    HistoricalCorrelationRequest,
    HistoricalCorrelationResponse,
    RelativeCorrelationRequest,
    RelativeCorrelationResponse,
)
from app.services.relative_service import (
    build_historical_correlation_response,
    build_relative_correlation_response,
)

router = APIRouter(tags=["relative-analysis"])


@router.post("/relative/correlation", response_model=RelativeCorrelationResponse)
def correlation_matrix(payload: RelativeCorrelationRequest) -> RelativeCorrelationResponse:
    try:
        return build_relative_correlation_response(payload)
    except HTTPException:
        raise
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Unable to fetch correlation data from provider: {exc}",
        ) from exc


@router.post("/relative/correlation-history", response_model=HistoricalCorrelationResponse)
def correlation_history(payload: HistoricalCorrelationRequest) -> HistoricalCorrelationResponse:
    try:
        return build_historical_correlation_response(payload)
    except HTTPException:
        raise
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Unable to fetch correlation history from provider: {exc}",
        ) from exc
