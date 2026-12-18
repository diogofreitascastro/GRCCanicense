// o brasão só sai quando a página, as fontes, os dados registados e as imagens à vista estão prontos
(function () {
    const pendentes = [];

    // as páginas registam aqui o que ainda falta (ex.: o fetch da Google Sheet)
    window.loadingEsperar = function (promessa) {
        pendentes.push(Promise.resolve(promessa).catch(() => { }));
    };

    function imagensAVista() {
        const altura = window.innerHeight;
        return [...document.images].filter(img => {
            const r = img.getBoundingClientRect();
            return r.bottom > 0 && r.top < altura && r.width > 0;
        });
    }

    async function tirarEntrada() {
        const entrada = document.getElementById('loja-carrega');
        if (!entrada || entrada.classList.contains('sai')) return;
        entrada.classList.add('sai');
        setTimeout(() => entrada.remove(), 600);
    }
    window.loadingTirar = tirarEntrada;

    const pronta = new Promise(r => {
        if (document.readyState === 'complete') r();
        else window.addEventListener('load', r, { once: true });
    });

    Promise.race([
        (async () => {
            await pronta;
            await document.fonts.ready;
            // espera pelos dados que as páginas registaram (podem ser registados até ao load)
            await Promise.all(pendentes);
            // espera 1 frame para o conteúdo ser desenhado e depois pelas imagens à vista
            await new Promise(r => requestAnimationFrame(r));
            await Promise.all(imagensAVista().map(i => i.decode().catch(() => { })));
        })(),
        new Promise(r => setTimeout(r, 8000)) // limite: uma coisa lenta não prende a página
    ]).then(tirarEntrada);
})();