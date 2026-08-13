from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    database_url: str = "sqlite:///./flykuber.db"
    secret_key: str = "CHANGE_ME"
    access_token_expire_minutes: int = 525600  # 365 days — session persists until logout
    cors_origins: str = "http://localhost:5173"

    smtp_host: str = "smtp.example.com"
    smtp_port: int = 587
    smtp_username: str = ""
    smtp_password: str = ""
    smtp_from_email: str = ""
    smtp_from_name: str = "Fly Kuber"
    smtp_use_tls: bool = True

    sales_email: str = ""
    reservation_email: str = ""
    admin_email: str = ""

    # OTP — keep false so incomplete SMTP fails loudly on deploy; set true only for local skip/dev UI
    dev_expose_otp: bool = False
    otp_expire_minutes: int = 10
    otp_max_attempts: int = 5
    otp_resend_cooldown_seconds: int = 60

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def smtp_configured(self) -> bool:
        return bool(
            self.smtp_host
            and self.smtp_username
            and self.smtp_password
            and self.smtp_from_email
        )


settings = Settings()
