let url = window.location.pathname.split('/');
url = url.slice(0, 2);

// Конфигурация API
const API_BASE_URL = `${url.join('/')}/api/v1`;

// Заголовки для запросов
const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json'
};

let currentPage = 1;
const itemsPerPage = 10;
let totalCategories = 0;
let isLoading = false;

// Элементы DOM
const actionPanel = document.getElementById('actionPanel');
const selectedCount = document.getElementById('selectedCount');
const resetSelection = document.getElementById('resetSelection');
const deleteSelected = document.getElementById('deleteSelected');
const selectAll = document.getElementById('selectAll');
const searchInput = document.getElementById('searchInput');
const addCategoryBtn = document.getElementById('addCategory');
const categoriesTableBody = document.querySelector('tbody');
const paginationInfo = document.getElementById('paginationInfo');
const paginationControls = document.getElementById('paginationControls');

// Загрузка данных при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
	loadCategories();
	
	// Поиск товаров
	searchInput.addEventListener('input', debounce(() => {
		currentPage = 1;
		loadCategories(searchInput.value);
	}, 300));
});

// Функция загрузки категорий с сервера
async function loadCategories(searchQuery = '') {
	isLoading = true;
	updateLoadingState();
	
	try {
		const params = new URLSearchParams({});
		
		const startIdx = (currentPage - 1) * itemsPerPage;
		
		params.append('start', startIdx);
		
		if (searchQuery) {
			params.append('search', searchQuery);
		}
	
		const response = await fetch(`${API_BASE_URL}/categories?${params}`, {
			method: 'GET',
			headers: DEFAULT_HEADERS
		});
		
		if (!response.ok) {
			throw new Error('Ошибка загрузки категорий');
		}
	
		const answer = await response.json();
		totalCategories = answer.count_categories;
		renderCategories(answer.categories);
		updatePagination();
		
	} catch (error) {
		showToast('error', error.message);
		console.error('Ошибка:', error);
	
	} finally {
		isLoading = false;
	}
}

// Функция отрисовки категорий
function renderCategories(categories) {
	if (categories.length === 0) {
		categoriesTableBody.innerHTML = `
			<tr>
				<td colspan="6" class="p-4 text-center text-gray-400">Категории не найдены</td>
			</tr>`;
		return;
		
	} else {
		categoriesTableBody.innerHTML = '';
	}
	
	categories.forEach(category => {
		const categoryRow = document.createElement('tr');
		categoryRow.className = 'border-t border-gray-700 hover:bg-gray-750 transition';
		categoryRow.dataset.id = category.id;
	
		// Создаем ячейки для категории
		categoryRow.innerHTML = `
			<td class="p-3"><input type="checkbox" class="category-checkbox rounded border-gray-600 bg-gray-800"></td>
			<td class="p-3 font-medium text-primary">${category.name}</td>
			<td class="p-3">
				${renderSubcategories(category.subcategories)}
			</td>
			<td class="p-3 space-y-2">
				<button class="edit-category-btn w-full bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm">Изменить категорию</button>
				<button class="add-subcategory-btn w-full bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm">Добавить подкатегорию</button>
			</td>`;
	
		categoriesTableBody.appendChild(categoryRow);
	});
  
	// Перепривязываем обработчики событий после обновления DOM
	bindEventHandlers();
}

// Функция отрисовки подкатегорий
function renderSubcategories(subcategories) {
	if (!subcategories || subcategories.length === 0) {
		return '<span class="italic text-gray-400">Подкатегорий нет</span>';
	}
  
	let html = '<div class="space-y-2">';
	subcategories.forEach(sub => {
		html += `
			<div class="subcategory-item flex justify-between items-center bg-gray-750 px-3 py-2 rounded-lg" data-id="${sub.id}">
				<span>${sub.name}</span>
				<div class="flex space-x-2">
					<button class="edit-subcategory-btn text-blue-400 hover:text-blue-300 text-xs">Изменить</button>
					<button class="delete-subcategory-btn text-red-400 hover:text-red-300 text-xs">Удалить</button>
				</div>
			</div>`;
	});
	html += '</div>';
  
	return html;
}

