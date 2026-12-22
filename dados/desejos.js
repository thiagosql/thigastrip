/* Lista de desejos: coisas que vi no TikTok, YouTube, Instagram ou em qualquer site, guardadas por destino.
   Pode editar aqui ou pelo painel (painel.html, aba Lista de desejos).
   link: o endereço do vídeo ou post. fonte: tiktok, youtube, instagram ou site (o painel descobre sozinho pelo link).
   tipo: ver, comer, fazer, ficar ou dica.
   pais, cidade, uf, ibge, lat, lon: o destino. Para um país inteiro, basta o pais.
   lugar: o ponto exato, se quiser (bairro, praia, restaurante).
   imagem: um print do vídeo, em fotos/desejos (o YouTube mostra a capa sozinho).
   feito: "sim" quando já tiver feito. salvoEm: quando guardei. */
window.THIGAS_DADOS = window.THIGAS_DADOS || {};
THIGAS_DADOS.desejos = [
  {
    "id": "exemplo-atitlan-vilas",
    "titulo": "Vilas em volta do Lago Atitlán",
    "link": "https://www.youtube.com/results?search_query=lago+atitlan+san+juan+la+laguna",
    "fonte": "youtube",
    "tipo": "ver",
    "pais": "GT",
    "cidade": "Panajachel",
    "lat": -14.7406,
    "lon": -91.1594,
    "lugar": "San Juan La Laguna",
    "nota": "Exemplo de como fica um achado. O link abre uma busca no YouTube.",
    "salvoEm": "2026-12-21",
    "exemplo": true
  },
  {
    "id": "exemplo-havana-comida",
    "titulo": "Onde comer em Havana",
    "link": "https://www.tiktok.com/search?q=onde%20comer%20em%20havana",
    "fonte": "tiktok",
    "tipo": "comer",
    "pais": "CU",
    "cidade": "Havana",
    "lat": 23.1136,
    "lon": -82.3666,
    "nota": "Exemplo. O link abre uma busca no TikTok.",
    "salvoEm": "2026-12-21",
    "exemplo": true
  },
  {
    "id": "exemplo-lencois-dica",
    "titulo": "Melhor época para as lagoas dos Lençóis",
    "link": "https://www.youtube.com/results?search_query=len%C3%A7%C3%B3is+maranhenses+melhor+%C3%A9poca",
    "fonte": "youtube",
    "tipo": "dica",
    "pais": "BR",
    "uf": "MA",
    "cidade": "Barreirinhas",
    "ibge": 2101707,
    "lat": -2.7547,
    "lon": -42.8264,
    "nota": "Exemplo de destino no Brasil: fica agrupado no estado.",
    "salvoEm": "2026-12-21",
    "exemplo": true
  }
];
