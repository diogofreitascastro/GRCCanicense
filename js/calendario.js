$(document).ready(function () {

    // CALENDÁRIO DE JOGOS FUTUROS
    // Needs PapaParse loaded before this file

    const SHEET_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQA3W7Vi8lHHH5PReOu1PS7Je4woCBdBrrtFPM3u874amH9pbHcveTLx9TpYohU0Bk0m1rnDTgedsNk/pub?gid=188427682&single=true&output=csv';

    // Folder where the club logos live (relative to the HTML page).
    // Use '/images/clubes/' if any page is inside a subfolder.
    const LOGO_PATH = '../images/clubes/';

    const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
        'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    const DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

    /* ---------- Helpers ---------- */
    const norm = (s) => (s ?? '').trim().toLowerCase();
    const key = (s) => norm(s).replace(/[^a-z0-9]/g, '');

    // Accepts just a file name ("benfica.png"). Full URLs and paths
    // (http..., //..., or anything containing a slash) are left untouched,
    // so old rows in the sheet keep working.
    const logoSrc = (value) => {
        const v = (value ?? '').trim();
        if (!v) return '';
        return /^(https?:)?\/\//.test(v) || v.includes('/')
            ? v
            : LOGO_PATH + encodeURIComponent(v);
    };

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text) node.textContent = text;
        return node;
    }

    const hasScore = (row) =>
        (row.golos1 ?? '').trim() !== '' && (row.golos2 ?? '').trim() !== '';

    const pad = (n) => String(n).padStart(2, '0');
    const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

    // Lê a coluna "data". Aceita: 14/12/2026, 14-12-2026, 14.12.2026,
    // 2026-12-14 e também 14/12 (sem ano). A hora é opcional: 15:00 ou 15h30.
    function parseDate(text) {
        const s = (text ?? '').trim();
        let day, month, year;

        // Datas com o mês por extenso: "14 Dezembro", "sáb, 14 de dez 2026"
        const MESES_PT = {
            jan: 1, fev: 2, mar: 3, abr: 4, mai: 5, jun: 6,
            jul: 7, ago: 8, set: 9, out: 10, nov: 11, dez: 12
        };
        const plain = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
        const named = plain.match(/(\d{1,2})\s*(?:de\s+)?([a-z]{3,})\.?(?:\s*(?:de\s+)?(\d{4}))?/);
        const namedMonth = named ? MESES_PT[named[2].slice(0, 3)] : undefined;

        let m = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
        if (namedMonth) {
            day = +named[1];
            month = namedMonth;
            if (named[3]) {
                year = +named[3];
            } else {
                const now = new Date();
                year = now.getFullYear();
                if (new Date(year, month - 1, day) < new Date(now.getFullYear(), now.getMonth() - 6, 1)) year += 1;
            }
        } else if (m) {
            year = +m[1]; month = +m[2]; day = +m[3];
        } else {
            m = s.match(/(\d{1,2})[\/\-.](\d{1,2})(?:[\/\-.](\d{2,4}))?/);
            if (!m) return null;
            day = +m[1]; month = +m[2];
            if (m[3]) {
                year = +m[3];
                if (year < 100) year += 2000;
            } else {
                // Sem ano: escolhe o ano que fica mais perto de hoje
                const now = new Date();
                year = now.getFullYear();
                const candidate = new Date(year, month - 1, day);
                if (candidate < new Date(now.getFullYear(), now.getMonth() - 6, 1)) year += 1;
            }
        }

        let hour = 0, min = 0, hasTime = false;
        const t = s.match(/(\d{1,2})\s*[:hH]\s*(\d{2})?/);
        if (t && !/^\d{1,2}[\/\-.]\d{1,2}$/.test(t[0])) {
            hour = +t[1]; min = +(t[2] ?? 0); hasTime = true;
        }

        const date = new Date(year, month - 1, day, hour, min);
        if (isNaN(date) || date.getMonth() !== month - 1) return null;
        return { date, hasTime };
    }

    /* ---------- Cartão de jogo (dentro de cada dia) ---------- */
    function logoImg(src, alt) {
        const img = document.createElement('img');
        img.src = logoSrc(src);
        img.alt = alt;
        img.loading = 'lazy';
        return img;
    }

    function buildGameCard(game) {
        const { row, date, hasTime } = game;
        const card = el('div', 'cal-game' + (hasScore(row) ? ' cal-game--played' : ''));
        card.title = `${row.clube1} vs ${row.clube2}\n${row.escalao}\n${row.pavilhao}`;

        if (hasTime) card.appendChild(el('div', 'cal-hora', `${pad(date.getHours())}:${pad(date.getMinutes())}`));

        const teams = el('div', 'cal-teams');
        teams.appendChild(logoImg(row.logo1, row.clube1));
        teams.appendChild(el('span', 'cal-middle',
            hasScore(row) ? `${row.golos1.trim()} - ${row.golos2.trim()}` : 'VS'));
        teams.appendChild(logoImg(row.logo2, row.clube2));
        card.appendChild(teams);

        card.appendChild(el('div', 'cal-names', `${row.clube1} vs ${row.clube2}`));
        card.appendChild(el('div', 'cal-escalao', row.escalao));
        card.appendChild(el('div', 'cal-pavilhao', row.pavilhao));
        return card;
    }

    /* ---------- Calendário ---------- */
    function buildCalendar(container, rows) {
        // Filtro por escalão (igual ao script anterior)
        const wanted = (container.dataset.escalao ?? '')
            .split(',').map(key).filter(Boolean);
        const list = wanted.length
            ? rows.filter((row) => wanted.some((w) => key(row.escalao).includes(w)))
            : rows;

        const dated = [];
        const undated = [];
        list.forEach((row) => {
            const p = parseDate(row.data);
            if (p) dated.push({ row, ...p });
            else undated.push(row);
        });
        dated.sort((a, b) => a.date - b.date);

        // Jogos agrupados por dia
        const byDay = new Map();
        dated.forEach((g) => {
            const k = dayKey(g.date);
            if (!byDay.has(k)) byDay.set(k, []);
            byDay.get(k).push(g);
        });

        // Mês inicial: o do próximo jogo por jogar; se não houver, o do último jogo; senão o de hoje
        const now = new Date();
        const next = dated.find((g) => !hasScore(g.row) && g.date >= new Date(now.getFullYear(), now.getMonth(), now.getDate()));
        const anchor = next ? next.date : (dated.length ? dated[dated.length - 1].date : now);
        let year = anchor.getFullYear();
        let month = anchor.getMonth();

        const firstMonth = dated.length ? dated[0].date : now;
        const lastMonth = dated.length ? dated[dated.length - 1].date : now;
        const minIndex = firstMonth.getFullYear() * 12 + firstMonth.getMonth();
        const maxIndex = lastMonth.getFullYear() * 12 + lastMonth.getMonth();

        container.innerHTML = '';

        // Cabeçalho: ‹ Mês Ano ›
        const header = el('div', 'cal-header');
        const prev = el('button', 'cal-nav', '‹');
        const nextBtn = el('button', 'cal-nav', '›');
        prev.type = nextBtn.type = 'button';
        prev.setAttribute('aria-label', 'Mês anterior');
        nextBtn.setAttribute('aria-label', 'Mês seguinte');
        const title = el('h2', 'cal-title');
        header.append(prev, title, nextBtn);

        const weekdays = el('div', 'cal-weekdays');
        DIAS.forEach((d) => weekdays.appendChild(el('div', 'cal-weekday', d)));

        const grid = el('div', 'cal-grid');
        container.append(header, weekdays, grid);

        function draw() {
            title.textContent = `${MESES[month]} ${year}`;
            const idx = year * 12 + month;
            prev.disabled = idx <= minIndex;
            nextBtn.disabled = idx >= maxIndex;

            grid.innerHTML = '';

            const first = new Date(year, month, 1);
            const offset = (first.getDay() + 6) % 7; // segunda-feira = 0
            const daysInMonth = new Date(year, month + 1, 0).getDate();
            const todayKey = dayKey(new Date());
            let gamesThisMonth = 0;

            for (let i = 0; i < offset; i++) grid.appendChild(el('div', 'cal-day cal-day--empty'));

            for (let d = 1; d <= daysInMonth; d++) {
                const date = new Date(year, month, d);
                const k = dayKey(date);
                const games = byDay.get(k) ?? [];
                gamesThisMonth += games.length;

                const cell = el('div', 'cal-day');
                if (k === todayKey) cell.classList.add('cal-day--today');
                if (games.length) cell.classList.add('cal-day--has-games');

                const num = el('div', 'cal-day-number', String(d));
                // Em mobile o calendário passa a lista e precisa do dia da semana
                num.dataset.weekday = DIAS[(date.getDay() + 6) % 7];
                cell.appendChild(num);

                games.forEach((g) => cell.appendChild(buildGameCard(g)));
                grid.appendChild(cell);
            }

            if (gamesThisMonth === 0) {
                grid.appendChild(el('p', 'cal-empty', 'Sem jogos neste mês.'));
            }
        }

        prev.addEventListener('click', () => {
            month--;
            if (month < 0) { month = 11; year--; }
            draw();
        });
        nextBtn.addEventListener('click', () => {
            month++;
            if (month > 11) { month = 0; year++; }
            draw();
        });

        draw();

        // Jogos cuja data não foi possível ler
        if (undated.length) {
            const box = el('div', 'cal-undated');
            box.appendChild(el('h3', '', 'Data por definir'));
            undated.forEach((row) => {
                const p = parseDate(row.data);
                box.appendChild(buildGameCard({ row, date: p?.date ?? new Date(), hasTime: false }));
            });
            container.appendChild(box);
            console.warn('Jogos sem data legível:', undated.map((r) => r.data));
        }
    }

    /* ---------- Load the sheet ---------- */
    const containers = [...document.querySelectorAll('[data-calendar]')];

    Papa.parse(SHEET_URL, {
        download: true,
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
            try {
                const games = results.data.filter((row) => (row.clube1 ?? '').trim() !== '');
                containers.forEach((c) => buildCalendar(c, games));
            } catch (err) {
                console.error('Error building calendar:', err);
            }
        },
        error: (err) => {
            console.error('Could not load the sheet:', err);
            containers.forEach((c) => { c.textContent = 'Indisponível de momento.'; });
        }
    });
});