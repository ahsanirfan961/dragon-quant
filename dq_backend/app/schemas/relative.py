from datetime import datetime

from pydantic import BaseModel, Field, field_validator, model_validator


class RelativeCorrelationRequest(BaseModel):
    base_asset: str = Field(..., min_length=1)
    target_assets: list[str] = Field(..., min_length=1)
    windows: list[int] = Field(..., min_length=1)

    @field_validator("base_asset")
    @classmethod
    def normalize_base_asset(cls, value: str) -> str:
        normalized = value.strip().upper()
        if not normalized:
            raise ValueError("base_asset cannot be empty")
        return normalized

    @field_validator("target_assets")
    @classmethod
    def normalize_target_assets(cls, value: list[str]) -> list[str]:
        normalized: list[str] = []
        for item in value:
            ticker = item.strip().upper()
            if ticker:
                normalized.append(ticker)

        deduplicated = list(dict.fromkeys(normalized))
        if not deduplicated:
            raise ValueError("target_assets must include at least one non-empty ticker")

        return deduplicated

    @field_validator("windows")
    @classmethod
    def validate_windows(cls, value: list[int]) -> list[int]:
        unique_sorted = sorted(set(value))
        invalid = [window for window in unique_sorted if window < 2 or window > 365]
        if invalid:
            raise ValueError("windows must be between 2 and 365 days")
        return unique_sorted


class CorrelationWindowValue(BaseModel):
    window: int
    value: float | None


class AssetCorrelationRow(BaseModel):
    asset: str
    latest_date: datetime | None
    correlations: list[CorrelationWindowValue]
    error: str | None = None


class RelativeCorrelationResponse(BaseModel):
    base_asset: str
    windows: list[int]
    generated_at: datetime
    rows: list[AssetCorrelationRow]


class HistoricalCorrelationRequest(BaseModel):
    base_asset: str = Field(..., min_length=1)
    target_asset: str = Field(..., min_length=1)
    window: int = Field(default=90, ge=2, le=365)
    period: str = Field(default="2y", min_length=2, max_length=4)

    @field_validator("base_asset", "target_asset")
    @classmethod
    def normalize_asset(cls, value: str) -> str:
        normalized = value.strip().upper()
        if not normalized:
            raise ValueError("asset ticker cannot be empty")
        return normalized

    @field_validator("period")
    @classmethod
    def validate_period(cls, value: str) -> str:
        normalized = value.strip().lower()
        if normalized not in {"6mo", "1y", "2y", "5y", "10y", "max"}:
            raise ValueError("period must be one of: 6mo, 1y, 2y, 5y, 10y, max")
        return normalized

    @model_validator(mode="after")
    def ensure_distinct_assets(self) -> "HistoricalCorrelationRequest":
        if self.base_asset == self.target_asset:
            raise ValueError("base_asset and target_asset must be different")
        return self


class HistoricalCorrelationPoint(BaseModel):
    timestamp: datetime
    value: float


class HistoricalCorrelationResponse(BaseModel):
    base_asset: str
    target_asset: str
    window: int
    generated_at: datetime
    points: list[HistoricalCorrelationPoint]
    error: str | None = None
