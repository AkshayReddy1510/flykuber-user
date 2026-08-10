from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    database_url: str = "sqlite:///./flykuber.db"
    secret_key: str = "dev-secret-key-change-in-production"
    access_token_expire_minutes: int = 525600  # 365 days — session persists until logout
    cors_origins: str = "http://localhost:5173"

    # SMTP — authenticate as info@flykuber.com
    smtp_host: str = "smtp.gmail.com"
    smtp_port: int = 587
    smtp_username: str = "info@flykuber.com"
    smtp_password: str = ""
    smtp_from_email: str = "info@flykuber.com"
    smtp_from_name: str = "Fly Kuber"
    smtp_use_tls: bool = True

    # SOP notification targets
    sales_email: str = "sales@flykuber.com"
    reservation_email: str = "reservation@flykuber.com"
    admin_email: str = "admin@flykuber.com"

    # OTP
    dev_expose_otp: bool = True
    otp_expire_minutes: int = 10
    otp_max_attempts: int = 5
    otp_resend_cooldown_seconds: int = 60

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def smtp_configured(self) -> bool:
        return bool(self.smtp_host and self.smtp_username and self.smtp_password)


settings = Settings()
