import asyncio
from pathlib import Path
from unittest.mock import AsyncMock, Mock

import pytest
import yaml
from fastapi.testclient import TestClient
from redis.exceptions import ConnectionError
from sqlalchemy.exc import OperationalError

import main
from backend import bot

client = TestClient(main.app)


def test_health():
    assert client.get("/api/health").json() == {"status": "ok", "version": main.app.version}


@pytest.mark.parametrize("pg,redis", [(True, True), (False, True), (True, False), (False, False)])
def test_ready(monkeypatch, pg, redis):
    monkeypatch.setattr(main, "postgres_ping", Mock(return_value=True, side_effect=(
        None if pg else OperationalError("private", {}, Exception()))))
    monkeypatch.setattr(main.cache, "ping", Mock(return_value=True, side_effect=(
        None if redis else ConnectionError("private"))))
    response = client.get("/api/ready")
    assert response.status_code == (200 if pg and redis else 503)
    assert response.json() == {"postgres": pg, "redis": redis}


def test_start(monkeypatch):
    monkeypatch.setattr(bot.settings, "mini_app_url", "https://example.org/app")
    message = AsyncMock()
    asyncio.run(bot.start(message))
    keyboard = message.answer.await_args.kwargs["reply_markup"]
    assert keyboard.inline_keyboard[0][0].web_app.url == "https://example.org/app"


@pytest.mark.parametrize("url", ["http://example.org", "https://user:password@example.org", "bad"])
def test_invalid_webapp(url):
    with pytest.raises(ValueError):
        bot.menu(url)


def test_compose_boundary():
    services = yaml.safe_load(Path("compose.yaml").read_text())["services"]
    assert [k for k,v in services.items() if "ports" in v] == ["web"]
    assert services["bot"]["profiles"] == ["telegram"]
    assert all("BOT_TOKEN" not in str(v) for k,v in services.items() if k != "bot")
