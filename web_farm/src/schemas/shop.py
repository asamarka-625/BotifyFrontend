# Внешние зависимости
from typing import Annotated, Optional
from datetime import time, date
from decimal import Decimal
from pydantic import BaseModel, Field


# Схема с текущим графиком работы магазина
class WorkTimeScheme(BaseModel):
    open: bool
    time_opening: Optional[time] = None
    time_closing: Optional[time] = None
    next_working_day: Optional[str] = None


# Схема ответа магазина
class ShopResponse(BaseModel):
    title: Annotated[str, Field(strict=True, max_length=64)]
    shop_code: Annotated[str, Field(strict=True, max_length=16)]
    first_discount: Annotated[Decimal, Field(ge=0, le=100)]
    cashback: Annotated[Decimal, Field(ge=0, le=100)]
    telegram_bot_username: Annotated[str, Field(strict=True, max_length=64)]
    telegram_chanel_username: Optional[Annotated[str, Field(strict=True, max_length=64)]]
    telegram_chat_username: Optional[Annotated[str, Field(strict=True, max_length=64)]]
    telegram_review_username: Optional[Annotated[str, Field(strict=True, max_length=64)]]
    address: Optional[Annotated[str, Field(strict=True, max_length=128)]]
    currency: Annotated[str, Field(strict=True, max_length=128)]
    required_phone: bool
    required_username: bool
    required_prepare: bool
    required_fullname: bool
    wheel_mode: bool
    map: Optional[Annotated[str, Field(strict=True)]]
    schedule: WorkTimeScheme
