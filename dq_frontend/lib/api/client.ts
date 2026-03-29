import {
  type DomainId,
  type DomainNavigationResponse,
  type DomainOverviewResponse,
  type DomainSummary,
  type HealthResponse,
  type HistoricalCorrelationRequest,
  type HistoricalCorrelationResponse,
  type RelativeCorrelationRequest,
  type RelativeCorrelationResponse,
} from "@/lib/types/api";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = {
    "Content-Type": "application/json",
    ...(init?.headers ?? {}),
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    cache: "no-store",
    ...init,
    headers,
  });

  if (!response.ok) {
    throw new Error(`Request failed (${response.status}) at ${path}`);
  }

  return (await response.json()) as T;
}

export const apiClient = {
  health: () => request<HealthResponse>("/api/v1/health"),
  domains: () => request<DomainSummary[]>("/api/v1/domains"),
  navigation: (domainId: DomainId) =>
    request<DomainNavigationResponse>(`/api/v1/navigation/${domainId}`),
  overview: (domainId: DomainId) =>
    request<DomainOverviewResponse>(`/api/v1/analytics/${domainId}/overview`),
  relativeCorrelation: (payload: RelativeCorrelationRequest) =>
    request<RelativeCorrelationResponse>("/api/v1/relative/correlation", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  relativeCorrelationHistory: (payload: HistoricalCorrelationRequest) =>
    request<HistoricalCorrelationResponse>("/api/v1/relative/correlation-history", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
