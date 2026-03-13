let SelectedRadio = {'monday': null, 'tuesday': null, 'wednesday': null, 'thursday': null, 'friday': null, 'saturday': null, 'sunday': null};

function toggleButtonWheel(event, not_event=false, toggleoptions=true) {
	let toggleButton;
	
	if (!not_event) {
		event.preventDefault();
		toggleButton = event.target;
		
	} else {
		toggleButton = document.getElementById('wheel_mode_button');
	}
	
    const wheelModeCheckbox = document.getElementById('wheel_mode');
	
    wheelModeCheckbox.checked = !wheelModeCheckbox.checked;
	
    if (wheelModeCheckbox.checked) {
        toggleButton.classList.add('active');
        toggleButton.textContent = 'Выключить'; 
		wheelModeCheckbox.value = 'true';

    } else {
        toggleButton.classList.remove('active');
        toggleButton.textContent = 'Включить'; 
		wheelModeCheckbox.value = 'false';
    }
    
	if (toggleoptions) {
		toggleWheelOptions(); 
		
	} else { 
		if (wheelModeCheckbox.checked) {
			document.getElementById('wheel_mode_free_container-setting').style.display = 'flex';
		
		} else {
			document.getElementById('wheel_mode_free_container-setting').style.display = 'none';
			document.getElementById('wheel_mode_free_container').style.display = 'none';
		}
	}
}

function toggleButtonWheelFree(event, not_event=false) {
	let toggleButton;
	
	if (!not_event) {
		event.preventDefault();
		toggleButton = event.target;
		
	} else {
		toggleButton = document.getElementById('wheel_mode_free_button');
	}

	const wheelModeFreeCheckbox = document.getElementById('wheel_mode_free');
	
    wheelModeFreeCheckbox.checked = !wheelModeFreeCheckbox.checked;
    
    if (wheelModeFreeCheckbox.checked) {
        toggleButton.classList.add('active');
        toggleButton.textContent = 'Выключить'; 
		wheelModeFreeCheckbox.value = 'true';

    } else {
        toggleButton.classList.remove('active');
        toggleButton.textContent = 'Включить'; 
		wheelModeFreeCheckbox.value = 'false';
    }
}

function toggleWheelOptions() {
	const wheelModeCheckbox = document.getElementById('wheel_mode');
	const wheelModeFreeCheckbox = document.getElementById('wheel_mode_free');
	const wheelModeFreeContainer = document.getElementById('wheel_mode_free_container');

	if (wheelModeCheckbox.checked) {
		wheelModeFreeContainer.style.display = 'block';
		wheelModeCheckbox.value = 'true';

	} else {
		wheelModeFreeContainer.style.display = 'none';
		wheelModeCheckbox.value = 'false';
		wheelModeFreeCheckbox.value = 'false'
	}
}

function toggleButtonRequired(event, required_name) {
	if (event) {
		event.preventDefault();
	}
	
	toggleButton = document.getElementById(`${required_name}_button`);

    const requiredCheckbox = document.getElementById(required_name);
	
    requiredCheckbox.checked = !requiredCheckbox.checked;
	
    if (requiredCheckbox.checked) {
        toggleButton.classList.add('active');
        toggleButton.textContent = 'Выключить'; 
		requiredCheckbox.value = 'true';

    } else {
        toggleButton.classList.remove('active');
        toggleButton.textContent = 'Включить'; 
		requiredCheckbox.value = 'false';
    }
}

function updateHoursInput(day, isOpen) {
    const hoursInput = document.getElementById(`${day}_hours_input`);
    const currentRadio = document.querySelector(`input[name="${day}"]:checked`);
	const errorMessage = document.getElementById(`${day}_error`);
    const hoursErrorMessage = document.getElementById(`${day}_hours_error`);
	
	errorMessage.style.display = 'none';
	hoursErrorMessage.style.display = 'none';
	
    if (SelectedRadio[day] === isOpen) {
        currentRadio.checked = false;
        SelectedRadio[day] = null;
        hoursInput.value = ""; 
        hoursInput.removeAttribute("disabled");
		hoursInput.style.color = '#fff';
		hoursInput.style.fontWeight = 'normal';
		
    } else {
		SelectedRadio[day] = isOpen;
		
		hoursInput.setAttribute("disabled", true);
		hoursInput.style.color = '#808080';
		hoursInput.style.fontWeight = 'bold';
		
		if (isOpen) {
			hoursInput.value = "00:00 - 00:00"; 
			
		} else {
			hoursInput.value = "Закрыто"; 
		}
    }
}

