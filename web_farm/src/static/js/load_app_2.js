let GOODS;
let SALE;
let NEW;
const menu_header = document.getElementsByTagName('header')[0].offsetHeight;
const menu__mainContainer = document.getElementsByClassName('menu__mainContainer')[0];
const CODE_BOT = window.location.pathname.match(/\/([^\/]+)\//)[1];

const rootStyles = getComputedStyle(document.documentElement);
const primaryColor = rootStyles.getPropertyValue('--primary_color').trim();

const BASKET = document.getElementById('basket');
const REQUIRED_FULLNAME = 'True' === BASKET.getAttribute('data-required-fullname');
const REQUIRED_PHONE = 'True' === BASKET.getAttribute('data-required-phone');
const REQUIRED_USERNAME = 'True' === BASKET.getAttribute('data-required-username');
const REQUIRED_PREPARE = 'True' === BASKET.getAttribute('data-required-prepare');
const PICKUP = BASKET.getAttribute('data-pickup');
const MapMode = BASKET.getAttribute('data-map') === 'True';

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
		
		if (url.includes('/shop')) {
			renderSales(url);
			
            $('document').ready(function() {
				CreateSidebar();
				FetchGoods(url, basket);
				ScrollPage();
            });
		
		} else if (url.includes('/basket')) {
			loadBasket();
			
			basket = JSON.parse(localStorage.getItem(`basket_${CODE_BOT}`));
			toggleTotalPriceItemMainButton(basket);
			
			ScrollPage();
			const itemsPosition = menu__mainContainer.getBoundingClientRect().bottom + window.scrollY - menu_header - 10;
	
			window.scrollTo({
				top: itemsPosition,
				behavior: 'smooth'
			});
		
		} else if (url.includes('/wheel')) {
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
			        
					document.getElementById('button_wheel').addEventListener('click', spin);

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

function CreateSidebar() {
	const shop_link = document.getElementById('shop_link');
	
	const sidebar = document.getElementById('sidebar');
	
	let openBtn = document.createElement('i');
	openBtn.className = 'fa-solid fa-bars';
	openBtn.classList.add('heading_bars');
	openBtn.id = 'openBtn';
	openBtn.addEventListener('click', () => {
		sidebar.style.left = '0';
	});
	
	shop_link.parentNode.replaceChild(openBtn, shop_link);
	document.getElementsByClassName('background-header-icon')[0].style.border = 'none';
	
	const closeBtn = document.getElementById('closeBtn');
	
	closeBtn.addEventListener('click', () => {
		sidebar.style.left = '-14rem';
	});
}

function ScrollPage() {
	document.getElementById('scroll_top').addEventListener("click", function (event) {
		event.preventDefault();
		window.scrollTo({ top: 0, behavior: "smooth" });
	});
		
	function UpdateMenuLink() {
		let scrollDistance = window.scrollY + (window.screen.height / 2);
		
		if (scrollDistance > ((window.screen.height / 2) + 50)) {
			document.getElementById('scroll_top').style.display = 'flex';
			
		} else {
			document.getElementById('scroll_top').style.display = 'none';
		}
	}
	
	window.addEventListener('scroll', UpdateMenuLink);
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

//Получаем товары
function FetchGoods(url, basket) {
	fetch(`${url.replace("/shop", "")}/api/goods/?category=all`)
        .then(response => response.json())
        .then(data => {
			GOODS = [data[0], [data[1][0], data[1][1], data[1][2].map(item => item[1])]];
			NEW = GOODS[1][2].filter(item => item.new === true);
			SALE = GOODS[1][2].filter(item => item.sale > 0);
			CreateCategoryBoard();
			loadGoods();
			
			basket = JSON.parse(localStorage.getItem(`basket_${CODE_BOT}`));
			toggleTotalPriceItemSecondaryButton(basket);
        });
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
			$('._itemsListContainer_sale').append(out);
			document.getElementsByClassName('_itemsListContainer_sale')[0].style.display = 'block';
		});
}

function CloseBoardAndloadGoods(category_id=null) {
	document.getElementById('sidebar').style.left = '-14rem';
	loadGoods(category_id)
	
	const itemsPosition = menu__mainContainer.getBoundingClientRect().bottom + window.scrollY - menu_header - 10;
	
	window.scrollTo({
		top: itemsPosition,
		behavior: 'smooth'
	});
}

//отображение категорий в панели
function CreateCategoryBoard() {
	let out = `<li>
					<button class="button_category" onclick="CloseBoardAndloadGoods()">
						<span>Все товары</span>
						<i class="fa-solid fa-chevron-right"></i>
					</button>
				</li>`;
	
	if (NEW.length > 0) {
		out += `<li>
					<button class="button_category" onclick="CloseBoardAndloadGoods(${-1})">
						<span>Новые</span>
						<i class="fa-solid fa-chevron-right"></i>
					</button>
				</li>`;
	}
	
	if (SALE.length > 0) {
		out += `<li>
			<button class="button_category" onclick="CloseBoardAndloadGoods(${-2})">
				<span>Скидки</span>
				<i class="fa-solid fa-chevron-right"></i>
			</button>
		</li>`;
	}
	
	GOODS[1][0].forEach(category => {
		subcategories = GOODS[1][1].filter(item => item.main_category_id === category.id);
					
		let out_sub = '';
		
		subcategories.forEach(subcategory => {
			out_sub += `<li>
							<button class="button_subcategory" onclick="CloseBoardAndloadGoods(${subcategory.id})">${subcategory.category}</button>
						</li>`;
		});
		
		out += `<li>
					<button class="button_category">
						<span>${category.category}</span>
						<i class="fa-solid fa-chevron-right"></i>
					</button>
					<ul class="category_submenu">
						${out_sub}
					</ul>
				</li>`;
		
	});
	
	document.getElementById('category_menu_id').innerHTML = out;
	
	document.querySelectorAll('.button_category').forEach(item => {
		item.addEventListener('click', event => {
			const subMenu = item.nextElementSibling; 
			if (subMenu) {
				if (subMenu.style.display != 'block') {
					subMenu.style.display = 'block';
					item.getElementsByTagName('i')[0].style.transform = 'rotate(180deg)'; 
					
				} else {
					subMenu.style.display = 'none';
					item.getElementsByTagName('i')[0].style.transform = 'rotate(0deg)';
				}
			}
		});
	});
}
