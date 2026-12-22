/* Cartões e janelas de detalhe, iguais em todas as páginas.
   Clicar num cartão abre os detalhes ali mesmo, sem trocar de página.
   Qualquer elemento com data-abrir="tipo:id" abre a janela (tipos: ingresso, estadio, ponto, viagem). */
(function () {
  'use strict';
  const D = T.dados;
  const esc = T.esc;
  const porData = (a, b) => String(b.data || '').localeCompare(String(a.data || '')) || String(b.hora || '').localeCompare(String(a.hora || ''));
  T.porData = porData;
  const imagem = (src, alt, extra) => src ? `<img src="${esc(T.arq(src))}" alt="${esc(alt || '')}" loading="lazy" ${extra || ''} onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'img-falhou',textContent:'Imagem não encontrada: ${esc(src).replace(/'/g, '')}'}))">` : '';
  T.imagem = imagem;
  const abrirAttr = (tipo, id) => `data-abrir="${tipo}:${esc(encodeURIComponent(id))}"`;
  const dataCurta = d => T.quandoMao(d);
  const paisDe = x => (x.pais || 'BR') === 'BR' ? '' : T.nomePais(x.pais);
  const ondeEstadio = e => [e.cidade || '', (e.pais || 'BR') === 'BR' ? (e.uf || '') : T.nomePais(e.pais)].filter(Boolean).join(', ');

  // ---------- capas ----------
  // ponto: foto sua, senão a silhueta desenhada, senão o mapinha (o ingresso fica só na aba Ingressos)
  T.capaPonto = p => {
    if (p.foto) return imagem(p.foto, p.nome);
    if (p.silhueta) return imagem(p.silhueta, 'Desenho: ' + p.nome);
    return T.miniLocal(p, { w: 300, h: 200 });
  };
  T.SITUACAO = { fui: 'Já fui', quero: 'Quero ir', falta: 'Ainda não fui' };
  T.situacao = p => p.status === 'quero' || p.status === 'falta' ? p.status : 'fui';
  T.capaEstadioArte = e => e.foto ? imagem(e.foto, e.nome) : e.desenho ? imagem(e.desenho, 'Planta do ' + e.nome) : T.capaEstadio(e);

  // ---------- cartões ----------
  T.cartaoIngresso = function (i) {
    const extra = T.extraEvento(i);
    return `<button type="button" class="cartao" ${abrirAttr('ingresso', i.id)}>
      <span class="cartao-midia midia-ingresso">${T.futuro(i) ? '<span class="etiqueta sobre-midia proxima">Próxima viagem</span>' : ''}${i.imagem ? `<img src="${esc(T.arq(i.imagem))}" alt="Ingresso: ${esc(i.titulo)}" loading="lazy" onload="if(this.naturalHeight>this.naturalWidth*1.2)this.classList.add('em-pe')">` : `<span class="cartao-titulo">${esc(i.titulo)}</span>`}</span>
      <span class="cartao-corpo">
        <span class="cartao-data">${esc(dataCurta(i.data))}${i.hora ? ', ' + esc(i.hora) : ''}</span>
        <span class="cartao-titulo">${esc(i.titulo)} ${T.selo(i)}</span>
        <span class="cartao-sub">${esc(T.localEvento(i))}</span>
        ${T.valor(i) || extra ? `<span class="cartao-rodape">${T.valorHTML(i)}${extra && i.tipo === 'jogo' ? `<span>${esc(extra)}</span>` : ''}</span>` : ''}
      </span></button>`;
  };
  T.cartaoEstadio = function (e) {
    const evs = D.ingressos.filter(i => i.estadio === e.id);
    const jogos = evs.filter(i => i.tipo === 'jogo').length, shows = evs.filter(i => i.tipo === 'show' || i.tipo === 'festival').length, outros = evs.length - jogos - shows;
    const partes = [jogos ? `${jogos} ${jogos === 1 ? 'jogo' : 'jogos'}` : '', shows ? `${shows} ${shows === 1 ? 'show' : 'shows'}` : '', outros ? `${outros} ${outros === 1 ? 'tour ou visita' : 'tours e visitas'}` : ''].filter(Boolean);
    const ano = (T.partesData(T.ultimaVisita(e.id)) || {}).ano;
    return `<button type="button" class="cartao" ${abrirAttr('estadio', e.id)}>
      <span class="cartao-midia midia-estadio">${T.capaEstadioArte(e)}</span>
      <span class="cartao-corpo">
        <span class="cartao-titulo">${esc(e.nome)} ${T.selo(e)}</span>
        <span class="cartao-sub">${esc(ondeEstadio(e))}</span>
        ${partes.length || ano ? `<span class="cartao-rodape">${partes.length ? `<span>${partes.join(' e ')}</span>` : ''}${ano ? `<span>${ano}</span>` : ''}</span>` : ''}
      </span></button>`;
  };
  T.cartaoPonto = function (p) {
    const s = T.situacao(p);
    const ano = (T.partesData(p.data) || {}).ano;
    const ing = p.ingresso && D.ingressos.find(i => i.id === p.ingresso);
    const vou = s !== 'fui' && T.futuro(ing) ? T.quandoMao(ing.data).replace(/^\d+ de /, '') : '';
    const etiqueta = s === 'fui' ? `<span class="etiqueta sobre-midia fui">Já fui${ano ? ' em ' + ano : ''}</span>` : vou ? `<span class="etiqueta sobre-midia proxima">Vou em ${esc(vou)}</span>` : s === 'quero' ? '<span class="etiqueta sobre-midia quero">Quero ir</span>' : '';
    return `<button type="button" class="cartao${s === 'fui' ? '' : ' coberto'}" ${abrirAttr('ponto', p.id)}>
      <span class="cartao-midia midia-ponto">${T.capaPonto(p)}${etiqueta}</span>
      <span class="cartao-corpo">
        <span class="cartao-titulo">${esc(p.nome)} ${T.selo(p)}</span>
        <span class="cartao-sub">${esc(T.lugarTexto(p))}</span>
        <span class="cartao-sub">${esc(T.CATEGORIAS[p.categoria] || 'Outro')}</span>
      </span></button>`;
  };

  // ---------- janelas ----------
  function gruposProgramacao(prog) {
    const grupos = [];
    (prog || []).forEach(l => {
      if (!l || !l.atracao) return;
      const nome = l.palco || 'Programação';
      let g = grupos.find(x => x.nome === nome);
      if (!g) grupos.push(g = { nome, itens: [] });
      g.itens.push(l);
    });
    return grupos;
  }
  T.htmlProgramacao = function (i) {
    const grupos = gruposProgramacao(i.programacao);
    if (!grupos.length) return '';
    return `<h3>${i.tipo === 'jogo' ? 'Como foi o jogo' : 'Line-up do dia'}</h3><div class="programacao">${grupos.map(g => `
      <div class="palco">${grupos.length > 1 || g.nome !== 'Jogo' ? `<h4>${esc(g.nome)}</h4>` : ''}
        <ol>${g.itens.map((l, k) => `<li class="${k === g.itens.length - 1 ? 'destaque' : ''}"><span>${esc(l.hora || '')}</span><b>${esc(l.atracao)}</b></li>`).join('')}</ol>
      </div>`).join('')}</div>`;
  };

  const DETALHE = {
    ingresso(i) {
      const est = i.estadio && D.estadios.find(e => e.id === i.estadio);
      const v = T.valor(i);
      const valorDD = v ? `${esc(v.local)}${v.reais ? `, ${esc(v.reais)}` : ''}${v.estimado ? ' (estimado)' : ''}
        ${v.cambio || v.obs ? `<small>${esc([v.cambio ? 'Câmbio: ' + v.cambio : '', v.obs].filter(Boolean).join('. '))}</small>` : ''}` : '';
      const pontosLigados = D.pontos.filter(p => p.ingresso === i.id);
      return `
        <p class="quando">${esc(dataCurta(i.data))}${i.hora ? ', ' + esc(i.hora) : ''}${T.futuro(i) ? ' <span class="etiqueta proxima">Próxima viagem</span>' : ''}</p>
        <h2>${esc(i.titulo)} ${T.selo(i)}</h2>
        <p class="sub">${esc(T.localEvento(i))}</p>
        ${i.imagem ? `<div class="det-destaque">${imagem(i.imagem, 'Ingresso: ' + i.titulo, `onload="if(this.naturalHeight>this.naturalWidth*1.2)this.classList.add('em-pe')"`)}</div>` : ''}
        <div class="det-colunas">
          <div>
            ${i.placar ? `<div class="placar-grande">${esc(i.placar)}</div>` : ''}
            <dl class="fatos">
              <dt>Tipo</dt><dd>${esc(T.TIPOS_INGRESSO[i.tipo] || 'Evento')}</dd>
              ${i.competicao ? `<dt>${i.tipo === 'jogo' ? 'Competição' : 'Detalhe'}</dt><dd>${esc(i.competicao)}</dd>` : ''}
              <dt>Local</dt><dd>${est ? `<button type="button" class="link-detalhe" ${abrirAttr('estadio', est.id)}>${esc(est.nome)}</button>` : esc(i.local || '–')}</dd>
              <dt>Cidade</dt><dd>${esc(T.lugarTexto(i) || '–')}</dd>
              ${i.setor ? `<dt>Entrada</dt><dd>${esc(i.setor)}</dd>` : ''}
              ${valorDD ? `<dt>Valor</dt><dd>${valorDD}</dd>` : ''}
              ${pontosLigados.length ? `<dt>Ponto turístico</dt><dd>${pontosLigados.map(p => `<button type="button" class="link-detalhe" ${abrirAttr('ponto', p.id)}>${esc(p.nome)}</button>`).join(', ')}</dd>` : ''}
            </dl>
            ${i.nota ? `<p class="nota">${esc(i.nota)}</p>` : ''}
          </div>
          <div>${T.htmlProgramacao(i)}</div>
        </div>`;
    },
    estadio(e) {
      const evs = D.ingressos.filter(i => i.estadio === e.id).sort(porData);
      const fatos = [
        ['Nome oficial', e.nomeOficial && e.nomeOficial !== e.nome ? e.nomeOficial : ''],
        ['Onde', T.lugarTexto(e)],
        ['Time da casa', e.times || ''],
        ['Capacidade', e.capacidade ? T.num(e.capacidade) + ' lugares' : ''],
        ['Inauguração', e.inauguracao || '']
      ].filter(f => f[1]);
      return `
        <h2>${esc(e.nome)} ${T.selo(e)}</h2>
        <p class="sub">${esc(ondeEstadio(e))}</p>
        <div class="det-destaque${e.foto ? '' : ' desenho'}">${T.capaEstadioArte(e)}</div>
        ${!e.foto && e.desenho ? '<p class="credito">Planta vista de cima, desenhada com o contorno real do estádio no OpenStreetMap.</p>' : ''}
        <div class="det-colunas">
          <div>
            <dl class="fatos">${fatos.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl>
            ${e.texto ? `<p class="nota">${esc(e.texto)}</p>` : ''}
          </div>
          <div>
            <h3>${evs.length ? 'O que vivi aqui' : 'Nenhum ingresso daqui ainda'}</h3>
            ${evs.length ? `<ul class="lista-eventos">${evs.map(j => `<li><span>${esc(T.data(j.data))}</span><span><button type="button" class="link-detalhe" ${abrirAttr('ingresso', j.id)}>${esc(j.titulo)}</button><small>${esc(j.competicao || '')}</small></span><span class="placar">${esc(j.placar || '')}</span></li>`).join('')}</ul>` : '<p class="sub">Cadastre um ingresso apontando para este estádio e ele aparece aqui.</p>'}
          </div>
        </div>`;
    },
    ponto(p) {
      const s = T.situacao(p);
      const arte = p.foto || p.silhueta;
      return `
        ${p.data && s === 'fui' ? `<p class="quando">${esc(dataCurta(p.data))}</p>` : ''}
        <h2>${esc(p.nome)} ${T.selo(p)}</h2>
        <p class="sub">${esc(T.lugarTexto(p))}</p>
        ${arte ? `<div class="det-destaque ponto-arte">${imagem(arte, p.nome)}</div>` : ''}
        <div class="det-colunas">
          <div>
            <dl class="fatos">
              <dt>Categoria</dt><dd>${esc(T.CATEGORIAS[p.categoria] || 'Outro')}</dd>
              <dt>Situação</dt><dd>${T.SITUACAO[s]}</dd>
            </dl>
            ${p.texto ? `<p class="nota">${esc(p.texto)}</p>` : ''}
          </div>
          <div class="${s === 'fui' ? '' : 'quero'}">${T.miniLocal(p, { w: 420, h: 260 })}</div>
        </div>`;
    },
    viagem(v) {
      const fotos = (v.fotos || []).filter(x => x && (x.arquivo || typeof x === 'string'));
      return `
        <p class="quando">${esc(T.periodo(v.inicio, v.fim))}</p>
        <h2>${esc(v.titulo)} ${T.selo(v)}</h2>
        ${v.lugares ? `<p class="sub">${esc(v.lugares)}</p>` : ''}
        ${v.capa ? `<div class="det-destaque">${imagem(v.capa, v.titulo)}</div>` : ''}
        ${v.resumo ? `<p>${esc(v.resumo)}</p>` : ''}
        ${v.texto ? String(v.texto).split(/\n{2,}/).map(par => `<p>${esc(par)}</p>`).join('') : ''}
        ${(v.dias || []).length ? `<h3>Roteiro</h3><ol class="dias">${v.dias.map(d => `<li><h4>${esc(d.titulo || '')}</h4>${d.texto ? `<p>${esc(d.texto)}</p>` : ''}</li>`).join('')}</ol>` : ''}
        ${fotos.length ? `<h3>Fotos</h3><div class="galeria">${fotos.map(x => { const a = typeof x === 'string' ? x : x.arquivo; const l = typeof x === 'string' ? '' : x.legenda || ''; return `<figure>${imagem(a, l)}${l ? `<figcaption>${esc(l)}</figcaption>` : ''}</figure>`; }).join('')}</div>` : ''}`;
    }
  };
  const LISTAS = { ingresso: () => D.ingressos, estadio: () => D.estadios, ponto: () => D.pontos, viagem: () => D.viagens };
  // outras páginas podem acrescentar tipos (a página inicial acrescenta país e estado)
  T.registrarDetalhe = (tipo, lista, render) => { LISTAS[tipo] = lista; DETALHE[tipo] = render; };

  let dlg = null, atual = null;
  const pilha = [];
  const usaEndereco = () => !document.body.classList.contains('pagina-mapa');
  function janela() {
    if (dlg) return dlg;
    dlg = T.el('dialog', { id: 'janela', class: 'janela', 'aria-label': 'Detalhes' });
    document.body.appendChild(dlg);
    dlg.addEventListener('click', e => {
      if (e.target === dlg) { dlg.close(); return; }
      if (e.target.closest('.janela-fechar')) dlg.close();
      else if (e.target.closest('.janela-voltar')) { const ant = pilha.pop(); atual = null; if (ant) mostrar(ant.tipo, ant.id, true); }
    });
    dlg.addEventListener('close', () => {
      document.body.classList.remove('sem-rolagem');
      pilha.length = 0; atual = null;
      if (usaEndereco() && location.hash) history.replaceState(null, '', location.pathname + location.search);
    });
    return dlg;
  }
  function mostrar(tipo, id, voltando) {
    const item = (LISTAS[tipo] ? LISTAS[tipo]() : []).find(x => String(x.id) === String(id));
    if (!item || !DETALHE[tipo]) return false;
    const d = janela();
    if (d.open && atual && !voltando) pilha.push(atual);
    atual = { tipo, id };
    d.innerHTML = `<div class="janela-barra">${pilha.length ? '<button type="button" class="janela-voltar">Voltar</button>' : '<span></span>'}<button type="button" class="janela-fechar">Fechar</button></div>
      <div class="janela-corpo" tabindex="-1">${DETALHE[tipo](item)}</div>`;
    if (!d.open) { document.body.classList.add('sem-rolagem'); d.showModal(); }
    d.scrollTop = 0;
    d.querySelector('.janela-corpo').focus({ preventScroll: true });
    if (usaEndereco()) history.replaceState(null, '', '#' + tipo + '/' + encodeURIComponent(id));
    return true;
  }
  T.abrir = (tipo, id) => mostrar(tipo, id, false);
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-abrir]');
    if (!el) return;
    e.preventDefault();
    const [tipo, id] = el.dataset.abrir.split(':');
    T.abrir(tipo, decodeURIComponent(id));
  });
  // abre pelo endereço: #ingresso/id (ou só #id, usando o tipo da página)
  T.abrirPeloEndereco = function (tipoPadrao) {
    const ir = () => {
      const h = decodeURIComponent(location.hash.slice(1));
      if (!h) return;
      const m = h.match(/^([a-z]+)\/(.+)$/);
      if (m && DETALHE[m[1]]) T.abrir(m[1], m[2]); else if (tipoPadrao) T.abrir(tipoPadrao, h);
    };
    ir();
    addEventListener('hashchange', ir);
  };
})();
