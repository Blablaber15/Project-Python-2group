# Запуск CS HUB

Из корня проекта в PowerShell. Для локальной разработки нужны uv и Node.js 24+.

```powershell
uv venv --python 3.13
uv pip install -r requirements.txt
npm.cmd --prefix frontend ci
.venv\Scripts\python -m pytest -q
npm.cmd --prefix frontend run build
.venv\Scripts\python tests/smoke.py
```

Smoke запускает и останавливает оба сервера. Порты 8000 и 5173 должны быть свободны. Для ручной работы выполните в двух терминалах

```powershell
.venv\Scripts\python -m uvicorn main:app --reload
npm.cmd --prefix frontend run dev
```

Откройте http://127.0.0.1:5173 и http://127.0.0.1:8000/docs. Без PostgreSQL и Redis допустим 503 на /api/ready.

## Полный локальный стек

Нужен Docker с Compose v2. Если .env отсутствует, скопируйте .env.example в .env и задайте POSTGRES_PASSWORD случайной строкой, например результатом python -c "import secrets; print(secrets.token_hex(32))". Не публикуйте её.

```powershell
docker compose config --quiet
docker compose up -d --build --wait
docker compose exec api alembic upgrade head
Invoke-RestMethod http://127.0.0.1:8080/api/ready
docker compose exec worker celery -A backend.worker:app inspect ping
```

Откройте http://127.0.0.1:8080. Данные остаются в именованных томах после docker compose down. Тома не заменяют резервные копии.

Для Telegram создайте бота командой /newbot в https://t.me/BotFather. Укажите BOT_TOKEN и публичный HTTPS адрес приложения MINI_APP_URL в локальном .env. Настройте TLS перед nginx. Выполните docker compose --profile telegram up -d bot и отправьте /start в личном чате. Остановка через docker compose --profile telegram down. Не запускайте второй polling с тем же токеном.
