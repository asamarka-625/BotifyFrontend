let url = window.location.pathname.split('/');
url = url.slice(0, 2);

// Конфигурация API
const API_BASE_URL = `${url.join('/')}/api/v1`;
const CLIENTS_PER_PAGE = 10;

// Состояние приложения
let currentPage = 1;
let totalClients = 0;
let isLoading = false;

// DOM элементы
const clientsTableBody = document.getElementById('clientsTableBody');
const searchInput = document.getElementById('searchInput');
const roleFilter = document.getElementById('roleFilter');
const resetFilters = document.getElementById('resetFilters');
const paginationInfo = document.getElementById('paginationInfo');
const prevPageBtn = document.getElementById('prevPageBtn');
const nextPageBtn = document.getElementById('nextPageBtn');
const currentPageInfo = document.getElementById('currentPage');

// Инициализация приложения
document.addEventListener('DOMContentLoaded', () => {
	loadClients();
  
	// Обработчики событий
	searchInput.addEventListener('input', debounce(loadClients, 300));
	roleFilter.addEventListener('change', loadClients);
	resetFilters.addEventListener('click', resetAllFilters);
	prevPageBtn.addEventListener('click', goToPrevPage);
	nextPageBtn.addEventListener('click', goToNextPage);
});

// Функция для загрузки клиентов
async function loadClients() {
	isLoading = true;
	updateLoadingState();
  
	try {
		const username = searchInput.value.trim();
		const role = roleFilter.value;
        
		const params = new URLSearchParams({});
		
		const startIdx = (currentPage - 1) * CLIENTS_PER_PAGE;
		
		params.append('start', startIdx);
		
		if (username) params.append('username', encodeURIComponent(username));
		if (role) params.append('role', role);
		
        const url = `${API_BASE_URL}/clients/search?${params}`;
		
		const response = await fetch(url);
		if (!response.ok) throw new Error('Ошибка загрузки клиентов');

		const answer = await response.json();
		totalClients = answer.count_clients;
		renderClients(answer.clients);
		updatePaginationInfo();
		
	} catch (error) {
		showToast('error', 'Ошибка при загрузке клиентов');
		console.error('Error:', error);
		
	} finally {
		isLoading = false;
	}
}

// Рендер списка клиентов
function renderClients(clients) {
	if (clients.length === 0) {
		clientsTableBody.innerHTML = `
		  <tr>
			<td colspan="6" class="p-4 text-center text-gray-400">
			  Клиенты не найдены
			</td>
		  </tr>`;
		return;
	}
  
	clientsTableBody.innerHTML = clients.map(client => `
		<tr class="border-t border-gray-700 client-item" data-id="${client.id}">
		  <td class="p-3 font-medium text-gray-200">${client.id}</td>
		  <td class="p-3">
			<div class="flex items-center">
			  <div class="w-10 h-10 rounded-full ${getAvatarColor(client.id)} flex items-center justify-center mr-3">
				<span class="${getAvatarTextColor(client.id)} font-medium">${getInitials(client.user_name.slice(1))}</span>
			  </div>
			  <div>
				<div class="font-medium"><a href="https:/t.me/${client.user_name.slice(1)}" class="text-blue-500">${client.user_name}</a></div>
				<div class="text-sm text-gray-400">ID: ${client.telegram_id}</div>
			  </div>
			</div>
		  </td>
		  <td class="p-3">
			<div>
			  ${renderRoles(client.roles)}
			</div>
			<div class="mt-1">
			  ${renderPermissions(client.permissions)}
			</div>
		  </td>
		  <td class="p-3 font-medium text-gray-200">${client.points.toLocaleString()}</td>
		  <td class="p-3 font-medium text-gray-200">${client.count_buy.toLocaleString()}</td>
		  <td class="p-3">
			<div class="dropdown-container">
			  <button class="dropdown-toggle p-1 rounded-full hover:bg-gray-700">
				<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
				  <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
				</svg>
			  </button>
			  <div class="dropdown-menu">
				${renderDropdownActions(client)}
			  </div>
			</div>
		  </td>
		</tr>`
	  ).join('');
}

// Рендер ролей
function renderRoles(roles) {
	return roles.map(role => {
		switch(role) {
			case 'admin':
				return '<span class="role-badge bg-green-900 text-green-300">Админ</span>';
			case 'moder':
				return '<span class="role-badge bg-blue-900 text-blue-300">Модератор</span>';
			case 'blacklist':
				return '<span class="role-badge bg-red-900 text-red-300">Черный список</span>';
			default:
				return '<span class="role-badge bg-gray-700 text-gray-300">Пользователь</span>';
		}
	}).join('');
}

