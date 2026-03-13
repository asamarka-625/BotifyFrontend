let url = window.location.pathname.split('/');
url = url.slice(0, 2);

// Конфигурация API
const API_BASE_URL = `${url.join('/')}/api/v1`;

// Функция для выполнения запросов к API
async function fetchAPI(endpoint, method = 'GET', body = null) {
	const options = {
		method,
		headers: {
			'Content-Type': 'application/json',
			'Accept': 'application/json'
		}
	};
  
	if (body) {
		options.body = JSON.stringify(body);
	}
  
	try {
		const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
	
		if (!response.ok) {
			const errorData = await response.json();
			throw new Error(errorData.detail || 'Ошибка запроса');
		}
	
		return await response.json();
		
	} catch (error) {
		console.error('Ошибка:', error);
		showToast('error', error.message);
		throw error;
	}
}

// Элементы DOM
const exportBtn = document.getElementById('exportOrders');
const searchInput = document.getElementById('searchInput');
const dateFilter = document.getElementById('dateFilter');
const statusFilter = document.getElementById('statusFilter');
const resetFilters = document.getElementById('resetFilters');
const ordersTableBody = document.getElementById('ordersTableBody');
const paginationInfo = document.getElementById('paginationInfo');
const paginationControls = document.getElementById('paginationControls');

// Текущая страница
let currentPage = 1;
const ordersPerPage = 10;
let totalOrders = 0;
let isLoading = false;

// Загрузка данных при открытии страницы
document.addEventListener('DOMContentLoaded', () => {
	loadOrders();
});

// Загрузка заказов с сервера
async function loadOrders() {
	isLoading = true;
	updateLoadingState();
	
	try {
		const search = searchInput.value;
		const status = statusFilter.value;
		const date = dateFilter.value;

		const params = new URLSearchParams({});
		
		const startIdx = (currentPage - 1) * ordersPerPage;
		
		params.append('start', startIdx);
		
		if (search) {
			params.append('search', encodeURIComponent(search));
		}
		
		if (status) {
			params.append('status', status);
		}
		
		if (date) {
			params.append('order_date', date);
		} 
	    
		const url = `/orders/?${params}`;
		
		const answer = await fetchAPI(url);
		totalOrders = answer.count_orders;
		renderOrders(answer.orders);
		updatePagination();
		
	} catch (error) {
		showToast('error', 'Ошибка при загрузке заказов');
		console.error('Ошибка загрузки заказов:', error);
	
	} finally {
		isLoading = false;
	}
}

// Отрисовка заказов в таблице
function renderOrders(orders) {
	if (orders.length === 0) {
		ordersTableBody.innerHTML = `
			<tr>
				<td colspan="8" class="p-4 text-center text-gray-400">Заказы не найдены</td>
			</tr>`;
		return;
	}
	
    ordersTableBody.innerHTML = '';
	
	orders.forEach(order => {
		const row = document.createElement('tr');
		row.className = 'border-t border-gray-700 order-item';
		row.dataset.id = order.id;
		row.dataset.date = order.date_create;
		row.dataset.status = order.status;
		
		row.innerHTML = `
			<td class="p-3 font-medium text-white">${order.id}</td>
			<td class="p-3">
			  <span class="px-2 py-1 rounded-full text-xs ${getStatusColorClass(order.status)} cursor-pointer hover:opacity-80 status-change-btn">
				${getStatusText(order.status)}
			  </span>
			</td>
			<td class="p-3 text-gray-400">${order.date_create}</td>
			<td class="p-3"><a href="https:/t.me/${order.user_name.slice(1)}" class="text-blue-500">${order.user_name}</a></td>
			<td class="p-3 text-gray-400">${order.delivery}</td>
			<td class="p-3 font-medium">${order.total_amount.toFixed(2)} ₽</td>
			<td class="p-3 text-gray-400">${order.payment}</td>
			<td class="p-3">
			  <button class="view-order-btn text-blue-400 hover:text-blue-300 text-sm">Просмотр</button>
			</td>`;

		ordersTableBody.appendChild(row);
	});
  
	document.querySelectorAll('.status-change-btn').forEach(btn => {
		btn.addEventListener('click', function() {
			const orderId = this.closest('tr').dataset.id;
			const currentStatus = parseInt(this.closest('tr').dataset.status);
			updateOrderStatus(orderId, currentStatus);
		});
	});

	// Перепривязываем обработчики событий
	document.querySelectorAll('.view-order-btn').forEach(btn => {
		btn.addEventListener('click', function() {
			const orderId = this.closest('tr').dataset.id;
			viewOrderDetails(orderId);
		});
	});
}

