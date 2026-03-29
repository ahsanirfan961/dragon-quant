import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    app_name: str
    api_prefix: str
    environment: str
    frontend_origin: str


settings = Settings(
    app_name=os.getenv("APP_NAME", "dragon-quant-api"),
    api_prefix=os.getenv("API_PREFIX", "/api/v1"),
    environment=os.getenv("APP_ENV", "development"),
    frontend_origin=os.getenv("FRONTEND_ORIGIN", "http://localhost:3000"),
)
