/* Diário de viagens, estádios, pontos turísticos, ingressos e sobre */
(function () {
  'use strict';
  const D = T.dados;
  const pagina = document.body.dataset.pagina;
  T.montarPagina(pagina + '.html');
  T.paisagem(pagina);
  const $ = id => document.getElementById(id);
  const esc = T.esc;
  const plural = (n, um, muitos) => `${T.num(n)} ${n === 1 ? um : muitos}`;
  const juntar = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1] : l[0] || '';
  const vazio = (titulo, texto) => `<div class="vazio"><strong>${titulo}</strong>${texto} Para cadastrar, use o <a href="painel.html">painel</a>.</div>`;
  const topo = (titulo, texto) => { $('cabecalho').innerHTML = `<h1>${titulo}</h1>${texto ? `<p>${texto}</p>` : ''}`; };

  function abas(rotulo, opcoes, atual, aoMudar) {
    const el = T.el('div', { class: 'filtros', role: 'group', 'aria-label': rotulo });
    el.innerHTML = opcoes.map(([valor, nome, qtd]) =>
      `<button type="button" class="chip" data-v="${esc(valor)}" aria-pressed="${valor === atual}">${esc(nome)}${qtd != null ? `<span class="qtd">${qtd}</span>` : ''}</button>`).join('');
    el.addEventListener('click', ev => {
      const b = ev.target.closest('.chip');
      if (!b) return;
      el.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c === b));
      aoMudar(b.dataset.v);
    });
    return el;
  }
  const mostrarFiltros = () => { $('filtros').hidden = !$('filtros').childElementCount; };

  // =================== Estádios ===================
  function paginaEstadios() {
    const lista = D.estadios.slice().sort((a, b) => (!!a.exemplo - !!b.exemplo) || String(T.ultimaVisita(b.id)).localeCompare(String(T.ultimaVisita(a.id))) || a.nome.localeCompare(b.nome, 'pt'));
    const grupo = e => (e.pais || 'BR') === 'BR' ? 'Brasil' : T.nomePais(e.pais);
    const reais = lista.filter(e => !e.exemplo);
    const nossos = i => reais.some(e => e.id === i.estadio);
    const jogos = D.ingressos.filter(i => i.tipo === 'jogo' && nossos(i)).length;
    const ehShow = i => i.tipo === 'show' || i.tipo === 'festival';
    const shows = D.ingressos.filter(i => ehShow(i) && nossos(i)).length;
    const visitas = D.ingressos.filter(i => i.tipo !== 'jogo' && !ehShow(i) && nossos(i)).length;
    const paises = new Set(reais.map(e => e.pais || 'BR'));
    topo('Estádios', reais.length ? `${plural(reais.length, 'estádio', 'estádios')} em ${plural(paises.size, 'país', 'países')}, com ${juntar([jogos ? plural(jogos, 'jogo', 'jogos') : '', shows ? plural(shows, 'show', 'shows') : '', visitas ? plural(visitas, 'tour ou visita', 'tours e visitas') : ''].filter(Boolean))}.` : 'Nenhum estádio ainda.');
    let filtro = 'todos';
    const grupos = [...new Set(lista.map(grupo))].sort();
    if (grupos.length > 1) $('filtros').appendChild(abas('Filtrar por país', [['todos', 'Todos', lista.length]].concat(grupos.map(g => [g, g, lista.filter(e => grupo(e) === g).length])), filtro, v => { filtro = v; desenhar(); }));
    mostrarFiltros();
    function desenhar() {
      if (!lista.length) { $('conteudo').innerHTML = vazio('Nenhum estádio ainda.', 'Os estádios cadastrados aparecem aqui.'); return; }
      $('conteudo').innerHTML = `<div class="cartoes g3">${lista.filter(e => filtro === 'todos' || grupo(e) === filtro).map(T.cartaoEstadio).join('')}</div>`;
    }
    desenhar();
    T.abrirPeloEndereco('estadio');
  }

  // =================== Pontos turísticos ===================
  // Catálogo em silhuetas: os lugares onde já fui aparecem raspados; os outros, cobertos.
  function paginaPontos() {
    const lista = D.pontos.filter(T.naAba);
    const br = p => (p.pais || 'BR') === 'BR';
    const sit = T.situacao;
    const conta = (l, s) => l.filter(p => sit(p) === s).length;
    const fui = conta(lista, 'fui');
    topo('Pontos turísticos', `${fui} de ${lista.length} lugares raspados. Os que ainda não visitei continuam cobertos: passe o mouse para espiar.`);
    const f = { status: 'todos', onde: 'brasil' };
    $('filtros').append(
      abas('Onde', [['brasil', 'Brasil', lista.filter(br).length], ['mundo', 'Mundo', lista.filter(p => !br(p)).length], ['todos', 'Tudo']], f.onde, v => { f.onde = v; desenhar(); }),
      abas('Situação', [['todos', 'Todos'], ['fui', 'Já fui', fui], ['quero', 'Quero ir', conta(lista, 'quero')], ['falta', 'Ainda não fui', conta(lista, 'falta')]], f.status, v => { f.status = v; desenhar(); })
    );
    mostrarFiltros();
    // continente pelo mapa do mundo (r: SA, CA, CB, NA, EU, AF, AS, OC)
    const G = window.THIGAS_GEO || {};
    const regiaoPais = {};
    if (G.mundo) G.mundo.objects.countries.geometries.forEach(g => { regiaoPais[g.id] = (g.properties || {}).r; });
    const GRUPOS_MUNDO = [['SA', 'América do Sul'], ['CA', 'América Central e Caribe'], ['NA', 'América do Norte'], ['EU', 'Europa'], ['AF', 'África'], ['AS', 'Ásia'], ['OC', 'Oceania']];
    const contMundo = p => { const r = regiaoPais[p.pais] || 'OC'; return r === 'CB' ? 'CA' : r; };
    const REGIOES_BR = ['Sudeste', 'Sul', 'Centro-Oeste', 'Nordeste', 'Norte'];
    const regiaoBR = p => (T.UF[p.ibge ? T.ufDoIbge(p.ibge) : T.ufPorSigla[p.uf]] || [, , 'Outros'])[2];
    const ufNome = p => (T.UF[p.ibge ? T.ufDoIbge(p.ibge) : T.ufPorSigla[p.uf]] || ['', ''])[1];
    const ordemSit = { fui: 0, quero: 1, falta: 2 };
    const ordenar = (a, b) => ordemSit[sit(a)] - ordemSit[sit(b)] || a.nome.localeCompare(b.nome, 'pt');
    const siglaUF = p => (T.UF[p.ibge ? T.ufDoIbge(p.ibge) : T.ufPorSigla[p.uf]] || [''])[0];
    const contagem = itens => `${conta(itens, 'fui')} de ${itens.length}`;
    // um grupo por estado ou por país, com a bandeira; os já raspados vêm primeiro
    const subgrupo = (nome, bandeira, itens) => `<div class="subgrupo">
        <h3><img src="${T.arq(bandeira)}" alt="" loading="lazy">${esc(nome)} <span>${contagem(itens)}</span></h3>
        <div class="cartoes g4">${itens.sort(ordenar).map(T.cartaoPonto).join('')}</div></div>`;
    const secao = (titulo, itens, partes) => itens.length ? `<section class="grupo-pontos"><h2>${esc(titulo)} <span>${contagem(itens)} raspados</span></h2>${partes}</section>` : '';
    function porChave(itens, chave) {
      const m = new Map();
      itens.forEach(p => { const k = chave(p); if (!m.has(k)) m.set(k, []); m.get(k).push(p); });
      return m;
    }
    function desenhar() {
      const vis = lista.filter(p => f.status === 'todos' || sit(p) === f.status);
      let html = '';
      if (f.onde !== 'mundo') html += REGIOES_BR.map(r => {
        const itens = vis.filter(p => br(p) && regiaoBR(p) === r);
        const estados = [...porChave(itens, siglaUF)].sort((a, b) => (conta(b[1], 'fui') > 0) - (conta(a[1], 'fui') > 0) || (T.UF[T.ufPorSigla[a[0]]] || ['', a[0]])[1].localeCompare((T.UF[T.ufPorSigla[b[0]]] || ['', b[0]])[1], 'pt'));
        return secao(r, itens, estados.map(([uf, l]) => subgrupo((T.UF[T.ufPorSigla[uf]] || ['', uf])[1], `assets/bandeiras/estados/${uf.toLowerCase()}.svg`, l)).join(''));
      }).join('');
      if (f.onde !== 'brasil') html += GRUPOS_MUNDO.map(([cod, nome]) => {
        const itens = vis.filter(p => !br(p) && contMundo(p) === cod);
        const paises = [...porChave(itens, p => p.pais)].sort((a, b) => (conta(b[1], 'fui') > 0) - (conta(a[1], 'fui') > 0) || T.nomePais(a[0]).localeCompare(T.nomePais(b[0]), 'pt'));
        return secao(nome, itens, paises.map(([pais, l]) => subgrupo(T.nomePais(pais), `assets/bandeiras/paises/${pais.toLowerCase()}.svg`, l)).join(''));
      }).join('');
      $('conteudo').innerHTML = html || '<div class="vazio">Nenhum lugar com esses filtros.</div>';
    }
    desenhar();
    T.abrirPeloEndereco('ponto');
  }

  // =================== Ingressos ===================
  function paginaIngressos() {
    const lista = D.ingressos.slice().sort(T.porData);
    const tipos = {};
    lista.forEach(i => { const t = i.tipo || 'outro'; tipos[t] = (tipos[t] || 0) + 1; });
    const anos = [...new Set(lista.map(i => (T.partesData(i.data) || {}).ano).filter(Boolean))].sort();
    const nProx = lista.filter(T.futuro).length, anosFeitos = [...new Set(lista.filter(i => !T.futuro(i)).map(i => (T.partesData(i.data) || {}).ano).filter(Boolean))].sort();
    topo('Ingressos', lista.length ? `${plural(lista.length - nProx, 'ingresso guardado', 'ingressos guardados')}${anosFeitos.length > 1 ? `, de ${anosFeitos[0]} a ${anosFeitos[anosFeitos.length - 1]}` : ''}${nProx ? `, e ${plural(nProx, 'viagem comprada', 'viagens compradas')} para depois` : ''}. Clique num ingresso para ver os detalhes.` : 'Nenhum ingresso guardado ainda.');
    const f = { tipo: 'todos', ano: '' };
    const nomes = { jogo: 'Jogos', show: 'Shows', museu: 'Museus', parque: 'Parques', teatro: 'Teatro', festival: 'Festivais', passeio: 'Tours', outro: 'Outros' };
    if (Object.keys(tipos).length > 1) $('filtros').appendChild(abas('Tipo', [['todos', 'Todos', lista.length]].concat(Object.keys(tipos).map(t => [t, nomes[t] || t, tipos[t]])), f.tipo, v => { f.tipo = v; desenhar(); }));
    if (anos.length > 1) {
      const sel = T.el('select', { 'aria-label': 'Ano' }, '<option value="">Todos os anos</option>' + anos.slice().reverse().map(a => `<option>${a}</option>`).join(''));
      sel.addEventListener('change', () => { f.ano = sel.value; desenhar(); });
      $('filtros').appendChild(sel);
    }
    mostrarFiltros();
    function desenhar() {
      if (!lista.length) { $('conteudo').innerHTML = vazio('Nenhum ingresso ainda.', 'Jogos, shows, museus e outras entradas aparecem aqui.'); return; }
      const vis = lista.filter(i => (f.tipo === 'todos' || (i.tipo || 'outro') === f.tipo) && (!f.ano || String((T.partesData(i.data) || {}).ano) === f.ano));
      const prox = vis.filter(T.futuro).reverse(), feitos = vis.filter(i => !T.futuro(i));
      $('conteudo').innerHTML = !vis.length ? '<div class="vazio">Nenhum ingresso com esses filtros.</div>'
        : (prox.length ? `<h2 class="bloco-titulo">Próximas viagens</h2><div class="cartoes g3 proximos">${prox.map(T.cartaoIngresso).join('')}</div>${feitos.length ? '<h2 class="bloco-titulo">Guardados</h2>' : ''}` : '')
          + (feitos.length ? `<div class="cartoes g3">${feitos.map(T.cartaoIngresso).join('')}</div>` : '');
    }
    desenhar();
    T.abrirPeloEndereco('ingresso');
  }

  // =================== Passaporte ===================
  // Um carimbo para cada país e cada estado do Brasil por onde passei. Sai sozinho dos lugares,
  // pontos (Já fui) e ingressos. Ingressos com data futura viram o "próximo carimbo".
  const CASA = { lat: -19.9167, lon: -43.9345 };
  const MES_CURTO = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const TINTAS = ['#2f5a8a', '#a3343f', '#3f6a3a', '#6a3f8a', '#b8521c', '#1f6f74', '#2a2420'];
  const quandoCurto = d => { const p = T.partesData(d); return !p ? '' : p.mes ? `${MES_CURTO[p.mes - 1]} ${p.ano}` : String(p.ano); };
  const misturar = t => [...String(t)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const kmEntre = (a, b) => {
    const r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lon - a.lon) * r;
    const h = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2;
    return 6371 * 2 * Math.asin(Math.sqrt(h));
  };
  const primeiraData = itens => {
    const ds = itens.map(i => String(i.data || '')).filter(Boolean).sort();
    if (!ds.length) return '';
    const ano = ds[0].slice(0, 4);
    return ds.filter(d => d.startsWith(ano)).sort((a, b) => b.length - a.length || a.localeCompare(b))[0];
  };
  const cidadeChave = c => String(c || '').split(',')[0].trim().toLowerCase();

  // ---- os desenhos dos carimbos (tinta irregular vem do filtro #tinta) ----
  const FILTRO_TINTA = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
    <filter id="tinta" x="-4%" y="-4%" width="108%" height="108%">
      <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="4" result="grao"/>
      <feDisplacementMap in="SourceGraphic" in2="grao" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="borda"/>
      <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="11" result="manchas"/>
      <feColorMatrix in="manchas" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.6 2.15" result="falhas"/>
      <feComposite in="borda" in2="falhas" operator="in"/>
    </filter></defs></svg>`;
  const txt = (x, y, t, tam, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${tam}" font-weight="800" ${extra}>${esc(t)}</text>`;
  const caixaAlta = t => String(t).toLocaleUpperCase('pt-BR');
  const tamNome = (n, base) => n.length > 16 ? base * .62 : n.length > 12 ? base * .74 : n.length > 9 ? base * .87 : base;
  const AVIAO = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0,-10 L2,-3 L10,1 L10,3 L2,1 L1.5,7 L4,9 L4,10.5 L0,9.5 L-4,10.5 L-4,9 L-1.5,7 L-2,1 L-10,3 L-10,1 L-2,-3 Z" fill="currentColor" stroke="none"/>`;
  const ESTRELA = (x, y, r) => `<path d="${Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .45 : r; return (k ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ',' + (y + Math.sin(a) * rr).toFixed(1); }).join(' ')}Z" fill="currentColor" stroke="none"/>`;

  function carimboPais(k, nome, data, linha) {
    const N = caixaAlta(nome), Q = caixaAlta(data || '');
    const forma = misturar(nome) % 4;
    if (forma === 0) {
      const fs = tamNome(N, 18);
      return `<svg viewBox="0 0 200 200"><defs><path id="ca${k}" d="M36,100 A64,64 0 0 1 164,100"/><path id="cb${k}" d="M24,100 A76,76 0 0 0 176,100"/></defs>
        <circle cx="100" cy="100" r="93" stroke-width="4.5"/><circle cx="100" cy="100" r="85" stroke-width="1.6"/><circle cx="100" cy="100" r="54" stroke-width="2"/>
        <text font-size="${fs}" font-weight="800" letter-spacing="1.5"><textPath href="#ca${k}" startOffset="50%" text-anchor="middle">${esc(N)}</textPath></text>
        <text font-size="11" font-weight="700" letter-spacing="2"><textPath href="#cb${k}" startOffset="50%" text-anchor="middle">${esc(caixaAlta(linha))}</textPath></text>
        ${ESTRELA(19, 100, 6)}${ESTRELA(181, 100, 6)}${AVIAO(100, 72, .9)}
        ${Q ? txt(100, 112, Q.split(' ')[0], Q.includes(' ') ? 19 : 24) + (Q.includes(' ') ? txt(100, 134, Q.split(' ')[1], 19) : '') : ''}</svg>`;
    }
    if (forma === 1) {
      const fs = tamNome(N, 23);
      return `<svg viewBox="0 0 230 150"><rect x="5" y="5" width="220" height="140" rx="12" stroke-width="4.5"/><rect x="13" y="13" width="204" height="124" rx="7" stroke-width="1.6"/>
        ${txt(115, 50, N, fs, 'letter-spacing="1.5"')}<line x1="28" y1="62" x2="202" y2="62" stroke-width="2"/>
        ${txt(76, 84, 'ENTRADA', 11, 'letter-spacing="3"')}${AVIAO(170, 82, .85)}
        ${Q ? txt(115, 116, Q, 24, 'letter-spacing="1"') : ''}${txt(115, 132, caixaAlta(linha), 9.5, 'letter-spacing="2" font-weight="700"')}</svg>`;
    }
    if (forma === 2) {
      const fs = tamNome(N, 22);
      return `<svg viewBox="0 0 230 160"><ellipse cx="115" cy="80" rx="108" ry="74" stroke-width="4.5"/><ellipse cx="115" cy="80" rx="99" ry="65" stroke-width="1.6"/>
        ${ESTRELA(85, 34, 5)}${ESTRELA(115, 30, 6)}${ESTRELA(145, 34, 5)}
        ${txt(115, 72, N, fs, 'letter-spacing="1.5"')}${Q ? txt(115, 102, Q, 19) : ''}
        ${txt(115, 126, caixaAlta(linha), 9.5, 'letter-spacing="2" font-weight="700"')}</svg>`;
    }
    const oct = r => Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 8 + i * Math.PI / 4; return `${(100 + Math.cos(a) * r).toFixed(1)},${(100 + Math.sin(a) * r).toFixed(1)}`; }).join(' ');
    const fs = tamNome(N, 20);
    return `<svg viewBox="0 0 200 200"><polygon points="${oct(94)}" stroke-width="4.5"/><polygon points="${oct(84)}" stroke-width="1.6"/>
      ${AVIAO(100, 52, 1.1)}<line x1="40" y1="74" x2="160" y2="74" stroke-width="2"/>
      ${txt(100, 104, N, fs, 'letter-spacing="1"')}${Q ? txt(100, 134, Q, 18) : ''}
      <line x1="40" y1="146" x2="160" y2="146" stroke-width="2"/>${txt(100, 164, caixaAlta(linha), 9.5, 'letter-spacing="2" font-weight="700"')}</svg>`;
  }

  function carimboEstado(k, sigla, nome, linha, data) {
    const N = caixaAlta(nome);
    const ondas = [0, 1, 2, 3, 4].map(i => { const y = 58 + i * 16; let d = `M176,${y}`; for (let x = 176; x < 296; x += 20) d += ` q5,-7 10,0 q5,7 10,0`; return `<path d="${d}" stroke-width="3"/>`; }).join('');
    return `<svg viewBox="0 0 300 180"><defs><path id="ea${k}" d="M30,90 A60,60 0 0 1 150,90"/><path id="eb${k}" d="M20,90 A70,70 0 0 0 160,90"/></defs>
      <circle cx="90" cy="90" r="84" stroke-width="4"/><circle cx="90" cy="90" r="76" stroke-width="1.5"/>
      <text font-size="${tamNome(N, 15)}" font-weight="800" letter-spacing="1.2"><textPath href="#ea${k}" startOffset="50%" text-anchor="middle">${esc(N)}</textPath></text>
      <text font-size="11" font-weight="700" letter-spacing="3"><textPath href="#eb${k}" startOffset="50%" text-anchor="middle">BRASIL</textPath></text>
      ${txt(90, 100, sigla, 38, 'letter-spacing="2"')}${txt(90, 122, caixaAlta(data || linha), 11, 'font-weight="700" letter-spacing="1.5"')}
      ${data ? txt(90, 138, caixaAlta(linha), 9, 'font-weight="700" letter-spacing="1"') : ''}${ondas}</svg>`;
  }

  function carimboProximo(k, nome, data) {
    const N = caixaAlta(nome);
    return `<svg viewBox="0 0 200 200"><defs><path id="pa${k}" d="M36,100 A64,64 0 0 1 164,100"/></defs>
      <circle cx="100" cy="100" r="92" stroke-width="3" stroke-dasharray="9 7"/><circle cx="100" cy="100" r="80" stroke-width="1.2" stroke-dasharray="3 5"/>
      <text font-size="${tamNome(N, 18)}" font-weight="800" letter-spacing="1.5"><textPath href="#pa${k}" startOffset="50%" text-anchor="middle">${esc(N)}</textPath></text>
      ${AVIAO(100, 82, 1)}${txt(100, 124, caixaAlta(data || 'em breve'), 18)}${txt(100, 146, 'EM BREVE', 10, 'letter-spacing="3" font-weight="700"')}</svg>`;
  }

  function paginaPassaporte() {
    const v = T.visitas();
    const reais = l => l.filter(x => !x.exemplo);
    const feitos = reais(D.ingressos).filter(i => !T.futuro(i));
    const fuiPontos = reais(D.pontos).filter(T.pontoFui);

    // ---- países ----
    const paises = [...v.paises.keys()].filter(a2 => a2 !== 'BR').map(a2 => {
      const itens = [
        ...feitos.filter(i => i.pais === a2), ...fuiPontos.filter(p => p.pais === a2),
        ...D.lugares.exterior.filter(c => c.pais === a2).map(c => ({ data: c.ano, cidade: c.nome, lat: c.lat, lon: c.lon, nome: c.nome })),
        ...(D.lugares.paises || []).filter(p => typeof p === 'object' && p.pais === a2).map(p => ({ data: p.ano }))
      ];
      // os lugares fora da aba Pontos turísticos (lagoas, ilhas, reservas) não contam como cidade
      const cidades = new Set(itens.filter(T.naAba).map(i => cidadeChave(i.cidade)).filter(Boolean));
      const lugares = feitos.filter(i => i.pais === a2).length + fuiPontos.filter(p => p.pais === a2).length;
      return { a2, nome: T.nomePais(a2), data: primeiraData(itens), cidades: cidades.size, lugares, itens };
    }).sort((a, b) => (a.data || '9999').localeCompare(b.data || '9999') || a.nome.localeCompare(b.nome, 'pt'));

    // ---- estados ----
    const ufs = [...v.ufs.entries()].map(([cod, n]) => {
      const [sigla, nome] = T.UF[cod];
      const doEstado = o => (o.pais || 'BR') === 'BR' && (o.uf === sigla || (o.ibge && T.ufDoIbge(o.ibge) === cod));
      const casa = D.lugares.municipios.some(m => m.tipo === 'morei' && doEstado(m));
      const data = primeiraData([...feitos.filter(doEstado), ...fuiPontos.filter(doEstado), ...D.lugares.municipios.filter(m => doEstado(m) && m.ano).map(m => ({ data: m.ano }))]);
      return { cod, sigla, nome, n, casa, data };
    }).sort((a, b) => b.casa - a.casa || b.n - a.n || a.nome.localeCompare(b.nome, 'pt'));

    // ---- próximos: ingressos já comprados para depois, e a lista de desejos ----
    const futuros = reais(D.ingressos).filter(T.futuro).sort((a, b) => String(a.data).localeCompare(String(b.data)));
    const proximos = [];
    futuros.forEach(i => {
      const chave = (i.pais || 'BR') === 'BR' ? 'uf:' + (i.uf || '') : i.pais;
      if (proximos.some(p => p.chave === chave)) return;
      const nome = (i.pais || 'BR') === 'BR' ? ((T.UF[T.ufPorSigla[i.uf]] || [])[1] || i.cidade) : T.nomePais(i.pais);
      proximos.push({ chave, nome, i });
    });
    const desejos = [...v.quero].filter(a2 => !proximos.some(p => p.chave === a2)).map(a2 => ({ a2, nome: T.nomePais(a2) }));

    // ---- recordes ----
    const fora = [
      ...feitos.filter(i => i.pais && i.pais !== 'BR' && i.lat != null).map(i => ({ nome: i.cidade || i.titulo, pais: i.pais, lat: i.lat, lon: i.lon })),
      ...fuiPontos.filter(p => p.pais && p.pais !== 'BR' && p.lat != null).map(p => ({ nome: p.cidade || p.nome, pais: p.pais, lat: p.lat, lon: p.lon })),
      ...D.lugares.exterior.filter(c => c.lat != null).map(c => ({ nome: c.nome, pais: c.pais, lat: c.lat, lon: c.lon }))
    ];
    const longe = fora.map(x => ({ ...x, km: kmEntre(CASA, x) })).sort((a, b) => b.km - a.km)[0];
    const porAno = {};
    [...feitos, ...fuiPontos].forEach(x => { const a = (T.partesData(x.data) || {}).ano; if (a) porAno[a] = (porAno[a] || 0) + 1; });
    const anoTop = Object.entries(porAno).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0];
    const paisTop = paises.slice().sort((a, b) => b.lugares - a.lugares || b.cidades - a.cidades)[0];
    const primeiroFora = paises.find(p => p.data);
    const recordes = [
      primeiroFora && ['Primeiro carimbo de fora', primeiroFora.nome, quandoCurto(primeiroFora.data)],
      longe && ['Mais longe de casa', `${longe.nome.split(',')[0]}, ${T.nomePais(longe.pais)}`, `a ${T.num(Math.round(longe.km / 10) * 10)} km de Belo Horizonte`],
      anoTop && ['Ano mais viajado', anoTop[0], `${plural(anoTop[1], 'lugar ou evento', 'lugares e eventos')} com data nesse ano`],
      paisTop && paisTop.lugares && ['Onde mais carimbei', paisTop.nome, `${plural(paisTop.lugares, 'lugar', 'lugares')} em ${plural(paisTop.cidades, 'cidade', 'cidades')}`],
      ['Estados do Brasil', `${ufs.length} de 27`, ufs.length >= 27 ? 'Meta cumprida' : `Faltam ${27 - ufs.length} para a meta`]
    ].filter(Boolean);

    topo('Passaporte', `${plural(paises.length + 1, 'país', 'países')} e ${plural(ufs.length, 'estado', 'estados')} do Brasil carimbados. Clique num carimbo para ver o lugar no mapa.`);
    mostrarFiltros();
    if (!paises.length && !ufs.length) { $('conteudo').innerHTML = vazio('Nenhum carimbo ainda.', 'Marque lugares no painel, guarde ingressos ou marque pontos turísticos como Já fui.'); return; }

    const giro = (t, max) => ((misturar(t) % (max * 20 + 1)) / 10 - max).toFixed(1);
    const tinta = t => TINTAS[misturar(t + 'tinta') % TINTAS.length];
    let k = 0;
    const cPais = paises.map(p => {
      const linha = p.cidades ? plural(p.cidades, 'cidade', 'cidades') : 'visitado';
      const rotulo = `${p.nome}${p.data ? ', desde ' + quandoCurto(p.data) : ''}${p.cidades ? ', ' + linha : ''}`;
      return `<a class="carimbo" href="mapa.html#mundo/${esc(p.a2)}" title="${esc(rotulo)}" aria-label="${esc(rotulo)}" style="--giro:${giro(p.a2, 7)}deg;--tinta:${tinta(p.a2)}">
        <span class="carimbo-tinta">${carimboPais(k++, p.nome, quandoCurto(p.data), linha)}</span></a>`;
    }).join('');
    const cEstados = ufs.map(u => {
      const linha = u.casa ? 'onde moro' : plural(u.n, 'cidade', 'cidades');
      const rotulo = `${u.nome}, ${plural(u.n, 'cidade', 'cidades')}${u.casa ? ', onde moro' : ''}`;
      return `<a class="carimbo carimbo-postal" href="mapa.html#brasil/${esc(u.sigla)}" title="${esc(rotulo)}" aria-label="${esc(rotulo)}" style="--giro:${giro(u.sigla, 5)}deg;--tinta:${tinta(u.sigla)}">
        <span class="carimbo-tinta">${carimboEstado(k++, u.sigla, u.nome, u.casa ? 'casa' : plural(u.n, 'cidade', 'cidades'), u.casa ? '' : quandoCurto(u.data))}</span></a>`;
    }).join('');
    const cProx = proximos.map(p => `<button type="button" class="carimbo carimbo-proximo" data-abrir="ingresso:${esc(encodeURIComponent(p.i.id))}" aria-label="${esc(`${p.nome}, ${T.quandoMao(p.i.data)}: ${p.i.titulo}`)}" style="--giro:${giro(p.chave, 4)}deg">
        <span class="carimbo-tinta">${carimboProximo(k++, p.nome, quandoCurto(p.i.data))}</span>
        <span class="carimbo-legenda">${esc(p.i.titulo)}<small>${esc(T.quandoMao(p.i.data))}</small></span></button>`).join('');
    const cDesejo = desejos.map(d => `<a class="desejo" href="mapa.html#mundo/${esc(d.a2)}"><img src="${esc(T.arq(`assets/bandeiras/paises/${d.a2.toLowerCase()}.svg`))}" alt="">${esc(d.nome)}</a>`).join('');
    const manuais = D.viagens.filter(x => !x.exemplo).sort((a, b) => String(b.inicio || '').localeCompare(String(a.inicio || '')));

    $('conteudo').innerHTML = `${FILTRO_TINTA}
      <section class="pp-pagina">
        <header class="pp-cab"><h2>Países</h2><p>Na ordem em que fui carimbando, do primeiro ao mais recente.</p></header>
        <div class="carimbos">
          <a class="carimbo carimbo-casa" href="mapa.html#brasil" aria-label="Brasil, meu país" style="--giro:-3deg;--tinta:#3f6a3a">
            <span class="carimbo-tinta">${carimboPais(k++, 'Brasil', 'casa', 'meu país')}</span></a>
          ${cPais}
        </div>
      </section>
      <section class="pp-pagina">
        <header class="pp-cab"><h2>Estados do Brasil</h2><p>Carimbo de correio para cada estado, com quantas cidades conheci em cada um.</p></header>
        <div class="carimbos postais">${cEstados}</div>
      </section>
      ${cProx || cDesejo ? `<section class="pp-pagina pp-proximas">
        <header class="pp-cab"><h2>Próximos carimbos</h2><p>${cProx ? 'Viagens com ingresso comprado, que ainda não aconteceram. Elas só pintam o mapa depois da data.' : 'Lugares da lista de desejos.'}</p></header>
        ${cProx ? `<div class="carimbos">${cProx}</div>` : ''}
        ${cDesejo ? `<p class="desejos-titulo">Na lista de desejos</p><div class="desejos">${cDesejo}</div>` : ''}
      </section>` : ''}
      <section class="pp-pagina pp-recordes">
        <header class="pp-cab"><h2>Anotações</h2><p>Contas feitas com o que está guardado no site.</p></header>
        <dl class="recordes">${recordes.map(([t, v1, v2]) => `<div><dt>${esc(t)}</dt><dd><b>${esc(v1)}</b>${v2 ? `<span>${esc(v2)}</span>` : ''}</dd></div>`).join('')}</dl>
      </section>
      ${manuais.length ? `<h2 class="rot-manuais">Viagens escritas</h2><div class="roteiros">${manuais.map(x => `
        <button type="button" class="roteiro roteiro-manual" data-abrir="viagem:${esc(encodeURIComponent(x.id))}">
          <header><div><h2>${esc(x.titulo)}</h2><p>${esc(T.periodo(x.inicio, x.fim))}</p></div></header>
          ${x.lugares ? `<p class="onde">${esc(x.lugares)}</p>` : ''}${x.resumo ? `<p>${esc(x.resumo)}</p>` : ''}
        </button>`).join('')}</div>` : ''}`;
    T.abrirPeloEndereco();
  }


  // =================== Lista de desejos ===================
  // Achados do TikTok, YouTube, Instagram ou de qualquer site, agrupados por destino (país, ou estado no Brasil).
  // Cada destino junta também os pontos do catálogo que faltam ali e os ingressos já comprados para lá.
  const ACAO_FONTE = { tiktok: 'Abrir no TikTok', youtube: 'Abrir no YouTube', instagram: 'Abrir no Instagram', site: 'Abrir o link' };
  const CONTA_TIPO = { ver: ['para ver', 'para ver'], comer: ['para comer', 'para comer'], fazer: ['para fazer', 'para fazer'], ficar: ['lugar para ficar', 'lugares para ficar'], dica: ['dica', 'dicas'] };
  const fonteDe = d => d.fonte || T.fonteDoLink(d.link) || 'site';
  const nomeFonte = d => { const f = fonteDe(d); return f === 'site' ? (T.dominio(d.link) || 'Site') : T.FONTES[f]; };
  const ehVideo = d => { const f = fonteDe(d); return f === 'tiktok' || f === 'youtube' || (f === 'instagram' && /\/(reel|reels|tv)\//.test(d.link || '')); };
  const chaveDestino = o => {
    if (!o.pais && !o.uf && !o.ibge) return 'sem-destino';
    if ((o.pais || 'BR') !== 'BR') return o.pais;
    const uf = o.uf || (o.ibge ? (T.UF[T.ufDoIbge(o.ibge)] || [])[0] : '');
    return uf ? 'BR-' + uf : 'BR';
  };
  const resumoTipos = achados => {
    const cont = {};
    achados.forEach(a => { const t = CONTA_TIPO[a.tipo] ? a.tipo : 'ver'; cont[t] = (cont[t] || 0) + 1; });
    return juntar(Object.keys(CONTA_TIPO).filter(t => cont[t]).map(t => `${T.num(cont[t])} ${CONTA_TIPO[t][cont[t] === 1 ? 0 : 1]}`));
  };

  let DESTINOS = [];
  function montarDestinos() {
    const v = T.visitas();
    const mapa = new Map();
    const pegar = id => {
      if (!mapa.has(id)) {
        const br = id.startsWith('BR'), uf = br ? id.slice(3) : '', cod = uf ? T.ufPorSigla[uf] : 0;
        const sem = id === 'sem-destino';
        mapa.set(id, {
          id, br, uf, sem, pais: br ? 'BR' : id,
          nome: sem ? 'Sem destino ainda' : br ? (uf ? T.UF[cod][1] : 'Brasil') : T.nomePais(id),
          bandeira: sem ? '' : br ? (uf ? `assets/bandeiras/estados/${uf.toLowerCase()}.svg` : 'assets/bandeiras/paises/br.svg') : `assets/bandeiras/paises/${id.toLowerCase()}.svg`,
          mapa: sem ? '' : br ? `mapa.html#brasil${uf ? '/' + uf : ''}` : `mapa.html#mundo/${id}`,
          visitado: !sem && (br ? (uf ? v.ufs.has(cod) : true) : v.paises.has(id)),
          achados: [], ingressos: [], pontos: [], todosPontos: []
        });
      }
      return mapa.get(id);
    };
    D.desejos.forEach(d => pegar(chaveDestino(d)).achados.push(d));
    D.ingressos.filter(i => T.futuro(i) && !i.exemplo).forEach(i => pegar(chaveDestino(i)).ingressos.push(i));
    v.quero.forEach(a2 => pegar(a2));
    D.pontos.filter(p => p.status === 'quero' && !p.exemplo).forEach(p => pegar(chaveDestino(p)));
    mapa.forEach(dest => {
      dest.todosPontos = D.pontos.filter(p => !p.exemplo && chaveDestino(p) === dest.id);
      dest.pontos = dest.todosPontos.filter(p => !T.pontoFui(p)).sort((a, b) => (b.status === 'quero') - (a.status === 'quero'));
      dest.ingressos.sort((a, b) => String(a.data).localeCompare(String(b.data)));
      dest.achados.sort((a, b) => (a.feito === 'sim') - (b.feito === 'sim') || String(b.salvoEm || '').localeCompare(String(a.salvoEm || '')));
    });
    const pend = d => d.achados.filter(x => x.feito !== 'sim').length;
    DESTINOS = [...mapa.values()].sort((a, b) => a.sem - b.sem || (b.ingressos.length > 0) - (a.ingressos.length > 0)
      || String((a.ingressos[0] || {}).data || '').localeCompare(String((b.ingressos[0] || {}).data || ''))
      || pend(b) - pend(a) || a.nome.localeCompare(b.nome, 'pt'));
    return DESTINOS;
  }
  const destinoDoAchado = d => DESTINOS.find(x => x.id === chaveDestino(d));

  // capa: o print guardado, a capa do YouTube ou o desenho do lugar no catálogo
  function desenhoDoLugar(d, dest) {
    const l = dest ? dest.todosPontos : [];
    const norm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const alvo = [d.lugar, d.cidade].filter(Boolean).map(norm);
    const p = l.find(x => alvo.some(a => a && (norm(x.nome).includes(a) || norm(x.cidade) === a)))
      || l.find(x => x.status === 'quero') || l[0];
    return p ? (p.foto || p.silhueta || '') : '';
  }
  function capaAchado(d, dest, grande) {
    if (d.imagem) return `<img class="achado-img" src="${esc(T.arq(d.imagem))}" alt="" loading="lazy">`;
    const desenho = desenhoDoLugar(d, dest);
    const fundo = desenho ? `<img class="achado-desenho" src="${esc(T.arq(desenho))}" alt="" loading="lazy">` : '<span class="achado-liso"></span>';
    const yt = T.youtubeId(d.link);
    return fundo + (yt ? `<img class="achado-img" src="https://i.ytimg.com/vi/${esc(yt)}/${grande ? 'hqdefault' : 'mqdefault'}.jpg" alt="" loading="lazy" onerror="this.remove()">` : '');
  }

  function cartaoAchado(d, dest) {
    const onde = [d.lugar, d.cidade].filter(Boolean).join(', ');
    const f = fonteDe(d);
    return `<article class="achado${T.linkEmPe(d) ? ' em-pe' : ''}${d.feito === 'sim' ? ' feito' : ''}">
      <a class="achado-capa"${d.link ? ` href="${esc(d.link)}" target="_blank" rel="noopener"` : ''} aria-label="${esc(ACAO_FONTE[f] + ': ' + (d.titulo || ''))}">
        ${capaAchado(d, dest)}
        ${ehVideo(d) ? '<span class="achado-play" aria-hidden="true"></span>' : ''}
        <span class="achado-fonte f-${f}">${esc(nomeFonte(d))}</span>
        ${d.feito === 'sim' ? '<span class="achado-feito">Já fiz</span>' : ''}
      </a>
      <div class="achado-texto">
        <span class="achado-tipo t-${esc(d.tipo || 'ver')}">${esc(T.TIPOS_DESEJO[d.tipo] || 'Para ver')}</span>
        <h3><button type="button" data-abrir="achado:${esc(encodeURIComponent(d.id))}">${esc(d.titulo || 'Sem título')}</button>${T.selo(d)}</h3>
        ${onde ? `<p class="achado-onde">${esc(onde)}</p>` : ''}
        ${d.nota ? `<p class="achado-nota">${esc(d.nota)}</p>` : ''}
      </div></article>`;
  }

  function quadroDestino(dest, vis) {
    const resumo = dest.achados.length ? `${plural(dest.achados.length, 'achado', 'achados')}: ${resumoTipos(dest.achados)}` : 'Nada salvo ainda';
    const extra = dest.visitado && !dest.sem ? '. Já estive aqui, quero voltar' : '';
    const mostrar = 8;
    return `<section class="destino" id="destino-${esc(dest.id)}">
      <header class="destino-cab">
        ${dest.bandeira ? `<img class="destino-bandeira" src="${esc(T.arq(dest.bandeira))}" alt="">` : '<span class="destino-bandeira vazia"></span>'}
        <div class="destino-nome"><h2>${esc(dest.nome)}</h2><p>${esc(resumo + extra)}.</p></div>
        <div class="destino-acoes">
          ${dest.sem ? '' : `<button type="button" class="botao cheio" data-abrir="destino:${esc(encodeURIComponent(dest.id))}">Planejar</button>
          <a class="botao" href="${esc(dest.mapa)}">Ver no mapa</a>`}
        </div>
      </header>
      ${dest.ingressos.map(i => `<button type="button" class="destino-ingresso" data-abrir="ingresso:${esc(encodeURIComponent(i.id))}">
        <span>Ingresso comprado</span><b>${esc(i.titulo)}</b><small>${esc(T.quandoMao(i.data))}${i.hora ? ', ' + esc(i.hora) : ''}</small></button>`).join('')}
      ${vis.length ? `<div class="rolo">${vis.map(d => cartaoAchado(d, dest)).join('')}</div>`
        : `<p class="destino-vazio">${dest.achados.length ? 'Nenhum achado daqui com esses filtros.' : `Quando aparecer algo de ${esc(dest.nome)} no TikTok, no YouTube ou no Instagram, guarde pelo painel e ele cai aqui.`}</p>`}
      ${dest.pontos.length ? `<div class="destino-pontos"><p>No catálogo de pontos, ainda por conhecer</p><div class="pontos-mini">
        ${dest.pontos.slice(0, mostrar).map(p => `<button type="button" class="ponto-mini" data-abrir="ponto:${esc(encodeURIComponent(p.id))}">
          ${p.foto || p.silhueta ? `<img src="${esc(T.arq(p.foto || p.silhueta))}" alt="" loading="lazy">` : ''}<span>${esc(p.nome)}</span></button>`).join('')}
        ${dest.pontos.length > mostrar ? `<button type="button" class="ponto-mini mais" data-abrir="destino:${esc(encodeURIComponent(dest.id))}"><span>e mais ${T.num(dest.pontos.length - mostrar)}</span></button>` : ''}
      </div></div>` : ''}
    </section>`;
  }

  function textoDoDestino(dest) {
    const linhas = [dest.nome, ''];
    dest.ingressos.forEach(i => linhas.push(`Já comprado: ${i.titulo}, ${T.quandoMao(i.data)}${i.hora ? ', ' + i.hora : ''}`));
    if (dest.ingressos.length) linhas.push('');
    Object.keys(T.TIPOS_DESEJO).forEach(t => {
      const l = dest.achados.filter(a => (CONTA_TIPO[a.tipo] ? a.tipo : 'ver') === t && a.feito !== 'sim');
      if (!l.length) return;
      linhas.push(T.TIPOS_DESEJO[t]);
      l.forEach(a => linhas.push(`- ${a.titulo}${a.lugar || a.cidade ? ` (${[a.lugar, a.cidade].filter(Boolean).join(', ')})` : ''}${a.nota ? `. ${a.nota}` : ''}${a.link ? `\n  ${a.link}` : ''}`));
      linhas.push('');
    });
    if (dest.pontos.length) { linhas.push('No catálogo de pontos'); dest.pontos.forEach(p => linhas.push(`- ${p.nome}${p.cidade ? ` (${p.cidade})` : ''}`)); }
    return linhas.join('\n').trim() + '\n';
  }
  async function copiar(texto) {
    try { await navigator.clipboard.writeText(texto); return true; } catch (e) { /* usa o jeito antigo */ }
    const ta = T.el('textarea', { style: 'position:fixed;left:-9999px' }); ta.value = texto; document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove(); return ok;
  }
  document.addEventListener('click', async ev => {
    const b = ev.target.closest('[data-copiar-destino]');
    if (!b) return;
    const dest = DESTINOS.find(x => x.id === decodeURIComponent(b.dataset.copiarDestino));
    if (!dest) return;
    const ok = await copiar(textoDoDestino(dest));
    b.textContent = ok ? 'Lista copiada' : 'Não deu para copiar';
    setTimeout(() => { b.textContent = 'Copiar a lista'; }, 2200);
  });

  function registrarDesejos() {
    T.registrarDetalhe('achado', () => D.desejos, d => {
      const dest = destinoDoAchado(d);
      const f = fonteDe(d);
      const onde = [d.lugar, d.cidade, dest && !dest.sem ? dest.nome : ''].filter(Boolean).join(', ');
      return `
        <p class="quando">${esc(T.TIPOS_DESEJO[d.tipo] || 'Para ver')}${d.salvoEm ? `, guardado em ${esc(T.quandoMao(d.salvoEm))}` : ''}${d.feito === 'sim' ? '. Já fiz' : ''}</p>
        <h2>${esc(d.titulo || 'Sem título')} ${T.selo(d)}</h2>
        ${onde ? `<p class="sub">${esc(onde)}</p>` : ''}
        <div class="det-destaque achado-grande${T.linkEmPe(d) ? ' em-pe' : ''}">${capaAchado(d, dest, true)}<span class="achado-fonte f-${f}">${esc(nomeFonte(d))}</span></div>
        ${d.nota ? `<p>${esc(d.nota)}</p>` : ''}
        <div class="det-acoes">
          ${d.link ? `<a class="botao cheio" href="${esc(d.link)}" target="_blank" rel="noopener">${esc(ACAO_FONTE[f])}</a>` : ''}
          ${dest && !dest.sem ? `<button type="button" class="botao" data-abrir="destino:${esc(encodeURIComponent(dest.id))}">Tudo de ${esc(dest.nome)}</button>` : ''}
        </div>`;
    });
    T.registrarDetalhe('destino', () => DESTINOS, dest => {
      const grupos = Object.keys(T.TIPOS_DESEJO).map(t => [t, dest.achados.filter(a => (CONTA_TIPO[a.tipo] ? a.tipo : 'ver') === t)]).filter(([, l]) => l.length);
      return `
        <p class="quando">Lista de desejos</p>
        <h2 class="plano-titulo">${dest.bandeira ? `<img src="${esc(T.arq(dest.bandeira))}" alt="">` : ''}${esc(dest.nome)}</h2>
        <p class="sub">${dest.achados.length ? esc(`${plural(dest.achados.length, 'achado guardado', 'achados guardados')}: ${resumoTipos(dest.achados)}.`) : 'Nenhum achado guardado ainda.'} Tudo o que já está mapeado para quando eu for.</p>
        <div class="det-acoes">
          <button type="button" class="botao cheio" data-copiar-destino="${esc(encodeURIComponent(dest.id))}">Copiar a lista</button>
          ${dest.mapa ? `<a class="botao" href="${esc(dest.mapa)}">Ver no mapa</a>` : ''}
        </div>
        ${dest.ingressos.length ? `<h3>Já comprado</h3><ul class="plano-lista">${dest.ingressos.map(i => `<li><button type="button" class="link-detalhe" data-abrir="ingresso:${esc(encodeURIComponent(i.id))}">${esc(i.titulo)}</button><small>${esc(T.quandoMao(i.data))}${i.hora ? ', ' + esc(i.hora) : ''}</small></li>`).join('')}</ul>` : ''}
        ${grupos.map(([t, l]) => `<h3>${esc(T.TIPOS_DESEJO[t])}</h3><ul class="plano-lista">${l.map(a => `<li class="${a.feito === 'sim' ? 'feito' : ''}">
          ${a.link ? `<a href="${esc(a.link)}" target="_blank" rel="noopener">${esc(a.titulo)}</a>` : `<b>${esc(a.titulo)}</b>`}
          <span class="achado-fonte f-${fonteDe(a)}">${esc(nomeFonte(a))}</span>${a.feito === 'sim' ? ' <span class="etiqueta">Já fiz</span>' : ''}
          ${a.lugar || a.cidade ? `<small>${esc([a.lugar, a.cidade].filter(Boolean).join(', '))}</small>` : ''}
          ${a.nota ? `<p>${esc(a.nota)}</p>` : ''}</li>`).join('')}</ul>`).join('')}
        ${dest.pontos.length ? `<h3>No catálogo de pontos</h3><ul class="plano-pontos">${dest.pontos.map(p => `<li><button type="button" data-abrir="ponto:${esc(encodeURIComponent(p.id))}">
          ${p.foto || p.silhueta ? `<img src="${esc(T.arq(p.foto || p.silhueta))}" alt="" loading="lazy">` : ''}<span>${esc(p.nome)}${p.cidade ? `<small>${esc(p.cidade)}</small>` : ''}</span></button></li>`).join('')}</ul>` : ''}`;
    });
  }

  function paginaDesejos() {
    montarDestinos();
    registrarDesejos();
    const reais = D.desejos.filter(x => !x.exemplo);
    const comAchado = DESTINOS.filter(d => d.achados.some(a => !a.exemplo)).length;
    topo('Lista de desejos', reais.length
      ? `${plural(reais.length, 'achado guardado', 'achados guardados')} para ${plural(comAchado, 'destino', 'destinos')}. Quando for viajar, abra o destino e está tudo mapeado.`
      : 'O que eu vi no TikTok, no YouTube e no Instagram, guardado por destino. Quando for viajar, está tudo mapeado.');

    const f = { tipo: 'todos', busca: '', esconderFeitos: false };
    const cont = {};
    D.desejos.forEach(a => { const t = CONTA_TIPO[a.tipo] ? a.tipo : 'ver'; cont[t] = (cont[t] || 0) + 1; });
    $('filtros').appendChild(abas('Tipo', [['todos', 'Tudo', D.desejos.length]].concat(Object.keys(T.TIPOS_DESEJO).filter(t => cont[t]).map(t => [t, T.TIPOS_DESEJO[t], cont[t]])), f.tipo, v => { f.tipo = v; desenhar(); }));
    const busca = T.el('input', { type: 'search', placeholder: 'Buscar destino, lugar ou achado', 'aria-label': 'Buscar na lista de desejos', class: 'busca-desejos' });
    busca.addEventListener('input', () => { f.busca = busca.value.trim(); desenhar(); });
    const feitos = T.el('label', { class: 'check-feitos' }, '<input type="checkbox"> Esconder o que já fiz');
    feitos.querySelector('input').addEventListener('change', e => { f.esconderFeitos = e.target.checked; desenhar(); });
    $('filtros').append(busca, feitos);
    mostrarFiltros();

    const norm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    function desenhar() {
      const q = norm(f.busca), filtrando = f.tipo !== 'todos' || q || f.esconderFeitos;
      const quadros = DESTINOS.map(dest => {
        const nomeBate = q && norm(dest.nome).includes(q);
        const vis = dest.achados.filter(a => (f.tipo === 'todos' || (CONTA_TIPO[a.tipo] ? a.tipo : 'ver') === f.tipo)
          && (!f.esconderFeitos || a.feito !== 'sim')
          && (!q || nomeBate || norm([a.titulo, a.lugar, a.cidade, a.nota].join(' ')).includes(q)));
        if (filtrando && !vis.length && !(nomeBate && f.tipo === 'todos')) return '';
        return quadroDestino(dest, vis);
      }).filter(Boolean);
      const guia = `<aside class="como-guardar">
        <div><h2>Viu algo bom num vídeo?</h2><p>Guarde aqui para não perder: o link fica ligado ao destino.</p></div>
        <ol><li>Copie o link do vídeo ou do post.</li><li>No painel, abra Lista de desejos e clique em Novo achado.</li><li>Cole o link e escolha o destino e o tipo.</li></ol>
        <a class="botao cheio" href="painel.html#desejos">Abrir o painel</a></aside>`;
      $('conteudo').innerHTML = guia + (quadros.length ? quadros.join('') : '<div class="vazio">Nada com esses filtros.</div>');
    }
    desenhar();
    T.abrirPeloEndereco('achado');
  }


  // =================== Sobre ===================
  function paginaSobre() {
    const S = D.site;
    topo('Sobre mim', 'Quem escreve este diário.');
    mostrarFiltros();
    $('conteudo').innerHTML = `
      <article class="sobre">
        ${(S.sobre || []).map(p => `<p>${esc(p)}</p>`).join('')}
        ${S.meta ? `<p class="meta">Meta: ${esc(S.meta.replace(/\.$/, '').replace(/^./, c => c.toLowerCase()))}.</p>` : ''}
        <div class="contato">
          ${S.instagram ? `<a href="https://instagram.com/${esc(S.instagram)}" target="_blank" rel="noopener">${T.ICONES.instagram}@${esc(S.instagram)}</a>` : ''}
          <span>Para falar comigo, me chame no Instagram.</span>
        </div>
      </article>`;
  }

  ({ estadios: paginaEstadios, pontos: paginaPontos, ingressos: paginaIngressos, desejos: paginaDesejos, passaporte: paginaPassaporte, viagens: paginaPassaporte, sobre: paginaSobre })[pagina]();
})();
