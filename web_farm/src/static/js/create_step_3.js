let alphaValue = 1;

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

function updateColor(color) {
	colorDisplay.style.backgroundColor = color; 
	updateInputRGBA(color);
	picker.style.borderColor = color;
	currency_selection.style.borderColor = color;
	currency_selected.style.color = color;
	currency_options.style.color = color;
}

// Функция для рисования градиента на gradientBar
function drawGradient(selectedColor) {
	gradientBar.style.background = `linear-gradient(to right, black, ${selectedColor}, white)`;
}

// Функция для рисования шкалы оттенков на colorPickerBar
function drawHueScale() {
	const gradient = [];
	for (let i = 0; i <= 360; i++) {
		const color = `hsl(${i}, 100%, 50%)`;
		gradient.push(color);
	}
	colorPickerBar.style.background = `linear-gradient(to right, ${gradient.join(', ')})`;
}

// Функция для рисования полосы прозрачности на alphaBar
function drawAlphaScale() {
	alphaBar.style.background = 'linear-gradient(to right, rgba(255, 255, 255, 0), rgba(255, 255, 255, 1))';
}

// Функция для получения цвета из градиента
function getColorFromGradient(x, gradientElement) {
	const tempCanvas = document.createElement('canvas');
	const tempCtx = tempCanvas.getContext('2d');
	
	// Устанавливаем размеры временного канваса
	tempCanvas.width = gradientElement.offsetWidth;
	tempCanvas.height = gradientElement.offsetHeight;

	// Копируем стиль градиента в временный канвас
	const gradient = tempCtx.createLinearGradient(0, 0, tempCanvas.width, 0);
	const computedStyle = getComputedStyle(gradientElement);
	const gradientColors = computedStyle.backgroundImage.match(/rgba?\([^()]*\)|hsl?\([^()]*\)|#[0-9a-fA-F]{3,6}/g);

	if (gradientColors) {
		gradientColors.forEach((color, index) => {
			gradient.addColorStop(index / (gradientColors.length - 1), color);
		});
	}

	tempCtx.fillStyle = gradient;
	tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);

	// Получаем цвет из временного канваса
	const pixelData = tempCtx.getImageData(x, 0, 1, 1).data;
	return `rgba(${pixelData[0]}, ${pixelData[1]}, ${pixelData[2]}, 1)`;
}

// Функция для обработки клика на gradientBar
function getColor(event) {
	const rect = gradientBar.getBoundingClientRect();
	const x = event.clientX - rect.left;
	selectedColor = getColorFromGradient(x, gradientBar);
	updateColorCircle(x); // Обновляем позицию круга цветового пикера

	// Обновляем цвет с учетом альфа-канала
	const rgbValues = selectedColor.match(/\d+/g);

	if (rgbValues) {
		const rgbaColor = `rgba(${rgbValues[0]}, ${rgbValues[1]}, ${rgbValues[2]}, ${alphaValue})`;
		updateColor(rgbaColor);
	}
}

// Функция для обработки клика на colorPickerBar
function selectColor(event) {
	const rect = colorPickerBar.getBoundingClientRect();
	const x = event.clientX - rect.left;
	selectedColor = getColorFromGradient(x, colorPickerBar);
	drawGradient(selectedColor); // Рисуем градиент с выбранным цветом
	updateColorPickerCircle(x); // Обновляем позицию круга цветового пикера
	
	const gradientRect = gradientBar.getBoundingClientRect();
	const gradientX = colorCircle.getBoundingClientRect().left - gradientRect.left;
	selectedColor = getColorFromGradient(gradientX, gradientBar);

	// Обновляем цвет с учетом альфа-канала
	const rgbValues = selectedColor.match(/\d+/g);

	if (rgbValues) {
		const rgbaColor = `rgba(${rgbValues[0]}, ${rgbValues[1]}, ${rgbValues[2]}, ${alphaValue})`;
		updateColor(rgbaColor);
	}
}

// Функция для обработки клика на alphaBar
function selectAlpha(event) {
	const rect = alphaBar.getBoundingClientRect();
	const x = event.clientX - rect.left;

	// Получаем значение альфа-канала в зависимости от позиции клика
	alphaValue = Math.max(0, Math.min(1, x / alphaBar.offsetWidth)); // Нормализуем значение от 0 до 1

	// Извлекаем RGB значения из текущего цвета
	const rgbValues = colorDisplay.style.backgroundColor.match(/\d+/g);
	
	if (rgbValues) {
		const rgbaColor = `rgba(${rgbValues[0]}, ${rgbValues[1]}, ${rgbValues[2]}, ${alphaValue})`;
		updateAlphaCircle(x); // Обновляем позицию круга альфа-канала
		selectedColor = rgbaColor;
		updateColor(rgbaColor);
	}
}

