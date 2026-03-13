const sidenav = document.getElementById('sidenav');
const navOpen = document.getElementById('nav-open');
const urlParams = new URLSearchParams(window.location.search);
const paragraph = urlParams.get('paragraph');
const webapp = urlParams.get('webapp');

navOpen.addEventListener('click', function(event) {
	sidenav.style.left = '0';
});

document.addEventListener('click', (event) => {
	if (!sidenav.contains(event.target) && !navOpen.contains(event.target)) {
		sidenav.style.left = '-17rem';
	}
});


var dropdown = document.getElementsByClassName("dropdown-btn");
var i;

for (i = 0; i < dropdown.length; i++) {
  dropdown[i].addEventListener("click", function() {
    this.classList.toggle("active");
    var dropdownContent = this.nextElementSibling;
    if (dropdownContent.style.display === "block") {
      dropdownContent.style.display = "none";
    } else {
      dropdownContent.style.display = "block";
    }
  });
}

function isElementVisible(paragraph) {
	const rect = document.getElementById(`paragraph-${paragraph}`).getBoundingClientRect();
	return (
	  rect.top >= 0 &&
	  rect.left >= 0 &&
	  rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
	  rect.right <= (window.innerWidth || document.documentElement.clientWidth)
	);
}
	
if (paragraph) {
	section_paragraph = document.getElementById(`paragraph-${paragraph}`);
	section_paragraph.classList.add('highlight');
	section_paragraph.scrollIntoView({behavior: "smooth", block: "start"});
}

if (webapp) {
	let tg = window.Telegram.WebApp;
	tg.expand();

	tg.onEvent('backButtonClicked', () => {
		history.back();
	});
}
