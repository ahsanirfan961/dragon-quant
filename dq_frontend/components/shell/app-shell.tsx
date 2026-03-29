"use client";

import { useEffect, useMemo, useState } from "react";

import { apiClient } from "@/lib/api/client";
import type {
  DomainId,
  DomainNavigationResponse,
  DomainOverviewResponse,
  DomainSummary,
} from "@/lib/types/api";
import { DomainOverview } from "@/components/shell/domain-overview";
import { DomainSidebar } from "@/components/shell/domain-sidebar";
import { TopAppBar } from "@/components/shell/top-app-bar";

export function AppShell() {
  const [domains, setDomains] = useState<DomainSummary[]>([]);
  const [activeDomainId, setActiveDomainId] = useState<DomainId | null>(null);
  const [navigation, setNavigation] = useState<DomainNavigationResponse | null>(null);
  const [overview, setOverview] = useState<DomainOverviewResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function bootstrap() {
      try {
        const domainList = await apiClient.domains();
        if (!isMounted) {
          return;
        }

        setDomains(domainList);
        setActiveDomainId(domainList[0]?.id ?? null);
      } catch (error) {
        if (!isMounted) {
          return;
        }
        setErrorMessage(error instanceof Error ? error.message : "Failed to load domains.");
      }
    }

    void bootstrap();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!activeDomainId) {
      setIsLoading(false);
      return;
    }

    const selectedDomain = activeDomainId;

    let isMounted = true;
    setIsLoading(true);
    setErrorMessage(null);

    async function loadDomainData() {
      try {
        const [nav, domainOverview] = await Promise.all([
          apiClient.navigation(selectedDomain),
          apiClient.overview(selectedDomain),
        ]);

        if (!isMounted) {
          return;
        }

        setNavigation(nav);
        setOverview(domainOverview);
      } catch (error) {
        if (!isMounted) {
          return;
        }
        setErrorMessage(
          error instanceof Error ? error.message : "Failed to load domain dataset.",
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadDomainData();

    return () => {
      isMounted = false;
    };
  }, [activeDomainId]);

  const activeDomain = useMemo(
    () => domains.find((domain) => domain.id === activeDomainId),
    [domains, activeDomainId],
  );

  return (
    <div className="flex min-h-screen flex-col bg-[radial-gradient(circle_at_top,#1b2b45_0%,#0a101c_45%,#070b14_100%)] text-slate-100">
      <TopAppBar
        domains={domains}
        activeDomainId={activeDomainId ?? ""}
        onDomainSelect={setActiveDomainId}
      />

      <main className="mx-auto flex w-full max-w-[1500px] flex-1 flex-col lg:flex-row">
        <DomainSidebar
          domainLabel={activeDomain?.label ?? "Loading"}
          sections={navigation?.sections ?? []}
        />

        <section className="flex-1 p-4 sm:p-6">
          {errorMessage ? (
            <article className="rounded-xl border border-rose-500/40 bg-rose-900/20 p-4 text-sm text-rose-100">
              <h2 className="text-base font-semibold">Data connection issue</h2>
              <p className="mt-1">{errorMessage}</p>
              <p className="mt-3 text-rose-100/80">
                Ensure the backend is running at the URL configured by NEXT_PUBLIC_API_BASE_URL.
              </p>
            </article>
          ) : (
            <DomainOverview
              domainLabel={activeDomain?.label ?? "Domain"}
              overview={overview}
              isLoading={isLoading}
            />
          )}
        </section>
      </main>
    </div>
  );
}
