function loadBasket(basket) {
	let sum_basket = 0;
    const $cart = $('._content_basket').empty();
    
	
    for (const key in basket) {
        const good = basket[key];
        sum_basket += good.price;
		const $itemContainer = $(`<div class="_cartItem_basket" id="basket_${good.id}">
									<div>
										<div class="_image_basket _wrapper_basket">
											<img class="_image_basket" src="/static/images/goods/${good.img_item}.WebP" draggable="true">
										</div>
									</div>
									<div class="_mainContent_basket">
										<div class="_dishAndCost_basket">
											<div class="_dishTitleWrapper_basket">
												<span class="_dishTitle_basket">${good.name}</span>
											</div>
											<span class="_hoverAreaDesktop_basket">
												<span class="_cost_basket">${good.price} ₽</span>
											</span>
										</div>
										<div class="_quantityControl_basket">
											<button class="_btn__basket _btn_left__basket" onclick="toggleMinusItem(${good.id}, ${good.price/good.count}, ${true})">
												<i class="fa-solid fa-minus"></i>
											</button>
											<span class="_quantity__basket">${good.count}</span>
											<button class="_btn__basket _btn_right__basket" onclick="togglePlusItem(${good.id}, ${good.price/good.count}, '${good.img_item}', '${good.name}', ${good.count_max}, ${true})">
												<i class="fa-solid fa-plus"></i>
											</button>
										</div>
									</div>
								</div>`);
		$cart.append($itemContainer);
    }
	
	$('.___amount_bottom_basket').append(`${sum_basket} ₽`);
}

function CloseBasket() {
	document.getElementsByTagName('html')[0].style.overflowY = 'auto';
	tg.BackButton.hide();
	BASKET.innerHTML = '';
    document.getElementsByClassName('content')[0].style.opacity = '1';
	const basket = JSON.parse(localStorage.getItem(`basket_${CODE_BOT}`));
	
	if (window.location.pathname.includes('/wheel')) {
		header.style = 'position: sticky; z-index: 1000;';
		
	} else if (window.location.pathname.includes('/shop')) {
		toggleTotalPriceItemSecondaryButton(basket);
	}
	
	let map_onclick = '';
	
	if (MapMode) {
		map_onclick = 'onclick="UpdateOverlayMap(true)"';
	}
	
	document.getElementsByClassName('wrapper_mod')[0].innerHTML = `<div class="SwitcherContainer">
																		<div class="Switcher">
																			<button class="button_switcher" id="delivery" onclick="SelectButtonSwitcher(event)">
																				Доставка
																			</button>
																			<button class="button_switcher" id="pickup" onclick="SelectButtonSwitcher(event)">
																				С собой
																			</button>
																			<div class="yellowBubble">
																			</div>
																		</div>
																		<div class="addressView">
																			<button class="addressViewButton" ${map_onclick}>
																				<div class="addressContent">
																				</div>
																			</button>
																		</div>
																	</div>`;
	InitButtonSwitcher();
}


