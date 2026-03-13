document.addEventListener('DOMContentLoaded', () => {
	document.getElementById('loading').style.display = 'none';
	document.getElementById('content').style.display = 'block'; 
	
	const loadScripts = (url) => {
		use_header_data();
	
		if (url.includes('/home')) {
			tg.BackButton.hide()
			
		} else {
			tg.BackButton.show()
		}
		
		if (url.includes('/create_steps')) {
			CreateLogicBackButton('/home');
	    
		} else if (url.includes('/bot_settings_form')) {
			CreateLogicBackButton('/bot_settings');
			FetchBotSettings();
			
		} else if (url.includes('/bot_settings')) {
			CreateLogicBackButton('/home');
		
		} else if (url.includes('/analysis') && url != '/analysis') {
			CreateLogicBackButton('/analysis');
			
		} else if (url.includes('/analysis')) {
			CreateLogicBackButton('/home');
			
		} else if (url.includes('/tariff')) {
			CreateLogicBackButton('/home');
			
		} else if (url.includes('/create_step1')) {
			CreateLogicBackButton('/create_steps');
			
			const currentUrl = new URL(window.location.href);
			const tariff = currentUrl.searchParams.get('tariff');
			
			FetchBotSettingsNotCreated(1, tariff);
			
		} else if (url.includes('/create_step2')) {
			CreateLogicBackButton('/create_steps');
			FetchBotSettingsNotCreated(2);
			
		} else if (url.includes('/create_step3')) {
			CreateLogicBackButton('/create_steps');
			InitPicker('rgb(0, 123, 255, 1)');
			InitCurrency();
		}
	}
	
	const loadPage = (url) => {
		loadScripts(url);
	};
	
	loadPage(window.location.pathname);

    window.addEventListener('popstate', () => {
        loadPage(window.location.pathname);
    });
  
});