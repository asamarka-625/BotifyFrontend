# Внешние зависимости
from typing import List, Annotated, Optional
from decimal import Decimal
from pydantic import BaseModel, Field


# Схема для категории товара
class CategoryScheme(BaseModel):
    id: Annotated[int, Field(ge=0)]
    title: Annotated[str, Field(strict=True, max_length=64)]


# Схема товара
class GoodsScheme(BaseModel):
    id: Annotated[int, Field(ge=0)]
    title: Annotated[str, Field(strict=True)]
    description: Annotated[str, Field(strict=True)]
    image: Annotated[str, Field(strict=True)]
    price: Annotated[Decimal, Field(ge=0)]
    sale: Annotated[int, Field(ge=0, le=100)]
    new: Annotated[bool, Field()]
    count: Annotated[int, Field(ge=0)]
    infinity: Annotated[bool, Field()]


# Схема товаров и категорий
class GoodsWithCategory(BaseModel):
    category: Optional[CategoryScheme] = None
    subcategory: CategoryScheme
    goods: List[GoodsScheme]


# Схема ответа товаров
class GoodsResponse(BaseModel):
    data: List[GoodsWithCategory]
    discount: Annotated[Decimal, Field(ge=0, le=100)]


# Схема запроса товаров
class GoodsRequest(BaseModel):
    subcategory_ids: List[Annotated[int, Field(ge=0)]] = []