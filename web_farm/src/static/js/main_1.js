/*
let tg = window.Telegram.WebApp;
tg.expand();

tg.SecondaryButton.textColor = '#FFFFFF';
tg.SecondaryButton.color = primaryColor;
tg.SecondaryButton.has_shine_effect = true;

tg.MainButton.textColor = '#FFFFFF';
tg.MainButton.color = primaryColor;
tg.MainButton.has_shine_effect = true;
*/

const data_user = {}; // tg.initDataUnsafe.user;
const phonePattern = /^(?:\+7\d{10}|\8\d{10}|\+7-\d{3}-\d{3}-\d{2}-\d{2}|\+7\s\(\d{3}\)\s\d{3}-\d{2}-\d{2})$/;
const timePattern = /^(0[0-9]|1[0-9]|2[0-3]):([0-5][0-9])$/;

function escapeHtml(str) {
    return str.replace(/['"\\`]/g, (match) => {
        switch (match) {
            case "'":
                return "\\'";

            case '"':
                return '\\"';

            case '`':
                return "\\`";

            case '\\':
                return "\\\\";

            default:
                return match; // На всякий случай
        }
    });
}

function togglePlusItem(itemId, price, img, name, counter, basketId=false) {
    let basket = JSON.parse(localStorage.getItem(`basket_${CODE_BOT}`)) || [];
    let item = basket.find(i => i.id === itemId);
	let index;
    let count_max = counter; 
	
    if (!item) { 
        let newItem = { id: itemId, count: 1, price: price, img_item: img, name: name, count_max: count_max }; 
        basket.push(newItem); 
		index = basket.indexOf(newItem); 
		
    } else {
		index = basket.indexOf(item); 
		
		if (basket[index].count >= count_max) {
			return
		} 
		
		basket[index].count += 1;
		basket[index].price += price;
		
		if (basket[index].count >= count_max) {
			UpdatePlus(basket[index].id, 0);
		}
    }
	
    localStorage.setItem(`basket_${CODE_BOT}`, JSON.stringify(basket));
	UpdateTextButton(basket[index].id, basket[index].price, basket[index].count);
	
	if (basketId) {
		UpdateTextBasket(basket[index].id, basket[index].price, basket[index].count);
		toggleTotalPriceItemMainButton(basket);
	} else {
		toggleTotalPriceItemSecondaryButton(basket);
	}
	toggleCountItem(1);
}

function toggleMinusItem(itemId, price, basketId=false) {
	let basket = JSON.parse(localStorage.getItem(`basket_${CODE_BOT}`));
	let item = basket.find(i => i.id === itemId); 

	if (item) { 
	    let index = basket.indexOf(item); 
			
		basket[index].count -= 1;
		basket[index].price -= price;
		
		toggleCountItem(-1);
		
		if (basket[index].count == 0) {
			QuantityControlShort(basket[index].id, price, basket[index].img_item, basket[index].name, basket[index].count_max);
			
			if (basketId) {
				RemoveItemBasket(basket[index].id);
			}
			
			basket.splice(index, 1); 
			
		} else {
			UpdateTextButton(basket[index].id, basket[index].price, basket[index].count);
			UpdatePlus(basket[index].id, 1);
			
			if (basketId) {
				UpdateTextBasket(basket[index].id, basket[index].price, basket[index].count);
			}
		}
		
		localStorage.setItem(`basket_${CODE_BOT}`, JSON.stringify(basket));
		if (!basketId) {
			toggleTotalPriceItemSecondaryButton(basket);
		} else {
			toggleTotalPriceItemMainButton(basket)
		}
	}
}	    

function UpdatePlus(itemId, opacity) {
	document.querySelectorAll(`.Panel-${itemId}`).forEach(item => { 
		item.getElementsByClassName('button_plus')[0].style.opacity = opacity;
	});
}

function UpdateTextButton(itemId, price, count) {
	document.querySelectorAll(`.Panel-${itemId}`).forEach(item => { 
		item.getElementsByClassName('quantityControl_quantity')[0].textContent = `${price} • ${count}`;
	});
}

