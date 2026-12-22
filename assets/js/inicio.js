/* Página inicial: a paisagem com o título e o mapa de raspar (raspadinha.js).
   Ingressos, estádios, pontos e o diário ficam cada um na sua aba. */
(function () {
  'use strict';
  const D = T.dados;
  T.montarPagina('index.html');
  T.paisagem('inicio');
  document.getElementById('hero-titulo').textContent = D.site.chamada || 'Explore o Meu Mundo';
  document.getElementById('hero-frase').textContent = D.site.frase || '';
  T.abrirPeloEndereco();
})();
