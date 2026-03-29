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