// Просмотр деталей заказа
async function viewOrderDetails(orderId) {
	try {
		const order = await fetchAPI(`/orders/${orderId}`);
	
		const productsHtml = order.items.map(item => `
		  <div class="p-3 border-b border-gray-700 flex justify-between items-center product-item" data-id="${item.id}">
			<div>
			  <div class="font-medium">${item.product.name}</div>
			  <div class="text-sm text-gray-400">${item.product.price.toFixed(2)} ₽ × 
				<span class="product-quantity">${item.quantity}</span> = 
				${(item.product.price * item.quantity).toFixed(2)} ₽
				<span class="product-maxquantity text-xs text-gray-500 ml-2">
				  Доступно: ${item.product.quantity != null ? (order.status < 2 ? (item.product.quantity - item.quantity) : item.product.quantity) : 0} шт.</span>
			  </div>
			</div>
			<div class="flex space-x-2">
			  ${item.product.quantity != null ? '<button class="edit-product-btn text-blue-400 hover:text-blue-300 text-xs">Изменить</button>' : ''}
			  <button class="delete-product-btn text-red-400 hover:text-red-300 text-xs">Удалить</button>
			</div>
		  </div>`
		).join('');
	
		Swal.fire({
			title: `<span class="text-white">Заказ #${order.id}</span>`,
			html: `
				<div class="text-left space-y-3 text-gray-200">
				  <div class="bg-gray-800 p-4 rounded-lg">
					<h3 class="font-medium text-gray-100">Информация о заказе</h3>
					<div class="mt-2 space-y-1 text-sm">
					  <p><span class="text-gray-400">Дата создания:</span> ${order.date_create}</p>
					  <p><span class="text-gray-400">Дата закрытия:</span> ${order.date_sale || '-'}</p>
					  <p><span class="text-gray-400">Статус:</span> <span class="${getStatusColorClass(order.status)}">${getStatusText(order.status)}</span></p>
					  <p><span class="text-gray-400">Скидка:</span> ${order.subtraction_points.toFixed(2)} ₽</p>
					  <p><span class="text-gray-400">Сумма:</span> ${order.total_amount.toFixed(2)} ₽</p>
					  <p><span class="text-gray-400">Оплата:</span> ${order.payment}</p>
					</div>
				  </div>
				  
				  <div class="bg-gray-800 p-4 rounded-lg">
					<h3 class="font-medium text-gray-100">Покупатель</h3>
					<div class="mt-2 space-y-1 text-sm">
				      <p><span class="text-gray-400">ФИО:</span> ${order.customer_name || '-'}</p>
					  <p><span class="text-gray-400">Телеграм:</span> <a href="https:/t.me/${order.user_name.slice(1)}" class="text-blue-500">${order.user_name}</a></p>
					  <p><span class="text-gray-400">Номер телефона:</span> ${order.phone || '-'}</p>
					  <p><span class="text-gray-400">Доставка:</span> ${order.delivery}</p>
					</div>
				  </div>
		  
				  <div class="bg-gray-800 p-4 rounded-lg">
					<div class="flex justify-between items-center mb-2">
					  <h3 class="font-medium text-gray-100">Товары</h3>
					  <button id="addProductBtn" class="text-xs bg-primary hover:bg-blue-600 text-white px-2 py-1 rounded">Добавить товар</button>
					</div>
					<div class="border border-gray-700 rounded divide-y divide-gray-700" id="productsList">
						${productsHtml || '<div class="p-3 text-gray-400 text-center">Товаров нет</div>'}
					</div>
				  </div>
				</div>`,
			width: '700px',
			background: '#1f2937',
			showConfirmButton: false,
			showCloseButton: true,
			customClass: {
				closeButton: 'text-gray-400 hover:text-white',
				title: 'text-white'
			},
			footer: `
				<div class="flex justify-end space-x-2">
				  <button id="printOrderBtn" class="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-200 rounded-lg flex items-center">
					Распечатать
				  </button>
				  <button id="exportPdfBtn" class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg flex items-center">
					Заказ в PDF
				  </button>
				</div>`,
			didOpen: () => {
				// Обработчики для кнопок товаров
				document.querySelectorAll('.edit-product-btn').forEach(btn => {
					btn.addEventListener('click', function() {
						const productItem = this.closest('.product-item');
						const itemId = productItem.dataset.id;
						const currentQuantity = parseInt(productItem.querySelector('.product-quantity').textContent);
						const maxQuantity = parseInt(productItem.querySelector('.product-maxquantity').textContent.replace(/\D/g, '')) + currentQuantity;
					
						editProductQuantity(orderId, itemId, currentQuantity, maxQuantity);
					});
				});
			
				document.querySelectorAll('.delete-product-btn').forEach(btn => {
					btn.addEventListener('click', function() {
						const productItem = this.closest('.product-item');
						const itemId = productItem.dataset.id;
						deleteProductFromOrder(orderId, itemId);
					});
				});
			
				// Обработчик для кнопки добавления товара
				document.getElementById('addProductBtn').addEventListener('click', () => {
					addProductToOrder(orderId);
				});
				
				// Обработчик для кнопки печати PDF
				document.getElementById('printOrderBtn').addEventListener('click', () => {
				  printOrderPdf(order.id);
				});
				
				// Обработчик для кнопки скачивания PDF
				document.getElementById('exportPdfBtn').addEventListener('click', () => {
				  downloadOrderPdf(order.id);
				});
			}
		});
		
	} catch (error) {
		console.error('Ошибка загрузки заказа:', error);
		showToast('error', 'Не удалось загрузить данные заказа');
	}
}

