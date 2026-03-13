let GOODS;
let SALE;
let NEW;
let PRICE_SPIN;

const CODE_BOT = window.location.pathname.match(/\/([^\/]+)\//)[1];
const rootStyles = getComputedStyle(document.documentElement);
const primaryColor = rootStyles.getPropertyValue('--primary_color').trim();

const BASKET = document.getElementById('basket');
const REQUIRED_FULLNAME = 'True' === BASKET.getAttribute('data-required-fullname');
const REQUIRED_PHONE = 'True' === BASKET.getAttribute('data-required-phone');
const REQUIRED_USERNAME = 'True' === BASKET.getAttribute('data-required-username');
const REQUIRED_PREPARE = 'True' === BASKET.getAttribute('data-required-prepare');

let header = document.getElementsByTagName('header')[0];
const PICKUP = document.getElementById('pickup_mode').getAttribute('data-pickup');
const MapMode = document.getElementById('pickup_mode').getAttribute('data-map') === 'True';

let ForMapMode = `oninput="SaveAddressButton(event, 'address')"`;
if (MapMode) {
	ForMapMode = 'readonly';
	document.getElementById('addressPickupInput').value = PICKUP;
	document.getElementsByClassName('addressViewButton')[0].addEventListener('click', UpdateOverlayMap);
}

const ContentDiv = document.querySelector('.content');
const loadingOverlay = document.getElementById('loading');

const showLoadingOverlay = () => {
	ContentDiv.classList.add('fade-out');
	loadingOverlay.style.display = 'flex';
};

const hideLoadingOverlay = () => {
	ContentDiv.classList.remove('fade-out');
	loadingOverlay.style.display = 'none';
};

function use_header_data() {
	let greetings_user = document.getElementById('greetings_user');
	
	if (greetings_user) {
		greetings_user.innerText += `, ${data_user.first_name}`;
	}
	
	document.getElementById('avatar_user').src = data_user.photo_url;
}

function use_profile_data() {
	document.getElementById('big_avatar_user').src = data_user.photo_url;
	document.getElementById('name_user').innerText += data_user.first_name;
}

function SaveAddressButton(event, name) {
	const switch_mod = JSON.parse(localStorage.getItem(`switch_mod_${CODE_BOT}`));
	switch_mod[name] = event.target.value;
	localStorage.setItem(`switch_mod_${CODE_BOT}`, JSON.stringify(switch_mod));
}

function SelectButtonSwitcher(event) {
	const switch_mod = JSON.parse(localStorage.getItem(`switch_mod_${CODE_BOT}`));
	const title_address = document.getElementById('titleAddressMap');
	const buttonAddress = document.getElementById('buttonAddressMap')
	const formDeliveryAddress = document.getElementById('formDeliveryAddress');
	const formPickupAddress = document.getElementById('formPickupAddress');
	
	document.querySelectorAll(`.button_switcher`).forEach(btn => {
		if (btn.id != event.target.id) {
			btn.classList.remove('_button_selected_');
		
		} else if (!btn.classList.contains('_button_selected_')) {
			btn.classList.add('_button_selected_');
		}
	});
	
	const addressContents = document.querySelectorAll('.addressContent');
	const title = document.getElementsByClassName('_receivingInfoTitle_basket');
	const yellowBubbles = document.querySelectorAll('.yellowBubble');
	
	if (event.target.id == 'delivery') {
		if (title.length > 0) {
			title[0].getElementsByClassName('_cartTitle_basket')[0].innerText = 'Доставка';
		}
		
		yellowBubbles.forEach(bubble => {
			bubble.style = 'height: 100%;';
		});
		
		addressContents.forEach(addressContent => {
			addressContent.innerHTML = `<img class="SwitcherIcon" src="/static/images/basic/car.png" />
										<div>
											<div class="addressInfo">
												<div class="addressText">
													<input class="_text_" id="address_value" type="text" placeholder="Адрес доставки" value="${switch_mod.address}" ${ForMapMode}>
												</div>
											</div>
										</div>`;
		});
							
		switch_mod.swt = 1;	
		
		if (MapMode) {
			title_address.innerText = 'Укажите адрес доставки';
			formDeliveryAddress.style.display = 'flex';
			formPickupAddress.style.display = 'none';
			buttonAddress.innerText = 'Доставить по данному адресу';
		}
			
	} else {
		if (title.length > 0) {
			title[0].getElementsByClassName('_cartTitle_basket')[0].innerText = 'С собой';
		}
		
		yellowBubbles.forEach(bubble => {
			bubble.style = 'height: 100%; left: 50%;';
		});
		
		addressContents.forEach(addressContent => {
			addressContent.innerHTML = `<img class="SwitcherIcon" src="/static/images/basic/lollipop.png" />
										<div>
											<div class="addressInfo">
												<div class="addressText">
													<span class="_text_" style="padding-top: 0.3rem; width: 16.8rem;">${PICKUP}</span>
												</div>
											</div>
										</div>`;
		});
		
		switch_mod.swt = 0;
		
		if (MapMode) {
			title_address.innerText = 'Самомывоз';
			formPickupAddress.style.display = 'flex';
			formDeliveryAddress.style.display = 'none';
			buttonAddress.innerText = 'Заберу сам';
		}
	}
	
	localStorage.setItem(`switch_mod_${CODE_BOT}`, JSON.stringify(switch_mod));
}

function InitButtonSwitcher() {
	let switch_mod = JSON.parse(localStorage.getItem(`switch_mod_${CODE_BOT}`)) || null;
	
	if (!switch_mod || Object.keys(switch_mod).length != 6) {
		switch_mod = {swt: 0, address: '', entrance: '', floor: '', office: '', comment: ''};
		localStorage.setItem(`switch_mod_${CODE_BOT}`, JSON.stringify(switch_mod));
	}
	
	let switch_button;
	
	if (switch_mod.swt == 1) {
		switch_button = 'delivery';
		
	} else if (switch_mod.swt == 0) {
		switch_button = 'pickup';
		
	} else {
		return;
	}
	
	document.querySelectorAll(`#${switch_button}`).forEach(btn => {
		btn.classList.add('_button_selected_');
	});
	
	const addressContents = document.querySelectorAll('.addressContent');
	const title = document.getElementsByClassName('_receivingInfoTitle_basket');
	const yellowBubbles = document.querySelectorAll('.yellowBubble');
	
	if (switch_button == 'delivery') {
		if (title.length > 0) {
			title[0].getElementsByClassName('_cartTitle_basket')[0].innerText = 'Доставка';
		}
		
		yellowBubbles.forEach(bubble => {
			bubble.style = 'height: 100%;';
		});
		
		addressContents.forEach(addressContent => {
			addressContent.innerHTML = `<img class="SwitcherIcon" src="/static/images/basic/car.png" />
										<div>
											<div class="addressInfo">
												<div class="addressText">
													<input class="_text_" id="address_value" type="text" placeholder="Адрес доставки" value="${switch_mod.address}" ${ForMapMode}>
												</div>
											</div>
										</div>`;
		});
		
	} else {
		if (title.length > 0) {
			title[0].getElementsByClassName('_cartTitle_basket')[0].innerText = 'С собой';
		}
		
		yellowBubbles.forEach(bubble => {
			bubble.style = 'height: 100%; left: 50%;';
		});
		
		addressContents.forEach(addressContent => {
			addressContent.innerHTML = `<img class="SwitcherIcon" src="/static/images/basic/lollipop.png" />
										<div>
											<div class="addressInfo">
												<div class="addressText">
													<span class="_text_" id="address_pickup" style="padding-top: 0.3rem; width: 16.8rem;">${PICKUP}</span>
												</div>
											</div>
										</div>`;
		});
	}
}

function UpdateOverlayMap(control) {
	const OverlayMap = document.getElementById('OverlayMap');
	const switch_mod = JSON.parse(localStorage.getItem(`switch_mod_${CODE_BOT}`));
	const html_page = document.getElementsByTagName('html')[0];
	
	if (control) {
		html_page.style.overflowY = 'hidden';
		
		const title_address = document.getElementById('titleAddressMap');
		const buttonAddress = document.getElementById('buttonAddressMap')
		const formDeliveryAddress = document.getElementById('formDeliveryAddress');
		const formPickupAddress = document.getElementById('formPickupAddress');
		
		for (const key of Object.keys(switch_mod).slice(1)) {
			document.getElementById(`${key}AddressMap`).value = switch_mod[key] || '';
		}
		
		OverlayMap.style.display = 'block';
		
		if (switch_mod.swt == 1) {
			title_address.innerText = 'Укажите адрес доставки';
			formDeliveryAddress.style.display = 'flex';
			formPickupAddress.style.display = 'none';
			buttonAddress.innerText = 'Доставить по данному адресу';
			
		} else if (switch_mod.swt == 0) {
			title_address.innerText = 'Самомывоз';
			formPickupAddress.style.display = 'flex';
			formDeliveryAddress.style.display = 'none';	
			buttonAddress.innerText = 'Заберу сам';
		}
		
	} else {
		html_page.style.overflowY = 'auto';
		OverlayMap.style.display = 'none';
		
		if (switch_mod.swt == 1) {
			document.getElementById('address_value').value = switch_mod.address;
		}
	}
}

document.addEventListener('DOMContentLoaded', () => {
	const loadScripts = (url) => {
		let basket;
		use_header_data();
		header.style = 'position: relative; z-index: 0;';

		InitButtonSwitcher();
		
		if (url.includes('/shop')) {
			renderSales(url);
			
            $('document').ready(function() {
				const menu_header = document.getElementsByClassName('dishesBlock')[0].getBoundingClientRect().top - document.getElementsByClassName('menu')[0].getBoundingClientRect().top;
				const search_button = document.getElementsByClassName('filter_buttons_block')[0].getBoundingClientRect();
				const add_for_max_visible_end = window.innerWidth - document.getElementsByClassName('menu_header_content')[0].getBoundingClientRect().right;
				const add_for_max_visible_start = document.getElementsByClassName('dishGroupHeaderBlock')[0].getBoundingClientRect().left;
				
	            FetchGoods(url, basket);
            });
			
		} else if (url.includes('/wheel')) {
			header.style = 'position: sticky; z-index: 1000;';
			
			let new_url = url.split('/');
			new_url.pop();
	
			fetch(`${new_url.join('/')}/api/wheel`)
                .then(response => response.json())
                .then(data_full => {
					const data = data_full[0];
					const currency = data_full[1];
					
					let segments_name = []
					let segments = []
					for (var key in data) {
						segments_name.push(data[key].name)
						segments.push({index: data[key].id, name: data[key].name})
					}
		            const wheelOfFortune = new WheelOfFortune(document.querySelector('.wheel-of-fortune'), segments_name, currency)
			        
					document.getElementById("button_wheel").addEventListener("click", spin);

		            function spin(event) {
			            wheelOfFortune.spin(url, segments, FreeTimeFunc)
		            }
	            })
		    
			const time_free_spin = document.getElementById('time_spin').getAttribute('data-time');
			PRICE_SPIN = document.getElementById('button_wheel').getAttribute('data-spin');
			
			if (time_free_spin != '') {
				let time = parseInt(time_free_spin);
				
				FreeTimeFunc(time);
				
			} else {
				document.getElementById('button_wheel').style.marginBottom = '2rem';
			}
			
		} else if (url.includes('/profile')) {
			use_profile_data()
		}
		
		GenerateCountBasket(basket);
	}
	
	const loadPage = (url) => {
	    showLoadingOverlay();
		loadScripts(url);
		
		setTimeout(() => {
			history.pushState({}, '', url); // передаем url в историю браузера
			hideLoadingOverlay(); // скрываем загрузку
		}, 500);
	};
	
	loadPage(window.location.pathname);

    window.addEventListener('popstate', () => {
        loadPage(window.location.pathname);
    });
  
});

function ScrollElement() {
	event.preventDefault();
	
	const menu_header = document.getElementsByClassName('menu_header')[0].offsetHeight;
	var el_id = event.target.getAttribute('id').split('&')[1];
	
	const group = document.getElementById('group&' + el_id);
	const groupPosition = group.getBoundingClientRect().top + window.scrollY - menu_header - document.getElementsByClassName('dishGroup_title')[0].offsetHeight - 10;
	
	window.scrollTo({
		top: groupPosition,
		behavior: 'smooth'
	});	
}

function FreeTimeFunc(time) {
	const time_free_spin = document.getElementById("time_spin");
	
	const intervalTime = setInterval(() => {updateTime()}, 1000);
	
	function updateTime() {
		let minutes = Math.floor(time / 60);
		let hour = Math.floor(minutes / 60);
		minutes = minutes % 60;
		let seconds = time % 60;
		
		seconds = seconds < 10 ? "0" + seconds: seconds;
		minutes = minutes < 10 ? "0" + minutes: minutes;
		hour = hour < 10 ? "0" + hour: hour;
		time--;
		
		if (time < 0) {
			clearInterval(intervalTime);
			
			const button_wheel = document.getElementById("button_wheel");
			button_wheel.textContent = "Бесплатно";
			button_wheel.style.backgroundColor = '#00ff00';
		}
		
		time_free_spin.innerHTML = `${hour}:${minutes}:${seconds}`;
	}
	
	document.getElementById('free_spin_text').style.display = 'block';
}

function ScrollPage() {
	const menu_header = document.getElementsByClassName('menu_header')[0].offsetHeight;
	const search_button = document.getElementsByClassName('filter_buttons_block')[0].getBoundingClientRect();
	const add_for_max_visible_end = window.innerWidth - document.getElementsByClassName('menu_header_content')[0].getBoundingClientRect().right;
	const add_for_max_visible_start = document.getElementsByClassName('dishGroupHeaderBlock')[0].getBoundingClientRect().left;
	
	document.getElementById('scroll_top').addEventListener("click", function (event) {
		event.preventDefault();
		window.scrollTo({ top: 0, behavior: "smooth" });
	});
	
	function ActivateCategory() {
		event.preventDefault();
		let el_old = document.getElementsByClassName('group_active')[0];
		
		if (el_old) {
			el_old.classList.remove('group_active');
		}
		
		event.target.classList.add('group_active');
		
		let el_id = event.target.getAttribute('id').split('&')[1];
		
		dishesBlock = document.getElementsByClassName('dishesBlock')[0].innerHTML = '';
		
		if (el_id == -1) {
			loadGoods();
			
		} else {
			loadGoods(el_id);
		}
		
		const group = document.getElementsByClassName('dishesBlock')[0];
		let title = document.getElementsByClassName('dishGroup_title')[0];
		
		if (title) {
			title = title.offsetHeight + 10;
			
		} else {
			title = 0;
		}
		
		const groupPosition = group.getBoundingClientRect().top + window.scrollY - menu_header - title;
		
		window.scrollTo({
			top: groupPosition,
			behavior: 'smooth'
		});	
	
	}
		
	function UpdateMenuLink() {
		let scrollDistance = window.scrollY + (window.screen.height / 2) - menu_header;
		
		document.querySelectorAll('.dishGroup').forEach((sec) => {
			var el_id = sec.id.split('&')[1];
			let menuLink = document.getElementById(`groupWrapper&${el_id}`);
			
			if (scrollDistance > ((window.screen.height / 2) + 50)) {
				document.getElementById('scroll_top').style.display = 'flex';
				
			} else {
				document.getElementById('scroll_top').style.display = 'none';
			}
			
			if (scrollDistance >= sec.offsetTop && scrollDistance < sec.offsetTop + sec.offsetHeight) {
				if (!menuLink.classList.contains('group_active')) {
					const rect = menuLink.getBoundingClientRect();
					const isVisible = rect.left >= search_button.right && rect.right <= window.innerWidth;
					
					if (!isVisible) {
						let speed;
						
						if (rect.left < search_button.right) {
							speed = rect.left - search_button.right - add_for_max_visible_start;
							
						} else {
							speed = rect.right - window.innerWidth + add_for_max_visible_end;
						}
				
						document.getElementsByClassName('dishGroupHeaderBlock')[0].scrollBy({ left: speed, behavior: 'smooth' });
					}
					
					menuLink.classList.add('group_active');
				}
				
			} else {
				menuLink.classList.remove('group_active');
			}
		});
	}
	
	window.addEventListener('scroll', UpdateMenuLink)
		
	
	function ActivateSearch() {
		document.getElementById('search_activate').className = '_active_search';
		document.getElementById('menu_category').style.display = 'none';
	}

	function DisableSearch(event) {
		document.getElementById('menu_category').style.display = 'flex';
		document.getElementById('search_activate').className = '';
		RenderGoodsFilter(GOODS[1][2]);
		UpdateMenuLink();
	}
	
	document.querySelectorAll('.groupWrapperCategory').forEach(item => { 
		item.addEventListener('click', ActivateCategory);
	});
	
	document.getElementById('search_button').addEventListener('click', ActivateSearch);
	document.getElementById('close_button').addEventListener('click', DisableSearch);
	document.getElementById('input_search').addEventListener('input', SearchProduct);
}

function GenerateCountBasket(basket) {
	if (!basket) {
		basket = JSON.parse(localStorage.getItem(`basket_${CODE_BOT}`));
	}
	var count_basket = 0;
	
	if (basket) {
		for (const good_key in basket) {
			count_basket += basket[good_key].count
		}
    }
	
	document.getElementById('count_basket').textContent = count_basket;
}

function GenerateMenuHeader() {
	let group_header = `<li class="groupWrapperCategory">
							<a class="group group_active" id="groupCategoryWrapper&-1">Все товары</a>
					    </li>`;
	
	if (NEW.length > 0) {
		group_header += `<li class="groupWrapperCategory">
							<a class="group" id="groupCategoryWrapper&-2">Новое</a>
					    </li>`;
	}
	
	if (SALE.length > 0) {
		group_header += `<li class="groupWrapperCategory">
							<a class="group" id="groupCategoryWrapper&-3">Скидки</a>
					    </li>`;
	}
	
	for (var key in GOODS[1][0]) {
		group_header += `<li class="groupWrapperCategory">
							<a class="group" id="groupCategoryWrapper&${GOODS[1][0][key].id}">${GOODS[1][0][key].category}</a>
					    </li>`;
	}
	
	document.getElementsByClassName('dishGroupHeaderCategoryBlock')[0].innerHTML = group_header;
}

function renderSales(url) {
	let new_url = url.split('/');
	new_url.pop();
	
	fetch(`${new_url.join('/')}/api/sales`)
        .then(response => response.json())
        .then(data => {
			
			if (data.length === 0) {
				return
			}
			
			out = '<ul class="_itemsList_sale">';
			
			for (var key in data) {
				out += `<li class="_offerCardWrapper_sale _offerCard_sale">
							<div class="_image_sale">
								<div class="_offerImage_sale _wrapper_sale">
									<img class="_offerImage_sale" 
									src="/static/images/sale/${data[key]}.WebP"
									alt="акция" draggable="true"/>
								</div>
							</div>
						</li>`;
			}
			
			out += '</ul>'
			$('._itemsListContainer_sale').html(out);
			document.getElementsByClassName('_itemsListContainer_sale')[0].style.display = 'block';
		});
}

function FetchGoods(url, basket) {
	fetch(`${url.replace("/shop", "")}/api/goods/?category=all`)
        .then(response => response.json())
        .then(data => {
			GOODS = [data[0], [data[1][0], data[1][1], data[1][2]]];
			NEW = GOODS[1][2].filter(item => item[1].new === true);
			SALE = GOODS[1][2].filter(item => item[1].sale > 0);
			GenerateMenuHeader();
			loadGoods();
			
			basket = JSON.parse(localStorage.getItem(`basket_${CODE_BOT}`));
			toggleTotalPriceItemSecondaryButton(basket);
				
			ScrollPage();
        });
}
