# Внешние зависимости
from typing import Annotated, Optional
from pydantic import BaseModel, Field


# Схема ответа пользователя
class UserResponse(BaseModel):
    name: Annotated[str, Field(strict=True, max_length=64)]
    telegram_reflink: Optional[Annotated[str, Field(strict=True, max_length=128)]]
    points: Annotated[int, Field(ge=0)]
    bot_invitations: Annotated[int, Field(ge=0)]
    chat_invitations: Annotated[int, Field(ge=0)]
    points_for_invitations: Annotated[int, Field(ge=0)]
    count_buy: Annotated[int, Field(ge=0)]
    block_buy: bool
    black: bool