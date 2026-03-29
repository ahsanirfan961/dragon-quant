import {
  type DomainId,
  type DomainNavigationResponse,
  type DomainOverviewResponse,
  type DomainSummary,
  type HealthResponse,
} from "@/lib/types/api";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000";

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
    },
    cache: "no-store",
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
};
