export type DomainId = "portfolio" | "onchain" | "macro" | "strategy";

export interface DomainSummary {
  id: DomainId;
  label: string;
  description: string;
}

export interface SidebarItem {
  id: string;
  label: string;
  description: string;
}

export interface SidebarSection {
  id: string;
  label: string;
  items: SidebarItem[];
}

export interface DomainNavigationResponse {
  domain_id: DomainId;
  sections: SidebarSection[];
}

export interface KPI {
  id: string;
  label: string;
  value: string;
  change_pct: number;
}

export interface SeriesPoint {
  timestamp: string;
  value: number;
}

export interface DomainOverviewResponse {
  domain_id: DomainId;
  generated_at: string;
  kpis: KPI[];
  series: SeriesPoint[];
}

export interface HealthResponse {
  service: string;
  status: string;
  environment: string;
  timestamp: string;
}

export interface RelativeCorrelationRequest {
  base_asset: string;
  target_assets: string[];
  windows: number[];
}

export interface RelativeCorrelationWindowValue {
  window: number;
  value: number | null;
}

export interface RelativeCorrelationRow {
  asset: string;
  latest_date: string | null;
  correlations: RelativeCorrelationWindowValue[];
  error: string | null;
}

export interface RelativeCorrelationResponse {
  base_asset: string;
  windows: number[];
  generated_at: string;
  rows: RelativeCorrelationRow[];
}

export interface HistoricalCorrelationRequest {
  base_asset: string;
  target_asset: string;
  window: number;
  period?: "6mo" | "1y" | "2y" | "5y" | "10y" | "max";
}

export interface HistoricalCorrelationPoint {
  timestamp: string;
  value: number;
}

export interface HistoricalCorrelationResponse {
  base_asset: string;
  target_asset: string;
  window: number;
  generated_at: string;
  points: HistoricalCorrelationPoint[];
  error: string | null;
}
