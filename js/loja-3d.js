/* =========================================================
   CAMISOLA EM 3D (usada por js/loja.js)
   ---------------------------------------------------------
   Dá volume às fotografias da frente e das costas: quanto mais longe
   do contorno, mais saliente. Sem bibliotecas, só WebGL 2.

   const peca = await criarCamisola3D(caixa, { frente, costas, cor });
   peca.estampar(nome, numero);   escreve nas costas
   peca.fixarCostas(true|false);  pára virada para trás
   ========================================================= */

window.criarCamisola3D = async function (caixa, { frente, costas, cor }) {
    const COLUNAS = 96, LINHAS = 128;   // pontos da malha
    const VOLUME = 0.14;                // profundidade de cada lado, em relação à altura
    const VOLTA = 5200;                 // milissegundos de uma volta completa

    const carregar = src => new Promise((resolve, reject) => {
        const img = new Image();
        if (/^https:/.test(src)) img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('imagem não carregou: ' + src.slice(0, 80)));
        img.src = src;
    });
    const [imgFrente, imgCostas] = await Promise.all([carregar(frente), carregar(costas)]);

    const tela = document.createElement('canvas');
    tela.className = 'camisola-3d';
    tela.setAttribute('aria-hidden', 'true');
    const gl = tela.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) throw new Error('sem WebGL 2');

    /* ---------- malha: relevo a partir do contorno da fotografia ---------- */

    // Distância com sinal ao contorno (dentro positiva, fora negativa): o relevo passa por zero
    // mesmo em cima do contorno e as duas metades fecham uma na outra, sem fenda de lado.
    function relevo(img) {
        const F = 4, L = COLUNAS * F, A = LINHAS * F; // calcula com mais detalhe do que a malha
        const c = document.createElement('canvas');
        c.width = L; c.height = A;
        const x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(img, 0, 0, L, A);
        const { data } = x.getImageData(0, 0, L, A);

        function distancias(dentro) {
            const d = new Float32Array(L * A);
            for (let k = 0; k < d.length; k++) d[k] = data[k * 4 + 3] > 127 === dentro ? 1e4 : 0;
            const em = (i, j) => i < 0 || j < 0 || i >= L || j >= A ? (dentro ? 0 : 1e4) : d[j * L + i];
            for (let j = 0; j < A; j++) for (let i = 0; i < L; i++) {
                const k = j * L + i;
                if (d[k]) d[k] = Math.min(d[k], em(i - 1, j) + 1, em(i, j - 1) + 1, em(i - 1, j - 1) + 1.4, em(i + 1, j - 1) + 1.4);
            }
            for (let j = A - 1; j >= 0; j--) for (let i = L - 1; i >= 0; i--) {
                const k = j * L + i;
                if (d[k]) d[k] = Math.min(d[k], em(i + 1, j) + 1, em(i, j + 1) + 1, em(i + 1, j + 1) + 1.4, em(i - 1, j + 1) + 1.4);
            }
            return d;
        }
        const dentro = distancias(true), fora = distancias(false);
        const cheio = L * 0.3;
        let z = new Float32Array(COLUNAS * LINHAS);
        for (let j = 0; j < LINHAS; j++) for (let i = 0; i < COLUNAS; i++) {
            const k = Math.round(j * (A - 1) / (LINHAS - 1)) * L + Math.round(i * (L - 1) / (COLUNAS - 1));
            const sd = dentro[k] - fora[k];
            const t = 1 - Math.min(1, Math.abs(sd) / cheio);
            z[j * COLUNAS + i] = Math.sign(sd) * Math.sqrt(1 - t * t);
        }
        for (let n = 0; n < 4; n++) { // alisa
            const a = z.slice();
            for (let j = 1; j < LINHAS - 1; j++) for (let i = 1; i < COLUNAS - 1; i++) {
                const k = j * COLUNAS + i;
                z[k] = (a[k] * 4 + a[k - 1] + a[k + 1] + a[k - COLUNAS] + a[k + COLUNAS]) / 8;
            }
        }
        // as duas metades sobrepõem-se um pouco, porque os contornos da frente e das costas não são iguais
        return z.map(v => v - 0.1);
    }

    function malha(img) {
        const z = relevo(img);
        const proporcao = img.naturalWidth / img.naturalHeight;
        const v = new Float32Array(COLUNAS * LINHAS * 8);
        const em = (i, j) => z[Math.max(0, Math.min(LINHAS - 1, j)) * COLUNAS + Math.max(0, Math.min(COLUNAS - 1, i))] * VOLUME;
        for (let j = 0; j < LINHAS; j++) for (let i = 0; i < COLUNAS; i++) {
            const s = i / (COLUNAS - 1), t = j / (LINHAS - 1);
            const nx = -(em(i + 1, j) - em(i - 1, j)) * (COLUNAS - 1) / (2 * proporcao);
            const ny = (em(i, j + 1) - em(i, j - 1)) * (LINHAS - 1) / 2;
            const n = Math.hypot(nx, ny, 1);
            v.set([(s - .5) * proporcao, .5 - t, em(i, j), s, t, nx / n, ny / n, 1 / n], (j * COLUNAS + i) * 8);
        }
        return v;
    }

    const indices = [];
    for (let j = 0; j < LINHAS - 1; j++) for (let i = 0; i < COLUNAS - 1; i++) {
        const k = j * COLUNAS + i;
        indices.push(k, k + COLUNAS, k + 1, k + 1, k + COLUNAS, k + COLUNAS + 1);
    }

    /* ---------- WebGL ---------- */

    function sombreador(tipo, codigo) {
        const s = gl.createShader(tipo);
        gl.shaderSource(s, codigo);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        return s;
    }
    const programa = gl.createProgram();
    gl.attachShader(programa, sombreador(gl.VERTEX_SHADER, `#version 300 es
        layout(location=0) in vec3 pos; layout(location=1) in vec2 uv; layout(location=2) in vec3 normal;
        uniform vec2 ang; uniform vec2 escala;
        out vec2 vUv; out vec3 vN;
        vec3 roda(vec3 p) {
            float c = cos(ang.x), s = sin(ang.x);
            p = vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
            c = cos(ang.y); s = sin(ang.y);
            return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z);
        }
        void main() {
            vec3 p = roda(pos);
            float w = 1.0 - p.z / 3.4;
            vUv = uv; vN = roda(normal);
            gl_Position = vec4(p.xy * escala, -p.z * .5, w);
        }`));
    gl.attachShader(programa, sombreador(gl.FRAGMENT_SHADER, `#version 300 es
        precision highp float;
        uniform sampler2D foto; uniform bool contorno; in vec2 vUv; in vec3 vN; out vec4 cor;
        void main() {
            vec4 c = texture(foto, vUv);
            float a = clamp((c.a - .5) / max(fwidth(c.a), .001) + .5, 0.0, 1.0); // contorno nítido em qualquer ângulo
            // 1.ª passagem: só o tecido opaco; 2.ª: só o contorno suavizado, por cima
            if (contorno ? a < .02 || a > .98 : a <= .98) discard;
            vec3 n = normalize(vN);
            float luz = dot(n, normalize(vec3(-.35, .45, 1.0)));
            float tom = clamp(.42 + .66 * luz, .34, 1.12); // de frente fica igual à fotografia
            cor = vec4(min(c.rgb / max(c.a, .01) * tom, 1.0) * a, a);
        }`));
    gl.linkProgram(programa);
    gl.useProgram(programa);
    const uAng = gl.getUniformLocation(programa, 'ang');
    const uContorno = gl.getUniformLocation(programa, 'contorno');
    const uEscala = gl.getUniformLocation(programa, 'escala');

    const ib = gl.createBuffer();
    function lado(img) {
        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, malha(img), gl.STATIC_DRAW);
        [[0, 3, 0], [1, 2, 12], [2, 3, 20]].forEach(([n, tamanho, inicio]) => {
            gl.enableVertexAttribArray(n);
            gl.vertexAttribPointer(n, tamanho, gl.FLOAT, false, 32, inicio);
        });
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
        const l = { vao, textura: gl.createTexture() };
        pintar(l, img);
        return l;
    }
    function pintar(l, fonte) {
        gl.bindTexture(gl.TEXTURE_2D, l.textura);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fonte);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    gl.bindVertexArray(null);
    const ladoFrente = lado(imgFrente), ladoCostas = lado(imgCostas);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    function desenhar() {
        const dpr = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
        const l = Math.round(tela.clientWidth * dpr), a = Math.round(tela.clientHeight * dpr);
        if (!l || !a) return false;
        if (tela.width !== l || tela.height !== a) { tela.width = l; tela.height = a; }
        gl.viewport(0, 0, l, a);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        const e = 2 * .84; // a camisola ocupa 84% da altura
        gl.uniform2f(uEscala, e * a / l, e);
        // o lado que está de costas para nós desenha-se primeiro
        const ordem = Math.cos(angulo) > 0 ? [ladoCostas, ladoFrente] : [ladoFrente, ladoCostas];
        [false, true].forEach(contorno => {
            gl.uniform1i(uContorno, contorno);
            gl.depthMask(!contorno);
            ordem.forEach(x => {
                gl.uniform2f(uAng, angulo + (x === ladoCostas ? Math.PI : 0), inclina);
                gl.bindVertexArray(x.vao);
                gl.bindTexture(gl.TEXTURE_2D, x.textura);
                gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
            });
        });
        gl.depthMask(true); // senão a próxima limpeza não apaga a profundidade
        return true;
    }

    /* ---------- movimento ---------- */

    const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');
    let angulo = 0, inclina = 0, rapidez = 0;
    let dentro = false, preso = false, arrasto = null, pedido = 0, antes = 0;
    const perto = (alvo, de) => de + Math.atan2(Math.sin(alvo - de), Math.cos(alvo - de));

    function passo(agora) {
        const dt = Math.min(50, agora - (antes || agora));
        antes = agora;
        let vivo = !!arrasto;
        if (!arrasto) {
            const aRodar = dentro && !preso && !semMovimento.matches;
            rapidez += ((aRodar ? Math.PI * 2 / VOLTA : 0) - rapidez) * Math.min(1, dt / 220);
            if (aRodar) {
                angulo += rapidez * dt;
                vivo = true;
            } else {
                // volta à frente, ou às costas quando se está a personalizar
                const falta = perto(preso ? Math.PI : 0, angulo) - angulo;
                angulo = semMovimento.matches ? angulo + falta : angulo + falta * Math.min(1, dt / 170);
                vivo = Math.abs(falta) > .002;
            }
            inclina += (0 - inclina) * Math.min(1, dt / 200);
            if (Math.abs(inclina) > .002) vivo = true;
        }
        desenhar();
        pedido = vivo ? requestAnimationFrame(passo) : 0;
        if (!vivo) antes = 0;
    }
    const acordar = () => { if (!pedido) pedido = requestAnimationFrame(passo); };

    caixa.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { dentro = true; acordar(); } });
    caixa.addEventListener('pointerleave', () => { dentro = false; acordar(); });
    tela.addEventListener('pointerdown', e => {
        if (e.button) return;
        arrasto = { x: e.clientX, y: e.clientY, angulo, inclina, andou: 0 };
        tela.setPointerCapture(e.pointerId);
        acordar();
    });
    tela.addEventListener('pointermove', e => {
        if (!arrasto) return;
        const dx = e.clientX - arrasto.x, dy = e.clientY - arrasto.y;
        arrasto.andou = Math.max(arrasto.andou, Math.hypot(dx, dy));
        angulo = arrasto.angulo + dx * .012;
        inclina = Math.max(-.5, Math.min(.5, arrasto.inclina + dy * .006));
    });
    const largar = () => {
        if (!arrasto) return;
        caixa.dataset.arrastou = arrasto.andou > 6 ? 'sim' : ''; // quem trata do clique sabe se foi arrasto
        arrasto = null;
        rapidez = 0;
        acordar();
    };
    tela.addEventListener('pointerup', largar);
    tela.addEventListener('pointercancel', largar);

    caixa.append(tela);
    new ResizeObserver(acordar).observe(tela);
    acordar();

    /* ---------- nome e número nas costas ---------- */

    const folha = document.createElement('canvas');
    folha.width = imgCostas.naturalWidth;
    folha.height = imgCostas.naturalHeight;
    const lapis = folha.getContext('2d');

    return {
        async estampar(nome, numero) {
            await document.fonts.load('100px Sportecs').catch(() => { });
            const k = folha.width / 900;
            lapis.clearRect(0, 0, folha.width, folha.height);
            lapis.drawImage(imgCostas, 0, 0);
            lapis.fillStyle = cor;
            lapis.textAlign = 'center';
            if (nome) {
                let corpo = 150 * k;
                lapis.letterSpacing = 6 * k + 'px';
                lapis.font = `${corpo}px Sportecs, Impact, sans-serif`;
                const largura = lapis.measureText(nome).width;
                if (largura > 470 * k) lapis.font = `${corpo *= 470 * k / largura}px Sportecs, Impact, sans-serif`;
                lapis.fillText(nome, folha.width / 2, 370 * k);
            }
            if (numero) {
                lapis.letterSpacing = '0px';
                lapis.font = `${400 * k}px Sportecs, Impact, sans-serif`;
                lapis.fillText(numero, folha.width / 2, 750 * k);
            }
            pintar(ladoCostas, folha);
            acordar();
        },
        fixarCostas(v) { preso = v; acordar(); }
    };
};
