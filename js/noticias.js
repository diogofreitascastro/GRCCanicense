
/* =========================================================
   NOTÍCIAS DO CLUBE (lidas de uma Google Sheet)
   ---------------------------------------------------------
   Para publicar uma notícia nova, basta acrescentar uma linha
   na folha "Notícias" com as colunas:
     data   -> AAAA-MM-DD (ou DD/MM/AAAA)
     titulo -> texto da notícia
     imagem -> caminho da imagem
     link   -> endereço da notícia

   As NOTICIAS_NO_CARROSSEL mais recentes passam na página
   inicial; TODAS ficam na página noticias.html (Arquivo).

   Requer o PapaParse carregado ANTES deste ficheiro:
   <script src="https://cdnjs.cloudflare.com/ajax/libs/PapaParse/5.4.1/papaparse.min.js"></script>
   ========================================================= */

const NOTICIAS_NO_CARROSSEL = 5;
const MAX_CARACTERES = 150;

// Google Sheets -> Ficheiro -> Partilhar -> Publicar na Web -> CSV
const URL_NOTICIAS = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRbwv3103ypbPNmNjEwCdsrJG65mx0qWmnQoxJaT9H821ksnJHfZVXU60P7XJYL_OhZFPTwvYKcxpjb/pub?gid=0&single=true&output=csv";

/* ---------- não é preciso mexer daqui para baixo ---------- */

// Aceita "2026-12-07" ou "07/12/2026" e devolve sempre "AAAA-MM-DD"
function normalizarData(valor) {
    const v = (valor || '').trim();

    if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;

    const m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);

    if (m) {
        return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
    }

    return v;
}

// Limita o texto ao número máximo de caracteres, incluindo "..."
function limitarCaracteres(texto, limite = MAX_CARACTERES) {
    texto = (texto || '').trim();

    if (texto.length <= limite) {
        return texto;
    }

    return texto.substring(0, limite - 3).trimEnd() + '...';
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

        // Avisa o resto do site de que as notícias já foram carregadas.
        window.noticiasProntas = true;
        document.dispatchEvent(new Event('noticias-prontas'));
    },

    error: (err) => {
        console.error('Erro a carregar as notícias:', err);
    }
});

function iniciarNoticias(NOTICIAS) {

    // Mais recentes primeiro (a ordem da folha desempata)
    const ordenadas = NOTICIAS
        .map((n, i) => ({ ...n, _i: i }))
        .sort((a, b) =>
            (b.data || '').localeCompare(a.data || '') || a._i - b._i
        );

    const formatarData = (iso) => {
        const d = new Date(iso + 'T12:00:00');

        if (isNaN(d)) return '';

        return d.toLocaleDateString('pt-PT', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    /* =====================================================
       1) CARROSSEL DA PÁGINA INICIAL
       ===================================================== */

    const carousel = document.querySelector('.carousel');

    if (carousel) {
        // Remove qualquer slide fixo
        carousel.querySelectorAll('.slide').forEach(s => s.remove());

        // Adiciona as notícias mais recentes
        ordenadas.slice(0, NOTICIAS_NO_CARROSSEL).forEach((n) => {
            const img = document.createElement('img');

            img.className = 'slide';
            img.src = n.imagem;
            img.alt = n.titulo;
            img.dataset.text = limitarCaracteres(n.titulo);

            if (n.link) {
                img.dataset.link = n.link;
            }

            carousel.appendChild(img);
        });
    }

    /* =====================================================
       2) PÁGINA DE ARQUIVO DE NOTÍCIAS
       ===================================================== */

    const arquivo = document.getElementById('arquivo-noticias');

    if (!arquivo) return;

    const pesquisa = document.getElementById('pesquisa-noticias');
    const contador = document.getElementById('contador-noticias');

    function desenhar(filtro) {
        const termo = (filtro || '').trim().toLowerCase();

        const lista = ordenadas.filter(n =>
            !termo || n.titulo.toLowerCase().includes(termo)
        );

        arquivo.innerHTML = '';

        let mesAtual = '';

        lista.forEach(n => {
            const d = new Date(n.data + 'T12:00:00');

            const mes = isNaN(d)
                ? ''
                : d.toLocaleDateString('pt-PT', {
                    month: 'long',
                    year: 'numeric'
                });

            // Cria um título para cada mês
            if (mes !== mesAtual) {
                mesAtual = mes;

                const h = document.createElement('h2');
                h.className = 'noticias-mes';
                h.textContent = mes.charAt(0).toUpperCase() + mes.slice(1);

                arquivo.appendChild(h);
            }

            // Cartão da notícia
            const card = document.createElement('article');
            card.className = 'noticia-card';

            // Imagem
            const img = document.createElement('img');

            img.src = n.imagem;
            img.alt = '';
            img.loading = 'lazy';

            // Imagem alternativa caso a original esteja em falta ou expirada
            img.onerror = () => {
                img.onerror = null;
                img.src = 'images/GRCC_logo.png';
                img.classList.add('sem-imagem');
            };

            // Corpo do cartão
            const corpo = document.createElement('div');
            corpo.className = 'noticia-corpo';

            // Data
            const time = document.createElement('time');
            time.dateTime = n.data;
            time.textContent = formatarData(n.data);

            // Descrição com limite de caracteres
            const p = document.createElement('p');
            p.textContent = limitarCaracteres(n.titulo);

            corpo.append(time, p);

            // Link para a notícia original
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

        // Atualiza o contador
        if (contador) {
            contador.textContent = lista.length === 1
                ? '1 notícia'
                : lista.length + ' notícias';
        }

        // Mensagem caso não existam resultados
        if (!lista.length) {
            const vazio = document.createElement('p');

            vazio.className = 'noticias-vazio';
            vazio.textContent = 'Nenhuma notícia encontrada.';

            arquivo.appendChild(vazio);
        }
    }

    // Pesquisa de notícias
    if (pesquisa) {
        pesquisa.addEventListener('input', () => {
            desenhar(pesquisa.value);
        });
    }

    // Apresenta todas as notícias inicialmente
    desenhar('');
}
