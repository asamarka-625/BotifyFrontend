const speedClientCanvas = document.getElementById('speedCanvasClient').getContext('2d');
const pieChartClientCanvas = document.getElementById('myPieChartClient').getContext('2d');
const speedOrderCanvas = document.getElementById('speedCanvasOrder').getContext('2d');

let clientChart;
let clientPie; 
let orderChart;
	

async function fetchDataAndRenderChart() {
	const today_date = datePicker.value.split('-')
	
	const currentUrl = window.location.href;
	const url = new URL(currentUrl);
	const pathSegments = url.pathname.split('/');
	const botCode = pathSegments[1];

	const response = await fetch(`https://botifyblack.ru/${botCode}/api/stats?year=${today_date[0]}&month=${today_date[1]}&day=${today_date[2]}&deltatime=23`);
	data = await response.json();
	
	if (data.length === 0) {
		if (clientChart && clientPie && orderChart) {
			displayNoDataMessage();
		}
		
	} else {
		const timestamps = data.map(stat => `${stat.timestamp}:00`);
		const allUsers = data.map(stat => stat.all_users);
		const activeUsers = data.map(stat => stat.active_users);
		const wheelUsers = data.map(stat => stat.wheel_users);
		const allOrders = data.map(stat => stat.all_orders);
		const newOrders = data.map(stat => stat.new_orders);
		const saleOrders = data.map(stat => stat.sale_orders);
		const sumOrders = data.map(stat => stat.sum_orders);
		const averageSumOrders = data.map(stat => stat.average_sum_orders);
		
		const all_users = allUsers.slice(-1)[0];
		const wheel_users = wheelUsers.slice(-1)[0];
		const not_wheel_users = activeUsers.slice(-1)[0] - wheel_users;
		const sum_orders = sumOrders.slice(-1)[0];
		const average_sum_orders = averageSumOrders.slice(-1)[0];
		
		RenderClientChart(timestamps, activeUsers, wheelUsers, all_users, not_wheel_users, wheel_users);
		RenderOrderChart(timestamps, allOrders, newOrders, saleOrders, sum_orders, average_sum_orders);
	}
}

function displayNoDataMessage() {
	clientChart.destroy();
	clientChart = null;
	
	clientPie.destroy();
	clientPie = null; 
	
	orderChart.destroy();
	orderChart = null;
	
	const canvases = [speedClientCanvas, pieChartClientCanvas, speedOrderCanvas];
	
	for (const canvasContext of canvases) {
		canvasContext.clearRect(0, 0, canvasContext.canvas.width, canvasContext.canvas.height);
		canvasContext.font = '20px Arial';
		canvasContext.fillStyle = '#e0e0e0';
		canvasContext.textAlign = 'center';
		canvasContext.textBaseline = 'middle';
		canvasContext.fillText('No data available', canvasContext.canvas.width / 2, canvasContext.canvas.height / 2);
	}
}

