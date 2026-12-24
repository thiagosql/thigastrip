/* Thigas Trip: mapa interativo (mundo e municípios do Brasil) */
(function () {
  'use strict';
  const D = T.dados;

  function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }

  // projeção de Miller, a mesma do mapa de raspar da página inicial (não achata a Europa nem o Canadá)
  function millerBruta(l, p) { return [l, 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * p))]; }
  millerBruta.invert = (x, y) => [x, 2.5 * Math.atan(Math.exp(0.8 * y)) - 0.625 * Math.PI];
  // o mundo vai de 58° S a 84° N: sem a Antártida e sem o mar vazio em volta
  const LIMITE_MUNDO = { type: 'MultiPoint', coordinates: [[-169.99, 84], [-170.01, -58]] };

  function defsComuns(svg) {
    const defs = svg.append('defs');
    const p = defs.append('pattern').attr('id', 'hachura-quero').attr('patternUnits', 'userSpaceOnUse')
      .attr('width', 7).attr('height', 7).attr('patternTransform', 'rotate(45)');
    p.append('rect').attr('width', 7).attr('height', 7).attr('fill', '#fbe7bf');
    p.append('line').attr('x1', 0).attr('y1', 0).attr('x2', 0).attr('y2', 7).attr('stroke', '#e5a232').attr('stroke-width', 3.2);
    return p;
  }

  // Maior polígono de um país (para não enquadrar territórios ultramarinos)
  function parteprincipal(f) {
    if (!f || f.geometry.type !== 'MultiPolygon') return f;
    let melhor = null, area = -1;
    f.geometry.coordinates.forEach(c => {
      const g = { type: 'Feature', geometry: { type: 'Polygon', coordinates: c } };
      const a = d3.geoArea(g);
      if (a > area) { area = a; melhor = g; }
    });
    return melhor;
  }

  class Atlas {
    constructor(el, opts) {
      this.el = el;
      this.o = Object.assign({
        editar: false,
        camadas: { cidades: true, estadios: true, pontos: true, quero: true, rotas: true },
        aoMudar: null, aoClicarMun: null, aoClicarPais: null, aoClicarItem: null, textoEdicao: null
      }, opts || {});
      this.G = window.THIGAS_GEO;
      this.vista = null; this.uf = null; this.pais = null; this.fixo = null;
      this.kM = 1; this.kB = 1;
      this.dica = document.querySelector('.dica-mapa');
      if (!this.dica) { this.dica = T.el('div', { class: 'dica-mapa', 'aria-hidden': 'true' }); document.body.appendChild(this.dica); }
      this.svgM = d3.select(el).append('svg').attr('class', 'svg-mundo').attr('role', 'img').attr('aria-label', 'Mapa do mundo com os países visitados');
      this.svgB = d3.select(el).append('svg').attr('class', 'svg-brasil oculto').attr('role', 'img').attr('aria-label', 'Mapa do Brasil com os municípios visitados');
      this.prepararGeo();
      this.medir();
      this.montarMundo();
      this.montarBrasil();
      this.atualizar();
      this.vista = 'mundo';
      new ResizeObserver(debounce(() => this.redimensionar(), 120)).observe(el);
    }

    // ---------- geometria ----------
    prepararGeo() {
      const G = this.G;
      this.paises = topojson.feature(G.mundo, G.mundo.objects.countries).features.filter(f => f.id !== 'AQ');
      this.paisPorId = new Map(this.paises.map(f => [f.id, f]));
      const br = G.brasil;
      this.ufs = topojson.feature(br, br.objects.estados).features;
      this.ufPorId = new Map(this.ufs.map(f => [+f.id, f]));
      this.muns = topojson.feature(br, br.objects.municipios).features;
      this.munPorId = new Map(this.muns.map(f => [+f.id, f]));
      this.malhaMun = topojson.mesh(br, br.objects.municipios, (a, b) => a !== b && T.ufDoIbge(a.id) === T.ufDoIbge(b.id));
      this.malhaUF = topojson.mesh(br, br.objects.estados, (a, b) => a !== b);
      this.contornoBR = topojson.mesh(br, br.objects.estados, (a, b) => a === b);
      this.terraBR = topojson.merge(br, br.objects.estados.geometries);
      // área (para o "% do território") e totais por estado
      this.area = new Map();
      this.areaUF = new Map();
      this.areaTotal = 0;
      this.muns.forEach(f => {
        const a = d3.geoArea(f);
        this.area.set(+f.id, a);
        this.areaTotal += a;
        const u = T.ufDoIbge(f.id);
        this.areaUF.set(u, (this.areaUF.get(u) || 0) + a);
      });
      this.totalUF = new Map();
      G.municipios.forEach(m => this.totalUF.set(m[2], (this.totalUF.get(m[2]) || 0) + 1));
      this.totalMun = G.municipios.length;
      // países vizinhos para dar contexto no mapa do Brasil
      this.vizinhos = this.paises.filter(f => {
        if (f.id === 'BR') return false;
        const [[x0, y0], [x1, y1]] = d3.geoBounds(f);
        return x1 > -100 && x0 < -15 && y0 < 15 && y1 > -60;
      });
    }

    medir() {
      this.W = Math.max(320, this.el.clientWidth || 800);
      this.H = Math.max(300, this.el.clientHeight || 500);
    }

    // ---------- mundo ----------
    montarMundo() {
      const svg = this.svgM, W = this.W, H = this.H;
      svg.selectAll('*').remove();
      svg.attr('viewBox', `0 0 ${W} ${H}`);
      this.hachuraM = defsComuns(svg);
      this.projM = d3.geoProjection(millerBruta).rotate([-10, 0]).precision(0.3).fitExtent([[6, 6], [W - 6, H - 6]], LIMITE_MUNDO);
      this.pathM = d3.geoPath(this.projM);
      const g = this.gM = svg.append('g');
      g.append('rect').attr('class', 'mar-fundo').attr('x', -W * 3).attr('y', -H * 3).attr('width', W * 7).attr('height', H * 7);
      g.append('path').attr('class', 'grade').attr('d', this.pathM(d3.geoGraticule().extent([[-180, -58], [180, 84.1]]).step([20, 20])()));
      this.selPaises = g.append('g').selectAll('path').data(this.paises).join('path')
        .attr('class', 'pais').attr('d', this.pathM)
        .on('pointermove', (ev, f) => this.mostrarDica(ev, this.textoPais(f)))
        .on('pointerleave', () => this.esconderDica())
        .on('click', (ev, f) => this.clicarPais(f));
      this.gRotasM = g.append('g').attr('class', 'rotas').style('pointer-events', 'none');
      this.gRotM = g.append('g');
      this.gMarcM = g.append('g');
      if (this.o.editar) this.gMarcM.style('pointer-events', 'none').style('opacity', .55);
      this.zoomM = d3.zoom().scaleExtent([1, 60]).clickDistance(5)
        .translateExtent([[-W * 0.2, -H * 0.2], [W * 1.2, H * 1.2]])
        .on('zoom', ev => this.aoZoomM(ev.transform));
      svg.call(this.zoomM).on('dblclick.zoom', null);
    }

    aoZoomM(t) {
      this.kM = t.k;
      this.gM.attr('transform', t);
      const s = 1 / t.k;
      this.gRotasM.selectAll('.casa').attr('transform', d => `translate(${d.x},${d.y}) scale(${Math.max(s, 0.25)})`);
      this.gMarcM.selectAll('.marcador').attr('transform', d => `translate(${d.x},${d.y}) scale(${Math.max(s, 0.18)})`)
        .attr('display', d => (t.k >= ({ ponto: 3, estadio: 2.5 }[d.tipo] || 0) ? null : 'none'));
      this.hachuraM.attr('patternTransform', `rotate(45) scale(${s})`);
      this.gRotM.selectAll('text')
        .attr('font-size', d => (d.tam || 12) * s)
        .style('stroke-width', 3 * s)
        .attr('display', d => (t.k >= (d.minK || 1) ? null : 'none'));
    }

    textoPais(f) {
      const v = this.visitas;
      const nome = `<b>${T.esc(f.properties.n)}</b>`;
      if (f.id === 'BR') {
        const n = v.mun.size;
        return `${nome}<span class="st${n ? '' : ' nao'}">${n ? `${n} ${n === 1 ? 'município' : 'municípios'} · clique para ver` : 'Clique para ver os municípios'}</span>`;
      }
      const p = v.paises.get(f.id);
      if (this.o.editar) return `${nome}<span class="st${p ? '' : ' nao'}">${p ? 'Visitado · clique para desmarcar' : 'Clique para marcar como visitado'}</span>`;
      if (p) {
        const anos = [...p.anos].sort().join(', ');
        const cid = p.cidades.length ? ` · ${p.cidades.length} ${p.cidades.length === 1 ? 'cidade' : 'cidades'}` : '';
        return `${nome}<span class="st">Visitado${anos ? ' em ' + anos : ''}${cid}</span>`;
      }
      if (v.quero.has(f.id)) return `${nome}<span class="st quero">Quero conhecer</span>`;
      return `${nome}<span class="st nao">Ainda não fui</span>`;
    }

    clicarPais(f) {
      if (f.id === 'BR') { this.irBrasil(); return; }
      if (this.o.editar && this.o.aoClicarPais) { this.o.aoClicarPais(f.id, f); return; }
      this.focarPais(f.id);
    }

    enquadrarM(f, maxK) {
      const alvo = parteprincipal(f);
      const [[x0, y0], [x1, y1]] = this.pathM.bounds(alvo);
      const k = Math.min(maxK || 14, 0.8 / Math.max((x1 - x0) / this.W, (y1 - y0) / this.H));
      return d3.zoomIdentity.translate(this.W / 2, this.H / 2).scale(k).translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
    }

    focarPais(a2, instantaneo) {
      const f = this.paisPorId.get(a2);
      if (!f) return;
      if (this.vista !== 'mundo') this.irMundo(null, true);
      this.pais = a2;
      this.selPaises.classed('foco', d => d.id === a2);
      const t = this.enquadrarM(f, 12);
      if (instantaneo) this.svgM.call(this.zoomM.transform, t);
      else this.svgM.transition().duration(800).call(this.zoomM.transform, t);
      this.avisar();
    }

    // ---------- Brasil ----------
    montarBrasil() {
      const svg = this.svgB, W = this.W, H = this.H;
      svg.selectAll('*').remove();
      svg.attr('viewBox', `0 0 ${W} ${H}`).style('background', 'var(--mar)');
      this.hachuraB = defsComuns(svg);
      const pad = Math.min(W, H) * 0.05;
      this.projB = d3.geoMercator().fitExtent([[pad, pad], [W - pad, H - pad]], this.terraBR);
      const path = this.pathB = d3.geoPath(this.projB);
      const g = this.gB = svg.append('g');
      g.append('rect').attr('class', 'mar-fundo').attr('x', -W * 3).attr('y', -H * 3).attr('width', W * 7).attr('height', H * 7);
      g.append('g').selectAll('path').data(this.vizinhos).join('path').attr('class', 'pais contexto').attr('d', path);
      g.append('path').attr('class', 'terra-br').attr('d', path(this.terraBR));
      this.selUF = g.append('g').selectAll('path').data(this.ufs).join('path').attr('class', 'uf').attr('d', path);
      this.gVis = g.append('g').style('pointer-events', 'none');
      g.append('path').attr('class', 'malha-mun').attr('d', path(this.malhaMun));
      g.append('path').attr('class', 'malha-uf').attr('d', path(this.malhaUF));
      g.append('path').attr('class', 'contorno-br').attr('d', path(this.contornoBR));
      this.realce = g.append('path').attr('class', 'realce');
      this.gRotasB = g.append('g').attr('class', 'rotas').style('pointer-events', 'none');
      this.gCidB = g.append('g').attr('class', 'cidades-br').style('pointer-events', 'none');
      this.gRotUF = g.append('g');
      this.gRotMun = g.append('g');
      this.gMarcB = g.append('g');
      if (this.o.editar) this.gMarcB.style('pointer-events', 'none').style('opacity', .55);

      this.gRotUF.selectAll('text').data(this.ufs).join('text').attr('class', 'rotulo-uf')
        .attr('x', f => this.centroUF(f)[0]).attr('y', f => this.centroUF(f)[1]).attr('dy', '0.35em')
        .text(f => T.UF[+f.id][0]);

      // índice espacial simples para achar o município sob o cursor
      const N = 32, cw = W / N, ch = H / N;
      this.grade = { N, cw, ch, cel: Array.from({ length: N * N }, () => []) };
      this.muns.forEach(f => {
        const b = path.bounds(f);
        f._b = b;
        const i0 = Math.max(0, Math.floor(b[0][0] / cw)), i1 = Math.min(N - 1, Math.floor(b[1][0] / cw));
        const j0 = Math.max(0, Math.floor(b[0][1] / ch)), j1 = Math.min(N - 1, Math.floor(b[1][1] / ch));
        for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) this.grade.cel[j * N + i].push(f);
      });

      this.zoomB = d3.zoom().scaleExtent([1, 320]).clickDistance(5)
        .translateExtent([[-W * 0.3, -H * 0.3], [W * 1.3, H * 1.3]])
        .on('zoom', ev => this.aoZoomB(ev.transform));
      svg.call(this.zoomB).on('dblclick.zoom', null);
      svg.on('pointermove', ev => this.passarBrasil(ev))
        .on('pointerleave', () => { this.realceMun(null); this.esconderDica(); })
        .on('click', ev => this.clicarBrasil(ev));
    }

    centroUF(f) {
      const ajustes = { 33: [0, 0.2], 28: [0.25, 0], 27: [0.3, 0], 53: [0, 0], 24: [0.2, 0], 25: [0.3, 0], 26: [0.2, 0.05], 32: [0.2, 0] };
      const c = this.pathB.centroid(f);
      const a = ajustes[+f.id];
      if (a) { const b = this.pathB.bounds(f); c[0] += a[0] * (b[1][0] - b[0][0]); c[1] += a[1] * (b[1][1] - b[0][1]); }
      return c;
    }

    munSob(ev) {
      const svg = this.svgB.node();
      const p = d3.pointer(ev, svg);
      const t = d3.zoomTransform(svg);
      const [x, y] = t.invert(p);
      const { N, cw, ch, cel } = this.grade;
      const i = Math.floor(x / cw), j = Math.floor(y / ch);
      if (i < 0 || j < 0 || i >= N || j >= N) return null;
      const ll = this.projB.invert([x, y]);
      for (const f of cel[j * N + i]) {
        const b = f._b;
        if (x < b[0][0] || x > b[1][0] || y < b[0][1] || y > b[1][1]) continue;
        if (d3.geoContains(f, ll)) return f;
      }
      return null;
    }

    passarBrasil(ev) {
      if (ev.target.closest && ev.target.closest('.marcador')) { this.realceMun(null); return; }
      if (ev.buttons) { this.esconderDica(); return; }
      const f = this.munSob(ev);
      this.realceMun(f);
      if (!f) { this.esconderDica(); return; }
      this.mostrarDica(ev, this.textoMun(f));
    }

    textoMun(f) {
      const id = +f.id, uf = T.UF[T.ufDoIbge(id)][0];
      const v = this.visitas.mun.get(id);
      let st;
      if (this.o.editar && this.o.textoEdicao) st = this.o.textoEdicao(id, v);
      else st = v ? `<span class="st">${T.TIPOS_LUGAR[v.tipo].nome}${v.ano ? ' · ' + T.esc(v.ano) : ''}</span>` : '<span class="st nao">Ainda não fui</span>';
      return `<b>${T.esc(f.properties.n)}</b>${uf}${st ? ' · ' + st : ''}`;
    }

    realceMun(f) {
      const alvo = f || this.fixo;
      this.realce.attr('d', alvo ? this.pathB(alvo) : null);
      if (this.o.editar && f) {
        const v = this.visitas.mun.get(+f.id);
        this.realce.classed('editar-add', !v).classed('editar-rem', !!v);
      } else this.realce.classed('editar-add', false).classed('editar-rem', false);
    }

    clicarBrasil(ev) {
      if (ev.target.closest && ev.target.closest('.marcador')) return;
      const f = this.munSob(ev);
      if (!f) { if (this.uf && !this.o.editar) this.focarUF(null); return; }
      if (this.o.editar && this.o.aoClicarMun) { this.o.aoClicarMun(+f.id, f); this.mostrarDica(ev, this.textoMun(f)); this.realceMun(f); return; }
      const uf = T.ufDoIbge(f.id);
      if (this.uf !== uf) this.focarUF(uf);
      else { this.fixo = f; this.munFoco = +f.id; this.realceMun(f); this.avisar(); }
    }

    aoZoomB(t) {
      this.kB = t.k;
      this.gB.attr('transform', t);
      const s = 1 / t.k;
      this.gRotasB.selectAll('.casa').attr('transform', d => `translate(${d.x},${d.y}) scale(${s})`);
      this.gMarcB.selectAll('.marcador').attr('transform', d => `translate(${d.x},${d.y}) scale(${s})`)
        .attr('display', d => (d.tipo !== 'ponto' || t.k >= 1.9 ? null : 'none'));
      this.hachuraB.attr('patternTransform', `rotate(45) scale(${s})`);
      this.gCidB.selectAll('circle').attr('r', 4.2 * s).style('stroke-width', 1.6 * s).attr('display', t.k < 4 ? null : 'none');
      this.gRotUF.selectAll('text').attr('font-size', 13 * s).style('stroke-width', 3 * s)
        .attr('display', t.k > 7 ? 'none' : null);
      this.gRotMun.selectAll('text').attr('font-size', 12 * s).style('stroke-width', 3 * s)
        .attr('display', d => (t.k >= d.minK ? null : 'none'));
    }

    enquadrarB(f, fator, maxK) {
      const [[x0, y0], [x1, y1]] = this.pathB.bounds(f);
      const k = Math.min(maxK || 60, (fator || 0.86) / Math.max((x1 - x0) / this.W, (y1 - y0) / this.H));
      return d3.zoomIdentity.translate(this.W / 2, this.H / 2).scale(k).translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
    }

    focarUF(uf, instantaneo) {
      this.uf = uf || null;
      this.munFoco = null;
      this.fixo = null; this.realceMun(null);
      this.selUF.classed('foco', f => +f.id === this.uf).classed('fora', f => this.uf && +f.id !== this.uf);
      const t = this.uf ? this.enquadrarB(this.ufPorId.get(this.uf)) : d3.zoomIdentity;
      if (instantaneo) this.svgB.call(this.zoomB.transform, t);
      else this.svgB.transition().duration(800).call(this.zoomB.transform, t);
      this.avisar();
    }

    focarMun(ibge) {
      const f = this.munPorId.get(+ibge);
      const uf = T.ufDoIbge(ibge);
      const ir = () => {
        this.uf = uf;
        this.munFoco = +ibge;
        this.selUF.classed('foco', x => +x.id === uf).classed('fora', x => +x.id !== uf);
        if (f) {
          this.fixo = f; this.realceMun(f);
          const tUF = this.enquadrarB(this.ufPorId.get(uf));
          const tM = this.enquadrarB(f, 0.2, 60);
          this.svgB.transition().duration(800).call(this.zoomB.transform, tM.k > tUF.k ? tM : tUF);
        } else this.focarUF(uf);
        this.avisar();
      };
      if (this.vista !== 'brasil') { this.irBrasil(null, true); setTimeout(ir, 60); } else ir();
    }

    // ---------- troca de vista ----------
    irBrasil(uf, rapido) {
      if (this.vista === 'brasil') { this.focarUF(uf || null); return; }
      this.pais = null;
      const mostrar = () => {
        this.vista = 'brasil';
        this.esconderDica();
        this.svgB.call(this.zoomB.transform, d3.zoomIdentity);
        this.svgB.classed('oculto', false);
        this.svgM.classed('oculto', true);
        if (uf) setTimeout(() => this.focarUF(uf), 120); else this.focarUF(null, true);
      };
      if (rapido || !this.vista) { mostrar(); return; }
      this.vista = 'indo';
      this.svgM.transition().duration(650).call(this.zoomM.transform, this.enquadrarM(this.paisPorId.get('BR'), 8)).on('end', mostrar);
    }

    irMundo(a2, rapido) {
      const vinhaDoBrasil = this.vista === 'brasil';
      this.vista = 'mundo'; this.uf = null; this.fixo = null; this.munFoco = null;
      this.esconderDica();
      this.svgM.classed('oculto', false);
      this.svgB.classed('oculto', true);
      this.selPaises.classed('foco', false);
      if (a2) { this.focarPais(a2, rapido); return; }
      this.pais = null;
      if (vinhaDoBrasil && !rapido) {
        this.svgM.call(this.zoomM.transform, this.enquadrarM(this.paisPorId.get('BR'), 8));
        this.svgM.transition().duration(750).call(this.zoomM.transform, d3.zoomIdentity);
      } else this.svgM.transition().duration(rapido ? 0 : 750).call(this.zoomM.transform, d3.zoomIdentity);
      this.avisar();
    }

    zoomPor(fator) {
      const svg = this.vista === 'brasil' ? this.svgB : this.svgM;
      const z = this.vista === 'brasil' ? this.zoomB : this.zoomM;
      svg.transition().duration(300).call(z.scaleBy, fator);
    }
    reiniciar() {
      if (this.vista === 'brasil') { if (this.uf) this.focarUF(this.uf); else this.focarUF(null); }
      else { this.pais = null; this.selPaises.classed('foco', false); this.svgM.transition().duration(600).call(this.zoomM.transform, d3.zoomIdentity); this.avisar(); }
    }

    avisar() { if (this.o.aoMudar) this.o.aoMudar({ vista: this.vista === 'indo' ? 'brasil' : this.vista, uf: this.uf, pais: this.pais, mun: this.munFoco || null }); }

    // ---------- dados visitados ----------
    atualizar() {
      const v = this.visitas = T.visitas();
      // mundo
      this.selPaises.attr('class', f => 'pais' + (v.paises.has(f.id) ? ' visitado' : v.quero.has(f.id) && this.o.camadas.quero ? ' quero' : '') + (f.id === this.pais ? ' foco' : ''));
      const rotP = this.paises.filter(f => v.paises.has(f.id) && f.id !== 'BR').map(f => {
        const c = this.pathM.centroid(parteprincipal(f));
        return { x: c[0], y: c[1], nome: f.properties.n, tam: 11, minK: 1.8 };
      });
      this.gRotM.selectAll('text.rotulo-pais').data(rotP).join('text').attr('class', 'rotulo-pais')
        .attr('x', d => d.x).attr('y', d => d.y).attr('dy', '0.35em').text(d => d.nome);
      // Brasil
      const vis = [...v.mun.values()];
      const comForma = vis.filter(x => this.munPorId.has(x.ibge));
      const pathB = this.pathB;
      this.gVis.selectAll('path').data(comForma, d => d.ibge).join(
        ent => ent.append('path').attr('d', d => pathB(this.munPorId.get(d.ibge))).call(s => s.classed('novo', !!(this.o.editar && this._pronto))),
        upd => upd, sai => sai.remove()
      ).attr('class', d => 'mun-v ' + d.tipo);
      this.selUF.classed('com-visita', f => v.ufs.has(+f.id));
      this.gRotUF.selectAll('text').classed('com-visita', f => v.ufs.has(+f.id));
      // rótulos dos municípios visitados (aparecem com o zoom; os maiores primeiro)
      const rot = vis.map(x => {
        const f = this.munPorId.get(x.ibge);
        let c;
        if (f) c = pathB.centroid(f);
        else { const m = T.municipio(x.ibge); if (!m) return null; c = this.projB([m[4], m[3]]); }
        // o nome aparece quando o município ocupa uns 30 px na tela
        let minK = 6;
        if (f && f._b) { const b = f._b; minK = Math.max(2.2, Math.min(90, 30 / Math.max(b[1][0] - b[0][0], b[1][1] - b[0][1], 0.01))); }
        return { x: c[0], y: c[1], nome: (f && f.properties.n) || x.nome, minK };
      }).filter(Boolean);
      if (!this.o.editar) {
        const pts = comForma.map(x => { const c = pathB.centroid(this.munPorId.get(x.ibge)); return { x: c[0], y: c[1], tipo: x.tipo }; });
        this.gCidB.selectAll('circle').data(pts).join('circle').attr('class', d => 'ponto-mun ' + d.tipo).attr('cx', d => d.x).attr('cy', d => d.y);
      }
      this.gRotMun.selectAll('text').data(rot).join('text').attr('class', 'rotulo-mun')
        .attr('x', d => d.x).attr('y', d => d.y).attr('dy', '0.35em').text(d => d.nome);
      this.marcadores();
      this.rotas();
      this.aoZoomM(d3.zoomTransform(this.svgM.node()));
      this.aoZoomB(d3.zoomTransform(this.svgB.node()));
      this._pronto = true;
    }

    // linhas de BH até cada cidade visitada: no mundo, as do exterior; no Brasil, as daqui
    rotas() {
      const liga = !!(T.contas && this.o.camadas.rotas && !this.o.editar && T.municipio(3106200));
      const lista = liga ? T.contas.destinos() : [];
      this.ultimasRotas = lista;
      const casa = [T.contas ? T.contas.CASA.lon : 0, T.contas ? T.contas.CASA.lat : 0];
      const linha = d => ({ type: 'LineString', coordinates: [casa, [d.lon, d.lat]] });
      const desenhar = (g, path, proj, itens) => {
        g.selectAll('path').data(itens, d => d.nome + d.lat).join('path').attr('class', d => 'rota' + (d.tipo === 'mundo' ? ' longe' : '')).attr('d', d => path(linha(d)));
        const pc = proj(casa);
        g.selectAll('g.casa').data(liga && itens.length ? [{ x: pc[0], y: pc[1] }] : []).join(ent => {
          const c = ent.append('g').attr('class', 'casa');
          c.append('circle').attr('r', 7);
          c.append('circle').attr('class', 'miolo').attr('r', 2.6);
          return c;
        });
      };
      desenhar(this.gRotasM, this.pathM, this.projM, lista.filter(d => d.tipo === 'mundo'));
      desenhar(this.gRotasB, this.pathB, this.projB, lista.filter(d => d.tipo === 'br'));
    }

    marcadores() {
      const C = this.o.camadas, v = this.visitas;
      const dm = [], db = [];
      const pm = this.projM, pb = this.projB;
      const ok = o => o && o.lat !== '' && o.lon !== '' && o.lat != null && o.lon != null && !isNaN(+o.lat) && !isNaN(+o.lon);
      const coord = o => {
        if (ok(o)) return [+o.lon, +o.lat];
        if (o.ibge) { const m = T.municipio(o.ibge); if (m) return [m[4], m[3]]; }
        return null;
      };
      if (C.cidades) D.lugares.exterior.forEach(c => { if (ok(c)) { const p = pm([+c.lon, +c.lat]); dm.push({ x: p[0], y: p[1], tipo: 'cidade', item: c }); } });
      // municípios visitados sem polígono (criados depois da malha) viram ponto
      v.mun.forEach((x, id) => {
        if (this.munPorId.has(id)) return;
        const m = T.municipio(id);
        if (m) { const p = pb([m[4], m[3]]); db.push({ x: p[0], y: p[1], tipo: 'cidade', item: { nome: m[1], tipo: x.tipo, uf: T.UF[m[2]][0] }, classe: x.tipo }); }
      });
      if (C.estadios) D.estadios.forEach(e => {
        const c = coord(e); if (!c) return;
        const br = (e.pais || 'BR') === 'BR';
        const p = (br ? pb : pm)(c);
        (br ? db : dm).push({ x: p[0], y: p[1], tipo: 'estadio', item: e });
      });
      D.pontos.forEach(pt => {
        if (pt.status === 'falta') return;
        const quero = pt.status === 'quero';
        if (quero ? !C.quero : !C.pontos) return;
        const c = coord(pt); if (!c) return;
        const br = (pt.pais || 'BR') === 'BR';
        const p = (br ? pb : pm)(c);
        (br ? db : dm).push({ x: p[0], y: p[1], tipo: 'ponto', item: pt, classe: quero ? 'quero' : 'fui' });
      });
      // rótulos das cidades no exterior
      const rotC = dm.filter(d => d.tipo === 'cidade').map(d => ({ x: d.x, y: d.y - 9, nome: d.item.nome, tam: 11, minK: 3.5 }));
      this.gRotM.selectAll('text.rotulo-mun').data(rotC).join('text').attr('class', 'rotulo-mun')
        .attr('x', d => d.x).attr('y', d => d.y).attr('dy', '-0.2em').text(d => d.nome);
      this.desenharMarcadores(this.gMarcM, dm);
      this.desenharMarcadores(this.gMarcB, db);
    }

    desenharMarcadores(g, dados) {
      const ordem = { cidade: 0, estadio: 1, ponto: 2 };
      dados.sort((a, b) => ordem[a.tipo] - ordem[b.tipo] || a.y - b.y);
      g.selectAll('.marcador').remove();
      const sel = g.selectAll('.marcador').data(dados).join('g')
        .attr('class', d => `marcador m-${d.tipo} ${d.classe || (d.item && d.item.tipo) || ''}`)
        .attr('tabindex', 0)
        .attr('role', 'button')
        .attr('aria-label', d => this.rotuloItem(d).replace(/<[^>]+>/g, ' '));
      sel.each(function (d) {
        const s = d3.select(this);
        if (d.tipo === 'cidade') {
          s.append('circle').attr('class', 'alvo').attr('r', 10);
          s.append('circle').attr('class', 'm').attr('r', 4.5);
        } else if (d.tipo === 'estadio') {
          s.append('circle').attr('class', 'alvo').attr('r', 11);
          s.append('rect').attr('class', 'm').attr('x', -8).attr('y', -5.5).attr('width', 16).attr('height', 11).attr('rx', 5.5);
          s.append('path').attr('d', 'M-3.4,0 a3.4,2.3 0 1,0 6.8,0 a3.4,2.3 0 1,0 -6.8,0 M0,-2.3 V2.3');
        } else {
          s.append('circle').attr('class', 'alvo').attr('r', 9);
          s.append('circle').attr('class', 'm').attr('r', 4.2);
        }
      });
      sel.on('pointermove', (ev, d) => { ev.stopPropagation(); this.mostrarDica(ev, this.rotuloItem(d)); })
        .on('pointerleave', () => this.esconderDica())
        .on('click', (ev, d) => { ev.stopPropagation(); this.clicarItem(d); })
        .on('keydown', (ev, d) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); this.clicarItem(d); } });
    }

    rotuloItem(d) {
      const it = d.item;
      if (d.tipo === 'cidade') {
        const onde = it.pais ? T.nomePais(it.pais) : it.uf || '';
        return `<b>${T.esc(it.nome)}</b>${T.esc(onde)}${it.ano ? ' · ' + T.esc(it.ano) : ''}${it.nota ? '<br>' + T.esc(it.nota) : ''}`;
      }
      if (d.tipo === 'estadio') {
        const jogos = D.ingressos.filter(i => i.estadio && i.estadio === it.id).length;
        return `<b>${T.esc(it.nome)}</b>${T.esc(T.lugarTexto(it))}<br><span class="st">Estádio${jogos ? ` · ${jogos} ${jogos === 1 ? 'jogo' : 'jogos'}` : ''}</span>`;
      }
      return `<b>${T.esc(it.nome)}</b>${T.esc(T.lugarTexto(it))}<br><span class="st${it.status === 'quero' ? ' quero' : ''}">${it.status === 'quero' ? 'Quero ir' : 'Ponto turístico'}</span>`;
    }

    clicarItem(d) {
      if (this.o.aoClicarItem && this.o.aoClicarItem(d) === false) return;
      // abre os detalhes na própria página do mapa
      if (d.tipo === 'estadio' && d.item.id && T.abrir) T.abrir('estadio', d.item.id);
      else if (d.tipo === 'ponto' && d.item.id && T.abrir) T.abrir('ponto', d.item.id);
    }

    // ---------- dica ----------
    mostrarDica(ev, html) {
      this.dica.innerHTML = html;
      this.dica.classList.add('visivel');
      const r = this.dica.getBoundingClientRect();
      let x = ev.clientX + 16, y = ev.clientY + 16;
      if (x + r.width > innerWidth - 8) x = ev.clientX - r.width - 16;
      if (y + r.height > innerHeight - 8) y = ev.clientY - r.height - 16;
      this.dica.style.left = x + 'px';
      this.dica.style.top = y + 'px';
    }
    esconderDica() { this.dica.classList.remove('visivel'); }

    redimensionar() {
      if (!this.el.clientWidth || !this.el.clientHeight) return;
      const W = this.W, H = this.H;
      this.medir();
      if (Math.abs(W - this.W) < 2 && Math.abs(H - this.H) < 2) return;
      this.montarMundo();
      this.montarBrasil();
      this.atualizar();
      if (this.vista === 'brasil') { this.svgM.classed('oculto', true); this.svgB.classed('oculto', false); if (this.uf) this.focarUF(this.uf, true); else if (this.fixo) this.focarMun(this.fixo.id); }
      else if (this.pais) this.focarPais(this.pais, true);
    }

    // ---------- números ----------
    numeros() {
      const v = this.visitas;
      let area = 0;
      v.mun.forEach((x, id) => { area += this.area.get(id) || 0; });
      const porUF = new Map();
      v.mun.forEach((x, id) => {
        const u = T.ufDoIbge(id);
        const o = porUF.get(u) || { n: 0, area: 0 };
        o.n++; o.area += this.area.get(id) || 0;
        porUF.set(u, o);
      });
      return {
        paises: v.paises.size,
        regioes: new Set([...v.paises.keys()].map(a2 => { const f = this.paisPorId.get(a2); return f ? f.properties.r : null; }).filter(Boolean)).size,
        ufs: v.ufs.size,
        mun: v.mun.size,
        exterior: D.lugares.exterior.length,
        pctBrasil: area / this.areaTotal,
        porUF,
        pctUF: u => (porUF.get(u) ? porUF.get(u).area / this.areaUF.get(u) : 0),
        totalUF: u => this.totalUF.get(u) || 0
      };
    }
  }
  T.Atlas = Atlas;

  // ---------- mapas estáticos (página inicial) ----------
  T.mapaMundoEstatico = function (el, opts) {
    opts = opts || {};
    const G = window.THIGAS_GEO;
    const W = el.clientWidth || 1200, H = el.clientHeight || 600;
    const paises = topojson.feature(G.mundo, G.mundo.objects.countries).features.filter(f => f.id !== 'AQ');
    const v = T.visitas();
    const svg = d3.select(el).html('').append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('preserveAspectRatio', 'xMidYMid slice').attr('aria-hidden', 'true');
    defsComuns(svg).attr('patternTransform', 'rotate(45) scale(.8)');
    const proj = d3.geoEqualEarth().rotate([-10, 0]);
    if (opts.foco) {
      // o mapa fica deslocado para a direita, deixando espaço para a placa
      proj.fitExtent([[W * opts.foco, 20], [W - 10, H - 10]], { type: 'FeatureCollection', features: paises });
    } else proj.fitExtent([[10, 10], [W - 10, H - 10]], { type: 'FeatureCollection', features: paises });
    const path = d3.geoPath(proj);
    svg.append('rect').attr('width', W).attr('height', H).style('fill', 'var(--folha)');
    svg.append('path').attr('class', 'mar-fundo').attr('d', path({ type: 'Sphere' }));
    svg.append('path').attr('class', 'grade').attr('d', path(d3.geoGraticule10()));
    svg.append('g').selectAll('path').data(paises).join('path')
      .attr('class', f => 'pais' + (v.paises.has(f.id) ? ' visitado' : v.quero.has(f.id) ? ' quero' : ''))
      .style('cursor', 'default')
      .attr('d', path);
    const pts = D.lugares.exterior.filter(c => c.lat && c.lon).map(c => proj([+c.lon, +c.lat]));
    svg.append('g').selectAll('circle').data(pts).join('circle').attr('cx', d => d[0]).attr('cy', d => d[1]).attr('r', 3.5)
      .style('fill', 'var(--verde-escuro)').attr('stroke', '#fffaf2').attr('stroke-width', 1.2);
  };

  T.mapaBrasilEstatico = function (el) {
    const G = window.THIGAS_GEO;
    const br = G.brasil;
    const W = 640, H = 620;
    const v = T.visitas();
    const ufs = topojson.feature(br, br.objects.estados).features;
    const muns = topojson.feature(br, br.objects.municipios).features;
    const terra = topojson.merge(br, br.objects.estados.geometries);
    const proj = d3.geoMercator().fitExtent([[10, 10], [W - 10, H - 10]], terra);
    const path = d3.geoPath(proj);
    const svg = d3.select(el).html('').append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img')
      .attr('aria-label', `Mapa do Brasil com ${v.mun.size} municípios visitados em ${v.ufs.size} estados`);
    svg.append('path').attr('class', 'terra-br').attr('d', path(terra)).attr('stroke', 'none');
    svg.append('g').selectAll('path').data(ufs).join('path').attr('class', f => 'uf' + (v.ufs.has(+f.id) ? ' com-visita' : '')).style('cursor', 'default').attr('d', path);
    svg.append('g').selectAll('path').data(muns.filter(f => v.mun.has(+f.id))).join('path')
      .attr('class', f => 'mun-v ' + v.mun.get(+f.id).tipo).attr('d', path);
    svg.append('path').attr('class', 'malha-mun').attr('d', path(topojson.mesh(br, br.objects.municipios, (a, b) => a !== b && T.ufDoIbge(a.id) === T.ufDoIbge(b.id)))).style('stroke-opacity', .35);
    svg.append('path').attr('class', 'malha-uf').attr('d', path(topojson.mesh(br, br.objects.estados, (a, b) => a !== b)));
    svg.append('path').attr('class', 'contorno-br').attr('d', path(topojson.mesh(br, br.objects.estados, (a, b) => a === b)));
  };
})();
