/* Thigas Trip: funções comuns a todas as páginas */
(function () {
  'use strict';

  // ---------- Dados ----------
  const D = (window.THIGAS_DADOS = window.THIGAS_DADOS || {});
  D.site = Object.assign({ titulo: 'Thigas Trip', autor: '', instagram: '', frase: '', sobre: [], meta: '' }, D.site || {});
  D.lugares = Object.assign({ municipios: [], paises: [], exterior: [], queroIr: [] }, D.lugares || {});
  ['estadios', 'pontos', 'ingressos', 'viagens', 'desejos'].forEach(k => { if (!Array.isArray(D[k])) D[k] = []; });

  const T = (window.T = {});
  T.dados = D;
  // Versão dos arquivos: muda a cada atualização para o navegador não mostrar imagem antiga guardada
  T.VERSAO = '2026-12-25d';
  T.arq = s => !s || /^(data:|blob:|https?:|#)/.test(s) ? s : s + (s.includes('?') ? '&' : '?') + 'v=' + T.VERSAO;

  // ---------- Estados ----------
  T.UF = {
    11: ['RO', 'Rondônia', 'Norte'], 12: ['AC', 'Acre', 'Norte'], 13: ['AM', 'Amazonas', 'Norte'],
    14: ['RR', 'Roraima', 'Norte'], 15: ['PA', 'Pará', 'Norte'], 16: ['AP', 'Amapá', 'Norte'],
    17: ['TO', 'Tocantins', 'Norte'], 21: ['MA', 'Maranhão', 'Nordeste'], 22: ['PI', 'Piauí', 'Nordeste'],
    23: ['CE', 'Ceará', 'Nordeste'], 24: ['RN', 'Rio Grande do Norte', 'Nordeste'], 25: ['PB', 'Paraíba', 'Nordeste'],
    26: ['PE', 'Pernambuco', 'Nordeste'], 27: ['AL', 'Alagoas', 'Nordeste'], 28: ['SE', 'Sergipe', 'Nordeste'],
    29: ['BA', 'Bahia', 'Nordeste'], 31: ['MG', 'Minas Gerais', 'Sudeste'], 32: ['ES', 'Espírito Santo', 'Sudeste'],
    33: ['RJ', 'Rio de Janeiro', 'Sudeste'], 35: ['SP', 'São Paulo', 'Sudeste'], 41: ['PR', 'Paraná', 'Sul'],
    42: ['SC', 'Santa Catarina', 'Sul'], 43: ['RS', 'Rio Grande do Sul', 'Sul'], 50: ['MS', 'Mato Grosso do Sul', 'Centro-Oeste'],
    51: ['MT', 'Mato Grosso', 'Centro-Oeste'], 52: ['GO', 'Goiás', 'Centro-Oeste'], 53: ['DF', 'Distrito Federal', 'Centro-Oeste']
  };
  T.ufPorSigla = {};
  Object.entries(T.UF).forEach(([c, v]) => { T.ufPorSigla[v[0]] = +c; });
  T.ufDoIbge = ibge => Math.floor(+ibge / 100000);

  // ---------- Lista de desejos ----------
  T.TIPOS_DESEJO = { ver: 'Para ver', comer: 'Para comer', fazer: 'Para fazer', ficar: 'Onde ficar', dica: 'Dica' };
  T.FONTES = { tiktok: 'TikTok', youtube: 'YouTube', instagram: 'Instagram', site: 'Site' };
  T.dominio = url => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  T.fonteDoLink = url => {
    const h = T.dominio(url);
    if (!h) return '';
    if (/(^|\.)tiktok\.com$/.test(h)) return 'tiktok';
    if (/(^|\.)(youtube\.com|youtu\.be)$/.test(h)) return 'youtube';
    if (/(^|\.)(instagram\.com|instagr\.am)$/.test(h)) return 'instagram';
    return 'site';
  };
  T.youtubeId = url => {
    const m = String(url || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/);
    return m ? m[1] : '';
  };
  // vídeo em pé (TikTok, Reels, Shorts) ou deitado
  T.linkEmPe = d => { const f = d.fonte || T.fonteDoLink(d.link); return f === 'tiktok' || f === 'instagram' || /youtube\.com\/shorts\//.test(d.link || ''); };

  T.REGIOES = { SA: 'América do Sul', CA: 'América Central', CB: 'Caribe', NA: 'América do Norte', EU: 'Europa', AF: 'África', AS: 'Ásia', OC: 'Oceania', AN: 'Antártida' };

  T.TIPOS_LUGAR = {
    morei: { nome: 'Morei', cor: 'var(--verde-escuro)' },
    visitei: { nome: 'Visitei', cor: 'var(--verde)' },
    passei: { nome: 'Passei', cor: 'var(--verde-claro)' }
  };
  const RANK = { morei: 3, visitei: 2, passei: 1 };
  T.CATEGORIAS = {
    natureza: 'Natureza', praia: 'Praia', historia: 'Centro histórico', museu: 'Museu', arquitetura: 'Arquitetura',
    religioso: 'Religioso', mirante: 'Mirante', parque: 'Parque', cidade: 'Cidade', vivencia: 'Vivência',
    sabor: 'Comida e bebida', festa: 'Festa', esporte: 'Esporte', aventura: 'Aventura', outro: 'Outro'
  };
  T.TIPOS_INGRESSO = {
    jogo: 'Jogo', show: 'Show', museu: 'Museu', parque: 'Parque', teatro: 'Teatro', festival: 'Festival', passeio: 'Passeio', outro: 'Outro'
  };

  // ---------- Utilidades ----------
  T.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  T.slug = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  T.norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  T.num = n => Number(n || 0).toLocaleString('pt-BR');
  const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const MESES_LONGOS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  T.MESES = MESES;
  T.partesData = d => {
    const m = String(d || '').match(/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/);
    return m ? { ano: +m[1], mes: m[2] ? +m[2] : null, dia: m[3] ? +m[3] : null } : null;
  };
  T.data = d => {
    const p = T.partesData(d);
    if (!p) return '';
    if (p.dia) return `${p.dia} ${MESES[p.mes - 1]}. ${p.ano}`;
    if (p.mes) return `${MESES_LONGOS[p.mes - 1]} de ${p.ano}`;
    return String(p.ano);
  };
  T.periodo = (a, b) => {
    const pa = T.partesData(a), pb = T.partesData(b);
    if (!pa) return '';
    if (!pb || a === b) return T.data(a);
    if (pa.ano === pb.ano && pa.mes === pb.mes && pa.dia && pb.dia) return `${pa.dia} a ${pb.dia} ${MESES[pa.mes - 1]}. ${pa.ano}`;
    if (pa.ano === pb.ano && pa.dia && pb.dia) return `${pa.dia} ${MESES[pa.mes - 1]}. a ${pb.dia} ${MESES[pb.mes - 1]}. ${pa.ano}`;
    return `${T.data(a)} a ${T.data(b)}`;
  };
  T.dinheiro = (v, moeda) => {
    if (v === '' || v == null || isNaN(+v)) return '';
    try { return (+v).toLocaleString('pt-BR', { style: 'currency', currency: moeda || 'BRL' }); }
    catch (e) { return `${moeda || ''} ${(+v).toFixed(2)}`; }
  };
  T.nomePais = a2 => {
    if (a2 === 'BR') return 'Brasil';
    const g = window.THIGAS_GEO && THIGAS_GEO.mundo;
    if (g) {
      if (!T._paisNome) {
        T._paisNome = {};
        g.objects.countries.geometries.forEach(x => { T._paisNome[x.id] = x.properties.n; });
      }
      if (T._paisNome[a2]) return T._paisNome[a2];
    }
    try { return new Intl.DisplayNames(['pt-BR'], { type: 'region' }).of(a2); } catch (e) { return a2; }
  };
  T.lugarTexto = o => {
    if (!o) return '';
    const partes = [];
    if (o.cidade) partes.push(o.cidade);
    if ((o.pais || 'BR') === 'BR') { if (o.uf) partes.push(o.uf); }
    else partes.push(T.nomePais(o.pais));
    return partes.join(', ');
  };
  // hash simples e estável (para rotações e cores decorativas)
  T.hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  T.foto = caminho => caminho ? T.esc(caminho) : '';

  T.el = (tag, attrs, html) => {
    const e = document.createElement(tag);
    if (attrs) Object.entries(attrs).forEach(([k, v]) => { if (v != null) e.setAttribute(k, v); });
    if (html != null) e.innerHTML = html;
    return e;
  };

  // Carrega um .js (funciona abrindo o site direto do disco, sem servidor)
  const carregados = {};
  T.script = src => carregados[src] || (carregados[src] = new Promise((ok, erro) => {
    const s = document.createElement('script');
    s.src = T.arq(T.raiz + src);
    s.onload = ok;
    s.onerror = () => erro(new Error('Não foi possível carregar ' + src));
    document.head.appendChild(s);
  }));
  T.raiz = '';
  T.geo = (...nomes) => Promise.all(nomes.map(n => T.script(`geo/${n}.js`))).then(() => window.THIGAS_GEO);

  // ---------- O que já foi visitado ----------
  // pontos: "fui" (já fui), "quero" (quero ir) ou "falta" (do catálogo, ainda não fui)
  // Aeroporto que o monitor de passagens usa para um destino (geo/aeroportos.js):
  // o "aeroporto" escrito no item, depois a cidade, depois o estado (Brasil), depois o país.
  T.aeroportoDe = o => {
    if (!o) return '';
    const escrito = String(o.aeroporto || '').trim().toUpperCase();
    if (/^[A-Z]{3}$/.test(escrito)) return escrito;
    const A = window.THIGAS_GEO && window.THIGAS_GEO.aeroportos;
    if (!A) return '';
    const pais = o.pais || (o.uf ? 'BR' : ''), uf = o.uf || (o.ibge && T.ufDoIbge ? (T.UF[T.ufDoIbge(o.ibge)] || [])[0] : '');
    const regiao = pais === 'BR' ? uf : pais;
    for (const nome of [o.cidade, o.lugar]) {
      const achou = nome && regiao && A.cidades[T.norm(nome) + '|' + regiao];
      if (achou) return achou;
    }
    if (pais === 'BR') return (uf && A.estados[uf]) || '';
    return A.paises[pais] || '';
  };
  T.pontoFui = p => (p.status || 'fui') === 'fui';
  // naAba: false deixa o lugar fora da aba Pontos turísticos (ele continua como visitado no mapa)
  T.naAba = p => p.naAba !== false;
  // ingresso com data depois de hoje: viagem comprada que ainda não aconteceu (não pinta o mapa)
  T.hojeISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  T.futuro = x => !!(x && x.data && String(x.data).slice(0, 10) > T.hojeISO());
  // Junta os lugares marcados com estádios, pontos turísticos e ingressos.
  T.visitas = function () {
    const L = D.lugares;
    const mun = new Map();
    const addMun = (ibge, tipo, origem) => {
      ibge = +ibge;
      if (!ibge) return;
      const atual = mun.get(ibge);
      if (!atual) mun.set(ibge, { ibge, tipo, nome: origem.nome || origem.cidade || '', nota: origem.nota || '', ano: origem.ano || '', origens: [origem] });
      else {
        if (RANK[tipo] > RANK[atual.tipo]) atual.tipo = tipo;
        atual.origens.push(origem);
        if (!atual.nota && origem.nota) atual.nota = origem.nota;
      }
    };
    L.municipios.forEach(m => addMun(m.ibge, RANK[m.tipo] ? m.tipo : 'visitei', m));
    // conteúdo de exemplo não pinta o mapa
    const reais = lista => lista.filter(x => !x.exemplo);
    reais(D.estadios).forEach(e => (e.pais || 'BR') === 'BR' && addMun(e.ibge, 'visitei', e));
    reais(D.pontos).forEach(p => T.pontoFui(p) && (p.pais || 'BR') === 'BR' && addMun(p.ibge, 'visitei', p));
    const feitos = reais(D.ingressos).filter(i => !T.futuro(i));
    feitos.forEach(i => (i.pais || 'BR') === 'BR' && addMun(i.ibge, 'visitei', i));

    const ufs = new Map();
    mun.forEach((v, id) => { const u = T.ufDoIbge(id); ufs.set(u, (ufs.get(u) || 0) + 1); });

    const paises = new Map();
    const addPais = (a2, info) => {
      if (!a2) return;
      a2 = a2.toUpperCase();
      if (!paises.has(a2)) paises.set(a2, { pais: a2, anos: new Set(), cidades: [], nota: '' });
      const p = paises.get(a2);
      if (info) {
        if (info.ano) p.anos.add(+info.ano);
        if (info.data) { const pd = T.partesData(info.data); if (pd) p.anos.add(pd.ano); }
        if (info.nota && !p.nota) p.nota = info.nota;
      }
      return p;
    };
    if (mun.size) addPais('BR');
    L.paises.forEach(p => addPais(typeof p === 'string' ? p : p.pais, typeof p === 'string' ? null : p));
    L.exterior.forEach(c => { const p = addPais(c.pais, c); if (p) p.cidades.push(c); });
    reais(D.estadios).forEach(e => e.pais && e.pais !== 'BR' && addPais(e.pais, e));
    reais(D.pontos).forEach(p => T.pontoFui(p) && p.pais && p.pais !== 'BR' && addPais(p.pais, p));
    feitos.forEach(i => i.pais && i.pais !== 'BR' && addPais(i.pais, i));

    const quero = new Set();
    L.queroIr.forEach(a2 => { a2 = String(a2).toUpperCase(); if (!paises.has(a2)) quero.add(a2); });
    reais(D.pontos).forEach(p => p.status === 'quero' && p.pais && !paises.has(p.pais) && quero.add(p.pais));
    reais(D.desejos).forEach(d => d.pais && d.pais !== 'BR' && d.feito !== 'sim' && !paises.has(d.pais) && quero.add(d.pais));

    return { mun, ufs, paises, quero };
  };

  // ---------- Topo e rodapé ----------
  T.ICONES = {
    marca: '<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="16" fill="#f0b04f"/><circle cx="17" cy="17.5" r="6.2" fill="#fff4dc"/><path d="M1.6 21.5 9 14.2l4.6 4.4 5.2-6.4 6.6 7.4 3-2.6 4 4.5A16 16 0 0 1 1.6 21.5z" fill="#c95a20"/><path d="M3.6 26.6 10.2 21l5 3.6 6.4-5 9 7A16 16 0 0 1 3.6 26.6z" fill="#344a1b"/></svg>',
    estadio: '<svg viewBox="0 0 64 48" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true"><ellipse cx="32" cy="26" rx="29" ry="18"/><ellipse cx="32" cy="26" rx="19" ry="10.5"/><path d="M32 15.5v21M24 26a8 5 0 0 0 16 0a8 5 0 0 0-16 0"/><path d="M8 13l-2-8M56 13l2-8M32 8V2" stroke-linecap="round"/></svg>',
    ingresso: '<svg viewBox="0 0 64 48" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true"><path d="M6 10h52v9a5 5 0 0 0 0 10v9H6v-9a5 5 0 0 0 0-10z"/><path d="M42 12v24" stroke-dasharray="3 3"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>'
  };
  T.PAGINAS = [
    ['index.html', 'Início'],
    ['mapa.html', 'Mapa'],
    ['desejos.html', 'Desejos'],
    ['estadios.html', 'Estádios'],
    ['pontos.html', 'Pontos turísticos'],
    ['ingressos.html', 'Ingressos'],
    ['sobre.html', 'Sobre']
  ];
  T.montarPagina = function (atual) {
    const topo = document.getElementById('topo');
    if (topo) {
      const link = ([href, nome]) => `<a href="${href}"${href === atual ? ' aria-current="page"' : ''}>${nome}</a>`;
      topo.innerHTML = `
        <a class="marca" href="index.html" aria-label="${T.esc(D.site.titulo)}, página inicial">${T.ICONES.marca}<span>${T.esc(D.site.titulo)}</span></a>
        <button class="menu-botao" aria-expanded="false" aria-controls="menu-principal">Menu</button>
        <nav id="menu-principal" aria-label="Páginas do site">${T.PAGINAS.map(link).join('')}</nav>`;
      const botao = topo.querySelector('.menu-botao');
      botao.addEventListener('click', () => { const ab = topo.classList.toggle('aberto'); botao.setAttribute('aria-expanded', ab); });
    }
    const rodape = document.getElementById('rodape');
    if (rodape) {
      const ig = D.site.instagram ? `<a href="https://instagram.com/${T.esc(D.site.instagram)}" target="_blank" rel="noopener">Instagram @${T.esc(D.site.instagram)}</a>` : '';
      rodape.innerHTML = `<span>${T.esc(D.site.titulo)}, diário de viagens de ${T.esc(D.site.autor || 'Thiago')}</span>${ig}<a href="painel.html">Editar o diário</a>`;
    }
  };

  // Mapa-múndi simples (fundo das páginas e da página inicial)
  T.mundoSimples = function (el, opts) {
    const G = window.THIGAS_GEO;
    if (!G || !G.mundo || !window.d3 || !window.topojson) return;
    opts = opts || {};
    const W = el.clientWidth || innerWidth, H = el.clientHeight || innerHeight;
    const paises = topojson.feature(G.mundo, G.mundo.objects.countries).features.filter(f => f.id !== 'AQ');
    const v = T.visitas();
    const proj = d3.geoEqualEarth().rotate([-10, 0]).fitExtent([[W * (opts.margem || 0.04), H * 0.08], [W * (1 - (opts.margem || 0.04)), H * 0.94]], { type: 'FeatureCollection', features: paises });
    const path = d3.geoPath(proj);
    const svg = d3.select(el).html('').append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('preserveAspectRatio', 'xMidYMid slice').attr('aria-hidden', 'true');
    svg.append('g').selectAll('path').data(paises).join('path').attr('class', f => v.paises.has(f.id) ? 'visitado' : null).attr('d', path);
    if (opts.cidades) {
      const pts = D.lugares.exterior.filter(c => c.lat && c.lon).map(c => proj([+c.lon, +c.lat]));
      svg.append('g').selectAll('circle').data(pts).join('circle').attr('cx', d => d[0]).attr('cy', d => d[1]).attr('r', 3);
    }
  };

  // Paisagem no topo da página (fotos/fundos), com a borda de papel rasgado
  T.paisagem = function (pagina) {
    const el = document.getElementById('paisagem');
    if (!el) return;
    document.body.classList.add('com-paisagem');
    const src = (D.site.fundos || {})[pagina] || `fotos/fundos/${pagina}.jpg`;
    // caminho absoluto: a variável é usada dentro do CSS, que fica em outra pasta
    el.style.setProperty('--img', `url("${new URL(T.arq(src), location.href).href}")`);
    if (!el.querySelector('.rasgo')) {
      let h = T.hash(pagina), d = 'M0,40 L0,22';
      for (let x = 0; x <= 1200; x += 10) { h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; d += ` L${x},${(14 + (h % 1000) / 1000 * 16).toFixed(1)}`; }
      el.insertAdjacentHTML('beforeend', `<svg class="rasgo" viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true"><path d="${d} L1200,40 Z"/></svg>`);
    }
  };
  T.fundo = T.paisagem;
  // leve inclinação, sempre a mesma para cada item (papel colado à mão)
  T.giro = (id, max) => { const m = max == null ? 1.6 : max; return ((T.hash(id) % 1000) / 1000 * 2 - 1) * m; };
  T.estiloGiro = (id, max) => `--giro:${T.giro(id, max).toFixed(2)}deg;--fita:${(T.giro(id + 'f', 6)).toFixed(1)}deg`;

  // ---------- Valores: moeda local e convertido em reais ----------
  const MOEDAS = { BRL: ['R$', 2], USD: ['US$', 2], EUR: ['€', 2], GBP: ['£', 2], ARS: ['ARS', 0], UYU: ['UYU', 0], PYG: ['₲', 0], CLP: ['CLP', 0], COP: ['COP', 0], BOB: ['Bs', 2], PEN: ['S/', 2], MXN: ['MX$', 2], DOP: ['RD$', 2] };
  T.moeda = (v, m) => {
    const [s, d] = MOEDAS[m || 'BRL'] || [m, 2];
    return `${s} ${(+v).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d })}`;
  };
  T.valor = function (i) {
    if (!i || i.valor === '' || i.valor == null || isNaN(+i.valor)) return null;
    const m = i.moeda || 'BRL';
    const ate = i.valorAte !== '' && i.valorAte != null && !isNaN(+i.valorAte) ? +i.valorAte : null;
    if (+i.valor === 0 && !ate) return { local: 'Gratuito', reais: '', estimado: false, cambio: '', obs: i.fonteValor || '' };
    const local = T.moeda(i.valor, m) + (ate ? ' a ' + T.moeda(ate, m) : '');
    let reais = '';
    if (m !== 'BRL' && i.valorBRL !== '' && i.valorBRL != null && !isNaN(+i.valorBRL)) {
      const taxa = +i.valorBRL / +i.valor;
      reais = '≈ ' + T.moeda(+i.valorBRL, 'BRL') + (ate ? ' a ' + T.moeda(ate * taxa, 'BRL') : '');
    }
    return { local, reais, estimado: !!i.estimado, cambio: i.cambio || '', obs: i.fonteValor || '' };
  };
  T.valorHTML = function (i) {
    const v = T.valor(i);
    if (!v) return '';
    return `<span class="valor-linha">${T.esc(v.local)}${v.reais ? ` <span class="conv">${T.esc(v.reais)}</span>` : ''}</span>${v.estimado ? ' <span class="etiqueta est">estimado</span>' : ''}`;
  };
  T.carregarFoto = function (src, ok) {
    if (!src) return;
    const img = new Image();
    img.onload = () => { if (img.naturalWidth > 200) ok(src); };
    img.src = src;
  };

  // Capa de estádio sem foto: cores do time com o desenho do estádio
  T.capaEstadio = function (e) {
    const c1 = (e.cores && e.cores[0]) || '#6d7886', c2 = (e.cores && e.cores[1]) || '#fffaf1';
    return `<div class="capa-cor" style="--c1:${T.esc(c1)};--c2:${T.esc(c2)}"><i class="faixa-capa"></i>${T.ICONES.estadio}</div>`;
  };

  // ---------- Janela de detalhes (modal) ----------
  T.abrirJanela = function (html, classe) {
    let dlg = document.getElementById('janela');
    if (!dlg) {
      dlg = T.el('dialog', { id: 'janela', class: 'janela' });
      document.body.appendChild(dlg);
      dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener('close', () => { document.body.classList.remove('sem-rolagem'); });
    }
    dlg.className = 'janela ' + (classe || '');
    dlg.innerHTML = `<button class="janela-fechar">Fechar</button><div class="janela-corpo" tabindex="-1">${html}</div>`;
    dlg.querySelector('.janela-fechar').addEventListener('click', () => dlg.close());
    document.body.classList.add('sem-rolagem');
    dlg.showModal();
    dlg.querySelector('.janela-corpo').focus();
    return dlg;
  };

  // ---------- Desenhos gerados ----------
  // Figurinha de estádio desenhada quando não há foto
  T.desenhoEstadio = function (cores, semente) {
    const c1 = (cores && cores[0]) || '#2b3a46';
    const c2 = (cores && cores[1]) || '#ffffff';
    const h = T.hash(semente || c1);
    const formato = h % 3; // 0 oval, 1 retangular, 2 ferradura
    const arq = formato === 1
      ? `<rect x="14" y="20" width="172" height="120" rx="18" fill="${c1}"/><rect x="24" y="30" width="152" height="100" rx="10" fill="${c2}" opacity=".28"/>`
      : `<ellipse cx="100" cy="80" rx="90" ry="64" fill="${c1}"/><ellipse cx="100" cy="80" rx="78" ry="53" fill="${c2}" opacity=".28"/>`;
    const fatias = [];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const x1 = 100 + Math.cos(a) * 60, y1 = 80 + Math.sin(a) * 42, x2 = 100 + Math.cos(a) * 92, y2 = 80 + Math.sin(a) * 66;
      fatias.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`);
    }
    const aberto = formato === 2 ? `<path d="M100 80 L200 40 L200 120 Z" fill="var(--papel)"/>` : '';
    return `<svg class="desenho-estadio" viewBox="0 0 200 160" role="img" aria-hidden="true">
      <rect width="200" height="160" fill="var(--papel-2)"/>
      ${arq}
      <g stroke="${c2}" stroke-opacity=".35" stroke-width="1">${fatias.join('')}</g>
      ${aberto}
      <rect x="58" y="52" width="84" height="56" rx="2" fill="#3f8f4f"/>
      <g fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1.2">
        <rect x="62" y="56" width="76" height="48"/><line x1="100" y1="56" x2="100" y2="104"/>
        <circle cx="100" cy="80" r="8"/><rect x="62" y="70" width="10" height="20"/><rect x="128" y="70" width="10" height="20"/>
      </g>
      <g fill="#3f8f4f" opacity=".5"><rect x="58" y="52" width="10.5" height="56"/><rect x="79" y="52" width="10.5" height="56"/><rect x="100" y="52" width="10.5" height="56"/><rect x="121" y="52" width="10.5" height="56"/></g>
    </svg>`;
  };

  // Miniatura de localização: o estado (ou país) com um ponto
  T.miniLocal = function (item, opts) {
    const G = window.THIGAS_GEO;
    if (!G || !window.d3 || !window.topojson) return '';
    opts = opts || {};
    const w = opts.w || 160, h = opts.h || 120;
    const pais = item.pais || 'BR';
    let forma = null;
    const malhaUF = G.brasil || G.estadosBR;
    if (pais === 'BR' && malhaUF) {
      const uf = item.ibge ? T.ufDoIbge(item.ibge) : T.ufPorSigla[item.uf];
      if (!T._ufFeat) T._ufFeat = new Map(topojson.feature(malhaUF, malhaUF.objects.estados).features.map(f => [+f.id, f]));
      forma = T._ufFeat.get(uf) || null;
    }
    // cartão-postal: o contorno da própria cidade, para pontos na mesma cidade ficarem diferentes
    if (opts.cidade && pais === 'BR' && item.ibge && G.brasil && G.brasil.objects.municipios) {
      if (!T._munGeo) T._munGeo = new Map(G.brasil.objects.municipios.geometries.map(g => [+g.id, g]));
      const g = T._munGeo.get(+item.ibge);
      if (g) forma = topojson.feature(G.brasil, g);
    }
    if (!forma && G.mundo) {
      if (!T._paisFeat) T._paisFeat = new Map(topojson.feature(G.mundo, G.mundo.objects.countries).features.map(f => [f.id, f]));
      forma = T._paisFeat.get(pais) || null;
    }
    if (!forma) return '';
    let lon = +item.lon, lat = +item.lat;
    if ((!lon || !lat) && item.ibge && G.municipios) {
      const m = T.municipio(item.ibge);
      if (m) { lat = m[3]; lon = m[4]; }
    }
    // países com territórios distantes: foca na parte que contém o ponto ou na maior
    let alvo = forma;
    if (forma.geometry.type === 'MultiPolygon' && pais !== 'BR') {
      const partes = forma.geometry.coordinates.map(c => ({ type: 'Feature', geometry: { type: 'Polygon', coordinates: c } }));
      const comPonto = lon && lat ? partes.find(p => d3.geoContains(p, [lon, lat])) : null;
      alvo = comPonto || partes.sort((a, b) => d3.geoArea(b) - d3.geoArea(a))[0];
      if (d3.geoArea(alvo) < d3.geoArea(forma) * 0.6) alvo = comPonto || alvo;
    }
    const m = opts.cidade ? 22 : 8;
    const proj = d3.geoMercator().fitExtent([[m, m], [w - m, h - m]], alvo);
    const caminho = d3.geoPath(proj);
    const pt = lon && lat ? proj([lon, lat]) : null;
    return `<svg class="mini-local" viewBox="0 0 ${w} ${h}" role="img" aria-label="Localização em ${T.esc(T.lugarTexto(item))}">
      <path d="${caminho(forma)}" class="mini-terra"/>
      ${pt ? `<circle cx="${pt[0].toFixed(1)}" cy="${pt[1].toFixed(1)}" r="9" class="mini-halo"/><circle cx="${pt[0].toFixed(1)}" cy="${pt[1].toFixed(1)}" r="4" class="mini-ponto"/>` : ''}
    </svg>`;
  };

  T.municipio = function (ibge) {
    const G = window.THIGAS_GEO;
    if (!G || !G.municipios) return null;
    if (!T._munIdx) T._munIdx = new Map(G.municipios.map(m => [m[0], m]));
    return T._munIdx.get(+ibge) || null;
  };


  // ---------- Peças reaproveitadas (início e páginas) ----------
  const MESES_L = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  T.quandoMao = d => {
    const p = T.partesData(d);
    if (!p) return '';
    return p.dia ? `${p.dia} de ${MESES_L[p.mes - 1]} de ${p.ano}` : p.mes ? `${MESES_L[p.mes - 1]} de ${p.ano}` : String(p.ano);
  };
  T.localEvento = i => {
    const est = i.estadio && D.estadios.find(e => e.id === i.estadio);
    return [i.local || (est && est.nome), T.lugarTexto(i)].filter(Boolean).join(', ');
  };
  // uma linha escrita à mão embaixo do ingresso: placar, quem fechou a noite ou a nota
  T.extraEvento = i => {
    const prog = (i.programacao || []).filter(l => l && l.atracao);
    if (i.tipo === 'jogo' && i.placar) {
      const fim = prog.slice().reverse().find(l => String(l.atracao).includes(i.placar));
      return fim ? fim.atracao : `placar: ${i.placar}`;
    }
    if (prog.length) {
      const palco = prog[0].palco;
      const doPalco = prog.filter(l => l.palco === palco);
      return `${prog.length} atrações, ${doPalco[doPalco.length - 1].atracao} fechou o ${palco || 'dia'}`;
    }
    return i.nota || '';
  };
  T.ultimaVisita = id => {
    const e = D.estadios.find(x => x.id === id) || {};
    return D.ingressos.filter(i => i.estadio === id && !T.futuro(i)).map(i => i.data || '').sort().pop() || e.primeiraVisita || '';
  };
  T.selo = item => item && item.exemplo ? '<span class="selo-exemplo" title="Conteúdo de exemplo. Apague pelo painel.">exemplo</span>' : '';
})();
