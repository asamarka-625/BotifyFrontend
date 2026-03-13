# Внешние зависимости
from typing import Annotated, Optional, Dict, List
from datetime import datetime
from enum import Enum
from pydantic import BaseModel, Field, model_validator, ConfigDict


# Enum для способа оплаты
class Payment(Enum):
    cash = 0
    before_card = 1
    after_card = 2


# Схема предметов заказа
class ItemScheme(BaseModel):
    id: Annotated[int, Field(ge=1)]
    quantity: Annotated[int, Field(ge=0)]


# Схема запроса заказа
class OrderRequest(BaseModel):
    devices: Optional[Annotated[int, Field(ge=0)]] = None
    comment: Annotated[str, Field(max_length=128)]
    delivery: Optional[Annotated[str, Field(max_length=128)]] = None
    payment: Payment
    phone: Optional[str] = None
    fullname: Optional[Annotated[str, Field(max_length=64)]] = None
    prepare: Optional[datetime] = None
    username: Optional[Annotated[str, Field(max_length=64)]] = None
    points: Annotated[int, Field(ge=0)]
    items: List[ItemScheme] = Field(min_length=1)

    model_config = ConfigDict(str_strip_whitespace=True)

    @model_validator(mode="after")
    def validate_phone_logic(self) -> "OrderRequest":
        if self.phone is not None:
            digits = "".join(filter(str.isdigit, self.phone))

            if len(digits) == 11 and digits.startswith(("7", "8")):
                self.phone = f"+7{digits[1:]}"

            else:
                raise ValueError("Invalid phone number format")

        return self


# Схема ответа заказа
class OrderResponse(BaseModel):
    status: Annotated[int, Field(ge=0)]
    message: Annotated[str, Field(max_length=128)]
    menu_statuses: Dict[int, str] = {
        0: "Пользователь не найден",
        1: "Обязательные поля не заполнены",
        2: "Запрос уже обрабатывается",
        3: "Вы не можете делать заказы, так как находитесь в Черном Списке",
        4: "Вы уже сделали заказ, ждите его подтверждения",
        5: "Сумма заказа должна быть больше",
        6: "Заказ успешно создан",
        7: "Товар не был указан"
    }