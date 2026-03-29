import type { SidebarSection } from "@/lib/types/api";

interface DomainSidebarProps {
  domainLabel: string;
  sections: SidebarSection[];
}

export function DomainSidebar({ domainLabel, sections }: DomainSidebarProps) {
  return (
    <aside className="border-r border-slate-800/80 bg-slate-950/85 p-4 sm:p-5 lg:w-[320px] lg:flex-shrink-0">
      <div className="mb-5">
        <p className="text-xs uppercase tracking-[0.16em] text-cyan-300/70">
          Context Menu
        </p>
        <h2 className="text-lg font-semibold text-slate-100">{domainLabel}</h2>
      </div>

      <div className="space-y-5">
        {sections.map((section) => (
          <section key={section.id} className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
              {section.label}
            </h3>
            <ul className="space-y-2">
              {section.items.map((item) => (
                <li
                  key={item.id}
                  className="rounded-lg border border-slate-800 bg-slate-900/90 p-3"
                >
                  <p className="text-sm font-medium text-slate-100">{item.label}</p>
                  <p className="mt-1 text-xs text-slate-400">{item.description}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </aside>
  );
}
