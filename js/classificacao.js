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
        const tabela = document.querySelector(CONFIG.tabela);
        if (!tabela) return; // esta página não tem classificação: nada a fazer

        if (typeof Papa === 'undefined') {
            console.error('classificacao.js: PapaParse não está carregado (verifique a ordem dos <script>).');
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