let url = window.location.pathname.split('/');
url = url.slice(0, 2);

// Конфигурация API
const API_URL = `${url.join('/')}/api/v1`;

// Конфигурация API
const PRODUCTS_ENDPOINT = `${API_URL}/products`;
const CATEGORIES_ENDPOINT = `${API_URL}/subcategories`;

// Элементы DOM
const actionPanel = document.getElementById('actionPanel');
const selectedCount = document.getElementById('selectedCount');
const resetSelection = document.getElementById('resetSelection');
const deleteSelected = document.getElementById('deleteSelected');
const selectAll = document.getElementById('selectAll');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const resetFilters = document.getElementById('resetFilters');
const addProduct = document.getElementById('addProduct');
const productsTableBody = document.getElementById('productsTableBody');
const paginationInfo = document.getElementById('paginationInfo');
const paginationControls = document.getElementById('paginationControls');

// Глобальные переменные
let products = [];
let categories = [];
let currentPage = 1;
const itemsPerPage = 10;
let totalProducts = 0;
let isLoading = false;
let selectedProducts = new Set();

// Инициализация приложения
document.addEventListener('DOMContentLoaded', () => {
	loadCategories();
	loadProducts();
	setupEventListeners();
});

// Загрузка категорий
async function loadCategories() {
	try {
		const response = await fetch(`${CATEGORIES_ENDPOINT}?all=true`);
		answer = await response.json();
        categories = answer;
		
		// Заполняем select категорий
		categoryFilter.innerHTML = '<option value="">- Все категории -</option>' + categories.map(cat => `<option value="${cat.id}">${cat.name}</option>`).join('');
	  
	} catch (error) {
		console.error('Ошибка загрузки категорий:', error);
		showError('Не удалось загрузить категории');
	}
}

// Загрузка товаров
async function loadProducts(categoryId = '', searchQuery = '') {
	isLoading = true;
	updateLoadingState();
	
	try {
		const params = new URLSearchParams({});
		
		const startIdx = (currentPage - 1) * itemsPerPage;
		
		params.append('start', startIdx);
		
		if (categoryId) {
			params.append('category_id', categoryId);
		}
		
		if (searchQuery) {
			params.append('search', searchQuery);
		}
		 
		const response = await fetch(`${PRODUCTS_ENDPOINT}?${params}`);
		const answer = await response.json();
	    products = answer.products;
		totalProducts = answer.count_products;

		// Отрисовка товаров
		renderProducts();
		updatePagination();
	
	} catch (error) {
		console.error('Ошибка загрузки товаров:', error);
		showError('Не удалось загрузить товары');
		
	} finally {
		isLoading = false;
	}
}

