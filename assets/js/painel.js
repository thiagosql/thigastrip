/* Painel de edição: tudo roda no navegador e grava nos arquivos da pasta dados/ */
(function () {
  'use strict';
  const D = T.dados;
  T.montarPagina('painel.html');
  const $ = id => document.getElementById(id);
  const esc = T.esc;

  // =================== avisos ===================
  let tAviso;
  function aviso(txt, erro) {
    const a = $('aviso');
    a.textContent = txt;
    a.classList.toggle('erro', !!erro);
    a.classList.add('visivel');
    clearTimeout(tAviso);
    tAviso = setTimeout(() => a.classList.remove('visivel'), erro ? 7000 : 3200);
  }

  // =================== pasta do site e gravação ===================
  const temAPI = 'showDirectoryPicker' in window;
  let pasta = null;
  const sujos = new Set();

  const CABECALHOS = {
    site: '/* Textos gerais do site. Pode editar aqui ou pelo painel (painel.html). */',
    lugares: '/* Lugares por onde passei. Pode editar aqui ou pelo painel (painel.html).\n   municipios: cidades do Brasil pelo código do IBGE. tipo: "morei", "visitei" ou "passei".\n   paises: países visitados (código de 2 letras). O Brasil entra sozinho.\n   exterior: cidades fora do Brasil, com latitude e longitude.\n   queroIr: países que quero conhecer. */',
    estadios: "/* Estádios visitados. Pode editar aqui ou pelo painel (painel.html).\n   Os jogos e tours de cada estádio vêm dos ingressos que apontam para ele (campo \"estadio\").\n   foto: caminho dentro da pasta do site, por exemplo \"fotos/estadios/mineirao.jpg\".\n   desenho: planta do estádio vista de cima (SVG), feita com o contorno real do OpenStreetMap.\n   cores: a primeira é a cor do time, usada nas arquibancadas quando não há desenho. */",
    pontos: "/* Pontos turísticos e vivências. Pode editar aqui ou pelo painel (painel.html).\n   status: \"fui\" (já fui, pinta o mapa), \"quero\" (lista de desejos) ou \"falta\" (do catálogo, ainda não fui).\n   categoria: natureza, praia, historia, museu, arquitetura, religioso, mirante, parque, cidade, vivencia, sabor, festa, esporte, aventura, outro.\n   Para o Brasil, \"ibge\" é o código do município (assim ele também pinta o mapa).\n   silhueta: o desenho do lugar (fotos/pontos/silhuetas, feitos à mão, ou fotos/pontos/catalogo). foto: uma foto sua, se quiser usar no lugar do desenho.\n   ingresso: id de um evento de ingressos.js, quando a visita teve ingresso (o ingresso aparece só na aba Ingressos).\n   naAba: false tira o lugar da aba Pontos turísticos. Ele continua como visitado no mapa e no passaporte. */",
    ingressos: "/* Eventos e ingressos. Pode editar aqui ou pelo painel (painel.html).\n   tipo: jogo, show, museu, parque, teatro, festival, passeio, outro.\n   estadio: id de um estádio de estadios.js (o evento aparece no cartão do estádio).\n   imagem: a imagem do ingresso (só o ingresso, recortado), por exemplo \"fotos/ingressos/galo-2025.webp\".\n   valor e moeda: o que paguei na moeda do lugar. valorAte: para uma faixa de preço.\n   valorBRL: o mesmo valor em reais, pelo câmbio do dia (cambio diz qual foi).\n   estimado: \"sim\" quando o preço exato não foi encontrado. fonteValor: de onde veio o preço.\n   programacao: o que teve no dia. Cada linha tem palco (ou grupo), hora e atração. */",
    desejos: "/* Lista de desejos: coisas que vi no TikTok, YouTube, Instagram ou em qualquer site, guardadas por destino.\n   Pode editar aqui ou pelo painel (painel.html, aba Lista de desejos).\n   link: o endereço do vídeo ou post. fonte: tiktok, youtube, instagram ou site (o painel descobre sozinho pelo link).\n   tipo: ver, comer, fazer, ficar ou dica.\n   pais, cidade, uf, ibge, lat, lon: o destino. Para um país inteiro, basta o pais.\n   lugar: o ponto exato, se quiser (bairro, praia, restaurante).\n   imagem: um print do vídeo, em fotos/desejos (o YouTube mostra a capa sozinho).\n   feito: \"sim\" quando já tiver feito. salvoEm: quando guardei. */",
    viagens: "/* Viagens escritas (aparecem no fim da aba Passaporte). Pode editar aqui ou pelo painel (painel.html).\n   dias: roteiro dia a dia. fotos: lista de { \"arquivo\": \"fotos/viagens/...\", \"legenda\": \"...\" }. */",
  };

  // JSON legível: objetos simples ficam numa linha só
  function formatar(v, nivel) {
    nivel = nivel || 0;
    const ind = '  '.repeat(nivel + 1), fim = '  '.repeat(nivel);
    const simples = o => o && typeof o === 'object' && !Array.isArray(o) && Object.values(o).every(x => x === null || typeof x !== 'object');
    if (Array.isArray(v)) {
      if (!v.length) return '[]';
      if (v.every(x => typeof x !== 'object' || x === null)) { const s = JSON.stringify(v); if (s.length < 100) return s; }
      return '[\n' + v.map(x => {
        if (simples(x)) { const s = JSON.stringify(x).replace(/","/g, '", "').replace(/,"/g, ', "').replace(/^\{/, '{ ').replace(/\}$/, ' }').replace(/":/g, '": '); if (s.length < 150) return ind + s; }
        return ind + formatar(x, nivel + 1);
      }).join(',\n') + '\n' + fim + ']';
    }
    if (v && typeof v === 'object') {
      const ks = Object.keys(v).filter(k => v[k] !== undefined && !k.startsWith('_'));
      if (!ks.length) return '{}';
      return '{\n' + ks.map(k => ind + JSON.stringify(k) + ': ' + formatar(v[k], nivel + 1)).join(',\n') + '\n' + fim + '}';
    }
    return JSON.stringify(v);
  }
  const conteudo = (nome, valor) => `${CABECALHOS[nome]}\nwindow.THIGAS_DADOS = window.THIGAS_DADOS || {};\nTHIGAS_DADOS.${nome} = ${formatar(valor === undefined ? D[nome] : valor)};\n`;

  function marcar(nome) { sujos.add(nome); atualizarBarra(); }
  function atualizarBarra() {
    $('pendentes').textContent = sujos.size ? `Alterações não salvas em: ${[...sujos].map(n => n + '.js').join(', ')}` : '';
    $('btn-salvar').disabled = !sujos.size;
    $('btn-salvar').textContent = pasta ? 'Salvar no site' : temAPI ? 'Salvar no site' : 'Baixar arquivos';
    const temEx = ['estadios', 'pontos', 'ingressos', 'viagens', 'desejos'].some(k => D[k].some(x => x.exemplo));
    $('btn-exemplos').hidden = !temEx;
    desenharPasta();
  }
  addEventListener('beforeunload', ev => { if (sujos.size) { ev.preventDefault(); ev.returnValue = ''; } });
  addEventListener('keydown', ev => { if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 's') { ev.preventDefault(); if (sujos.size) salvar(); } });

  // guarda o acesso à pasta entre visitas (IndexedDB)
  const idb = (modo, valor) => new Promise((ok, erro) => {
    const r = indexedDB.open('thigas-painel', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onerror = () => erro(r.error);
    r.onsuccess = () => {
      const tx = r.result.transaction('kv', modo === 'ler' ? 'readonly' : 'readwrite');
      const st = tx.objectStore('kv');
      const q = modo === 'ler' ? st.get('pasta') : st.put(valor, 'pasta');
      q.onsuccess = () => ok(q.result);
      q.onerror = () => erro(q.error);
    };
  });
  let pastaGuardada = null;

  function desenharPasta() {
    const el = $('pasta');
    if (!temAPI) {
      el.innerHTML = `<span class="alerta">Este navegador não grava direto na pasta.</span> Ao salvar, os arquivos são baixados e você substitui os da pasta <b>dados</b>. No Chrome ou no Edge dá pra gravar direto.`;
      return;
    }
    if (pasta) el.innerHTML = `<span class="ok">Pasta conectada: ${esc(pasta.name)}</span>`;
    else if (pastaGuardada) el.innerHTML = `<button type="button" class="botao primario" id="btn-reconectar">Reconectar a pasta ${esc(pastaGuardada.name)}</button><span>para salvar direto no site</span>`;
    else el.innerHTML = `<button type="button" class="botao primario" id="btn-conectar">Conectar a pasta do site</button><span>Escolha a pasta que tem o index.html para o painel salvar sozinho.</span>`;
  }
  $('pasta').addEventListener('click', async ev => {
    if (ev.target.id === 'btn-conectar') conectar();
    if (ev.target.id === 'btn-reconectar') {
      try {
        if (await pastaGuardada.requestPermission({ mode: 'readwrite' }) === 'granted') { pasta = pastaGuardada; aviso('Pasta conectada.'); atualizarBarra(); if (T.painelPublicar) T.painelPublicar.pastaMudou(); }
      } catch (e) { conectar(); }
    }
  });
  async function conectar() {
    try {
      const h = await showDirectoryPicker({ id: 'thigastrip', mode: 'readwrite' });
      try { await h.getDirectoryHandle('dados'); await h.getFileHandle('index.html'); }
      catch (e) { aviso(`A pasta "${h.name}" não parece ser a do site. Escolha a pasta que tem o index.html e a pasta dados.`, true); return; }
      pasta = h;
      try { await idb('gravar', h); } catch (e) { /* sem problema */ }
      aviso('Pasta conectada. Agora é só editar e salvar.');
      atualizarBarra();
      if (T.painelPublicar) T.painelPublicar.pastaMudou();
    } catch (e) { if (e.name !== 'AbortError') aviso('Não foi possível conectar a pasta: ' + e.message, true); }
  }
  if (temAPI) idb('ler').then(h => { if (h) { pastaGuardada = h; h.queryPermission({ mode: 'readwrite' }).then(p => { if (p === 'granted') pasta = h; atualizarBarra(); if (T.painelPublicar) T.painelPublicar.pastaMudou(); }); } }).catch(() => {});

  async function salvar() {
    if (temAPI && !pasta) { await conectar(); if (!pasta) return; }
    const nomes = [...sujos];
    try {
      if (pasta) {
        const dir = await pasta.getDirectoryHandle('dados', { create: true });
        for (const n of nomes) {
          const fh = await dir.getFileHandle(n + '.js', { create: true });
          const w = await fh.createWritable();
          await w.write(conteudo(n));
          await w.close();
        }
        let bk = '';
        if (T.painelBackup) { try { if (await T.painelBackup('salvar')) bk = ' Backup guardado em backups/.'; } catch (e) { bk = ' (Não deu para guardar o backup: ' + e.message + ')'; } }
        aviso(`Salvo: ${nomes.map(n => n + '.js').join(', ')}. Recarregue as páginas do site para ver.${bk}`);
      } else {
        nomes.forEach(n => {
          const a = T.el('a', { href: URL.createObjectURL(new Blob([conteudo(n)], { type: 'text/javascript' })), download: n + '.js' });
          document.body.appendChild(a); a.click(); a.remove();
        });
        aviso(`Baixados: ${nomes.map(n => n + '.js').join(', ')}. Coloque esses arquivos na pasta dados do site, no lugar dos antigos.`);
      }
      sujos.clear();
      ['estadios', 'pontos', 'ingressos', 'viagens', 'desejos'].forEach(k => D[k].forEach(x => delete x._novo));
      atualizarBarra();
    } catch (e) { aviso('Erro ao salvar: ' + e.message, true); }
  }
  $('btn-salvar').addEventListener('click', salvar);
  $('btn-exemplos').addEventListener('click', () => {
    const n = ['estadios', 'pontos', 'ingressos', 'viagens', 'desejos'].reduce((s, k) => s + D[k].filter(x => x.exemplo).length, 0);
    if (!confirm(`Apagar os ${n} itens de exemplo (marcados com a etiqueta "exemplo")? Isso só vale depois de salvar.`)) return;
    ['estadios', 'pontos', 'ingressos', 'viagens', 'desejos'].forEach(k => {
      const antes = D[k].length;
      D[k] = D[k].filter(x => !x.exemplo);
      if (D[k].length !== antes) marcar(k);
    });
    aviso('Exemplos apagados. Clique em Salvar no site para gravar.');
    if (atlas) atlas.atualizar();
    if (colecaoAtual) abrirColecao(colecaoAtual);
    desenharLugares();
  });

  // Copia uma foto para fotos/<pasta>/ (reduz fotos muito grandes)
  async function guardarImagem(arquivo, sub, base) {
    let blob = arquivo, ext = (arquivo.name.split('.').pop() || 'jpg').toLowerCase();
    if (/^image\/(jpeg|png|webp)$/.test(arquivo.type)) {
      try {
        const bmp = await createImageBitmap(arquivo);
        const max = 2000, esc2 = Math.min(1, max / Math.max(bmp.width, bmp.height));
        if (esc2 < 1 || arquivo.size > 1.5e6) {
          const cv = document.createElement('canvas');
          cv.width = Math.round(bmp.width * esc2); cv.height = Math.round(bmp.height * esc2);
          cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
          blob = await new Promise(ok => cv.toBlob(ok, 'image/jpeg', 0.86));
          ext = 'jpg';
        }
      } catch (e) { /* mantém o original */ }
    }
    const nomeBase = T.slug(base || arquivo.name.replace(/\.[^.]+$/, '')) || 'foto';
    if (!pasta) {
      aviso(`Conecte a pasta do site para copiar a foto sozinho. Por enquanto, copie "${arquivo.name}" para fotos/${sub}/.`, true);
      return { caminho: `fotos/${sub}/${arquivo.name}`, url: URL.createObjectURL(arquivo) };
    }
    const fotos = await pasta.getDirectoryHandle('fotos', { create: true });
    const dir = await fotos.getDirectoryHandle(sub, { create: true });
    let nome = `${nomeBase}.${ext}`, i = 2;
    for (;;) { try { await dir.getFileHandle(nome); nome = `${nomeBase}-${i++}.${ext}`; } catch (e) { break; } }
    const fh = await dir.getFileHandle(nome, { create: true });
    const w = await fh.createWritable(); await w.write(blob); await w.close();
    return { caminho: `fotos/${sub}/${nome}`, url: URL.createObjectURL(blob) };
  }
  const urlsTemp = {};
  const srcFoto = c => urlsTemp[c] || c;

  // =================== busca de lugares ===================
  let mundoCidades = null;
  async function cidadesMundo() {
    if (mundoCidades) return mundoCidades;
    await T.script('geo/cidades-mundo.js');
    mundoCidades = THIGAS_GEO.cidadesMundo.split('\n').map(l => { const [n, c, la, lo] = l.split('|'); return { nome: n, pais: c, lat: +la, lon: +lo, chave: T.norm(n) }; });
    return mundoCidades;
  }
  const munIndice = THIGAS_GEO.municipios.map(m => ({ ibge: m[0], nome: m[1], uf: T.UF[m[2]][0], lat: m[3], lon: m[4], chave: T.norm(m[1]) }));
  const paisesLista = topojson.feature(THIGAS_GEO.mundo, THIGAS_GEO.mundo.objects.countries).features
    .filter(f => !/^X/.test(f.id) && f.id !== 'AQ').map(f => ({ a2: f.id, nome: f.properties.n }))
    .filter((p, i, a) => a.findIndex(x => x.a2 === p.a2) === i)
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));

  function buscar(q, comMundo) {
    q = T.norm(q);
    if (q.length < 2) return [];
    const ord = (l) => l.map(x => ({ x, p: x.chave.startsWith(q) ? 0 : 1 })).filter(r => r.x.chave.includes(q)).sort((a, b) => a.p - b.p || a.x.nome.length - b.x.nome.length).map(r => r.x);
    let r = ord(munIndice).slice(0, 8).map(m => Object.assign({ tipo: 'br' }, m));
    if (comMundo && mundoCidades) r = r.concat(ord(mundoCidades).slice(0, 10).map(c => Object.assign({ tipo: 'mundo' }, c)));
    return r.slice(0, 14);
  }

  // Liga uma caixa de busca a uma lista de resultados
  function caixaBusca(entrada, lista, opts) {
    let res = [], ativo = -1;
    const desenhar = () => {
      lista.innerHTML = res.map((r, i) => `<li><button type="button" data-i="${i}" class="${i === ativo ? 'ativo' : ''}"><span>${esc(r.nome)}</span><small>${esc(r.tipo === 'br' ? r.uf : T.nomePais(r.pais))}</small></button></li>`).join('');
    };
    entrada.addEventListener('focus', () => { if (opts.mundo) cidadesMundo().then(() => { if (entrada.value) entrada.dispatchEvent(new Event('input')); }); });
    entrada.addEventListener('input', () => { res = buscar(entrada.value, opts.mundo).filter(r => !opts.filtro || opts.filtro(r)); ativo = res.length ? 0 : -1; desenhar(); });
    entrada.addEventListener('keydown', ev => {
      if (!res.length) return;
      if (ev.key === 'ArrowDown') { ativo = (ativo + 1) % res.length; desenhar(); ev.preventDefault(); }
      else if (ev.key === 'ArrowUp') { ativo = (ativo - 1 + res.length) % res.length; desenhar(); ev.preventDefault(); }
      else if (ev.key === 'Enter') { ev.preventDefault(); if (ativo >= 0) escolher(res[ativo]); }
      else if (ev.key === 'Escape') { res = []; desenhar(); }
    });
    lista.addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) escolher(res[+b.dataset.i]); });
    entrada.addEventListener('blur', () => setTimeout(() => { res = []; desenhar(); }, 200));
    function escolher(r) { res = []; desenhar(); entrada.value = ''; opts.aoEscolher(r); }
  }

  // =================== aba: mapa e lugares ===================
  let atlas = null;
  let pincel = 'visitei';
  const L = D.lugares;

  function origemTexto(v) {
    if (!v) return '';
    const o = v.origens.filter(x => !L.municipios.includes(x)).map(x => x.nome || x.titulo).filter(Boolean);
    return o.length ? o.slice(0, 2).join(', ') : '';
  }
  function textoEdicao(id, v) {
    const m = L.municipios.find(x => +x.ibge === id);
    const nomeP = pincel === 'apagar' ? '' : T.TIPOS_LUGAR[pincel].nome.toLowerCase();
    if (pincel === 'apagar') return m ? '<span class="st quero">clique para apagar</span>' : v ? `<span class="st">pintado por ${esc(origemTexto(v))}</span>` : '<span class="st nao">não marcado</span>';
    if (!m) return v ? `<span class="st">já aparece por ${esc(origemTexto(v))}. Clique para marcar como ${nomeP}</span>` : `<span class="st">clique para marcar como ${nomeP}</span>`;
    if (m.tipo === pincel) return `<span class="st quero">${T.TIPOS_LUGAR[m.tipo].nome}. Clique para apagar</span>`;
    return `<span class="st">${T.TIPOS_LUGAR[m.tipo].nome}. Clique para trocar para ${nomeP}</span>`;
  }
  function pintar(ibge) {
    const i = L.municipios.findIndex(x => +x.ibge === ibge);
    const m = T.municipio(ibge);
    if (pincel === 'apagar') {
      if (i < 0) { const v = atlas.visitas.mun.get(ibge); aviso(v ? `Esse município aparece por causa de: ${origemTexto(v)}. Edite esse item para mudar.` : 'Esse município não está marcado.'); return; }
      L.municipios.splice(i, 1);
    } else if (i < 0) L.municipios.push({ ibge, nome: m ? m[1] : '', uf: m ? T.UF[m[2]][0] : '', tipo: pincel });
    else if (L.municipios[i].tipo === pincel) L.municipios.splice(i, 1);
    else L.municipios[i].tipo = pincel;
    marcar('lugares');
    atlas.atualizar();
    desenharLugares();
  }
  function alternarPais(a2) {
    const i = L.paises.findIndex(p => (typeof p === 'string' ? p : p.pais) === a2);
    if (i >= 0) L.paises.splice(i, 1);
    else {
      L.paises.push({ pais: a2 });
      const q = L.queroIr.indexOf(a2);
      if (q >= 0) L.queroIr.splice(q, 1);
    }
    marcar('lugares');
    atlas.atualizar();
    desenharLugares();
    const v = atlas.visitas.paises.has(a2);
    if (i >= 0 && v) aviso(`${T.nomePais(a2)} continua verde porque tem cidades, pontos ou ingressos cadastrados lá.`);
  }

  function montarAtlas() {
    atlas = new T.Atlas($('mapa-edicao'), {
      editar: true, textoEdicao, aoClicarMun: pintar, aoClicarPais: alternarPais,
      aoClicarItem: () => false, aoMudar: () => desenharLugares()
    });
    document.querySelectorAll('#mapa-edicao [data-zoom]').forEach(b => b.addEventListener('click', () => {
      const z = b.dataset.zoom;
      if (z === 'in') atlas.zoomPor(1.8); else if (z === 'out') atlas.zoomPor(1 / 1.8); else atlas.reiniciar();
    }));
    atlas.irBrasil(null, true);
  }

  function desenharLugares() {
    const el = $('lugares-lateral');
    if (!atlas) return;
    const v = atlas.visitas;
    const ufAtual = atlas.uf;
    const muns = L.municipios.slice().sort((a, b) => (a.uf || '').localeCompare(b.uf || '') || (a.nome || '').localeCompare(b.nome || '', 'pt'));
    const porUF = {};
    muns.forEach(m => { const u = T.UF[T.ufDoIbge(m.ibge)][0]; (porUF[u] = porUF[u] || []).push(m); });
    const ordemUF = Object.keys(porUF).sort((a, b) => (T.ufPorSigla[a] === ufAtual ? -1 : 0) - (T.ufPorSigla[b] === ufAtual ? -1 : 0) || a.localeCompare(b));
    const opTipo = t => Object.entries(T.TIPOS_LUGAR).map(([k, x]) => `<option value="${k}"${k === t ? ' selected' : ''}>${x.nome}</option>`).join('');
    const paisesV = L.paises.map(p => typeof p === 'string' ? { pais: p } : p);
    const scroll = el.scrollTop;
    el.innerHTML = `
      <h2>Pintar o mapa</h2>
      <div class="pinceis" role="group" aria-label="Pincel">
        ${['visitei', 'morei', 'passei'].map(k => `<button type="button" data-pincel="${k}" aria-pressed="${pincel === k}"><i style="background:${T.TIPOS_LUGAR[k].cor}"></i>${T.TIPOS_LUGAR[k].nome}</button>`).join('')}
        <button type="button" data-pincel="apagar" aria-pressed="${pincel === 'apagar'}"><i style="background:#fff;border:2px dashed var(--vinho)"></i>Apagar</button>
      </div>
      <p class="dica-texto">${atlas.vista === 'mundo' ? 'No mundo, clique num país para marcar ou desmarcar. Clique no Brasil para voltar aos municípios.' : 'Clique num município para pintar com o pincel escolhido. Clicar de novo com o mesmo pincel apaga. Use a roda do mouse ou os botões para aproximar.'}</p>
      <div class="linha-ctrl">
        <select id="ir-uf" aria-label="Ir para um estado"><option value="">Ir para um estado…</option>${Object.entries(T.UF).sort((a, b) => a[1][1].localeCompare(b[1][1], 'pt')).map(([c, u]) => `<option value="${c}"${+c === ufAtual ? ' selected' : ''}>${u[1]}</option>`).join('')}</select>
        <button type="button" class="botao" id="ir-vista">${atlas.vista === 'mundo' ? 'Ver Brasil' : 'Ver mundo'}</button>
      </div>
      <div class="campo-busca"><input type="search" id="add-mun" placeholder="Marcar município pelo nome" aria-label="Marcar município pelo nome"><ul id="add-mun-res"></ul></div>

      <h3>Municípios marcados <small>${L.municipios.length}</small></h3>
      ${muns.length ? ordemUF.map(u => `<h4>${T.UF[T.ufPorSigla[u]][1]}</h4><ul class="marcados">${porUF[u].map(m => `
        <li data-ibge="${m.ibge}">
          <div class="linha-m"><button type="button" class="nome" data-focar="${m.ibge}">${esc(m.nome || (T.municipio(m.ibge) || [])[1] || m.ibge)}</button>
          <select data-campo="tipo" aria-label="Tipo">${opTipo(m.tipo)}</select>
          <button type="button" class="remover" data-remover-mun="${m.ibge}" aria-label="Remover ${esc(m.nome)}">×</button></div>
          <details><summary>Ano e nota</summary><div class="det"><input type="text" data-campo="ano" value="${esc(m.ano || '')}" placeholder="Ano"><input type="text" data-campo="nota" value="${esc(m.nota || '')}" placeholder="Nota (aparece no mapa)"></div></details>
        </li>`).join('')}</ul>`).join('') : '<p class="nenhum">Nenhum município marcado ainda.</p>'}
      ${[...v.mun.keys()].filter(id => !L.municipios.some(m => +m.ibge === id)).length ? `<p class="dica-texto">Mais ${[...v.mun.keys()].filter(id => !L.municipios.some(m => +m.ibge === id)).length} pintados por estádios, pontos ou ingressos.</p>` : ''}

      <h3>Países visitados <small>${v.paises.size} contando o Brasil</small></h3>
      <ul class="marcados">${paisesV.map(p => `<li data-pais="${p.pais}"><div class="linha-m tres"><button type="button" class="nome" data-focar-pais="${p.pais}">${esc(T.nomePais(p.pais))}</button><input type="text" data-campo-pais="ano" value="${esc(p.ano || '')}" placeholder="Ano" aria-label="Ano"><button type="button" class="remover" data-remover-pais="${p.pais}" aria-label="Remover">×</button></div></li>`).join('') || '<li class="nenhum">Nenhum.</li>'}</ul>
      <div class="linha-ctrl"><select id="add-pais" aria-label="Adicionar país visitado"><option value="">Adicionar país visitado…</option>${paisesLista.filter(p => p.a2 !== 'BR' && !paisesV.some(x => x.pais === p.a2)).map(p => `<option value="${p.a2}">${esc(p.nome)}</option>`).join('')}</select></div>

      <h3>Cidades fora do Brasil <small>${L.exterior.length}</small></h3>
      <div class="campo-busca"><input type="search" id="add-ext" placeholder="Buscar cidade no mundo" aria-label="Adicionar cidade fora do Brasil"><ul id="add-ext-res"></ul></div>
      <ul class="marcados">${L.exterior.map((c, i) => `<li data-ext="${i}"><div class="linha-m tres"><button type="button" class="nome" data-focar-ext="${i}">${esc(c.nome)} <small>${esc(T.nomePais(c.pais))}</small></button><input type="text" data-campo-ext="ano" value="${esc(c.ano || '')}" placeholder="Ano" aria-label="Ano"><button type="button" class="remover" data-remover-ext="${i}" aria-label="Remover">×</button></div></li>`).join('')}</ul>
      <p class="dica-texto">A cidade também marca o país como visitado.</p>

      <h3>Quero conhecer <small>${L.queroIr.length}</small></h3>
      <ul class="marcados">${L.queroIr.map(a2 => `<li><div class="linha-m tres" style="grid-template-columns:1fr 30px"><span>${esc(T.nomePais(a2))}</span><button type="button" class="remover" data-remover-quero="${a2}" aria-label="Remover">×</button></div></li>`).join('')}</ul>
      <div class="linha-ctrl"><select id="add-quero" aria-label="Adicionar país que quero conhecer"><option value="">Adicionar país que quero conhecer…</option>${paisesLista.filter(p => !v.paises.has(p.a2) && !L.queroIr.includes(p.a2)).map(p => `<option value="${p.a2}">${esc(p.nome)}</option>`).join('')}</select></div>`;
    el.scrollTop = scroll;

    caixaBusca($('add-mun'), $('add-mun-res'), {
      aoEscolher: r => {
        if (!L.municipios.some(m => +m.ibge === r.ibge)) {
          L.municipios.push({ ibge: r.ibge, nome: r.nome, uf: r.uf, tipo: pincel === 'apagar' ? 'visitei' : pincel });
          marcar('lugares'); atlas.atualizar();
        }
        atlas.focarMun(r.ibge);
        desenharLugares();
        aviso(`${r.nome} marcado.`);
      }
    });
    caixaBusca($('add-ext'), $('add-ext-res'), {
      mundo: true, filtro: r => r.tipo === 'mundo',
      aoEscolher: r => {
        L.exterior.push({ nome: r.nome, pais: r.pais, lat: r.lat, lon: r.lon });
        marcar('lugares'); atlas.atualizar(); desenharLugares();
        aviso(`${r.nome} (${T.nomePais(r.pais)}) adicionada.`);
      }
    });
  }

  $('lugares-lateral').addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.pincel) { pincel = b.dataset.pincel; desenharLugares(); return; }
    if (b.id === 'ir-vista') { if (atlas.vista === 'mundo') atlas.irBrasil(); else atlas.irMundo(); return; }
    if (b.dataset.focar) { atlas.focarMun(+b.dataset.focar); return; }
    if (b.dataset.focarPais) { atlas.irMundo(b.dataset.focarPais); return; }
    if (b.dataset.focarExt) {
      const c = L.exterior[+b.dataset.focarExt];
      atlas.irMundo(c.pais, true);
      const p = atlas.projM([+c.lon, +c.lat]);
      atlas.svgM.transition().duration(700).call(atlas.zoomM.transform, d3.zoomIdentity.translate(atlas.W / 2, atlas.H / 2).scale(10).translate(-p[0], -p[1]));
      return;
    }
    if (b.dataset.removerMun) { const i = L.municipios.findIndex(m => +m.ibge === +b.dataset.removerMun); if (i >= 0) L.municipios.splice(i, 1); }
    else if (b.dataset.removerPais) { const i = L.paises.findIndex(p => (p.pais || p) === b.dataset.removerPais); if (i >= 0) L.paises.splice(i, 1); }
    else if (b.dataset.removerExt) L.exterior.splice(+b.dataset.removerExt, 1);
    else if (b.dataset.removerQuero) L.queroIr.splice(L.queroIr.indexOf(b.dataset.removerQuero), 1);
    else return;
    marcar('lugares'); atlas.atualizar(); desenharLugares();
  });
  $('lugares-lateral').addEventListener('change', ev => {
    const t = ev.target;
    if (t.id === 'ir-uf') { if (t.value) atlas.irBrasil(+t.value); return; }
    if (t.id === 'add-pais' && t.value) { L.paises.push({ pais: t.value }); const q = L.queroIr.indexOf(t.value); if (q >= 0) L.queroIr.splice(q, 1); }
    else if (t.id === 'add-quero' && t.value) L.queroIr.push(t.value);
    else if (t.dataset.campo) {
      const li = t.closest('[data-ibge]');
      const m = L.municipios.find(x => +x.ibge === +li.dataset.ibge);
      if (!m) return;
      if (t.value) m[t.dataset.campo] = t.value; else delete m[t.dataset.campo];
      marcar('lugares'); atlas.atualizar();
      if (t.dataset.campo !== 'tipo') return;
    } else if (t.dataset.campoPais) {
      const a2 = t.closest('[data-pais]').dataset.pais;
      const i = L.paises.findIndex(p => (p.pais || p) === a2);
      if (i >= 0) { if (typeof L.paises[i] === 'string') L.paises[i] = { pais: a2 }; if (t.value) L.paises[i].ano = t.value; else delete L.paises[i].ano; }
      marcar('lugares'); atlas.atualizar(); return;
    } else if (t.dataset.campoExt) {
      const c = L.exterior[+t.closest('[data-ext]').dataset.ext];
      if (t.value) c.ano = t.value; else delete c.ano;
      marcar('lugares'); atlas.atualizar(); return;
    } else return;
    marcar('lugares'); atlas.atualizar(); desenharLugares();
  });

  // =================== coleções (estádios, pontos, ingressos, viagens) ===================
  const MOEDAS = ['BRL', 'USD', 'EUR', 'ARS', 'UYU', 'CLP', 'COP', 'PYG', 'BOB', 'PEN', 'MXN', 'DOP', 'GBP'];
  const ESQUEMAS = {
    estadios: {
      nome: 'estádio', titulo: 'Estádios', pasta: 'estadios', rotulo: e => e.nome, sub: e => T.lugarTexto(e),
      novo: () => ({ nome: '', nomeOficial: '', cidade: '', uf: '', pais: 'BR', capacidade: '', inauguracao: '', times: '', cores: ['#2b3a46', '#ffffff'], foto: '', texto: '' }),
      campos: [
        { k: 'nome', l: 'Nome', t: 'texto', obrig: true },
        { k: 'nomeOficial', l: 'Nome oficial', t: 'texto' },
        { k: '_local', l: 'Onde fica', t: 'local', largo: true },
        { k: 'times', l: 'Time da casa', t: 'texto' },
        { k: 'capacidade', l: 'Capacidade', t: 'numero' },
        { k: 'inauguracao', l: 'Ano de inauguração', t: 'numero' },
        { k: 'primeiraVisita', l: 'Primeira visita', t: 'quando' },
        { k: 'cores', l: 'Cores do time', t: 'cores', ajuda: 'Usadas no cartão quando o estádio não tem desenho nem foto.' },
        { k: 'desenho', l: 'Desenho da planta (SVG)', t: 'texto', largo: true, ajuda: 'Caminho do desenho em fotos/estadios. Os atuais foram feitos com o contorno real do OpenStreetMap.' },
        { k: 'foto', l: 'Foto do estádio (opcional, substitui o desenho)', t: 'imagem', largo: true },
        { k: 'texto', l: 'Comentário', t: 'area', largo: true }
      ]
    },
    pontos: {
      nome: 'ponto turístico', titulo: 'Pontos turísticos', pasta: 'pontos', rotulo: p => p.nome, sub: p => (p.status === 'quero' ? 'Quero ir: ' : p.status === 'falta' ? 'Ainda não fui: ' : '') + T.lugarTexto(p) + (p.naAba === false ? ' (fora da aba)' : ''),
      novo: () => ({ nome: '', cidade: '', pais: 'BR', categoria: 'natureza', status: 'fui', data: '', foto: '', texto: '' }),
      campos: [
        { k: 'nome', l: 'Nome', t: 'texto', obrig: true },
        { k: 'status', l: 'Situação', t: 'select', op: [['fui', 'Já fui'], ['quero', 'Quero ir'], ['falta', 'Ainda não fui']] },
        { k: '_local', l: 'Onde fica', t: 'local', largo: true },
        { k: 'categoria', l: 'Categoria', t: 'select', op: Object.entries(T.CATEGORIAS) },
        { k: 'data', l: 'Quando fui', t: 'quando' },
        { k: 'naAba', l: 'Aparece na aba Pontos turísticos?', t: 'simnao', sim: 'Sim, com o desenho', nao: 'Não, só como lugar visitado', ajuda: 'Com Não, o lugar sai da aba, mas continua visitado no mapa, na página inicial e no passaporte.' },
        { k: 'silhueta', l: 'Desenho', t: 'texto', largo: true, ajuda: 'Arquivo do desenho em fotos/pontos/silhuetas ou fotos/pontos/catalogo. Deixe vazio para usar só a foto ou o mapinha.' },
        { k: 'foto', l: 'Foto (opcional, substitui o desenho)', t: 'imagem', largo: true },
        { k: 'texto', l: 'Comentário', t: 'area', largo: true }
      ]
    },
    ingressos: {
      nome: 'evento', titulo: 'Eventos', pasta: 'ingressos', rotulo: i => i.titulo, sub: i => [T.data(i.data), i.local].filter(Boolean).join(', '),
      novo: () => ({ titulo: '', tipo: 'jogo', competicao: '', placar: '', data: '', hora: '', local: '', estadio: '', cidade: '', pais: 'BR', setor: '', valor: '', moeda: 'BRL', imagem: '', programacao: [], nota: '' }),
      campos: [
        { k: 'titulo', l: 'Título', t: 'texto', obrig: true, ajuda: 'Ex.: Atlético x Cruzeiro, nome do show ou do museu.' },
        { k: 'tipo', l: 'Tipo', t: 'select', op: Object.entries(T.TIPOS_INGRESSO) },
        { k: 'data', l: 'Data', t: 'data' },
        { k: 'hora', l: 'Horário', t: 'texto', ajuda: 'Ex.: 20:30' },
        { k: 'competicao', l: 'Competição ou detalhe', t: 'texto', ajuda: 'Ex.: Brasileirão, 10ª rodada ou Dia 5 do festival.' },
        { k: 'estadio', l: 'Estádio', t: 'estadio', ajuda: 'Para jogos: o ingresso aparece na figurinha do estádio e usa a cidade dele.' },
        { k: 'placar', l: 'Placar', t: 'texto' },
        { k: 'local', l: 'Local', t: 'texto', ajuda: 'Nome do lugar, se não for um estádio da lista.' },
        { k: '_local', l: 'Cidade', t: 'local', largo: true },
        { k: 'setor', l: 'Setor ou tipo de entrada', t: 'texto' },
        { k: 'valor', l: 'Valor (moeda do lugar)', t: 'numero', passo: '0.01' },
        { k: 'moeda', l: 'Moeda', t: 'select', op: MOEDAS.map(m => [m, m]) },
        { k: 'valorAte', l: 'Valor até', t: 'numero', passo: '0.01', ajuda: 'Só quando o preço for uma faixa, ex.: de 20.000 a 40.000.' },
        { k: 'valorBRL', l: 'Valor em reais', t: 'numero', passo: '0.01', ajuda: 'O mesmo valor convertido pelo câmbio do dia. Vazio se a moeda já for real.' },
        { k: 'cambio', l: 'Câmbio usado', t: 'texto', ajuda: 'Ex.: 1 R$ = 270,09 ARS em 11/02/2026' },
        { k: 'estimado', l: 'O valor é', t: 'select', op: [['', 'exato'], ['sim', 'estimado']] },
        { k: 'fonteValor', l: 'De onde veio o valor', t: 'texto', largo: true, ajuda: 'Ex.: preço oficial da época, pesquisado.' },
        { k: 'imagem', l: 'Imagem do ingresso', t: 'imagem', largo: true, ajuda: 'Só o seu ingresso, recortado. Sem PDF.' },
        { k: 'programacao', l: 'O que teve no dia', t: 'programacao', largo: true, ajuda: 'Shows e festivais: o line-up, com palco, horário e atração (o último de cada palco aparece em destaque). Jogos: os gols e lances, com o minuto no lugar do horário.' },
        { k: 'nota', l: 'Nota', t: 'area', largo: true }
      ]
    },
    viagens: {
      nome: 'viagem', titulo: 'Viagens', pasta: 'viagens', rotulo: v => v.titulo, sub: v => T.periodo(v.inicio, v.fim),
      novo: () => ({ titulo: '', inicio: '', fim: '', lugares: '', pais: 'BR', resumo: '', texto: '', capa: '', dias: [], fotos: [] }),
      campos: [
        { k: 'titulo', l: 'Título', t: 'texto', obrig: true },
        { k: 'pais', l: 'País principal', t: 'pais', ajuda: 'Usado no desenho da capa quando não há foto.' },
        { k: 'inicio', l: 'Início', t: 'data' },
        { k: 'fim', l: 'Fim', t: 'data' },
        { k: 'lugares', l: 'Por onde passei', t: 'texto', largo: true, ajuda: 'Texto livre, ex.: Montevidéu e Colônia do Sacramento. Para pintar o mapa, marque as cidades na aba Mapa e lugares.' },
        { k: 'resumo', l: 'Resumo', t: 'area', largo: true },
        { k: 'texto', l: 'Diário', t: 'area', largo: true, linhas: 8, ajuda: 'Deixe uma linha em branco entre os parágrafos.' },
        { k: 'capa', l: 'Foto de capa', t: 'imagem', largo: true },
        { k: 'dias', l: 'Roteiro dia a dia', t: 'dias', largo: true },
        { k: 'fotos', l: 'Fotos', t: 'fotos', largo: true }
      ]
    }
  };

  ESQUEMAS.desejos = {
    nome: 'achado', titulo: 'Lista de desejos', pasta: 'desejos', rotulo: d => d.titulo,
    sub: d => [T.TIPOS_DESEJO[d.tipo] || 'Para ver', [d.lugar, d.cidade].filter(Boolean)[0], d.pais && d.pais !== 'BR' ? T.nomePais(d.pais) : d.uf].filter(Boolean).join(', ') + (d.feito === 'sim' ? ' (já fiz)' : T.aeroportoDe(d) ? `, voo para ${T.aeroportoDe(d)}` : ''),
    novo: () => ({ titulo: '', link: '', fonte: '', tipo: 'ver', pais: '', cidade: '', lugar: '', nota: '', imagem: '', salvoEm: T.hojeISO(), feito: '' }),
    campos: [
      { k: 'link', l: 'Link do vídeo ou post', t: 'link', largo: true, ajuda: 'Cole o link do TikTok, YouTube, Instagram ou de qualquer site. A origem é reconhecida sozinha e, no YouTube e no TikTok, o painel tenta puxar o título do vídeo.' },
      { k: 'titulo', l: 'O que é', t: 'texto', obrig: true, ajuda: 'Ex.: mirante do vulcão, taco de rua, hostel com vista pro lago.' },
      { k: 'tipo', l: 'Tipo', t: 'select', op: Object.entries(T.TIPOS_DESEJO) },
      { k: 'fonte', l: 'Origem', t: 'select', op: [['', 'Descobrir pelo link']].concat(Object.entries(T.FONTES)) },
      { k: '_local', l: 'Destino (cidade)', t: 'local', largo: true },
      { k: 'pais', l: 'Ou só o país', t: 'pais', ajuda: 'Para guardar algo do país inteiro, sem cidade.' },
      { k: 'lugar', l: 'Lugar exato', t: 'texto', ajuda: 'Opcional: praia, bairro, restaurante, trilha.' },
      { k: 'autor', l: 'Quem postou', t: 'texto', ajuda: 'Opcional, ex.: @perfil.' },
      { k: 'nota', l: 'Por que guardei', t: 'area', largo: true },
      { k: 'imagem', l: 'Print do vídeo (opcional)', t: 'imagem', largo: true, ajuda: 'TikTok e Instagram não deixam puxar a capa, então um print vira a capa do cartão. Vídeos do YouTube já mostram a capa sozinhos.' },
      { k: 'feito', l: 'Situação', t: 'select', op: [['', 'Ainda quero'], ['sim', 'Já fiz']] },
      { k: 'salvoEm', l: 'Guardado em', t: 'data' },
      { k: 'aeroporto', l: 'Aeroporto para o monitor de passagens', t: 'texto', ajuda: 'Código de 3 letras, ex.: GUA. Em branco, o site escolhe pelo destino (Barreirinhas usa SLZ, de São Luís). O monitor acompanha o preço saindo de BH.' },
      { k: 'precoMaximo', l: 'Avisar no Telegram abaixo de (R$)', t: 'numero', ajuda: 'Opcional. Em branco, o monitor só acompanha o preço e mostra no site, sem mandar alerta.' }
    ]
  };

  // título e capa pelo oEmbed (YouTube e TikTok aceitam pedido direto do navegador; o Instagram não)
  async function puxarDoLink(it) {
    const f = T.fonteDoLink(it.link);
    const url = f === 'youtube' ? `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(it.link)}`
      : f === 'tiktok' ? `https://www.tiktok.com/oembed?url=${encodeURIComponent(it.link)}` : '';
    if (!url) return;
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 8000);
    try {
      const r = await fetch(url, { signal: ctl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json();
      let mudou = false;
      if (!it.titulo && j.title) { it.titulo = String(j.title).replace(/\s+/g, ' ').trim().slice(0, 140); mudou = true; }
      if (!it.autor && j.author_name) { it.autor = (f === 'tiktok' && !String(j.author_name).startsWith('@') && j.author_unique_id ? '@' + j.author_unique_id : j.author_name); mudou = true; }
      if (f === 'tiktok' && !it.imagem && j.thumbnail_url && pasta) {
        try {
          const b = await (await fetch(j.thumbnail_url)).blob();
          const r2 = await guardarImagem(new File([b], 'capa.jpg', { type: b.type || 'image/jpeg' }), 'desejos', (it.titulo || 'achado') + '-capa');
          urlsTemp[r2.caminho] = r2.url; it.imagem = r2.caminho; mudou = true;
        } catch (e) { /* a capa do TikTok às vezes não deixa baixar; fica o desenho do lugar */ }
      }
      if (mudou && itemAtual === it) { alterado(true); aviso(`Dados puxados do ${T.FONTES[f]}.`); }
    } catch (e) { /* sem internet ou bloqueado: preenche à mão */ }
    finally { clearTimeout(t); }
  }

  let colecaoAtual = null, itemAtual = null;

  function idNovo(nome, lista) {
    const base = T.slug(nome) || 'item';
    let id = base, i = 2;
    while (lista.some(x => x.id === id)) id = `${base}-${i++}`;
    return id;
  }

  function abrirColecao(nome) {
    colecaoAtual = nome;
    const E = ESQUEMAS[nome];
    $('col-novo').textContent = `Novo ${E.nome}`;
    $('col-filtro').value = '';
    desenharListaCol();
    const lista = D[nome];
    if (!itemAtual || !lista.includes(itemAtual)) itemAtual = lista[0] || null;
    desenharForm();
  }
  function desenharListaCol() {
    const E = ESQUEMAS[colecaoAtual];
    const q = T.norm($('col-filtro').value);
    const lista = D[colecaoAtual].slice().sort((a, b) => colecaoAtual === 'ingressos' || colecaoAtual === 'viagens' || colecaoAtual === 'desejos'
      ? String(b.data || b.inicio || b.salvoEm || '').localeCompare(String(a.data || a.inicio || a.salvoEm || ''))
      : (E.rotulo(a) || '').localeCompare(E.rotulo(b) || '', 'pt'));
    $('col-itens').innerHTML = lista.filter(x => !q || T.norm(E.rotulo(x) + ' ' + E.sub(x)).includes(q)).map(x =>
      `<li><button type="button" data-idx="${D[colecaoAtual].indexOf(x)}" aria-current="${x === itemAtual}"><b>${esc(E.rotulo(x) || '(sem nome)')} ${T.selo(x)}</b><small>${esc(E.sub(x) || '')}</small></button></li>`).join('')
      || `<li class="nenhum" style="padding:12px">Nada por aqui ainda.</li>`;
  }
  $('col-filtro').addEventListener('input', desenharListaCol);
  $('col-itens').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; itemAtual = D[colecaoAtual][+b.dataset.idx]; desenharListaCol(); desenharForm(); });
  $('col-novo').addEventListener('click', () => {
    const E = ESQUEMAS[colecaoAtual];
    const novo = E.novo();
    novo.id = idNovo(E.nome + '-' + Date.now().toString(36), D[colecaoAtual]);
    novo._novo = true;
    D[colecaoAtual].push(novo);
    itemAtual = novo;
    marcar(colecaoAtual);
    desenharListaCol(); desenharForm();
    const p = $('col-form').querySelector('input'); if (p) p.focus();
  });

  const opcoes = (op, atual) => op.map(([v, n]) => `<option value="${esc(v)}"${String(atual) === String(v) ? ' selected' : ''}>${esc(n)}</option>`).join('');

  function campoHTML(c, it) {
    const v = it[c.k];
    const id = 'f-' + c.k;
    const ajuda = c.ajuda ? `<span class="ajuda">${esc(c.ajuda)}</span>` : '';
    const rot = `<label for="${id}">${esc(c.l)}${c.obrig ? ' *' : ''}</label>`;
    switch (c.t) {
      case 'texto': return `${rot}<input type="text" id="${id}" data-k="${c.k}" value="${esc(v || '')}"${c.obrig ? ' required' : ''}>${ajuda}`;
      case 'link': {
        const f = T.fonteDoLink(v);
        return `${rot}<input type="url" id="${id}" data-k="${c.k}" value="${esc(v || '')}" placeholder="https://www.tiktok.com/@perfil/video/..." inputmode="url"><span class="ajuda" data-fonte-detectada>${f ? 'Origem: ' + esc(f === 'site' ? T.dominio(v) : T.FONTES[f]) + '. ' : ''}${esc(c.ajuda || '')}</span>`;
      }
      case 'numero': return `${rot}<input type="number" id="${id}" data-k="${c.k}" data-num="1" step="${c.passo || '1'}" value="${esc(v === 0 ? 0 : v || '')}">${ajuda}`;
      case 'data': return `${rot}<input type="date" id="${id}" data-k="${c.k}" value="${esc(v || '')}">${ajuda}`;
      case 'quando': return `${rot}<input type="text" id="${id}" data-k="${c.k}" value="${esc(v || '')}" placeholder="2025-03-16, 2025-03 ou 2025" pattern="\\d{4}(-\\d{2}(-\\d{2})?)?">${ajuda}`;
      case 'area': return `${rot}<textarea id="${id}" data-k="${c.k}" rows="${c.linhas || 4}">${esc(v || '')}</textarea>${ajuda}`;
      case 'select': return `${rot}<select id="${id}" data-k="${c.k}">${opcoes(c.op, v)}</select>${ajuda}`;
      case 'simnao': return `${rot}<select id="${id}" data-k="${c.k}" data-bool="1">${opcoes([['sim', c.sim || 'Sim'], ['nao', c.nao || 'Não']], v === false ? 'nao' : 'sim')}</select>${ajuda}`;
      case 'estadio': return `${rot}<select id="${id}" data-k="${c.k}"><option value="">Nenhum</option>${opcoes(D.estadios.slice().sort((a, b) => a.nome.localeCompare(b.nome, 'pt')).map(e => [e.id, e.nome]), v)}</select>${ajuda}`;
      case 'pais': return `${rot}<select id="${id}" data-k="${c.k}"><option value="">Nenhum</option>${opcoes(paisesLista.map(p => [p.a2, p.nome]), v)}</select>${ajuda}`;
      case 'cores': {
        const cs = Array.isArray(v) && v.length ? v : ['#2b3a46', '#ffffff'];
        return `<span class="rotulo">${esc(c.l)}</span><div class="campo-cores"><input type="color" data-cor="0" value="${esc(cs[0])}" aria-label="Cor principal"><input type="color" data-cor="1" value="${esc(cs[1] || '#ffffff')}" aria-label="Segunda cor"><div class="previa-cor" style="width:110px;height:70px;position:relative;border-radius:8px;overflow:hidden">${T.capaEstadio({ cores: cs })}</div></div>${ajuda}`;
      }
      case 'imagem': return `<span class="rotulo">${esc(c.l)}</span><div class="campo-imagem" data-img="${c.k}">
          <div class="previa">${v ? `<img src="${esc(srcFoto(v))}" alt="" onerror="this.replaceWith('Arquivo não encontrado')">` : 'Sem imagem'}</div>
          <div class="acoes">
            <div><label class="botao pequeno" style="cursor:pointer">Escolher arquivo<input type="file" accept="image/*${c.pdf ? ',application/pdf' : ''}" data-arquivo="${c.k}" hidden></label>
            ${v ? `<button type="button" class="botao pequeno perigo" data-limpar="${c.k}">Tirar imagem</button>` : ''}</div>
            <input type="text" data-k="${c.k}" value="${esc(v || '')}" placeholder="fotos/${ESQUEMAS[colecaoAtual].pasta}/nome-do-arquivo.jpg" aria-label="Caminho da imagem">
            <span class="ajuda">${pasta ? 'O arquivo é copiado para a pasta fotos do site.' : 'Com a pasta conectada, o arquivo é copiado sozinho para a pasta fotos.'}</span>
          </div></div>`;
      case 'local': {
        const onde = it.ibge ? `${esc(it.cidade || '')}, ${esc(it.uf || '')} <small>IBGE ${it.ibge}</small>` : it.cidade ? `${esc(it.cidade)}, ${esc(T.nomePais(it.pais))}` : '<small>Nenhuma cidade escolhida</small>';
        const coord = it.lat !== '' && it.lat != null && it.lon !== '' && it.lon != null ? `${it.lat}, ${it.lon}` : '';
        return `<span class="rotulo">${esc(c.l)}</span><div class="campo-local">
          <div style="display:flex;flex-direction:column;gap:8px">
            <div class="campo-busca" style="margin:0"><input type="search" id="${id}" data-local-busca placeholder="Buscar cidade no Brasil ou no mundo" aria-label="Buscar cidade"><ul></ul></div>
            <div class="atual">${onde}</div>
            <label style="font-weight:600;font-size:.93rem">Coordenadas exatas (opcional)
              <input type="text" data-coord value="${esc(coord)}" placeholder="-19.8659, -43.9711" style="margin-top:4px"></label>
            <span class="ajuda">No Google Maps, clique com o botão direito no lugar e copie os números. Sem coordenadas, o marcador fica no centro da cidade.</span>
          </div>
          <div class="mini">${T.miniLocal(it, { w: 180, h: 140 })}</div></div>`;
      }
      case 'dias': {
        const l = Array.isArray(v) ? v : [];
        return `<span class="rotulo">${esc(c.l)}</span><div class="lista-rep">${l.map((d, i) => `
          <div class="item-rep"><span class="num">${i + 1}</span><div>
            <input type="text" data-dia="${i}" data-c="titulo" value="${esc(d.titulo || '')}" placeholder="Título do dia" aria-label="Título do dia ${i + 1}">
            <textarea data-dia="${i}" data-c="texto" rows="2" placeholder="O que fiz" aria-label="Texto do dia ${i + 1}">${esc(d.texto || '')}</textarea></div>
            <div class="ctrl"><button type="button" data-mover-dia="${i}" data-d="-1" aria-label="Subir">↑</button><button type="button" data-mover-dia="${i}" data-d="1" aria-label="Descer">↓</button><button type="button" data-apagar-dia="${i}" aria-label="Apagar dia">×</button></div>
          </div>`).join('')}
          <div><button type="button" class="botao pequeno" data-novo-dia>Adicionar dia</button></div></div>`;
      }
      case 'programacao': {
        const l = Array.isArray(v) ? v : [];
        const palcos = [...new Set(l.map(x => x.palco).filter(Boolean))];
        return `<span class="rotulo">${esc(c.l)}</span>${ajuda}<datalist id="lista-palcos">${palcos.map(p => `<option value="${esc(p)}">`).join('')}</datalist><div class="lista-rep">${l.map((d, i) => `
          <div class="item-rep prog"><span class="num">${i + 1}</span>
            <div style="display:grid;grid-template-columns:1fr 90px 1.4fr;gap:6px">
              <input type="text" data-prog="${i}" data-c="palco" value="${esc(d.palco || '')}" placeholder="Palco ou grupo" list="lista-palcos" aria-label="Palco da linha ${i + 1}">
              <input type="text" data-prog="${i}" data-c="hora" value="${esc(d.hora || '')}" placeholder="Hora" aria-label="Horário da linha ${i + 1}">
              <input type="text" data-prog="${i}" data-c="atracao" value="${esc(d.atracao || '')}" placeholder="Atração ou lance" aria-label="Atração da linha ${i + 1}">
            </div>
            <div class="ctrl"><button type="button" data-mover-prog="${i}" data-d="-1" aria-label="Subir">↑</button><button type="button" data-mover-prog="${i}" data-d="1" aria-label="Descer">↓</button><button type="button" data-apagar-prog="${i}" aria-label="Apagar linha">×</button></div>
          </div>`).join('')}
          <div><button type="button" class="botao pequeno" data-nova-prog>Adicionar linha</button></div></div>`;
      }
      case 'fotos': {
        const l = Array.isArray(v) ? v : [];
        return `<span class="rotulo">${esc(c.l)}</span><div class="lista-rep">${l.map((f, i) => `
          <div class="item-rep" style="grid-template-columns:120px 1fr auto"><img src="${esc(srcFoto(f.arquivo))}" alt=""><div>
            <input type="text" data-foto="${i}" data-c="arquivo" value="${esc(f.arquivo || '')}" aria-label="Arquivo da foto ${i + 1}">
            <input type="text" data-foto="${i}" data-c="legenda" value="${esc(f.legenda || '')}" placeholder="Legenda" aria-label="Legenda da foto ${i + 1}"></div>
            <div class="ctrl"><button type="button" data-mover-foto="${i}" data-d="-1" aria-label="Subir">↑</button><button type="button" data-mover-foto="${i}" data-d="1" aria-label="Descer">↓</button><button type="button" data-apagar-foto="${i}" aria-label="Apagar foto">×</button></div>
          </div>`).join('')}
          <div><label class="botao pequeno" style="cursor:pointer">Adicionar fotos<input type="file" accept="image/*" multiple data-fotos hidden></label></div></div>`;
      }
    }
    return '';
  }

  function desenharForm() {
    const el = $('col-form');
    const E = ESQUEMAS[colecaoAtual];
    const it = itemAtual;
    if (!it) { el.innerHTML = `<div class="vazio"><strong>Nenhum ${E.nome} ainda.</strong>Clique em "Novo ${E.nome}" para começar.</div>`; return; }
    el.innerHTML = `
      <h2>${esc(E.rotulo(it) || 'Novo ' + E.nome)} ${T.selo(it)}</h2>
      <p class="sub">As mudanças valem na hora aqui no painel. Para gravar no site, clique em Salvar no site.</p>
      ${it.exemplo ? `<p class="sub"><button type="button" class="botao pequeno" data-tirar-exemplo>Este é meu de verdade, tirar a etiqueta de exemplo</button></p>` : ''}
      <div class="campos">${E.campos.map(c => `<div class="campo${c.largo ? ' largo' : ''}">${campoHTML(c, it)}</div>`).join('')}</div>
      <div class="form-rodape">
        <a href="${colecaoAtual}.html#${encodeURIComponent(it.id)}" target="_blank" class="botao">Ver no site</a>
        <button type="button" class="botao perigo" data-excluir>Excluir ${E.nome}</button>
      </div>`;
    el.querySelectorAll('[data-local-busca]').forEach(inp => caixaBusca(inp, inp.nextElementSibling, {
      mundo: true,
      aoEscolher: r => {
        if (r.tipo === 'br') Object.assign(it, { cidade: r.nome, uf: r.uf, pais: 'BR', ibge: r.ibge, lat: r.lat, lon: r.lon });
        else { Object.assign(it, { cidade: r.nome, pais: r.pais, lat: r.lat, lon: r.lon }); delete it.uf; delete it.ibge; }
        alterado(true);
      }
    }));
  }

  function alterado(redesenhar) {
    const it = itemAtual;
    if (it && it._novo && (it.nome || it.titulo)) {
      const outros = D[colecaoAtual].filter(x => x !== it);
      const antigo = it.id;
      it.id = idNovo(it.nome || it.titulo, outros);
      // ingressos que apontam para um estádio recém-criado acompanham a troca de id
      if (colecaoAtual === 'estadios' && antigo !== it.id) D.ingressos.forEach(i => { if (i.estadio === antigo) { i.estadio = it.id; marcar('ingressos'); } });
    }
    marcar(colecaoAtual);
    desenharListaCol();
    if (redesenhar) { const y = $('col-form').scrollTop; desenharForm(); $('col-form').scrollTop = y; }
    if (atlas) atlas.atualizar();
  }

  $('col-form').addEventListener('input', ev => {
    const t = ev.target, it = itemAtual;
    if (!it) return;
    if (t.dataset.k) {
      let val = t.value;
      if (t.dataset.num) val = val === '' ? '' : +val;
      if (t.dataset.bool) { if (val === 'sim') delete it[t.dataset.k]; else it[t.dataset.k] = false; }
      else it[t.dataset.k] = val;
      if (t.dataset.k === 'estadio' && val) {
        const e = D.estadios.find(x => x.id === val);
        if (e) { ['cidade', 'uf', 'pais', 'ibge', 'lat', 'lon'].forEach(k => { if (e[k] !== undefined) it[k] = e[k]; }); if (!it.local) it.local = e.nome; }
      }
      if (colecaoAtual === 'desejos' && t.dataset.k === 'link') {
        const f = T.fonteDoLink(val);
        it.fonte = f;
        const sel = $('col-form').querySelector('[data-k="fonte"]'); if (sel) sel.value = f;
        const aj = $('col-form').querySelector('[data-fonte-detectada]');
        if (aj) aj.textContent = f ? `Origem: ${f === 'site' ? T.dominio(val) : T.FONTES[f]}.` : '';
      }
      if (colecaoAtual === 'desejos' && t.dataset.k === 'pais' && it.cidade) {
        ['cidade', 'uf', 'ibge', 'lat', 'lon'].forEach(k => delete it[k]);
        alterado(true); return;
      }
      const h = $('col-form').querySelector('h2');
      if (h && (t.dataset.k === 'nome' || t.dataset.k === 'titulo')) h.firstChild.textContent = val + ' ';
      alterado(t.tagName === 'SELECT');
    } else if (t.dataset.cor) {
      if (!Array.isArray(it.cores)) it.cores = ['#2b3a46', '#ffffff'];
      it.cores[+t.dataset.cor] = t.value;
      const prev = t.parentElement.querySelector('.previa-cor');
      if (prev) prev.innerHTML = T.capaEstadio(it);
      alterado(false);
    } else if (t.dataset.coord !== undefined) {
      const m = t.value.match(/(-?\d+(?:[.,]\d+)?)\s*[,;\s]\s*(-?\d+(?:[.,]\d+)?)/);
      if (m) { it.lat = +m[1].replace(',', '.'); it.lon = +m[2].replace(',', '.'); }
      else if (!t.value.trim()) { it.lat = ''; it.lon = ''; }
      const mini = t.closest('.campo-local').querySelector('.mini');
      if (mini) mini.innerHTML = T.miniLocal(it, { w: 180, h: 140 });
      alterado(false);
    } else if (t.dataset.dia !== undefined) {
      it.dias[+t.dataset.dia][t.dataset.c] = t.value; alterado(false);
    } else if (t.dataset.foto !== undefined) {
      it.fotos[+t.dataset.foto][t.dataset.c] = t.value; alterado(false);
    } else if (t.dataset.prog !== undefined) {
      it.programacao[+t.dataset.prog][t.dataset.c] = t.value; alterado(false);
    }
  });
  $('col-form').addEventListener('change', async ev => {
    const t = ev.target, it = itemAtual;
    if (colecaoAtual === 'desejos' && t.dataset.k === 'link' && it && it.link) { puxarDoLink(it); return; }
    if (t.dataset.arquivo && t.files[0]) {
      try {
        const r = await guardarImagem(t.files[0], ESQUEMAS[colecaoAtual].pasta, (it.nome || it.titulo || 'foto') + (t.dataset.arquivo === 'capa' ? '-capa' : ''));
        urlsTemp[r.caminho] = r.url;
        it[t.dataset.arquivo] = r.caminho;
        alterado(true);
        if (pasta) aviso(`Foto copiada para ${r.caminho}.`);
      } catch (e) { aviso('Não foi possível copiar a foto: ' + e.message, true); }
    } else if (t.dataset.fotos !== undefined && t.files.length) {
      if (!Array.isArray(it.fotos)) it.fotos = [];
      for (const f of t.files) {
        try {
          const r = await guardarImagem(f, ESQUEMAS[colecaoAtual].pasta, (it.titulo || 'viagem') + '-' + (it.fotos.length + 1));
          urlsTemp[r.caminho] = r.url;
          it.fotos.push({ arquivo: r.caminho, legenda: '' });
        } catch (e) { aviso('Não foi possível copiar ' + f.name + ': ' + e.message, true); }
      }
      alterado(true);
    }
  });
  $('col-form').addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b) return;
    const it = itemAtual;
    if (b.dataset.limpar) { it[b.dataset.limpar] = ''; alterado(true); }
    else if (b.dataset.tirarExemplo !== undefined) { delete it.exemplo; alterado(true); }
    else if (b.dataset.novoDia !== undefined) { if (!Array.isArray(it.dias)) it.dias = []; it.dias.push({ titulo: '', texto: '' }); alterado(true); }
    else if (b.dataset.apagarDia) { it.dias.splice(+b.dataset.apagarDia, 1); alterado(true); }
    else if (b.dataset.moverDia) { mover(it.dias, +b.dataset.moverDia, +b.dataset.d); alterado(true); }
    else if (b.dataset.novaProg !== undefined) {
      if (!Array.isArray(it.programacao)) it.programacao = [];
      const ult = it.programacao[it.programacao.length - 1];
      it.programacao.push({ palco: ult ? ult.palco : (it.tipo === 'jogo' ? 'Jogo' : ''), hora: '', atracao: '' });
      alterado(true);
      const ins = $('col-form').querySelectorAll('[data-c="atracao"]'); if (ins.length) ins[ins.length - 1].focus();
    }
    else if (b.dataset.apagarProg) { it.programacao.splice(+b.dataset.apagarProg, 1); alterado(true); }
    else if (b.dataset.moverProg) { mover(it.programacao, +b.dataset.moverProg, +b.dataset.d); alterado(true); }
    else if (b.dataset.apagarFoto) { it.fotos.splice(+b.dataset.apagarFoto, 1); alterado(true); }
    else if (b.dataset.moverFoto) { mover(it.fotos, +b.dataset.moverFoto, +b.dataset.d); alterado(true); }
    else if (b.dataset.excluir !== undefined) {
      const E = ESQUEMAS[colecaoAtual];
      if (!confirm(`Excluir "${E.rotulo(it) || E.nome}"? Isso só vale depois de salvar.`)) return;
      D[colecaoAtual].splice(D[colecaoAtual].indexOf(it), 1);
      itemAtual = D[colecaoAtual][0] || null;
      marcar(colecaoAtual);
      desenharListaCol(); desenharForm();
      if (atlas) atlas.atualizar();
    }
  });
  function mover(l, i, d) { const j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; }

  // =================== textos do site ===================
  function desenharSite() {
    const S = D.site;
    $('site-form').innerHTML = `<h2>Textos do site</h2><p class="sub">Aparecem na página inicial, no topo e na página Sobre.</p>
      <div class="campos">
        <div class="campo"><label for="s-titulo">Nome do site</label><input type="text" id="s-titulo" data-s="titulo" value="${esc(S.titulo)}"></div>
        <div class="campo"><label for="s-autor">Seu nome</label><input type="text" id="s-autor" data-s="autor" value="${esc(S.autor)}"></div>
        <div class="campo"><label for="s-ig">Instagram (sem @)</label><input type="text" id="s-ig" data-s="instagram" value="${esc(S.instagram)}"></div>
        <div class="campo"><label for="s-meta">Meta</label><input type="text" id="s-meta" data-s="meta" value="${esc(S.meta)}"></div>
        <div class="campo"><label for="s-chamada">Título da página inicial</label><input type="text" id="s-chamada" data-s="chamada" value="${esc(S.chamada || '')}"></div>
        <div class="campo"><label for="s-frase">Frase embaixo do título</label><input type="text" id="s-frase" data-s="frase" value="${esc(S.frase)}"></div>
        <div class="campo largo"><label for="s-sobre">Texto da página Sobre</label><textarea id="s-sobre" data-s="sobre" rows="12">${esc((S.sobre || []).join('\n\n'))}</textarea><span class="ajuda">Deixe uma linha em branco entre os parágrafos.</span></div>
      </div>
      <h2 style="margin-top:32px">Paisagens do topo</h2>
      <p class="sub">Cada página abre com uma paisagem. As atuais estão em fotos/fundos. Para trocar, coloque outra imagem nessa pasta e escreva o caminho aqui.</p>
      <div class="campos">${[['inicio', 'Página inicial'], ['mapa', 'Mapa'], ['passaporte', 'Passaporte'], ['estadios', 'Estádios'], ['pontos', 'Pontos turísticos'], ['ingressos', 'Eventos'], ['sobre', 'Sobre']].map(([k, n]) => `
        <div class="campo"><label for="f-${k}">${n}</label><input type="text" id="f-${k}" data-fundo="${k}" value="${esc((S.fundos || {})[k] || '')}" placeholder="fotos/fundos/${k}.jpg"></div>`).join('')}</div>`;
  }
  $('site-form').addEventListener('input', ev => {
    if (ev.target.dataset.fundo) { D.site.fundos = D.site.fundos || {}; D.site.fundos[ev.target.dataset.fundo] = ev.target.value; marcar('site'); return; }
    const k = ev.target.dataset.s;
    if (!k) return;
    D.site[k] = k === 'sobre' ? ev.target.value.split(/\n\s*\n/).map(s => s.trim()).filter(Boolean) : ev.target.value;
    marcar('site');
  });
  $('site-form').addEventListener('submit', ev => ev.preventDefault());

  // =================== abas ===================
  document.querySelector('.painel-abas').addEventListener('click', ev => {
    const b = ev.target.closest('[data-aba]');
    if (!b) return;
    document.querySelectorAll('.painel-abas [data-aba]').forEach(x => x.setAttribute('aria-selected', x === b));
    const aba = b.dataset.aba;
    $('aba-lugares').hidden = aba !== 'lugares';
    $('aba-colecao').hidden = !ESQUEMAS[aba];
    $('aba-site').hidden = aba !== 'site';
    $('aba-publicar').hidden = aba !== 'publicar';
    if (aba === 'publicar' && T.painelPublicar) T.painelPublicar.abrir();
    if (ESQUEMAS[aba]) { if (colecaoAtual !== aba) itemAtual = null; abrirColecao(aba); }
    if (aba === 'site') desenharSite();
    if (aba === 'lugares') { atlas.atualizar(); desenharLugares(); }
  });

  // o que o módulo de publicação (github.js) usa do painel
  T.painel = { pasta: () => pasta, conectar, aviso, temAPI, sujos: () => sujos.size, nomes: Object.keys(CABECALHOS), conteudo };

  montarAtlas();
  window.atlasPainel = atlas;
  desenharLugares();
  atualizarBarra();
  const abaInicial = location.hash.slice(1);
  if (abaInicial && abaInicial !== 'lugares') { const b = document.querySelector(`.painel-abas [data-aba="${CSS.escape(abaInicial)}"]`); if (b) b.click(); }
})();
