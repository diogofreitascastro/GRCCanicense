$(document).ready(function () {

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

	// Arrow scroll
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

	// carousel
	// Character limit per screen width, from widest to narrowest.
	// Match the min-width values to your mixins (mediumScreen, largeScreen, ...).
	const TITLE_LIMITS = [
		{ query: window.matchMedia('(min-width: 1200px)'), max: 120 }, // xlarge
		{ query: window.matchMedia('(min-width: 1024px)'), max: 50 },  // large
		{ query: window.matchMedia('(min-width: 768px)'), max: 80 },   // medium
	];
	const MAX_CHARS_SMALL = 80; // below the smallest breakpoint

	const truncate = (text) => {
		const match = TITLE_LIMITS.find(({ query }) => query.matches);
		const max = match ? match.max : MAX_CHARS_SMALL;

		return text.length > max ? text.slice(0, max).trimEnd() + '…' : text;
	};

	function iniciarCarrossel() {
		const slides = document.querySelectorAll('.carousel .slide');
		const title = document.getElementById('my-text');
		const dotsWrap = document.querySelector('.carousel-dots');
		const btn = document.querySelector('.carousel-btn');
		const prevBtn = document.querySelector('.carousel-arrow.prev');
		const nextBtn = document.querySelector('.carousel-arrow.next');

		if (slides.length > 0 && title && dotsWrap) {
			let current = 0;
			let autoplay;
			let textTimeout;

			title.style.transition = 'opacity 0.4s ease';

			// one dot per slide
			const dots = [...slides].map((_, i) => {
				const dot = document.createElement('button');
				dot.type = 'button';
				dot.className = 'dot';
				dot.setAttribute('aria-label', `Ir para o slide ${i + 1}`);
				dot.addEventListener('click', () => {
					if (i === current) return;
					goTo(i);
					startAutoplay(); // restarts the 5s countdown
				});
				dotsWrap.appendChild(dot);
				return dot;
			});

			// updates the "Ver Notícia" link for the active slide
			function updateButton() {
				if (!btn) return;
				const link = slides[current].dataset.link;
				if (link) {
					btn.href = link;
					btn.hidden = false;
					btn.style.opacity = 1;
				} else {
					btn.hidden = true;
				}
			}

			function goTo(index) {
				slides[current].classList.remove('active');
				dots[current].classList.remove('active');
				title.style.opacity = 0;
				if (btn) btn.style.opacity = 0; // fades out together with the title

				current = index;
				slides[current].classList.add('active');
				dots[current].classList.add('active');

				clearTimeout(textTimeout); // avoids mixed texts on fast clicks
				textTimeout = setTimeout(() => {
					title.textContent = truncate(slides[current].dataset.text);
					title.style.opacity = 1;
					updateButton(); // text and link change at the same moment
				}, 400);
			}

			function startAutoplay() {
				clearInterval(autoplay);
				autoplay = setInterval(() => goTo((current + 1) % slides.length), 5000);
			}

			// previous / next arrows
			if (prevBtn && nextBtn) {
				prevBtn.addEventListener('click', () => {
					goTo((current - 1 + slides.length) % slides.length);
					startAutoplay(); // restarts the 5s countdown
				});
				nextBtn.addEventListener('click', () => {
					goTo((current + 1) % slides.length);
					startAutoplay();
				});
			}

			// re-cut the current title when the screen crosses any breakpoint
			const recut = () => {
				title.textContent = truncate(slides[current].dataset.text);
			};
			TITLE_LIMITS.forEach(({ query }) => query.addEventListener('change', recut));

			// initial state
			slides[0].classList.add('active'); // JS-created slides don't come with "active"
			title.textContent = truncate(slides[0].dataset.text);
			dots[0].classList.add('active');
			updateButton();
			startAutoplay();
		}
	}

	// starts once the news are on the page (covers both load orders)
	if (window.noticiasProntas) {
		iniciarCarrossel();
	} else {
		document.addEventListener('noticias-prontas', iniciarCarrossel, { once: true });
	}

	/* make header smaller on scroll */

	$(window).scroll(function () {
		var scroll = $(window).scrollTop();

		if (scroll >= 30) {
			$(".main-menu, .drop-down-menu").addClass("scrolled");
		} else {
			$(".main-menu, .drop-down-menu").removeClass("scrolled");
		}
	});
});