"""
Centralised configuration for the API Gateway.

All values can be overridden via environment variables or a `.env`
file placed next to this project (see `.env.example`).
"""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # URL of the Spring Boot backend that this gateway proxies requests to.
    BACKEND_URL: str = "http://localhost:7500"

    # Must match `app.jwt.secret` in the Spring Boot application.properties.
    # If that property is not set, Spring Boot falls back to this exact
    # default string, so the values below stay in sync out of the box.
    JWT_SECRET: str = "resource-booking-demo-secret-change-before-production"

    # Comma separated list of browser origins allowed to call the gateway.
    ALLOWED_ORIGINS: str = "http://localhost:5173,http://localhost:5174"

    # How long to wait for the backend before giving up.
    BACKEND_TIMEOUT: float = 15.0

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    @property
    def allowed_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",") if origin.strip()]


settings = Settings()
