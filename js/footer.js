const list = document.querySelector('#sponsors');
const api = 'https://api.github.com/repos/diogofreitascastro/GRCCanicense/contents/images/sponsors';

async function loadSponsors() {
    let files;
    try {
        files = JSON.parse(sessionStorage.getItem('sponsors'));
    } catch { }
    if (!files) {
        const res = await fetch(api);
        if (!res.ok) return;
        files = (await res.json()).map(f => f.name);
        sessionStorage.setItem('sponsors', JSON.stringify(files));
    }
    files
        .filter(n => /\.(png|jpe?g|svg|webp)$/i.test(n))
        .forEach(n => {
            const li = document.createElement('li');
            const img = document.createElement('img');
            img.src = `images/sponsors/${encodeURIComponent(n)}`;
            img.alt = n.replace(/\.[^.]+$/, '');
            img.loading = 'lazy';
            li.append(img);
            list.append(li);
        });
}
loadSponsors();