// Обновление пагинации
function updatePagination() {
	const totalPages = Math.ceil(totalCategories / itemsPerPage);
  
	// Информация о странице
	const startItem = (currentPage - 1) * itemsPerPage + 1;
	const endItem = Math.min(currentPage * itemsPerPage, totalCategories);
	paginationInfo.textContent = `Показано ${startItem}-${endItem} из ${totalCategories} категорий`;
  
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
		loadCategories(searchInput.value);
	});
  
	document.querySelector('.next-page')?.addEventListener('click', () => {
		currentPage++;
		loadCategories(searchInput.value);
	});
  
	document.querySelectorAll('.page-btn').forEach(btn => {
		btn.addEventListener('click', () => {
			currentPage = parseInt(btn.dataset.page);
			loadCategories(searchInput.value);
		});
	});
}

// Перепривязка обработчиков событий
function bindEventHandlers() {
	const checkboxes = document.querySelectorAll('.category-checkbox');
	
	// Обработчики для чекбоксов
	checkboxes.forEach(checkbox => {
		checkbox.addEventListener('change', updateSelection);
	});
  
	// Обработчики для кнопок категорий
	document.querySelectorAll('.edit-category-btn').forEach(btn => {
		btn.addEventListener('click', function() {
			const categoryId = this.closest('tr').dataset.id;
			const categoryName = this.closest('tr').querySelector('td:nth-child(2)').textContent;
			showEditCategoryModal(categoryId, categoryName);
		});
	});
  
	document.querySelectorAll('.add-subcategory-btn').forEach(btn => {
		btn.addEventListener('click', function() {
			const categoryId = this.closest('tr').dataset.id;
			const categoryName = this.closest('tr').querySelector('td:nth-child(2)').textContent;
			showAddSubcategoryModal(categoryId, categoryName);
		});
	});
  
	// Обработчики для подкатегорий
	document.querySelectorAll('.edit-subcategory-btn').forEach(btn => {
		btn.addEventListener('click', function() {
			const subcategoryItem = this.closest('.subcategory-item');
			const subcategoryId = subcategoryItem.dataset.id;
			const subcategoryName = subcategoryItem.querySelector('span').textContent;
			showEditSubcategoryModal(subcategoryId, subcategoryName);
		});
	});
  
	document.querySelectorAll('.delete-subcategory-btn').forEach(btn => {
		btn.addEventListener('click', function() {
			const subcategoryItem = this.closest('.subcategory-item');
			const subcategoryId = subcategoryItem.dataset.id;
			const subcategoryName = subcategoryItem.querySelector('span').textContent;
			showDeleteSubcategoryModal(subcategoryId, subcategoryName);
		});
	});

	selectAll.addEventListener('change', function() {
		checkboxes.forEach(checkbox => {
			checkbox.checked = this.checked;
		});
		updateSelection();
	});

	resetSelection.addEventListener('click', function() {
		checkboxes.forEach(checkbox => {
			checkbox.checked = false;
		});
		selectAll.checked = false;
		updateSelection();
	});

	// Добавление категории
	addCategoryBtn.addEventListener('click', function() {
		showAddCategoryModal();
	});
	
	// Удаление выбранных категорий
	deleteSelected.addEventListener('click', function() {
		const selectedIds = Array.from(checkboxes)
			.filter(checkbox => checkbox.checked)
			.map(checkbox => parseInt(checkbox.closest('tr').dataset.id));
	  
		if (selectedIds.length > 0) {
			showDeleteCategoriesModal(selectedIds);
			
		} else {
		showToast('error', 'Выберите категории для удаления');
		}
	});
	
	// Обновление состояния выделения
	function updateSelection() {
		const selected = Array.from(checkboxes).filter(checkbox => checkbox.checked).length;
		
		if (selected > 0) {
			actionPanel.classList.remove('hidden');
			selectedCount.textContent = `${selected} категории`;
		
			selectAll.checked = selected === checkboxes.length;
			selectAll.indeterminate = selected > 0 && selected < checkboxes.length;
		} else {
			actionPanel.classList.add('hidden');
			selectAll.checked = false;
			selectAll.indeterminate = false;
		}
	}
}

// Добавление категории
async function addCategory(name) {
	try {
		const response = await fetch(`${API_BASE_URL}/categories`, {
			method: 'POST',
			headers: DEFAULT_HEADERS,
			body: JSON.stringify({ name })
		});
	
		if (!response.ok) {
			throw new Error('Ошибка при добавлении категории');
		}
	
		const newCategory = await response.json();
		showToast('success', 'Категория добавлена');
		loadCategories(searchInput.value); // Перезагружаем список категорий
		return newCategory;
		
	} catch (error) {
		showToast('error', error.message);
		console.error('Ошибка:', error);
		throw error;
	}
}

