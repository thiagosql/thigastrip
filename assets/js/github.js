/* Painel: publicar no GitHub, trazer o que mudou lá (o bot do Telegram grava direto no GitHub) e backups dos dados.
   Tudo roda no navegador. O token do GitHub, se você guardar um, fica só neste navegador (IndexedDB). */
(function () {
  'use strict';
  const P = T.painel;
  if (!P) return;
  const $ = id => document.getElementById(id);
  const esc = T.esc;
  const num = n => T.num(n);

  // ======================= IndexedDB (o mesmo banco do painel) =======================
  const kv = (chave, valor) => new Promise((ok, erro) => {
    const r = indexedDB.open('thigas-painel', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onerror = () => erro(r.error);
    r.onsuccess = () => {
      const tx = r.result.transaction('kv', valor === undefined ? 'readonly' : 'readwrite');
      const st = tx.objectStore('kv');
      const q = valor === undefined ? st.get(chave) : valor === null ? st.delete(chave) : st.put(valor, chave);
      q.onsuccess = () => ok(q.result);
      q.onerror = () => erro(q.error);
    };
  });
  const PADRAO = { repo: 'thiagosql/thigastrip', ramo: 'main', token: '' };
  async function lerConfig() { try { return Object.assign({}, PADRAO, await kv('github') || {}); } catch (e) { return Object.assign({}, PADRAO); } }

  // ======================= arquivos da pasta =======================
  // fica de fora da comparação: o próprio git, os backups e lixo do sistema
  const IGNORAR = /^(\.git|backups|node_modules)\/|(^|\/)(\.DS_Store|Thumbs\.db|desktop\.ini)$|(^|\/)~\$/i;
  async function listarLocal(dir, prefixo = '', lista = []) {
    for await (const [nome, h] of dir.entries()) {
      const caminho = prefixo + nome;
      if (h.kind === 'directory') { if (!IGNORAR.test(caminho + '/')) await listarLocal(h, caminho + '/', lista); }
      else if (!IGNORAR.test(caminho)) lista.push({ caminho, h });
    }
    return lista;
  }
  async function pastaDe(caminho, criar) {
    const partes = caminho.split('/');
    let dir = P.pasta();
    for (const p of partes.slice(0, -1)) dir = await dir.getDirectoryHandle(p, { create: criar });
    return { dir, nome: partes[partes.length - 1] };
  }
  async function lerLocal(caminho) {
    const { dir, nome } = await pastaDe(caminho, false);
    return new Uint8Array(await (await (await dir.getFileHandle(nome)).getFile()).arrayBuffer());
  }
  async function gravarLocal(caminho, bytes) {
    const { dir, nome } = await pastaDe(caminho, true);
    const w = await (await dir.getFileHandle(nome, { create: true })).createWritable();
    await w.write(bytes); await w.close();
  }
  async function apagarLocal(caminho) {
    const { dir, nome } = await pastaDe(caminho, false);
    await dir.removeEntry(nome);
  }

  // o mesmo "sha" que o git dá para um arquivo: sha1("blob <tamanho>\0" + conteúdo)
  async function shaGit(bytes) {
    const cab = new TextEncoder().encode(`blob ${bytes.byteLength}\0`);
    const tudo = new Uint8Array(cab.length + bytes.byteLength);
    tudo.set(cab); tudo.set(bytes, cab.length);
    const d = new Uint8Array(await crypto.subtle.digest('SHA-1', tudo));
    return Array.from(d, b => b.toString(16).padStart(2, '0')).join('');
  }
  const paraBase64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); };
  const deBase64 = b64 => Uint8Array.from(atob(b64.replace(/\s/g, '')), c => c.charCodeAt(0));
  const texto = bytes => new TextDecoder().decode(bytes);
  const bytesDe = s => new TextEncoder().encode(s);

  // ======================= GitHub =======================
  const espera = ms => new Promise(ok => setTimeout(ok, ms));
  async function api(cfg, caminho, opcoes) {
    opcoes = opcoes || {};
    const h = { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
    if (cfg.token) h.Authorization = 'Bearer ' + cfg.token;
    if (opcoes.body) h['Content-Type'] = 'application/json';
    for (let tentativa = 0; ; tentativa++) {
      let r;
      try {
        r = await fetch(`https://api.github.com/repos/${cfg.repo}${caminho}`, { method: opcoes.method || 'GET', headers: h, body: opcoes.body ? JSON.stringify(opcoes.body) : undefined, cache: 'no-store' });
      } catch (e) { throw new Error('Sem conexão com o GitHub. Confira a internet e tente de novo.'); }
      const corpo = await r.json().catch(() => ({}));
      // limite secundário (muitas criações por minuto): o GitHub pede uma pausa; espera e tenta de novo sozinho
      const pausa = r.headers.get('retry-after');
      if (!r.ok && (r.status === 403 || r.status === 429) && cfg.token && tentativa < 3 && (pausa || /secondary rate limit|abuse/i.test(String(corpo.message || '')))) {
        const s = Math.min(180, Math.max(20, parseInt(pausa || '60', 10) || 60));
        for (let falta = s; falta > 0; falta -= 5) { progresso(`O GitHub pediu uma pausa. Continuo sozinho em ${falta} segundos…`); await espera(Math.min(5, falta) * 1000); }
        continue;
      }
      if (!r.ok) throw erroGitHub(r.status, corpo, cfg, opcoes.method || 'GET');
      return corpo;
    }
  }
  function erroGitHub(status, corpo, cfg, metodo) {
    const msg = String(corpo.message || '');
    if (status === 401) return new Error('O GitHub recusou o token: ele venceu ou foi colado errado. Crie outro e cole de novo.');
    if (/workflow/i.test(msg)) return new Error('O token não pode mexer na pasta .github/workflows. No GitHub, edite o token e dê Workflows: Read and write, ou escolha "Deixar como está" nesse arquivo.');
    if ((status === 403 || status === 429) && /secondary rate limit|abuse/i.test(msg)) return new Error('O GitHub pediu para ir mais devagar (limite de envios por minuto). Espere uns 5 minutos e clique em Comparar e depois em enviar de novo.');
    if (status === 403 && /rate limit/i.test(msg)) return new Error(cfg.token ? 'O GitHub limitou as consultas por agora. Espere alguns minutos e tente de novo.' : 'O GitHub limitou as consultas sem token (60 por hora). Espere alguns minutos ou guarde um token.');
    if (status === 403 || (status === 404 && metodo !== 'GET')) return new Error(`O token não tem permissão de escrita em ${cfg.repo}. No GitHub, dê a ele Contents: Read and write nesse repositório.`);
    if (status === 404) return new Error(`Não encontrei ${cfg.repo} (ramo ${cfg.ramo}) no GitHub. Confira o nome do repositório e do ramo.`);
    if (status === 409) return new Error('O repositório está vazio. Envie os arquivos uma vez pelo site do GitHub e volte aqui.');
    if (status === 422 && /fast.?forward/i.test(msg)) return new Error('O GitHub mudou enquanto você comparava (o bot pode ter salvo algo). Clique em Comparar de novo.');
    return new Error(`O GitHub respondeu ${status}: ${msg || 'erro sem descrição'}.`);
  }
  // conteúdo de um arquivo do GitHub num commit exato (o raw não conta no limite de consultas)
  async function baixarRemoto(cfg, commit, caminho, sha) {
    if (!cfg.token) {
      try {
        const r = await fetch(`https://raw.githubusercontent.com/${cfg.repo}/${commit}/${caminho.split('/').map(encodeURIComponent).join('/')}`, { cache: 'no-store' });
        if (r.ok) return new Uint8Array(await r.arrayBuffer());
      } catch (e) { /* tenta pela API */ }
    }
    const b = await api(cfg, `/git/blobs/${sha}`);
    return deBase64(b.content);
  }

  // ======================= comparação =======================
  const SITUACOES = {
    'novo-aqui': ['Novo aqui', ['enviar', 'apagar-aqui', 'ignorar']],
    'novo-la': ['Novo no GitHub', ['baixar', 'apagar-la', 'ignorar']],
    'mudou-aqui': ['Mudou aqui', ['enviar', 'baixar', 'ignorar']],
    'mudou-la': ['Mudou no GitHub', ['baixar', 'enviar', 'ignorar']],
    'mudou-os-dois': ['Mudou aqui e no GitHub', ['juntar', 'enviar', 'baixar', 'ignorar']],
    'diferente': ['Diferente', ['enviar', 'baixar', 'juntar', 'ignorar']],
    'apagado-aqui': ['Apagado aqui', ['apagar-la', 'baixar', 'ignorar']],
    'apagado-la': ['Apagado no GitHub', ['apagar-aqui', 'enviar', 'ignorar']]
  };
  const ACOES = { enviar: 'Enviar para o GitHub', baixar: 'Trazer do GitHub', juntar: 'Juntar os dois', 'apagar-la': 'Apagar no GitHub', 'apagar-aqui': 'Apagar aqui', ignorar: 'Deixar como está' };
  const ehDados = c => /^dados\/[\w-]+\.js$/.test(c);

  let ESTADO = null, ocupado = false;

  async function comparar() {
    if (ocupado) return;
    const pasta = P.pasta();
    if (!pasta) { await P.conectar(); if (!P.pasta()) return; }
    ocupado = true; botoes();
    const cfg = await lerConfig();
    try {
      progresso('Perguntando ao GitHub como está o repositório…');
      const ultimo = await api(cfg, `/commits/${encodeURIComponent(cfg.ramo)}`);
      const arvore = await api(cfg, `/git/trees/${ultimo.commit.tree.sha}?recursive=1`);
      if (arvore.truncated) throw new Error('O repositório é grande demais para comparar de uma vez pela API.');
      const remoto = new Map(arvore.tree.filter(x => x.type === 'blob' && !IGNORAR.test(x.path)).map(x => [x.path, { sha: x.sha, modo: x.mode }]));

      progresso('Lendo a lista de arquivos da pasta…');
      const arquivos = await listarLocal(P.pasta());
      const cache = (await kv('github-hashes').catch(() => null)) || {};
      const novoCache = {};
      const local = new Map();
      let i = 0;
      for (const a of arquivos) {
        if (++i % 40 === 0) progresso(`Conferindo os arquivos da pasta: ${num(i)} de ${num(arquivos.length)}`);
        const f = await a.h.getFile();
        const c = cache[a.caminho];
        const sha = c && c[0] === f.size && c[1] === f.lastModified ? c[2] : await shaGit(new Uint8Array(await f.arrayBuffer()));
        novoCache[a.caminho] = [f.size, f.lastModified, sha];
        local.set(a.caminho, sha);
      }
      await kv('github-hashes', novoCache).catch(() => {});

      const chaveBase = 'github-base:' + cfg.repo + '@' + cfg.ramo;
      const base = (await kv(chaveBase).catch(() => null)) || {};
      const itens = [];
      for (const caminho of new Set([...local.keys(), ...remoto.keys()])) {
        const L = local.get(caminho), R = remoto.get(caminho) && remoto.get(caminho).sha, B = base[caminho];
        if (L && R && L === R) { base[caminho] = L; continue; }
        let s;
        if (L && R) s = !B ? 'diferente' : L === B ? 'mudou-la' : R === B ? 'mudou-aqui' : 'mudou-os-dois';
        else if (L) s = B ? (L === B ? 'apagado-la' : 'mudou-aqui') : 'novo-aqui';
        else s = B ? (R === B ? 'apagado-aqui' : 'mudou-la') : 'novo-la';
        let acao = SITUACOES[s][1][0];
        if ((s === 'mudou-os-dois' || s === 'diferente') && !ehDados(caminho)) acao = s === 'diferente' ? 'enviar' : 'ignorar';
        if (s === 'diferente' && ehDados(caminho)) acao = 'juntar';
        itens.push({ caminho, situacao: s, acao, L, R, B, modo: remoto.get(caminho) && remoto.get(caminho).modo });
      }
      // o que sumiu dos dois lados sai da lembrança
      Object.keys(base).forEach(c => { if (!local.has(c) && !remoto.has(c)) delete base[c]; });
      await kv(chaveBase, base).catch(() => {});
      itens.sort((a, b) => a.caminho.localeCompare(b.caminho));
      ESTADO = { cfg, commit: ultimo.sha, data: ultimo.commit.committer && ultimo.commit.committer.date, mensagem: ultimo.commit.message, local: local.size, remoto: remoto.size, itens, chaveBase };
      desenharComparacao();
    } catch (e) {
      ESTADO = null;
      $('gh-resultado').innerHTML = `<p class="pub-erro">${esc(e.message)}</p>`;
    } finally { ocupado = false; botoes(); progresso(''); }
  }

  // ======================= juntar dois dados/*.js =======================
  function lerDados(t) {
    const m = /THIGAS_DADOS\.(\w+)\s*=\s*/.exec(t);
    if (!m) throw new Error('formato inesperado');
    return { nome: m[1], valor: JSON.parse(t.slice(m.index + m[0].length).trim().replace(/;\s*$/, '')) };
  }
  const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const chaveDe = x => x && typeof x === 'object' && !Array.isArray(x)
    ? (x.id != null ? 'id:' + x.id : x.ibge != null ? 'ibge:' + x.ibge : x.nome != null ? 'nome:' + x.nome + '|' + (x.pais || '') : 'json:' + JSON.stringify(x))
    : 'v:' + JSON.stringify(x);
  // junção em três vias: o que mudou só de um lado entra; se os dois mudaram o mesmo campo, fica o daqui
  function juntar(b, l, r, conflitos) {
    if (igual(l, r)) return l;
    if (b !== undefined && igual(b, l)) return r;
    if (b !== undefined && igual(b, r)) return l;
    if (Array.isArray(l) && Array.isArray(r)) {
      const mb = new Map((Array.isArray(b) ? b : []).map(x => [chaveDe(x), x]));
      const ml = new Map(l.map(x => [chaveDe(x), x])), mr = new Map(r.map(x => [chaveDe(x), x]));
      const out = [];
      for (const k of [...ml.keys(), ...[...mr.keys()].filter(k => !ml.has(k))]) {
        const xb = mb.get(k), xl = ml.get(k), xr = mr.get(k);
        if (xl === undefined) { if (!(xb !== undefined && igual(xb, xr))) out.push(xr); continue; }
        if (xr === undefined) { if (!(xb !== undefined && igual(xb, xl))) out.push(xl); continue; }
        out.push(juntar(xb, xl, xr, conflitos));
      }
      return out;
    }
    if (l && r && typeof l === 'object' && typeof r === 'object' && !Array.isArray(l) && !Array.isArray(r)) {
      const bo = b && typeof b === 'object' && !Array.isArray(b) ? b : {};
      const out = {};
      for (const k of new Set([...Object.keys(l), ...Object.keys(r)])) {
        if (!(k in l)) { if (!(k in bo && igual(bo[k], r[k]))) out[k] = r[k]; continue; }
        if (!(k in r)) { if (!(k in bo && igual(bo[k], l[k]))) out[k] = l[k]; continue; }
        out[k] = juntar(bo[k], l[k], r[k], conflitos);
      }
      return out;
    }
    if (b !== undefined) conflitos.n++;
    return l;
  }
  T.juntarDados = juntar; // para os testes

  async function juntarArquivo(it) {
    const cfg = ESTADO.cfg;
    const daqui = texto(await lerLocal(it.caminho));
    const dela = texto(await baixarRemoto(cfg, ESTADO.commit, it.caminho, it.R));
    let base;
    if (it.B) { try { base = lerDados(texto(deBase64((await api(cfg, `/git/blobs/${it.B}`)).content))).valor; } catch (e) { base = undefined; } }
    const L = lerDados(daqui), R = lerDados(dela);
    const conflitos = { n: 0 };
    const valor = juntar(base, L.valor, R.valor, conflitos);
    const novo = P.conteudo(L.nome, valor) || `window.THIGAS_DADOS = window.THIGAS_DADOS || {};\nTHIGAS_DADOS.${L.nome} = ${JSON.stringify(valor, null, 2)};\n`;
    return { bytes: bytesDe(novo), conflitos: conflitos.n };
  }

  // ======================= aplicar =======================
  async function aplicar(modo) {
    if (!ESTADO || ocupado) return;
    if (P.sujos()) { P.aviso('Salve as alterações do painel antes de sincronizar.', true); return; }
    const cfg = ESTADO.cfg;
    const its = ESTADO.itens.filter(x => x.acao !== 'ignorar');
    const vaiEnviar = its.filter(x => ['enviar', 'apagar-la', 'juntar'].includes(x.acao));
    if (modo === 'api' && vaiEnviar.length && !cfg.token) { P.aviso('Para enviar direto, guarde um token do GitHub. Sem token, use "Baixar zip para enviar".', true); return; }
    const apagarAqui = its.filter(x => x.acao === 'apagar-aqui');
    if (apagarAqui.length && !confirm(`Apagar ${apagarAqui.length === 1 ? 'este arquivo' : `estes ${apagarAqui.length} arquivos`} da pasta do site?\n\n${apagarAqui.map(x => x.caminho).join('\n')}`)) return;
    const apagarLa = vaiEnviar.filter(x => x.acao === 'apagar-la');
    if (modo === 'api' && apagarLa.length && !confirm(`Apagar no GitHub ${apagarLa.length === 1 ? 'este arquivo' : `estes ${apagarLa.length} arquivos`}?\n\n${apagarLa.map(x => x.caminho).join('\n')}`)) return;
    ocupado = true; botoes();
    let mudouDados = false, conflitos = 0;
    const feitos = [];
    try {
      // 1. o que vem do GitHub
      for (const it of its) {
        if (it.acao === 'baixar') {
          progresso(`Trazendo ${it.caminho}`);
          await gravarLocal(it.caminho, await baixarRemoto(cfg, ESTADO.commit, it.caminho, it.R));
          feitos.push('trouxe ' + it.caminho);
        } else if (it.acao === 'apagar-aqui') {
          await apagarLocal(it.caminho); feitos.push('apagou ' + it.caminho);
        } else if (it.acao === 'juntar') {
          progresso(`Juntando ${it.caminho}`);
          const j = await juntarArquivo(it);
          conflitos += j.conflitos;
          await gravarLocal(it.caminho, j.bytes);
          it.bytes = j.bytes;
        } else continue;
        if (ehDados(it.caminho)) mudouDados = true;
      }
      // 2. o que vai para o GitHub
      if (vaiEnviar.length) {
        if (modo === 'api') await enviarPelaApi(cfg, vaiEnviar);
        else await baixarZip(vaiEnviar);
        feitos.push(`${modo === 'api' ? 'enviou' : 'separou no zip'} ${vaiEnviar.length}`);
      }
      const partes = [];
      const trouxe = its.filter(x => x.acao === 'baixar').length;
      if (trouxe) partes.push(`${trouxe} ${trouxe === 1 ? 'arquivo trazido' : 'arquivos trazidos'} do GitHub`);
      if (vaiEnviar.length) partes.push(modo === 'api' ? `${vaiEnviar.length} ${vaiEnviar.length === 1 ? 'mudança enviada' : 'mudanças enviadas'} num commit` : `zip com ${vaiEnviar.length} ${vaiEnviar.length === 1 ? 'arquivo' : 'arquivos'} baixado`);
      if (conflitos) partes.push(`${conflitos} ${conflitos === 1 ? 'campo mudou' : 'campos mudaram'} dos dois lados e ficou a versão daqui`);
      P.aviso((partes.join('. ') || 'Nada para fazer') + '.');
      if (mudouDados) {
        $('gh-resultado').innerHTML = '<p class="pub-ok">Dados atualizados. Recarregando o painel para mostrar o que veio do GitHub…</p>';
        setTimeout(() => { location.hash = 'publicar'; location.reload(); }, 1600);
        return;
      }
    } catch (e) {
      P.aviso(e.message, true);
    } finally { ocupado = false; botoes(); progresso(''); }
    if (!mudouDados) comparar();
  }

  // Arquivos de texto vão direto dentro da árvore, em poucos pedidos grandes: o GitHub aceita no máximo
  // 80 criações por minuto e 500 por hora, então um pedido por arquivo trava em envios grandes.
  // Só imagens e outros binários vão um a um (com uma pausa entre eles).
  const EXT_TEXTO = /\.(svg|js|mjs|json|html?|css|md|txt|csv|xml|ya?ml|py|bat|cmd|sh|toml|ini)$|(^|\/)\.(gitignore|nojekyll|gitattributes)$/i;
  const LOTE_BYTES = 1500000, LOTE_ITENS = 250;
  async function enviarPelaApi(cfg, itens) {
    progresso('Conferindo se o GitHub continua igual…');
    const ref = await api(cfg, `/git/ref/heads/${encodeURIComponent(cfg.ramo)}`);
    if (ref.object.sha !== ESTADO.commit) throw new Error('O GitHub mudou desde a comparação (o bot pode ter salvo algo). Clique em Comparar de novo.');
    const commit = await api(cfg, `/git/commits/${ESTADO.commit}`);
    const lotes = [[]];
    let tamLote = 0;
    const guardar = (entrada, tam) => {
      const atual = lotes[lotes.length - 1];
      if (atual.length && (tamLote + tam > LOTE_BYTES || atual.length >= LOTE_ITENS)) { lotes.push([]); tamLote = 0; }
      lotes[lotes.length - 1].push(entrada);
      tamLote += tam;
    };
    const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
    let i = 0, blobs = 0;
    for (const it of itens) {
      i++;
      const modo = it.modo || '100644';
      if (it.acao === 'apagar-la') { guardar({ path: it.caminho, mode: modo, type: 'blob', sha: null }, 200); continue; }
      if (i % 20 === 0 || i === itens.length) progresso(`Preparando ${num(i)} de ${num(itens.length)}: ${it.caminho}`);
      const bytes = it.bytes || await lerLocal(it.caminho);
      let conteudo = null;
      if (EXT_TEXTO.test(it.caminho)) { try { conteudo = utf8.decode(bytes); } catch (e) { conteudo = null; } }
      if (conteudo !== null && !conteudo.includes('\u0000')) { guardar({ path: it.caminho, mode: modo, type: 'blob', content: conteudo }, bytes.length + 200); continue; }
      if (blobs++) await espera(900);
      progresso(`Enviando ${num(i)} de ${num(itens.length)}: ${it.caminho}`);
      const blob = await api(cfg, '/git/blobs', { method: 'POST', body: { content: paraBase64(bytes), encoding: 'base64' } });
      guardar({ path: it.caminho, mode: modo, type: 'blob', sha: blob.sha }, 200);
    }
    let arvore = commit.tree.sha;
    const partes = lotes.filter(l => l.length);
    for (let k = 0; k < partes.length; k++) {
      progresso(partes.length > 1 ? `Montando o commit: parte ${k + 1} de ${partes.length}…` : 'Montando o commit…');
      if (k) await espera(700);
      arvore = (await api(cfg, '/git/trees', { method: 'POST', body: { base_tree: arvore, tree: partes[k] } })).sha;
    }
    progresso('Fazendo o commit…');
    const nomes = itens.map(x => x.caminho.split('/').pop());
    const mensagem = `Painel: ${itens.length === 1 ? itens[0].caminho : `${itens.length} arquivos (${nomes.slice(0, 4).join(', ')}${nomes.length > 4 ? '…' : ''})`}`;
    const novo = await api(cfg, '/git/commits', { method: 'POST', body: { message: mensagem, tree: arvore, parents: [ESTADO.commit] } });
    await api(cfg, `/git/refs/heads/${encodeURIComponent(cfg.ramo)}`, { method: 'PATCH', body: { sha: novo.sha } });
  }

  // ---- zip sem compressão (para enviar pelo site do GitHub, sem token) ----
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = b => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  function zipar(arquivos) {
    const partes = [], central = [];
    let pos = 0;
    const agora = new Date();
    const hora = (agora.getHours() << 11) | (agora.getMinutes() << 5) | (agora.getSeconds() >> 1);
    const dia = ((agora.getFullYear() - 1980) << 9) | ((agora.getMonth() + 1) << 5) | agora.getDate();
    for (const a of arquivos) {
      const nome = bytesDe(a.nome), dados = a.bytes, crc = crc32(dados);
      const cab = new DataView(new ArrayBuffer(30));
      [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [8, 0, 2], [10, hora, 2], [12, dia, 2], [14, crc, 4], [18, dados.length, 4], [22, dados.length, 4], [26, nome.length, 2], [28, 0, 2]]
        .forEach(([o, v, t]) => t === 4 ? cab.setUint32(o, v, true) : cab.setUint16(o, v, true));
      partes.push(cab.buffer, nome, dados);
      const cen = new DataView(new ArrayBuffer(46));
      [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [10, 0, 2], [12, hora, 2], [14, dia, 2], [16, crc, 4], [20, dados.length, 4], [24, dados.length, 4], [28, nome.length, 2], [30, 0, 2], [32, 0, 2], [34, 0, 2], [36, 0, 2], [38, 0, 4], [42, pos, 4]]
        .forEach(([o, v, t]) => t === 4 ? cen.setUint32(o, v, true) : cen.setUint16(o, v, true));
      central.push(cen.buffer, nome);
      pos += 30 + nome.length + dados.length;
    }
    const tamCentral = central.reduce((s, x) => s + x.byteLength, 0);
    const fim = new DataView(new ArrayBuffer(22));
    [[0, 0x06054b50, 4], [4, 0, 2], [6, 0, 2], [8, arquivos.length, 2], [10, arquivos.length, 2], [12, tamCentral, 4], [16, pos, 4], [20, 0, 2]]
      .forEach(([o, v, t]) => t === 4 ? fim.setUint32(o, v, true) : fim.setUint16(o, v, true));
    return new Blob([...partes, ...central, fim.buffer], { type: 'application/zip' });
  }
  T.ziparArquivos = zipar; // para os testes
  async function baixarZip(itens) {
    const arquivos = [];
    for (const it of itens.filter(x => x.acao !== 'apagar-la')) arquivos.push({ nome: 'enviar-para-o-github/' + it.caminho, bytes: it.bytes || await lerLocal(it.caminho) });
    const apagar = itens.filter(x => x.acao === 'apagar-la').map(x => x.caminho);
    const leia = ['Como enviar estes arquivos para o GitHub', '',
      `1. Abra https://github.com/${ESTADO.cfg.repo} e clique em Add file > Upload files.`,
      '2. Abra a pasta enviar-para-o-github deste zip, selecione tudo o que está dentro dela e arraste para a página.',
      '   As subpastas (dados, fotos...) vão junto e os arquivos vão para o lugar certo.',
      '3. Clique em Commit changes.', '',
      'Arquivos que começam com ponto (como .nojekyll) e a pasta .github não sobem arrastando: crie pelo Add file > Create new file.'];
    if (apagar.length) leia.push('', 'Apague também no GitHub (abra o arquivo, menu ... > Delete file):', ...apagar.map(c => '- ' + c));
    arquivos.push({ nome: 'LEIA-ME.txt', bytes: bytesDe(leia.join('\r\n') + '\r\n') });
    const a = T.el('a', { href: URL.createObjectURL(zipar(arquivos)), download: `enviar-para-o-github-${T.hojeISO()}.zip` });
    document.body.appendChild(a); a.click(); a.remove();
  }

  // ======================= backups =======================
  // A cada "Salvar no site", todos os dados vão para backups/dados-AAAA-MM-DD_HH-MM-SS.json. Ficam os 40 mais novos.
  const MANTER = 40;
  const doisDig = n => String(n).padStart(2, '0');
  async function pastaBackups(criar) { return P.pasta().getDirectoryHandle('backups', { create: criar }); }
  async function backup(motivo) {
    if (!P.pasta()) return null;
    const d = new Date();
    const nome = `dados-${d.getFullYear()}-${doisDig(d.getMonth() + 1)}-${doisDig(d.getDate())}_${doisDig(d.getHours())}-${doisDig(d.getMinutes())}-${doisDig(d.getSeconds())}.json`;
    const dados = {};
    P.nomes.forEach(n => { dados[n] = T.dados[n]; });
    const dir = await pastaBackups(true);
    const w = await (await dir.getFileHandle(nome, { create: true })).createWritable();
    await w.write(JSON.stringify({ criado: d.toISOString(), motivo: motivo || 'salvar', versao: T.VERSAO, dados }, null, 1));
    await w.close();
    const todos = (await listarBackups()).map(b => b.nome);
    for (const velho of todos.slice(MANTER)) { try { await dir.removeEntry(velho); } catch (e) { /* tenta da próxima vez */ } }
    if (!$('aba-publicar').hidden) desenharBackups();
    return nome;
  }
  async function listarBackups() {
    if (!P.pasta()) return [];
    let dir;
    try { dir = await pastaBackups(false); } catch (e) { return []; }
    const lista = [];
    for await (const [nome, h] of dir.entries()) if (h.kind === 'file' && /^dados-.*\.json$/.test(nome)) lista.push({ nome, h });
    return lista.sort((a, b) => b.nome.localeCompare(a.nome));
  }
  const quandoBackup = nome => { const m = /dados-(\d{4})-(\d\d)-(\d\d)_(\d\d)-(\d\d)/.exec(nome); return m ? `${m[3]}/${m[2]}/${m[1]} às ${m[4]}:${m[5]}` : nome; };
  async function desenharBackups() {
    const el = $('bk-lista');
    if (!P.pasta()) { el.innerHTML = '<p class="pub-nota">Conecte a pasta do site para ver e fazer backups.</p>'; return; }
    const lista = await listarBackups();
    if (!lista.length) { el.innerHTML = '<p class="pub-nota">Nenhum backup ainda. O primeiro sai na próxima vez que você salvar.</p>'; return; }
    const itens = [];
    for (const b of lista) {
      const f = await b.h.getFile();
      itens.push(`<li><span><b>${esc(quandoBackup(b.nome))}</b><small>${esc(b.nome)}, ${num(Math.max(1, Math.round(f.size / 1024)))} KB</small></span>
        <button type="button" class="botao pequeno" data-restaurar="${esc(b.nome)}">Restaurar</button>
        <button type="button" class="botao pequeno" data-baixar-bk="${esc(b.nome)}">Baixar</button></li>`);
    }
    el.innerHTML = `<ul class="bk-itens">${itens.join('')}</ul>`;
  }
  async function restaurar(nome) {
    if (P.sujos()) { P.aviso('Salve ou descarte as alterações do painel antes de restaurar um backup.', true); return; }
    if (!confirm(`Voltar todos os dados para como estavam em ${quandoBackup(nome)}?\n\nAntes disso, o estado de agora vira um backup também, então dá para desfazer.`)) return;
    try {
      const dir = await pastaBackups(false);
      const json = JSON.parse(await (await (await dir.getFileHandle(nome)).getFile()).text());
      if (!json || !json.dados) throw new Error('arquivo de backup sem dados');
      await backup('antes de restaurar ' + nome);
      const dados = await P.pasta().getDirectoryHandle('dados', { create: true });
      for (const n of P.nomes) {
        if (!(n in json.dados)) continue;
        const w = await (await dados.getFileHandle(n + '.js', { create: true })).createWritable();
        await w.write(P.conteudo(n, json.dados[n])); await w.close();
      }
      P.aviso('Backup restaurado. Recarregando o painel…');
      setTimeout(() => { location.hash = 'publicar'; location.reload(); }, 1200);
    } catch (e) { P.aviso('Não deu para restaurar: ' + e.message, true); }
  }
  T.painelBackup = backup;

  // ======================= tela =======================
  function progresso(t) { const el = $('gh-progresso'); if (el) { el.textContent = t; el.hidden = !t; } }
  function botoes() {
    const temPasta = !!P.pasta();
    $('gh-comparar').disabled = ocupado || !temPasta;
    const its = ESTADO ? ESTADO.itens.filter(x => x.acao !== 'ignorar') : [];
    const envia = its.filter(x => ['enviar', 'apagar-la', 'juntar'].includes(x.acao)).length;
    const traz = its.filter(x => ['baixar', 'apagar-aqui'].includes(x.acao)).length;
    const ap = $('gh-aplicar'), zp = $('gh-zip');
    if (ap) {
      const partes = [];
      if (traz) partes.push(`trazer ${traz}`);
      if (envia) partes.push(`enviar ${envia}`);
      const t = partes.join(' e ') || 'nada para fazer';
      ap.disabled = ocupado || !its.length;
      ap.textContent = t.charAt(0).toUpperCase() + t.slice(1);
    }
    if (zp) zp.disabled = ocupado || !envia;
  }
  function desenharComparacao() {
    const e = ESTADO;
    const quando = e.data ? new Date(e.data).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
    const topo = `<p class="pub-resumo">Último commit no GitHub: <b>${esc(String(e.mensagem || '').split('\n')[0])}</b>${quando ? `, em ${esc(quando)}` : ''}. ${num(e.local)} arquivos aqui e ${num(e.remoto)} no GitHub.</p>`;
    if (!e.itens.length) { $('gh-resultado').innerHTML = topo + '<p class="pub-ok">Tudo igual: a pasta e o GitHub estão com os mesmos arquivos.</p>'; botoes(); return; }
    $('gh-resultado').innerHTML = topo + `
      <p class="pub-nota">${e.itens.length === 1 ? '1 arquivo diferente' : `${num(e.itens.length)} arquivos diferentes`}. Escolha o que fazer com cada um e clique no botão verde.</p>
      <table class="pub-tabela"><thead><tr><th>Arquivo</th><th>O que aconteceu</th><th>O que fazer</th></tr></thead><tbody>
      ${e.itens.map((it, i) => `<tr class="s-${it.situacao}"><td><code>${esc(it.caminho)}</code></td><td>${esc(SITUACOES[it.situacao][0])}</td>
        <td><select data-item="${i}" aria-label="O que fazer com ${esc(it.caminho)}">${SITUACOES[it.situacao][1].filter(a => a !== 'juntar' || ehDados(it.caminho)).map(a => `<option value="${a}"${a === it.acao ? ' selected' : ''}>${esc(ACOES[a])}</option>`).join('')}</select></td></tr>`).join('')}
      </tbody></table>
      <div class="pub-acoes">
        <button type="button" class="botao primario" id="gh-aplicar"></button>
        <button type="button" class="botao" id="gh-zip">Baixar zip para enviar</button>
        <span class="pub-nota">${e.cfg.token ? 'Com o token guardado, o envio vira um commit direto no GitHub.' : 'Sem token, o painel traz o que mudou no GitHub e, para enviar, monta um zip com as instruções.'}</span>
      </div>`;
    botoes();
  }

  async function desenharConfig() {
    const cfg = await lerConfig();
    $('gh-repo').value = cfg.repo; $('gh-ramo').value = cfg.ramo; $('gh-token').value = '';
    $('gh-token-estado').innerHTML = cfg.token
      ? 'Token guardado neste navegador. <button type="button" class="link-botao" id="gh-esquecer">Esquecer o token</button>'
      : 'Sem token: dá para comparar e trazer do GitHub. Para enviar direto, cole um token.';
  }

  function montar() {
    const sec = $('aba-publicar');
    sec.innerHTML = `
      <div class="pub">
        <section class="pub-bloco">
          <h2>Publicar no GitHub</h2>
          <p>Compara a pasta do site com o repositório e mostra só o que mudou. O que você editou aqui vai para lá; o que o bot do Telegram salvou lá vem para cá.</p>
          <form id="gh-config" class="pub-config" autocomplete="off">
            <label>Repositório<input id="gh-repo" spellcheck="false" placeholder="usuario/repositorio"></label>
            <label>Ramo<input id="gh-ramo" spellcheck="false" placeholder="main"></label>
            <label class="largo">Token do GitHub (opcional)<input id="gh-token" type="password" spellcheck="false" autocomplete="new-password" placeholder="cole aqui e clique em Guardar"></label>
            <div class="largo pub-linha"><button type="submit" class="botao">Guardar</button><span id="gh-token-estado" class="pub-nota"></span></div>
          </form>
          <div class="pub-linha"><button type="button" class="botao primario" id="gh-comparar">Comparar com o GitHub</button><span id="gh-progresso" class="pub-nota" hidden></span></div>
          <div id="gh-resultado"></div>
        </section>
        <section class="pub-bloco">
          <h2>Backups dos dados</h2>
          <p>Toda vez que você salva, o painel guarda uma cópia de todos os dados na pasta <code>backups</code> do site, com a data no nome. Ficam os ${MANTER} mais recentes. Essa pasta não vai para o GitHub.</p>
          <div class="pub-linha"><button type="button" class="botao" id="bk-agora">Fazer um backup agora</button></div>
          <div id="bk-lista"></div>
        </section>
      </div>`;
    $('gh-config').addEventListener('submit', async ev => {
      ev.preventDefault();
      const cfg = await lerConfig();
      cfg.repo = $('gh-repo').value.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\/+$/, '') || PADRAO.repo;
      cfg.ramo = $('gh-ramo').value.trim() || 'main';
      const tk = $('gh-token').value.trim();
      if (tk) cfg.token = tk;
      try { await kv('github', cfg); P.aviso(tk ? 'Token guardado neste navegador.' : 'Repositório guardado.'); } catch (e) { P.aviso('Não deu para guardar: ' + e.message, true); }
      ESTADO = null; $('gh-resultado').innerHTML = '';
      desenharConfig(); botoes();
    });
    sec.addEventListener('click', async ev => {
      const t = ev.target;
      if (t.id === 'gh-esquecer') { const cfg = await lerConfig(); cfg.token = ''; await kv('github', cfg); P.aviso('Token apagado deste navegador.'); desenharConfig(); }
      if (t.id === 'gh-comparar') comparar();
      if (t.id === 'gh-aplicar') aplicar('api');
      if (t.id === 'gh-zip') aplicar('zip');
      if (t.id === 'bk-agora') { if (!P.pasta()) { await P.conectar(); } if (P.pasta()) { const n = await backup('manual'); if (n) P.aviso('Backup feito: backups/' + n); } }
      if (t.dataset.restaurar) restaurar(t.dataset.restaurar);
      if (t.dataset.baixarBk) {
        const f = await (await (await pastaBackups(false)).getFileHandle(t.dataset.baixarBk)).getFile();
        const a = T.el('a', { href: URL.createObjectURL(f), download: t.dataset.baixarBk }); document.body.appendChild(a); a.click(); a.remove();
      }
    });
    sec.addEventListener('change', ev => {
      const s = ev.target.closest('select[data-item]');
      if (!s || !ESTADO) return;
      ESTADO.itens[+s.dataset.item].acao = s.value;
      botoes();
    });
  }

  T.painelPublicar = {
    abrir() {
      if (!$('gh-config')) montar();
      desenharConfig(); desenharBackups(); botoes();
      if (!P.temAPI) $('gh-resultado').innerHTML = '<p class="pub-erro">Este navegador não deixa o painel ler a pasta do site. Use o Chrome ou o Edge para publicar e fazer backups.</p>';
      else if (!P.pasta()) $('gh-resultado').innerHTML = '<p class="pub-nota">Conecte a pasta do site (botão no alto) para comparar com o GitHub.</p>';
    },
    pastaMudou() { if ($('gh-config')) { desenharBackups(); botoes(); } }
  };
  // o painel pode ter aberto direto nesta aba (painel.html#publicar) antes deste arquivo carregar
  if (!$('aba-publicar').hidden) T.painelPublicar.abrir();
})();
