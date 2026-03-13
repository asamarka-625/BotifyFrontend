const itemsPerPage = 29; // количество товаров на странице
let currentPage = 1;
let totalItems = 0;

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

function loadGoods(category_id=null) {
    const basket = JSON.parse(localStorage.getItem(`basket_${CODE_BOT}`)) || [];
	
	if (category_id) {
		if (category_id == -2) {
			data = [GOODS[0], SALE];
			category = 'Скидки';
			
		} else if (category_id == -1) {
			data = [GOODS[0], NEW];
			category = 'Новые';
			
		} else {
			data = [GOODS[0], GOODS[1][2].filter(item => item.subcategory_id === category_id)];
			category = GOODS[1][1].find(i => i.id === category_id).category;
		}
		
	} else {
		data = [GOODS[0], GOODS[1][2]];
		category = 'Все товары';
	}
	
	totalItems = Object.keys(data[1]).length;
	renderGoods(data, basket, category);
	setupPagination(totalItems, category_id); 
}


function renderGoods(data, basket, category) {
	let first_buy = data[0];
	let items = data[1];
	
    let out = '';
    let new_basket = [];
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
   
    items.forEach(item => {
        const inputId = `num_item_${item.id_good}`;
        const select_item = basket.find(g => g.id === item.id_good);

        out += generateCardHTML(item, inputId, select_item, new_basket, first_buy);
    });

    if (out === '') {
        out = '<h1 class="text-center text-white">Товаров нет</h1>'; 
    }
	
	out = `<h1 class="text_category">${category}</h1>` + out;
	
	localStorage.setItem(`basket_${CODE_BOT}`, JSON.stringify(new_basket));
	
	$('#items').html(out);
}

function generateCardHTML(item, inputId, select_item, new_basket, first_buy) {
    let price;
	let count_item = 0;
	const name = escapeHtml(item.name);
	let select_item_count = 0;
	let select_class = '';
	
	if (item.sale > 0) {
		price = item.price * ((100 - item.sale) / 100);
		
	} else if (first_buy > 0) {
		price = item.price * ((100 - first_buy) / 100);
		
	} else {
		price = item.price;
	}
	
	price = Math.floor(price);

	if (select_item) {
		count_item = item.count < select_item.count ? item.count : select_item.count;
		const price_count = price * count_item;
		select_class = 'backlight_item';
		
		new_basket.push({id: item.id_good, count: count_item, price: price_count, img_item: item.image, name: name, count_max: item.count}); 
	}
		
    const generateBadges = () => {
        let badges = '';

        if (item.sale > 0) {
            badges += `<span class="badge position-absolute bg-success" style="margin: 10px 0 0 10px;">${item.sale}%</span>`;
			
        } else if (first_buy > 0) {
			badges += `<span class="badge position-absolute bg-success" style="margin: 10px 0 0 10px;">${first_buy}%</span>`;
		}
		
        if (item.new) {
            badges += `<span class="badge position-absolute bg-primary" style="margin: 10px 0 0 10px;">New</span>`;
        }
		
        return badges;
    };

 
    const generatePriceHTML = () => {
        return item.sale > 0 || first_buy > 0
            ? `<div class="d-flex justify-content-between text-light"><span class="text-decoration-line-through">${item.price} ₽</span><span class="text-success fw-bold">${price} ₽</span></div>`
            : `<div class="mt-auto text-light">Цена: <span class="item_price">${price} ₽</span></div>`;
    };

    
    const generateButtonsHTML = () => {
		return `
			<div class="mt-auto d-flex justify-content-between align-items-center">
				<button class="btn_plus btn-custom btn-custom-primary btn-sm px-2 py-1" id="btn_plus_${item.id_good}" onclick="togglePlusItem(${item.id_good}, '${inputId}', ${price}, '${item.image}', '${name}', ${item.count})">
					<i class="fa-solid fa-plus"></i>
				</button>
				<span class="fw-bold text-light" id="${inputId}">${count_item}</span>
				<button class="btn_minus btn-custom btn-custom-primary btn-sm px-2 py-1" id="btn_minus_${item.id_good}" onclick="toggleMinusItem(${item.id_good}, '${inputId}', ${price})">
					<i class="fa-solid fa-minus"></i>
				</button>
			</div>
		`;
    };

    // вывод карточек
    return `
        <div class="col-md-4 col-6 mb-3">
            <div class="card h-100 d-flex flex-column bg-dark text-white ${select_class}" id="item${item.id_good}">
                ${generateBadges()}
                <a class="d-block mb-2"><img src="/static/images/goods/${item.image}.WebP" class="card-img-top" atl="${item.name}" loading="lazy"/></a>
                <div class="card-body d-flex flex-column">
                    <h6 class="card-title text-light">${item.name}</h6>
                    ${generatePriceHTML()}
                    <p class="mt-auto card-text" id="count_${item.id_good}">Количество: ${item.count}</p>
                    ${generateButtonsHTML()}
                </div>
            </div>
        </div>
    `;
}

// пагинация
function setupPagination(totalItems, category_id) {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    let paginationHTML = `
        <nav aria-label="Page navigation">
            <ul class="pagination justify-content-center">
    `;

    for (let page = 1; page <= totalPages; page++) {
        paginationHTML += `
            <li class="page-item  ${page === currentPage ? 'active' : ''}">
                <a class="page-link" href="#" onclick="goToPage(${page}, '${category_id}')">${page}</a>
            </li>
        `;
    }

    paginationHTML += `
            </ul>
        </nav>
    `;

    $('#pagination').html(paginationHTML);
}

// для пагинации
function goToPage(page, category_id) {
    currentPage = page;
    loadGoods(category_id);
}

