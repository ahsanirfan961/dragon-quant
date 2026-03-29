from datetime import datetime, timezone

import pandas as pd
import yfinance as yf

from app.schemas.relative import (
    AssetCorrelationRow,
    CorrelationWindowValue,
    HistoricalCorrelationPoint,
    HistoricalCorrelationRequest,
    HistoricalCorrelationResponse,
    RelativeCorrelationRequest,
    RelativeCorrelationResponse,
)


def _extract_close_prices(raw_data: pd.DataFrame, symbols: list[str]) -> pd.DataFrame:
    if raw_data.empty:
        return pd.DataFrame(columns=symbols)

    close_frame: pd.DataFrame

    if isinstance(raw_data.columns, pd.MultiIndex):
        first_level = list(raw_data.columns.get_level_values(0).unique())
        close_key = "Close" if "Close" in first_level else "Adj Close"

        if close_key not in first_level:
            return pd.DataFrame(columns=symbols)

        close_slice = raw_data.loc[:, close_key]
        close_frame = pd.DataFrame(close_slice).copy()
        if close_frame.shape[1] == 1 and close_frame.columns[0] not in symbols:
            close_frame.columns = [symbols[0]]
    else:
        close_key = "Close" if "Close" in raw_data.columns else "Adj Close"
        if close_key not in raw_data.columns:
            return pd.DataFrame(columns=symbols)

        first_symbol = symbols[0]
        close_frame = pd.DataFrame({first_symbol: raw_data[close_key]})

    close_frame = close_frame.reindex(columns=symbols)
    return close_frame


def _compute_latest_correlation(
    aligned_frame: pd.DataFrame,
    base_asset: str,
    target_asset: str,
    window: int,
) -> tuple[float | None, datetime | None]:
    pair = aligned_frame[[base_asset, target_asset]].dropna()

    if pair.empty or len(pair) < window:
        return None, None

    corr_series = pair[base_asset].rolling(window).corr(pair[target_asset]).dropna()
    if corr_series.empty:
        return None, None

    latest_value = float(corr_series.iloc[-1])
    latest_timestamp = corr_series.index[-1]

    latest_dt = _to_utc_datetime(latest_timestamp)

    return latest_value, latest_dt


def _to_utc_datetime(timestamp: pd.Timestamp | datetime | str) -> datetime:
    if isinstance(timestamp, pd.Timestamp):
        normalized = timestamp.to_pydatetime()
    elif isinstance(timestamp, datetime):
        normalized = timestamp
    else:
        normalized = datetime.fromisoformat(str(timestamp))

    if normalized.tzinfo is None:
        return normalized.replace(tzinfo=timezone.utc)

    return normalized.astimezone(timezone.utc)


def build_relative_correlation_response(
    payload: RelativeCorrelationRequest,
) -> RelativeCorrelationResponse:
    base_asset = payload.base_asset
    windows = payload.windows
    max_window = max(windows)

    target_assets = [asset for asset in payload.target_assets if asset != base_asset]

    if not target_assets:
        return RelativeCorrelationResponse(
            base_asset=base_asset,
            windows=windows,
            generated_at=datetime.now(timezone.utc),
            rows=[],
        )

    symbols = [base_asset, *target_assets]

    downloaded = yf.download(
        tickers=symbols,
        period="1y",
        interval="1d",
        auto_adjust=True,
        progress=False,
        group_by="column",
        threads=True,
    )

    if downloaded is None:
        close_prices = pd.DataFrame(columns=symbols)
    else:
        close_prices = _extract_close_prices(downloaded, symbols)
    aligned = close_prices.sort_index().ffill()

    rows: list[AssetCorrelationRow] = []

    for target in target_assets:
        if target not in aligned.columns:
            rows.append(
                AssetCorrelationRow(
                    asset=target,
                    latest_date=None,
                    correlations=[CorrelationWindowValue(window=window, value=None) for window in windows],
                    error="No data returned from provider.",
                )
            )
            continue

        pair_after_fill = aligned[[base_asset, target]].dropna()
        if pair_after_fill.empty:
            rows.append(
                AssetCorrelationRow(
                    asset=target,
                    latest_date=None,
                    correlations=[CorrelationWindowValue(window=window, value=None) for window in windows],
                    error="No overlapping daily data after ffill alignment.",
                )
            )
            continue

        latest_dates: list[datetime] = []
        values: list[CorrelationWindowValue] = []

        for window in windows:
            value, latest_date = _compute_latest_correlation(aligned, base_asset, target, window)
            values.append(
                CorrelationWindowValue(
                    window=window,
                    value=round(value, 6) if value is not None else None,
                )
            )
            if latest_date is not None:
                latest_dates.append(latest_date)

        if len(pair_after_fill) < max_window:
            error = (
                f"Limited overlap ({len(pair_after_fill)} rows) after alignment; "
                "some windows may be null."
            )
        else:
            error = None

        rows.append(
            AssetCorrelationRow(
                asset=target,
                latest_date=max(latest_dates) if latest_dates else None,
                correlations=values,
                error=error,
            )
        )

    return RelativeCorrelationResponse(
        base_asset=base_asset,
        windows=windows,
        generated_at=datetime.now(timezone.utc),
        rows=rows,
    )


def build_historical_correlation_response(
    payload: HistoricalCorrelationRequest,
) -> HistoricalCorrelationResponse:
    symbols = [payload.base_asset, payload.target_asset]

    downloaded = yf.download(
        tickers=symbols,
        period=payload.period,
        interval="1d",
        auto_adjust=True,
        progress=False,
        group_by="column",
        threads=True,
    )

    if downloaded is None:
        close_prices = pd.DataFrame(columns=symbols)
    else:
        close_prices = _extract_close_prices(downloaded, symbols)

    aligned = close_prices.sort_index().ffill()

    if payload.base_asset not in aligned.columns or payload.target_asset not in aligned.columns:
        return HistoricalCorrelationResponse(
            base_asset=payload.base_asset,
            target_asset=payload.target_asset,
            window=payload.window,
            generated_at=datetime.now(timezone.utc),
            points=[],
            error="No data returned from provider for one or both assets.",
        )

    pair = aligned[[payload.base_asset, payload.target_asset]].dropna()

    if len(pair) < payload.window:
        return HistoricalCorrelationResponse(
            base_asset=payload.base_asset,
            target_asset=payload.target_asset,
            window=payload.window,
            generated_at=datetime.now(timezone.utc),
            points=[],
            error=(
                f"Not enough overlapping rows ({len(pair)}) for window={payload.window}."
            ),
        )

    corr_series = (
        pair[payload.base_asset]
        .rolling(payload.window)
        .corr(pair[payload.target_asset])
        .dropna()
    )

    points: list[HistoricalCorrelationPoint] = []
    for index, value in corr_series.items():
        timestamp_value: pd.Timestamp | datetime | str
        if isinstance(index, (pd.Timestamp, datetime, str)):
            timestamp_value = index
        else:
            timestamp_value = str(index)

        points.append(
            HistoricalCorrelationPoint(
                timestamp=_to_utc_datetime(timestamp_value),
                value=round(float(value), 6),
            )
        )

    return HistoricalCorrelationResponse(
        base_asset=payload.base_asset,
        target_asset=payload.target_asset,
        window=payload.window,
        generated_at=datetime.now(timezone.utc),
        points=points,
        error=None if points else "No rolling correlation values were generated.",
    )