// Рендер прав
function renderPermissions(permissions) {
	const permissionKeys = Object.keys(permissions).filter(key => permissions[key]);
	
	return permissionKeys.map(perm => {
		switch(perm) {
			case 'set_moder':
				return '<span class="permission-badge bg-purple-900 text-purple-300">Управление модераторами</span>';
			case 'set_start':
				return '<span class="permission-badge bg-purple-900 text-purple-300">Управление стартовыми настройками бота</span>';
			case 'set_change':
				return '<span class="permission-badge bg-purple-900 text-purple-300">Редактирование товара и категории</span>';
			case 'set_add':
				return '<span class="permission-badge bg-purple-900 text-purple-300">Добавление товара и категории</span>';
			case 'set_del':
				return '<span class="permission-badge bg-purple-900 text-purple-300">Удаление товара и категории</span>';
			default:
				return '';
		}
	}).join('');
}

// Рендер действий в dropdown
function renderDropdownActions(client) {
	const isAdmin = client.roles.includes('admin');
	const ismoder = client.roles.includes('moder');
	const isBlacklisted = client.roles.includes('blacklist');
  
	return `
		<button class="toggle-role-btn" data-role="admin" data-active="${isAdmin}">
		  ${isAdmin ? 'Убрать админа' : 'Назначить админом'}
		</button>
		<button class="toggle-role-btn" data-role="moder" data-active="${ismoder}">
		  ${ismoder ? 'Убрать модератора' : 'Назначить модератором'}
		</button>
		${ismoder ? '<button class="manage-permissions-btn">Управление правами</button>' : ''}
		<button class="change-balance-btn">Изменить баланс</button>
		<button class="toggle-blacklist-btn">
		  ${isBlacklisted ? 'Снять блок' : 'В ч. список'}
		</button>`;
}

document.addEventListener('click', async function(e) {
	const clientRow = e.target.closest('.client-item');
	
	if (!clientRow) {
		// Закрыть все меню при клике вне их
		document.querySelectorAll('.dropdown-menu').forEach(menu => {
			menu.style.display = 'none';
		});
		return;
		
	} else {
		const menu = clientRow.querySelector('.dropdown-menu');
		const isOpen = menu.style.display === 'block';
		menu.style.display = isOpen ? 'none' : 'block';
	}
  
	const clientId = clientRow.dataset.id;
	const clientName = clientRow.querySelector('.text-blue-500').textContent;
  
	if (e.target.classList.contains('toggle-role-btn')) {
		const role = e.target.dataset.role;
		const isActive = e.target.dataset.active === 'true';
		await toggleClientRole(clientId, clientName, role, isActive);
	}
  
	if (e.target.classList.contains('manage-permissions-btn')) {
		await manageClientPermissions(clientId, clientName);
	}
  
	if (e.target.classList.contains('change-balance-btn')) {
		const currentBalance = clientRow.querySelector('td:nth-child(4)').textContent.replace(/,/g, '');
		await changeClientBalance(clientId, clientName, currentBalance);
	}
  
	if (e.target.classList.contains('toggle-blacklist-btn')) {
		const isBlacklisted = e.target.textContent.includes('Снять');
		await toggleClientBlacklist(clientId, clientName, isBlacklisted);
	}
});