// Отрисовка товаров в таблице
function renderProducts() {
	if (products.length === 0) {
		productsTableBody.innerHTML = `
			<tr>
				<td colspan="6" class="p-4 text-center text-gray-400">Товары не найдены</td>
			</tr>`;
		return;
	}
  
	// Группируем товары по категориям
	const productsByCategory = {};
	products.forEach(product => {
		const category = categories.find(c => c.id === product.category_id);
		const categoryName = category ? category.name : 'Без категории';
	
		if (!productsByCategory[categoryName]) {
			productsByCategory[categoryName] = [];
		}
		productsByCategory[categoryName].push(product);
	});
  
	// Строим HTML таблицы
	let html = '';
  
	Object.entries(productsByCategory).forEach(([categoryName, categoryProducts]) => {
		// Заголовок категории
		html += `
		  <tr class="bg-gray-750">
			<td colspan="6" class="p-3 font-medium text-gray-300">» ${categoryName}</td>
		  </tr>`;
	
		// Товары категории
		categoryProducts.forEach(product => {
			const isActive = product.active;
			const statusClass = isActive ? 'bg-green-900 text-green-200' : 'bg-red-900 text-red-200';
			const statusText = isActive ? 'Активен' : 'Не активен';
			const isChecked = selectedProducts.has(product.id);
	  
			html += `
				<tr class="border-t border-gray-700 hover:bg-gray-750 transition" data-id="${product.id}">
				  <td class="p-3">
					<input type="checkbox" class="product-checkbox rounded border-gray-600 bg-gray-800" ${isChecked ? 'checked' : ''}>
				  </td>
				  <td class="p-3">${product.id}</td>
				  <td class="p-3 text-primary hover:underline cursor-pointer">${product.name}</td>
				  <td class="p-3 font-mono">${product.price_with_sale.toLocaleString('ru-RU', {minimumFractionDigits: 2})}</td>
				  <td class="p-3">
					<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClass}">
					  ${statusText}
					</span>
				  </td>
				  <td class="p-3 flex gap-2">
					<button class="edit-btn text-blue-400 hover:text-blue-300" data-id="${product.id}">Изменить</button>
				  </td>
				</tr>`;
		});
	});
  
	productsTableBody.innerHTML = html;
  
	// Обновляем обработчики событий для чекбоксов
	document.querySelectorAll('.product-checkbox').forEach(checkbox => {
		checkbox.addEventListener('change', function() {
			const productId = parseInt(this.closest('tr').dataset.id);
			if (this.checked) {
				selectedProducts.add(productId);
			} else {
				selectedProducts.delete(productId);
			}
			updateSelection();
		});
	});
  
	// Обновляем обработчики событий для кнопок редактирования
	document.querySelectorAll('.edit-btn').forEach(btn => {
		btn.addEventListener('click', function() {
			const productId = parseInt(this.dataset.id);
			editProduct(productId);
		});
	});
}

// Обновление пагинации
function updatePagination() {
	const totalPages = Math.ceil(totalProducts / itemsPerPage);
  
	// Информация о странице
	const startItem = (currentPage - 1) * itemsPerPage + 1;
	const endItem = Math.min(currentPage * itemsPerPage, totalProducts);
	paginationInfo.textContent = `Показано ${startItem}-${endItem} из ${totalProducts} товаров`;
  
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
		loadProducts(categoryFilter.value, searchInput.value);
	});
  
	document.querySelector('.next-page')?.addEventListener('click', () => {
		currentPage++;
		loadProducts(categoryFilter.value, searchInput.value);
	});
  
	document.querySelectorAll('.page-btn').forEach(btn => {
		btn.addEventListener('click', () => {
			currentPage = parseInt(btn.dataset.page);
			loadProducts(categoryFilter.value, searchInput.value);
		});
	});
}

// Настройка обработчиков событий
function setupEventListeners() {
	// Выделение всех товаров
	selectAll.addEventListener('change', function() {
		const isChecked = this.checked;
		document.querySelectorAll('.product-checkbox').forEach(checkbox => {
			checkbox.checked = isChecked;
			const productId = parseInt(checkbox.closest('tr').dataset.id);
			if (isChecked) {
				selectedProducts.add(productId);
			} else {
				selectedProducts.delete(productId);
			}
		});
		updateSelection();
	});
  
	// Сброс выделения
	resetSelection.addEventListener('click', function() {
		selectedProducts.clear();
		selectAll.checked = false;
		document.querySelectorAll('.product-checkbox').forEach(checkbox => {
			checkbox.checked = false;
		});
		updateSelection();
	});
  
	// Удаление выбранных товаров
	deleteSelected.addEventListener('click', deleteSelectedProducts);
  
	// Поиск товаров
	searchInput.addEventListener('input', debounce(() => {
		currentPage = 1;
		loadProducts(categoryFilter.value, searchInput.value);
	}, 300));
  
	// Фильтр по категориям
	categoryFilter.addEventListener('change', () => {
		currentPage = 1;
		loadProducts(categoryFilter.value, searchInput.value);
	});
  
	// Сброс фильтров
	resetFilters.addEventListener('click', (e) => {
		e.preventDefault();
		searchInput.value = '';
		categoryFilter.value = '';
		currentPage = 1;
		loadProducts();
	});
  
	// Добавление товара
	addProduct.addEventListener('click', addNewProduct);
}