// Функция печати PDF
async function printOrderPdf(orderId) {
	try {
		showToast('info', 'Подготовка к печати...');
    
		// Получаем URL PDF файла с сервера
		const pdfUrl = `${API_BASE_URL}/orders/${orderId}/pdf`;
    
		// Создаем iframe для печати
		const iframe = document.createElement('iframe');
		iframe.style.display = 'none';
		iframe.src = pdfUrl;
    
		iframe.onload = function() {
			setTimeout(() => {
				iframe.contentWindow.print();
				showToast('success', 'PDF готов к печати');
			}, 1000);
		};
    
		document.body.appendChild(iframe);
    
		// Удаляем iframe после печати
		setTimeout(() => {
			document.body.removeChild(iframe);
		}, 5000);
    
	} catch (error) {
		console.error('Ошибка печати:', error);
		showToast('error', 'Ошибка при печати PDF');
	}
}

// Функция скачивания PDF
async function downloadOrderPdf(orderId) {
	try {
		showToast('info', 'Начинаем скачивание...');
    
		// Создаем ссылку для скачивания
		const pdfUrl = `${API_BASE_URL}/orders/${orderId}/pdf`;
    
		// Создаем временную ссылку
		const a = document.createElement('a');
		a.href = pdfUrl;
		a.download = `order_${orderId}.pdf`;
		a.style.display = 'none';
    
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
    
		showToast('success', 'PDF скачивается');
    
	} catch (error) {
		console.error('Ошибка скачивания:', error);
		showToast('error', 'Ошибка при скачивании PDF');
	}
}

