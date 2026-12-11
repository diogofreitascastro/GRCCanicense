// ---------------------------------------------------------------
// 1) FOOTER MARKUP: edit it here once and every page gets it
// ---------------------------------------------------------------
(function renderFooter() {
    // uses <footer id="footer"></footer> if the page has it, otherwise creates one at the end of <body>
    let footer = document.getElementById('footer');
    if (!footer) {
        footer = document.createElement('footer');
        footer.id = 'footer';
        document.body.append(footer);
    }

    footer.innerHTML = `
        <div class="section-container footer">
            <section class="section-wrapper footer2">
                <div class="sponsors-grid">
                    <!--<div class="fixed-sponsors">
                        <img src="images/sponsors/HOSPITALDALUZ.png" alt="Hospital da Luz">
                        <img src="images/sponsors/01_CONCORENCIA.png" alt="Concorência">
                        <img src="images/sponsors/TACOBELL_WHITE.svg" alt="Taco Bell">
                    </div>-->
                    <div class="sponsors-wrapper">
                        <ul id="sponsors"></ul>
                    </div>
                </div>
                <div class="footer-extras">
                    <ul class="dev">
                    <li>
                        <a href="https://www.facebook.com/concorencia/" title="developer instagram" target="_blank">concor_ência™</a>
                    </li>
                    <li>
                        <a href="https://www.instagram.com/diogofreitascastro/" title="developer instagram" target="_blank">Diogo Castro©</a>
                    </li>
                    </ul>
                    <ul class="livros">
                        <li>
                            <a href="https://www.livroreclamacoes.pt/inicio/reclamacao" title="Livro de Reclamações"
                                target="_blank" rel="noopener">Livro de Reclamações</a>
                        </li>
                        <li>
                            <a href="termos-e-condicoes.html" title="Termos e Condições">Termos &amp; Condições</a>
                        </li>
                        <li>
                            <a href="privacidade.html" title="Política de Privacidade">Política de Privacidade</a>
                        </li>
                        <li>
                            <a href="contact.html" title="Contactos">Contactos</a>
                        </li>
                    </ul>
                    <ul class="socials">
                        <li>
                            <a href="https://www.instagram.com/grc.canicense/" title="instagram" target="_blank">
					        <img src="images/Instagram.svg">
				            </a>
                        </li>
                        <li>
                            <a href="https://www.facebook.com/GRCCanicense" title="facebook" target="_blank">
					        <img src="images/Facebook.svg">
				            </a>
                        </li>
                    </ul>
                </div>
            </section>
        </div>
        `;
})();

// ---------------------------------------------------------------
// 2) SPONSORS SCROLL (unchanged; runs after the footer exists)
// ---------------------------------------------------------------
(function () {
    const list = document.querySelector('#sponsors');
    if (!list) return;

    const wrapper = list.parentElement;
    const api = 'https://api.github.com/repos/diogofreitascastro/GRCCanicense/contents/images/sponsors/scroll';
    const CACHE_KEY = 'sponsors';
    const SPEED = 40; // px per second

    // last-resort list if the API and the cache both fail
    const FALLBACK = [
        // 'logo1.png', 'logo2.png'
    ];

    function readCache() {
        try { return JSON.parse(localStorage.getItem(CACHE_KEY)); } catch { return null; }
    }

    async function getFiles() {
        const cached = readCache();
        // fresh cache (24h), skip the API entirely
        if (cached && Date.now() - cached.t < 864e5) return cached.files;

        try {
            const res = await fetch(api);
            if (!res.ok) throw new Error(res.status);
            const files = (await res.json()).map(f => f.name);
            try { localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), files })); } catch { }
            return files;
        } catch (err) {
            console.warn('footer.js: não foi possível obter a lista de parceiros', err);
            // stale cache is better than nothing
            return cached ? cached.files : FALLBACK;
        }
    }

    function update() {
        // reset to a clean state so this can run any number of times
        list.querySelectorAll('[data-clone]').forEach(n => n.remove());
        wrapper.classList.remove('is-scrolling');
        wrapper.style.removeProperty('--duration');

        const available = wrapper.clientWidth;
        const needed = list.offsetWidth; // width of one set of logos
        if (!available || !needed) return; // hidden or not laid out yet, the observer will call us again

        const originals = [...list.children];

        // how many sets are needed so one "half" of the track is at least as wide as the wrapper
        const copies = Math.ceil(available / needed);

        // the track = 2 identical halves, each made of `copies` sets (the original is the first set)
        const fragment = document.createDocumentFragment();
        for (let i = 0; i < copies * 2 - 1; i++) {
            originals.forEach(li => {
                const clone = li.cloneNode(true);
                clone.setAttribute('aria-hidden', 'true');
                clone.dataset.clone = '';
                fragment.append(clone);
            });
        }
        list.append(fragment);

        // duration is based on the width of one half
        wrapper.style.setProperty('--duration', `${(needed * copies) / SPEED}s`);
        wrapper.classList.add('is-scrolling');
    }

    // batch multiple triggers (image loads, resizes) into one update per frame
    let queued = false;
    function scheduleUpdate() {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
            queued = false;
            update();
        });
    }

    async function init() {
        const files = await getFiles();

        files
            .filter(n => /\.(png|jpe?g|svg|webp)$/i.test(n))
            .forEach(n => {
                const li = document.createElement('li');
                const img = document.createElement('img');
                img.alt = n.replace(/\.[^.]+$/, '');
                // re-measure whenever a logo finishes (or fails) loading
                img.addEventListener('load', scheduleUpdate);
                img.addEventListener('error', scheduleUpdate);
                img.src = `images/sponsors/scroll/${encodeURIComponent(n)}`;
                li.append(img);
                list.append(li);
            });

        // re-measure on resize/orientation change/footer becoming visible
        let lastWidth = wrapper.clientWidth;
        new ResizeObserver(() => {
            if (wrapper.clientWidth !== lastWidth) {
                lastWidth = wrapper.clientWidth;
                scheduleUpdate();
            }
        }).observe(wrapper);

        window.addEventListener('load', scheduleUpdate); // safety net
        scheduleUpdate();
    }

    init();
})();