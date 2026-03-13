function loadGoods() {
    const basket = JSON.parse(localStorage.getItem(`basket_${CODE_BOT}`)) || [];
    renderGoods(GOODS, basket);
};

// отображение товаров
function renderGoods(data, basket, header=true) {
	let first_buy = data[0];
	let category = [{id: -1, category: 'Акции 🛍'}, {id: 0, category: 'Новое 🆕'}, ...data[1][0]];
	let items = data[1][1];
	
	let body = {};
	let new_basket = [];
	body[-1] = '';
	body[0] = '';
	let dishGroup = '';
	let cards = '';
	let out = '';
	
	const goodsToShow = Object.keys(items);
    
    goodsToShow.forEach(key => {
		if (!body[items[key][0]]) {
			body[items[key][0]] = '';
		}
	    
		var select_item = basket.find(i => i.id === items[key][1].id_good);
		
		const card = generateCardHTML(items[key][1], select_item, new_basket, first_buy);
		
		if (items[key][1].sale > 0) {
			body[-1] += card;
		}
		
		if (items[key][1].new) {
			body[0] += card;
		}
		
		body[items[key][0]] += card;
    });
	
	for (var key in category) {
		if (body[category[key].id]) {
			cards += `<div class="dishGroup" id="group&${category[key].id_subcategory}">
						  <p class="dishGroup_title">${category[key].category}</p>
						  <div class="groupDishes" style="grid-template-columns: repeat(2, minmax(9rem, 20rem)); grid-template-rows: auto; row-gap: 32px;">
							  ${body[category[key].id]}
						  </div>
					  </div>`;
			
			dishGroup += `<li class="groupWrapper">
						  <a class="group" id="groupWrapper&${category[key].id_subcategory}">${category[key].category}</a>
					  </li>`;
	    }
	};
	
	if (header) {
		let out_header = `<div class="menu_header">
							   <div class="menu_header_content">
								   <div class="filter_buttons_block">
									   <div class="" id="search_activate">
										   <button class="search_button animatedShow" id="search_button">
											   <i class="fa-solid fa-magnifying-glass"></i>
										   </button>
										   <div class="search_input">
											   <input type="text" id="input_search" value="">
											   <button class="closeButton" id="close_button">
												   <div class="closeButton_text">Закрыть</div>
											   </button>
										   </div>
									   </div>
								   </div>
								   <ul class="dishGroupHeaderBlock" id="menu_category">
									   ${dishGroup}
								   </ul>
							   </div>
						   </div>`;

		out += out_header;
	}
	
	if (cards != '') {
		out += `<div class="dishesBlock">${cards}</div>`;
		
	} else {
		out += '<h1 style="color: #fff; margin-bottom: 3rem;">Товаров нет</h1>';
	}
	
	localStorage.setItem(`basket_${CODE_BOT}`, JSON.stringify(new_basket));
	
	$('.menu').append(out);
}

function generateCardHTML(item, select_item, new_basket, first_buy) {			
	let price;
	const name = escapeHtml(item.name);
	
	if (item.sale > 0) {
		price = item.price * ((100 - item.sale) / 100);
		
	} else if (first_buy > 0) {
		price = item.price * ((100 - first_buy) / 100);
	
	} else {
		price = item.price;
	}
	
	price = Math.floor(price);
	
	const generateOldPriceHTML = () => {
		let old_price = ''
		
		if (item.sale > 0 || first_buy > 0) {
			old_price += `<p class="old_price">Старая цена: <span>${item.price} ₽</span></p>`;
		}
		
		return old_price;
	}
	
    const generateBadgesHTML = () => {
        let badges = '<div class="badges">';
		
		if (item.new) {
            badges += `<span class="badge" style="background: #0d6efd;">new</span>`;
        }
		
        if (item.sale > 0) {
            badges += `<span class="badge" style="background: #dc3545">${item.sale}%</span>`;
			
        } else if (first_buy > 0) {
			badges += `<span class="badge" style="background: #dc3545">${first_buy}%</span>`;
		}
		
		badges += '</div>';
		
        return badges;
    };
    
	const generateButtonHTML = () => {
		let button_control;
	
		if (!item.view) {
			button_control = `<button class="quantityControl_short" type="button">
								<span class="quantityControl_quantity quantityControl_quantity_indented" style="color: #808080; font-size: 1rem; margin: 0;">
									товар недоступен
								</span>
							  </button>`;
		
		} else if (select_item) {
			select_item.count = item.count < select_item.count ? item.count : select_item.count;
			const price_count = price * select_item.count;
			
			new_basket.push({id: item.id_good, count: select_item.count, price: price_count, img_item: item.image, name: name, count_max: item.count}); 
			
			button_control = `<div class="quantityControl_full">
							      <button class="quantityControl_button button_minus" onclick="toggleMinusItem(${item.id_good}, ${price})">
									  <i class="fa-solid fa-minus"></i>
								  </button>
								  <span class="quantityControl_quantity quantityControl_quantity_indented">
									${price_count} • ${select_item.count}
								  </span>`;
								  
	        if (select_item.count < item.count) {
				button_control += `<button class="quantityControl_button button_plus" onclick="togglePlusItem(${item.id_good}, ${price}, '${item.image}', '${name}', ${item.count})">
								       <i class="fa-solid fa-plus"></i>
								   </button>
								  </div>`;
								  
			} else {
				button_control += `<button class="quantityControl_button button_plus" style="opacity: 0;" onclick="togglePlusItem(${item.id_good}, ${price}, '${item.image}', '${name}', ${item.count})">
								       <i class="fa-solid fa-plus"></i>
								   </button>
								  </div>`;
			}
								  
							  
		} else {
			button_control = `<button class="quantityControl_short" type="button" onclick="QuantityControlFull(${item.id_good}, ${price}, '${item.image}', '${name}', ${item.count})">
								<span class="quantityControl_quantity quantityControl_quantity_indented">
									<span class="quantityControl_quantity quantityControl_quantity_indented">${price} ₽</span>
								</span>
								<i class="fa-solid fa-plus"></i>
							  </button>`;
		}
		
		return button_control;
	}
 
    return `<div class="dishWrapper" id="${item.id_good}-dishWrapper" style="grid-template-columns: 1fr; grid-template-rows: fit-content(100%) auto fit-content(100%);">
				<div class="dish_image" style="grid-area: 1 / 1 / 2 / 2; justify-self: flex-start; display: flex; padding: 0px;">
					${generateBadgesHTML()}
					<div class="dish_imageWrapper _wrapper">
						<img src="/static/images/goods/${item.image}.WebP" atl="${item.name}" loading="lazy"/>
					</div>
				</div>
				<div class="dish_title_wrapper" style="grid-area: 2 / 1 / 3 / 2; justify-self: flex-start; display: flex; padding: 6px 0px 0px;">
					<p class="dish_title">${item.name}</p>
				</div>
				<div class="priceContainer" style="grid-area: 3 / 1 / 4 / 2; justify-self: flex-start; display: flex; padding: 8px 0px 0px;">
					<div class="controlsPanel Panel-${item.id_good}">
						${generateOldPriceHTML()}
						${generateButtonHTML()}
					</div>
				</div>
			</div>`;
}