// Функция для обновления позиции круга цветового пикера
function updateColorCircle(x) {
	const barRect = gradientBar.getBoundingClientRect(); // Получаем размеры и позицию gradientBar
	const circleX = Math.min(Math.max(x, 0), barRect.width - colorCircle.offsetWidth); // Ограничиваем позицию круга в пределах полосы

	// Устанавливаем позицию круга
	colorCircle.style.left = `${circleX}px`; // Устанавливаем позицию по оси X
	colorCircle.style.top = `${barRect.height / 2}px`;
	
}

// Функция для обновления позиции круга цветового пикера
function updateColorPickerCircle(x) {
	const pickerRect = colorPickerBar.getBoundingClientRect();
	const circleX = Math.min(Math.max(x, 0), pickerRect.width - colorPickerCircle.offsetWidth); // Ограничиваем позицию круга в пределах полосы

	// Устанавливаем позицию круга
	colorPickerCircle.style.left = `${circleX}px`; // Устанавливаем позицию по оси X
	colorPickerCircle.style.top = `${pickerRect.height / 2}px`;
}

// Функция для обновления позиции круга альфа-канала
function updateAlphaCircle(x) {
	const alphaRect = alphaBar.getBoundingClientRect();
	const circleX = Math.min(Math.max(x, 0), alphaRect.width - alphaCircle.offsetWidth); // Ограничиваем позицию круга в пределах полосы

	// Устанавливаем позицию круга
	alphaCircle.style.left = `${circleX}px`; // Устанавливаем позицию по оси X
	alphaCircle.style.top = `${alphaRect.height / 2}px`;
}

// Функция для сравнения цветов с учетом погрешности
function colorsAreSimilar(color1, color2, tolerance = 5) {
    const rgba1 = color1.match(/\d+/g).map(Number);
    const rgba2 = color2.match(/\d+/g).map(Number);

    return (
        Math.abs(rgba1[0] - rgba2[0]) <= tolerance &&
        Math.abs(rgba1[1] - rgba2[1]) <= tolerance &&
        Math.abs(rgba1[2] - rgba2[2]) <= tolerance 
    );
}

// Функция для получения позиции colorPickerCircle по заданному цвету
function ColorPickerPositionByColor(targetColor) {
	const colorPickerBarRect = colorPickerBar.getBoundingClientRect(); // Получаем размеры и позицию colorPickerBar
	const colorPickerWidth = colorPickerBarRect.width;

	// Создаем временный канвас для получения цвета из градиента
	const tempCanvas = document.createElement('canvas');
	const tempCtx = tempCanvas.getContext('2d');
	tempCanvas.width = colorPickerWidth;
	tempCanvas.height = 1; // Высота 1 пиксель

	// Создаем градиент на временном канвасе
	const gradient = tempCtx.createLinearGradient(0, 0, colorPickerWidth, 0);
	for (let i = 0; i <= 360; i++) {
		const color = `hsl(${i}, 100%, 50%)`; // Генерируем цвет в HSL
		gradient.addColorStop(i / 360, color); // Добавляем цвет в градиент
	}
	tempCtx.fillStyle = gradient;
	tempCtx.fillRect(0, 0, colorPickerWidth, 1);
    
	const pixelData = tempCtx.getImageData(0, 0, colorPickerWidth, 1).data;
	
	// Ищем позицию, соответствующую заданному цвету
	for (let x = 0; x < colorPickerWidth; x++) {
		const r = pixelData[x * 4]; // Красный
        const g = pixelData[x * 4 + 1]; // Зеленый
        const b = pixelData[x * 4 + 2]; // Синий
        const rgbaColor = `rgba(${r}, ${g}, ${b}, 1)`; // Приводим к RGBA

        if (colorsAreSimilar(rgbaColor, targetColor)) {
            // Если цвет совпадает
            updateColorPickerCircle(x);
            return; // Выход из функции после нахождения первого совпадения
        }
    }
}

