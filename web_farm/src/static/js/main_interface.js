const menuButton = document.getElementById('menuButton');
const sidebar = document.querySelector('.sidebar');
const overlay = document.getElementById('overlay');

menuButton.addEventListener('click', () => {
  sidebar.classList.toggle('open');
  overlay.classList.toggle('open');
});

overlay.addEventListener('click', () => {
  sidebar.classList.remove('open');
  overlay.classList.remove('open');
});