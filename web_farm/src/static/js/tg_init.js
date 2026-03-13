async function check_valid() {
	if (document.title == 'LOGIN TELEGRAM') {
		let tg = window.Telegram.WebApp;
		tg.expand();

		let initDataURLSP = new URLSearchParams(tg.initData);
		let hash = initDataURLSP.get('hash');

		initDataURLSP.delete('hash');
		initDataURLSP.sort();
		let checkDataString = initDataURLSP.toString().replaceAll('&', '\n');

		let data_send = {
			'hash': hash,
			'checkDataString': checkDataString,
		};
        
		let url = window.location.pathname;
		let new_url = url.split('/');
	    new_url.pop();
		
		const response = await fetch(`${new_url.join('/')}/userIsValid`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json; charset=utf-8'
			},
			body: JSON.stringify(data_send)
		});


		if (response.ok) {
			window.location.href = url;
			
		} else {
			document.body.innerHTML = '<h1 class="block_browser_text">Зайдите через телеграм</h1>';
		}
	}
}

check_valid()


