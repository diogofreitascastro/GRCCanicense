(function () {
    /* =====================================================================
       LIGAÇÃO AO GOOGLE SHEETS
       Cole entre as aspas o link de cada separador publicado como CSV
       (Ficheiro > Partilhar > Publicar na Web > escolher o separador > CSV).
       Deixe vazio para usar os dados que vêm neste ficheiro.
       ===================================================================== */
    var GOOGLE_SHEETS_JOGADORES = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRcy7ntdv6mYTKInODbZUximfBV8vdWfGyi6aUlRF3UQPPx1o52YaUE-yV9T9pkFw/pub?gid=636727335&single=true&output=csv";
    var GOOGLE_SHEETS_EQUIPA_TECNICA = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRcy7ntdv6mYTKInODbZUximfBV8vdWfGyi6aUlRF3UQPPx1o52YaUE-yV9T9pkFw/pub?gid=1869470110&single=true&output=csv";
    var GOOGLE_SHEETS_EQUIPAMENTOS = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRcy7ntdv6mYTKInODbZUximfBV8vdWfGyi6aUlRF3UQPPx1o52YaUE-yV9T9pkFw/pub?gid=5246139&single=true&output=csv";

    /* Dados de origem (usados se o Google Sheets não estiver ligado ou não responder) */
    var DADOS = { "jogadores": [{ "numero": 1, "nome": "Sérgio Barreto", "costas": "Barreto", "posicao": "Guarda-redes", "completo": "Sérgio André Ornelas Barreto", "nascimento": "30/10/2006", "nacionalidade": "Portugal", "anterior": "União da Bola", "jogos": 7, "golos": 0, "camisola": "Amarela" }, { "numero": 12, "nome": "João Pedro", "costas": "João Pedro", "posicao": "Guarda-redes", "completo": "João Pedro Ornelas Freitas", "nascimento": "26/08/2007", "nacionalidade": "Portugal", "anterior": "GRC Canicense", "jogos": 0, "golos": 0, "camisola": "Verde" }, { "numero": 13, "nome": "Hilário Severim", "costas": "Severim", "posicao": "Guarda-redes", "completo": "Hilário Rúben Jesus Severim", "nascimento": "23/12/1986", "nacionalidade": "Portugal", "anterior": "GRC Canicense", "jogos": 1, "golos": 0, "camisola": "Preta" }, { "numero": 3, "nome": "Diego Barros", "costas": "Diego", "posicao": "Defesa", "completo": "Walter Diego Oliveira Barros", "nascimento": "13/11/1987", "nacionalidade": "Venezuela", "anterior": "União da Bola", "jogos": 3, "golos": 1, "camisola": "Azul" }, { "numero": 4, "nome": "Henrique Vasconcelos", "costas": "Henrique", "posicao": "Defesa", "completo": "Henrique Ismael Santos Vasconcelos", "nascimento": "05/06/2003", "nacionalidade": "Portugal", "anterior": "GRC Canicense", "jogos": 0, "golos": 0, "camisola": "Azul" }, { "numero": 5, "nome": "Flávio Silva", "costas": "Bruno", "posicao": "Defesa", "completo": "Flávio Bruno Gonçalves Silva", "nascimento": "06/04/1982", "nacionalidade": "Portugal", "anterior": "Choupana FC", "jogos": 8, "golos": 0, "camisola": "Azul" }, { "numero": 6, "nome": "Roger Freitas", "costas": "Roger", "posicao": "Defesa", "completo": "Rogério André Rodrigues Freitas", "nascimento": "03/08/1993", "nacionalidade": "Portugal", "anterior": "GRC Canicense", "jogos": 8, "golos": 0, "camisola": "Azul" }, { "numero": 14, "nome": "Paulo Jesus", "costas": "Paulo", "posicao": "Defesa", "completo": "Paulo Roberto Assunção Jesus", "nascimento": "11/05/1998", "nacionalidade": "Portugal", "anterior": "AD Porto da Cruz", "jogos": 6, "golos": 1, "camisola": "Azul" }, { "numero": 15, "nome": "Pedro Abreu", "costas": "Pedro", "posicao": "Defesa", "completo": "Pedro Afonso Moniz Abreu", "nascimento": "26/08/2007", "nacionalidade": "Portugal", "anterior": "GRC Canicense", "jogos": 0, "golos": 0, "camisola": "Azul" }, { "numero": 22, "nome": "Michael Sena", "costas": "Michael", "posicao": "Defesa", "completo": "Michael Pedro Sena de Jesus", "nascimento": "10/07/1999", "nacionalidade": "Portugal", "anterior": "GRC Canicense", "jogos": 8, "golos": 1, "camisola": "Azul" }, { "numero": 25, "nome": "Nélio Barreto", "costas": "Nélio", "posicao": "Defesa", "completo": "Nélio Afonso Nóbrega Barreto", "nascimento": "11/01/2007", "nacionalidade": "Portugal", "anterior": "GRC Canicense", "jogos": 0, "golos": 0, "camisola": "Azul" }, { "numero": 7, "nome": "Rúben Freitas", "costas": "Rúben", "posicao": "Médio", "completo": "Rúben Daniel Quintal Freitas", "nascimento": "27/10/1996", "nacionalidade": "Portugal", "anterior": "GRC Canicense", "jogos": 8, "golos": 1, "camisola": "Azul" }, { "numero": 16, "nome": "Michael Camacho", "costas": "Michael C.", "posicao": "Médio", "completo": "Michael Pires Camacho", "nascimento": "15/05/1990", "nacionalidade": "França", "anterior": "GRC Canicense", "jogos": 4, "golos": 2, "camisola": "Azul" }, { "numero": 17, "nome": "Francisco Faria", "costas": "Faria", "posicao": "Médio", "completo": "Francisco José Sousa Faria", "nascimento": "08/07/2002", "nacionalidade": "Portugal", "anterior": "Sem clube", "jogos": 7, "golos": 0, "camisola": "Azul" }, { "numero": 19, "nome": "Luís Jesus", "costas": "Luís", "posicao": "Médio", "completo": "Luís Afonso Araújo De Jesus", "nascimento": "28/08/2008", "nacionalidade": "Portugal", "anterior": "GRC Canicense", "jogos": 4, "golos": 0, "camisola": "Azul" }, { "numero": 19, "nome": "Rafa Vieira", "costas": "Rafa", "posicao": "Médio", "completo": "João Rafael Rodrigues Vieira", "nascimento": "10/01/2004", "nacionalidade": "Portugal", "anterior": "Pontassolense", "jogos": 4, "golos": 1, "camisola": "Azul" }, { "numero": 20, "nome": "Dani Rodrigues", "costas": "Dani", "posicao": "Médio", "completo": "Pedro Daniel Anjo Rodrigues", "nascimento": "28/06/1997", "nacionalidade": "Portugal", "anterior": "GRC Canicense", "jogos": 3, "golos": 0, "camisola": "Azul" }, { "numero": 21, "nome": "Alexandre Basílio", "costas": "Basílio", "posicao": "Médio", "completo": "Alexandre Gouveia Basílio", "nascimento": "30/05/2000", "nacionalidade": "Portugal", "anterior": "Choupana FC", "jogos": 7, "golos": 4, "camisola": "Azul" }, { "numero": 23, "nome": "Afonso Fortes", "costas": "Fortes", "posicao": "Médio", "completo": "Afonso José Abreu Fortes", "nascimento": "12/04/2004", "nacionalidade": "Portugal", "anterior": "GRC Canicense", "jogos": 0, "golos": 0, "camisola": "Azul" }, { "numero": 24, "nome": "Tiago Andrade", "costas": "Tiago", "posicao": "Médio", "completo": "Tiago Delgado Andrade", "nascimento": "07/04/2001", "nacionalidade": "Portugal", "anterior": "1º Maio Funchal", "jogos": 7, "golos": 0, "camisola": "Azul" }, { "numero": 28, "nome": "Nando Cruz", "costas": "Nando", "posicao": "Médio", "completo": "Fernando José Andrade Cruz", "nascimento": "20/01/2005", "nacionalidade": "Portugal", "anterior": "Juventude de Gaula", "jogos": 5, "golos": 0, "camisola": "Azul" }, { "numero": 8, "nome": "Francisco Neves", "costas": "Francisco", "posicao": "Avançado", "completo": "Francisco José Mala Neves", "nascimento": "18/09/2002", "nacionalidade": "Portugal", "anterior": "1º Maio Funchal", "jogos": 7, "golos": 0, "camisola": "Azul" }, { "numero": 9, "nome": "Tony Coelho", "costas": "Tony", "posicao": "Avançado", "completo": "António José Coelho Andrade", "nascimento": "18/10/1988", "nacionalidade": "Portugal", "anterior": "Choupana FC", "jogos": 8, "golos": 1, "camisola": "Azul" }, { "numero": 10, "nome": "Pedro Marques", "costas": "Marques", "posicao": "Avançado", "completo": "Pedro Alexandre Fournier Marques", "nascimento": "27/06/2005", "nacionalidade": "Portugal", "anterior": "GRC Canicense", "jogos": 5, "golos": 2, "camisola": "Azul" }, { "numero": 11, "nome": "Bernardo Araújo", "costas": "Bernardo", "posicao": "Avançado", "completo": "Manuel Bernardo Rodrigues Araújo", "nascimento": "12/12/2000", "nacionalidade": "Portugal", "anterior": "GRC Canicense", "jogos": 4, "golos": 2, "camisola": "Azul" }, { "numero": 18, "nome": "Júlio Jacinto", "costas": "Júlio", "posicao": "Avançado", "completo": "José Júlio Luís Jacinto", "nascimento": "13/08/1985", "nacionalidade": "Portugal", "anterior": "Santacruzense", "jogos": 8, "golos": 2, "camisola": "Azul" }], "equipa": [{ "nome": "Nuno Quintal", "iniciais": "", "funcao": "Treinador", "polo": "Branco", "nacionalidade": "Portugal", "epocas": 1 }, { "nome": "Orlando Teixeira", "iniciais": "", "funcao": "Treinador adjunto", "polo": "Branco", "nacionalidade": "Portugal", "epocas": 1 }, { "nome": "Francisco Jorge", "iniciais": "", "funcao": "Treinador adjunto", "polo": "Azul", "nacionalidade": "Santa Cruz", "epocas": 3 }, { "nome": "Jorge Cabral", "iniciais": "", "funcao": "Treinador de guarda-redes", "polo": "Azul", "nacionalidade": "Portugal", "epocas": 4 }, { "nome": "Vitor Silva", "iniciais": "", "funcao": "Diretor desportivo", "polo": "Branco", "nacionalidade": "Portugal", "epocas": 3 }, { "nome": "Paulo Quintal", "iniciais": "", "funcao": "Massagista", "polo": "Azul", "nacionalidade": "Portugal", "epocas": 40 }, { "nome": "Rina Rannaly", "iniciais": "", "funcao": "Técnica de equipamentos", "polo": "Azul", "nacionalidade": "Itália", "epocas": 5 }] };

    var raiz = document.currentScript ? document.currentScript.previousElementSibling : null;
    if (!raiz || !raiz.classList.contains('plantel-cc')) raiz = document.querySelector('.plantel-cc');
    if (!raiz) { console.error('plantel-cc: elemento .plantel-cc não encontrado'); return; }
    var alvo = raiz.querySelector('.cc-conteudo');
    if (!alvo) { console.error('plantel-cc: elemento .cc-conteudo não encontrado'); return; }

    /* normaliza: sem acentos, sem º/°, minúsculas */
    function norm(s) {
        return (s == null ? '' : String(s)).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u00ba\u00b0]/g, '').trim().toLowerCase();
    }
    function esc(s) { return (s == null ? '' : String(s)).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function dois(v) { if (v === null || v === undefined) return '–'; v = String(v).trim(); if (v === '') return '–'; var n = parseInt(v, 10); return isNaN(n) ? esc(v) : (n < 10 && n >= 0 ? '0' + n : '' + n); }
    function iniciais(nome) { return nome.split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); }
    function duasLinhas(nome) { var p = nome.trim().split(/\s+/); return p.length > 1 ? esc(p[0]) + '<br>' + esc(p.slice(1).join(' ')) : esc(nome); }
    function funcaoLinhas(f) {
        f = (f || '').trim(); if (f.indexOf('|') >= 0) return f.split('|').map(esc).join('<br>');
        var p = f.split(/\s+/); if (p.length < 2 || f.length <= 11) return esc(f); return esc(p.slice(0, -1).join(' ')) + '<br>' + esc(p[p.length - 1]);
    }

    var BANDEIRAS = {
        'portugal': 'pt', 'venezuela': 've', 'franca': 'fr', 'italia': 'it', 'madeira': 'ma', 'santa cruz': 'sc', 'espanha': 'es', 'alemanha': 'de', 'ucrania': 'ua',
        'paises baixos': 'nl', 'holanda': 'nl', 'belgica': 'be', 'irlanda': 'ie', 'brasil': 'br', 'angola': 'ao', 'cabo verde': 'cv', 'guine-bissau': 'gw', 'guine bissau': 'gw',
        'inglaterra': 'gb', 'reino unido': 'gb', 'estados unidos': 'us', 'eua': 'us', 'suica': 'ch'
    };
    function bandeira(nac) {
        nac = (nac || 'Portugal').trim(); var c = BANDEIRAS[norm(nac)];
        return c ? '<span class="cc-band cc-band-' + c + '" role="img" aria-label="' + esc(nac) + '" title="' + esc(nac) + '"></span>'
            : '<span class="cc-band-txt">' + esc(nac) + '</span>';
    }

    var POS = [{ k: 'guarda-redes', t: 'Guarda-redes', a: ['guarda-redes', 'guarda redes', 'gr', 'guarda-redes '] }, { k: 'defesa', t: 'Defesas', a: ['defesa', 'defesas', 'df'] },
    { k: 'medio', t: 'Médios', a: ['medio', 'medios', 'md'] }, { k: 'avancado', t: 'Avançados', a: ['avancado', 'avancados', 'av'] }];
    function posKey(p) { var n = norm(p); for (var i = 0; i < POS.length; i++) if (POS[i].a.indexOf(n) >= 0) return POS[i].k; return n || 'outros'; }
    var KIT = { 'azul': '', 'amarela': 'amarelo', 'amarelo': 'amarelo', 'verde': 'verde', 'preta': 'preto', 'preto': 'preto' };
    var EQUIP = {};  /* equipamentos vindos do separador "Equipamentos" */
    function url(u) { u = (u || '').trim(); return /^https?:\/\//i.test(u) ? u.replace(/["'()\\]/g, encodeURIComponent) : ''; }
    function corTexto(c) { c = (c || ''); var n = norm(c); if (!n) return ''; if (n === 'preto' || n === 'preta') return '#111'; if (n === 'branco' || n === 'branca') return '#fff'; return /^#?[0-9a-f]{3,6}$/i.test(c.trim()) ? (c.trim()[0] == '#' ? '' : '#') + c.trim() : esc(c); }

    function data(s) {
        s = (s || '').trim(); var m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/); if (m) { var dd = +m[1], mm = +m[2]; if (mm > 12 && dd <= 12) { var x = dd; dd = mm; mm = x; } return [+m[3], mm, dd]; }
        m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return [+m[1], +m[2], +m[3]]; return null;
    }
    function idade(d) { if (!d) return ''; var h = new Date(), a = h.getFullYear() - d[0]; if (h.getMonth() + 1 < d[1] || (h.getMonth() + 1 == d[1] && h.getDate() < d[2])) a--; return a + ' anos'; }
    function dataTxt(d, orig) { if (!d) return esc(orig || '–'); return (d[2] < 10 ? '0' : '') + d[2] + '/' + (d[1] < 10 ? '0' : '') + d[1] + '/' + d[0]; }

    function cartaoJogador(j) {
        var nome = (j.nome || '').trim(), num = (j.numero == null ? '' : String(j.numero).trim()), pos = (j.posicao || '').trim();
        var costas = ((j.costas || '').trim() || nome.split(/\s+/).pop()).toUpperCase();
        var kn = norm(j.camisola), kit = KIT[kn]; kit = kit ? ' cc-kit-' + kit : '';
        var eqp = EQUIP['camisola:' + kn] || {}, sf = url(eqp.frente), sb = url(eqp.tras), ct = corTexto(eqp.cor);
        var stF = sf ? ' style="background-image:url(\'' + sf + '\')"' : '', stB = (sb || ct) ? ' style="' + (sb ? 'background-image:url(\'' + sb + '\');' : '') + (ct ? 'color:' + ct : '') + '"' : '';
        var d = data(j.nascimento);
        return '<article class="cc-card' + kit + '" tabindex="0" data-jogador="' + esc(nome) + '">' +
            '<div class="cc-camisola"><div class="cc-rodar"><div class="cc-lado cc-frente"' + stF + '></div><div class="cc-lado cc-tras"' + stB + '><span class="cc-tn">' + esc(costas) + '</span><span class="cc-tnum">' + esc(num) + '</span></div></div></div>' +
            '<div class="cc-txt"><div class="cc-n">' + esc(num) + '</div><div class="cc-traco"></div><h4 class="cc-nome">' + duasLinhas(nome) + '</h4><div class="cc-pos">' + esc(pos) + '</div>' + bandeira(j.nacionalidade) + '</div>' +
            '<div class="cc-stats"><div><span class="cc-v cc-jogos">' + dois(j.jogos) + '</span><span class="cc-l">Jogos</span></div><div><span class="cc-v cc-golos">' + dois(j.golos) + '</span><span class="cc-l">Golos</span></div></div>' +
            '<button type="button" class="cc-bio-btn" aria-expanded="false">Biografia <span class="cc-seta" aria-hidden="true">→</span></button>' +
            '<div class="cc-bio" aria-hidden="true"><div class="cc-bio-n">' + esc(num) + '</div><div class="cc-bio-nome">' + esc(nome) + '</div><div class="cc-dpos">' + esc(pos) + '</div><dl>' +
            '<div><dt>Nome completo</dt><dd>' + esc(j.completo || nome) + '</dd></div>' +
            '<div><dt>Nascimento</dt><dd>' + dataTxt(d, j.nascimento) + '</dd></div>' +
            (d ? '<div><dt>Idade</dt><dd>' + idade(d) + '</dd></div>' : '') +
            '<div><dt>Nacionalidade</dt><dd>' + esc(j.nacionalidade || 'Portugal') + '</dd></div>' +
            '<div><dt>Clube anterior</dt><dd>' + esc(j.anterior || 'GRC Canicense') + '</dd></div>' +
            '</dl><button type="button" class="cc-bio-fechar"><span aria-hidden="true">←</span> Voltar</button></div></article>';
    }
    function cartaoEquipa(e) {
        var nome = (e.nome || '').trim(), ini = ((e.iniciais || '').trim() || iniciais(nome)).toUpperCase();
        var pn = norm(e.polo), eqp = EQUIP['polo:' + pn] || {}, pf = url(eqp.frente), p34 = url(eqp.tras), pc = corTexto(eqp.cor);
        var polo = (pn === 'branco' || pc === '#111') ? 'branco' : 'azul';
        var stPF = pf ? ' style="background-image:url(\'' + pf + '\')"' : '', stP34 = (p34 || pf) ? ' style="background-image:url(\'' + (p34 || pf) + '\')"' : '', stI = pc ? ' style="color:' + pc + '"' : '';
        var ep = e.epocas == null ? '' : String(e.epocas).trim(), epn = parseInt(ep, 10);
        return '<article class="cc-card cc-sem-num" tabindex="0" data-jogador="' + esc(nome) + '">' +
            '<div class="cc-polo cc-polo-' + polo + '" aria-hidden="true"><div class="cc-pv cc-pv-f"' + stPF + '><span class="cc-p-ini"' + stI + '>' + esc(ini) + '</span><span class="cc-p-emb"></span></div><div class="cc-pv cc-pv-34"' + stP34 + '><span class="cc-p-ini"' + stI + '>' + esc(ini) + '</span><span class="cc-p-emb"></span></div></div>' +
            '<div class="cc-txt"><div class="cc-n">' + esc(ini) + '</div><div class="cc-traco"></div><h4 class="cc-nome">' + duasLinhas(nome) + '</h4><div class="cc-pos">' + funcaoLinhas(e.funcao) + '</div>' + bandeira(e.nacionalidade) + '</div>' +
            (ep !== '' ? '<div class="cc-epocas"><span class="cc-v">' + dois(ep) + '</span><span class="cc-l">' + (epn === 1 ? 'Época' : 'Épocas') + ' no clube</span></div>' : '') +
            '</article>';
    }
    function grelha(titulo, html) { return '<h3 class="cc-sec">' + esc(titulo) + '</h3><div class="cc-grid">' + html + '</div>'; }

    function desenhar(d) {
        var grupos = {}, ordem = POS.map(function (p) { return p.k; });
        (d.jogadores || []).forEach(function (j) { if (!(j.nome || '').trim()) return; var k = posKey(j.posicao); if (!grupos[k]) { grupos[k] = []; if (ordem.indexOf(k) < 0) ordem.push(k); } grupos[k].push(j); });
        var html = '';
        ordem.forEach(function (k) { if (!grupos[k]) return; var p = POS.filter(function (x) { return x.k === k; })[0]; html += grelha(p ? p.t : grupos[k][0].posicao, grupos[k].map(cartaoJogador).join('')); });
        var eq = (d.equipa || []).filter(function (e) { return (e.nome || '').trim(); });
        if (eq.length) html += grelha('Equipa Técnica', eq.map(cartaoEquipa).join(''));
        alvo.innerHTML = html;
    }

    /* interação: rato, teclado e toque */
    function fecharBio(c) { c.classList.remove('bio-aberta'); var b = c.querySelector('.cc-bio-btn'); if (b) b.setAttribute('aria-expanded', 'false'); var p = c.querySelector('.cc-bio'); if (p) p.setAttribute('aria-hidden', 'true'); }
    alvo.addEventListener('click', function (ev) {
        var c = ev.target.closest('.cc-card'); if (!c) return;
        if (ev.target.closest('.cc-bio-fechar')) { ev.stopPropagation(); fecharBio(c); return; }
        if (ev.target.closest('.cc-bio-btn')) { ev.stopPropagation(); c.classList.add('bio-aberta'); ev.target.closest('.cc-bio-btn').setAttribute('aria-expanded', 'true'); c.querySelector('.cc-bio').setAttribute('aria-hidden', 'false'); return; }
        if (ev.target.closest('.cc-bio')) return;
        var on = c.classList.contains('ativo');
        alvo.querySelectorAll('.cc-card.ativo,.cc-card.bio-aberta').forEach(function (x) { x.classList.remove('ativo'); fecharBio(x); });
        if (!on) c.classList.add('ativo');
    });
    alvo.addEventListener('mouseout', function (ev) { var c = ev.target.closest('.cc-card'); if (c && !c.contains(ev.relatedTarget) && !c.classList.contains('ativo')) fecharBio(c); });

    /* leitura do Google Sheets */
    function parseCSV(txt) {
        txt = txt.replace(/^\uFEFF/, '');
        var rows = [], row = [], cell = '', q = false; for (var i = 0; i < txt.length; i++) {
            var ch = txt[i];
            if (q) { if (ch == '"') { if (txt[i + 1] == '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
            else if (ch == '"') q = true; else if (ch == ',') { row.push(cell); cell = ''; }
            else if (ch == '\n') { row.push(cell); rows.push(row); row = []; cell = ''; } else if (ch != '\r') cell += ch;
        }
        if (cell || row.length) { row.push(cell); rows.push(row); } return rows;
    }
    /* aliases já normalizados (sem acentos, sem º/°, minúsculas) */
    var COLS = {
        numero: ['numero', 'n', 'no', 'n.o', 'camisola numero'], nome: ['nome', 'jogador', 'nome no plantel'], costas: ['nome nas costas', 'costas'], posicao: ['posicao'],
        completo: ['nome completo'], nascimento: ['data de nascimento', 'nascimento'], nacionalidade: ['nacionalidade', 'pais', 'bandeira'], anterior: ['clube anterior'],
        jogos: ['jogos'], golos: ['golos'], camisola: ['camisola', 'equipamento'], iniciais: ['iniciais'], funcao: ['funcao', 'cargo'], polo: ['polo'], epocas: ['epocas no clube', 'epocas'],
        tipo: ['tipo'], frente: ['imagem frente (link)', 'imagem frente', 'frente (link)', 'frente'],
        tras: ['imagem costas ou 3/4 (link)', 'imagem costas (link)', 'imagem costas', 'imagem 3/4 (link)'],
        cor: ['cor do texto', 'cor do texto nas costas', 'cor das iniciais']
    };
    function objetos(txt) {
        var rows = parseCSV(txt); if (rows.length < 2) return null; var h = rows[0].map(norm), idx = {};
        Object.keys(COLS).forEach(function (k) { for (var i = 0; i < h.length; i++) if (COLS[k].indexOf(h[i]) >= 0) { idx[k] = i; break; } });
        if (idx.nome == null) { console.warn('plantel-cc: separador sem coluna "Nome". Cabeçalhos:', rows[0]); return null; }
        return rows.slice(1).map(function (r) { var o = {}; Object.keys(idx).forEach(function (k) { o[k] = r[idx[k]]; }); return o; }).filter(function (o) { return (o.nome || '').trim(); });
    }
    function buscar(u) {
        return u ? fetch(u + (u.indexOf('?') < 0 ? '?' : '&') + 't=' + Date.now())
            .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
            .then(objetos)
            .catch(function (e) { console.warn('plantel-cc: falha ao ler Google Sheets', u, e); return null; })
            : Promise.resolve(null);
    }

    desenhar(DADOS);
    if (GOOGLE_SHEETS_JOGADORES || GOOGLE_SHEETS_EQUIPA_TECNICA || GOOGLE_SHEETS_EQUIPAMENTOS) {
        Promise.all([buscar(GOOGLE_SHEETS_JOGADORES), buscar(GOOGLE_SHEETS_EQUIPA_TECNICA), buscar(GOOGLE_SHEETS_EQUIPAMENTOS)]).then(function (r) {
            if (!r[0] && !r[1] && !r[2]) return;
            if (r[2]) r[2].forEach(function (e) { EQUIP[(norm(e.tipo).indexOf('polo') === 0 ? 'polo:' : 'camisola:') + norm(e.nome)] = e; });
            desenhar({ jogadores: r[0] && r[0].length ? r[0] : DADOS.jogadores, equipa: r[1] && r[1].length ? r[1] : DADOS.equipa });
        });
    }
})();

/* =====================================================================
   DROPDOWN DAS SECÇÕES + BACK TO TOP (com scroll suave feito por JS)
   ===================================================================== */
document.addEventListener('DOMContentLoaded', function () {

    // --- scroll suave por JS (não depende do CSS scroll-behavior) ---
    function scrollSuave(destino, duracao) {
        duracao = duracao || 600;
        var inicio = window.scrollY;
        var distancia = destino - inicio;
        var t0 = null;

        function easing(t) {
            return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        }

        function passo(ts) {
            if (!t0) t0 = ts;
            var p = Math.min((ts - t0) / duracao, 1);
            window.scrollTo({ top: inicio + distancia * easing(p), behavior: 'instant' });
            if (p < 1) requestAnimationFrame(passo);
        }

        requestAnimationFrame(passo);
    }

    // --- dropdown das secções ---
    var menu = document.getElementById('section-menu');
    var toggle = document.querySelector('.section-dropdown__toggle');

    if (menu && toggle) {

        // gerar as ligações a partir dos h2 (ignora "Seniores" e "Plantel ...")
        document.querySelectorAll('h2').forEach(function (h2) {
            var texto = h2.textContent.trim();
            if (texto === 'Seniores' || texto.indexOf('Plantel') === 0) return;

            if (!h2.id) {
                h2.id = texto.toLowerCase()
                    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
                    .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            }

            var a = document.createElement('a');
            a.href = '#' + h2.id;
            a.textContent = texto;
            menu.appendChild(a);
        });

        // abrir/fechar
        function fechar() {
            menu.hidden = true;
            toggle.setAttribute('aria-expanded', 'false');
        }

        toggle.addEventListener('click', function () {
            var aberto = toggle.getAttribute('aria-expanded') === 'true';
            menu.hidden = aberto;
            toggle.setAttribute('aria-expanded', String(!aberto));
        });

        // clicar numa ligação: scroll suave até à secção e fechar o menu
        menu.addEventListener('click', function (e) {
            var a = e.target.closest('a[href^="#"]');
            if (!a) return;

            var alvo = document.getElementById(a.getAttribute('href').slice(1));
            if (alvo) {
                e.preventDefault();
                var margem = parseInt(getComputedStyle(alvo).scrollMarginTop, 10) || 0;
                var y = alvo.getBoundingClientRect().top + window.scrollY - margem;
                scrollSuave(y);
                history.replaceState(null, '', '#' + alvo.id);
            }

            fechar();
        });

        document.addEventListener('click', function (e) {
            if (!e.target.closest('.section-dropdown')) fechar();
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') fechar();
        });
    }

    // --- botão Back to top ---
    var btn = document.getElementById('back-to-top');
    if (btn) {
        function atualizar() {
            btn.classList.toggle('is-visible', window.scrollY > 300);
        }

        window.addEventListener('scroll', atualizar, { passive: true });
        atualizar();

        btn.addEventListener('click', function () {
            scrollSuave(0);
        });
    }
});