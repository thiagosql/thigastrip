/* Thigas Trip: mapa de raspar da página inicial.
   Os países onde ainda não fui ficam cobertos de marrom claro, como a tinta de uma raspadinha.
   Os que já visitei aparecem raspados, cada um de uma cor. No Brasil, cada estado é raspado
   separadamente, em tons de verde. O mapa é desenhado em canvas, que é leve para o navegador.
   Embaixo, as bandeiras de todos os países por continente e as dos estados brasileiros. */
(function () {
  'use strict';
  const D = T.dados;
  const esc = T.esc;
  const G = window.THIGAS_GEO;
  const caixa = document.getElementById('raspadinha');
  if (!caixa || !G || !G.mundo || !G.estadosBR || !window.d3 || !window.topojson) return;

  // ---------- cores ----------
  const CAPA = { base: '#cdb9a5', claro: '#e8d9c8', escuro: '#bfa288', divisa: 'rgba(122, 92, 66, .5)', costa: 'rgba(122, 92, 66, .38)', nome: 'rgba(104, 78, 56, .78)' };
  const GELO = '#dde7e8';
  const CORES = ['#5b9bc9', '#e8b44a', '#d4708f', '#8576c4', '#45a99c', '#ee9555', '#f2a99a', '#3a86a3', '#b0679c', '#8fc0de', '#cdbd55', '#c45f7f'];
  const VERDES = ['#79a35a', '#55864a', '#a5c27a', '#5f9a72', '#b9cd85', '#4a7a3c', '#8fb560', '#6d9150'];
  const CONTINENTES = [['AM', 'Américas'], ['EU', 'Europa'], ['AF', 'África'], ['AS', 'Ásia'], ['OC', 'Oceania']];
  const NOME_CONT = Object.fromEntries(CONTINENTES);
  const bandeiraPais = a2 => T.arq(`assets/bandeiras/paises/${a2.toLowerCase()}.svg`);
  const bandeiraUF = sigla => T.arq(`assets/bandeiras/estados/${sigla.toLowerCase()}.svg`);
  const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const v = T.visitas();
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const parecida = (a, b) => { const x = rgb(a), y = rgb(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) < 100; };

  // ---------- geometria ----------
  const geoms = G.mundo.objects.countries.geometries;
  const paises = topojson.feature(G.mundo, G.mundo.objects.countries).features;
  const vizinhos = topojson.neighbors(geoms);
  const indice = new Map(paises.map((f, i) => [f.id, i]));
  const ufs = topojson.feature(G.estadosBR, G.estadosBR.objects.estados).features;
  const vizinhosUF = topojson.neighbors(G.estadosBR.objects.estados.geometries);
  const siglaUF = f => (T.UF[+f.id] || [''])[0];
  const malhaPaises = topojson.mesh(G.mundo, G.mundo.objects.countries, (a, b) => a !== b);
  const costa = topojson.mesh(G.mundo, G.mundo.objects.countries, (a, b) => a === b);
  const malhaUF = topojson.mesh(G.estadosBR, G.estadosBR.objects.estados, (a, b) => a !== b);
  const terraSemGelo = paises.filter(f => f.id !== 'AQ');

  const visitados = new Set(v.paises.keys());
  const queroIr = new Set(v.quero);
  const ufVisitada = f => v.ufs.has(+f.id);
  const gelo = f => f.id === 'GL' && !visitados.has(f.id);

  // cada país com uma cor diferente; vizinhos nunca com cores parecidas
  function escolher(paleta, chave, viz, usadas) {
    const ini = T.hash(chave) % paleta.length;
    const ordem = paleta.map((_, k) => paleta[(ini + k) % paleta.length]);
    const longe = c => ![...viz].some(o => parecida(c, o));
    return ordem.find(c => !usadas.some(u => parecida(c, u)) && longe(c)) || ordem.find(c => !usadas.includes(c) && longe(c)) || ordem.find(longe) || ordem[0];
  }
  const corPais = new Map(), usadas = [];
  [...visitados].filter(a2 => a2 !== 'BR' && indice.has(a2)).sort().forEach(a2 => {
    const viz = new Set((vizinhos[indice.get(a2)] || []).map(k => corPais.get(paises[k].id)).filter(Boolean));
    const cor = escolher(CORES, a2, viz, usadas);
    corPais.set(a2, cor); usadas.push(cor);
  });
  const corUF = new Map(), usadasUF = [];
  ufs.forEach((f, i) => {
    if (!ufVisitada(f)) return;
    const viz = new Set((vizinhosUF[i] || []).map(k => corUF.get(+ufs[k].id)).filter(Boolean));
    const cor = escolher(VERDES, siglaUF(f), viz, usadasUF);
    corUF.set(+f.id, cor); usadasUF.push(cor);
  });

  // unidades que podem ser apontadas: países e, por cima do Brasil, os estados
  const unidades = [
    ...paises.filter(f => f.id !== 'AQ').map(f => ({ tipo: 'pais', id: f.id, f, cor: visitados.has(f.id) && f.id !== 'BR' ? corPais.get(f.id) : null })),
    ...ufs.map(f => ({ tipo: 'estado', id: siglaUF(f), f, cor: ufVisitada(f) ? corUF.get(+f.id) : null }))
  ];
  unidades.forEach((u, i) => { u.n = i + 1; });
  const raspaveis = unidades.filter(u => u.cor);

  // projeção de Miller, a dos pôsteres de parede
  function millerBruta(l, p) { return [l, 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * p))]; }
  millerBruta.invert = (x, y) => [x, 2.5 * Math.atan(Math.exp(0.8 * y)) - 0.625 * Math.PI];

  // maior pedaço de um país (para o nome não cair numa ilha)
  function principal(f) {
    if (f.geometry.type !== 'MultiPolygon') return f;
    let melhor = null, area = -1;
    f.geometry.coordinates.forEach(c => {
      const g = { type: 'Feature', geometry: { type: 'Polygon', coordinates: c } };
      const a = d3.geoArea(g);
      if (a > area) { area = a; melhor = g; }
    });
    return melhor;
  }
  const principais = new Map(terraSemGelo.map(f => [f.id, principal(f)]));

  // textura da tinta (um ladrilho pequeno de pontinhos, gerado uma vez)
  const grao = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 96;
    const x = c.getContext('2d');
    let s = 20261221;
    const r = () => (s = Math.imul(s ^ (s >>> 15), 2246822519) >>> 0) / 4294967296;
    for (let i = 0; i < 900; i++) {
      x.fillStyle = `rgba(110, 82, 58, ${0.03 + r() * 0.05})`;
      x.fillRect(r() * 96, r() * 96, 1 + r() * 1.2, 1 + r() * 1.2);
    }
    return c;
  })();

  // ---------- canvas ----------
  const elMapa = document.getElementById('rasp-mapa');
  elMapa.setAttribute('role', 'img');
  elMapa.setAttribute('aria-label', `Mapa de raspar: ${visitados.size} países raspados, cada um de uma cor. Os outros continuam cobertos.`);
  const novoCanvas = classe => { const c = document.createElement('canvas'); c.className = classe; elMapa.appendChild(c); return c; };
  const cvBase = novoCanvas('rasp-base'), cvCapa = novoCanvas('rasp-capa'), cvRealce = novoCanvas('rasp-realce');
  const cvPick = document.createElement('canvas');
  let W = 0, H = 0, dpr = 1, proj, caminho, P2 = new Map(), animando = false;

  function preparar() {
    W = Math.round(elMapa.clientWidth || 1000);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    proj = d3.geoProjection(millerBruta).rotate([-10, 0]).precision(0.3);
    proj.fitWidth(W - 4, { type: 'FeatureCollection', features: terraSemGelo });
    caminho = d3.geoPath(proj);
    const [[, y0], [, y1]] = caminho.bounds({ type: 'FeatureCollection', features: terraSemGelo });
    H = Math.round(y1 - y0 + 8);
    proj.translate([proj.translate()[0] + 2, proj.translate()[1] - y0 + 4]);
    caminho = d3.geoPath(proj);
    elMapa.style.height = H + 'px';
    [cvBase, cvCapa, cvRealce].forEach(c => { c.width = W * dpr; c.height = H * dpr; c.style.width = W + 'px'; c.style.height = H + 'px'; });
    cvPick.width = W; cvPick.height = H;
    P2 = new Map(unidades.map(u => [u.n, new Path2D(caminho(u.f) || '')]));
  }

  function pintarCapa(ctx, desenhar) {
    // tinta fosca: cor lisa, sem brilho; só um grão bem leve, como papel
    ctx.save();
    ctx.fillStyle = CAPA.base;
    desenhar();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = ctx.createPattern(grao, 'repeat'); ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function desenharBase() {
    const ctx = cvBase.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // terra coberta (inclusive o Brasil inteiro, os estados raspados vêm por cima)
    pintarCapa(ctx, () => unidades.forEach(u => { if (u.tipo === 'pais' && !u.cor && !gelo(u.f)) ctx.fill(P2.get(u.n)); }));
    ctx.fillStyle = GELO;
    unidades.forEach(u => { if (u.tipo === 'pais' && gelo(u.f)) ctx.fill(P2.get(u.n)); });
    raspaveis.forEach(u => { ctx.fillStyle = u.cor; ctx.fill(P2.get(u.n)); });
    // linhas
    ctx.lineJoin = 'round';
    ctx.strokeStyle = CAPA.divisa; ctx.lineWidth = 0.6; ctx.stroke(new Path2D(caminho(malhaPaises)));
    ctx.strokeStyle = CAPA.costa; ctx.lineWidth = 0.6; ctx.stroke(new Path2D(caminho(costa)));
    ctx.strokeStyle = CAPA.divisa; ctx.lineWidth = 0.4; ctx.stroke(new Path2D(caminho(malhaUF)));
    // quero ir: contorno tracejado
    ctx.save(); ctx.setLineDash([3, 2.4]); ctx.strokeStyle = '#fffaf2'; ctx.lineWidth = 1.2;
    unidades.forEach(u => { if (u.tipo === 'pais' && queroIr.has(u.id)) ctx.stroke(P2.get(u.n)); });
    ctx.restore();
    desenharNomes(ctx);
    desenharRosa(ctx);
    desenharPick();
  }

  function desenharNomes(ctx) {
    const k = W / 1000;
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    terraSemGelo.forEach(f => {
      const p = principais.get(f.id);
      const a = caminho.area(p);
      if (a < 300 * k * k) return;
      const [[x0, y0], [x1, y1]] = caminho.bounds(p);
      const nome = (f.id === 'BR' ? 'Brasil' : f.properties.n).toUpperCase();
      const tam = Math.max(5.5, Math.min(13 * Math.max(k, .8), Math.sqrt(a) / 8));
      ctx.font = `700 ${tam.toFixed(1)}px Montserrat, sans-serif`;
      const larg = ctx.measureText(nome).width * 1.06;
      if (larg > (x1 - x0) * 0.9 || tam * 1.5 > (y1 - y0)) return;
      const [cx, cy] = caminho.centroid(p);
      if (!isFinite(cx)) return;
      const raspado = visitados.has(f.id) && f.id !== 'BR';
      ctx.fillStyle = raspado ? 'rgba(255,255,255,.95)' : gelo(f) ? 'rgba(80,104,110,.7)' : CAPA.nome;
      if ('letterSpacing' in ctx) ctx.letterSpacing = (tam * 0.06).toFixed(2) + 'px';
      ctx.fillText(nome, cx, cy);
    });
    ctx.restore();
  }

  function desenharRosa(ctx) {
    const s = Math.max(0.6, Math.min(1.2, W / 1000));
    const x = W - 46 * s, y = H - 58 * s;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = '#8a6d58'; ctx.fillStyle = '#8a6d58'; ctx.lineWidth = .8;
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.globalAlpha = .5; ctx.stroke(); ctx.globalAlpha = 1;
    const ponta = (ang, r, w) => {
      const a = ang * Math.PI / 180;
      const pt = (rr, aa) => [Math.sin(aa) * rr, -Math.cos(aa) * rr];
      const [px, py] = pt(r, a), [lx, ly] = pt(w, a - Math.PI / 2), [rx, ry] = pt(w, a + Math.PI / 2);
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(lx, ly); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(rx, ry); ctx.lineTo(0, 0); ctx.closePath(); ctx.stroke();
    };
    [0, 90, 180, 270].forEach(a => ponta(a, 30, 5));
    [45, 135, 225, 315].forEach(a => ponta(a, 17, 3.5));
    ctx.font = '700 9px Montserrat, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    [['N', 0, -38], ['L', 39, 0], ['S', 0, 39], ['O', -39, 0]].forEach(([t, dx, dy]) => ctx.fillText(t, dx, dy));
    ctx.restore();
  }

  // canvas invisível: cada país/estado pintado com uma cor que é o seu número
  function desenharPick() {
    const ctx = cvPick.getContext('2d', { willReadFrequently: true });
    ctx.clearRect(0, 0, W, H);
    unidades.forEach(u => {
      ctx.fillStyle = `rgb(${u.n & 255},${(u.n >> 8) & 255},0)`;
      ctx.fill(P2.get(u.n));
    });
  }
  function apontar(ev) {
    const r = cvBase.getBoundingClientRect();
    const x = Math.floor(ev.clientX - r.left), y = Math.floor(ev.clientY - r.top);
    if (x < 0 || y < 0 || x >= W || y >= H) return null;
    const d = cvPick.getContext('2d', { willReadFrequently: true }).getImageData(x, y, 1, 1).data;
    if (d[3] < 250) return null;
    return unidades[d[0] + (d[1] << 8) - 1] || null;
  }

  // ---------- raspar ----------
  // cobre o que foi visitado e um risco em zigue-zague vai apagando a cobertura, país por país
  let riscos = [];
  function cobrir() {
    const ctx = cvCapa.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    pintarCapa(ctx, () => raspaveis.forEach(u => ctx.fill(P2.get(u.n))));
    let inicio = 0;
    riscos = raspaveis.slice().sort((a, b) => caminho.centroid(a.f)[0] - caminho.centroid(b.f)[0]).map(u => {
      const [[x0, y0], [x1, y1]] = caminho.bounds(u.f);
      const w = x1 - x0, h = y1 - y0;
      const traco = Math.max(3, Math.min(16, Math.min(w, h) / 3));
      const passo = traco * 0.6;
      const pts = [[x0 - traco, y0 - traco / 2]];
      let lado = 1, y = y0 - traco / 2, s = T.hash(u.id);
      while (y < y1 + traco) {
        y += passo;
        s = Math.imul(s ^ (s >>> 13), 1274126177) >>> 0;
        pts.push([lado > 0 ? x1 + traco : x0 - traco, y + ((s % 1000) / 1000 - 0.5) * passo * 0.5]);
        lado = -lado;
      }
      const acum = [0];
      for (let i = 1; i < pts.length; i++) acum.push(acum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const dur = 420 + Math.min(900, Math.sqrt(w * h) * 8 * (1000 / W));
      const r = { u, pts, acum, total: acum[acum.length - 1], feito: 0, traco, t0: inicio, dur };
      inicio += dur * 0.55;
      return r;
    });
  }
  function riscarAte(ctx, r, alvo) {
    if (alvo <= r.feito) return;
    ctx.save();
    ctx.clip(P2.get(r.u.n));
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = r.traco; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    let i = 1;
    while (i < r.pts.length && r.acum[i] <= r.feito) i++;
    const ponto = d => {
      let j = 1;
      while (j < r.pts.length - 1 && r.acum[j] < d) j++;
      const a = r.pts[j - 1], b = r.pts[j], t = (d - r.acum[j - 1]) / ((r.acum[j] - r.acum[j - 1]) || 1);
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    };
    const ini = ponto(r.feito);
    ctx.moveTo(ini[0], ini[1]);
    for (; i < r.pts.length && r.acum[i] < alvo; i++) ctx.lineTo(r.pts[i][0], r.pts[i][1]);
    const fim = ponto(alvo);
    ctx.lineTo(fim[0], fim[1]);
    ctx.stroke();
    ctx.restore();
    r.feito = alvo;
  }
  function raspar() {
    if (animando) return;
    animando = true;
    caixa.classList.remove('aberto');
    caixa.classList.add('fechado');
    cobrir();
    caixa.querySelectorAll('.ladrilho.raspado').forEach((el, i) => el.style.setProperty('--atraso', (0.25 + i * 0.12).toFixed(2) + 's'));
    requestAnimationFrame(() => {
      caixa.classList.remove('fechado');
      caixa.classList.add('raspando');
      const ctx = cvCapa.getContext('2d');
      const t0 = performance.now() + 250;
      const fim = Math.max(...riscos.map(r => r.t0 + r.dur), 1000);
      (function quadro(agora) {
        const t = agora - t0;
        riscos.forEach(r => {
          const k = Math.min(1, Math.max(0, (t - r.t0) / r.dur));
          riscarAte(ctx, r, r.total * (1 - Math.pow(1 - k, 2)));
        });
        if (t < fim) requestAnimationFrame(quadro);
        else {
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, cvCapa.width, cvCapa.height);
          caixa.classList.remove('raspando');
          caixa.classList.add('aberto');
          animando = false;
        }
      })(performance.now());
    });
  }

  // ---------- realce ao passar o mouse ----------
  let apontado = null;
  function realcar(u) {
    if (u === apontado) return;
    apontado = u;
    const ctx = cvRealce.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    cvBase.style.cursor = u && (u.cor || (u.tipo === 'pais' && visitados.has(u.id))) ? 'pointer' : '';
    if (!u) return;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = u.cor ? '#ffffff' : 'rgba(255, 250, 242, .95)';
    ctx.lineWidth = u.cor ? 2 : 1.4;
    ctx.stroke(P2.get(u.n));
  }

  // ---------- montar e redesenhar ----------
  let larguraAtual = 0;
  function montar() {
    const w = Math.round(elMapa.clientWidth);
    if (!w || w === larguraAtual) return;
    larguraAtual = w;
    preparar();
    desenharBase();
    apontado = null;
    if (animando) { cvCapa.getContext('2d').clearRect(0, 0, cvCapa.width, cvCapa.height); }
    else if (caixa.classList.contains('fechado')) cobrir();
  }
  let espera;
  new ResizeObserver(() => { clearTimeout(espera); espera = setTimeout(montar, 120); }).observe(elMapa);
  const fontes = document.fonts && document.fonts.load ? document.fonts.load('700 12px Montserrat') : Promise.resolve();
  montar();
  fontes.then(() => { larguraAtual = 0; montar(); }).catch(() => {});

  // ---------- painel dos estados ----------
  const nUF = v.ufs.size;
  const ufsOrdem = Object.keys(T.UF).map(Number).sort((a, b) => T.UF[a][1].localeCompare(T.UF[b][1], 'pt'));
  const ladrilho = (fui, img, nome, abrir, quero) => fui
    ? `<li><button type="button" class="ladrilho raspado" data-abrir="${abrir}" data-dica="${esc(nome)}" aria-label="${esc(nome)}, já fui"><img src="${img}" alt="" loading="lazy"></button></li>`
    : `<li><span class="ladrilho${quero ? ' quero' : ''}" data-dica="${esc(nome)}${quero ? ' (quero ir)' : ''}" role="img" aria-label="${esc(nome)}, ${quero ? 'quero ir' : 'ainda não fui'}"></span></li>`;
  document.getElementById('rasp-estados').innerHTML = `
    <h3>Estados brasileiros <span>${nUF} de 27</span></h3>
    <ul class="rasp-grade">${ufsOrdem.map(c => ladrilho(v.ufs.has(c), bandeiraUF(T.UF[c][0]), T.UF[c][1], 'estado:' + T.UF[c][0])).join('')}</ul>`;

  // ---------- bandeiras por continente ----------
  const lista = (G.paises || []).slice();
  [...visitados].forEach(a2 => { if (!lista.some(p => p[0] === a2) && (G.territorios || {})[a2]) lista.push([a2, T.nomePais(a2), G.territorios[a2]]); });
  document.getElementById('rasp-bandeiras').innerHTML = CONTINENTES.map(([cod, nome]) => {
    const ps = lista.filter(p => p[2] === cod).sort((a, b) => a[1].localeCompare(b[1], 'pt'));
    const fui = ps.filter(p => visitados.has(p[0])).length;
    return `<section class="rasp-cont">
      <h3>${nome} <span>${fui} de ${ps.length}</span></h3>
      <ul class="rasp-grade">${ps.map(p => ladrilho(visitados.has(p[0]), bandeiraPais(p[0]), p[1], 'pais:' + p[0], queroIr.has(p[0]))).join('')}</ul>
    </section>`;
  }).join('');

  // ---------- números ----------
  const total = (G.paises || []).length || 195;
  const contados = [...visitados].filter(a2 => (G.paises || []).some(p => p[0] === a2)).length;
  const cidades = v.mun.size + D.lugares.exterior.length;
  const conts = new Set(lista.filter(p => visitados.has(p[0])).map(p => p[2]));
  document.getElementById('rasp-placar').innerHTML = `
    <div><b>${contados}</b><span>de ${total} países</span></div>
    <div><b>${nUF}</b><span>de 27 estados</span></div>
    <div><b>${cidades}</b><span>${cidades === 1 ? 'cidade' : 'cidades'}</span></div>
    <div><b>${conts.size}</b><span>de 5 continentes</span></div>`;

  // ---------- dica ao passar o mouse ----------
  const dica = T.el('div', { class: 'rasp-dica', role: 'tooltip' });
  document.body.appendChild(dica);
  const cidadesDaUF = c => [...v.mun.keys()].filter(id => T.ufDoIbge(id) === c).length;
  const textoPais = a2 => {
    const nome = T.nomePais(a2);
    if (a2 === 'BR') return `<b>Brasil</b><span>${nUF} de 27 estados raspados. Clique para ver.</span>`;
    if (visitados.has(a2)) {
      const anos = [...(v.paises.get(a2).anos || [])].sort();
      return `<b>${esc(nome)}</b><span>Raspado${anos.length ? ' em ' + anos.join(', ') : ''}. Clique para ver.</span>`;
    }
    if (queroIr.has(a2)) return `<b>${esc(nome)}</b><span>Quero ir</span>`;
    return `<b>${esc(nome)}</b><span>Ainda não fui</span>`;
  };
  const textoUF = u => {
    const c = T.ufPorSigla[u.id];
    if (!u.cor) return `<b>${esc(T.UF[c][1])}</b><span>Ainda não fui</span>`;
    const n = cidadesDaUF(c);
    return `<b>${esc(T.UF[c][1])}</b><span>${n} ${n === 1 ? 'cidade' : 'cidades'}. Clique para ver.</span>`;
  };
  function mostrarDica(ev, html) {
    if (dica.dataset.html !== html) { dica.innerHTML = html; dica.dataset.html = html; }
    dica.classList.add('visivel');
    const r = dica.getBoundingClientRect();
    let x = ev.clientX + 14, y = ev.clientY + 16;
    if (x + r.width > innerWidth - 8) x = ev.clientX - r.width - 14;
    if (y + r.height > innerHeight - 8) y = ev.clientY - r.height - 12;
    dica.style.transform = `translate(${x}px, ${y}px)`;
  }
  const esconder = () => { dica.classList.remove('visivel'); realcar(null); };
  let pendente = null;
  caixa.addEventListener('pointermove', ev => {
    if (pendente) return;
    pendente = requestAnimationFrame(() => {
      pendente = null;
      if (ev.target === cvRealce || ev.target === cvBase || ev.target === cvCapa) {
        const u = apontar(ev);
        realcar(u);
        if (!u) { dica.classList.remove('visivel'); return; }
        mostrarDica(ev, u.tipo === 'estado' ? textoUF(u) : textoPais(u.id));
        return;
      }
      realcar(null);
      const lad = ev.target.closest('[data-dica]');
      if (lad) mostrarDica(ev, `<b>${esc(lad.dataset.dica)}</b>`);
      else dica.classList.remove('visivel');
    });
  });
  caixa.addEventListener('pointerleave', esconder);
  elMapa.addEventListener('click', ev => {
    const u = apontar(ev);
    if (!u) return;
    if (u.tipo === 'estado' && u.cor) { esconder(); T.abrir('estado', u.id); }
    else if (u.tipo === 'estado' || (u.tipo === 'pais' && visitados.has(u.id))) { esconder(); T.abrir('pais', u.tipo === 'estado' ? 'BR' : u.id); }
  });

  // ---------- quando raspar ----------
  if (reduzido || !('IntersectionObserver' in window)) caixa.classList.add('aberto');
  else {
    caixa.classList.add('fechado');
    cobrir();
    const obs = new IntersectionObserver(es => {
      if (es.some(e => e.isIntersecting)) { obs.disconnect(); raspar(); }
    }, { threshold: 0.2 });
    obs.observe(elMapa);
    obs.observe(document.getElementById('rasp-bandeiras'));
  }
  const deNovo = document.getElementById('rasp-de-novo');
  if (deNovo) {
    if (reduzido) deNovo.hidden = true;
    deNovo.addEventListener('click', raspar);
  }

  // ---------- detalhes de país e de estado ----------
  const linkDetalhe = (tipo, id, nome) => `<button type="button" class="link-detalhe" data-abrir="${tipo}:${esc(encodeURIComponent(id))}">${esc(nome)}</button>`;
  const listaLinks = (titulo, itens) => itens.length ? `<h3>${titulo}</h3><ul class="lista-links">${itens.map(x => `<li>${x}</li>`).join('')}</ul>` : '';
  const reais = l => l.filter(x => !x.exemplo);
  const TIPO_NOME = { morei: 'Morei', visitei: 'Visitei', passei: 'Passei' };
  const jaFui = T.pontoFui;

  function blocoLigados(filtro) {
    const est = reais(D.estadios).filter(filtro);
    const todos = reais(D.pontos).filter(filtro);
    const daAba = todos.filter(T.naAba);
    const pts = daAba.filter(jaFui);
    const outros = todos.filter(p => !T.naAba(p) && jaFui(p)).sort((a, b) => String(a.data || '').localeCompare(String(b.data || '')) || a.nome.localeCompare(b.nome, 'pt'));
    const ing = reais(D.ingressos).filter(filtro).sort(T.porData);
    const html = listaLinks(`Pontos turísticos e vivências <small>${pts.length} de ${daAba.length} da lista</small>`, pts.map(p => linkDetalhe('ponto', p.id, p.nome)))
      + listaLinks('Também passei por', outros.map(p => linkDetalhe('ponto', p.id, p.nome)))
      + listaLinks('Estádios', est.map(e => linkDetalhe('estadio', e.id, e.nome)))
      + listaLinks('Ingressos', ing.map(i => `${linkDetalhe('ingresso', i.id, i.titulo)}<small>${esc(T.data(i.data))}</small>`));
    return html || '<p class="sub">Nenhum ponto turístico, estádio ou ingresso cadastrado aqui ainda.</p>';
  }

  T.registrarDetalhe('pais', () => [...visitados].map(id => ({ id })), ({ id }) => {
    const info = v.paises.get(id) || { anos: new Set(), cidades: [] };
    const anos = [...info.anos].sort();
    const cont = (lista.find(p => p[0] === id) || [])[2];
    const nota = ((D.lugares.paises || []).find(p => typeof p === 'object' && p.pais === id) || {}).nota || '';
    let fatos = '';
    if (id === 'BR') {
      const estados = ufsOrdem.filter(c => v.ufs.has(c)).map(c => linkDetalhe('estado', T.UF[c][0], T.UF[c][1]));
      fatos = `<dt>Estados</dt><dd>${estados.join(', ')}</dd><dt>Cidades</dt><dd>${v.mun.size}</dd>`;
    } else {
      const cid = info.cidades.map(c => c.nome);
      fatos = `<dt>Cidades</dt><dd>${cid.length ? esc(cid.join(', ')) : 'Nenhuma cadastrada ainda'}</dd>`;
    }
    return `
      <div class="det-bandeira"><img src="${bandeiraPais(id)}" alt="Bandeira: ${esc(T.nomePais(id))}">
        <div>${cont ? `<p class="quando">${esc(NOME_CONT[cont])}</p>` : ''}<h2>${esc(T.nomePais(id))}</h2>
        <p class="sub">${anos.length ? 'Raspado em ' + anos.join(', ') : 'Raspado'}</p></div></div>
      <div class="det-colunas">
        <div><dl class="fatos">${fatos}</dl>${nota ? `<p class="nota">${esc(nota)}</p>` : ''}</div>
        <div>${blocoLigados(x => (x.pais || 'BR') === id)}</div>
      </div>`;
  });

  T.registrarDetalhe('estado', () => ufsOrdem.filter(c => v.ufs.has(c)).map(c => ({ id: T.UF[c][0] })), ({ id }) => {
    const c = T.ufPorSigla[id];
    const muns = [...v.mun.values()].filter(m => T.ufDoIbge(m.ibge) === c).map(m => {
      const g = T.municipio(m.ibge);
      return { nome: (g && g[1]) || m.nome || String(m.ibge), tipo: m.tipo };
    }).sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
    const ufDe = x => (x.pais || 'BR') === 'BR' && ((x.ibge && T.ufDoIbge(x.ibge) === c) || x.uf === id);
    return `
      <div class="det-bandeira"><img src="${bandeiraUF(id)}" alt="Bandeira: ${esc(T.UF[c][1])}">
        <div><p class="quando">${esc(T.UF[c][2])} do Brasil</p><h2>${esc(T.UF[c][1])}</h2>
        <p class="sub">${muns.length} ${muns.length === 1 ? 'cidade visitada' : 'cidades visitadas'}. ${linkDetalhe('pais', 'BR', 'Ver o Brasil inteiro')}</p></div></div>
      <div class="det-colunas">
        <div><h3>Cidades</h3><ul class="lista-links">${muns.map(m => `<li>${esc(m.nome)}<small>${TIPO_NOME[m.tipo] || ''}</small></li>`).join('')}</ul></div>
        <div>${blocoLigados(ufDe)}</div>
      </div>`;
  });
})();