function UpdateTextBasket(itemId, price, count) {
	var basket_item = document.getElementById(`basket_${itemId}`);
	basket_item.getElementsByClassName('_quantity__basket')[0].innerText = count;
	basket_item.getElementsByClassName('_cost_basket')[0].innerText = `${price} ₽`;	
}

function RemoveItemBasket(itemId) {
	document.getElementById(`basket_${itemId}`).remove();
}

function toggleTotalPriceItemSecondaryButton(basket) {
	if (tg.MainButton.isVisible) {
		tg.MainButton.hide();
	}
	
	let totalPrice = 0;
 
    if (basket) {
		totalPrice += basket.reduce((total, item) => total + item.price, 0); 
	}
	
	if (totalPrice > 0) { // если общая сумма корзины больше 0
		tg.SecondaryButton.setText(`Корзина: ${totalPrice}₽`); // выводим кнопку с общей ценой товара
	    
		tg.SecondaryButton.hide()
		tg.SecondaryButton.show()
		
		
		if (!tg.SecondaryButton.isVisible) { // если кнопка не видна
			tg.SecondaryButton.show(); // выводим кнопку
		}
	} else {
		tg.SecondaryButton.hide(); // скрываем кнопку
	}
}

function toggleTotalPriceItemMainButton(basket) {
	if (tg.SecondaryButton.isVisible) {
		tg.SecondaryButton.hide();
	}
	
	let work = document.getElementById('locationWork').getAttribute('data-work');
	
	let totalPrice = 0;
	
	if (basket) {
		totalPrice += basket.reduce((total, item) => total + item.price, 0); 
	}
	
	if (totalPrice > 0) { // если общая сумма корзины больше 0
		if (work == 'False') {
			tg.MainButton.setText(`Сейчас мы закрыты`);
			tg.MainButton.show()
			
		} else {
			tg.MainButton.setText(`Оформить заказ: ${totalPrice}₽`); // выводим кнопку с общей ценой товара
		}
	    
		tg.MainButton.hide()
		tg.MainButton.show()
		
		
		if (!tg.MainButton.isVisible) { // если кнопка не видна
			tg.MainButton.show(); // выводим кнопку
		}
		
	} else {
		tg.MainButton.hide(); // скрываем кнопку
		document.querySelector('._content_basket').innerHTML = '<h1 style="color: #fff;">Корзина пуста</h1>';
	}
	
	document.getElementsByClassName('___amount_bottom_basket')[0].innerText = `${totalPrice} ₽`
}

/*
tg.onEvent("secondaryButtonClicked", function() { 
	CreateBasket();
});
*/

function toggleCountItem(add) {
	const count_basket = document.getElementById('count_basket');
	
	count_basket.textContent = Number(count_basket.textContent) + add;
}

/*
tg.onEvent('backButtonClicked', () => {
	CloseBasket();
});
*/