//Обновление статуса
async function updateOrderStatus(orderId, currentStatus) {
	try {
		const { value: newStatus } = await Swal.fire({
			title: '<span class="text-white">Изменить статус заказа</span>',
			html: `
				<div class="text-left text-gray-200">
				  <div class="mb-3">
					<label class="block text-sm font-medium text-gray-300 mb-1">Текущий статус</label>
					<span class="px-2 py-1 rounded-full text-xs ${getStatusColorClass(currentStatus)}">
					  ${getStatusText(currentStatus)}
					</span>
				  </div>
				  <div>
					<label class="block text-sm font-medium text-gray-300 mb-1">Новый статус</label>
					<select id="statusSelect" class="w-full p-2 border border-gray-700 rounded-lg bg-gray-800 text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary">
					  <option value="1" ${currentStatus === 1 ? 'selected' : ''}>Ожидает подтверждения</option>
					  <option value="2" ${currentStatus === 2 ? 'selected' : ''}>В обработке</option>
					  <option value="3" ${currentStatus === 3 ? 'selected' : ''}>Отправлен</option>
					  <option value="4" ${currentStatus === 4 ? 'selected' : ''}>Доставлен</option>
					  <option value="0" ${currentStatus === 0 ? 'selected' : ''}>Отменить заказ</option>
					</select>
				  </div>
				</div>`,
			background: '#1f2937',
			showCancelButton: true,
			confirmButtonText: 'Обновить',
			cancelButtonText: 'Отмена',
			focusConfirm: false,
			preConfirm: () => {
				return parseInt(document.getElementById('statusSelect').value);
			}
		});

		if (newStatus !== undefined) {
			await fetchAPI(`/orders/${orderId}/status`, 'PUT', { status: newStatus });
			showToast('success', 'Статус заказа обновлен');
			loadOrders(); // Обновляем таблицу
		}
		
	} catch (error) {
		console.error('Ошибка обновления статуса:', error);
		showToast('error', 'Не удалось обновить статус');
	}
}

