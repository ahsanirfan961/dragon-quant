from datetime import datetime

from pydantic import BaseModel


class KPI(BaseModel):
    id: str
    label: str
    value: str
    change_pct: float


class SeriesPoint(BaseModel):
    timestamp: datetime
    value: float


class DomainOverviewResponse(BaseModel):
    domain_id: str
    generated_at: datetime
    kpis: list[KPI]
    series: list[SeriesPoint]
