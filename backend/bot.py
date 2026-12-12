import asyncio

from aiogram import Bot, Dispatcher, F
from aiogram.filters import CommandStart
from aiogram.types import InlineKeyboardButton, InlineKeyboardMarkup, Message, WebAppInfo
from pydantic import HttpUrl

from backend.config import settings

dp = Dispatcher()


def menu(url: str):
    parsed = HttpUrl(url)
    if parsed.scheme != "https" or parsed.username or parsed.password:
        raise ValueError("Для Mini App нужен HTTPS URL без учётных данных")
    button = InlineKeyboardButton(text="Открыть CS HUB", web_app=WebAppInfo(url=str(parsed)))
    return InlineKeyboardMarkup(inline_keyboard=[[button]])


@dp.message(CommandStart(), F.chat.type == "private")
async def start(message: Message):
    await message.answer("CS HUB · Помощник для CS2", reply_markup=menu(settings.mini_app_url))


async def run():
    if not settings.bot_token.get_secret_value() or not settings.mini_app_url:
        raise SystemExit("Задайте BOT_TOKEN и MINI_APP_URL")
    menu(settings.mini_app_url)
    await dp.start_polling(Bot(settings.bot_token.get_secret_value()))


if __name__ == "__main__":
    asyncio.run(run())
