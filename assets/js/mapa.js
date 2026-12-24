/* Página do mapa: o mapa em cima, com os números do que está na tela, e a lista do lugar escolhido embaixo */
(function () {
  'use strict';
  const D = T.dados;
  T.montarPagina('mapa.html');
  T.fundo('mapa');

  const $ = id => document.getElementById(id);
  const esc = T.esc;
  let vistaAtual = 'mundo';
  const atlas = new T.Atlas($('mapa'), { aoMudar: mostrar });
  window.atlas = atlas;

  const fui = p => T.pontoFui(p) && p.status !== 'falta';
  const noBrasil = o => (o.pais || 'BR') === 'BR';
  const ufDe = o => (o.ibge ? T.ufDoIbge(o.ibge) : T.ufPorSigla[o.uf]);
  const bandeiraUF = u => `assets/bandeiras/estados/${T.UF[u][0].toLowerCase()}.svg`;
  const bandeiraPais = a2 => `assets/bandeiras/paises/${a2.toLowerCase()}.svg`;
  const plural = (n, um, muitos) => `${T.num(n)} ${n === 1 ? um : muitos}`;
  const ano = d => (d ? String(d).slice(0, 4) : '');
  function pct(x) { if (!x) return '0%'; const v = x * 100; return (v < 0.1 ? v.toFixed(2) : v < 10 ? v.toFixed(1) : v.toFixed(0)).replace('.', ',') + '%'; }

  // ---------- botões do mapa ----------
  document.querySelectorAll('[data-zoom]').forEach(b => b.addEventListener('click', () => {
    const z = b.dataset.zoom;
    if (z === 'in') atlas.zoomPor(1.8); else if (z === 'out') atlas.zoomPor(1 / 1.8); else atlas.reiniciar();
  }));
  document.querySelectorAll('[data-vista]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.vista === 'brasil') atlas.irBrasil(); else atlas.irMundo();
  }));
  document.querySelectorAll('[data-camada]').forEach(b => b.addEventListener('click', () => {
    const liga = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', liga);
    atlas.o.camadas[b.dataset.camada] = liga;
    atlas.atualizar();
    textoRotas(vistaAtual);
  }));

  // ---------- rotas: quilômetros em linha reta, indo e voltando de BH ----------
  function textoRotas(vista) {
    const el = $('rotas-info');
    if (!el) return;
    if (!atlas.o.camadas.rotas || !T.contas) { el.textContent = ''; return; }
    const todas = atlas.ultimasRotas || [];
    const daqui = todas.filter(d => d.tipo === (vista === 'brasil' ? 'br' : 'mundo'));
    const tudo = T.contas.resumoRotas(todas), r = T.contas.resumoRotas(daqui);
    if (!todas.length) { el.textContent = ''; return; }
    const longe = r.maisLonge ? ` A mais longe é ${r.maisLonge.nome}, a ${T.contas.fmtKm(r.maisLonge.km)} km.` : '';
    el.innerHTML = `${vista === 'brasil' ? `No Brasil, ${plural(r.destinos, 'cidade', 'cidades')}` : `No exterior, ${plural(r.destinos, 'destino', 'destinos')}`}: ${T.contas.fmtKm(r.kmTotal)} km indo e voltando.${longe}
      Somando tudo, ${T.contas.fmtKm(tudo.kmTotal)} km em linha reta, ou <b>${T.contas.fmtVoltas(tudo.voltas)} ${tudo.voltas >= 2 || tudo.voltas < 1 ? 'voltas' : 'volta'} na Terra</b>.`;
  }

  // ---------- o que existe em cada lugar ----------
  const pontosFui = D.pontos.filter(fui);
  function cidadesDoPais(a2) {
    const m = new Map();
    const add = (nome, quando) => {
      if (!nome) return;
      const k = T.norm(nome);
      const atual = m.get(k);
      if (!atual) m.set(k, { nome, ano: ano(quando) });
      else if (quando && (!atual.ano || ano(quando) < atual.ano)) atual.ano = ano(quando);
    };
    D.lugares.exterior.filter(c => c.pais === a2).forEach(c => add(c.nome, c.ano));
    pontosFui.filter(p => p.pais === a2 && T.naAba(p)).forEach(p => add(p.cidade, p.data));
    D.ingressos.filter(i => i.pais === a2).forEach(i => add(i.cidade, i.data));
    D.estadios.filter(e => e.pais === a2).forEach(e => add(e.cidade, ''));
    return [...m.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
  }

  // anos em que estive num município (do cadastro ou dos pontos e ingressos dali)
  function anosMun(m) {
    if (m && m.ano) return String(m.ano);
    const anos = new Set();
    pontosFui.filter(p => +p.ibge === +m.ibge).forEach(p => p.data && anos.add(ano(p.data)));
    D.ingressos.filter(i => +i.ibge === +m.ibge).forEach(i => i.data && anos.add(ano(i.data)));
    const l = [...anos].sort();
    return l.length > 2 ? `${l[0]} a ${l[l.length - 1]}` : l.join(' e ');
  }

  // ---------- números do lugar na tela ----------
  function numeros(lista) {
    $('numeros').innerHTML = lista.filter(Boolean).map(([n, rot]) => `<div><b>${n}</b><span>${rot}</span></div>`).join('');
  }

  // ---------- listas embaixo do mapa ----------
  const linkItem = (tipo, id, nome, dir) =>
    `<li><button type="button" data-abrir="${tipo}:${esc(encodeURIComponent(id))}"><span>${esc(nome)}</span><span class="dir">${esc(dir || '')}</span></button></li>`;
  function coluna(titulo, itens, vazio, extra = '') {
    return `<div class="mp-col"><h3>${titulo}${itens.length ? ` <span>${itens.length}</span>` : ''}</h3>` +
      (itens.length ? `<ul>${itens.join('')}</ul>` : vazio ? `<p class="mp-vazio">${vazio}</p>` : '') + extra + '</div>';
  }
  // os pontos da aba Pontos turísticos ficam em cima; os outros lugares visitados, numa lista simples embaixo
  function colunasItens(pontos, estadios, ingressos) {
    const ordem = l => l.slice().sort((a, b) => String(b.data || '').localeCompare(String(a.data || '')) || a.nome.localeCompare(b.nome, 'pt'));
    const daAba = ordem(pontos.filter(T.naAba)), outros = ordem(pontos.filter(p => !T.naAba(p)));
    const extra = outros.length ? `<h4 class="mp-sub">Também passei por <span>${outros.length}</span></h4><ul>${outros.map(p => linkItem('ponto', p.id, p.nome, ano(p.data))).join('')}</ul>` : '';
    ingressos = ingressos.slice().sort((a, b) => String(b.data).localeCompare(String(a.data)));
    return coluna('Pontos turísticos', daAba.map(p => linkItem('ponto', p.id, p.nome, ano(p.data))), outros.length ? '' : 'Nenhum ponto visitado aqui ainda.', extra) +
      coluna('Estádios e ingressos', [
        ...estadios.map(e => linkItem('estadio', e.id, e.nome, 'estádio')),
        ...ingressos.map(i => linkItem('ingresso', i.id, i.titulo, T.data(i.data)))
      ], 'Nenhum estádio ou ingresso aqui.');
  }
  function ladrilho(attr, bandeira, nome, info, ativo) {
    return `<button type="button" class="mp-ladrilho${ativo ? '' : ' apagado'}" ${attr}>
      <img src="${T.arq(bandeira)}" alt="" loading="lazy"><span class="nome">${esc(nome)}</span><span class="info">${info}</span></button>`;
  }

  function mostrar(st) {
    const v = atlas.visitas, n = atlas.numeros();
    const vista = st.vista === 'indo' ? 'brasil' : st.vista;
    document.querySelectorAll('[data-vista]').forEach(b => b.setAttribute('aria-pressed', b.dataset.vista === vista));
    document.querySelector('.camada[data-camada="cidades"]').hidden = vista !== 'mundo';
    vistaAtual = vista;
    textoRotas(vista);
    const trilha = [];
    let titulo, det = '';

    if (vista === 'brasil' && !st.uf) {
      titulo = 'Brasil';
      const pontosBR = pontosFui.filter(noBrasil);
      numeros([[`${n.ufs}<small> de 27</small>`, 'estados'], [T.num(n.mun), n.mun === 1 ? 'município' : 'municípios'], [pct(n.pctBrasil), 'do território'], [pontosBR.filter(T.naAba).length, 'pontos turísticos']]);
      const ufs = Object.keys(T.UF).map(Number).sort((a, b) => (v.ufs.has(b) - v.ufs.has(a)) || T.UF[a][1].localeCompare(T.UF[b][1], 'pt'));
      det = `<header class="mp-det-cab"><h3>Estados</h3><p>Clique num estado para aproximar o mapa e ver os municípios.</p></header>
        <div class="mp-ladrilhos">${ufs.map(u => {
          const q = v.ufs.get(u) || 0;
          const pts = pontosBR.filter(p => ufDe(p) === u && T.naAba(p)).length;
          const info = q ? [plural(q, 'município', 'municípios'), pts ? plural(pts, 'ponto', 'pontos') : ''].filter(Boolean).join(', ') : 'ainda não fui';
          return ladrilho(`data-uf="${u}"`, bandeiraUF(u), T.UF[u][1], info, q);
        }).join('')}</div>`;
    } else if (vista === 'brasil') {
      const u = st.uf;
      titulo = T.UF[u][1];
      trilha.push(['brasil', 'Brasil']);
      const doEstado = o => noBrasil(o) && ufDe(o) === u;
      const pts = pontosFui.filter(doEstado), est = D.estadios.filter(doEstado), ing = D.ingressos.filter(doEstado);
      const q = v.ufs.get(u) || 0;
      numeros([[`${q}<small> de ${T.num(n.totalUF(u))}</small>`, 'municípios'], [pct(n.pctUF(u)), 'da área do estado'], [pts.filter(T.naAba).length, 'pontos turísticos'], est.length + ing.length ? [est.length + ing.length, 'estádios e ingressos'] : null]);
      const nomeMun = id => (atlas.munPorId.get(id) || { properties: {} }).properties.n || (T.municipio(id) || [])[1] || '';
      const muns = [...v.mun.values()].filter(m => T.ufDoIbge(m.ibge) === u).sort((a, b) => nomeMun(a.ibge).localeCompare(nomeMun(b.ibge), 'pt'));
      if (st.mun) {
        const m = v.mun.get(st.mun);
        const aqui = o => +o.ibge === st.mun;
        det += `<div class="mp-foco"><div><h3>${esc(nomeMun(st.mun))}</h3><p>${m ? T.TIPOS_LUGAR[m.tipo].nome + (anosMun(m) ? ' em ' + esc(anosMun(m)) : '') + (m.nota ? '. ' + esc(m.nota) : '') : 'Ainda não fui.'}</p></div>
          <div class="mp-colunas dentro">${colunasItens(pontosFui.filter(aqui), D.estadios.filter(aqui), D.ingressos.filter(aqui))}</div></div>`;
      }
      det += `<div class="mp-colunas">${coluna('Municípios', muns.map(m =>
        `<li><button type="button" data-mun="${m.ibge}" class="${m.ibge === st.mun ? 'atual' : ''}"><span>${esc(nomeMun(m.ibge))}</span><span class="dir"><i class="tipo ${m.tipo}"></i>${T.TIPOS_LUGAR[m.tipo].nome}${anosMun(m) ? ' em ' + esc(anosMun(m)) : ''}</span></button></li>`),
        `Nenhum município de ${T.UF[u][0]} marcado ainda.`)}${colunasItens(pts, est, ing)}</div>`;
    } else if (!st.pais) {
      titulo = 'Mundo';
      const exterior = [...v.paises.keys()].filter(a2 => a2 !== 'BR');
      const cidades = exterior.reduce((s, a2) => s + cidadesDoPais(a2).length, 0);
      const ptsFora = pontosFui.filter(p => !noBrasil(p) && T.naAba(p)).length;
      numeros([[`${v.paises.size}<small> de 195</small>`, 'países'], [cidades, 'cidades fora do Brasil'], [ptsFora, 'pontos turísticos fora'], v.quero.size ? [v.quero.size, 'na lista de desejos'] : null]);
      const paises = [...v.paises.keys()].sort((a, b) => (a === 'BR') - (b === 'BR') || T.nomePais(a).localeCompare(T.nomePais(b), 'pt'));
      det = `<header class="mp-det-cab"><h3>Países</h3><p>Clique num país para aproximar o mapa.</p></header>
        <div class="mp-ladrilhos">${paises.map(a2 => {
          const p = v.paises.get(a2);
          const info = a2 === 'BR' ? `${plural(v.mun.size, 'município', 'municípios')} em ${plural(v.ufs.size, 'estado', 'estados')}`
            : [plural(cidadesDoPais(a2).length, 'cidade', 'cidades'), [...p.anos].sort().join(', ')].filter(Boolean).join(', ');
          return ladrilho(`data-pais="${a2}"`, bandeiraPais(a2), T.nomePais(a2), esc(info), true);
        }).join('')}</div>`;
      if (v.quero.size) det += `<header class="mp-det-cab"><h3>Quero conhecer</h3></header><div class="mp-ladrilhos">${[...v.quero].map(a2 =>
        ladrilho(`data-pais="${a2}"`, bandeiraPais(a2), T.nomePais(a2), 'na lista de desejos', false)).join('')}</div>`;
    } else {
      const a2 = st.pais, p = v.paises.get(a2);
      titulo = T.nomePais(a2);
      trilha.push(['mundo', 'Mundo']);
      const daqui = o => o.pais === a2;
      const cid = cidadesDoPais(a2), pts = pontosFui.filter(daqui), est = D.estadios.filter(daqui), ing = D.ingressos.filter(daqui);
      numeros(p ? [[cid.length, cid.length === 1 ? 'cidade' : 'cidades'], [pts.filter(T.naAba).length, 'pontos turísticos'], p.anos.size ? [[...p.anos].sort().join(', '), p.anos.size > 1 ? 'anos' : 'ano'] : null] : []);
      if (!p) det = `<p class="mp-situacao">${v.quero.has(a2) ? 'Está na lista de desejos.' : 'Ainda não fui.'} ${D.pontos.some(daqui) ? `<a href="pontos.html">Ver os pontos turísticos de ${esc(T.nomePais(a2))}</a>.` : ''}</p>`;
      else det = `<div class="mp-colunas">${coluna('Cidades', cid.map(c => `<li><div class="linha"><span>${esc(c.nome)}</span><span class="dir">${esc(c.ano || '')}</span></div></li>`), 'Nenhuma cidade marcada.')}${colunasItens(pts, est, ing)}</div>`;
    }

    $('mp-titulo').textContent = titulo;
    $('trilha').innerHTML = trilha.map(([alvo, nome]) => `<button type="button" data-ir="${alvo}">${nome}</button><span class="sep">/</span>`).join('');
    $('detalhe').innerHTML = det;
    guardarEndereco(st, vista);
  }

  // ---------- cliques nas listas ----------
  function verMapa() {
    const r = $('mapa').getBoundingClientRect();
    if (r.top < 70 || r.bottom > innerHeight) $('mapa').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  document.querySelector('.mp-folha').addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b || b.dataset.abrir) return;
    if (b.dataset.ir === 'mundo') atlas.irMundo();
    else if (b.dataset.ir === 'brasil') atlas.irBrasil();
    else if (b.dataset.pais) { verMapa(); if (b.dataset.pais === 'BR') atlas.irBrasil(); else atlas.irMundo(b.dataset.pais); }
    else if (b.dataset.uf) { verMapa(); atlas.irBrasil(+b.dataset.uf); }
    else if (b.dataset.mun) { verMapa(); atlas.focarMun(+b.dataset.mun); }
  });

  // ---------- endereço (#brasil, #brasil/BA, #brasil/BA/2927408, #mundo/AR) ----------
  function guardarEndereco(st, vista) {
    let h = '#' + vista;
    if (vista === 'mundo' && st.pais) h += '/' + st.pais;
    if (vista === 'brasil' && st.uf) h += '/' + T.UF[st.uf][0];
    if (st.mun) h += '/' + st.mun;
    if (location.hash !== h) history.replaceState(null, '', h);
  }
  function lerEndereco() {
    const [vista, a, b] = location.hash.replace('#', '').split('/');
    if (vista === 'mundo') { if (a) atlas.irMundo(a.toUpperCase(), true); else atlas.irMundo(null, true); }
    else if (b) atlas.focarMun(+b);
    else atlas.irBrasil(a ? T.ufPorSigla[a.toUpperCase()] : null, true);
  }

  // ---------- busca ----------
  const entrada = $('busca'), saida = $('busca-resultados');
  let resultados = [], ativo = -1;
  const indice = [];
  atlas.paises.forEach(f => indice.push({ tipo: 'pais', id: f.id, nome: f.properties.n, extra: 'país', chave: T.norm(f.properties.n) }));
  Object.entries(T.UF).forEach(([c, u]) => indice.push({ tipo: 'uf', id: +c, nome: u[1], extra: 'estado', chave: T.norm(u[1]) }));
  THIGAS_GEO.municipios.forEach(m => indice.push({ tipo: 'mun', id: m[0], nome: m[1], extra: T.UF[m[2]][0], chave: T.norm(m[1]) }));
  D.lugares.exterior.forEach(c => indice.push({ tipo: 'cidade', id: c, nome: c.nome, extra: T.nomePais(c.pais), chave: T.norm(c.nome) }));

  entrada.addEventListener('input', () => {
    const q = T.norm(entrada.value);
    if (q.length < 2) { resultados = []; desenharBusca(); return; }
    const v = atlas.visitas;
    resultados = indice.filter(x => x.chave.includes(q))
      .map(x => ({ x, p: (x.chave.startsWith(q) ? 0 : 2) + (x.tipo === 'pais' || x.tipo === 'uf' ? 0 : 1) - ((x.tipo === 'mun' && v.mun.has(x.id)) || (x.tipo === 'pais' && v.paises.has(x.id)) ? 1 : 0) }))
      .sort((a, b) => a.p - b.p || a.x.nome.length - b.x.nome.length).slice(0, 12).map(r => r.x);
    ativo = resultados.length ? 0 : -1;
    desenharBusca();
  });
  entrada.addEventListener('keydown', ev => {
    if (!resultados.length) return;
    if (ev.key === 'ArrowDown') { ativo = (ativo + 1) % resultados.length; desenharBusca(); ev.preventDefault(); }
    else if (ev.key === 'ArrowUp') { ativo = (ativo - 1 + resultados.length) % resultados.length; desenharBusca(); ev.preventDefault(); }
    else if (ev.key === 'Enter' && ativo >= 0) { escolher(resultados[ativo]); ev.preventDefault(); }
    else if (ev.key === 'Escape') { resultados = []; desenharBusca(); }
  });
  function desenharBusca() {
    const v = atlas.visitas;
    saida.innerHTML = resultados.map((r, i) => {
      const ok = (r.tipo === 'mun' && v.mun.has(r.id)) || (r.tipo === 'pais' && v.paises.has(r.id)) || (r.tipo === 'uf' && v.ufs.has(r.id)) || r.tipo === 'cidade';
      return `<li><button type="button" data-i="${i}" class="${i === ativo ? 'ativo' : ''}"><span>${esc(r.nome)} ${ok ? '<span class="ok">✓</span>' : ''}</span><small>${esc(r.extra)}</small></button></li>`;
    }).join('');
  }
  saida.addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) { ev.stopPropagation(); escolher(resultados[+b.dataset.i]); } });
  function escolher(r) {
    resultados = []; desenharBusca(); entrada.value = ''; entrada.blur();
    if (r.tipo === 'pais') { if (r.id === 'BR') atlas.irBrasil(); else atlas.irMundo(r.id); }
    else if (r.tipo === 'uf') atlas.irBrasil(r.id);
    else if (r.tipo === 'mun') atlas.focarMun(r.id);
    else if (r.tipo === 'cidade') {
      const c = r.id;
      atlas.irMundo(c.pais, true);
      const p = atlas.projM([+c.lon, +c.lat]);
      const t = d3.zoomIdentity.translate(atlas.W / 2, atlas.H / 2).scale(10).translate(-p[0], -p[1]);
      atlas.svgM.transition().duration(800).call(atlas.zoomM.transform, t);
    }
  }
  document.addEventListener('click', ev => { if (!ev.target.closest('.busca')) { resultados = []; desenharBusca(); } });

  lerEndereco();
})();
