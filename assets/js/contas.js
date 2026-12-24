/* Contas feitas com o que está guardado no site: rotas e quilômetros saindo de BH,
   estatísticas de torcedor e o resumo de cada ano (Retrospectiva). */
(function () {
  'use strict';
  const D = T.dados;
  const C = T.contas = {};
  const reais = l => (l || []).filter(x => !x.exemplo);
  const anoDe = d => { const p = T.partesData(d); return p ? p.ano : null; };

  C.CASA = { nome: 'Belo Horizonte', lat: -19.9167, lon: -43.9345, ibge: 3106200 };
  C.VOLTA_TERRA = 40075;
  C.km = (a, b) => {
    const r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lon - a.lon) * r;
    const h = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2;
    return 6371 * 2 * Math.asin(Math.sqrt(h));
  };
  // primeiro ano em que algo aconteceu (lista de itens com "data" ou "ano")
  const anoItem = o => anoDe(o.data) || (o.ano ? +String(o.ano).slice(0, 4) : null);
  const anosDe = itens => new Set(itens.map(anoItem).filter(Boolean));
  const primeiroAno = itens => itens.reduce((m, o) => { const a = anoItem(o); return a && (!m || a < m) ? a : m; }, null);

  // ---------------------------------------------------------------------------
  // Rotas: uma linha de BH até cada cidade visitada (Brasil) e cada cidade no exterior.
  // A distância é em linha reta, indo e voltando, como se cada cidade fosse uma viagem.
  // Precisa de geo/brasil.js para as coordenadas dos municípios.
  // ---------------------------------------------------------------------------
  C.destinos = function () {
    const v = T.visitas(), lista = [];
    v.mun.forEach((x, ibge) => {
      if (+ibge === C.CASA.ibge) return;
      const m = T.municipio(ibge);
      if (!m) return;
      lista.push({ tipo: 'br', nome: m[1], uf: T.UF[m[2]][0], lat: m[3], lon: m[4], ibge: +ibge, ano: primeiroAno(x.origens || []), anos: anosDe(x.origens || []), n: (x.origens || []).length, casa: x.tipo === 'morei' });
    });
    // exterior: as cidades cadastradas e também os lugares que só aparecem em pontos e ingressos
    // (Cartagena, Copacabana...). O que fica a até 60 km de um destino conhecido entra nele.
    const temCoord = o => o.lat != null && o.lon != null && o.lat !== '' && o.lon !== '' && !isNaN(+o.lat) && !isNaN(+o.lon);
    const grupos = reais(D.lugares.exterior).filter(temCoord).map(c => ({ nome: c.nome, pais: c.pais, lat: +c.lat, lon: +c.lon, itens: [c] }));
    const soltos = new Map();
    [...reais(D.ingressos).filter(i => !T.futuro(i)), ...reais(D.pontos).filter(T.pontoFui)].forEach(o => {
      if (!o.pais || o.pais === 'BR') return;
      const g = grupos.find(g => g.pais === o.pais && T.norm(g.nome) === T.norm(o.cidade));
      if (g) { g.itens.push(o); return; }
      const k = o.pais + '|' + T.norm(o.cidade);
      if (!soltos.has(k)) soltos.set(k, []);
      soltos.get(k).push(o);
    });
    [...soltos.values()].sort((a, b) => b.length - a.length).forEach(l => {
      const cc = l.filter(temCoord);
      if (!cc.length) return;
      const lugar = { lat: cc.reduce((s, o) => s + +o.lat, 0) / cc.length, lon: cc.reduce((s, o) => s + +o.lon, 0) / cc.length };
      const perto = grupos.filter(g => g.pais === l[0].pais).map(g => [g, C.km(g, lugar)]).sort((a, b) => a[1] - b[1])[0];
      if (perto && perto[1] <= 60) perto[0].itens.push(...l);
      else grupos.push({ nome: String(l[0].cidade || l[0].nome).split(',')[0].trim(), pais: l[0].pais, lat: lugar.lat, lon: lugar.lon, itens: l });
    });
    grupos.forEach(g => lista.push({ tipo: 'mundo', nome: g.nome, pais: g.pais, lat: g.lat, lon: g.lon, ano: primeiroAno(g.itens), anos: anosDe(g.itens), n: g.itens.length }));
    lista.forEach(d => { d.km = C.km(C.CASA, d); });
    return lista.sort((a, b) => b.km - a.km);
  };
  C.resumoRotas = function (lista) {
    const ida = lista.reduce((s, d) => s + d.km, 0);
    return { destinos: lista.length, kmIda: ida, kmTotal: ida * 2, voltas: ida * 2 / C.VOLTA_TERRA, maisLonge: lista[0] || null };
  };
  C.fmtKm = km => T.num(Math.round(km / 100) * 100);
  C.fmtVoltas = v => (v < 10 ? v.toFixed(1) : String(Math.round(v))).replace('.', ',');

  // ---------------------------------------------------------------------------
  // Torcedor: tudo sai dos ingressos de jogo (título "Time A x Time B", placar e a
  // programação com as linhas "Gol do Time: Jogador ...").
  // ---------------------------------------------------------------------------
  C.meuTime = () => D.site.time || 'Atlético-MG';
  const mesmoTime = (a, b) => {
    const x = T.norm(a), y = T.norm(b);
    return !!x && !!y && (x === y || x.startsWith(y) || y.startsWith(x));
  };
  C.ehMeuTime = nome => mesmoTime(nome, C.meuTime());

  C.jogos = function (lista) {
    lista = lista || reais(D.ingressos).filter(i => i.tipo === 'jogo' && !T.futuro(i));
    return lista.map(i => {
      const [casa, fora] = String(i.titulo || '').split(/\s+x\s+/i).map(s => s.trim());
      const m = String(i.placar || '').match(/(\d+)\s*x\s*(\d+)/i);
      const gc = m ? +m[1] : null, gf = m ? +m[2] : null;
      const futebol = !/^NFL\b|futebol americano|basquete|v[oô]lei/i.test(`${i.competicao || ''} ${i.titulo || ''}`);
      const gols = [];
      let expulsoes = 0;
      (i.programacao || []).forEach(p => {
        const t = String(p.atracao || '');
        if (/expuls/i.test(t)) expulsoes++;
        const g = t.match(/^Gol d[oae]s?\s+([^:]+):\s*([^,(]+)/i);
        if (!g) return;
        const pl = t.match(/\((\d+)\s*x\s*(\d+)\)/);
        const time = g[1].trim();
        gols.push({ time, lado: mesmoTime(time, casa) ? 'casa' : mesmoTime(time, fora) ? 'fora' : '', jogador: g[2].trim().replace(/\s+de\s+(p[eê]nalti|cabe[cç]a|falta)$/i, ''), minuto: String(p.hora || ''), acrescimo: /\+/.test(p.hora || ''), placar: pl ? [+pl[1], +pl[2]] : null });
      });
      // virada: o vencedor esteve atrás no placar em algum momento
      let virada = false;
      if (gc != null && gc !== gf) {
        const venceu = gc > gf ? 0 : 1;
        virada = gols.some(g => g.placar && g.placar[venceu] < g.placar[1 - venceu]);
      }
      return { i, casa, fora, gc, gf, futebol, gols, expulsoes, virada };
    });
  };

  C.torcedor = function (lista) {
    const todos = C.jogos(lista);
    const fut = todos.filter(j => j.futebol && j.gc != null);
    const r = { jogos: todos.length, futebol: fut.length, outros: todos.length - fut.length };
    r.gols = fut.reduce((s, j) => s + j.gc + j.gf, 0);
    r.media = fut.length ? r.gols / fut.length : 0;
    // meu time
    const meu = fut.filter(j => C.ehMeuTime(j.casa) || C.ehMeuTime(j.fora)).map(j => {
      const souCasa = C.ehMeuTime(j.casa), pro = souCasa ? j.gc : j.gf, contra = souCasa ? j.gf : j.gc;
      return { j, pro, contra, res: pro > contra ? 'V' : pro === contra ? 'E' : 'D' };
    });
    const v = meu.filter(x => x.res === 'V').length, e = meu.filter(x => x.res === 'E').length, d = meu.filter(x => x.res === 'D').length;
    r.meu = {
      time: C.meuTime(), jogos: meu.length, v, e, d, lista: meu,
      aproveitamento: meu.length ? (3 * v + e) / (3 * meu.length) : null,
      golsPro: meu.reduce((s, x) => s + x.pro, 0), golsContra: meu.reduce((s, x) => s + x.contra, 0)
    };
    r.meu.veredito = r.meu.aproveitamento == null ? null : r.meu.aproveitamento >= 0.66 ? 'pé-quente' : r.meu.aproveitamento >= 0.4 ? 'na média' : 'pé-frio';
    // artilheiros vistos (todos os times) e os gols do meu time
    const cont = new Map();
    fut.forEach(j => j.gols.forEach(g => {
      const timeNome = g.lado === 'casa' ? j.casa : g.lado === 'fora' ? j.fora : g.time;
      const k = T.norm(g.jogador) + '|' + T.norm(timeNome);
      if (!cont.has(k)) cont.set(k, { jogador: g.jogador, time: timeNome, gols: 0, meu: C.ehMeuTime(timeNome) });
      cont.get(k).gols++;
    }));
    const porGols = (a, b) => b.gols - a.gols || b.meu - a.meu || a.jogador.localeCompare(b.jogador, 'pt');
    r.artilheiros = [...cont.values()].sort(porGols);
    r.artilheirosMeu = r.artilheiros.filter(a => a.meu);
    // placar mais comum (sem importar quem ganhou)
    const placares = {};
    fut.forEach(j => { const k = `${Math.max(j.gc, j.gf)} x ${Math.min(j.gc, j.gf)}`; placares[k] = (placares[k] || 0) + 1; });
    const top = Object.entries(placares).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
    r.placarComum = top && top[1] > 1 ? { placar: top[0], vezes: top[1] } : null;
    r.maisGols = fut.slice().sort((a, b) => (b.gc + b.gf) - (a.gc + a.gf) || String(b.i.data).localeCompare(String(a.i.data)))[0] || null;
    r.viradas = fut.filter(j => j.virada);
    r.expulsoes = fut.reduce((s, j) => s + j.expulsoes, 0);
    r.acrescimos = fut.reduce((s, j) => s + j.gols.filter(g => g.acrescimo).length, 0);
    r.semGols = fut.filter(j => j.gc + j.gf === 0).length;
    const times = {};
    fut.forEach(j => [j.casa, j.fora].forEach(t => { if (t) times[t] = (times[t] || 0) + 1; }));
    r.times = Object.entries(times).map(([nome, n]) => ({ nome, n })).sort((a, b) => b.n - a.n || a.nome.localeCompare(b.nome, 'pt'));
    r.estadios = new Set(todos.map(j => j.i.estadio).filter(Boolean)).size;
    r.paises = new Set(todos.map(j => j.i.pais || 'BR')).size;
    return r;
  };

  // ---------------------------------------------------------------------------
  // Retrospectiva: o que aconteceu em cada ano.
  // ---------------------------------------------------------------------------
  // Tudo que tem data: ingressos já vividos, pontos visitados (dentro e fora da aba), cidades.
  C.itensComData = function () {
    const lista = [];
    reais(D.ingressos).filter(i => !T.futuro(i) && i.data).forEach(i => lista.push({ tipo: 'ingresso', o: i, data: String(i.data), pais: i.pais || 'BR', uf: i.uf, ibge: i.ibge, cidade: i.cidade }));
    reais(D.pontos).filter(p => T.pontoFui(p) && p.status !== 'falta' && p.data).forEach(p => lista.push({ tipo: 'ponto', o: p, data: String(p.data), pais: p.pais || 'BR', uf: p.uf, ibge: p.ibge, cidade: p.cidade }));
    reais(D.lugares.exterior).filter(c => c.ano).forEach(c => lista.push({ tipo: 'cidade', o: c, data: String(c.ano), pais: c.pais, cidade: c.nome }));
    D.lugares.municipios.filter(m => m.ano).forEach(m => lista.push({ tipo: 'municipio', o: m, data: String(m.ano), pais: 'BR', ibge: m.ibge, uf: m.uf, cidade: m.nome }));
    lista.forEach(x => {
      x.ano = anoDe(x.data);
      if (x.pais === 'BR' && !x.uf && x.ibge) x.uf = (T.UF[T.ufDoIbge(x.ibge)] || [])[0];
    });
    return lista.filter(x => x.ano);
  };
  C.anos = function () {
    return [...new Set(C.itensComData().map(x => x.ano))].sort((a, b) => b - a);
  };

  C.ano = function (ano, destinos) {
    const todos = C.itensComData();
    const doAno = todos.filter(x => x.ano === ano);
    const antes = todos.filter(x => x.ano < ano);
    const paises = new Set(doAno.map(x => x.pais).filter(Boolean));
    const paisesAntes = new Set(antes.map(x => x.pais).filter(Boolean));
    const ufs = new Set(doAno.filter(x => x.pais === 'BR' && x.uf).map(x => x.uf));
    const ufsAntes = new Set(antes.filter(x => x.pais === 'BR' && x.uf).map(x => x.uf));
    const ingressos = doAno.filter(x => x.tipo === 'ingresso').map(x => x.o);
    const pontos = doAno.filter(x => x.tipo === 'ponto').map(x => x.o);
    const jogos = ingressos.filter(i => i.tipo === 'jogo');
    const shows = ingressos.filter(i => i.tipo === 'show' || i.tipo === 'festival');
    const passeios = ingressos.filter(i => i.tipo !== 'jogo' && i.tipo !== 'show' && i.tipo !== 'festival');
    // cidades onde estive no ano (com alguma coisa datada nele); as novas são as da primeira vez
    const cidades = (destinos || []).filter(d => d.anos && d.anos.has(ano)).sort((a, b) => b.km - a.km);
    const cidadesNovas = cidades.filter(d => d.ano === ano);
    const rotas = C.resumoRotas(cidades);
    // estádios pisados pela primeira vez
    const estadiosNovos = [...new Set(ingressos.map(i => i.estadio).filter(Boolean))].filter(id => {
      const primeiro = reais(D.ingressos).filter(i => i.estadio === id && !T.futuro(i)).map(i => String(i.data)).sort()[0];
      return primeiro && primeiro.startsWith(String(ano));
    }).map(id => D.estadios.find(e => e.id === id)).filter(Boolean);
    // o mais caro do ano, em reais
    const emReais = i => i.valorBRL != null ? +i.valorBRL : (i.moeda || 'BRL') === 'BRL' && i.valor != null ? +i.valor : null;
    const maisCaro = ingressos.filter(i => emReais(i)).sort((a, b) => emReais(b) - emReais(a))[0] || null;
    const gasto = ingressos.reduce((s, i) => s + (emReais(i) || 0), 0);
    // mês a mês
    const meses = Array.from({ length: 12 }, () => []);
    const semMes = [];
    doAno.filter(x => x.tipo === 'ingresso' || x.tipo === 'ponto').forEach(x => {
      const p = T.partesData(x.data);
      if (p && p.mes) meses[p.mes - 1].push(x); else semMes.push(x);
    });
    meses.forEach(l => l.sort((a, b) => a.data.localeCompare(b.data)));
    return {
      ano, paises: [...paises], paisesNovos: [...paises].filter(p => !paisesAntes.has(p)),
      ufs: [...ufs], ufsNovos: [...ufs].filter(u => !ufsAntes.has(u)),
      cidades, cidadesNovas, rotas, ingressos, pontos, jogos, shows, passeios, estadiosNovos, maisCaro, emReais, gasto,
      meses, semMes, torcedor: jogos.length ? C.torcedor(jogos) : null
    };
  };
})();