function validateHoursInput(day) {
    const hoursInput = document.getElementById(`${day}_hours_input`);
	const errorMessage = document.getElementById(`${day}_error`);
    const hoursErrorMessage = document.getElementById(`${day}_hours_error`);
    const timePattern = /^(?:(?:[01]\d|2[0-3]):[0-5]\d - (?:[01]\d|2[0-3]):[0-5]\d|Закрыто)$/;

    if (hoursInput.value) {
        errorMessage.style.display = 'none';
		
        if (!timePattern.test(hoursInput.value)) {
            hoursErrorMessage.style.display = 'block'; 
            hoursInput.value = ''; 
            
        } else {
            hoursErrorMessage.style.display = 'none'; 
        }
    }
}

function validateIntInput(input_id) {
	const isInput = document.getElementById(input_id);
	const errorMessage = document.getElementById(`${input_id}_error`);
	
	const min = isInput.min ? parseFloat(isInput.min) : null;
	const max = isInput.max ? parseFloat(isInput.max) : null;
	const numericValue = parseFloat(isInput.value);
	
	errorMessage.style.display = 'none';
	
	if (isNaN(numericValue) || (min !== null && numericValue < min) || (max !== null && numericValue > max)) {
		isInput.value = '';
		errorMessage.style.display = 'block';
		return isInput;
		
	}
	
	return null;
}

function validateStrInput(input_id) {
	const isInput = document.getElementById(input_id);
	const errorMessage = document.getElementById(`${input_id}_error`);
	
	errorMessage.style.display = 'none';
	
	if (isInput.value === '') {
		errorMessage.style.display = 'block';
		return isInput;
	}
	
	return null;
}

function validateHoursInputForSubmit(day) {
    const radioButtons = document.querySelectorAll(`input[name="${day}"]`);
    const hoursInput = document.getElementById(`${day}_hours_input`);
    const errorMessage = document.getElementById(`${day}_error`);
    const hoursErrorMessage = document.getElementById(`${day}_hours_error`);
	
    let isRadioChecked = Array.from(radioButtons).some(radio => radio.checked);
    let isHoursValid = hoursInput.value.trim() !== '';


    if (!isRadioChecked && !isHoursValid) {
        errorMessage.style.display = 'block';
		hoursErrorMessage.style.display = 'none';
        return hoursInput; 
    }

    return null; 
}

