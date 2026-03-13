document.querySelectorAll('.tariff_card').forEach(card => {
    card.addEventListener('click', function() {
        document.querySelectorAll('.tariff_card').forEach(c => c.classList.remove('selected'));
		const containerStep = document.getElementsByClassName('container_form')[0];
        const errorMessage = document.getElementById('tariff_selection_error');
		const channels_settings = document.getElementById('channels_settings');
		
		containerStep.style.display = 'block';
		errorMessage.style.display = 'none';
		
        this.classList.add('selected');


        if (this.id === 'tariff0' || this.id === 'tariff1') {
            channels_settings.style.display = 'none';
			
        } else {
            channels_settings.style.display = 'block';
        }
    });
});

async function token_request(code=false) {
	const tokenInput = document.getElementById('token');
	const token = tokenInput.value;
	const btn = document.getElementById('get_token');
	const buttonText = document.getElementById('button_text');
	const loadingSpinner = document.getElementById('loading_spinner');
	const errorMessageDiv = document.getElementById('error_message');
    const successMessageDiv = document.getElementById('success_message');
	
	if (!tokenInput.checkValidity()) {
		errorMessageDiv.textContent = 'Токен не может быть пустым';
		errorMessageDiv.style.display = 'block';
		return; 
	}
		
	btn.disabled = true;
	loadingSpinner.style.display = 'inline-block';
	buttonText.style.display = 'none';
	errorMessageDiv.style.display = 'none';
	
	try {
		await valid_token(token, code);
		successMessageDiv.style.display = 'block';
		tokenInput.style.display = 'none';
		btn.style.display = 'none';
		
	} catch (error) {
		errorMessageDiv.textContent = 'Произошла ошибка: ' + error.message;
		errorMessageDiv.style.display = 'block';

	} finally {
		btn.disabled = false;
		loadingSpinner.style.display = 'none'; 
		buttonText.style.display = 'inline';
		tokenInput.value = ''; 
	}
}

async function valid_token(token, code) {
	const response_valid = await fetch(`https://api.telegram.org/bot${token}/getMe`);
	
	if (!response_valid.ok) {
		throw new Error('Не валидный токен');
		
	} else {
		let data = await response_valid.json();
		data['token'] = token;
		
		await fetch_token(data, code)
	}
}

async function fetch_token(data, code) {
	let AttrbotCode = '';
	
	if (code) {
		const currentUrl = window.location.href;
		const url = new URL(currentUrl);
		const pathSegments = url.pathname.split('/');
		AttrbotCode = `?code=${pathSegments[1]}`;
	}

	const response = await fetch(`https://${window.location.host}/token_request${AttrbotCode}`, {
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

function handleSubmitStep1() {
	const btn = document.getElementById('next_step2');
	const buttonText = document.getElementById('button_text_step2');
	const loadingSpinner = document.getElementById('loading_spinner_step2');
	const errorNextStep = document.getElementById('next_step2_error');
	
	btn.disabled = true;
	loadingSpinner.style.display = 'inline-block'; // Показываем индикатор загрузки
	buttonText.style.display = 'none';
	errorNextStep.style.display = 'none';
	
	try {
		const selectedCard = document.querySelector('.tariff_card.selected');
    
		if (!selectedCard) {
			const errorMessageTarif = document.getElementById('tariff_selection_error');
			errorMessageTarif.display.style = 'block';
			errorMessageTarif.scrollIntoView({ behavior: 'smooth', block: 'center' });
			return;
		}
		
		const successMessageToken = document.getElementById('success_message');
		
		if (successMessageToken.style.display === 'none') {
			const errorMessageToken = document.getElementById('error_message');
			errorMessageToken.textContent = 'Сохраните токен';
			errorMessageToken.style.display = 'block';
			errorMessageToken.scrollIntoView({ behavior: 'smooth', block: 'center' });
			return;
		}
		
		const name = document.getElementById('bot_name_input').value;

		if (name == '') {
			const errorMessageName = document.getElementById('bot_name_input_error');
			errorMessageName.style.display = 'block';
			errorMessageName.scrollIntoView({ behavior: 'smooth', block: 'center' });
			return;
		}
		
		const tariff = selectedCard.getAttribute('data-tariff');
		const channel_username = document.getElementById('channel_username_input').value;
		const chat_username = document.getElementById('chat_username_input').value;
		const review_channel = document.getElementById('review_channel_input').value;
		
		const data = {
			tariff: Number(tariff),
			name: name,
			channel_username: channel_username,
			chat_username: chat_username,
			review_channel: review_channel
		};
	    
		fetch_request_server('step1_request', data, errorNextStep, '/create_step2');
		
	} catch (error) {
		errorNextStep.style.display = 'block';

	} finally {
		btn.disabled = false;
		loadingSpinner.style.display = 'none'; // Скрываем индикатор загрузки
		buttonText.style.display = 'inline';
	}
}

function validateChannelInput(event) {
	const isInput = event.target
	const errorMessage = document.getElementById(`${isInput.id}_error`);
	
	errorMessage.style.display = 'none';
	
	if (!isInput.value.startsWith('@') && isInput.value.length > 0) {
		isInput.value = '';
		errorMessage.style.display = 'block';
	}
}

function validateBotNameInput(event) {
	const isInput = event.target
	const errorMessage = document.getElementById(`${isInput.id}_error`);
	const regex = /^[A-Za-zА-Яа-яЁё\s]+$/;
	
	errorMessage.style.display = 'none';
	
	if (!regex.test(isInput.value)) {
		isInput.value = '';
		errorMessage.style.display = 'block';
	}
}

function GetValesStep1(data, param) {
	if (Object.keys(data).length > 0 && data.tariff != null) {
		if (!param) {
			document.getElementById(`tariff${data.tariff}`).click();
		}
		
		document.getElementById('success_message').style.display = 'block';
		document.getElementById('button_text').innerText = 'Перезаписать токен';
		document.getElementById('bot_name_input').value = data.name || '';
		document.getElementById('channel_username_input').value = data.tg_chanel || '';
		document.getElementById('chat_username_input').value = data.tg_chat || '';
		document.getElementById('review_channel_input').value = data.chanel_reviews || '';
	}
	
	if (param) {
		document.getElementById(`tariff${param}`).click();
	}
}