function RenderClientChart(timestamps, activeUsers, wheelUsers, all_users, not_wheel_users, wheel_users) {
	if (clientChart) {
		clientChart.data.labels = timestamps; 
		clientChart.data.datasets[0].data = activeUsers; 
		clientChart.data.datasets[1].data = wheelUsers;
		clientChart.update(); 
	
	} else {
		clientChart = new Chart(speedClientCanvas, {
			type: 'line',
			data: {
				labels: timestamps,
				datasets: [
					{
						label: 'Активные пользователи',
						data: activeUsers,
						borderColor: 'rgba(255, 99, 132, 1)',
						fill: false
					},
					{
						label: 'Пользователи колеса',
						data: wheelUsers,
						borderColor: 'rgba(255, 206, 86, 1)',
						fill: false
					}
				]
			},
			options: {
				responsive: true,
				scales: {
					x: {
						title: {
							display: true,
							text: 'Время'
						}
					},
					y: {
						title: {
							display: true,
							text: 'Пользователи'
						}
					}
				}
			}
		});
	}
		
	if (clientPie) {
		clientPie.data.datasets[0].data = [all_users, not_wheel_users, wheel_users]; 
		clientPie.update(); 
		
	} else {
		clientPie = new Chart(pieChartClientCanvas, {
			type: 'pie',
			data: {
				labels: ['Все Клиенты', 'Клиенты, не играющие в колесо', 'Клиенты, играющие в колесо'],
				datasets: [{
					label: 'Доля Клиентов',
					data: [all_users, not_wheel_users, wheel_users],
					backgroundColor: [
						'rgba(255, 99, 132, 0.8)',
						'rgba(54, 162, 235, 0.8)',
						'rgba(255, 206, 86, 0.8)',
					],
					borderColor: [
						'rgba(255, 255, 255, 1)',
						'rgba(255, 255, 255, 1)', 
						'rgba(255, 255, 255, 1)', 
					],
					borderWidth: 2 
				}]
			},
			options: {
				responsive: true,
				plugins: {
					legend: {
						position: 'top',
					},
					tooltip: {
						callbacks: {
							label: function(tooltipItem) {
								return tooltipItem.label + ': ' + tooltipItem.raw; // Форматирование подсказки
							}
						}
					}
				}
			}
		});
	}
}

function RenderOrderChart(timestamps, allOrders, newOrders, saleOrders, sum_orders, average_sum_orders) {
	if (orderChart) {
		orderChart.data.labels = timestamps; 
		orderChart.data.datasets[0].data = allOrders; 
		orderChart.data.datasets[1].data = newOrders;
		orderChart.data.datasets[2].data = saleOrders;
		orderChart.update(); 
	
	} else {
		orderChart = new Chart(speedOrderCanvas, {
			type: 'line', // Тип графика
			data: {
				labels: timestamps,
				datasets: [
					{
						label: 'Все заказы',
						data: allOrders,
						borderColor: 'rgba(255, 99, 132, 1)',
						fill: false
					},
					{
						label: 'Новые заказы',
						data: newOrders,
						borderColor: 'rgba(255, 206, 86, 1)',
						fill: false
					},
					{
						label: 'Закрытые Заказы',
						data: saleOrders,
						borderColor: 'rgba(255, 14, 86, 1)',
						fill: false
					}
				]
			},
			options: {
				responsive: true,
				scales: {
					x: {
						title: {
							display: true,
							text: 'Время'
						}
					},
					y: {
						title: {
							display: true,
							text: 'Заказы'
						}
					}
				}
			}
		});
	}
	
	document.getElementById('sum_orders').innerText = `Общая сумма заказов: ${sum_orders}₽`;
	document.getElementById('average_sum_orders').innerText = `Средняя сумма заказа: ${average_sum_orders}₽`;
}

const today = new Date();

// Форматируем дату в YYYY-MM-DD
const formattedDate = today.toISOString().split('T')[0];

// Устанавливаем значение в input
const datePicker = document.getElementById('datePicker');
datePicker.value = formattedDate;

fetchDataAndRenderChart();

datePicker.addEventListener('change', function() {
	fetchDataAndRenderChart();
});

document.getElementById('buttonClientStatistics').addEventListener('click', function() {
	document.getElementById('buttonOrderStatistics').classList.remove('active-statistics');
	document.getElementById('buttonClientStatistics').classList.add('active-statistics');
	document.getElementById('cartSpeedOrder').style.display = 'none';
	document.getElementById('sum_statistics').style.display = 'none';
	document.getElementById('cartSpeedClient').style.display = 'block';
	document.getElementById('cartPieClient').style.display = 'block';
});

document.getElementById('buttonOrderStatistics').addEventListener('click', function() {
	document.getElementById('buttonClientStatistics').classList.remove('active-statistics');
	document.getElementById('buttonOrderStatistics').classList.add('active-statistics');
	document.getElementById('cartSpeedClient').style.display = 'none';
	document.getElementById('cartPieClient').style.display = 'none';
	document.getElementById('cartSpeedOrder').style.display = 'block';
	document.getElementById('sum_statistics').style.display = 'flex';
});