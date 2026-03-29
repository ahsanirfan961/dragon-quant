from fastapi import HTTPException, status

from app.schemas.navigation import DomainNavigationResponse, DomainSummary, SidebarItem, SidebarSection

DOMAINS: list[DomainSummary] = [
    DomainSummary(
        id="portfolio",
        label="Portfolio Management",
        description="Track exposures, allocations, and risk posture across portfolios.",
    ),
    DomainSummary(
        id="onchain",
        label="Crypto On-Chain Analysis",
        description="Monitor blockchain activity, exchange flows, and supply dynamics.",
    ),
    DomainSummary(
        id="macro",
        label="Macro Economic Analysis",
        description="Analyze macro liquidity, rates, FX, and regime signals.",
    ),
    DomainSummary(
        id="strategy",
        label="Strategy Development",
        description="Prototype and compare systematic strategies and signal stacks.",
    ),
]

SIDEBAR_SECTIONS: dict[str, list[SidebarSection]] = {
    "portfolio": [
        SidebarSection(
            id="exposure",
            label="Exposure",
            items=[
                SidebarItem(id="asset-allocation", label="Asset Allocation", description="Weighting by sleeve and mandate."),
                SidebarItem(id="factor-risk", label="Factor Risk", description="Style and macro factor concentration."),
            ],
        ),
        SidebarSection(
            id="performance",
            label="Performance",
            items=[
                SidebarItem(id="pnl-attribution", label="PnL Attribution", description="Return drivers by factor and instrument."),
                SidebarItem(id="drawdown-map", label="Drawdown Map", description="Peak-to-trough episodes and recovery profile."),
            ],
        ),
    ],
    "onchain": [
        SidebarSection(
            id="flows",
            label="Flows",
            items=[
                SidebarItem(id="exchange-netflow", label="Exchange Netflow", description="Net transfer flow into centralized venues."),
                SidebarItem(id="stablecoin-mint-burn", label="Stablecoin Mint/Burn", description="Supply expansion and contraction cadence."),
            ],
        ),
        SidebarSection(
            id="activity",
            label="Activity",
            items=[
                SidebarItem(id="active-addresses", label="Active Addresses", description="Address-level participation trend."),
                SidebarItem(id="fee-pressure", label="Fee Pressure", description="Demand stress from fee market behavior."),
            ],
        ),
    ],
    "macro": [
        SidebarSection(
            id="liquidity",
            label="Liquidity",
            items=[
                SidebarItem(id="global-m2", label="Global M2", description="Cross-region broad money growth and impulse."),
                SidebarItem(id="central-bank-balance-sheet", label="CB Balance Sheets", description="Liquidity injection and withdrawal signals."),
            ],
        ),
        SidebarSection(
            id="cross-market",
            label="Cross-Market",
            items=[
                SidebarItem(id="bond-term-structure", label="Bonds", description="Yield curve shape and duration pressure."),
                SidebarItem(id="dxy-correlation", label="DXY Correlations", description="Dollar strength linkage with risk assets."),
            ],
        ),
    ],
    "strategy": [
        SidebarSection(
            id="research",
            label="Research",
            items=[
                SidebarItem(id="signal-lab", label="Signal Lab", description="Evaluate candidate alpha features."),
                SidebarItem(id="feature-stability", label="Feature Stability", description="Decay and robustness diagnostics."),
            ],
        ),
        SidebarSection(
            id="deployment",
            label="Deployment",
            items=[
                SidebarItem(id="walk-forward", label="Walk Forward", description="Train-test regime rolling validation."),
                SidebarItem(id="risk-constraints", label="Risk Constraints", description="Leverage, concentration, and stop rules."),
            ],
        ),
    ],
}


def get_domains() -> list[DomainSummary]:
    return DOMAINS


def get_navigation_for_domain(domain_id: str) -> DomainNavigationResponse:
    sections = SIDEBAR_SECTIONS.get(domain_id)
    if sections is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Unknown domain '{domain_id}'.",
        )
    return DomainNavigationResponse(domain_id=domain_id, sections=sections)
