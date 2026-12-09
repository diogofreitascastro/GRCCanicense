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
        wrapper.classList.remove('is-scrolling', 'is-static');
        wrapper.style.removeProperty('--duration');

        const available = wrapper.clientWidth;
        const needed = list.offsetWidth;
        if (!available || !needed) return; // hidden or not laid out yet, the observer will call us again

        if (needed <= available) {
            wrapper.classList.add('is-static');
            return;
        }

        [...list.children].forEach(li => {
            const clone = li.cloneNode(true);
            clone.setAttribute('aria-hidden', 'true');
            clone.dataset.clone = '';
            list.append(clone);
        });

        wrapper.style.setProperty('--duration', `${needed / SPEED}s`);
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