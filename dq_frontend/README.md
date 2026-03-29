# dq_frontend

Frontend presentation layer for dragon-quant.

This app is responsible for:

- Domain navigation and workflow orchestration.
- Data-dense dashboards and chart rendering.
- Calling backend APIs and visualizing normalized analytics output.

Heavy computation and data engineering logic stays in `dq_backend`.

## Stack

- Next.js 16 (App Router)
- React 19
- TypeScript (strict mode)
- Tailwind CSS 4
- ESLint 9 + `eslint-config-next`

## UI Information Architecture

Global layout follows a classic terminal-style structure:

- Top App Bar: major financial domains (Portfolio, On-Chain, Macro, Strategy).
- Dynamic Left Sidebar: context menu that updates based on selected domain.
- Main Content Panel: charts, tables, analytics cards, and detail views.

Example domain to sidebar mapping:

- Macro Economic Analysis -> Bonds, Global M2, DXY Correlations, Liquidity Regimes
- Crypto On-Chain Analysis -> Exchange Flows, Stablecoin Supply, Active Addresses

## Getting Started

Install dependencies and run local development server:

```bash
pnpm install
pnpm dev
```

Default URL: `http://localhost:3000`

## Environment Variables

Create `.env.local` (optional for local defaults):

```bash
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000
```

Use this base URL for all frontend API calls to FastAPI.

## Scripts

- `pnpm dev`: start development server
- `pnpm build`: create production build
- `pnpm start`: run production server
- `pnpm lint`: run ESLint checks

## Project Structure

Current baseline:

```text
dq_frontend/
|-- app/
|   |-- globals.css
|   |-- layout.tsx
|   `-- page.tsx
|-- components/
|   |-- charts/
|   `-- shell/
|-- lib/
|   |-- api/
|   `-- types/
|-- public/
|-- package.json
`-- tsconfig.json
```

Recommended expansion (as features are added):

- `app/(domains)/`: domain-specific route groups
- `components/layout/`: reusable shells for route-specific workspaces
- `components/charts/`: richer chart variants (multi-series, overlays, panes)
- `lib/api/`: domain-specific API clients split by feature area
- `lib/types/`: shared domain and analytics contracts

## Backend Integration Notes

- Treat backend as source of truth for transformed and aligned datasets.
- Avoid duplicating financial math in UI components.
- Keep chart payload handling lightweight and resilient to partial data.

## Important Next.js Guidance

This project already includes framework-specific guardrails in `AGENTS.md`.

- Check Next.js docs in `node_modules/next/dist/docs/` when using APIs that may have changed.
- Respect deprecation notices before introducing patterns from older versions.