// Обновление категории
async function updateCategory(id, name) {
	try {
		const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
			method: 'PUT',
			headers: DEFAULT_HEADERS,
			body: JSON.stringify({ name })
		});
	
		if (!response.ok) {
			throw new Error('Ошибка при обновлении категории');
		}
	
		const updatedCategory = await response.json();
		showToast('success', 'Категория обновлена');
		loadCategories(searchInput.value); // Перезагружаем список категорий
		return updatedCategory;
		
	} catch (error) {
		showToast('error', error.message);
		console.error('Ошибка:', error);
		throw error;
	}
}

// Удаление категорий
async function deleteCategories(ids) {
	try {
		const response = await fetch(`${API_BASE_URL}/categories`, {
			method: 'DELETE',
			headers: DEFAULT_HEADERS,
			body: JSON.stringify({ category_ids: ids })
		});
	
		if (!response.ok) {
			throw new Error('Ошибка при удалении категорий');
		}
	
		showToast('success', `Удалено ${ids.length} категорий`);
		loadCategories(searchInput.value); // Перезагружаем список категорий
		
	} catch (error) {
		showToast('error', error.message);
		console.error('Ошибка:', error);
		throw error;
	}
}

// Добавление подкатегории
async function addSubcategory(categoryId, name) {
	try {
		const response = await fetch(`${API_BASE_URL}/categories/${categoryId}/subcategories`, {
			method: 'POST',
			headers: DEFAULT_HEADERS,
			body: JSON.stringify({ name })
		});
	
		if (!response.ok) {
			throw new Error('Ошибка при добавлении подкатегории');
		}
	
		const newSubcategory = await response.json();
		showToast('success', 'Подкатегория добавлена');
		loadCategories(searchInput.value); // Перезагружаем список категорий
		return newSubcategory;
		
	} catch (error) {
		showToast('error', error.message);
		console.error('Ошибка:', error);
		throw error;
	}
}

// Обновление подкатегории
async function updateSubcategory(subcategoryId, name) {
	try {
		const response = await fetch(`${API_BASE_URL}/subcategories/${subcategoryId}`, {
			method: 'PUT',
			headers: DEFAULT_HEADERS,
			body: JSON.stringify({ name })
		});
	
		if (!response.ok) {
			throw new Error('Ошибка при обновлении подкатегории');
		}
	
		const updatedSubcategory = await response.json();
		showToast('success', 'Подкатегория обновлена');
		loadCategories(searchInput.value); // Перезагружаем список категорий
		return updatedSubcategory;
		
	} catch (error) {
		showToast('error', error.message);
		console.error('Ошибка:', error);
		throw error;
	}
}

// Удаление подкатегории
async function deleteSubcategory(subcategoryId) {
	try {
		const response = await fetch(`${API_BASE_URL}/subcategories/${subcategoryId}`, {
			method: 'DELETE',
			headers: DEFAULT_HEADERS
		});
	
		if (!response.ok) {
			throw new Error('Ошибка при удалении подкатегории');
		}
	
		showToast('success', 'Подкатегория удалена');
		loadCategories(searchInput.value); // Перезагружаем список категорий
		
	} catch (error) {
		showToast('error', error.message);
		console.error('Ошибка:', error);
		throw error;
	}
}

// Модальное окно добавления категории
function showAddCategoryModal() {
	Swal.fire({
		title: 'Добавить категорию',
		html: `
		  <div class="text-left space-y-4">
			<div>
			  <label class="block text-sm font-medium text-gray-300 mb-1">Название категории</label>
			  <input id="categoryName" class="w-full p-2 border border-gray-700 rounded-lg bg-gray-800 text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary">
			</div>
		  </div>`,
		background: '#1f2937',
		color: '#f3f4f6',
		showCancelButton: true,
		confirmButtonText: 'Добавить',
		cancelButtonText: 'Отмена',
		preConfirm: () => {
			const name = document.getElementById('categoryName').value;
			if (!name) {
				Swal.showValidationMessage('Введите название категории');
				return false;
			}
			return { name };
		}
	}).then((result) => {
		if (result.isConfirmed) {
			const { name } = result.value;
			addCategory(name);
        }
	});
}

// Модальное окно редактирования категории
function showEditCategoryModal(categoryId, currentName) {
	Swal.fire({
		title: 'Изменить категорию',
		html: `
		  <div class="text-left space-y-4">
			<div>
			  <label class="block text-sm font-medium text-gray-300 mb-1">Название категории</label>
			  <input id="categoryName" value="${currentName}" class="w-full p-2 border border-gray-700 rounded-lg bg-gray-800 text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary">
			</div>
		  </div>`,
		background: '#1f2937',
		color: '#f3f4f6',
		showCancelButton: true,
		confirmButtonText: 'Сохранить',
		cancelButtonText: 'Отмена',
		preConfirm: () => {
			const name = document.getElementById('categoryName').value;
			if (!name) {
				Swal.showValidationMessage('Введите название категории');
				return false;
			}
			return { id: categoryId, name };
		}
	}).then((result) => {
		if (result.isConfirmed) {
			const { id, name } = result.value;
			updateCategory(id, name);
        }
	});
}

