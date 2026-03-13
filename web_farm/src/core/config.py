# Внешние зависимости
from typing import Any, List, Tuple
import os
import logging
from datetime import time
from decimal import Decimal
from pydantic import Field, PrivateAttr
from pydantic_settings import BaseSettings, SettingsConfigDict
# Внутренние модули
from web_farm.src.core.logger import setup_logger
from web_farm.src.schemas import ShopResponse, WorkTimeScheme, UserResponse


# Конфиг приложения
class Config(BaseSettings):
    allowed_origins_env: str = Field(alias="ALLOWED_ORIGINS", default="*")

    TEST_PROMOTIONS: List[Tuple[str, str]] = [
        ("акция-1", "promotion_1"),
        ("акция-2", "promotion_2")
    ]

    SHOP: ShopResponse = ShopResponse(
        title="Магазин Тест",
        shop_code="aaa-bbb",
        first_discount=Decimal(5),
        cashback=Decimal(3),
        telegram_bot_username="bot_test",
        telegram_chanel_username="channel_test",
        telegram_chat_username="chat_test",
        telegram_review_username="review_test",
        address="ул. тестова, дом 1",
        currency="...",
        required_phone=True,
        required_username=True,
        required_prepare=True,
        required_fullname=True,
        wheel_mode=False,
        map="https://...",
        schedule=WorkTimeScheme(
            open=True,
            time_opening=time(hour=12, minute=0),
            time_closing=time(hour=23, minute=59),
            next_working_day="Завтра"
        )
    )

    USER: UserResponse = UserResponse(
        name="незнакомец",
        telegram_reflink="https://...",
        points=100,
        bot_invitations=0,
        chat_invitations=1,
        points_for_invitations=5,
        count_buy=1,
        block_buy=False,
        black=False
    )

    # Приватное поле для логгера, чтобы Pydantic его не проверял
    _logger: logging.Logger = PrivateAttr()

    def model_post_init(self, __context: Any) -> None:
        # Настройка логгера
        self._logger = setup_logger(
            level=os.getenv("LOG_LEVEL", "INFO"),
            log_dir=os.getenv("LOG_DIR", "logs"),
            log_file=os.getenv("LOG_FILE", "web_farm_log")
        )
        self._logger.info("Configuration initialized via Pydantic")

    @property
    def logger(self) -> logging.Logger:
        return self._logger

    @property
    def ALLOWED_ORIGINS(self) -> List[str]:
        if self.allowed_origins_env == "*":
            return ["*"]
        return [origin.strip() for origin in self.allowed_origins_env.split(",") if origin.strip()]

    def __str__(self) -> str:
        return f"Config(database_host={self.database_url.split('@')[-1] if '@' in self.database_url else 'hidden'})"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )


cfg = Config()