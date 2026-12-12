from fastapi import FastAPI, Response
from redis.exceptions import RedisError
from sqlalchemy.exc import SQLAlchemyError

from backend.db import cache, postgres_ping

app = FastAPI(title="CS HUB", version="0.1.0")


@app.get("/api/health")
def health():
    return {"status": "ok", "version": app.version}


def available(probe):
    try:
        return bool(probe())
    except (RedisError, SQLAlchemyError, OSError):
        return False


@app.get("/api/ready")
def ready(response: Response):
    checks = {"postgres": available(postgres_ping), "redis": available(cache.ping)}
    response.status_code = 200 if all(checks.values()) else 503
    return checks