// Добавление товара в заказ
async function addProductToOrder(orderId) {
	try {
		const { value: formValues } = await Swal.fire({
			title: '<span class="text-white">Добавить товар</span>',
			html: `
				<div class="text-left space-y-4 text-gray-200">
				  <div>
					<label class="block text-sm font-medium text-gray-300 mb-1">Поиск товара</label>
					<input id="productSearch" class="w-full p-2 border border-gray-700 rounded-lg bg-gray-800 text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary" placeholder="Введите название товара">
				  </div>
				  <div id="productResults" class="max-h-40 overflow-y-auto border border-gray-700 rounded-lg hidden">
				  </div>
				  <div id="selectedProductInfo" class="hidden">
					<div class="flex justify-between items-center p-2 bg-gray-800 rounded-lg">
					  <div>
						<span id="selectedProductName" class="font-medium"></span>
						<div class="text-sm text-gray-400">Доступно: <span id="productStock"></span> шт.</div>
					  </div>
					  <span id="selectedProductPrice" class="font-medium"></span>
					</div>
					<div class="mt-2">
					  <label class="block text-sm font-medium text-gray-300 mb-1">Количество</label>
					  <input type="number" id="productQuantity" min="1" value="1" class="w-full p-2 border border-gray-700 rounded-lg bg-gray-800 text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary">
					</div>
				  </div>
				</div>`,
			background: '#1f2937',
			showCancelButton: true,
			confirmButtonText: 'Добавить',
			cancelButtonText: 'Отмена',
			focusConfirm: false,
			preConfirm: () => {
				const productId = document.getElementById('productSearch').dataset.selectedId;
				const quantity = parseInt(document.getElementById('productQuantity').value);
				const maxQuantity = parseInt(document.getElementById('productStock').textContent);

				if (!productId) {
					Swal.showValidationMessage('Выберите товар');
					return false;
				}
        
				if (isNaN(quantity) || quantity < 1 || quantity > maxQuantity) {
					Swal.showValidationMessage(`Введите количество от 1 до ${maxQuantity}`);
					return false;
				}
        
				return { product_id: parseInt(productId), quantity };
			},
			didOpen: () => {
				const productSearch = document.getElementById('productSearch');
				const resultsContainer = document.getElementById('productResults');
				let searchTimeout;
        
				// Обработчик поиска товаров с debounce
				productSearch.addEventListener('input', function() {
					clearTimeout(searchTimeout);
					const searchTerm = this.value.trim();
          
					if (searchTerm.length < 2) {
						resultsContainer.classList.add('hidden');
						return;
					}
          
					searchTimeout = setTimeout(async () => {
						try {
							const response = await fetchAPI(`/products?search=${encodeURIComponent(searchTerm)}&order_id=${orderId}`);
							const filteredProducts = response.products || [];
              
							if (filteredProducts.length === 0) {
								resultsContainer.innerHTML = '<div class="p-2 text-gray-400 text-center">Товары не найдены</div>';
								resultsContainer.classList.remove('hidden');
								return;
							}
              
							resultsContainer.innerHTML = filteredProducts.map(product => `
								<div class="p-2 border-b border-gray-700 hover:bg-gray-700 cursor-pointer product-result" 
								  data-id="${product.id}" 
								  data-name="${product.name}"
								  data-price="${product.price}" 
								  data-stock="${product.count}">
								  <div class="flex justify-between">
									<span>${product.name}</span>
									<span class="text-gray-400">${product.price.toFixed(2)} ₽</span>
								  </div>
								  <div class="text-xs text-gray-500">Доступно: ${product.count} шт.</div>
								</div>`
							).join('');
              
							resultsContainer.classList.remove('hidden');
              
							// Обработчик выбора товара
							document.querySelectorAll('.product-result').forEach(item => {
								item.addEventListener('click', function() {
									const productId = this.dataset.id;
									const productName = this.dataset.name;
									const productPrice = this.dataset.price;
									const productStock = this.dataset.stock;
                  
									document.getElementById('productSearch').value = productName;
									document.getElementById('productSearch').dataset.selectedId = productId;
									document.getElementById('selectedProductName').textContent = productName;
									document.getElementById('selectedProductPrice').textContent = `${productPrice} ₽`;
									document.getElementById('productStock').textContent = productStock;
									document.getElementById('productQuantity').max = productStock;
									document.getElementById('productQuantity').value = 1;

									document.getElementById('selectedProductInfo').classList.remove('hidden');
									resultsContainer.classList.add('hidden');
								});
							});
							
						} catch (error) {
							console.error('Ошибка поиска товаров:', error);
							resultsContainer.innerHTML = '<div class="p-2 text-gray-400 text-center">Ошибка загрузки товаров</div>';
							resultsContainer.classList.remove('hidden');
						}
					}, 300); // Задержка 300мс перед запросом
				});
			}
		});
    
		if (formValues) {
			const { product_id, quantity } = formValues;
			await fetchAPI(`/orders/${orderId}/items/`, 'POST', { product_id, quantity });
			showToast('success', 'Товар добавлен в заказ');
			viewOrderDetails(orderId); // Обновляем модальное окно
			loadOrders();
		}
    
	} catch (error) {
		console.error('Ошибка добавления товара:', error);
		showToast('error', 'Ошибка при добавлении товара');
	}
}