// API функции
async function toggleClientRole(clientId, clientName, role, isActive) {
	try {
		const result = await Swal.fire({
			title: isActive ? 'Удалить роль?' : 'Добавить роль?',
			html: `Вы уверены, что хотите ${isActive ? 'удалить' : 'добавить'} роль <b>${getRoleName(role)}</b> у клиента <b>${clientName}</b>?`,
			icon: 'question',
			showCancelButton: true,
			confirmButtonText: isActive ? 'Да, удалить' : 'Да, добавить',
			cancelButtonText: 'Отмена',
			confirmButtonColor: isActive ? '#EF4444' : '#10B981',
			cancelButtonColor: '#6B7280',
			background: '#1F2937',
			color: '#F3F4F6'
		});
	
		if (result.isConfirmed) {
			const response = await fetch(`${API_BASE_URL}/clients/roles/${clientId}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					role: role, 
					action: isActive ? 'remove' : 'add' 
				})
			});
		  
			if (!response.ok) throw new Error('Ошибка сервера');
		  
			showToast('success', `Роль ${getRoleName(role)} успешно ${isActive ? 'удалена' : 'добавлена'}`);
			loadClients();
		}
	
	} catch (error) {
		showToast('error', 'Ошибка при изменении роли');
		console.error('Error:', error);
	}
}

async function manageClientPermissions(clientId, clientName) {
	try {
		// Получаем текущие права клиента
		const clientResponse = await fetch(`${API_BASE_URL}/clients/${clientId}`);
		if (!clientResponse.ok) throw new Error('Ошибка загрузки клиента');
		const client = await clientResponse.json();
        const permissionKeys = Object.keys(client.permissions).filter(key => client.permissions[key]);
		
		// Создаем модальное окно с улучшенным интерфейсом
		const { value: formValues } = await Swal.fire({
			title: `Управление правами: ${clientName}`,
			html: `
				<div class="text-left space-y-4">
				  <div class="space-y-2">
					<h3 class="font-medium text-gray-100">Доступные права:</h3>
					<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
					  <label class="flex items-center space-x-2 p-2 bg-gray-700 rounded-lg hover:bg-gray-600 cursor-pointer">
						<input type="checkbox" name="set_moder" class="form-checkbox text-primary rounded focus:ring-primary" 
						  ${permissionKeys.includes('set_moder') ? 'checked' : ''}>
						<span>Управление модераторами</span>
					  </label>
					  <label class="flex items-center space-x-2 p-2 bg-gray-700 rounded-lg hover:bg-gray-600 cursor-pointer">
						<input type="checkbox" name="set_start" class="form-checkbox text-primary rounded focus:ring-primary"
						  ${permissionKeys.includes('set_start') ? 'checked' : ''}>
						<span>Управление стартовыми настройками бота</span>
					  </label>
					  <label class="flex items-center space-x-2 p-2 bg-gray-700 rounded-lg hover:bg-gray-600 cursor-pointer">
						<input type="checkbox" name="set_change" class="form-checkbox text-primary rounded focus:ring-primary"
						  ${permissionKeys.includes('set_change') ? 'checked' : ''}>
						<span>Редактирование товара и категорий</span>
					  </label>
					  <label class="flex items-center space-x-2 p-2 bg-gray-700 rounded-lg hover:bg-gray-600 cursor-pointer">
						<input type="checkbox" name="set_add" class="form-checkbox text-primary rounded focus:ring-primary"
						  ${permissionKeys.includes('set_add') ? 'checked' : ''}>
						<span>Добавление товара и категории</span>
					  </label>
					  <label class="flex items-center space-x-2 p-2 bg-gray-700 rounded-lg hover:bg-gray-600 cursor-pointer">
						<input type="checkbox" name="set_del" class="form-checkbox text-primary rounded focus:ring-primary"
						  ${permissionKeys.includes('set_del') ? 'checked' : ''}>
						<span>Удаление товара и категории</span>
					  </label>
					</div>
				  </div>
				  <div class="text-sm text-gray-400">
					<p>Выберите права, которые будут доступны модератору.</p>
					<p class="mt-1">Администраторы имеют все права по умолчанию.</p>
				  </div>
				</div>`,
			focusConfirm: false,
			showCancelButton: true,
			confirmButtonText: 'Сохранить изменения',
			cancelButtonText: 'Отмена',
			confirmButtonColor: '#10B981',
			cancelButtonColor: '#6B7280',
			background: '#1F2937',
			color: '#F3F4F6',
			width: '600px',
			preConfirm: () => {
				const checkboxes = Swal.getPopup().querySelectorAll('input[type="checkbox"]');
				const selectedPermissions = Array.from(checkboxes)
					.filter(checkbox => checkbox.checked)
					.map(checkbox => checkbox.name);
        
				return selectedPermissions;
			}
		});

		if (formValues) {
			// Показываем индикатор загрузки
			Swal.fire({
				title: 'Сохранение...',
				allowOutsideClick: false,
				allowEscapeKey: false,
				didOpen: () => {
					Swal.showLoading();
				},
				background: '#1F2937'
			});
			
            const permissionsObject = formValues.reduce((acc, permission) => {
				acc[permission] = true;
				return acc; 
			}, {});
			
			const response = await fetch(`${API_BASE_URL}/clients/permissions/${clientId}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(permissionsObject)
			});
		  
			if (!response.ok) throw new Error('Ошибка сервера');
		  
			// Закрываем индикатор загрузки и показываем успех
			Swal.close();
			showToast('success', 'Права модератора успешно обновлены');
		  
			// Обновляем список клиентов
			loadClients();
		}
    
	} catch (error) {
		Swal.close();
		showToast('error', 'Ошибка при управлении правами');
		console.error('Error:', error);
	}
}

