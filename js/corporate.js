(function () {
    'use strict';

    const REPO = 'diogofreitascastro/GRCCanicense';
    const MANIFEST_URL = 'js/corporate.json';
    const IMAGE_REGEX = /\.(png|jpe?g|svg|webp)$/i;

    // Nomes personalizados para o alt (chave = nome do ficheiro sem extensão)
    const ALT_OVERRIDES = {
        // '03_TACOBELL_BLACK': 'Taco Bell',
    };

    // "03_TACOBELL_BLACK.svg" -> "TACOBELL"
    function altFromFilename(name) {
        return name
            .replace(/\.[^.]+$/, '')   // remove extensão
            .replace(/^\d+_/, '')      // remove prefixo "01_"
            .replace(/_CORES$/i, '')   // remove sufixo "_CORES"
            .replace(/[_-]+/g, ' ')
            .trim();
    }

    function getAlt(filename) {
        const key = filename.replace(/\.[^.]+$/, '');
        return ALT_OVERRIDES[key] || altFromFilename(filename);
    }

    function sortNames(files) {
        return files.slice().sort((a, b) =>
            a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
        );
    }

    // Opção 1: manifest gerado por scripts/sponsors.js
    async function loadFromManifest() {
        const res = await fetch(MANIFEST_URL, { cache: 'no-cache' });
        if (!res.ok) throw new Error('Manifest not found: ' + res.status);
        return res.json(); // { principais: [...], outros: [...] }
    }

    // Opção 2: listar a pasta através da API do GitHub
    async function loadFromGitHub(folder) {
        const res = await fetch(
            `https://api.github.com/repos/${REPO}/contents/${folder}`
        );
        if (!res.ok) throw new Error('GitHub API error: ' + res.status);
        const files = await res.json();
        return files.map(f => f.name);
    }

    function render(wrapper, files) {
        const folder = wrapper.dataset.folder.replace(/\/+$/, '');
        const images = sortNames(files.filter(f => IMAGE_REGEX.test(f)));

        wrapper.innerHTML = '';
        images.forEach(file => {
            const img = document.createElement('img');
            img.src = `${folder}/${encodeURIComponent(file)}`;
            img.alt = getAlt(file);
            img.loading = 'lazy';
            wrapper.appendChild(img);
        });
    }

    async function init() {
        const wrappers = document.querySelectorAll('.partners-wrapper[data-folder]');
        if (!wrappers.length) return;

        let manifest = null;
        try {
            manifest = await loadFromManifest();
        } catch (e) {
            console.warn('Manifest (' + MANIFEST_URL + ') não disponível, a usar a API do GitHub.', e);
        }

        for (const wrapper of wrappers) {
            const folder = wrapper.dataset.folder.replace(/\/+$/, '');
            const key = folder.split('/').pop();
            try {
                const files = manifest && manifest[key]
                    ? manifest[key]
                    : await loadFromGitHub(folder);
                render(wrapper, files);
            } catch (e) {
                console.error('Não foi possível carregar os parceiros de', folder, e);
            }
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();