// Изменение количества товара
async function editProductQuantity(orderId, itemId, currentQuantity, maxQuantity) {
	try {
		const item = await fetchAPI(`/orders/${orderId}/items/${itemId}`);
		
		Swal.fire({
			title: '<span class="text-white">Изменить количество</span>',
			html: `
				<div class="text-left space-y-4 text-gray-200">
				  <div class="flex justify-between items-center p-2 bg-gray-800 rounded-lg">
					<div>
					  <span class="font-medium">${item.name}</span>
					  <div class="text-sm text-gray-400">Доступно: ${maxQuantity} шт.</div>
					</div>
					<span class="font-medium">${item.price.toFixed(2)} ₽</span>
				  </div>
				  <div>
					<label class="block text-sm font-medium text-gray-300 mb-1">Количество</label>
					<input type="number" id="productQuantity" min="1" max="${maxQuantity}" value="${currentQuantity}" 
						   class="w-full p-2 border border-gray-700 rounded-lg bg-gray-800 text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary">
				  </div>
				</div>`,
			background: '#1f2937',
			showCancelButton: true,
			confirmButtonText: 'Сохранить',
			cancelButtonText: 'Отмена',
			preConfirm: () => {
				const quantity = parseInt(document.getElementById('productQuantity').value);
		
				if (isNaN(quantity)) {
					Swal.showValidationMessage('Введите корректное количество');
					return false;
				}
		
				if (quantity < 1 || quantity > maxQuantity) {
					Swal.showValidationMessage(`Количество должно быть от 1 до ${maxQuantity}`);
					return false;
				}
		
				return { quantity };
			}
		}).then(async (result) => {
			if (result.isConfirmed) {
				const { quantity } = result.value;
				await fetchAPI(`/orders/${orderId}/items/${itemId}`, 'PUT', { quantity });
				showToast('success', 'Количество товара обновлено');
				viewOrderDetails(orderId); // Обновляем модальное окно
				loadOrders();
			}
		});
		
	} catch (error) {
		console.error('Ошибка изменения товара:', error);
	}
}

// Удаление товара из заказа
async function deleteProductFromOrder(orderId, itemId) {
	try {
		const result = await Swal.fire({
			title: 'Удалить товар?',
			text: 'Вы действительно хотите удалить этот товар из заказа?',
			icon: 'warning',
			background: '#1f2937',
			color: '#f3f4f6',
			showCancelButton: true,
			confirmButtonColor: '#ef4444',
			cancelButtonColor: '#6b7280',
			confirmButtonText: 'Да, удалить',
			cancelButtonText: 'Отмена'
		});
	
		if (result.isConfirmed) {
			await fetchAPI(`/orders/${orderId}/items/${itemId}`, 'DELETE');
			showToast('success', 'Товар удалён из заказа');
			viewOrderDetails(orderId); // Обновляем модальное окно
			loadOrders();
		}
		
	} catch (error) {
		console.error('Ошибка удаления товара:', error);
	}
}

// Фильтрация заказов
function filterOrders() {
	loadOrders();
}

