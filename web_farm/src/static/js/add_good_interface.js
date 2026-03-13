// Обработка загрузки фото
const fileInput = document.querySelector('input[type="file"]');
const previewContainer = document.querySelector('.grid-cols-3');

fileInput.addEventListener('change', function(e) {
  previewContainer.innerHTML = '';
  Array.from(e.target.files).forEach(file => {
	if (file.type.match('image.*')) {
	  const reader = new FileReader();
	  reader.onload = function(e) {
		const preview = document.createElement('div');
		preview.className = 'relative group';
		preview.innerHTML = `
		  <img src="${e.target.result}" class="w-full h-24 object-cover rounded-lg">
		  <button class="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
			&times;
		  </button>`;
		preview.querySelector('button').addEventListener('click', () => {
		  preview.remove();
		});
		previewContainer.appendChild(preview);
	  };
	  reader.readAsDataURL(file);
	}
  });
});