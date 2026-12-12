from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore", hide_input_in_errors=True)
    postgres_password: SecretStr = SecretStr("")
    postgres_host: str = "localhost"
    redis_url: str = "redis://localhost:6379/0"
    bot_token: SecretStr = SecretStr("")
    mini_app_url: str = ""


settings = Settings()
