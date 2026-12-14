$(document).ready(function () {

	/* make header smaller on scroll
	   (registered first, so nothing below can prevent it from running) */

	function atualizarHeader() {
		$(".main-menu, .drop-down-menu").toggleClass("scrolled", $(window).scrollTop() >= 30);
	}

	$(window).on('scroll', atualizarHeader);
	atualizarHeader(); // correct state on load (e.g. page reloaded already scrolled)


	/* dropdown menu */

	$('.hamburger').click(function () {
		$(this).toggleClass('open');
		$('.drop-down-menu').toggleClass('open');

		// reset mobile submenu whenever the menu is toggled
		$('.drop-down-menu .has-submenu').removeClass('open')
			.children('a').attr('aria-expanded', 'false');
	});

	$('.drop-down-menu').on('click', function (e) {
		const link = $(e.target).closest('.has-submenu > a');

		// tapping the "Futebol" row: open/close the submenu, don't navigate
		if (link.length) {
			e.preventDefault();
			const li = link.parent();
			const willOpen = !li.hasClass('open');
			li.toggleClass('open', willOpen);
			link.attr('aria-expanded', willOpen);
			return;
		}

		// any other tap: close the whole menu
		$(this).removeClass('open');
		$('.hamburger').removeClass('open');
		$('.drop-down-menu .has-submenu').removeClass('open')
			.children('a').attr('aria-expanded', 'false');
	});


	/* Arrow scroll */

	(function () {
		const arrow = document.querySelector('.ca3-scroll-down-link');
		if (!arrow) return;

		arrow.classList.add('arrow-visible');
		const threshold = 50;
		let ticking = false;

		function update() {
			const y = window.scrollY || window.pageYOffset;
			if (y > threshold) {
				arrow.classList.add('arrow-hidden');
				arrow.classList.remove('arrow-visible');
			} else {
				arrow.classList.remove('arrow-hidden');
				arrow.classList.add('arrow-visible');
			}
			ticking = false;
		}

		function onScroll() {
			if (!ticking) {
				window.requestAnimationFrame(update);
				ticking = true;
			}
		}

		window.addEventListener('scroll', onScroll, { passive: true });
	})();


	/* carousel: only on pages that define it (index) */

	// starts once the news are on the page (covers both load orders)
	if (typeof iniciarCarrossel === 'function') {
		if (window.noticiasProntas) {
			iniciarCarrossel();
		} else {
			document.addEventListener('noticias-prontas', iniciarCarrossel, { once: true });
		}
	}
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
}