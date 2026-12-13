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

## Демо

После установки зависимостей выполните из корня проекта

```powershell
.venv\Scripts\python tests/build_preview.py
Invoke-Item frontend/tests/dist/CS-HUB.html
```

Один HTML работает офлайн. Для отдельного тестового сервера скопируйте только этот файл как index.html в каталог статических файлов. В текущей временной установке это frontend/dist. Обычная сборка frontend заменит его гостевым интерфейсом. При остановке временного туннеля публичная ссылка перестанет работать.

1. Откройте «Рынок». Вверху доступны снимки Steam, переключение периода и ручная запись цены. В симуляторе ниже выберите предмет, добавьте второй к сравнению кнопкой «+». Задайте сигнал и нажмите «День →».
2. Измените состав портфеля и комиссию, скачайте CSV. Проверьте график, тепловую карту и сводку отчёта.
3. Выберите профиль в настройках, сохраните пару версий, скачайте CFG. Для импорта подходят параметры прицела из этого демо. Совместимость с клиентом CS2 не проверена.
4. Попробуйте промокод HUB, смену тарифа, возврат и Upgrade. Каталог берётся из README при сборке. Выбор тарифа показывает условия, все инструменты остаются открытыми. Upgrade добавляет запись в историю без выдачи прав.
5. В Arena откройте два бесплатных кейса и обменяйте предметы. Перезагрузка сбрасывает симулятор. Списки Steam и введённые цены сохраняются в localStorage текущего браузера и адреса, если хранилище доступно.

В симуляторе профили, цены, объёмы, рейтинг и расчёт комиссии условны. [Снимки Steam](STEAM.md) отделены от симулятора. Нет авторизации, автоматических запросов к Steam, XTR и реальных рассылок. API и миграции не меняются. Для проверки интерфейса с установленным Edge и доступным Node модулем playwright-core выполните `node frontend/tests/check.cjs`. При занятых портах smoke поддерживает переменные HUB_TEST_API_PORT и HUB_TEST_WEB_PORT.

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
