# Внешние зависимости
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
# Внутренние модули
from web_farm.src.core import cfg
from web_farm.src.routers import router


async def startup():
    cfg.logger.info("Запускаем приложение...")


async def shutdown():
    cfg.logger.info("Останавливаем приложение...")


@asynccontextmanager
async def lifespan(app: FastAPI):
    await startup()
    yield
    await shutdown()


app = FastAPI(lifespan=lifespan)

app.mount("/static", StaticFiles(directory="web_farm/src/static"), name="static")

# Подключение маршрутов
app.include_router(router)


if __name__ == '__main__':
    import uvicorn
    uvicorn.run(app, port=8000, reload=False)