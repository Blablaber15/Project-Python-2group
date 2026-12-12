from redis import Redis
from sqlalchemy import URL, create_engine, text
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.pool import NullPool

from backend.config import settings


class Base(DeclarativeBase):
    pass


url = URL.create("postgresql+psycopg", username="hub", database="hub",
                 host=settings.postgres_host, password=settings.postgres_password.get_secret_value())
engine = create_engine(url, poolclass=NullPool, connect_args={"connect_timeout": 2})
cache = Redis.from_url(settings.redis_url, socket_timeout=1, socket_connect_timeout=1)


def postgres_ping():
    with engine.connect() as conn:
        return conn.scalar(text("SELECT 1")) == 1
