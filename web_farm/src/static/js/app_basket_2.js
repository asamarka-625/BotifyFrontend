function loadBasket() {
    const basket = JSON.parse(localStorage.getItem(`basket_${CODE_BOT}`));
    const $cart = $('.shopping-cart').empty();

	
    for (const key in basket) {
		const item = basket[key];
		const inputId = `num_item_${item.id}`;

		const $itemContainer = $(`
			<div class="item_basket card bg-dark text-white mb-3 p-2" id="basket_${item.id}">
				<div class="d-flex">
					<div class="me-3 d-flex align-items-stretch">
						<img src="/static/images/goods/${item.img_item}.WebP" alt="" style="width: 6rem; height: 6rem;">
					</div>
					<div class="d-flex flex-column flex-grow-1">
						<div class="d-flex mb-2 justify-content-between">
							<p class="mb-2 mx-2">${item.name}</p>
							<div>
								<button class="btn-custom btn-custom-danger btn-sm px-2 py-1 d-flex" onclick="toggleDeleteItem(${item.id})">
									<i class="fa-solid fa-xmark"></i>
								</button>
							</div>
						</div>
						<div class="d-flex justify-content-between align-items-center">
							<div id="basket_total-price_${item.id}">${item.price / item.count}₽</div>
							<div class="d-flex justify-content-end align-items-center mt-3">
								<button class="btn-custom btn-custom-primary btn-sm me-2 px-2 py-1 d-flex" id="btn_basket_plus_${item.id}" onclick="togglePlusItem(${item.id}, '${inputId}', ${item.price / item.count}, '${item.img_item}', '${item.name}', '${item.count_max}', ${true})">
									<i class="fa-solid fa-plus"></i>
								</button>
								<div class="me-2" id="${inputId}">${item.count}</div>
								<button class="btn-custom btn-custom-primary btn-sm px-2 py-1 d-flex" id="btn_basket_minus_${item.id}" onclick="toggleMinusItem(${item.id}, '${inputId}', ${item.price / item.count}, ${true})">
									<i class="fa-solid fa-minus"></i>
								</button>
							</div>
						</div>
					</div>
				</div>
			</div>
		`);
		$cart.append($itemContainer);
    }
	
	if ($cart.is(':empty')) {
        $cart.append('<h1 class="text-center text-white">Корзина пуста</h1>');
    }
}