function CreateBasket() {
	document.getElementsByTagName('html')[0].style.overflowY = 'hidden';
	tg.BackButton.show();
	document.getElementsByClassName('wrapper_mod')[0].innerHTML = '';
	
	let input_fullname = '';
	let input_phone = '';
	let input_username = '';
	let input_time = '';
	let map_onclick = '';
	const devices = JSON.parse(localStorage.getItem(`devices_${CODE_BOT}`)) || 1;
	
	if (MapMode) {
		map_onclick = 'onclick="UpdateOverlayMap(true)"';
	}
	
	if (REQUIRED_FULLNAME) {
		const fullname = JSON.parse(localStorage.getItem(`fullname_${CODE_BOT}`)) || '';
		input_fullname = `<label class="_container_basket _container_surmd_30 _fullname_container">
						      <input id="input_fullname" placeholder="Ваше ФИО" value="${fullname}" oninput="ValidFullName(event)">
						  </label>`;
	}
	
	if (REQUIRED_PHONE) {
		let phone_number = JSON.parse(localStorage.getItem(`phone_${CODE_BOT}`)) || '';
		input_phone = `<label class="_container_basket _container_surmd_30 _phone_container">
							<input id="input_phone" placeholder="+7-911-625-39-23" value="${phone_number}" oninput="ValidPhone(event)">
						</label>`;
	}
	
	if (REQUIRED_USERNAME) {
		input_username = `<div class="_preorderOptions__item_basket">
						      <div class="_wrapper_basket__">
							      <button class="_container_basket__ button_contact">
								      <img class="_emoji_basket" src="/static/images/basic/telegram.png" />
								      <span class="_text_basket" id="payment_basket">Telegram: ${data_user.username || "задайте имя пользователя в настройках телеграм @..."}</span>
								  </button>
							  </div>
						  </div>`;
	}
	
	if (REQUIRED_PREPARE) {
		let time = '';
		let work = document.getElementById('locationWork').getAttribute('data-work');
		let work_time = document.getElementById('locationWork').getAttribute('data-work-time');
		
		if (work == 'False') {
			if (work_time) {
				time = `Мы сейчас закрыты, откроемся ${work_time}`;
				
			} else {
				time = 'Мы сейчас закрыты';
			}
			
		} else {
			let currentDate = new Date();
			let hours = currentDate.getHours();
			let minutes = currentDate.getMinutes();
			
			let work_time_split = work_time.split(':');
			
			let work_time_hours = Number(work_time_split[0]);
			if (work_time_hours === 0) {
				work_time_hours = 24;
			}
			let work_time_minutes = Number(work_time_split[1]);
			
			work_time_hours += work_time_minutes / 60;
			
			if (hours < work_time_hours) { 
				if ((hours + 1) < work_time_hours || minutes < 30) {
					if (minutes < 15) {
						time += hours + ':30';
						localStorage.setItem(`prepare_${CODE_BOT}`, JSON.stringify(time));
						
					} else {
						time += (hours + 1) + ':00';
						localStorage.setItem(`prepare_${CODE_BOT}`, JSON.stringify(time));
					}
					
					time = 'Сделать к ' + time;
				}
			}
			
			if (time == '') {
				time = 'К сожалению, сейчас мы закрываемся';
			}
		}
		
		input_time = `<div class="_dueDatePopupWithButton_basket">
						<div class="_wrapper_basket__">
							<button class="_container_basket__ button_time_ready" onclick="TimeReady()">
								<img class="_emoji_basket" src="/static/images/basic/alarmClock.png" />
								<span class="_text_basket">${time}</span>
								<i class="fa-solid fa-arrow-right"></i>
							</button>
						</div>
					</div>`;
	}
	
	BASKET.innerHTML = `<div class="_modalWrapper_basket">
							<div class="_modalContainer_basket">
								<aside class="_sidebar_basket">
									<div class="_cartHeader_basket">
										<div class="_cartTitle_basket">
											<h1 class="_cartTitle_">Ваш заказ</h1>
										</div>
									</div>
									<div class="_cartContent_basket">
										<div class="_cartItemsInfoWrapper_basket">
											<div class="_cartItemsInfo_basket">
												<div class="_contentWrapper_basket">
													<div class="_content_basket">
													</div>
												</div>
												<div class="_cutlery_basket">
													<img class="_cutlery__emoji_basket" src="/static/images/basic/forkAndKnife.png" />
													<span class="_cutlery__title_basket">Приборы</span>
													<div class="_quantityControl_basket _cutlery_quantityControl_basket">
														<button class="_btn__basket _btn_left__basket" onclick="DevicesUpdate(${-1})">
															<i class="fa-solid fa-minus"></i>
														</button>
														<span class="_quantity__basket" id="quantity_devices">${devices}</span>
														<button class="_btn__basket _btn_right__basket" onclick="DevicesUpdate(${1})">
															<i class="fa-solid fa-plus"></i>
														</button>
													</div>
												</div>
												<div class="_comment_basket">
													<label class="_container_basket">
														<textarea id="comment_basket" placeholder="Комментарий к заказу" maxlength="400" style="height: 49px !important;"></textarea>
													</label>
												</div>
											</div>
										</div>
									</div>
									<div class="_receivingInfoTitle_basket">
										<h1 class="_cartTitle_basket"></h1>
									</div>
									<div class="_receivingInfoWrapper_basket">
										<div class="_wrapper_basket">
											<div class="wrapper_mod" style="padding: 0;">
												<div class="SwitcherContainer">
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
												</div>
											</div>
											${input_time}
										</div>
									</div>
									<div class="_paymentInfoTitle_basket">
										<h1 class="_cartTitle_basket">Оплата</h1>
									</div>
									<div class="_paymentInfoWrapper_basket">
										<div class="_cart_basket">
											<div class="_preorderOptions__container_basket">
												<div class="_preorderOptions__item_basket">
													<div class="_wrapper_basket__">
														<button class="_container_basket__ button_get_order">
															<img class="_emoji_basket" src="/static/images/basic/purse.png" />
															<span class="_text_basket" id="payment_basket">При получении</span>
														</button>
													</div>
												</div>
												${input_fullname}
												${input_phone}
												${input_username}
												<label class="_container_basket _container_surmd_30 _points_container">
													<input id="input_points" placeholder="Списать баллы" value="" oninput="ValidPoints(event)">
												</label>
											</div>
											<div class="_summaryInfo_basket">
												<div class="_container_bottom_basket">
													<p class="_textStyle_bottom_basket">Сумма заказа</p>
													<p class="_textStyle_bottom_basket ___amount_bottom_basket"></p>
												</div>
											</div>
										</div>
									</div>
								</aside>
							</div>
							<button class="_closeButton_basket" type="button">
								<i class="fa-solid fa-xmark"></i>
							</button>
						</div>`;
    document.getElementsByTagName('body')[0].style = 'overflow-y: hidden;';
    document.getElementsByClassName('content')[0].style.opacity = '0';
	document.getElementsByClassName('_closeButton_basket')[0].addEventListener('click', CloseBasket);
	const basket = JSON.parse(localStorage.getItem(`basket_${CODE_BOT}`));
	loadBasket(basket);
	toggleTotalPriceItemMainButton(basket);
	InitButtonSwitcher();
}

