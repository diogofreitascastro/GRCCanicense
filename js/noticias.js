/* =========================================================
   NOTÍCIAS DO CLUBE  (lidas de uma Google Sheet)
   ---------------------------------------------------------
   Para publicar uma notícia nova, basta acrescentar uma linha
   na folha "Notícias" com as colunas:
     data   -> AAAA-MM-DD (ou DD/MM/AAAA)
     titulo -> texto que aparece no carrossel e no arquivo
     imagem -> caminho da imagem (de preferência images/noticias/,
               as imagens do Facebook expiram)
     link   -> para onde vai o botão "Ver Notícia"

   As NOTICIAS_NO_CARROSSEL mais recentes passam na página
   inicial; TODAS ficam na página noticias.html (Arquivo).

   Requer o PapaParse carregado ANTES deste ficheiro:
   <script src="https://cdnjs.cloudflare.com/ajax/libs/PapaParse/5.4.1/papaparse.min.js"></script>
   ========================================================= */

const NOTICIAS_NO_CARROSSEL = 5;

// Google Sheets -> Ficheiro -> Partilhar -> Publicar na Web -> separador "Notícias" -> CSV
const URL_NOTICIAS = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRbwv3103ypbPNmNjEwCdsrJG65mx0qWmnQoxJaT9H821ksnJHfZVXU60P7XJYL_OhZFPTwvYKcxpjb/pub?gid=0&single=true&output=csv";

/* ---------- não é preciso mexer daqui para baixo ---------- */

// Aceita "2026-12-07" ou "07/12/2026" e devolve sempre "AAAA-MM-DD"
function normalizarData(valor) {
    const v = (valor || '').trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
    const m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
    return v;
}

Papa.parse(URL_NOTICIAS, {
    download: true,
    header: true,
    skipEmptyLines: true,
    transformHeader: h => h.trim().toLowerCase(),
    complete: (res) => {
        const NOTICIAS = res.data
            .map(r => ({
                data: normalizarData(r.data),
                titulo: (r.titulo || '').trim(),
                imagem: (r.imagem || '').trim(),
                link: (r.link || '').trim()
            }))
            .filter(n => n.titulo && n.imagem);

        iniciarNoticias(NOTICIAS);

        // Avisa o resto do site (ex.: o carrossel) de que as notícias já estão na página.
        // A flag cobre o caso de o carrossel carregar depois deste evento.
        window.noticiasProntas = true;
        document.dispatchEvent(new Event('noticias-prontas'));
    },
    error: (err) => console.error('Erro a carregar as notícias:', err)
});

function iniciarNoticias(NOTICIAS) {
    // mais recentes primeiro (a ordem da folha desempata)
    const ordenadas = NOTICIAS
        .map((n, i) => ({ ...n, _i: i }))
        .sort((a, b) => (b.data || '').localeCompare(a.data || '') || a._i - b._i);

    const formatarData = (iso) => {
        const d = new Date(iso + 'T12:00:00');
        if (isNaN(d)) return '';
        return d.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' });
    };

    /* 1) Carrossel da página inicial */
    const carousel = document.querySelector('.carousel');
    if (carousel) {
        carousel.querySelectorAll('.slide').forEach(s => s.remove()); // remove qualquer slide fixo
        ordenadas.slice(0, NOTICIAS_NO_CARROSSEL).forEach((n) => {
            const img = document.createElement('img');
            img.className = 'slide';
            img.src = n.imagem;
            img.alt = n.titulo;
            img.dataset.text = n.titulo;
            if (n.link) img.dataset.link = n.link;
            carousel.appendChild(img);
        });
    }

    /* 2) Página de arquivo */
    const arquivo = document.getElementById('arquivo-noticias');
    if (!arquivo) return;

    const pesquisa = document.getElementById('pesquisa-noticias');
    const contador = document.getElementById('contador-noticias');

    function desenhar(filtro) {
        const termo = (filtro || '').trim().toLowerCase();
        const lista = ordenadas.filter(n => !termo || n.titulo.toLowerCase().includes(termo));
        arquivo.innerHTML = '';

        let mesAtual = '';
        lista.forEach(n => {
            const d = new Date(n.data + 'T12:00:00');
            const mes = isNaN(d) ? '' : d.toLocaleDateString('pt-PT', { month: 'long', year: 'numeric' });
            if (mes !== mesAtual) {
                mesAtual = mes;
                const h = document.createElement('h2');
                h.className = 'noticias-mes';
                h.textContent = mes.charAt(0).toUpperCase() + mes.slice(1);
                arquivo.appendChild(h);
            }

            const card = document.createElement('article');
            card.className = 'noticia-card';

            const img = document.createElement('img');
            img.src = n.imagem;
            img.alt = '';
            img.loading = 'lazy';
            img.onerror = () => {
                img.onerror = null;
                img.src = 'images/GRCC_logo.png'; // imagem em falta ou expirada
                img.classList.add('sem-imagem');
            };

            const corpo = document.createElement('div');
            corpo.className = 'noticia-corpo';

            const time = document.createElement('time');
            time.dateTime = n.data;
            time.textContent = formatarData(n.data);

            const p = document.createElement('p');
            p.textContent = n.titulo;

            corpo.append(time, p);

            if (n.link) {
                const a = document.createElement('a');
                a.href = n.link;
                a.target = '_blank';
                a.rel = 'noopener';
                a.className = 'noticia-link';
                a.textContent = 'Ver Notícia';
                corpo.appendChild(a);
            }

            card.append(img, corpo);
            arquivo.appendChild(card);
        });

        if (contador) {
            contador.textContent = lista.length === 1 ? '1 notícia' : lista.length + ' notícias';
        }
        if (!lista.length) {
            const vazio = document.createElement('p');
            vazio.className = 'noticias-vazio';
            vazio.textContent = 'Nenhuma notícia encontrada.';
            arquivo.appendChild(vazio);
        }
    }

    if (pesquisa) pesquisa.addEventListener('input', () => desenhar(pesquisa.value));
    desenhar('');
}