// Функция для получения положения colorCircle по заданному цвету
function PositionByColor(targetColor) {
	const gradientBarRect = gradientBar.getBoundingClientRect(); // Получаем размеры и позицию gradientBar
	const gradientWidth = gradientBarRect.width;

	// Создаем временный канвас для получения цвета из градиента
	const tempCanvas = document.createElement('canvas');
	const tempCtx = tempCanvas.getContext('2d');
	tempCanvas.width = gradientWidth;
	tempCanvas.height = 1; // Высота 1 пиксель

	// Создаем градиент на временном канвасе
	const gradient = tempCtx.createLinearGradient(0, 0, gradientWidth, 0);
	gradient.addColorStop(0, 'black'); // Начальный цвет
	gradient.addColorStop(0.5, targetColor); // Центральный цвет
	gradient.addColorStop(1, 'white'); // Конечный цвет
	tempCtx.fillStyle = gradient;
	tempCtx.fillRect(0, 0, gradientWidth, 1);
	
	const pixelData = tempCtx.getImageData(0, 0, gradientWidth, 1).data;
	
	// Ищем позицию, соответствующую заданному цвету
	for (let x = 0; x < gradientWidth; x++) {
		const r = pixelData[x * 4]; // Красный
        const g = pixelData[x * 4 + 1]; // Зеленый
        const b = pixelData[x * 4 + 2]; // Синий
        const rgbaColor = `rgba(${r}, ${g}, ${b}, 1)`; // Приводим к RGBA

		if (colorsAreSimilar(rgbaColor, targetColor)) {
			// Если цвет совпадает
			updateColorCircle(x);
		}
	}
}

// Функция для получения позиции alphaCircle по заданному значению альфа
function AlphaCirclePositionByAlpha() {
	const alphaBarRect = alphaBar.getBoundingClientRect(); // Получаем размеры и позицию alphaBar
	const alphaWidth = alphaBarRect.width;

	// Ограничиваем значение альфа в пределах от 0 до 1
	const clampedAlpha = Math.max(0, Math.min(alphaValue, 1));

	// Вычисляем позицию по оси X для alphaCircle
	const position = clampedAlpha * alphaWidth; // Позиция в пикселях

	updateAlphaCircle(position);
}

function updateInputRGBA(rgbaColor) {
	const match = rgbaColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
	
	document.getElementById('colorInputRed').value = match[1];
	document.getElementById('colorInputGreen').value = match[2];
	document.getElementById('colorInputBlue').value = match[3];
	document.getElementById('colorInputAlpha').value = parseFloat(match[4] || 1).toFixed(2);
}

// Функция для применения цвета из input
function applyColor(event) {
	if (validateIntInput(event.target.id)) {
		return;
	}

	const red = document.getElementById('colorInputRed').value;
	const green = document.getElementById('colorInputGreen').value;
	const blue = document.getElementById('colorInputBlue').value;
	alphaValue = document.getElementById('colorInputAlpha').value;
	
	const rgbaColor = `rgb(${red}, ${green}, ${blue}, ${alphaValue})`;
	
	updateColor(rgbaColor);
	
	drawGradient(rgbaColor);

	PositionByColor(rgbaColor);
	ColorPickerPositionByColor(rgbaColor);
	AlphaCirclePositionByAlpha();
}


function rgbToRgba(rgbColor) {
    const match = rgbColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);

    if (match) {
        const r = match[1];
        const g = match[2];
        const b = match[3];
        const a = parseFloat(match[4] || 1).toFixed(2);
		
        return `rgb(${r}, ${g}, ${b}, ${a})`;
	}
}
		
// Инициализация
function InitPicker(Color) {
	const picker = document.getElementById('picker');
	const gradientBar = document.getElementById('gradientBar');
	const colorPickerBar = document.getElementById('colorPickerBar');
	const alphaBar = document.getElementById('alphaBar');
	const colorDisplay = document.getElementById('colorDisplay');
	const colorCircle = document.getElementById('colorCircle');
	const colorPickerCircle = document.getElementById('colorPickerCircle');
	const alphaCircle = document.getElementById('alphaCircle');
    
	const currency_selection = document.getElementById('currency_selection');
	const currency_selected = document.getElementById('currency_selected');
	const currency_options = document.getElementById('currency_options');
	
	let selectedColor = rgbToRgba(Color); // Начальный цвет
	
	/*let isDragging = false; // Флаг для отслеживания перетаскивания
	
	// Функция для начала перетаскивания
	function startDrag(event) {
		isDragging = true;
		event.preventDefault(); // Предотвращаем стандартное поведение
	}

	// Функция для перетаскивания
	function drag(event) {
		console.log('dfgdgfd');
		if (!isDragging) return;

		// Получаем координаты касания или мыши
		const clientX = event.touches ? event.touches[0].clientX : event.clientX;
		const barRect = gradientBar.getBoundingClientRect();

		// Вычисляем новую позицию кружка
		let newX = clientX - barRect.left - (colorCircle.offsetWidth / 2);
		newX = Math.max(0, Math.min(newX, barRect.width - colorCircle.offsetWidth)); // Ограничиваем позицию
        console.log(newW);
		// Устанавливаем новую позицию кружка
		colorCircle.style.left = `${newX}px`;
	}

	// Функция для завершения перетаскивания
	function endDrag() {
		isDragging = false;
	}

	// Добавляем обработчики событий для касания и мыши
	colorCircle.addEventListener('touchstart', startDrag);
	colorCircle.addEventListener('touchmove', drag);
	colorCircle.addEventListener('touchend', endDrag);

	colorCircle.addEventListener('mousedown', startDrag);
	document.addEventListener('mousemove', drag);
	document.addEventListener('mouseup', endDrag); */

	drawHueScale(); // Рисуем шкалу оттенков на colorPickerBar
	drawGradient(selectedColor); // Инициализируем градиент на gradientBar
	drawAlphaScale(); // Рисуем полосу прозрачности на alphaBar

	updateColor(selectedColor);
	
	PositionByColor(selectedColor);
	ColorPickerPositionByColor(selectedColor);
	AlphaCirclePositionByAlpha();

    currency_options.style.color = selectColor;
	
	// Обработчики событий для кликов на gradientBar, colorPickerBar и alphaBar
	gradientBar.addEventListener('click', getColor);
	colorPickerBar.addEventListener('click', selectColor);
	alphaBar.addEventListener('click', selectAlpha);
}

