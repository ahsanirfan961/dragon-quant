from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status

from app.schemas.analytics import DomainOverviewResponse, KPI, SeriesPoint

BASELINE_KPIS: dict[str, list[KPI]] = {
    "portfolio": [
        KPI(id="nav", label="NAV", value="$12.4M", change_pct=1.8),
        KPI(id="var-1d", label="1D VaR", value="2.1%", change_pct=-0.2),
        KPI(id="gross-exposure", label="Gross Exposure", value="163%", change_pct=0.7),
    ],
    "onchain": [
        KPI(id="netflow", label="Exchange Netflow", value="-18.2K BTC", change_pct=-4.9),
        KPI(id="stablesupply", label="Stablecoin Supply", value="$156B", change_pct=0.9),
        KPI(id="active-addresses", label="Active Addresses", value="1.24M", change_pct=2.6),
    ],
    "macro": [
        KPI(id="global-m2-yoy", label="Global M2 YoY", value="3.7%", change_pct=0.4),
        KPI(id="dxy", label="DXY", value="103.2", change_pct=-0.6),
        KPI(id="ust10y", label="UST 10Y", value="4.18%", change_pct=0.3),
    ],
    "strategy": [
        KPI(id="sharpe", label="Research Sharpe", value="1.42", change_pct=0.1),
        KPI(id="hit-rate", label="Hit Rate", value="57.4%", change_pct=1.2),
        KPI(id="turnover", label="Turnover", value="34%", change_pct=-0.7),
    ],
}


def _build_series(seed: float) -> list[SeriesPoint]:
    now = datetime.now(timezone.utc)
    series: list[SeriesPoint] = []

    for offset in range(30, -1, -1):
        timestamp = now - timedelta(days=offset)
        wave = (30 - offset) * 0.16
        value = round(seed + wave + ((offset % 5) - 2) * 0.22, 3)
        series.append(SeriesPoint(timestamp=timestamp, value=value))

    return series


def get_domain_overview(domain_id: str) -> DomainOverviewResponse:
    kpis = BASELINE_KPIS.get(domain_id)
    if kpis is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Unknown domain '{domain_id}'.",
        )

    base_seed = {
        "portfolio": 98.4,
        "onchain": 71.6,
        "macro": 83.1,
        "strategy": 76.9,
    }[domain_id]

    return DomainOverviewResponse(
        domain_id=domain_id,
        generated_at=datetime.now(timezone.utc),
        kpis=kpis,
        series=_build_series(base_seed),
    )