// Обновление состояния выделения
function updateSelection() {
	const selected = selectedProducts.size;
  
	if (selected > 0) {
		actionPanel.classList.remove('hidden');
		selectedCount.textContent = `${selected} товаров`;
	
		// Обновляем состояние "Выбрать все"
		const allCheckboxes = document.querySelectorAll('.product-checkbox');
		selectAll.checked = selected === allCheckboxes.length;
		selectAll.indeterminate = selected > 0 && selected < allCheckboxes.length;
	} else {
		actionPanel.classList.add('hidden');
		selectAll.checked = false;
		selectAll.indeterminate = false;
	}
}

// Удаление выбранных товаров
async function deleteSelectedProducts() {
	if (selectedProducts.size === 0) {
		showToast('info', 'Выберите товары для удаления');
		return;
	}
  
	try {
		const result = await Swal.fire({
			title: 'Подтверждение удаления',
			html: `Вы действительно хотите удалить <b>${selectedProducts.size}</b> товаров?`,
			icon: 'warning',
			showCancelButton: true,
			confirmButtonColor: '#ef4444',
			cancelButtonColor: '#6b7280',
			confirmButtonText: 'Да, удалить',
			cancelButtonText: 'Отмена',
			backdrop: 'rgba(17, 24, 39, 0.8)',
			background: '#1f2937',
			color: '#f3f4f6'
		});
	    
		if (result.isConfirmed) {
			await fetch(`${PRODUCTS_ENDPOINT}/delete-multiple`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({
					product_ids: Array.from(selectedProducts)
				})
			});
	  
			// Обновляем список товаров
			selectedProducts.clear();
			loadProducts(categoryFilter.value, searchInput.value);
	  
			showToast('success', `Удалено ${selectedProducts.size} товаров`);
		}
	} catch (error) {
		console.error('Ошибка удаления товаров:', error);
		showError('Не удалось удалить товары');
	}
}

function validateImage(file) {
	const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];

	if (!validTypes.includes(file.type)) {
		throw new Error('Допустимые форматы: JPG, JPEG, PNG');
	}

	const maxSize = 5 * 1024 * 1024; // 5MB в байтах
	
	if (file.size > maxSize) {
		throw new Error('Максимальный размер файла - 5MB');
	}

	return true;
}

function ChangeImage(e) {
    if (this.files && this.files[0]) {
		try {
			const file = this.files[0];
			
			validateImage(file);
			const reader = new FileReader();
      
			reader.onload = function(e) {
				const currentImg = document.getElementById('currentProductImage');
				const uploadPrompt = document.getElementById('uploadPrompt');
				const notice = document.getElementById('imagePreviewNotice');
				
				currentImg.src = e.target.result;
				
				if (!currentImg.classList.contains('opacity-0')) {
					currentImg.classList.remove('opacity-100');
					currentImg.classList.add('opacity-70', 'border-2', 'border-yellow-400');
					notice.innerHTML = `Новое фото (${(file.size / 1024 / 1024).toFixed(2)} MB) заменит текущее при сохранении`;
					
				} else {
					currentImg.classList.remove('opacity-0');
					currentImg.classList.add('opacity-100');
					uploadPrompt.classList.add('opacity-0', 'hover:opacity-100', 'transition-opacity', 'bg-black', 'bg-opacity-50', 'w-full', 'h-full', 'rounded-lg')
					notice.innerHTML = `Фото (${(file.size / 1024 / 1024).toFixed(2)} MB) загружено`;
				}
				
				notice.classList.remove('hidden');
			}
		  
			reader.readAsDataURL(file);
			
		} catch (error) {
			Swal.showValidationMessage(error);
		}
    }
}
	