function QuantityControlFull(id, price, image_, name, count_max) {
	name = escapeHtml(name);
	
	document.querySelectorAll(`.Panel-${id}`).forEach(item => { 
		let old_price = item.getElementsByClassName("old_price");
		let button_opacity = '';
		
		if (old_price.length > 0) {
			old_price = `<p class="old_price">${old_price[0].innerHTML}</p>`;
		} else {
			old_price = '';
		}
		
		if (count_max == 1) {
			button_opacity = `style="opacity: 0;"`;
		}
		
		item.innerHTML = `${old_price}
						  <div class="quantityControl_full">
							  <button class="quantityControl_button button_minus" onclick="toggleMinusItem(${id}, ${price})">
								  <i class="fa-solid fa-minus"></i>
							  </button>
							  <span class="quantityControl_quantity quantityControl_quantity_indented">
								${price} • 1
							  </span>
							  <button class="quantityControl_button button_plus" ${button_opacity} onclick="togglePlusItem(${id}, ${price}, '${image_}', '${name}', ${count_max})">
								  <i class="fa-solid fa-plus"></i>
							  </button>
						  </div>`;
	});
	
    togglePlusItem(id, price, image_, name, count_max);
}

function QuantityControlShort(id, price, image_, name, count_max) {
	name = escapeHtml(name);
	
	document.querySelectorAll(`.Panel-${id}`).forEach(item => { 
		var old_price = item.getElementsByClassName("old_price");
		
		if (old_price.length > 0) {
			old_price = `<p class="old_price">${old_price[0].innerHTML}</p>`;
		} else {
			old_price = '';
		}
		
		item.innerHTML = `${old_price}
						  <button class="quantityControl_short" type="button" onclick="QuantityControlFull(${id}, ${price}, '${image_}', '${name}', ${count_max})">
							  <span class="quantityControl_quantity quantityControl_quantity_indented">
								  ${price} ₽
							  </span>
							  <i class="fa-solid fa-plus"></i>
						  </button>`;
	});
}

function DevicesUpdate(add) {
	let devices = JSON.parse(localStorage.getItem(`devices_${CODE_BOT}`)) || 1;
	
	devices += add;
	
	if (devices < 1) { 
		return;
	}
	
	document.querySelector('._cutlery_basket').getElementsByClassName('_quantity__basket')[0].innerText = devices;
	
	localStorage.setItem(`devices_${CODE_BOT}`, JSON.stringify(devices));
}

