# dq_backend

Backend compute and API layer for dragon-quant.

This service is responsible for:

- Data ingestion and normalization pipelines.
- Time-series alignment across market and macro datasets.
- Quantitative analytics with Pandas/NumPy-class workloads.
- Serving frontend-ready API payloads via FastAPI.

## Stack

- Python 3.11+
- FastAPI
- uv (dependency and environment management)

## Getting Started

From `dq_backend`:

```bash
uv sync
uv run fastapi dev main.py
```

Default URL: `http://127.0.0.1:8000`

## API Docs

When running locally:

- Swagger UI: `http://127.0.0.1:8000/docs`
- ReDoc: `http://127.0.0.1:8000/redoc`

## Current Baseline

`main.py` currently exposes a basic health-style endpoint:

- `GET /` -> returns a simple JSON message

This is the bootstrap starting point before domain-specific analyzers are added.

## Project Structure

Current:

```text
dq_backend/
|-- main.py
|-- pyproject.toml
`-- README.md
```

Recommended growth path:

- `api/routes/`: domain-specific route modules
- `services/`: data fetch, processing, and analytics orchestration
- `schemas/`: Pydantic request/response models
- `core/`: settings, logging, and shared infrastructure

## API Contract Conventions

Use these conventions as routes are added:

- Prefer versioned route prefixes for new functional surfaces (for example `/api/v1/...`).
- Return stable JSON shapes and avoid breaking field renames without migration notes.
- Keep numeric series payloads explicit about timestamp granularity and timezone.
- Offload expensive transformations to backend services, not frontend consumers.

## Frontend Integration Expectations

- Frontend should consume pre-aligned data designed for visualization.
- Response payloads should be optimized for charting and table rendering.
- Avoid returning ambiguous mixed-frequency series without metadata.

## Environment Notes

No required environment variables are defined yet.

As external providers are introduced, centralize environment handling in a dedicated settings module and document required variables in this README.
