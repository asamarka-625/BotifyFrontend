# Внешние зависимости
from fastapi import APIRouter, Request, Depends, HTTPException, status
from fastapi.responses import HTMLResponse, RedirectResponse
from fastapi.templating import Jinja2Templates
# Внутренние модули
from web_farm.src.core import cfg


router = APIRouter()
templates = Jinja2Templates(directory="web_farm/templates")


@router.get(
    "/{shop_code}/shop",
    response_class=HTMLResponse,
    summary="HTML страница магазина"
)
async def shop_page(
    shop_code: str,
    request: Request,
):
    context = {
        "request": request,
        **cfg.SHOP.model_dump(mode="json"),
        **cfg.USER.model_dump(mode="json")
    }
    return templates.TemplateResponse(name=f"shop_1.html", context=context)


@router.get(
    "/{shop_code}/profile",
    response_class=HTMLResponse,
    summary="HTML страница профиля"
)
async def profile_page(
    shop_code: str,
    request: Request,
):
    context = {
        "request": request,
        **cfg.SHOP.model_dump(mode="json"),
        **cfg.USER.model_dump(mode="json")
    }
    return templates.TemplateResponse(name=f"profile_1.html", context={"request": request})


@router.get(
    "/{shop_code}/basket",
    response_class=HTMLResponse,
    summary="HTML страница корзины"
)
async def basket_page(
    shop_code: str,
    request: Request,
):
    # if shop.shop_mode != 2:
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Page not found")

    return templates.TemplateResponse(name=f"basket_1.html", context={"request": request})


@router.get(
    "/{shop_code}/points",
    response_class=HTMLResponse,
    summary="HTML страница баллов"
)
async def points_page(
    shop_code: str,
    request: Request
):
    context = {
        "request": request,
        **cfg.SHOP.model_dump(mode="json"),
        **cfg.USER.model_dump(mode="json")
    }
    return templates.TemplateResponse(name=f"points_1.html", context={"request": request})

