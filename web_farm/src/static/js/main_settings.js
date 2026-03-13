const regex_link = /^<script type="text\/javascript" charset="utf-8" async src="https:\/\/api-maps\.yandex\.ru\/services\/constructor\/\d+\.0\/js\/\?um=constructor[^"]*(&amp;[^"]*)?"><\/script>$/;
const TARIFFS = {0: 'БЕСПЛАТНЫЙ', 1: 'START', 2: 'STANDART', 3: 'PRO'}

document.getElementById('copy_link').addEventListener('click', function() {
	const link = this.getAttribute('data-link');
	
	let tempInput = document.createElement('input');
	tempInput.value = link;
	document.body.appendChild(tempInput);
		
	tempInput.select();
	tempInput.setSelectionRange(0, 99999);
	document.execCommand('copy');
	document.body.removeChild(tempInput);
	
	this.innerText = 'Cкопировано!';
	this.style.backgroundColor = '#34C924';
	this.style.boxShadow = 'none';
});

function validateLinkInput(input_id) {
	const isInput = document.getElementById(input_id);
	const errorMessage = document.getElementById(`${input_id}_error`);
	
	errorMessage.style.display = 'none';
	
	if (isInput.value.length > 0 && !regex_link.test(isInput.value.trim())) {
		errorMessage.style.display = 'block';
		return isInput;
	}
	
	return null;
}

function disableTariffOption(threshold) {
	const tariffSelect = document.getElementById('bot_tariff');

	for (let i = 0; i < tariffSelect.options.length; i++) {
		const optionValue = parseInt(tariffSelect.options[i].value);
		if (optionValue < threshold) {
			tariffSelect.options[i].disabled = true;
		}
	}
}
	
function GetValesBotSettings(data) {
	document.getElementById('value_tariff').innerText = TARIFFS[data.tariff];
	disableTariffOption(data.tariff);
	
	if (data.tariff > 1) {
		document.getElementById('channel_username-form-setting').style.display = 'flex';
		document.getElementById('chat_username-form-setting').style.display = 'flex';
		document.getElementById('review_channel-form-setting').style.display = 'flex';
	}
	
	document.getElementById('value_channel_username').innerText = data.tg_chanel || 'Не задано';
	document.getElementById('value_chat_username').innerText = data.tg_chat || 'Не задано';
	document.getElementById('value_review_channel').innerText = data.chanel_reviews || 'Не задано';
	document.getElementById('value_bot_mode').innerText = data.bot_mode;
	document.getElementById('value_cashback').innerText = data.cashback;
	document.getElementById('value_points_for_friends').innerText = data.points_for_friends;
	document.getElementById('value_points_for_friends_chat').innerText = data.points_for_friends_chat;
	document.getElementById('value_first_buy_discount').innerText = data.first_buy_discount;
	document.getElementById('value_min_sum_buy').innerText = data.min_sum_buy;
	document.getElementById('value_pickup').innerText = data.pickup;
	document.getElementById('value_map').innerText = data.map || 'Не задано';
	
	document.getElementById('value_required_fullname').innerText = data.required_fullname ? 'Включено' : 'Выключено';
	if (data.required_fullname) {
		const FullnameModeCheckbox = document.getElementById('required_fullname');
		const toggleButtonFullname = document.getElementById('required_fullname_button');
		FullnameModeCheckbox.checked = true;
		FullnameModeCheckbox.value = 'true';
		toggleButtonFullname.textContent = 'Выключить';
		toggleButtonFullname.classList.add('active');
	}
	
	document.getElementById('value_required_phone').innerText = data.required_phone ? 'Включено' : 'Выключено';
	if (data.required_phone) {
		const PhoneModeCheckbox = document.getElementById('required_phone');
		const toggleButtonPhone = document.getElementById('required_phone_button');
		PhoneModeCheckbox.checked = true;
		PhoneModeCheckbox.value = 'true';
		toggleButtonPhone.textContent = 'Выключить';
		toggleButtonPhone.classList.add('active');
	}
	
	document.getElementById('value_required_username').innerText = data.required_username ? 'Включено' : 'Выключено';
	if (data.required_username) {
		const UsernameModeCheckbox = document.getElementById('required_username');
		const toggleButtonUsername = document.getElementById('required_username_button');
		UsernameModeCheckbox.checked = true;
		UsernameModeCheckbox.value = 'true';
		toggleButtonUsername.textContent = 'Выключить';
		toggleButtonUsername.classList.add('active');
	}
	
	document.getElementById('value_required_prepare').innerText = data.required_prepare ? 'Включено' : 'Выключено';
	if (data.required_prepare) {
		const PrepareModeCheckbox = document.getElementById('required_prepare');
		const toggleButtonPrepare = document.getElementById('required_prepare_button');
		PrepareModeCheckbox.checked = true;
		PrepareModeCheckbox.value = 'true';
		toggleButtonPrepare.textContent = 'Выключить';
		toggleButtonPrepare.classList.add('active');
	}
	
	const wheelModeCheckbox = document.getElementById('wheel_mode');
	const wheelModeFreeCheckbox = document.getElementById('wheel_mode_free');
	const toggleButtonWheel = document.getElementById('wheel_mode_button');
	const toggleButtonWheelFree = document.getElementById('wheel_mode_free_button');
	
	if (data.wheel_mode) {
		document.getElementById('value_wheel_mode').innerText = 'Включено';
		wheelModeCheckbox.checked = true;
		wheelModeCheckbox.value = 'true';
		toggleButtonWheel.textContent = 'Выключить';
		toggleButtonWheel.classList.add('active');
		document.getElementById('wheel_mode_free_container-setting').style.display = 'flex';
	
		if (data.wheel_mode_free) {
			document.getElementById('value_wheel_mode_free').innerText = 'Включено';
			wheelModeFreeCheckbox.checked = true;
			wheelModeFreeCheckbox.value = 'true';
			toggleButtonWheelFree.textContent = 'Выключить';
			toggleButtonWheelFree.classList.add('active');
		} 
	}
	
	DAYS.forEach((day, index) => {
		const start_time = data.schedules[index].start_time
		const end_time = data.schedules[index].end_time
		
		if (start_time && end_time) {
			if (start_time === '00:00' && end_time === '00:00') {
				document.getElementById(`${day}_open`).checked = true;
				updateHoursInput(day, true);
				
			} else {
				document.getElementById(`${day}_hours_input`).value = `${start_time} - ${end_time}`;
			}
			
			document.getElementById(`value_${day}_hours`).innerText = `${start_time} - ${end_time}`;
			
		} else {
			document.getElementById(`${day}_closed`).checked = true;
			updateHoursInput(day, false);
			
			document.getElementById(`value_${day}_hours`).innerText = 'Закрыто';
		}
	});
	
	document.getElementById('value_time_zone').innerText = data.time_zone;
	document.getElementById('value_color').style.color = data.color;
	document.getElementById('value_currency').innerHTML = data.currency;
	InitCurrency();
}

function ViewSetting(event, formId, inputId=null) {
	const clickedElement = event.target;
    const parentDiv = clickedElement.closest('.form-setting');
	
	if (inputId) {
		let value = parentDiv.getElementsByClassName('setting_value')[0].innerText;
		
		if (value == 'Не задано') {
			value = '';
			
		} else if (inputId == 'bot_tariff') {
			const entry = Object.entries(TARIFFS).find(([key, val]) => val === value);
			value = entry ? entry[0] : null;
		}
		
		document.getElementById(inputId).value = value;
	}
    
    parentDiv.style.display = 'none';
	document.getElementById(formId).style.display = 'block';
	
	if (formId == 'picker') {
		const color = document.getElementById('value_color').style.color;
		InitPicker(color);
		
	} else if (formId == 'currency_selection') {
		const Icons = document.querySelectorAll('.fa-solid');
		let value_currency = document.getElementById('value_currency');
		
		Icons.forEach(icon => {
			if (icon == value_currency.innerHTML) {
				document.getElementById('currency_selected').innerHTML = icon;
				return;
			} 
		});
		
		document.getElementById('emoji_input').value = value_currency.getElementsByTagName('i')[0].innerText;
	
	} else {
		
	}
}

async function UpdateSetting(event, inputId, formId, setting) {	
	const error = document.getElementById(`${inputId}_error`);
	
	if (error && error.style.display === 'block') {
		return;
	}
	
	const settingDiv = document.getElementById(formId);
	const clickedElement = event.target;
	let parentDiv;
	const data = {'setting': setting, 'value': null}
	
	if (inputId == 'colorDisplay') {
		document.getElementById('value_color').style.color = selectedColor;
		parentDiv = clickedElement.closest('.picker');
		data.value = selectedColor;
		
	} else if (inputId == 'currency_selected') {
		const error_currency = document.getElementById('currency_selection_error');
		const value_currency = document.getElementById('currency_selected');
		const value_currency_i = value_currency.getElementsByTagName('i')[0];
		const value_emoji = document.getElementById('emoji_input').value;
		
		error_currency.style.display = 'none';
		
		if (value_emoji) {
			document.getElementById('value_currency').innerHTML = `<i>${value_emoji}</i>`;
			data.value = value_emoji;
			
		} else if (value_currency_i) {
			document.getElementById('value_currency').innerHTML = value_currency_i.outerHTML;
		    data.value = value_currency.getAttribute('data-value');
		
		} else {
			error_currency.style.display = 'block';
			return;
		}
		
		parentDiv = clickedElement.closest('#currency_selection');
		
	} else {
		let value = document.getElementById(inputId).value;
		
		if (!value && !['channel_username_input', 'chat_username_input', 'review_channel_input', 'map_input'].includes(inputId)) {
			return;
		}
		
		if (value == 'true') {
			data.value = true;
			value = 'Включено';
			
		} else if (value == 'false') {
			data.value = false;
			value = 'Выключено';
		
		} else if (!value) {
			if (inputId === 'map_input') {
				data.value = null;
				
			} else {
				data.value = value;
			}
			
			value = 'Не задано';
			
		} else if (inputId === 'bot_tariff') {
			data.value = value;
			value = TARIFFS[value];
		
		} else if (inputId === 'map_input') {
			data.value = value.replace(/[<>]/g, '');
			
		} else {
			data.value = value;
		}
		
		settingDiv.getElementsByClassName('setting_value')[0].innerText = value;
		parentDiv = clickedElement.closest('.form-group');
	}
	
	try {
		await fetch_update_setting(data);
		
	} catch (error) {
		return
	} 
	
	parentDiv.style.display = 'none';
	settingDiv.style.display = 'flex';
}

async function fetch_update_setting(data) {
	const currentUrl = window.location.href;
	const url = new URL(currentUrl);
	const pathSegments = url.pathname.split('/');
	const botCode = pathSegments[1];

	const response = await fetch(`/bot_settings_request/${botCode}`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json; charset=utf-8'
		},
		body: JSON.stringify(data)
	});
	
	if (response.status === 200) {
		const answer = await response.json();
			
		if (!answer.flag) {
			throw new Error('Ошибка данных');
		}
		
	} else {
		throw new Error('Ошибка данных');
	}
}

function CloseTokenSetting() {
	document.getElementById('token-form').style.display = 'none';
	document.getElementById('token-form-setting').style.display = 'flex';
}