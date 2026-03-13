class WheelOfFortune {
	constructor(element, labels, currency) {
		this.animationSpins = 5
		this.animationTime = 5000
		this.element = element
		this.labels = labels
		this.container = document.getElementsByClassName('wheel-of-fortune__container')[0];
		this.degreeses = 360 / labels.length // считаем угол 
		this.current = 0
		this.isLock = false
		
		this.labels.forEach(this.createSegment) 
		this.labels.forEach((label, index) => {
			this.createLabel(label, index, currency);
		});
	}
	
	createSegment = (label, index) => {
		const segment = create('div', 'wheel-of-fortune__segment') // создаем сегмент
		const skew = this.degreeses - 90
		segment.style.transform = `rotate(${this.degreeses * index + skew - this.degreeses / 2}deg) skewX(${skew}deg)` // делаем форму треугольника 

		this.container.appendChild(segment) // добавляем сегмент
	}
	
	createLabel = (label, index, currency) => {
		const labelNode = create('div', 'wheel-of-fortune__label');
		const labelText = create('div', 'wheel-of-fortune__label-text');
        const labelCrystal = currency;
		
		labelText.appendChild(document.createTextNode(label + ' '));
		labelText.innerHTML += (labelCrystal);
		labelNode.appendChild(labelText);
		labelNode.style.transform = `rotate(${this.degreeses * index}deg)`;

		this.container.appendChild(labelNode);
	}
	
	spin = (url, items, FreeTimeFunc) => {
		if (this.isLock) return
		
		let subtract_points = UpdateButtonSpin(FreeTimeFunc);
		
		if (subtract_points == -1) {
			return
		}
		
		this.isLock = true
		
		get_response(url, items, subtract_points).then((data) => {
			if (!data) {
				ShadowButton(document.getElementById("button_wheel"), false);
				this.isLock = false
				return
			}
			
			let index = data.id - 1; 
			let points = data.points;
       
			const segmentDegreeses = this.degreeses * index - 90 - this.degreeses / 2
			const randomDegreeses = (this.degreeses - 4) * Math.random() + 2
			const animationRotate = 360 * this.animationSpins
			const rotate = -segmentDegreeses - randomDegreeses - animationRotate
			
		   
			startAnimation(points, this.animationTime, (progress) => {
				this.container.style.transform = `rotate(${this.current + (rotate - this.current) * easeInOut(progress)}deg)`
			}, () => {
				this.current = rotate % 360
				this.isLock = false
			})
		});
	}
}


function startAnimation(points, duration, callback, finish) {
	let startAnimationTime = null

	requestAnimationFrame(function measure(time) {
		if (!startAnimationTime) {
			startAnimationTime = time
		}

		const progress = (time - startAnimationTime) / duration

		callback(progress)

		if (progress < 1) {
			requestAnimationFrame(measure)
		} else {
			callback(1)
			finish()
			UpdatePoints(points, 0)
			ShadowButton(document.getElementById("button_wheel"), false);
		}
	})
}


function easeInOut(time) {
	return 0.5 * (1 - Math.cos(Math.PI * time))
}


function create(type, className) {
	const element = document.createElement(type)

	element.className = className

	return element
}


async function get_response(url, items, subtract_points) {
	var Free
	
	if (subtract_points == 0) {
		Free = true;
				
	} else {
		Free = false;
	}
			
	var response = await fetch(url, {
		  "method": "POST",
		  "headers": {"Content-Type": "application/json"},
		  "body": JSON.stringify({free: Free}),
	})
	
	data = await response.json()
	
    return data
}


function UpdatePoints(points, add_points) {
	document.getElementById("points_id").textContent = ' ' + (points + add_points);
}


function UpdateButtonSpin(FreeTimeFunc) {
	button_wheel = document.getElementById("button_wheel");
	
	ShadowButton(button_wheel, true);
	
	if (button_wheel.textContent == "Бесплатно") {
		button_wheel.textContent = `${PRICE_SPIN} баллов`;
		button_wheel.style.backgroundColor = primaryColor;
		
		const time_free_spin = document.getElementById("time_spin");
		FreeTimeFunc(86400);
		
		return 0
	
	} else {
		subtract_points = PRICE_SPIN
		var points = parseInt(document.getElementById("points_id").textContent);
	
		if (points - subtract_points < 0) {
			return -1
			
		} else {
			UpdatePoints(points, -subtract_points);
		}
		
		return subtract_points
	}
}


function ShadowButton(button_wheel, get_shadow) {
	if (get_shadow) {
		button_wheel.style.filter = 'brightness(70%)';
		
	} else {
		button_wheel.style.filter = 'brightness(100%)';
	}
}