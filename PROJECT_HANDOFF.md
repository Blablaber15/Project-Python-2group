# Передача проекта · 12 декабря 2026

## Обновление 13 декабря 2026

Добавлены исходные игровые конфиги: `configs/cs2/autoexec.cfg` и профили игроков в `configs/cs2/profiles/`. Содержимое не редактировалось; совместимость команд и актуальность значений в клиенте CS2 не проверялись.

В интерактивном демо действует лимит сохранения CFG: Free — 1, Pro — 3, Trader — 25. При понижении тарифа данные сохраняются, но новые конфиги нельзя сохранить сверх нового лимита. Серверное enforcement остаётся задачей ROADMAP и не реализовано.

Истории main и feature/interactive-preview объединены. В корне сохранён README демо для сборки каталога. [Исходный README main](docs/README-main-5ac6e66.md) сохранён отдельно без изменений.

Основа изменений — feature/interactive-preview; конфиги опубликованы в feature/cs2-pro-configs. Изолированная сборка frontend/tests описана в docs/RUN.md. Временный сервер на 8765 отдаёт копию HTML из frontend/dist/index.html. Повторная обычная сборка возвращает гостевую страницу. Состояние демо живёт в памяти вкладки. Не переносить тестовые данные в рабочие сервисы. Backend читает таблицы README при сборке, без выдачи прав. Новых API и миграций нет.

Проверены pytest, обе сборки, smoke на 18001 и 15174, Compose config и Edge 360×760 локально и через HTTPS. Docker Engine недоступен, readiness 503. WebView Telegram, CI, Steam и платежи не проверены.

Исходно были README, ROADMAP и пустой main.py без истории Git. Локальная ветка feature/foundation. Этап подготовки открыт. См. [запуск](docs/RUN.md), [проверку Steam](docs/STEAM.md) и [остаток работ](TASKS.md).

## Границы модулей

Nginx отдаёт React и направляет /api/ в FastAPI. В разработке прокси выполняет Vite. Aiogram работает отдельным процессом long polling. Пока бот только открывает Mini App в личном чате. Секрет токена в Compose получает только бот. Для авторизации на этапе 2 потребуется безопасная передача серверу материала проверки подписи.

Общие настройки в backend/config.py, SQLAlchemy и Redis в backend/db.py. Celery использует Redis как брокер, прикладных задач пока нет. Добавлять модули auth, profiles, entitlements, billing, upgrades, settings, steam, market, inventory, portfolios, notifications и admin по ROADMAP. Бот и HTTP должны использовать общие сервисы и одну БД. Arena изолировать от денежных операций.

GET /api/health возвращает status и version независимо от БД. GET /api/ready выполняет SELECT 1 и PING, возвращает postgres и redis как bool, код 503 при любом отказе. Персональных маршрутов и таблиц нет. Alembic настроен на Base.metadata, перед автогенерацией импортировать модели в migrations/env.py. Проверять ревизии вручную.

## Проверки

Windows, Python 3.13, Node 26. Прошли 10 тестов, сборка и tests/smoke.py с 503 readiness. Предупреждения Starlette о переходе с httpx на httpx2 и Vite о use client в lucide-react. Docker CLI отсутствует. Compose проверен только как YAML и на изоляцию портов и токена. CI, Telegram, визуальная проверка в WebView и рабочая БД остаются открытыми. Не разворачивать публично до настройки HTTPS и проверки безопасности.
