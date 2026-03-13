let tg = window.Telegram.WebApp;
tg.expand();

const data_user = tg.initDataUnsafe.user;
const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

function CreateLogicBackButton(moving) {
	tg.onEvent('backButtonClicked', () => {
		window.location.href = moving;
	});
}

function use_header_data() {
	let greetings_user = document.getElementById('greetings_user');
	
	if (greetings_user) {
		greetings_user.innerText += `, ${data_user.first_name}`;
	}
	
	document.getElementById('avatar_user').src = data_user.photo_url;
}

function fetch_request_server(href, data, errorNextStep, next_href=null) {
	fetch(`https://${window.location.host}/${href}`, { 
		method: 'POST', 
		headers: {
			'Content-Type': 'application/json', 
		},
		body: JSON.stringify(data), 
	})
	.then(response => {
		if (!response.ok) {
			errorNextStep.style.display = 'block';
			return;
		}
		return response.json(); 
	})
	.then(data => {
		if (data.flag) {
			if (next_href) {
				window.location.href = next_href;
				
			} else {
				document.getElementById('viewBotButton').href = `https://t.me/${data.bot_name}`;

				document.getElementById('picker').style.display = 'none';
				document.getElementById('currency_selection').style.display = 'none';
				document.getElementById('create_bot_finally').style.display = 'none';
				document.getElementById('successRegisterMessage').style.display = 'block';
			}
			
		} else {
			errorNextStep.style.display = 'block';
		}
	})
	.catch((error) => {
		errorNextStep.style.display = 'block';
	});
}

function preventFocus(event) {
	if (event.target.tagName != 'A') {
		event.preventDefault(); 
	}
}

function FetchBotSettingsNotCreated(step, param=null) {
	fetch(`/api/bot_settings`)
        .then(response => response.json())
        .then(data => {
			if (step === 1) {
				GetValesStep1(data, param);
				
			} else if (step === 2) {
				GetValesStep2(data);
			}
        });
}

function FetchBotSettings() {
	const currentUrl = window.location.href;
	const url = new URL(currentUrl);
	const pathSegments = url.pathname.split('/');
	const botCode = pathSegments[1];
  
	fetch(`/api/bot_settings?code=${botCode}`)
        .then(response => response.json())
        .then(data => {
			GetValesBotSettings(data);
        });
}