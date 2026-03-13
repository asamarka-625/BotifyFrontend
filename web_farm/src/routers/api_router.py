# Внешние зависимости
from typing import List
import json
import traceback
from decimal import Decimal
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
# Внутренние модули
from web_farm.src.schemas import (PromotionResponse, GoodsResponse, GoodsRequest, OrderRequest,
                                  OrderResponse, UserResponse, ShopResponse,
                                  CategoryScheme, GoodsScheme, GoodsWithCategory)
from web_farm.src.core import cfg


router = APIRouter(
    prefix="/api/v1",
    tags=["API"]
)


@router.get(
    "/{shop_code}/promotions",
    response_model=List[PromotionResponse],
    summary="Получаем акции"
)
async def get_promotions(
    shop_code: str
):
    return [
        PromotionResponse(
            title=title,
            image=image
        )
        for title, image in cfg.TEST_PROMOTIONS
    ]


@router.post(
    "/{shop_code}/goods",
    response_model=GoodsResponse,
    summary="Получаем товары"
)
async def get_goods(
    shop_code: str,
    data: GoodsRequest,
    # get_data_by_refresh_token
):
    try:
        with open("goods.json", "r", encoding="utf-8") as f:
            data_from_file = json.load(f)

        categories = [
            CategoryScheme(
                id=category["id"],
                title=category["title"]
            )
            for category in data_from_file["categories"]
        ]

        subcategories = {
            int(subcategory["category_id"]):
            CategoryScheme(
                id=subcategory["id"],
                title=subcategory["title"]
            )
            for subcategory in data_from_file["subcategories"]
        }

        goods = {}
        for good in data_from_file["goods"]:
            subcategory_id = int(good["subcategory_id"])
            if not goods.get(subcategory_id, False):
                goods[subcategory_id] = []

            goods[subcategory_id].append(
                GoodsScheme(
                    id=good["id"],
                    title=good["title"],
                    description=good["description"],
                    image=good["image"],
                    price=good["price"],
                    sale=good["sale"],
                    new=good["new"],
                    count=good["count"],
                    infinity=good["infinity"]
                )
            )

        result = []
        if data.subcategory_ids:
            subcategory_ids = data.subcategory_ids

        else:
            subcategory_ids = [s.id for s in subcategories.values()]

        for subcategory_id in subcategory_ids:
            subcategory_data = next(
                ({k: v} for k, v in subcategories.items() if v.id == subcategory_id),
                None
            )
            if subcategory_data is not None:
                category_id, subcategory = tuple(subcategory_data.items())[0]
                category = next((c for c in categories if c.id == category_id), None)
                goods_for_subcategory = goods[subcategory_id]

                result.append(GoodsWithCategory(
                    category=category,
                    subcategory=subcategory,
                    goods=goods_for_subcategory
                ))

        return GoodsResponse(
            data=result,
            discount=Decimal(2)
        )

    except Exception as e:
        cfg.logger.error(f"Error parse json: {e}")
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="JSON parse error"
        )


@router.get(
    "/{shop_code}/me",
    response_model=UserResponse,
    summary="Получаем данные своего профиля"
)
async def get_me(
    shop_code: str,
    # get_current_user_by_access_token
):
    return cfg.USER


@router.get(
    "/{shop_code}/shop",
    response_model=ShopResponse,
    summary="Получаем данные магазина"
)
async def get_shop(
    shop_code: str,
    # shop: ShopScheme = Depends(get_shop_with_cache)
):
    return cfg.SHOP


@router.post(
    "/{shop_code}/order",
    response_model=OrderResponse,
    summary="Оформление заказа"
)
async def create_order(
    shop_code: str,
    order: OrderRequest
):
    permission_order = all([
        not cfg.SHOP.required_fullname or bool(order.fullname),
        not cfg.SHOP.required_phone or bool(order.phone),
        not cfg.SHOP.required_prepare or bool(order.prepare),
        not cfg.SHOP.required_username or bool(order.username)
    ])

    if not permission_order:
        return OrderResponse(
            status=1,
            message="Обязательные поля не заполнены"
        )

    if cfg.USER.black:
        return OrderResponse(
            status=3,
            message="Вы не можете делать заказы, так как находитесь в Черном Списке!"
        )

    if cfg.USER.block_buy:
        return OrderResponse(
            status=4,
            message="Вы уже сделали заказ, ждите его подтверждения!"
        )

    return OrderResponse(
        status=6,
        message="Заказ успешно создан"
    )