// Редактирование товара
function editProduct(productId) {
	const product = products.find(p => p.id === productId);
	if (!product) return;
  
	Swal.fire({
		title: 'Редактирование товара',
		html: `
			  <div class="grid gap-8 wide:grid-cols-2 wide:gap-12">
				<div class="space-y-6">
				  <div class="bg-gray-800 p-6 rounded-xl">
					<h3 class="text-xl font-medium mb-4 border-b border-gray-700 pb-2">Основная информация</h3>
					<div class="space-y-4">
					  <input id="editName" type="text" placeholder="Наименование *" value="${product.name}"
							 class="w-full bg-gray-700 text-white p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
					  
					  <div class="grid grid-cols-1 gap-4">
						<input id="editDiscount" type="number" min="0" max="100" placeholder="Скидка (%)" 
							   value="${product.discount || 0}"
							   class="bg-gray-700 text-white p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
						
						<div class="flex items-center justify-between bg-gray-700 p-3 rounded-lg">
						  <span class="text-gray-400">Новый товар</span>
						  <label class="relative inline-flex items-center cursor-pointer">
							<input id="editIsNew" type="checkbox" ${product.is_new ? 'checked' : ''} class="sr-only peer">
							<div class="w-11 h-6 bg-gray-600 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
						  </label>
						</div>
					  
					  <div class="flex items-center justify-between bg-gray-700 p-3 rounded-lg">
					    <span class="text-gray-400">Активный товар</span>
						<label class="relative inline-flex items-center cursor-pointer">
					      <input id="editActive" type="checkbox" ${product.active ? 'checked' : ''} class="sr-only peer">
						  <div class="w-11 h-6 bg-gray-600 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
						</label>
					  </div>
					</div>
			  
					  <div class="flex items-center justify-between bg-gray-700 p-3 rounded-lg">
						<span class="text-gray-400">Уменьшать остаток</span>
						<label class="relative inline-flex items-center cursor-pointer">
						  <input id="editReduceStock" type="checkbox" ${product.reduce_stock ? 'checked' : ''} class="sr-only peer">
						  <div class="w-11 h-6 bg-gray-600 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
						</label>
					  </div>
					  
					  <textarea id="editDescription" placeholder="Описание товара" rows="5" 
						class="w-full bg-gray-700 text-white p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">${product.description || ''}</textarea>
					</div>
				  </div>

				  <div class="bg-gray-800 p-6 rounded-xl">
					<h3 class="text-xl font-medium mb-4 border-b border-gray-700 pb-2">Категории</h3>
					<div class="space-y-4">
					  <select id="editCategory" class="w-full bg-gray-700 text-white p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
						<option value="" disabled>Выберите категорию *</option>
						${categories.map(cat => 
						  `<option value="${cat.id}" ${cat.id === product.category_id ? 'selected' : ''}>${cat.name}</option>`
						).join('')}
					  </select>
					</div>
				  </div>
				</div>
				
				<div class="space-y-6">
				  <div class="bg-gray-800 p-6 rounded-xl">
					<h3 class="text-xl font-medium mb-4 border-b border-gray-700 pb-2">Цена и наличие</h3>
					<div class="grid grid-cols-2 gap-4">
					  <div>
						<label class="block text-gray-400 mb-1">Цена (руб) *</label>
						<input id="editPrice" type="number" min="0" step="0.01" value="${product.price}" 
							   class="w-full bg-gray-700 text-white p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
					  </div>
					  <div>
						<label class="block text-gray-400 mb-1">Количество *</label>
						<input id="editQuantity" type="number" min="0" value="${product.quantity || 0}" 
							   class="w-full bg-gray-700 text-white p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
					  </div>
					</div>
				  </div>
				  
                  <div class="bg-gray-800 p-6 rounded-xl">
					  <h3 class="text-xl font-medium mb-4 border-b border-gray-700 pb-2">Фото товара</h3>
					  <label for="addImage" class="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:bg-gray-700 transition relative">
						${product.image ? 
						  `<img src="/static/images/goods/${product.image}.WebP" id="currentProductImage" class="absolute inset-0 w-full h-full object-contain rounded-lg opacity-100 transition-opacity">`
						 : ''}
						
						<div id="uploadPrompt" class="flex flex-col items-center justify-center pt-5 pb-6 z-10 ${product.image ? 'opacity-0 hover:opacity-100 transition-opacity bg-black bg-opacity-50 w-full h-full rounded-lg' : ''}">
						  <svg class="w-10 h-10 mb-3 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
						  </svg>
						  <p class="mb-1 text-sm text-gray-200 text-center">
							${product.image ? 'Нажмите или перетащите для замены фото' : 'Нажмите или перетащите для загрузки фото'}
						  </p>
						  <p class="text-xs text-gray-300">
							${product.image ? 'Текущее фото будет заменено' : 'Поддерживаются JPG, PNG'}
						  </p>
						</div>
						<input id="addImage" type="file" class="hidden" accept="image/*">
					  </label>

					  <div id="imagePreviewNotice" class="text-xs text-gray-500 mt-2 ${product.image ? '' : 'hidden'}">
						Нажмите или перетащите для загрузки нового фото
					  </div>
				  </div>
				</div>
			  </div>`,
		width: '900px',
		showCancelButton: true,
		confirmButtonText: 'Сохранить',
		cancelButtonText: 'Отмена',
		backdrop: 'rgba(17, 24, 39, 0.8)',
		background: '#1f2937',
		color: '#f3f4f6',
		preConfirm: async () => {
			try {
				// Получаем значения из формы
				const name = document.getElementById('editName').value;
				const price = parseFloat(document.getElementById('editPrice').value);
				const category_id = parseInt(document.getElementById('editCategory').value);
				const quantity = parseInt(document.getElementById('editQuantity').value);
				const description = document.getElementById('editDescription').value;
				const discount = parseInt(document.getElementById('editDiscount').value) || 0;
				const isNew = document.getElementById('editIsNew').checked;
				const active = document.getElementById('editActive').checked;
				const reduceStock = document.getElementById('editReduceStock').checked;
				const imageInput = document.getElementById('addImage');
        
				// Валидация
				if (!name || !price || !category_id || isNaN(quantity)) {
					Swal.showValidationMessage('Заполните все обязательные поля (помечены *)');
					return false;
				}
        
				const formData = new FormData();
				
				formData.append('name', name);
				formData.append('price', price);
				formData.append('category_id', category_id);
				formData.append('quantity', quantity);
				formData.append('description', description);
				formData.append('discount', discount);
				formData.append('is_new', isNew);
				formData.append('active', active);
				formData.append('reduce_stock', reduceStock);
				
				if (imageInput.files.length > 0) {
					formData.append('image', imageInput.files[0]);
				}
				
				// Отправка данных на сервер
				const response = await fetch(`${PRODUCTS_ENDPOINT}/${productId}`, {
					method: 'PUT',
					body: formData,
				});
        
				if (!response.ok) {
					throw new Error('Ошибка сервера');
				}
        
				return await response.json();
        
			} catch (error) {
				Swal.showValidationMessage(`Ошибка при сохранении: ${error.message}`);
				return false;
			}
		}
	}).then((result) => {
		if (result.isConfirmed) {
			// Обновляем товар в списке
			const updatedProduct = {
				...product,
				...result.value
			};
      
			const index = products.findIndex(p => p.id === productId);
			if (index !== -1) {
				products[index] = updatedProduct;
				renderProducts();
			}
      
			showToast('success', 'Товар успешно обновлен');
		}
	});
  
	// Обработчик для превью изображения
	document.getElementById('addImage')?.addEventListener('change', ChangeImage);
}

