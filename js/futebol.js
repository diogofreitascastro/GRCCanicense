$(document).ready(function () {

    // JOGOS SEGUINTES + ÚLTIMOS RESULTADOS
    // Needs PapaParse loaded before this file

    const SHEET_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQA3W7Vi8lHHH5PReOu1PS7Je4woCBdBrrtFPM3u874amH9pbHcveTLx9TpYohU0Bk0m1rnDTgedsNk/pub?gid=188427682&single=true&output=csv';

    /* ---------- Helpers ---------- */
    const norm = (s) => (s ?? '').trim().toLowerCase();

    // "Sub-7", "sub 7" e "Sub7" passam todos a "sub7"
    const key = (s) => norm(s).replace(/[^a-z0-9]/g, '');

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

    // Finds every container of a type: [data-games="..."] elements,
    // plus the old id-based container if the page still uses one
    function getContainers(type, legacyId) {
        const found = new Set(document.querySelectorAll(`[data-games="${type}"]`));
        const legacy = document.getElementById(legacyId);
        if (legacy) found.add(legacy);
        return [...found];
    }

    /* ---------- Render (filters by data-escalao if present) ---------- */
    function render(container, rows, middle, emptyMsg) {
        // Only keep rows for this container's escalão (if it has one).
        // Ignores case, hyphens and spaces: data-escalao="Sub7" matches
        // "Sub-7" and "Petizes | Sub-7", but not "Sub-17".
        const wanted = key(container.dataset.escalao);
        const list = wanted
            ? rows.filter((row) => key(row.escalao).includes(wanted))
            : rows;

        container.innerHTML = '';
        if (list.length === 0) {
            container.textContent = emptyMsg;
            return;
        }
        list.forEach((row) => container.appendChild(buildGame(row, middle)));
    }

    /* ---------- Load the sheet ---------- */
    Papa.parse(SHEET_URL, {
        download: true,
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
            try {
                const games = results.data.filter((row) => (row.clube1 ?? '').trim() !== '');
                const upcoming = games.filter((row) => !hasScore(row));
                const played = games.filter(hasScore).reverse();

                getContainers('upcoming', 'jogos')
                    .forEach((c) => render(c, upcoming, middleVS, 'Sem jogos agendados.'));
                getContainers('played', 'resultados')
                    .forEach((c) => render(c, played, middleScore, 'Ainda sem resultados.'));
            } catch (err) {
                console.error('Error building games:', err);
            }
        },
        error: (err) => {
            console.error('Could not load the sheet:', err);
            [...getContainers('upcoming', 'jogos'), ...getContainers('played', 'resultados')]
                .forEach((c) => { c.textContent = 'Indisponível de momento.'; });
        }
    });

    /* ---------- Scroll sideways (drag + mouse wheel) ---------- */
    function makeSlider(slider) {
        let isDown = false;
        let startX = 0;
        let startScroll = 0;
        let moved = false;
        let wheelTimeout;

        slider.style.cursor = 'grab';

        // Drag with the mouse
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

        // Mouse wheel scrolls sideways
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

        // Misc
        slider.addEventListener('selectstart', (e) => e.preventDefault());
        slider.addEventListener('dragstart', (e) => e.preventDefault());

        // Don't trigger clicks/links after a drag
        slider.addEventListener('click', (e) => {
            if (moved) {
                e.preventDefault();
                e.stopPropagation();
            }
        }, true);
    }

    document
        .querySelectorAll('.wrapper-next-games, .wrapper-last-results')
        .forEach(makeSlider);
});