$(document).ready(function () {

	/* dropdown menu */

	$('.hamburger').click(function () {
		$(this).toggleClass('open');
		$('.drop-down-menu').toggleClass('open');

		// reset mobile submenu whenever the menu is toggled
		$('.drop-down-menu .has-submenu').removeClass('open')
			.children('a').attr('aria-expanded', 'false');
	});
	$('.drop-down-menu').click(function () {
		$(this).removeClass('open');
		$('.hamburger').removeClass('open');
		$('.drop-down-menu .has-submenu').removeClass('open')
			.children('a').attr('aria-expanded', 'false');
	});

	// mobile submenu: tapping the whole "Futebol" row opens/closes it
	$('.drop-down-menu .has-submenu > a').click(function (e) {
		e.preventDefault();  // don't navigate to futebol.html
		e.stopPropagation(); // don't close the whole mobile menu
		const li = $(this).parent();
		const willOpen = !li.hasClass('open');

		li.toggleClass('open', willOpen);
		$(this).attr('aria-expanded', willOpen);
	});

	// carousel
	// Character limit per screen width, from widest to narrowest.
	// Match the min-width values to your mixins (mediumScreen, largeScreen, ...).
	const TITLE_LIMITS = [
		{ query: window.matchMedia('(min-width: 1200px)'), max: 120 }, // xlarge
		{ query: window.matchMedia('(min-width: 1024px)'), max: 80 },  // large
		{ query: window.matchMedia('(min-width: 768px)'), max: 60 },   // medium
	];
	const MAX_CHARS_SMALL = 40; // below the smallest breakpoint

	const truncate = (text) => {
		const match = TITLE_LIMITS.find(({ query }) => query.matches);
		const max = match ? match.max : MAX_CHARS_SMALL;

		return text.length > max ? text.slice(0, max).trimEnd() + '…' : text;
	};

	const slides = document.querySelectorAll('.carousel .slide');
	const title = document.getElementById('my-text');
	const dotsWrap = document.querySelector('.carousel-dots');
	const btn = document.querySelector('.carousel-btn');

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

		// re-cut the current title when the screen crosses any breakpoint
		const recut = () => {
			title.textContent = truncate(slides[current].dataset.text);
		};
		TITLE_LIMITS.forEach(({ query }) => query.addEventListener('change', recut));

		// initial state
		title.textContent = truncate(slides[0].dataset.text);
		dots[0].classList.add('active');
		updateButton();
		startAutoplay();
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

	// JOGOS SEGUINTES + ÚLTIMOS RESULTADOS
	// Needs PapaParse loaded before this file

	const SHEET_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQA3W7Vi8lHHH5PReOu1PS7Je4woCBdBrrtFPM3u874amH9pbHcveTLx9TpYohU0Bk0m1rnDTgedsNk/pub?gid=188427682&single=true&output=csv';

	function el(tag, className, text) {
		const node = document.createElement(tag);
		if (className) node.className = className;
		if (text) node.textContent = text;
		return node;
	}

	function spanBox(divClass, text) {
		const div = el('div', divClass);
		div.appendChild(el('span', '', text));
		return div;
	}

	function clubBlock(n, name, logo) {
		const wrapper = el('div', `club-wrapper-${n}`);

		wrapper.appendChild(spanBox(`club-title-${n}`, name));

		const imgBox = el('div', `club-image-${n}`);
		const img = document.createElement('img');
		img.src = logo;
		img.alt = name;
		imgBox.appendChild(img);
		wrapper.appendChild(imgBox);

		return wrapper;
	}

	// `middle` = what goes in the centre: "VS" or the score
	function buildGame(row, middle) {
		const game = el('div', 'wrapper-single-game');

		game.appendChild(clubBlock(1, row.clube1, row.logo1));
		game.appendChild(middle(row));
		game.appendChild(clubBlock(2, row.clube2, row.logo2));
		game.appendChild(spanBox('escalao', row.escalao));
		game.appendChild(spanBox('data-jogo', row.data));
		game.appendChild(spanBox('pavilhao', row.pavilhao));

		return game;
	}

	const hasScore = (row) =>
		(row.golos1 ?? '').trim() !== '' && (row.golos2 ?? '').trim() !== '';

	const middleVS = () => spanBox('VS', 'VS');
	const middleScore = (row) =>
		spanBox('resultado', `${row.golos1.trim()} - ${row.golos2.trim()}`);

	function render(containerId, rows, middle, emptyMsg) {
		const container = document.getElementById(containerId);
		if (!container) return;

		container.innerHTML = '';
		if (rows.length === 0) {
			container.textContent = emptyMsg;
			return;
		}
		rows.forEach((row) => container.appendChild(buildGame(row, middle)));
	}

	Papa.parse(SHEET_URL, {
		download: true,
		header: true,
		skipEmptyLines: true,
		complete: (results) => {
			try {
				console.log('Sheet columns:', results.meta.fields); // temporary, for debugging

				const games = results.data.filter((row) => (row.clube1 ?? '').trim() !== '');
				const upcoming = games.filter((row) => !hasScore(row));
				const played = games.filter(hasScore).reverse();

				render('jogos', upcoming, middleVS, 'Sem jogos agendados.');
				render('resultados', played, middleScore, 'Ainda sem resultados.');
			} catch (err) {
				console.error('Error building games:', err);
			}
		},
		error: (err) => {
			console.error('Could not load the sheet:', err);
			['jogos', 'resultados'].forEach((id) => {
				const c = document.getElementById(id);
				if (c) c.textContent = 'Indisponível de momento.';
			});
		}
	});

	//Scroll sideways
	document.addEventListener('DOMContentLoaded', () => {
		const slider = document.querySelector('.wrapper-next-game');
		if (!slider) {
			console.warn('.wrapper-next-game not found');
			return;
		}

		let isDown = false;
		let startX = 0;
		let startScroll = 0;
		let moved = false;
		let wheelTimeout;

		slider.style.cursor = 'grab';

		/* ---------- Drag with the mouse ---------- */
		slider.addEventListener('mousedown', (e) => {
			if (e.button !== 0) return;
			isDown = true;
			moved = false;
			startX = e.pageX;
			startScroll = slider.scrollLeft;
			slider.style.cursor = 'grabbing';
			slider.style.scrollSnapType = 'none';
			e.preventDefault();
		});

		window.addEventListener('mousemove', (e) => {
			if (!isDown) return;
			const dx = e.pageX - startX;
			if (Math.abs(dx) > 5) moved = true;
			slider.scrollLeft = startScroll - dx;
		});

		const stopDrag = () => {
			if (!isDown) return;
			isDown = false;
			slider.style.cursor = 'grab';
			slider.style.scrollSnapType = '';
		};
		window.addEventListener('mouseup', stopDrag);
		window.addEventListener('blur', stopDrag);

		/* ---------- Mouse wheel scrolls sideways ---------- */
		slider.addEventListener('wheel', (e) => {
			// Trackpads that already scroll horizontally: leave them alone
			if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

			const maxScroll = slider.scrollWidth - slider.clientWidth;
			const atStart = slider.scrollLeft <= 0 && e.deltaY < 0;
			const atEnd = slider.scrollLeft >= maxScroll - 1 && e.deltaY > 0;

			// At either end, let the page scroll vertically as normal
			if (atStart || atEnd) return;

			e.preventDefault();

			// Firefox can report the wheel in lines instead of pixels
			const delta = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY;

			// Snap fights small wheel steps, so turn it off while scrolling
			slider.style.scrollSnapType = 'none';
			slider.scrollLeft += delta;

			clearTimeout(wheelTimeout);
			wheelTimeout = setTimeout(() => {
				slider.style.scrollSnapType = '';
			}, 150);
		}, { passive: false });

		/* ---------- Misc ---------- */
		slider.addEventListener('selectstart', (e) => e.preventDefault());
		slider.addEventListener('dragstart', (e) => e.preventDefault());

		slider.addEventListener('click', (e) => {
			if (moved) {
				e.preventDefault();
				e.stopPropagation();
			}
		}, true);
	});

	//classificação
	/*
  classificacao.js
  Reads the published Google Sheet (CSV) and fills <table id="classificacao">.

  Sheet columns (row 1 = headers): Pos | Equipa | Pontos | Nota
  "Nota" is optional (e.g. "menos 1 jogo").

  Needs PapaParse loaded BEFORE this file:
	<script src="https://cdnjs.cloudflare.com/ajax/libs/PapaParse/5.4.1/papaparse.min.js"></script>
*/
	(function () {
		const CONFIG = {
			csvUrl: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRjImbPiEfWvutHhctLTSjf3uAM9A_HX61AK0V6YZymughSpwdMjZXP3jo4IoBQ6rfORSDdTACBjYxa/pub?output=csv',
			tabela: '#classificacao',
			// Highlight any team whose name contains a word close to this (typo-tolerant)
			palavraDestaque: 'canicense',
			maxErros: 2
		};

		function normalizar(txt) {
			return String(txt)
				.toLowerCase()
				.normalize('NFD').replace(/[\u0300-\u036f]/g, '') // remove accents
				.replace(/[^a-z0-9\s]/g, ' ')                      // remove punctuation
				.replace(/\s+/g, ' ')
				.trim();
		}

		function distancia(a, b) { // Levenshtein distance
			const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
			for (let j = 1; j <= b.length; j++) d[0][j] = j;
			for (let i = 1; i <= a.length; i++) {
				for (let j = 1; j <= b.length; j++) {
					d[i][j] = Math.min(
						d[i - 1][j] + 1,
						d[i][j - 1] + 1,
						d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
					);
				}
			}
			return d[a.length][b.length];
		}

		function eNossaEquipa(nome) {
			const n = normalizar(nome);
			const alvo = CONFIG.palavraDestaque;
			if (n.includes(alvo)) return true;
			if (n.replace(/ /g, '').includes(alvo)) return true;
			return n.split(' ').some(w => w.length >= 6 && distancia(w, alvo) <= CONFIG.maxErros);
		}

		function criarLinha(row) {
			const tr = document.createElement('tr');
			if (eNossaEquipa(row.Equipa)) {
				tr.className = 'destaque';
			}

			const tdPos = document.createElement('td');
			tdPos.textContent = row.Pos + '.º';

			const tdEquipa = document.createElement('td');
			tdEquipa.textContent = row.Equipa;
			if (row.Nota && row.Nota.trim()) {
				const em = document.createElement('em');
				em.textContent = ' (' + row.Nota.trim() + ')';
				tdEquipa.appendChild(em);
			}

			const tdPontos = document.createElement('td');
			tdPontos.textContent = row.Pontos;

			tr.append(tdPos, tdEquipa, tdPontos);
			return tr;
		}

		function carregar() {
			if (typeof Papa === 'undefined') {
				console.error('classificacao.js: PapaParse não está carregado (verifique a ordem dos <script>).');
				return;
			}
			const tabela = document.querySelector(CONFIG.tabela);
			if (!tabela) {
				console.error('classificacao.js: não encontrei a tabela ' + CONFIG.tabela + ' (falta id="classificacao"?).');
				return;
			}
			const tbody = tabela.tBodies[0] || tabela.createTBody();

			Papa.parse(CONFIG.csvUrl, {
				download: true,
				header: true,
				skipEmptyLines: true,
				complete: function (res) {
					const linhas = res.data
						.filter(r => r.Equipa && r.Equipa.trim())
						.sort((a, b) => (parseInt(a.Pos, 10) || 999) - (parseInt(b.Pos, 10) || 999));
					tbody.replaceChildren(...linhas.map(criarLinha));
				},
				error: function (err) {
					console.error('Erro ao carregar a classificação:', err);
					tbody.innerHTML = '<tr><td colspan="3">Não foi possível carregar a classificação.</td></tr>';
				}
			});
		}

		if (document.readyState === 'loading') {
			document.addEventListener('DOMContentLoaded', carregar);
		} else {
			carregar();
		}
	})();
});