// Добавление нового товара
function addNewProduct() {
	Swal.fire({
		title: 'Добавление товара',
		html: `
		  <div class="grid gap-8 wide:grid-cols-2 wide:gap-12">
			<div class="space-y-6">
			  <div class="bg-gray-800 p-6 rounded-xl">
				<h3 class="text-xl font-medium mb-4 border-b border-gray-700 pb-2">Основная информация</h3>
				<div class="space-y-4">
				  <input id="addName" type="text" placeholder="Наименование *" 
						 class="w-full bg-gray-700 text-white p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
				  
				  <div class="grid grid-cols-1 gap-4">
					<input id="addDiscount" type="number" min="0" max="100" placeholder="Скидка (%)" 
						   class="bg-gray-700 text-white p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
					
					<div class="flex items-center justify-between bg-gray-700 p-3 rounded-lg">
					  <span class="text-gray-400">Новый товар</span>
					  <label class="relative inline-flex items-center cursor-pointer">
						<input id="addIsNew" type="checkbox" class="sr-only peer">
						<div class="w-11 h-6 bg-gray-600 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
					  </label>
					</div>
				  
				    <div class="flex items-center justify-between bg-gray-700 p-3 rounded-lg">
					  <span class="text-gray-400">Активный товар</span>
					  <label class="relative inline-flex items-center cursor-pointer">
						<input id="addActive" type="checkbox" class="sr-only peer">
						<div class="w-11 h-6 bg-gray-600 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
					  </label>
					</div>
				  </div>
				  
				  <div class="flex items-center justify-between bg-gray-700 p-3 rounded-lg">
					<span class="text-gray-400">Уменьшать остаток</span>
					<label class="relative inline-flex items-center cursor-pointer">
					  <input id="addReduceStock" type="checkbox" class="sr-only peer" checked>
					  <div class="w-11 h-6 bg-gray-600 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
					</label>
				  </div>
				  
				  <textarea id="addDescription" placeholder="Описание товара" rows="5" 
						class="w-full bg-gray-700 text-white p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"></textarea>
				</div>
			  </div>

			  <div class="bg-gray-800 p-6 rounded-xl">
				<h3 class="text-xl font-medium mb-4 border-b border-gray-700 pb-2">Категории</h3>
				<div class="space-y-4">
				  <select id="addCategory" class="w-full bg-gray-700 text-white p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
					<option value="" selected disabled>Выберите категорию *</option>
					${categories.map(cat => 
						`<option value="${cat.id}">${cat.name}</option>`
					).join('')}
				  </select>
				</div>
			  </div>
			</div>
			
			<div class="space-y-6">
			  <div class="bg-gray-800 p-6 rounded-xl">
				<h3 class="text-xl font-medium mb-4 border-b border-gray-700 pb-2">Цена и наличие</h3>
				<div class="grid grid-cols-2 gap-4">
				  <div>
					<label class="block text-gray-400 mb-1">Цена (руб) *</label>
					<input id="addPrice" type="number" min="0" step="0.01" placeholder="0.00"
						class="w-full bg-gray-700 text-white p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
				  </div>
				  <div>
					<label class="block text-gray-400 mb-1">Количество *</label>
					<input id="addQuantity" type="number" min="0" placeholder="0" 
						   class="w-full bg-gray-700 text-white p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
				  </div>
				</div>
			  </div>
				  
			  <div class="bg-gray-800 p-6 rounded-xl">
				<h3 class="text-xl font-medium mb-4 border-b border-gray-700 pb-2">Фото товара</h3>
				<label for="addImage" class="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:bg-gray-700 transition relative">
				  <img src="" id="currentProductImage" class="absolute inset-0 w-full h-full object-contain rounded-lg opacity-0 transition-opacity">
				  <div id="uploadPrompt" class="flex flex-col items-center justify-center pt-5 pb-6 z-10">
					<svg class="w-10 h-10 mb-3 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
					</svg>
					<p class="mb-1 text-sm text-gray-200 text-center">
					  Нажмите или перетащите для загрузки фото
					</p>
					<p class="text-xs text-gray-300">
					  Поддерживаются JPG, PNG
					</p>
				  </div>
				  <input id="addImage" type="file" class="hidden" accept="image/*">
				</label>

				<div id="imagePreviewNotice" class="text-xs text-gray-500 mt-2 hidden}">
				  Нажмите или перетащите для загрузки нового фото
				</div>
			  </div>
			</div>
		  </div>`,
		width: '900px',
		showCancelButton: true,
		confirmButtonText: 'Добавить',
		cancelButtonText: 'Отмена',
		backdrop: 'rgba(17, 24, 39, 0.8)',
		background: '#1f2937',
		color: '#f3f4f6',
		preConfirm: async () => {
			try {
				// Получаем значения из формы
				const name = document.getElementById('addName').value;
				const price = parseFloat(document.getElementById('addPrice').value);
				const category_id = parseInt(document.getElementById('addCategory').value);
				const quantity = parseInt(document.getElementById('addQuantity').value);
				const description = document.getElementById('addDescription').value;
				const discount = parseInt(document.getElementById('addDiscount').value) || 0;
				const isNew = document.getElementById('addIsNew').checked;
				const active = document.getElementById('addActive').checked;
				const reduceStock = document.getElementById('addReduceStock').checked;
				const imageInput = document.getElementById('addImage');
				
				// Валидация
				if (!name || !price || !category_id || isNaN(quantity)) {
					Swal.showValidationMessage('Заполните все обязательные поля (помечены *)');
					return false;
				}
				
				const formData = new FormData();
				
				formData.append('name', name);
				formData.append('price', price);
				formData.append('category_id', category_id);
				formData.append('quantity', quantity);
				formData.append('description', description);
				formData.append('discount', discount);
				formData.append('is_new', isNew);
				formData.append('active', active);
				formData.append('reduce_stock', reduceStock);
				
				if (imageInput.files.length > 0) {
					formData.append('image', imageInput.files[0]);
				}
				
				// Отправка данных на сервер
				const response = await fetch(PRODUCTS_ENDPOINT, {
					method: 'POST',
					body: formData,
				});
			
				if (!response.ok) {
					throw new Error('Ошибка сервера');
				}
			
				return await response.json();
			
			} catch (error) {
				Swal.showValidationMessage(`Ошибка при добавлении: ${error.message}`);
				return false;
			}
		}
	}).then((result) => {
		if (result.isConfirmed) {
			// Добавляем новый товар в список
			products.unshift(result.value);
			renderProducts();
			showToast('success', 'Товар успешно добавлен');
			currentPage = 1;
			// Переходим на первую страницу
			loadProducts(categoryFilter.value, searchInput.value);
		}
	});
  
	// Обработчик для превью изображения
	document.getElementById('addImage')?.addEventListener('change', ChangeImage);
}

// Вспомогательные функции
function debounce(func, timeout = 300) {
	let timer;
	return (...args) => {
		clearTimeout(timer);
		timer = setTimeout(() => { func.apply(this, args); }, timeout);
	};
}

function updateLoadingState() {
	if (isLoading) {
		productsTableBody.innerHTML = `
		  <tr>
			<td colspan="6" class="p-4 text-center text-gray-400">
			  <div class="loading-spinner"></div> Загрузка данных...
			</td>
		  </tr>`;
	}
}

function showToast(icon, title) {
	const Toast = Swal.mixin({
		toast: true,
		position: 'top-end',
		showConfirmButton: false,
		timer: 3000,
		timerProgressBar: true,
		didOpen: (toast) => {
			toast.addEventListener('mouseenter', Swal.stopTimer);
			toast.addEventListener('mouseleave', Swal.resumeTimer);
		}
	});
  
	Toast.fire({
		icon,
		title,
		background: icon === 'success' ? '#10b981' : icon === 'error' ? '#ef4444' : '#3b82f6',
		color: '#ffffff'
	});
}

function showError(message) {
	showToast('error', message);
}