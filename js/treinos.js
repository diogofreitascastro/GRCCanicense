// ---------------------------------------------------------------
// TREINOS: loads the PDF that is in the "treinos" folder into the iframe
// ---------------------------------------------------------------
(function () {
    const frame = document.querySelector('#treinos-pdf');
    if (!frame) return;

    const link = document.querySelector('#treinos-link'); // optional "open PDF" link
    const api = 'https://api.github.com/repos/diogofreitascastro/GRCCanicense/contents/treinos';
    const CACHE_KEY = 'treinos';
    const MAX_AGE = 36e5; // 1h: a new weekly plan shows up within an hour

    function readCache() {
        try { return JSON.parse(localStorage.getItem(CACHE_KEY)); } catch { return null; }
    }

    async function getLatest() {
        const cached = readCache();
        if (cached && Date.now() - cached.t < MAX_AGE) return cached.file;

        try {
            const res = await fetch(api);
            if (!res.ok) throw new Error(res.status);

            // there is only one PDF in the folder at a time
            const file = (await res.json())
                .map(f => f.name)
                .find(n => /\.pdf$/i.test(n)) || null;

            try { localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), file })); } catch { }
            return file;
        } catch (err) {
            console.warn('treinos.js: não foi possível obter a lista de treinos', err);
            // stale cache is better than nothing
            return cached ? cached.file : null;
        }
    }

    getLatest().then(file => {
        if (!file) {
            const p = document.createElement('p');
            p.textContent = 'Plano de treinos indisponível de momento.';
            frame.replaceWith(p);
            return;
        }

        const url = `treinos/${encodeURIComponent(file)}`; // the file names contain spaces
        frame.src = url;
        if (link) link.href = url;
    });
})();