// Функция экспорта заказов
async function exportOrders() {
	try {
		// Получаем текущие параметры фильтрации
		const search = searchInput.value;
		const status = statusFilter.value;
		const date = dateFilter.value;
    
		// Показываем диалог выбора параметров экспорта
		const { value: formValues } = await Swal.fire({
			title: '<span class="text-white">Экспорт заказов</span>',
			html: `
				<div class="text-left space-y-4 text-gray-200">
				  <div>
					<label class="block text-sm font-medium text-gray-300 mb-1">Формат</label>
					<select id="exportFormat" class="w-full p-2 border border-gray-700 rounded-lg bg-gray-800 text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary">
					  <option value="csv">CSV</option>
					  <option value="excel">Excel</option>
					</select>
				  </div>
				  <div>
					<label class="block text-sm font-medium text-gray-300 mb-1">Период</label>
					<select id="exportPeriod" class="w-full p-2 border border-gray-700 rounded-lg bg-gray-800 text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary">
					  <option value="all">Все заказы</option>
					  <option value="today">Сегодня</option>
					  <option value="week">Эта неделя</option>
					  <option value="month">Этот месяц</option>
					  <option value="custom">Выбрать период</option>
					</select>
				  </div>
				  <div id="customDateRange" class="hidden grid grid-cols-2 gap-4">
					<div>
					  <label class="block text-sm font-medium text-gray-300 mb-1">С</label>
					  <input type="date" id="dateFrom" class="w-full p-2 border border-gray-700 rounded-lg bg-gray-800 text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary">
					</div>
					<div>
					  <label class="block text-sm font-medium text-gray-300 mb-1">По</label>
					  <input type="date" id="dateTo" class="w-full p-2 border border-gray-700 rounded-lg bg-gray-800 text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary">
					</div>
				  </div>
				</div>`,
			background: '#1f2937',
			showCancelButton: true,
			confirmButtonText: 'Экспорт',
			cancelButtonText: 'Отмена',
			focusConfirm: false,
			didOpen: () => {
				// Обработчик изменения периода
				document.getElementById('exportPeriod').addEventListener('change', function() {
					const customRange = document.getElementById('customDateRange');
					customRange.classList.toggle('hidden', this.value !== 'custom');
				});
			}
		});

		// Если пользователь подтвердил экспорт
		if (formValues) {
			const format = document.getElementById('exportFormat').value;
			const period = document.getElementById('exportPeriod').value;
      
			// Формируем параметры запроса
			const params = new URLSearchParams();
			params.append('format', format);
		  
			// Добавляем фильтры, которые были применены
			if (search) params.append('search', search);
			if (status) params.append('status', status);
			if (date) params.append('order_date', date);
		  
			// Добавляем параметры периода
			if (period === 'today') {
				const today = new Date().toISOString().split('T')[0];
				params.append('date_from', today);
				params.append('date_to', today);
				
			} else if (period === 'week') {
				const today = new Date();
				const weekAgo = new Date(today);
				weekAgo.setDate(today.getDate() - 7);
				params.append('date_from', weekAgo.toISOString().split('T')[0]);
				params.append('date_to', today.toISOString().split('T')[0]);
				
			} else if (period === 'month') {
				const today = new Date();
				const monthAgo = new Date(today);
				monthAgo.setMonth(today.getMonth() - 1);
				params.append('date_from', monthAgo.toISOString().split('T')[0]);
				params.append('date_to', today.toISOString().split('T')[0]);
				
			} else if (period === 'custom') {
				const dateFrom = document.getElementById('dateFrom').value;
				const dateTo = document.getElementById('dateTo').value;
				if (dateFrom) params.append('date_from', dateFrom);
				if (dateTo) params.append('date_to', dateTo);
			}
		  
			showToast('info', 'Идет подготовка экспорта...');
		  
			// Выполняем запрос на экспорт
			const response = await fetch(`${API_BASE_URL}/orders-export?${params.toString()}`, {
				headers: {
					'Accept': 'application/octet-stream'
				}
			});
		  
			if (!response.ok) {
				throw new Error('Ошибка при экспорте заказов');
			}
		  
			// Получаем имя файла из заголовков
			const contentDisposition = response.headers.get('Content-Disposition');
			let filename = `orders_export_${new Date().toISOString().slice(0, 10)}`;
			
			if (contentDisposition) {
				const filenameMatch = contentDisposition.match(/filename="?(.+)"?/);
		
				if (filenameMatch && filenameMatch[1]) {
					filename = filenameMatch[1].slice(0, filename.length - 1);
					filename = filename.slice(0, filename.length - 1);
				}
			}
		    
			// Добавляем расширение, если его нет
			if (!filename.includes('.')) {
				filename += `.${format}`;
				
			}
		  
			// Создаем blob из ответа
			const blob = await response.blob();
			
			// Создаем ссылку для скачивания
			const url = window.URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = filename;
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			window.URL.revokeObjectURL(url);
	  
			showToast('success', 'Экспорт завершен успешно');
		}
		
	} catch (error) {
		console.error('Ошибка экспорта:', error);
		showToast('error', error.message || 'Ошибка при экспорте заказов');
	}
}

// Вспомогательные функции
function getStatusText(status) {
	switch(status) {
		case 1: return 'Ожидает подтвержения'
		case 2: return 'В обработке';
		case 3: return 'Отправлен';
		case 4: return 'Доставлен';
		case 0: return 'Отменен';
		default: return status;
	}
}

function getStatusColorClass(status) {
	switch(status) {
		case 1: return 'bg-purple-900 text-yellow-300';
		case 2: return 'bg-yellow-900 text-yellow-300';
		case 3: return 'bg-green-900 text-green-300';
		case 4: return 'bg-blue-900 text-blue-300';
		case 0: return 'bg-red-900 text-red-300';
		default: return 'bg-gray-700 text-gray-300';
	}
}

