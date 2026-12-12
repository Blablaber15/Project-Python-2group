from celery import Celery

from backend.config import settings

app = Celery("hub", broker=settings.redis_url)
app.conf.update(accept_content=["json"], task_ignore_result=True)