function UpdateOpacityBasket(value_opacity, cart_title) {
	const basket_content = document.querySelector('._sidebar_basket');
	basket_content.getElementsByClassName('_cartContent_basket')[0].style.opacity = value_opacity;
	basket_content.getElementsByClassName('_receivingInfoTitle_basket')[0].style.opacity = value_opacity;
	basket_content.getElementsByClassName('wrapper_mod')[0].style.opacity = value_opacity;
	basket_content.getElementsByClassName('_paymentInfoTitle_basket')[0].style.opacity = value_opacity;
	basket_content.getElementsByClassName('_paymentInfoWrapper_basket')[0].style.opacity = value_opacity;
	
	if (value_opacity == 0) {
		document.getElementsByClassName('_sidebar_basket')[0].style = 'overflow-y: hidden';
		
	} else {
		document.getElementsByClassName('_sidebar_basket')[0].style = 'overflow-y: auto';
	}
	basket_content.getElementsByClassName('_cartTitle_')[0].innerText = cart_title;
}
	
function TimeReady() {
	UpdateOpacityBasket('0', 'Время');
	
	let work = document.getElementById('locationWork').getAttribute('data-work');
	let work_time = document.getElementById('locationWork').getAttribute('data-work-time');
	let li_elements = '';
	
	if (work == 'False') {
		if (work_time) {
			work_time = `Мы сейчас закрыты, откроемся ${work_time}`;
			
		} else {
			work_time = 'Мы сейчас закрыты';
		}
		
		li_elements += `<li>
							<div class="_listItem_time __selected_time ___firstItemMargin_time">
								${work_time}
							</div>
						</li>`;
						
	} else {
		let currentDate = new Date();
		let hours = currentDate.getHours();
		
		let work_time_split = work_time.split(':');
		
		let work_time_hours = Number(work_time_split[0]);
		if (work_time_hours === 0) {
			work_time_hours = 24;
		}	
		let work_time_minutes = Number(work_time_split[1]);
		
		work_time_hours += work_time_minutes / 60;
		
		if (currentDate.getMinutes() < 15) {
			hours += 0.5;
			currentDate.setMinutes(30);
		
		} else {
			hours += 1;
			currentDate.setHours(hours);
			currentDate.setMinutes(0);
		}
		
		let min_time = hours;
		
		for (i = min_time; i < work_time_hours; i += 0.5) {
			let time;
			let minutes = String(currentDate.getMinutes());
			if (minutes.length < 2) {
				minutes += '0';
			} 
			
			hours = currentDate.getHours();
			
			let class_time = '_listItem_time';
			
			time = `${hours}:${minutes}`;
			
			currentDate.setMinutes(parseInt(minutes) + 30);
			
			if (i == min_time) {
				class_time += ' __selected_time ___firstItemMargin_time';
				
			} else if ((i + 0.5) >= work_time_hours) {
				class_time += ' ___lastItemMargin_time';
			}
			
			li_elements += `<li>
								<div class="${class_time}">
									${time}
								</div>
							</li>`;
		}
		
		if (li_elements == '') {
			li_elements += `<li>
								<div class="_listItem_time __selected_time ___firstItemMargin_time">
									К сожалению, сейчас мы закрываемся
								</div>
							</li>`;
		}
		
	}
	
	document.getElementsByClassName('_dueDatePopupWithButton_basket')[0].innerHTML = `<div class="_dropdownLists">
																						<ul class="_dueDateListContainer">
																							${li_elements}
																						</ul>
																					  </div>
																					  <button class="_button_save">
																					      Сохранить
																					  </button>`;
	document.querySelectorAll('._listItem_time').forEach(item => { 
		item.addEventListener('click', function (event) {
			document.getElementsByClassName('__selected_time')[0].classList.remove('__selected_time');
			event.target.classList.add('__selected_time');
		});
	});
	
	document.getElementsByClassName('_button_save')[0].addEventListener('click', function () {
		UpdateOpacityBasket('1', 'Ваш заказ');
		
		let time = document.getElementsByClassName('__selected_time')[0].innerText;
		localStorage.setItem(`prepare_${CODE_BOT}`, JSON.stringify(time));
		
		if (timePattern.test(time)) {
			time = 'Сделать к ' + time;
		} 
		
		document.getElementsByClassName('_dueDatePopupWithButton_basket')[0].innerHTML = `<div class="_wrapper_basket__">
																							<button class="_container_basket__ button_time_ready">
																								<img class="_emoji_basket" src="/static/images/basic/alarmClock.png" />
																								<span class="_text_basket">${time}</span>
																								<i class="fa-solid fa-arrow-right"></i>
																							</button>
																						  </div>`;
	    document.getElementsByClassName('button_time_ready')[0].addEventListener('click', TimeReady);
	});
}