function InitCurrency() {
    const selected = document.getElementById('currency_selected');
    const options = document.getElementById('currency_options');
	
    selected.addEventListener('click', function() {
        options.style.display = options.style.display === 'block' ? 'none' : 'block';
    });

    const optionElements = document.querySelectorAll('.currency_option');
    optionElements.forEach(option => {
        option.addEventListener('click', function() {
			const meessageError = document.getElementById('currency_selection_error');
			meessageError.style.display = 'none';
	
			const value = this.getAttribute('data-value');
            const icon = this.querySelector('i').className;
            selected.innerHTML = `<span class="text_currency">Выбрано: </span><i class="${icon}"></i>`;
			selected.setAttribute('data-value', value);
            options.style.display = 'none';
        });
    });

    // Закрытие выпадающего списка при клике вне его
    document.addEventListener('click', function(event) {
        if (!selected.contains(event.target) && !options.contains(event.target)) {
            options.style.display = 'none';
        }
    });
}

// Регулярное выражение для проверки эмодзи
const emojiRegex = /^(?:[\u203C-\u3299]|[\uD83C-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u26FF]|[\u2700-\u27BF]|[\u2B50]|[\u1F600-\u1F64F]|[\u1F300-\u1F5FF]|[\u1F680-\u1F6FF]|[\u1F700-\u1F77F]|[\u1F780-\u1F7FF]|[\u1F800-\u1F8FF]|[\u1F900-\u1F9FF]|[\u1FA00-\u1FAFF]|[\u1F1E6-\u1F1FF])$/g;

function ValidEmoji(event) {
	const inputValue = event.target.value;
	
    // Проверяем, содержит ли ввод только эмодзи
    const emojis = inputValue.match(emojiRegex);
   
    if (inputValue.length > 0 && (!emojis || emojis.join('') !== inputValue)) {
        event.target.value = ''; 
		
    } else {
		const meessageError = document.getElementById('currency_selection_error');
		meessageError.style.display = 'none';
	}
}


function handleSubmitStep3() {
	const btn = document.getElementById('create_bot_finally');
	const buttonText = document.getElementById('button_text_finally');
	const loadingSpinner = document.getElementById('loading_spinner_finally');
	const errorNextStep = document.getElementById('create_bot_finally_error');
	const currencyError = document.getElementById('currency_selection_error');
	
	currencyError.style.display = 'none';
	
	btn.disabled = true;
	loadingSpinner.style.display = 'inline-block';
	buttonText.style.display = 'none';
	errorNextStep.style.display = 'none';
	
	try {
		const color = document.getElementById('colorDisplay').style.backgroundColor;
		const selected = document.getElementById('currency_selected');
		let currency = selected.getAttribute('data-value');
		const emoji = document.getElementById('emoji_input').value;
		
		if (!color) {
			return;
		}
			
		if (emoji != '') {
			currency = emoji;
			
		} else if (!currency) {
			currencyError.style.display = 'block';
			return;
		}
		
		const data = {
			color: color,
			currency: currency
		}
		
	    fetch_request_server('step3_request', data, errorNextStep);
		
	} catch (error) {
		errorNextStep.style.display = 'block';

	} finally {
		btn.disabled = false;
		loadingSpinner.style.display = 'none'; 
		buttonText.style.display = 'inline';
	}
}