# Внешние зависимости
from typing import Annotated
from pydantic import BaseModel, Field


# Схема ответа акций
class PromotionResponse(BaseModel):
    title: Annotated[str, Field(strict=True)]
    image: Annotated[str, Field(strict=True)]