function ValidFullName(event) {
	if (event.target.value != '') {
		event.target.parentNode.classList.remove('__error');
		event.target.parentNode.classList.add('__valid');
		localStorage.setItem(`fullname_${CODE_BOT}`, JSON.stringify(event.target.value));
		
	} else {
		event.target.parentNode.classList.remove('__valid');
		event.target.parentNode.classList.add('__error');
	}
}

function ValidPhone(event) {
	if (phonePattern.test(event.target.value)) {
		event.target.parentNode.classList.remove('__error');
		event.target.parentNode.classList.add('__valid');
		let phone_number = event.target.value.replace(/\D/g, '')
		phone_number = `+7 (${phone_number.slice(1, 4)}) ${phone_number.slice(4, 7)}-${phone_number.slice(7, 9)}-${phone_number.slice(9, 11)}`;
		localStorage.setItem(`phone_${CODE_BOT}`, JSON.stringify(phone_number));
		
	} else {
		event.target.parentNode.classList.remove('__valid');
		event.target.parentNode.classList.add('__error');
	}
}

function ValidPoints(event) {
	let input_points = Number(event.target.value);
	
	if (!parseInt(input_points)) {
		if (input_points == 0) {
			event.target.parentNode.classList.remove('__valid');
			event.target.parentNode.classList.remove('__error');
			
		} else {
			event.target.parentNode.classList.remove('__valid');
			event.target.parentNode.classList.add('__error');
		}
		
	} else {
		const basket = JSON.parse(localStorage.getItem(`basket_${CODE_BOT}`));
		let totalPrice = 0;
 
		if (basket) {
			totalPrice += basket.reduce((total, item) => total + item.price, 0); 
		}
	
		if ((totalPrice / 2) < input_points || input_points > parseInt(document.getElementById('points_id').innerText) || input_points < 0) {
			event.target.parentNode.classList.remove('__valid');
			event.target.parentNode.classList.add('__error');
			
		} else {
			event.target.parentNode.classList.remove('__error');
			event.target.parentNode.classList.add('__valid');
		}
	}
}

function SearchProduct(event) {
	const name = event.target.value.toLowerCase();
	
	const filteredProducts = GOODS[1][1].filter(product => 
		product[1].name.toLowerCase().includes(name)
	);
	
	RenderGoodsFilter(filteredProducts);
}

function RenderGoodsFilter(filteredProducts) {
	document.getElementsByClassName('dishesBlock')[0].remove();
	
	if (filteredProducts.length > 0) {
		const basket = JSON.parse(localStorage.getItem(`basket_${CODE_BOT}`)) || [];

		renderGoods([GOODS[0], [GOODS[1][0], filteredProducts]], basket, header=false);
		
	} else {
		let out = '<div class="dishesBlock"><h1 style="color: #fff">Товары не найдены</h1></div>';
		
		$('.menu').append(out);
	}
}

