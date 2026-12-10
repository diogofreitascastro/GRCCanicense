/*
classificacao.js
Fills every <table data-escalao="..."> with the standings of the matching
Google Sheet tab (published as CSV).

Needs PapaParse loaded BEFORE this file.
*/
(function () {
    const CONFIG = {
        // Published base URL (everything before "?")
        baseUrl: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRjImbPiEfWvutHhctLTSjf3uAM9A_HX61AK0V6YZymughSpwdMjZXP3jo4IoBQ6rfORSDdTACBjYxa/pub',

        // escalao name (used in data-escalao) -> gid of the tab
        tabs: {
            seniores: '0',
            petizes: '408214014',
            traquinas: '1074354106',
            sub12: '1473297463',
            sub13: '1082320836',
            iniciados: '357023783',
            juvenis: '1768303047',
            juniores: '1758989728',
            masters: '1906135005',
            veteranos: '2143326384',
            walkingfootball: '302830140'
        },

        tabela: 'table[data-escalao]',
        palavraDestaque: 'canicense',
        maxErros: 2
    };

    function csvUrl(gid) {
        return CONFIG.baseUrl + '?gid=' + gid + '&single=true&output=csv';
    }

    function normalizar(txt) {
        return String(txt)
            .toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9\s]/g, ' ')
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
        if (eNossaEquipa(row.Equipa)) tr.className = 'destaque';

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

    function preencher(tabela) {
        const escalao = normalizar(tabela.dataset.escalao).replace(/ /g, '');
        const gid = CONFIG.tabs[escalao];
        const tbody = tabela.tBodies[0] || tabela.createTBody();

        if (gid === undefined) {
            console.error('classificacao.js: escalão desconhecido "' + tabela.dataset.escalao + '"');
            tbody.innerHTML = '<tr><td colspan="3">Classificação indisponível.</td></tr>';
            return;
        }

        Papa.parse(csvUrl(gid), {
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
                console.error('Erro ao carregar a classificação (' + escalao + '):', err);
                tbody.innerHTML = '<tr><td colspan="3">Não foi possível carregar a classificação.</td></tr>';
            }
        });
    }

    function carregar() {
        const tabelas = document.querySelectorAll(CONFIG.tabela);
        if (!tabelas.length) return;

        if (typeof Papa === 'undefined') {
            console.error('classificacao.js: PapaParse não está carregado.');
            return;
        }
        tabelas.forEach(preencher);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', carregar);
    } else {
        carregar();
    }
})();