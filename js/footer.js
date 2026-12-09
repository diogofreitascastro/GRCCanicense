(function () {
    const list = document.querySelector('#sponsors');
    if (!list) return; // páginas sem footer de parceiros

    const wrapper = list.parentElement;
    const api = 'https://api.github.com/repos/diogofreitascastro/GRCCanicense/contents/images/sponsors/scroll';

    const SPEED = 40; // pixels per second, raise it to scroll faster

    function startScroll() {
        // if everything already fits, no need to scroll
        if (list.offsetWidth <= wrapper.clientWidth) {
            wrapper.classList.add('is-static');
            return;
        }

        // duplicate the logos so the loop has no gap
        [...list.children].forEach(li => {
            const clone = li.cloneNode(true);
            clone.setAttribute('aria-hidden', 'true');
            list.append(clone);
        });

        // keep the same speed no matter how many logos there are
        const oneLoopWidth = list.offsetWidth / 2;
        wrapper.style.setProperty('--duration', `${oneLoopWidth / SPEED}s`);
        wrapper.classList.add('is-scrolling');
    }

    async function loadSponsors() {
        let files;
        try {
            files = JSON.parse(sessionStorage.getItem('sponsors'));
        } catch { }
        if (!files) {
            const res = await fetch(api);
            if (!res.ok) {
                console.warn('footer.js: não foi possível obter a lista de parceiros (' + res.status + ')');
                return;
            }
            files = (await res.json()).map(f => f.name);
            sessionStorage.setItem('sponsors', JSON.stringify(files));
        }

        const images = files
            .filter(n => /\.(png|jpe?g|svg|webp)$/i.test(n))
            .map(n => {
                const li = document.createElement('li');
                const img = document.createElement('img');
                img.src = `images/sponsors/scroll/${encodeURIComponent(n)}`;
                img.alt = n.replace(/\.[^.]+$/, '');
                li.append(img);
                list.append(li);
                return img;
            });

        // wait for all logos to load, otherwise the widths are wrong when measuring
        await Promise.all(images.map(img =>
            img.complete ? Promise.resolve() : new Promise(r => {
                img.onload = img.onerror = r;
            })
        ));

        startScroll();
    }

    loadSponsors();
})();