function handleSubmitStep2() {
	const btn = document.getElementById('next_step3');
	const buttonText = document.getElementById('button_text_step3');
	const loadingSpinner = document.getElementById('loading_spinner_step3');
	const errorNextStep = document.getElementById('next_step3_error');
	
	btn.disabled = true;
	loadingSpinner.style.display = 'inline-block';
	buttonText.style.display = 'none';
	errorNextStep.style.display = 'none';
	
	try {
		const form_ = document.getElementById('registrationForm');
		const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
		const inputs = ['bot_mode', 'cashback_input', 'points_for_friends_input', 'points_for_friends_chat_input', 'points_for_friends_chat_input', 'min_sum_buy_input']
		let firstErrorElement = null;
		
		inputs.forEach(input => {
			const input_error = validateIntInput(input);
			
			if (input_error && !firstErrorElement) {
				firstErrorElement = input_error; 
			}
		});
		
		const input_str_error = validateStrInput('pickup_input');
		
		if (input_str_error && !firstErrorElement) {
			firstErrorElement = input_str_error;
		}
		
		DAYS.forEach(day => {
			const input_error = validateHoursInputForSubmit(day);
			
			if (input_error && !firstErrorElement) {
				firstErrorElement = input_error; 
			}
		});
		
		if (firstErrorElement) {
			firstErrorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
		}

		if (!firstErrorElement) {
			const mondayHours = document.getElementById('monday_hours_input').value;
            const tuesdayHours = document.getElementById('tuesday_hours_input').value;
            const wednesdayHours = document.getElementById('wednesday_hours_input').value;
			const thursdayHours = document.getElementById('thursday_hours_input').value;
			const fridayHours = document.getElementById('friday_hours_input').value;
			const saturdayHours = document.getElementById('saturday_hours_input').value;
			const sundayHours = document.getElementById('sunday_hours_input').value;
	
			const formData = new FormData(form_); // Получаем данные формы
            
			formData.append('monday', mondayHours);
			formData.append('tuesday', tuesdayHours);
			formData.append('wednesday', wednesdayHours);
			formData.append('thursday', thursdayHours);
			formData.append('friday', fridayHours);
			formData.append('saturday', saturdayHours);
			formData.append('sunday', sundayHours);
			
			const data = {};
			
			formData.forEach((value, key) => {
				data[key] = value;
			});
		    
			if (!data.hasOwnProperty('required_fullname')) {
				data.required_fullname = false;
				
			} else {
				data.required_fullname = (data.required_fullname === "true");
			}
			
			if (!data.hasOwnProperty('required_phone')) {
				data.required_phone = false;
				
			} else {
				data.required_phone = (data.required_phone === "true");
			}
			
			if (!data.hasOwnProperty('required_username')) {
				data.required_username = false;
				
			} else {
				data.required_username = (data.required_username === "true");
			}
			
			if (!data.hasOwnProperty('required_prepare')) {
				data.required_prepare = false;
				
			} else {
				data.required_prepare = (data.required_prepare === "true");
			}
			
			if (!data.hasOwnProperty('wheel_mode')) {
				data.wheel_mode = false;
				
			} else {
				data.wheel_mode = (data.wheel_mode === "true");
			}
            
			if (!data.hasOwnProperty('wheel_mode_free')) {
				data.wheel_mode_free = false;
				
			} else {
				data.wheel_mode_free = (data.wheel_mode_free === "true");
			}
			
			fetch_request_server('step2_request', data, errorNextStep, '/create_step3');
		}
		
	} catch (error) {
		errorNextStep.style.display = 'block';

	} finally {
		btn.disabled = false;
		loadingSpinner.style.display = 'none'; // Скрываем индикатор загрузки
		buttonText.style.display = 'inline';
	}
}

function GetValesStep2(data) {
	document.getElementById('bot_mode').value = data.bot_mode || '';
	document.getElementById('cashback_input').value = data.cashback || '';
	document.getElementById('points_for_friends_input').value = data.points_for_friends || '15';
	document.getElementById('points_for_friends_chat_input').value = data.points_for_friends_chat || '5';
	document.getElementById('first_buy_discount_input').value = data.first_buy_discount || '10';
	document.getElementById('min_sum_buy_input').value = data.min_sum_buy || '0';
	document.getElementById('pickup_input').value = data.pickup || '';
    
	document.getElementById('required_fullname').checked = data.required_fullname;
	document.getElementById('required_phone').checked = data.required_phone;
	document.getElementById('required_username').checked = data.required_username; 
	document.getElementById('required_prepare').checked = data.required_prepare;
	
	if (!data.required_fullname) {
		toggleButtonRequired(undefined, 'required_fullname');
	}
	
	if (!data.required_phone) {
		toggleButtonRequired(undefined, 'required_phone');
	}
	
	if (!data.required_username) {
		toggleButtonRequired(undefined, 'required_username');
	}
	
	if (!data.required_prepare) {
		toggleButtonRequired(undefined, 'required_prepare');
	}
	
	if (data.wheel_mode) {
		toggleButtonWheel(undefined, true);
		toggleWheelOptions();
		
		if (data.wheel_mode_free) {
			toggleButtonWheelFree(undefined, true);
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
			
		} else {
			document.getElementById(`${day}_closed`).checked = true;
			updateHoursInput(day, false);
		}
	});
			
	document.getElementById('time_zone').value = data.time_zone || '3';
}