async function fetch_order_request(data) {
	showLoadingOverlay();
	
	let url = window.location.pathname;
	
	const response = await fetch(`https://${window.location.host}/${CODE_BOT}/order_request`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json; charset=utf-8'
		},
		body: JSON.stringify(data)
	});
	
    document.getElementsByClassName('_sidebar_basket')[0].scrollTop = 0;
	UpdateOpacityBasket('0', 'Ваш заказ');
	
	if (response.status == 200) {
		answer = await response.json()
		
		if (answer.flag) {
			document.getElementsByClassName('_dueDatePopupWithButton_basket')[0].innerHTML = `<div class="answer_server">
																								  <img class="img_answer_server" src="/static/images/basic/checkMark.png" />
																								  <h1 class="text_answer_server">${answer.text}</h1>
																							  </div>`;
			localStorage.setItem(`basket_${CODE_BOT}`, JSON.stringify([]));
			
			document.getElementsByClassName('_closeButton_basket')[0].addEventListener('click', () => {
				location.reload();
			});
			
			tg.onEvent('backButtonClicked', () => {
				location.reload();
			});
			
		} else {
			document.getElementsByClassName('_dueDatePopupWithButton_basket')[0].innerHTML = `<div class="answer_server">
																								  <img class="img_answer_server" src="/static/images/basic/warningMark.png" />
																								  <h1 class="text_answer_server">${answer.text}</h1>
																							  </div>`;
		}
		
	} else {
		document.getElementsByClassName('_dueDatePopupWithButton_basket')[0].innerHTML = `<div class="answer_server">
																						      <img class="img_answer_server" src="/static/images/basic/crossMark.png" />
																						      <h1 class="text_answer_server">Ошибка: Попробуйте заказать еще раз</h1>
																						  </div>`;
	    localStorage.setItem(`basket_${CODE_BOT}`, JSON.stringify([]));
		
		document.getElementsByClassName('_closeButton_basket')[0].addEventListener('click', () => {
			location.reload();
		});
			
		tg.onEvent('backButtonClicked', () => {
			location.reload();
		});
	}
	
	hideLoadingOverlay();
}

/*
tg.MainButton.onClick(() => { 
	let work = document.getElementById('locationWork').getAttribute('data-work');

	if (work == 'False') {
		return 
	}
	
	const basket = JSON.parse(localStorage.getItem(`basket_${CODE_BOT}`)) || null;
	let points = document.getElementById('input_points').value;
	let fullname = null;
	let phone = null;
    let prepare = null;
	const username =  data_user.username || null;
	
	if (REQUIRED_PREPARE) {
		prepare = JSON.parse(localStorage.getItem(`prepare_${CODE_BOT}`)) || null;
		
		if (!prepare) {
			return
		}
	}
	
	if (REQUIRED_FULLNAME) {
		fullname = JSON.parse(localStorage.getItem(`fullname_${CODE_BOT}`)) || null;
		
		if (!fullname) {
			document.getElementsByClassName('_fullname_container')[0].classList.add('__error');
		}
	}
	
	if (REQUIRED_PHONE) {
		phone = JSON.parse(localStorage.getItem(`phone_${CODE_BOT}`)) || null;
		
		if (!phone) {
			document.getElementsByClassName('_phone_container')[0].classList.add('__error');
		}
	}
 
	if (REQUIRED_USERNAME) {
		if (!username) {
			document.getElementsByClassName('button_contact')[0].classList.add('__error');
		}
    }
	
	const error = document.querySelector('.__error');
	
	if (!basket || error) {
		return
	}
	
	if (!points) {
		points = 0;
		
	} else {
		points = Number(points);
	}
	
	const devices = JSON.parse(localStorage.getItem(`devices_${CODE_BOT}`)) || 1;
	localStorage.setItem(`devices_${CODE_BOT}`, JSON.stringify(1));
	
	const comment = document.getElementById('comment_basket').value;
	
	let delivery = null;
	
	let switch_mod = JSON.parse(localStorage.getItem(`switch_mod_${CODE_BOT}`)) || null;
	
	if (switch_mod && switch_mod.swt != 0) {
		
		if (switch_mod.address != '') {
			delivery = '';
			const delivery_name = {'address': 'Адрес', 'entrance': ', Подъезд', 'floor': ', Этаж', 'office': ', Кв/Офис', 'comment': ', Комментарий к адресу'};
			
			['address', 'entrance', 'floor', 'office', 'comment'].forEach(key => {
				if (switch_mod[key] != '') {
					delivery += `${delivery_name[key]}: ${switch_mod[key]}`;
				}
			});
		}
	}
	
	const payment = document.getElementById('payment_basket').innerText;

	let items = [];
	
	for (const key in basket) {
		const good = basket[key];
		items.push({'id': good.id, 'count': good.count});
	}
	
    const data = {
		devices: devices,
		comment: comment,
		delivery: delivery,
		prepare: prepare,
		payment: payment,
		fullname: fullname,
		phone: phone,
		username: username,
		points: points,
		items: items
    };
	
    fetch_order_request(data);
	tg.MainButton.hide()
});
*/