async function changeClientBalance(clientId, clientName, currentBalance) {
	try {
		const { value: newBalance } = await Swal.fire({
			title: 'Изменить баланс клиента',
			html: `Текущий баланс: <b>${currentBalance}</b> баллов`,
			input: 'number',
			inputValue: currentBalance,
			inputPlaceholder: 'Введите новое количество баллов',
			showCancelButton: true,
			confirmButtonText: 'Сохранить',
			cancelButtonText: 'Отмена',
			confirmButtonColor: '#10B981',
			cancelButtonColor: '#6B7280',
			background: '#1F2937',
			color: '#F3F4F6',
			inputValidator: (value) => {
				if (!value) return 'Введите количество баллов!';
				if (isNaN(value)) return 'Введите число!';
			}
		});
	
		if (newBalance !== undefined) {
			const response = await fetch(`${API_BASE_URL}/clients/balance/${clientId}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ balance: parseInt(newBalance) })
			});
	  
			if (!response.ok) throw new Error('Ошибка сервера');
	  
			showToast('success', 'Баланс клиента успешно изменен');
			loadClients();
		}
		
	} catch (error) {
		showToast('error', 'Ошибка при изменении баланса');
		console.error('Error:', error);
	}
}

async function toggleClientBlacklist(clientId, clientName, isBlacklisted) {
	try {
		const result = await Swal.fire({
			title: isBlacklisted ? 'Снять блокировку?' : 'Заблокировать клиента?',
			html: `Вы уверены, что хотите ${isBlacklisted ? 'снять блокировку с' : 'добавить в чёрный список'} клиента <b>${clientName}</b>?`,
			icon: 'warning',
			showCancelButton: true,
			confirmButtonText: isBlacklisted ? 'Да, снять' : 'Да, заблокировать',
			cancelButtonText: 'Отмена',
			confirmButtonColor: isBlacklisted ? '#10B981' : '#EF4444',
			cancelButtonColor: '#6B7280',
			background: '#1F2937',
			color: '#F3F4F6'
		});
	
		if (result.isConfirmed) {
			const response = await fetch(`${API_BASE_URL}/clients/blacklist/${clientId}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ blacklist: !isBlacklisted })
			});
	  
			if (!response.ok) throw new Error('Ошибка сервера');
	  
			showToast('success', `Клиент успешно ${isBlacklisted ? 'разблокирован' : 'заблокирован'}`);
			loadClients();
		}
		
	} catch (error) {
		showToast('error', 'Ошибка при изменении статуса блокировки');
		console.error('Error:', error);
	}
}

// Вспомогательные функции
function getRoleName(role) {
	switch(role) {
		case 'admin': return 'администратора';
		case 'moder': return 'модератора';
		default: return role;
	}
}

function getInitials(name) {
    if (name) {
		return name.slice(0, 2).toUpperCase();
	}
	
	return '';
}

function getAvatarColor(id) {
	const colors = ['bg-blue-900', 'bg-purple-900', 'bg-red-900', 'bg-green-900', 'bg-yellow-900'];
	return colors[id % colors.length];
}

function getAvatarTextColor(id) {
	const colors = ['text-blue-300', 'text-purple-300', 'text-red-300', 'text-green-300', 'text-yellow-300'];
	return colors[id % colors.length];
}

function resetAllFilters(e) {
	e.preventDefault();
	searchInput.value = '';
	roleFilter.value = '';
	currentPage = 1;
	loadClients();
}

function updatePaginationInfo() {
	const start = (currentPage - 1) * CLIENTS_PER_PAGE + 1;
	const end = Math.min(currentPage * CLIENTS_PER_PAGE, totalClients);
  
	paginationInfo.textContent = `Показано ${start}-${end} из ${totalClients} клиентов`;
	currentPageInfo.textContent = currentPage;
	
	prevPageBtn.disabled = currentPage === 1;
	nextPageBtn.disabled = end >= totalClients;
}

function goToPrevPage() {
	if (currentPage > 1) {
		currentPage--;
		loadClients();
	}
}

function goToNextPage() {
	if (currentPage * CLIENTS_PER_PAGE < totalClients) {
		currentPage++;
		loadClients();
	}
}

function updateLoadingState() {
	if (isLoading) {
		clientsTableBody.innerHTML = `
		  <tr>
			<td colspan="6" class="p-4 text-center text-gray-400">
			  <div class="loading-spinner"></div> Загрузка данных...
			</td>
		  </tr>`;
	}
}

function debounce(func, timeout = 300) {
	let timer;
	return (...args) => {
		clearTimeout(timer);
		timer = setTimeout(() => { func.apply(this, args); }, timeout);
	};
}

function showToast(type, message) {
	const Toast = Swal.mixin({
		toast: true,
		position: 'top-end',
		showConfirmButton: false,
		timer: 3000,
		timerProgressBar: true,
		background: type === 'success' ? '#10B981' : '#EF4444',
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