function getBackgorundToast(type) {
	switch(type) {
		case 'success': return '#10b981';
		case 'info': return '#fbec5d';
		default: return '#ef4444';
	}
}
function showToast(type, message) {
	const Toast = Swal.mixin({
		toast: true,
		position: 'top-end',
		showConfirmButton: false,
		timer: 3000,
		timerProgressBar: true,
		background: getBackgorundToast(type),
		color: '#ffffff',
		didOpen: (toast) => {
			toast.addEventListener('mouseenter', Swal.stopTimer)
			toast.addEventListener('mouseleave', Swal.resumeTimer)
		}
	});
  
	Toast.fire({
		icon: type,
		title: message
	});
}

function debounce(func, timeout = 300) {
	let timer;
	return (...args) => {
		clearTimeout(timer);
		timer = setTimeout(() => { func.apply(this, args); }, timeout);
	};
}

function updateLoadingState() {
	if (isLoading) {
		ordersTableBody.innerHTML = `
		  <tr>
			<td colspan="6" class="p-4 text-center text-gray-400">
			  <div class="loading-spinner"></div> Загрузка данных...
			</td>
		  </tr>`;
	}
}

// Обновление пагинации
function updatePagination() {
	const totalPages = Math.ceil(totalOrders / ordersPerPage);
  
	// Информация о странице
	const startItem = (currentPage - 1) * ordersPerPage + 1;
	const endItem = Math.min(currentPage * ordersPerPage, totalOrders);
	paginationInfo.textContent = `Показано ${startItem}-${endItem} из ${totalOrders} товаров`;
  
	// Кнопки пагинации
	let paginationHtml = `
		<button class="prev-page px-3 py-1 rounded-lg border border-gray-700 bg-gray-800 text-gray-300 hover:bg-gray-700 ${currentPage === 1 ? 'disabled:opacity-50' : ''}" ${currentPage === 1 ? 'disabled' : ''}>
			Назад
		</button>`;
  
	// Показываем до 5 страниц вокруг текущей
	const startPage = Math.max(1, currentPage - 2);
	const endPage = Math.min(totalPages, currentPage + 2);
  
	for (let i = startPage; i <= endPage; i++) {
		paginationHtml += `
			<button class="page-btn px-3 py-1 rounded-lg ${i === currentPage ? 'bg-primary text-white' : 'border border-gray-700 bg-gray-800 text-gray-300 hover:bg-gray-700'}" data-page="${i}">
				${i}
			</button>`;
	}
  
	paginationHtml += `
		<button class="next-page px-3 py-1 rounded-lg border border-gray-700 bg-gray-800 text-gray-300 hover:bg-gray-700 ${currentPage === totalPages ? 'disabled:opacity-50' : ''}" ${currentPage === totalPages ? 'disabled' : ''}>
			Вперед
		</button>`;
  
	paginationControls.innerHTML = paginationHtml;
  
	// Обработчики событий для кнопок пагинации
	document.querySelector('.prev-page')?.addEventListener('click', () => {
		currentPage--;
		loadOrders();
	});
  
	document.querySelector('.next-page')?.addEventListener('click', () => {
		currentPage++;
		loadOrders();
	});
  
	document.querySelectorAll('.page-btn').forEach(btn => {
		btn.addEventListener('click', () => {
			currentPage = parseInt(btn.dataset.page);
			loadOrders();
		});
	});
}

// Обработчики событий
searchInput.addEventListener('input', debounce(filterOrders, 300));
dateFilter.addEventListener('change', filterOrders);
statusFilter.addEventListener('change', filterOrders);
resetFilters.addEventListener('click', function(e) {
	e.preventDefault();
	searchInput.value = '';
	dateFilter.value = '';
	statusFilter.value = '';
	filterOrders();
});

exportBtn.addEventListener('click', exportOrders);