// Модальное окно добавления подкатегории
function showAddSubcategoryModal(categoryId, categoryName) {
	Swal.fire({
		title: `Добавить подкатегорию (${categoryName})`,
		html: `
		  <div class="text-left space-y-4">
			<div>
			  <label class="block text-sm font-medium text-gray-300 mb-1">Название подкатегории</label>
			  <input id="subcategoryName" class="w-full p-2 border border-gray-700 rounded-lg bg-gray-800 text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary">
			</div>
		  </div>`,
		background: '#1f2937',
		color: '#f3f4f6',
		showCancelButton: true,
		confirmButtonText: 'Добавить',
		cancelButtonText: 'Отмена',
		preConfirm: () => {
			const name = document.getElementById('subcategoryName').value;
			if (!name) {
				Swal.showValidationMessage('Введите название подкатегории');
				return false;
			}
			return { categoryId, name };
		}
	}).then((result) => {
		if (result.isConfirmed) {
			const { categoryId, name } = result.value;
			addSubcategory(categoryId, name);
        }
	});
}

// Модальное окно редактирования подкатегории
function showEditSubcategoryModal(subcategoryId, currentName) {
	Swal.fire({
		title: 'Изменить подкатегорию',
		html: `
		  <div class="text-left space-y-4">
			<div>
			  <label class="block text-sm font-medium text-gray-300 mb-1">Название подкатегории</label>
			  <input id="subcategoryName" value="${currentName}" class="w-full p-2 border border-gray-700 rounded-lg bg-gray-800 text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary">
			</div>
		  </div>`,
		background: '#1f2937',
		color: '#f3f4f6',
		showCancelButton: true,
		confirmButtonText: 'Сохранить',
		cancelButtonText: 'Отмена',
		preConfirm: () => {
			const name = document.getElementById('subcategoryName').value;
			if (!name) {
				Swal.showValidationMessage('Введите название подкатегории');
				return false;
			}
			return { subcategoryId, name };
		}
	}).then((result) => {
		if (result.isConfirmed) {
			const { subcategoryId, name } = result.value;
			updateSubcategory(subcategoryId, name);
        }
	});
}

// Модальное окно удаления подкатегории
function showDeleteSubcategoryModal(subcategoryId, subcategoryName) {
	Swal.fire({
		title: 'Удалить подкатегорию?',
		html: `Вы действительно хотите удалить подкатегорию <b>${subcategoryName}</b>?`,
		icon: 'warning',
		background: '#1f2937',
		color: '#f3f4f6',
		showCancelButton: true,
		confirmButtonColor: '#ef4444',
		cancelButtonColor: '#6b7280',
		confirmButtonText: 'Да, удалить',
		cancelButtonText: 'Отмена'
	}).then((result) => {
		if (result.isConfirmed) {
			deleteSubcategory(subcategoryId);
        }
	});
}

// Модальное окно удаления категорий
function showDeleteCategoriesModal(categoryIds) {
	Swal.fire({
		title: 'Удалить категории?',
		html: `Вы действительно хотите удалить <b>${categoryIds.length}</b> категорий?`,
		icon: 'warning',
		background: '#1f2937',
		color: '#f3f4f6',
		showCancelButton: true,
		confirmButtonColor: '#ef4444',
		cancelButtonColor: '#6b7280',
		confirmButtonText: 'Да, удалить',
		cancelButtonText: 'Отмена'
	}).then((result) => {
		if (result.isConfirmed) {
			deleteCategories(categoryIds);
			resetSelection.click();
        }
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
		categoriesTableBody.innerHTML = `
		  <tr>
			<td colspan="6" class="p-4 text-center text-gray-400">
			  <div class="loading-spinner"></div> Загрузка данных...
			</td>
		  </tr>`;
	}
}

// Функция показа уведомлений
function showToast(type, message) {
	const Toast = Swal.mixin({
		toast: true,
		position: 'top-end',
		showConfirmButton: false,
		timer: 3000,
		timerProgressBar: true,
		background: type === 'success' ? '#10b981' : '#ef4444',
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