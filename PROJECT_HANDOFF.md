# Передача проекта · 12 декабря 2026

Исходно были README, ROADMAP и пустой main.py без истории Git. Локальная ветка feature/foundation. Этап подготовки открыт. См. [запуск](docs/RUN.md), [проверку Steam](docs/STEAM.md) и [остаток работ](TASKS.md).

## Границы модулей

Nginx отдаёт React и направляет /api/ в FastAPI. В разработке прокси выполняет Vite. Aiogram работает отдельным процессом long polling. Пока бот только открывает Mini App в личном чате. Секрет токена в Compose получает только бот. Для авторизации на этапе 2 потребуется безопасная передача серверу материала проверки подписи.

Общие настройки в backend/config.py, SQLAlchemy и Redis в backend/db.py. Celery использует Redis как брокер, прикладных задач пока нет. Добавлять модули auth, profiles, entitlements, billing, upgrades, settings, steam, market, inventory, portfolios, notifications и admin по ROADMAP. Бот и HTTP должны использовать общие сервисы и одну БД. Arena изолировать от денежных операций.

GET /api/health возвращает status и version независимо от БД. GET /api/ready выполняет SELECT 1 и PING, возвращает postgres и redis как bool, код 503 при любом отказе. Персональных маршрутов и таблиц нет. Alembic настроен на Base.metadata, перед автогенерацией импортировать модели в migrations/env.py. Проверять ревизии вручную.

## Проверки

Windows, Python 3.13, Node 26. Прошли 10 тестов, сборка и tests/smoke.py с 503 readiness. Предупреждения Starlette о переходе с httpx на httpx2 и Vite о use client в lucide-react. Docker CLI отсутствует. Compose проверен только как YAML и на изоляцию портов и токена. CI, Telegram, визуальная проверка в WebView и рабочая БД остаются открытыми. Не разворачивать публично до настройки HTTPS и проверки безопасности.
