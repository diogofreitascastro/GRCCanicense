// carousel
const FALLBACK_IMG = 'images/GRCC_logo.png';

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

// Replaces a broken/expired news image with the club logo, centered
function setupFallback(slide) {
	const useFallback = () => slide.classList.add('is-fallback');

	// The slide is the <img> itself (your case), or contains one
	const img = slide.tagName === 'IMG' ? slide : slide.querySelector('img');
	if (img) {
		const onError = () => {
			useFallback();
			img.src = FALLBACK_IMG; // { once: true } prevents a loop if the logo also fails
		};
		img.addEventListener('error', onError, { once: true });
		// the error may have happened before the listener was attached
		if (img.complete && img.naturalWidth === 0) onError();
		return;
	}

	// CSS background-image case
	const match = slide.style.backgroundImage.match(/url\(["']?(.*?)["']?\)/);
	if (match) {
		const probe = new Image();
		probe.onerror = () => {
			useFallback();
			slide.style.backgroundImage = `url("${FALLBACK_IMG}")`;
		};
		probe.src = match[1];
	}
}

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

		// fallback image for slides whose news image fails to load
		slides.forEach(setupFallback);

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

