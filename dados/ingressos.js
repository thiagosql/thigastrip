/* Eventos e ingressos. Pode editar aqui ou pelo painel (painel.html).
   tipo: jogo, show, museu, parque, teatro, festival, passeio, outro.
   estadio: id de um estádio de estadios.js (o evento aparece no cartão do estádio).
   imagem: a imagem do ingresso (só o ingresso, recortado), por exemplo "fotos/ingressos/galo-2025.webp".
   valor e moeda: o que paguei na moeda do lugar. valorAte: para uma faixa de preço.
   valorBRL: o mesmo valor em reais, pelo câmbio do dia (cambio diz qual foi).
   estimado: "sim" quando o preço exato não foi encontrado. fonteValor: de onde veio o preço.
   programacao: o que teve no dia. Cada linha tem palco (ou grupo), hora e atração. */
window.THIGAS_DADOS = window.THIGAS_DADOS || {};
THIGAS_DADOS.ingressos = [
  {
    "id": "atletico-montevideo-city-torque-2026",
    "titulo": "Atlético-MG x Montevideo City Torque",
    "tipo": "jogo",
    "competicao": "Copa Sul-Americana 2026, semifinal, jogo de ida",
    "placar": "3 x 0",
    "data": "2026-10-14",
    "hora": "19:00",
    "local": "Arena MRV",
    "estadio": "arena-mrv",
    "cidade": "Belo Horizonte",
    "uf": "MG",
    "pais": "BR",
    "ibge": 3106200,
    "lat": -19.93003,
    "lon": -44.01388,
    "setor": "Inter Leste, portões 05 e 12, bloco 332, linha N, assento 8, inteira",
    "valor": 81.55,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/atletico-montevideo-city-torque-2026.webp",
    "programacao": [
      {
        "palco": "Jogo",
        "hora": "19:00",
        "atracao": "Início da partida"
      },
      {
        "palco": "Jogo",
        "hora": "37'",
        "atracao": "Gol do Atlético: Reinier (1 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "42'",
        "atracao": "Gol do Atlético: Bernard (2 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "80'",
        "atracao": "Gol do Atlético: Thiago Borbas (3 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "Final",
        "atracao": "Atlético-MG 3 x 0 Montevideo City Torque, com dois gols do Galo anulados"
      }
    ],
    "nota": "38.020 torcedores. Na volta, em Montevidéu, o Galo perdeu por 2 x 0 e foi à final contra o Boca Juniors. Comprado em 29/09/2026."
  },
  {
    "id": "atletico-gremio-2026",
    "titulo": "Atlético-MG x Grêmio",
    "tipo": "jogo",
    "competicao": "Copa do Brasil 2026, semifinal, jogo de volta",
    "placar": "1 x 1",
    "data": "2026-11-07",
    "hora": "18:00",
    "local": "Arena MRV",
    "estadio": "arena-mrv",
    "cidade": "Belo Horizonte",
    "uf": "MG",
    "pais": "BR",
    "ibge": 3106200,
    "lat": -19.93003,
    "lon": -44.01388,
    "setor": "Inter Leste, portões 05 e 12, bloco 326, linha N, assento 26, inteira",
    "valor": 99.05,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/atletico-gremio-2026.webp",
    "programacao": [
      {
        "palco": "Jogo",
        "hora": "18:00",
        "atracao": "Início com cerca de 10 minutos de atraso, pela fumaça dos sinalizadores. Na ida, 2 x 0 Grêmio"
      },
      {
        "palco": "Jogo",
        "hora": "25'",
        "atracao": "Gol do Atlético: Renan Lodi, da entrada da área, com passe de Bernard (1 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "1º tempo",
        "atracao": "Gol do Grêmio: Carlos Vinícius (1 x 1)"
      },
      {
        "palco": "Jogo",
        "hora": "Final",
        "atracao": "Atlético-MG 1 x 1 Grêmio, e o Grêmio na final"
      }
    ],
    "nota": "Comprado em 05/10/2026."
  },
  {
    "id": "atletico-mirassol-2026",
    "titulo": "Atlético-MG x Mirassol",
    "tipo": "jogo",
    "competicao": "Campeonato Brasileiro 2026, 16ª rodada",
    "placar": "3 x 1",
    "data": "2026-05-16",
    "hora": "18:30",
    "local": "Arena MRV",
    "estadio": "arena-mrv",
    "cidade": "Belo Horizonte",
    "uf": "MG",
    "pais": "BR",
    "ibge": 3106200,
    "lat": -19.93003,
    "lon": -44.01388,
    "setor": "Inter Leste, portões 05 e 12, bloco 331, linha J, assento 8, inteira",
    "valor": 29.9,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/atletico-mirassol-2026.webp",
    "programacao": [
      {
        "palco": "Jogo",
        "hora": "18:30",
        "atracao": "Início da partida"
      },
      {
        "palco": "Jogo",
        "hora": "17'",
        "atracao": "Gol do Atlético: Alan Minda (1 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "40'",
        "atracao": "Gol do Mirassol: Willian Machado, de cabeça (1 x 1)"
      },
      {
        "palco": "Jogo",
        "hora": "61'",
        "atracao": "Gol do Atlético: Maycon, de pênalti (2 x 1)"
      },
      {
        "palco": "Jogo",
        "hora": "82'",
        "atracao": "Gol do Atlético: Cissé, o primeiro dele como profissional (3 x 1)"
      },
      {
        "palco": "Jogo",
        "hora": "Final",
        "atracao": "Atlético-MG 3 x 1 Mirassol"
      }
    ],
    "nota": "20.027 torcedores. Comprado em 15/05/2026, um dia antes do jogo."
  },
  {
    "id": "atletico-santos-2025",
    "titulo": "Atlético-MG x Santos",
    "tipo": "jogo",
    "competicao": "Campeonato Brasileiro 2025, 23ª rodada",
    "placar": "1 x 1",
    "data": "2025-09-14",
    "hora": "16:00",
    "local": "Arena MRV",
    "estadio": "arena-mrv",
    "cidade": "Belo Horizonte",
    "uf": "MG",
    "pais": "BR",
    "ibge": 3106200,
    "lat": -19.93003,
    "lon": -44.01388,
    "setor": "Inter Leste, portão 12, bloco 325, linha BB, assento 7, inteira",
    "valor": 33.6,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/atletico-santos-2025.webp",
    "programacao": [
      {
        "palco": "Jogo",
        "hora": "16:00",
        "atracao": "Início da partida, com Neymar em campo pelo Santos"
      },
      {
        "palco": "Jogo",
        "hora": "55'",
        "atracao": "Zé Ivaldo, do Santos, expulso"
      },
      {
        "palco": "Jogo",
        "hora": "59'",
        "atracao": "Gol do Atlético: Igor Gomes (1 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "87'",
        "atracao": "Gol do Santos: Tiquinho Soares, de pênalti (1 x 1)"
      },
      {
        "palco": "Jogo",
        "hora": "Final",
        "atracao": "Atlético-MG 1 x 1 Santos"
      }
    ],
    "nota": "38.262 torcedores. Comprado em 13/09/2025 junto com outros dois ingressos; aqui fica só o meu."
  },
  {
    "id": "atletico-cruzeiro-2025",
    "titulo": "Atlético-MG x Cruzeiro",
    "tipo": "jogo",
    "competicao": "Copa do Brasil 2025, quartas de final, jogo de ida",
    "placar": "0 x 2",
    "data": "2025-08-27",
    "hora": "19:30",
    "local": "Arena MRV",
    "estadio": "arena-mrv",
    "cidade": "Belo Horizonte",
    "uf": "MG",
    "pais": "BR",
    "ibge": 3106200,
    "lat": -19.93003,
    "lon": -44.01388,
    "setor": "Inter Leste, portões 05, 06, 12, 19 e 20, bloco 324, linha X, assento 31, inteira",
    "valor": 70,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/atletico-cruzeiro-2025.webp",
    "programacao": [
      {
        "palco": "Jogo",
        "hora": "19:30",
        "atracao": "Início do clássico"
      },
      {
        "palco": "Jogo",
        "hora": "50'",
        "atracao": "Gol do Cruzeiro: Fabrício Bruno, um golaço (0 x 1)"
      },
      {
        "palco": "Jogo",
        "hora": "64'",
        "atracao": "Gol do Cruzeiro: Kaio Jorge, com passe de Fabrício Bruno (0 x 2)"
      },
      {
        "palco": "Jogo",
        "hora": "Final",
        "atracao": "Atlético-MG 0 x 2 Cruzeiro"
      }
    ],
    "nota": "44.286 torcedores. Comprado em 20/08/2025."
  },
  {
    "id": "atletico-flamengo-2025",
    "titulo": "Atlético-MG x Flamengo",
    "tipo": "jogo",
    "competicao": "Copa do Brasil 2025, oitavas de final, jogo de volta",
    "placar": "0 x 1 (4 x 3 nos pênaltis)",
    "data": "2025-08-06",
    "hora": "19:00",
    "local": "Arena MRV",
    "estadio": "arena-mrv",
    "cidade": "Belo Horizonte",
    "uf": "MG",
    "pais": "BR",
    "ibge": 3106200,
    "lat": -19.93003,
    "lon": -44.01388,
    "setor": "Inter Sul, setor sem cadeiras, portão 11, bloco 344, assento livre, inteira",
    "valor": 73.85,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/atletico-flamengo-2025.webp",
    "programacao": [
      {
        "palco": "Jogo",
        "hora": "19:00",
        "atracao": "Início da partida. Na ida, 1 x 0 Galo no Maracanã"
      },
      {
        "palco": "Jogo",
        "hora": "21'",
        "atracao": "Gol do Flamengo: Everton Cebolinha (0 x 1)"
      },
      {
        "palco": "Jogo",
        "hora": "Pênaltis",
        "atracao": "Everson defende a cobrança de Samuel Lino e bate o pênalti decisivo"
      },
      {
        "palco": "Jogo",
        "hora": "Final",
        "atracao": "Atlético-MG 0 (4) x (3) 1 Flamengo, Galo nas quartas"
      }
    ],
    "nota": "38.873 torcedores. Comprado em 14/07/2025 junto com outro ingresso; aqui fica só o meu."
  },
  {
    "id": "atletico-america-2025",
    "titulo": "Atlético-MG x América-MG",
    "tipo": "jogo",
    "competicao": "Campeonato Mineiro 2025, final, jogo de ida",
    "placar": "4 x 0",
    "data": "2025-03-08",
    "hora": "16:30",
    "local": "Mineirão",
    "estadio": "mineirao",
    "cidade": "Belo Horizonte",
    "uf": "MG",
    "pais": "BR",
    "ibge": 3106200,
    "lat": -19.86583,
    "lon": -43.97083,
    "setor": "Laranja Superior, portão F, bloco 336, linha N, inteira",
    "valor": 52.5,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/atletico-america-2025.webp",
    "programacao": [
      {
        "palco": "Jogo",
        "hora": "16:30",
        "atracao": "Início da partida"
      },
      {
        "palco": "Jogo",
        "hora": "8'",
        "atracao": "Gol do Atlético: Jori, contra (1 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "41'",
        "atracao": "Gol do Atlético: Lyanco, de cabeça (2 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "48'",
        "atracao": "Gol do Atlético: Lyanco, de novo de cabeça (3 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "63'",
        "atracao": "Gol do Atlético: Rony (4 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "Final",
        "atracao": "Atlético-MG 4 x 0 América e o grito de hexacampeão"
      }
    ],
    "nota": "47.036 torcedores. Na volta o Galo perdeu por 1 x 0 e ficou com o hexacampeonato mineiro."
  },
  {
    "id": "atletico-flamengo-2024",
    "titulo": "Atlético-MG x Flamengo",
    "tipo": "jogo",
    "competicao": "Copa do Brasil 2024, final, jogo de volta",
    "placar": "0 x 1",
    "data": "2024-11-10",
    "hora": "16:00",
    "local": "Arena MRV",
    "estadio": "arena-mrv",
    "cidade": "Belo Horizonte",
    "uf": "MG",
    "pais": "BR",
    "ibge": 3106200,
    "lat": -19.93003,
    "lon": -44.01388,
    "setor": "Inter Leste, portões 06 e 12, bloco 333, linha M, assento 13, inteira",
    "valor": 243.95,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/atletico-flamengo-2024.webp",
    "programacao": [
      {
        "palco": "Jogo",
        "hora": "16:00",
        "atracao": "Início da primeira final da história da Arena MRV. Na ida, 3 x 1 Flamengo"
      },
      {
        "palco": "Jogo",
        "hora": "82'",
        "atracao": "Gol do Flamengo: Gonzalo Plata, em contra-ataque (0 x 1)"
      },
      {
        "palco": "Jogo",
        "hora": "Final",
        "atracao": "Atlético-MG 0 x 1 Flamengo, que ficou com a taça"
      }
    ],
    "nota": "Público recorde de 44.876 pessoas na Arena MRV."
  },
  {
    "id": "atletico-vasco-2024",
    "titulo": "Atlético-MG x Vasco",
    "tipo": "jogo",
    "competicao": "Copa do Brasil 2024, semifinal, jogo de ida",
    "placar": "2 x 1",
    "data": "2024-10-02",
    "hora": "19:15",
    "local": "Arena MRV",
    "estadio": "arena-mrv",
    "cidade": "Belo Horizonte",
    "uf": "MG",
    "pais": "BR",
    "ibge": 3106200,
    "lat": -19.93003,
    "lon": -44.01388,
    "setor": "Inter Sul, setor sem cadeiras, portões 11 e 15, bloco 343, linha Q, assento 3, inteira",
    "valor": 75.95,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/atletico-vasco-2024.webp",
    "programacao": [
      {
        "palco": "Jogo",
        "hora": "19:15",
        "atracao": "Início da partida"
      },
      {
        "palco": "Jogo",
        "hora": "1º tempo",
        "atracao": "Gol do Vasco: Philippe Coutinho (0 x 1)"
      },
      {
        "palco": "Jogo",
        "hora": "1º tempo",
        "atracao": "Gol do Atlético: Guilherme Arana, com passe de Hulk (1 x 1)"
      },
      {
        "palco": "Jogo",
        "hora": "1º tempo",
        "atracao": "Gol do Atlético: Paulinho, ex-Vasco (2 x 1)"
      },
      {
        "palco": "Jogo",
        "hora": "Final",
        "atracao": "Atlético-MG 2 x 1 Vasco, de virada"
      }
    ],
    "nota": "42.039 torcedores. Na volta, 1 x 1 em São Januário e o Galo na final."
  },
  {
    "id": "atletico-sao-paulo-2024",
    "titulo": "Atlético-MG x São Paulo",
    "tipo": "jogo",
    "competicao": "Copa do Brasil 2024, quartas de final, jogo de volta",
    "placar": "0 x 0",
    "data": "2024-09-12",
    "hora": "21:45",
    "local": "Arena MRV",
    "estadio": "arena-mrv",
    "cidade": "Belo Horizonte",
    "uf": "MG",
    "pais": "BR",
    "ibge": 3106200,
    "lat": -19.93003,
    "lon": -44.01388,
    "setor": "Inter Leste, portão 12, bloco 332, inteira",
    "valor": 75.25,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/atletico-sao-paulo-2024.webp",
    "programacao": [
      {
        "palco": "Jogo",
        "hora": "21:45",
        "atracao": "Início da partida. Na ida, 1 x 0 Galo no Morumbis, gol de Battaglia"
      },
      {
        "palco": "Jogo",
        "hora": "3'",
        "atracao": "Otávio sente o ombro e sai para a entrada de Bruno Fuchs"
      },
      {
        "palco": "Jogo",
        "hora": "Final",
        "atracao": "Atlético-MG 0 x 0 São Paulo, Galo na semifinal"
      }
    ],
    "nota": "41.552 torcedores."
  },
  {
    "id": "atletico-fluminense-2024",
    "titulo": "Atlético-MG x Fluminense",
    "tipo": "jogo",
    "competicao": "Campeonato Brasileiro 2024, 24ª rodada",
    "placar": "0 x 2",
    "data": "2024-08-24",
    "hora": "21:00",
    "local": "Mineirão",
    "estadio": "mineirao",
    "cidade": "Belo Horizonte",
    "uf": "MG",
    "pais": "BR",
    "ibge": 3106200,
    "lat": -19.86583,
    "lon": -43.97083,
    "setor": "Laranja Inferior, portão F, bloco 141, linha V, inteira",
    "valor": 46.67,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/atletico-fluminense-2024.webp",
    "programacao": [
      {
        "palco": "Jogo",
        "hora": "21:00",
        "atracao": "Início da partida, a volta do Galo ao Mineirão depois de oito meses"
      },
      {
        "palco": "Jogo",
        "hora": "1º tempo",
        "atracao": "Gol do Fluminense: Serna (0 x 1)"
      },
      {
        "palco": "Jogo",
        "hora": "2º tempo",
        "atracao": "Gol do Fluminense: Arias (0 x 2)"
      },
      {
        "palco": "Jogo",
        "hora": "Final",
        "atracao": "Atlético-MG 0 x 2 Fluminense"
      }
    ],
    "nota": "32.068 torcedores."
  },
  {
    "id": "atletico-corinthians-2024",
    "titulo": "Atlético-MG x Corinthians",
    "tipo": "jogo",
    "competicao": "Campeonato Brasileiro 2024, 20ª rodada",
    "placar": "2 x 1",
    "data": "2024-07-28",
    "hora": "19:00",
    "local": "Arena MRV",
    "estadio": "arena-mrv",
    "cidade": "Belo Horizonte",
    "uf": "MG",
    "pais": "BR",
    "ibge": 3106200,
    "lat": -19.93003,
    "lon": -44.01388,
    "setor": "Inter Sul, setor sem cadeiras, portões 11 e 15, bloco 344, linha R, assento 9, inteira",
    "valor": 45,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/atletico-corinthians-2024.webp",
    "programacao": [
      {
        "palco": "Jogo",
        "hora": "19:00",
        "atracao": "Início da partida"
      },
      {
        "palco": "Jogo",
        "hora": "1º tempo",
        "atracao": "Gol do Atlético: Hulk, de pênalti (1 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "1º tempo",
        "atracao": "Gol do Corinthians: Yuri Alberto (1 x 1)"
      },
      {
        "palco": "Jogo",
        "hora": "2º tempo",
        "atracao": "Gol do Atlético: Hulk, de novo de pênalti (2 x 1)"
      },
      {
        "palco": "Jogo",
        "hora": "Final",
        "atracao": "Atlético-MG 2 x 1 Corinthians, com Lyanco expulso no fim"
      }
    ],
    "nota": "44.048 torcedores, recorde da Arena MRV na época."
  },
  {
    "id": "atletico-cruzeiro-2026",
    "titulo": "Atlético-MG x Cruzeiro",
    "tipo": "jogo",
    "competicao": "Copa do Brasil 2026, quartas de final, jogo de volta",
    "placar": "2 x 1",
    "data": "2026-09-01",
    "hora": "21:00",
    "local": "Arena MRV",
    "estadio": "arena-mrv",
    "cidade": "Belo Horizonte",
    "uf": "MG",
    "pais": "BR",
    "ibge": 3106200,
    "lat": -19.93003,
    "lon": -44.01388,
    "setor": "Inter Leste, portões 05 e 12, bloco 326, linha I, assento 4, inteira",
    "valor": 75.83,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/atletico-cruzeiro-2026.webp",
    "programacao": [
      {
        "palco": "Jogo",
        "hora": "21:00",
        "atracao": "Início da partida. Na ida, 1 x 1 no Mineirão"
      },
      {
        "palco": "Jogo",
        "hora": "29'",
        "atracao": "Gol do Cruzeiro: Kaio Jorge, de pênalti (0 x 1)"
      },
      {
        "palco": "Jogo",
        "hora": "60'",
        "atracao": "Villalba, do Cruzeiro, expulso com o segundo amarelo"
      },
      {
        "palco": "Jogo",
        "hora": "77'",
        "atracao": "Gol do Atlético: Victor Hugo, com passe de Fred (1 x 1)"
      },
      {
        "palco": "Jogo",
        "hora": "88'",
        "atracao": "Gol do Atlético: Fred, da entrada da área (2 x 1)"
      },
      {
        "palco": "Jogo",
        "hora": "Final",
        "atracao": "Atlético-MG 2 x 1 Cruzeiro, classificado para a semifinal"
      }
    ],
    "nota": "Mais de 42 mil torcedores, o maior público da Arena MRV em 2026. Comprado em 25/08/2026, o dia do jogo de ida."
  },
  {
    "id": "bad-bunny-2026",
    "titulo": "Bad Bunny",
    "tipo": "show",
    "competicao": "DeBÍ TiRAR MáS FOToS World Tour",
    "data": "2026-02-14",
    "hora": "20:00",
    "local": "Estadio Más Monumental",
    "estadio": "mas-monumental",
    "cidade": "Buenos Aires",
    "pais": "AR",
    "lat": -34.5453,
    "lon": -58.4498,
    "setor": "Platea Sivori Alta",
    "valor": 95000,
    "moeda": "ARS",
    "valorBRL": 354.56,
    "cambio": "1 R$ = 267,94 ARS em 13/02/2026, último dia útil antes do show",
    "imagem": "fotos/ingressos/bad-bunny-2026.webp",
    "programacao": [
      {
        "palco": "Estádio",
        "hora": "16:00",
        "atracao": "Abertura dos portões"
      },
      {
        "palco": "Estádio",
        "hora": "Abertura",
        "atracao": "Chuwi, banda porto-riquenha"
      },
      {
        "palco": "Estádio",
        "hora": "20:00",
        "atracao": "Bad Bunny, uma hora mais cedo por causa da previsão de chuva"
      },
      {
        "palco": "La Casita",
        "hora": "Durante",
        "atracao": "Cazzu canta Con Otra e, com Duki e Khea, Loca Remix"
      }
    ],
    "nota": "ARS 95.000 da entrada mais ARS 14.250 de taxa de serviço. Comprado em maio de 2025, na pré-venda. Foi o segundo dos três shows no Monumental, no dia de São Valentim."
  },
  {
    "id": "bda-7-anos-2023",
    "titulo": "BDA 7 Anos",
    "tipo": "show",
    "competicao": "Supere Seus Limites, o aniversário da Batalha da Aldeia",
    "data": "2023-07-29",
    "hora": "16:00",
    "local": "Clube Atlético Juventus, Rua Juventus, 690, Mooca",
    "cidade": "São Paulo",
    "uf": "SP",
    "pais": "BR",
    "ibge": 3550308,
    "lat": -23.5556,
    "lon": -46.5978,
    "setor": "Censura 16 anos",
    "valor": 40,
    "moeda": "BRL",
    "estimado": "sim",
    "fonteValor": "Preço exato não encontrado. Na BDA 5 Anos, também pela Ticket360, a entrada mais barata custava R$ 40",
    "imagem": "fotos/ingressos/bda-7-anos-2023.webp",
    "programacao": [
      {
        "palco": "Juventus",
        "hora": "16:00",
        "atracao": "Abertura"
      },
      {
        "palco": "Octógono",
        "hora": "Depois",
        "atracao": "Batalhas de trios: 10 trios e R$ 100 mil em prêmios"
      },
      {
        "palco": "Palco",
        "hora": "Durante",
        "atracao": "Participação especial do Orochi"
      },
      {
        "palco": "Octógono",
        "hora": "Final",
        "atracao": "Jotapê, Neo e Big Mike campeões, 3 x 0 em Guri, Barreto e Noventa. Jotapê foi o MVP"
      }
    ],
    "nota": "A primeira BDA de aniversário no Juventus. Um dia depois do Forró Lunar, no CTN."
  },
  {
    "id": "forro-lunar-2023",
    "titulo": "Forró Lunar com Alceu Valença e Falamansa",
    "tipo": "show",
    "competicao": "Sexta de forró no Centro de Tradições Nordestinas",
    "data": "2023-07-28",
    "hora": "20:00",
    "local": "CTN, Centro de Tradições Nordestinas, Rua Jacofer, 615, Bairro do Limão",
    "cidade": "São Paulo",
    "uf": "SP",
    "pais": "BR",
    "ibge": 3550308,
    "lat": -23.5086,
    "lon": -46.6716,
    "setor": "Censura 16 anos",
    "valor": 70,
    "moeda": "BRL",
    "estimado": "sim",
    "fonteValor": "Preço exato não encontrado. Na Ticket360, a pista promocional custava a partir de R$ 70, mais taxas",
    "imagem": "fotos/ingressos/forro-lunar-2023.webp",
    "programacao": [
      {
        "palco": "CTN",
        "hora": "20:00",
        "atracao": "Abertura da casa"
      },
      {
        "palco": "CTN",
        "hora": "Noite",
        "atracao": "Shows do Falamansa e do Alceu Valença"
      }
    ],
    "nota": "No mesmo dia do Tour Casa do Povo, na Neo Química Arena. No dia seguinte, a BDA 7 Anos."
  },
  {
    "id": "atletico-santos-2023",
    "titulo": "Atlético-MG x Santos",
    "tipo": "jogo",
    "competicao": "Campeonato Brasileiro 2023, 21ª rodada",
    "placar": "2 x 0",
    "data": "2023-08-27",
    "hora": "16:00",
    "local": "Arena MRV",
    "estadio": "arena-mrv",
    "cidade": "Belo Horizonte",
    "uf": "MG",
    "pais": "BR",
    "ibge": 3106200,
    "lat": -19.93003,
    "lon": -44.01388,
    "setor": "",
    "valor": 66,
    "moeda": "BRL",
    "estimado": "sim",
    "fonteValor": "Preço exato não encontrado. Na estreia, a renda bruta foi de R$ 1.962.077,75 para 29.782 pagantes, cerca de R$ 66 por ingresso",
    "imagem": "fotos/ingressos/atletico-santos-2023.webp",
    "programacao": [
      {
        "palco": "Jogo",
        "hora": "16:00",
        "atracao": "Início da partida, o primeiro jogo oficial da Arena MRV"
      },
      {
        "palco": "Jogo",
        "hora": "12'",
        "atracao": "Gol do Atlético: Paulinho, com assistência de Hulk (1 x 0), o primeiro gol da história do estádio"
      },
      {
        "palco": "Jogo",
        "hora": "67'",
        "atracao": "Gol do Atlético: Paulinho, de novo com assistência de Hulk (2 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "Final",
        "atracao": "Atlético-MG 2 x 0 Santos, com 29.782 torcedores"
      }
    ],
    "nota": "A estreia oficial da Arena MRV. O ingresso não foi guardado; este foi refeito com a data e o jogo."
  },
  {
    "id": "copacabana-isla-del-sol-2026",
    "titulo": "Copacabana e Isla del Sol",
    "tipo": "passeio",
    "competicao": "Dia inteiro no Lago Titicaca saindo de La Paz, pela GetYourGuide",
    "data": "2026-09-04",
    "hora": "06:30",
    "local": "Saída do Hotel Sagarnaga, La Paz",
    "cidade": "Copacabana",
    "pais": "BO",
    "lat": -16.166,
    "lon": -69.0864,
    "setor": "Regular, adulto, guia em espanhol, 1 dia",
    "valor": 49,
    "moeda": "USD",
    "valorBRL": 251.41,
    "cambio": "1 US$ = R$ 5,1308 em 04/09/2026",
    "estimado": "sim",
    "fonteValor": "Preço exato não encontrado. O passeio da Peru Hop sai por US$ 49 por adulto",
    "imagem": "fotos/ingressos/copacabana-isla-del-sol-2026.webp",
    "programacao": [
      {
        "palco": "Roteiro",
        "hora": "06:30",
        "atracao": "Busca no hotel em La Paz"
      },
      {
        "palco": "Roteiro",
        "hora": "Manhã",
        "atracao": "Mirante de Tiquina e travessia de balsa"
      },
      {
        "palco": "Roteiro",
        "hora": "Meio-dia",
        "atracao": "Copacabana, na beira do Titicaca"
      },
      {
        "palco": "Roteiro",
        "hora": "Tarde",
        "atracao": "Lancha até a Isla del Sol e a comunidade de Yumani"
      },
      {
        "palco": "Roteiro",
        "hora": "Noite",
        "atracao": "Volta para La Paz"
      }
    ],
    "nota": "A entrada da comunidade de Yumani, na ilha, é paga à parte."
  },
  {
    "id": "islas-del-rosario-2026",
    "titulo": "Islas del Rosario",
    "tipo": "passeio",
    "competicao": "5 paradas, almoço e 3 clubes de praia, pela GetYourGuide",
    "data": "2026-03-15",
    "hora": "08:00",
    "local": "Muelle de la Bodeguita, Cartagena",
    "cidade": "Cartagena",
    "pais": "CO",
    "lat": 10.422,
    "lon": -75.5466,
    "setor": "Bilhete Eco, adulto, das 8h às 16h30",
    "valor": 65,
    "moeda": "USD",
    "valorBRL": 345.56,
    "cambio": "1 US$ = R$ 5,3163 em 13/03/2026, último dia útil antes do passeio",
    "estimado": "sim",
    "fonteValor": "Preço exato não encontrado. O bilhete Eco da Coco Cartagena sai por cerca de US$ 65 por adulto",
    "imagem": "fotos/ingressos/islas-del-rosario-2026.webp",
    "programacao": [
      {
        "palco": "Roteiro",
        "hora": "08:00",
        "atracao": "Saída do Muelle de la Bodeguita"
      },
      {
        "palco": "Roteiro",
        "hora": "Manhã",
        "atracao": "Forte de Bocachica, visto do barco"
      },
      {
        "palco": "Roteiro",
        "hora": "Manhã",
        "atracao": "Antiga mansão de Pablo Escobar, vista do barco"
      },
      {
        "palco": "Roteiro",
        "hora": "Dia",
        "atracao": "Três ilhas com clube de praia e almoço"
      },
      {
        "palco": "Roteiro",
        "hora": "16:30",
        "atracao": "Volta para Cartagena"
      }
    ],
    "nota": "Taxa do porto de COP 31.500, paga na hora."
  },
  {
    "id": "punta-del-este-2026",
    "titulo": "Punta del Este",
    "tipo": "passeio",
    "competicao": "Dia inteiro com guia saindo de Montevidéu, pela GetYourGuide",
    "data": "2026-02-16",
    "hora": "08:00",
    "local": "Saída do Hotel Europa, Montevidéu",
    "cidade": "Punta del Este",
    "pais": "UY",
    "lat": -34.9631,
    "lon": -54.9408,
    "setor": "Sem almoço, adulto, guia em português, 9 horas",
    "valor": 40,
    "moeda": "USD",
    "valorBRL": 209.16,
    "cambio": "1 US$ = R$ 5,229 em 13/02/2026, último dia útil antes do passeio (era Carnaval)",
    "estimado": "sim",
    "fonteValor": "Preço exato não encontrado. O passeio da Inver sai por US$ 40 por adulto",
    "imagem": "fotos/ingressos/punta-del-este-2026.webp",
    "programacao": [
      {
        "palco": "Roteiro",
        "hora": "08:00",
        "atracao": "Busca no hotel em Montevidéu"
      },
      {
        "palco": "Roteiro",
        "hora": "Manhã",
        "atracao": "Casapueblo, em Punta Ballena"
      },
      {
        "palco": "Roteiro",
        "hora": "Dia",
        "atracao": "La Mano, porto e península de Punta del Este"
      },
      {
        "palco": "Roteiro",
        "hora": "Tarde",
        "atracao": "Ponte ondulante de La Barra e volta"
      }
    ],
    "nota": "Um dia depois do jogo do Danubio, em Montevidéu."
  },
  {
    "id": "bombonera-tour-2026",
    "titulo": "Museu do Boca e La Bombonera",
    "tipo": "passeio",
    "competicao": "Museo de la Pasión Boquense e visita expressa ao estádio",
    "data": "2026-02-12",
    "hora": "11:00",
    "local": "La Bombonera, Brandsen 805, La Boca",
    "estadio": "la-bombonera",
    "cidade": "Buenos Aires",
    "pais": "AR",
    "lat": -34.63562,
    "lon": -58.36478,
    "setor": "Estrangeiro, adulto",
    "valor": 180.7,
    "moeda": "BRL",
    "fonteValor": "Comprado em reais pela Decolar",
    "imagem": "fotos/ingressos/bombonera-tour-2026.webp",
    "programacao": [],
    "nota": "De manhã. À noite teve Argentinos Juniors x River Plate."
  },
  {
    "id": "botafogo-pb-treze-2025",
    "titulo": "Botafogo-PB x Treze",
    "tipo": "jogo",
    "competicao": "Campeonato Paraibano 2025, semifinal (volta)",
    "placar": "0 x 0",
    "data": "2025-03-15",
    "hora": "16:30",
    "local": "Estádio Almeidão",
    "estadio": "almeidao",
    "cidade": "João Pessoa",
    "uf": "PB",
    "pais": "BR",
    "ibge": 2507507,
    "lat": -7.16716,
    "lon": -34.87347,
    "setor": "Arquibancada Sombra, meia-entrada",
    "valor": 30,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/botafogo-pb-treze-2025.webp",
    "programacao": [
      {
        "palco": "Jogo",
        "hora": "16:30",
        "atracao": "Início da partida"
      },
      {
        "palco": "Jogo",
        "hora": "Final",
        "atracao": "Botafogo-PB 0 x 0 Treze"
      }
    ],
    "nota": "O Botafogo-PB tinha vencido a ida por 2 x 1 em Campina Grande e foi para a final do Paraibano."
  },
  {
    "id": "carnaval-rj-2025",
    "titulo": "Desfile das Escolas de Samba",
    "tipo": "festival",
    "competicao": "Carnaval RJ 2025, Grupo Especial, segunda noite",
    "data": "2025-03-03",
    "hora": "22:00",
    "local": "Sambódromo da Marquês de Sapucaí",
    "cidade": "Rio de Janeiro",
    "uf": "RJ",
    "pais": "BR",
    "ibge": 3304557,
    "lat": -22.9112,
    "lon": -43.1968,
    "setor": "Arquibancada lado ímpar, setor 11, meia-entrada estudante",
    "valor": 95,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/carnaval-rj-2025.webp",
    "programacao": [
      {
        "palco": "Sapucaí",
        "hora": "22:00",
        "atracao": "Unidos da Tijuca"
      },
      {
        "palco": "Sapucaí",
        "hora": "23:30",
        "atracao": "Beija-Flor de Nilópolis"
      },
      {
        "palco": "Sapucaí",
        "hora": "01:00",
        "atracao": "Acadêmicos do Salgueiro"
      },
      {
        "palco": "Sapucaí",
        "hora": "02:30",
        "atracao": "Unidos de Vila Isabel"
      }
    ],
    "nota": "A Beija-Flor, que desfilou nessa noite, foi a campeã do Carnaval 2025. No cartão a compra saiu por R$ 97,86."
  },
  {
    "id": "nfl-eagles-packers-2024",
    "titulo": "Philadelphia Eagles x Green Bay Packers",
    "tipo": "jogo",
    "competicao": "NFL 2024, semana 1, o primeiro jogo da liga na América do Sul",
    "placar": "34 x 29",
    "data": "2024-09-06",
    "hora": "21:15",
    "local": "Neo Química Arena",
    "estadio": "neo-quimica-arena",
    "cidade": "São Paulo",
    "uf": "SP",
    "pais": "BR",
    "ibge": 3550308,
    "lat": -23.54531,
    "lon": -46.47428,
    "setor": "Leste Superior Lateral N1, seção 622, fileira A, assento 11, meia-entrada",
    "valor": 709.5,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/nfl-eagles-packers-2024.webp",
    "programacao": [
      {
        "palco": "Jogo",
        "hora": "21:15",
        "atracao": "Início da partida"
      },
      {
        "palco": "Jogo",
        "hora": "1º quarto",
        "atracao": "Dois field goals de Brayden Narveson: Packers 6 x 0"
      },
      {
        "palco": "Jogo",
        "hora": "Intervalo",
        "atracao": "Packers 19 x 17 Eagles"
      },
      {
        "palco": "Jogo",
        "hora": "Final",
        "atracao": "Eagles 34 x 29 Packers, com três touchdowns de Saquon Barkley"
      }
    ],
    "nota": "R$ 645 da meia-entrada mais R$ 64,50 de taxa de serviço. No mesmo dia do Museu do Ipiranga e do tour no Allianz Parque."
  },
  {
    "id": "america-avai-2024",
    "titulo": "América-MG x Avaí",
    "tipo": "jogo",
    "competicao": "Campeonato Brasileiro Série B 2024, 12ª rodada",
    "placar": "1 x 1",
    "data": "2024-06-25",
    "hora": "19:00",
    "local": "Arena Independência",
    "estadio": "independencia",
    "cidade": "Belo Horizonte",
    "uf": "MG",
    "pais": "BR",
    "ibge": 3106200,
    "lat": -19.90858,
    "lon": -43.91782,
    "setor": "Especial Pitangui, portão 3, meia-entrada",
    "valor": 15,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/america-avai-2024.webp",
    "programacao": [
      {
        "palco": "Jogo",
        "hora": "19:00",
        "atracao": "Início da partida"
      },
      {
        "palco": "Jogo",
        "hora": "1'",
        "atracao": "Gol do Avaí: Willian Maranhão (0 x 1)"
      },
      {
        "palco": "Jogo",
        "hora": "44'",
        "atracao": "Moisés, do América, expulso"
      },
      {
        "palco": "Jogo",
        "hora": "45+4'",
        "atracao": "Gol do América: Brenner, de pênalti (1 x 1)"
      },
      {
        "palco": "Jogo",
        "hora": "Final",
        "atracao": "América-MG 1 x 1 Avaí"
      }
    ],
    "nota": "O jogo valia a liderança da Série B; o América seguiu líder pelo saldo de gols."
  },
  {
    "id": "itaipu-panoramica-2024",
    "titulo": "Itaipu Panorâmica",
    "tipo": "passeio",
    "competicao": "Visita panorâmica à usina de Itaipu",
    "data": "2024-05-13",
    "hora": "",
    "local": "Centro de Recepção de Visitantes, Itaipu Binacional",
    "cidade": "Foz do Iguaçu",
    "uf": "PR",
    "pais": "BR",
    "ibge": 4108304,
    "lat": -25.4086,
    "lon": -54.5889,
    "setor": "Estudante (meia-entrada)",
    "valor": 29,
    "moeda": "BRL",
    "fonteValor": "Meia-entrada da Itaipu Panorâmica em 2024, quando a inteira custava R$ 58 (pesquisado)",
    "imagem": "fotos/ingressos/itaipu-panoramica-2024.webp",
    "programacao": [],
    "nota": ""
  },
  {
    "id": "cataratas-iguacu-2024",
    "titulo": "Cataratas do Iguaçu",
    "tipo": "parque",
    "competicao": "Parque Nacional do Iguaçu, lado brasileiro",
    "data": "2024-05-09",
    "hora": "10:00",
    "local": "Parque Nacional do Iguaçu",
    "cidade": "Foz do Iguaçu",
    "uf": "PR",
    "pais": "BR",
    "ibge": 4108304,
    "lat": -25.6953,
    "lon": -54.4367,
    "setor": "Integral, Brasileiro/Mercosul, com o transporte dentro do parque",
    "valor": 91,
    "moeda": "BRL",
    "fonteValor": "Valor anotado no roteiro da viagem",
    "imagem": "fotos/ingressos/cataratas-iguacu-2024.webp",
    "programacao": [],
    "nota": "No mesmo dia do Parque das Aves, que fica ao lado."
  },
  {
    "id": "parque-das-aves-2024",
    "titulo": "Parque das Aves",
    "tipo": "parque",
    "competicao": "Ingresso oficial",
    "data": "2024-05-09",
    "hora": "",
    "local": "Parque das Aves, Av. das Cataratas",
    "cidade": "Foz do Iguaçu",
    "uf": "PR",
    "pais": "BR",
    "ibge": 4108304,
    "lat": -25.6178,
    "lon": -54.4826,
    "setor": "Estudante brasileiro, visita das 8:30 às 16:30",
    "valor": 40,
    "moeda": "BRL",
    "fonteValor": "Valor anotado no roteiro da viagem",
    "imagem": "fotos/ingressos/parque-das-aves-2024.webp",
    "programacao": [],
    "nota": ""
  },
  {
    "id": "marco-tres-fronteiras-2024",
    "titulo": "Marco das 3 Fronteiras",
    "tipo": "passeio",
    "competicao": "Mirante entre Brasil, Argentina e Paraguai",
    "data": "2024-05-08",
    "hora": "",
    "local": "Marco das 3 Fronteiras",
    "cidade": "Foz do Iguaçu",
    "uf": "PR",
    "pais": "BR",
    "ibge": 4108304,
    "lat": -25.5926,
    "lon": -54.5918,
    "setor": "Estudante (meia-entrada)",
    "valor": 21,
    "valorAte": 26,
    "moeda": "BRL",
    "estimado": "sim",
    "fonteValor": "Preço exato não encontrado. Em 2024 a inteira ficava entre R$ 42 e R$ 52, e o estudante paga meia",
    "imagem": "fotos/ingressos/marco-tres-fronteiras-2024.webp",
    "programacao": [],
    "nota": ""
  },
  {
    "id": "snowland-2024",
    "titulo": "Snowland",
    "tipo": "parque",
    "competicao": "Passaporte Snowland estudante",
    "data": "2024-02-01",
    "hora": "13:00",
    "local": "Snowland, Gramado Parks",
    "cidade": "Gramado",
    "uf": "RS",
    "pais": "BR",
    "ibge": 4309100,
    "lat": -29.364,
    "lon": -50.861,
    "setor": "Passaporte estudante (meia-entrada)",
    "valor": 99.95,
    "moeda": "BRL",
    "estimado": "sim",
    "fonteValor": "Preço exato não encontrado. Em 2024 o passaporte adulto custava R$ 199,90, e o estudante paga meia",
    "imagem": "fotos/ingressos/snowland-2024.webp",
    "programacao": [],
    "nota": "Um dia depois da Vinícola Jolimont, em Canela."
  },
  {
    "id": "delta-do-jacui-2024",
    "titulo": "Ilhas do Delta do Jacuí",
    "tipo": "passeio",
    "competicao": "Passeio de barco no Porto Alegre 10",
    "data": "2024-01-28",
    "hora": "15:30",
    "local": "Usina do Gasômetro, Av. Presidente João Goulart, 551",
    "cidade": "Porto Alegre",
    "uf": "RS",
    "pais": "BR",
    "ibge": 4314902,
    "lat": -30.0341,
    "lon": -51.2415,
    "setor": "Estudante, saída das 15:30 às 16:30",
    "valor": 20,
    "moeda": "BRL",
    "estimado": "sim",
    "fonteValor": "Preço exato não encontrado. Em 2024 o passeio custava R$ 40, e o estudante paga meia",
    "imagem": "fotos/ingressos/delta-do-jacui-2024.webp",
    "programacao": [],
    "nota": "No mesmo dia da visita ao Museu do Inter, no Beira-Rio."
  },
  {
    "id": "froid-mr-ego-2023",
    "titulo": "Froid",
    "tipo": "show",
    "competicao": "Mr. Ego Tour no Rio de Janeiro",
    "data": "2023-11-04",
    "hora": "22:00",
    "local": "Sacadura 154, Rua Sacadura Cabral, 154",
    "cidade": "Rio de Janeiro",
    "uf": "RJ",
    "pais": "BR",
    "ibge": 3304557,
    "lat": -22.8963,
    "lon": -43.1905,
    "setor": "1º lote, pista + copo, meia-entrada promocional",
    "valor": 50,
    "moeda": "BRL",
    "estimado": "sim",
    "fonteValor": "Preço exato não encontrado. Na mesma turnê, a meia-entrada do 1º lote custava R$ 50",
    "imagem": "fotos/ingressos/froid-mr-ego-2023.webp",
    "programacao": [
      {
        "palco": "Sacadura 154",
        "hora": "22:00",
        "atracao": "Abertura da casa"
      },
      {
        "palco": "Sacadura 154",
        "hora": "Depois",
        "atracao": "Froid, show do álbum Mr. Ego"
      }
    ],
    "nota": "No mesmo dia do show do Red Hot Chili Peppers, no Nilton Santos."
  },
  {
    "id": "botafogo-palmeiras-2023",
    "titulo": "Botafogo x Palmeiras",
    "tipo": "jogo",
    "competicao": "Campeonato Brasileiro 2023, 31ª rodada",
    "placar": "3 x 4",
    "data": "2023-11-01",
    "hora": "21:30",
    "local": "Estádio Nilton Santos",
    "estadio": "nilton-santos",
    "cidade": "Rio de Janeiro",
    "uf": "RJ",
    "pais": "BR",
    "ibge": 3304557,
    "lat": -22.89322,
    "lon": -43.29218,
    "setor": "Oeste Superior A, meia-entrada",
    "valor": 66,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/botafogo-palmeiras-2023.webp",
    "programacao": [
      {
        "palco": "Jogo",
        "hora": "21:30",
        "atracao": "Início da partida"
      },
      {
        "palco": "Jogo",
        "hora": "21'",
        "atracao": "Gol do Botafogo: Eduardo (1 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "30'",
        "atracao": "Gol do Botafogo: Tchê Tchê (2 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "36'",
        "atracao": "Gol do Botafogo: Júnior Santos (3 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "49'",
        "atracao": "Gol do Palmeiras: Endrick (3 x 1)"
      },
      {
        "palco": "Jogo",
        "hora": "76'",
        "atracao": "Adryelson, do Botafogo, expulso"
      },
      {
        "palco": "Jogo",
        "hora": "84'",
        "atracao": "Gol do Palmeiras: Endrick (3 x 2)"
      },
      {
        "palco": "Jogo",
        "hora": "89'",
        "atracao": "Gol do Palmeiras: Flaco López (3 x 3)"
      },
      {
        "palco": "Jogo",
        "hora": "90+9'",
        "atracao": "Gol do Palmeiras: Murilo (3 x 4)"
      },
      {
        "palco": "Jogo",
        "hora": "Final",
        "atracao": "Botafogo 3 x 4 Palmeiras"
      }
    ],
    "nota": "A virada histórica: 3 x 0 para o Botafogo no intervalo. Três dias depois, no mesmo estádio, teve o show do Red Hot Chili Peppers."
  },
  {
    "id": "sao-januario-tour-2023",
    "titulo": "Tour São Januário",
    "tipo": "passeio",
    "competicao": "Tour pelo estádio do Vasco",
    "data": "2023-08-13",
    "hora": "",
    "local": "São Januário",
    "estadio": "sao-januario",
    "cidade": "Rio de Janeiro",
    "uf": "RJ",
    "pais": "BR",
    "ibge": 3304557,
    "lat": -22.89083,
    "lon": -43.2283,
    "setor": "1 pessoa",
    "valor": 35,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/sao-januario-tour-2023.webp",
    "programacao": [],
    "nota": "O ingresso não foi guardado; este foi refeito com a data e o valor."
  },
  {
    "id": "vila-belmiro-tour-2023",
    "titulo": "Tour Vila Belmiro",
    "tipo": "passeio",
    "competicao": "Tour pelo estádio do Santos",
    "data": "2023-07-26",
    "hora": "",
    "local": "Vila Belmiro",
    "estadio": "vila-belmiro",
    "cidade": "Santos",
    "uf": "SP",
    "pais": "BR",
    "ibge": 3548500,
    "lat": -23.95115,
    "lon": -46.33898,
    "setor": "1 pessoa",
    "valor": 40,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/vila-belmiro-tour-2023.webp",
    "programacao": [],
    "nota": "O ingresso não foi guardado; este foi refeito com a data e o valor. Um dia antes da Pinacoteca de São Paulo."
  },
  {
    "id": "atletico-bragantino-2021",
    "titulo": "Atlético-MG x Bragantino",
    "tipo": "jogo",
    "competicao": "Campeonato Brasileiro 2021, 37ª rodada",
    "placar": "4 x 3",
    "data": "2021-12-05",
    "hora": "16:00",
    "local": "Mineirão",
    "estadio": "mineirao",
    "cidade": "Belo Horizonte",
    "uf": "MG",
    "pais": "BR",
    "ibge": 3106200,
    "lat": -19.86583,
    "lon": -43.97083,
    "setor": "Laranja Superior, portão F, inteira",
    "valor": 83.8,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/atletico-bragantino-2021.webp",
    "programacao": [
      {
        "palco": "Jogo",
        "hora": "16:00",
        "atracao": "Início da partida, depois da festa do título"
      },
      {
        "palco": "Jogo",
        "hora": "19'",
        "atracao": "Gol do Atlético: Keno (1 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "38'",
        "atracao": "Gol do Bragantino: Ytalo (1 x 1)"
      },
      {
        "palco": "Jogo",
        "hora": "46'",
        "atracao": "Gol do Bragantino: Artur (1 x 2)"
      },
      {
        "palco": "Jogo",
        "hora": "51'",
        "atracao": "Gol do Atlético: Zaracho (2 x 2)"
      },
      {
        "palco": "Jogo",
        "hora": "78'",
        "atracao": "Gol do Atlético: Savarino (3 x 2)"
      },
      {
        "palco": "Jogo",
        "hora": "88'",
        "atracao": "Gol do Atlético: Hulk (4 x 2)"
      },
      {
        "palco": "Jogo",
        "hora": "90+10'",
        "atracao": "Gol do Bragantino: Artur (4 x 3)"
      },
      {
        "palco": "Jogo",
        "hora": "Final",
        "atracao": "Atlético-MG 4 x 3 Bragantino e a entrega da taça de campeão brasileiro"
      }
    ],
    "nota": "O jogo da festa do título de 2021, com o Mineirão lotado. O papel térmico apagou com o tempo; o ingresso foi refeito com os dados que ainda dava para ler."
  },
  {
    "id": "danubio-boston-river-2026",
    "titulo": "Danubio x Boston River",
    "tipo": "jogo",
    "competicao": "Torneo Apertura 2026",
    "placar": "2 x 0",
    "data": "2026-02-15",
    "hora": "17:00",
    "local": "Estadio Jardines del Hipódromo",
    "estadio": "jardines-del-hipodromo",
    "cidade": "Montevidéu",
    "pais": "UY",
    "lat": -34.83873,
    "lon": -56.13233,
    "setor": "General, torcida do Danubio",
    "valor": 250,
    "moeda": "UYU",
    "valorBRL": 33.85,
    "cambio": "1 UYU = R$ 0,1354 (13/02/2026, último dia útil antes do jogo)",
    "imagem": "fotos/ingressos/danubio-boston-river-2026.webp",
    "programacao": [
      {
        "palco": "Jogo",
        "hora": "17:00",
        "atracao": "Início da partida"
      },
      {
        "palco": "Jogo",
        "hora": "Intervalo",
        "atracao": "0 x 0"
      },
      {
        "palco": "Jogo",
        "hora": "49'",
        "atracao": "Gol do Danubio: Sebastián Fernández (1 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "53'",
        "atracao": "Gol do Danubio: Maicol Ferreira (2 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "Final",
        "atracao": "Danubio 2 x 0 Boston River"
      }
    ],
    "nota": "Jogo em Montevidéu, três dias depois do Argentinos x River."
  },
  {
    "id": "argentinos-river-2026",
    "titulo": "Argentinos Juniors x River Plate",
    "tipo": "jogo",
    "competicao": "Torneo Apertura 2026, 5ª rodada",
    "placar": "1 x 0",
    "data": "2026-02-12",
    "hora": "21:15",
    "local": "Estadio Diego Armando Maradona",
    "estadio": "diego-armando-maradona",
    "cidade": "Buenos Aires",
    "pais": "AR",
    "lat": -34.60608,
    "lon": -58.47265,
    "setor": "Platea Media Gavilán, portão 10",
    "valor": 75000,
    "moeda": "ARS",
    "valorBRL": 279.9,
    "cambio": "1 R$ = 267,95 ARS em 12/02/2026",
    "imagem": "fotos/ingressos/argentinos-river-2026.webp",
    "programacao": [
      {
        "palco": "Jogo",
        "hora": "21:15",
        "atracao": "Início da partida"
      },
      {
        "palco": "Jogo",
        "hora": "35'",
        "atracao": "Gol do Argentinos: Hernán López Muñoz (1 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "Final",
        "atracao": "Argentinos Juniors 1 x 0 River Plate"
      }
    ],
    "nota": ""
  },
  {
    "id": "tango-porteno-2026",
    "titulo": "Tango Porteño",
    "tipo": "show",
    "competicao": "Só show",
    "data": "2026-02-11",
    "hora": "21:30",
    "local": "Teatro Tango Porteño, Cerrito 570",
    "cidade": "Buenos Aires",
    "pais": "AR",
    "lat": -34.6016,
    "lon": -58.3804,
    "setor": "1 adulto",
    "valor": 30,
    "moeda": "USD",
    "valorBRL": 155.63,
    "cambio": "1 US$ = R$ 5,1876 em 11/02/2026",
    "imagem": "fotos/ingressos/tango-porteno-2026.webp",
    "programacao": [],
    "nota": "Na mesma noite do tour pelo Monumental."
  },
  {
    "id": "river-tour-2026",
    "titulo": "Museo River + Estadio Tour Full",
    "tipo": "passeio",
    "competicao": "Museu do River e tour completo pelo estádio",
    "data": "2026-02-11",
    "hora": "17:00",
    "local": "Estadio Más Monumental",
    "estadio": "mas-monumental",
    "cidade": "Buenos Aires",
    "pais": "AR",
    "lat": -34.5453,
    "lon": -58.4498,
    "setor": "Entrada general, adulto",
    "valor": 39000,
    "moeda": "ARS",
    "valorBRL": 144.4,
    "cambio": "1 R$ = 270,09 ARS em 11/02/2026",
    "imagem": "fotos/ingressos/river-tour-2026.webp",
    "programacao": [],
    "nota": "Um dia antes do jogo em La Paternal."
  },
  {
    "id": "allianz-tour-2024",
    "titulo": "Allianz Parque Experience Tour",
    "tipo": "passeio",
    "competicao": "Tour pelos bastidores do estádio",
    "data": "2024-09-06",
    "hora": "14:30",
    "local": "Allianz Parque",
    "estadio": "allianz-parque",
    "cidade": "São Paulo",
    "uf": "SP",
    "pais": "BR",
    "ibge": 3550308,
    "lat": -23.5275,
    "lon": -46.6783,
    "setor": "Meia-entrada",
    "valor": 45,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/allianz-tour-2024.webp",
    "programacao": [],
    "nota": "Mesmo dia da visita ao Museu do Ipiranga."
  },
  {
    "id": "museu-ipiranga-2024",
    "titulo": "Museu do Ipiranga",
    "tipo": "museu",
    "competicao": "Museu Paulista da USP",
    "data": "2024-09-06",
    "hora": "10:30",
    "local": "Museu do Ipiranga",
    "cidade": "São Paulo",
    "uf": "SP",
    "pais": "BR",
    "ibge": 3550308,
    "lat": -23.5855,
    "lon": -46.6097,
    "setor": "Meia-entrada estudante",
    "valor": 15,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/museu-ipiranga-2024.webp",
    "programacao": [],
    "nota": "Na véspera do 7 de Setembro."
  },
  {
    "id": "libertad-sol-de-america-2024",
    "titulo": "Libertad x Sol de América",
    "tipo": "jogo",
    "competicao": "Torneo Apertura 2024, 17ª rodada",
    "placar": "4 x 1",
    "data": "2024-05-10",
    "hora": "20:30",
    "local": "Estadio La Huerta",
    "estadio": "la-huerta",
    "cidade": "Assunção",
    "pais": "PY",
    "lat": -25.27776,
    "lon": -57.61105,
    "setor": "Plateas, sem numeração",
    "valor": 20000,
    "moeda": "PYG",
    "valorBRL": 13.78,
    "cambio": "1 ₲ = R$ 0,000689 em 10/05/2024",
    "imagem": "fotos/ingressos/libertad-sol-de-america-2024.webp",
    "programacao": [
      {
        "palco": "Jogo",
        "hora": "20:30",
        "atracao": "Início da partida"
      },
      {
        "palco": "Jogo",
        "hora": "34'",
        "atracao": "Gol do Libertad: Iván Franco (1 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "36'",
        "atracao": "Gol do Libertad: Iván Franco (2 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "45+3'",
        "atracao": "Gol do Libertad: Matías Espinoza (3 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "Final",
        "atracao": "Libertad 4 x 1 Sol de América"
      }
    ],
    "nota": ""
  },
  {
    "id": "mane-tour-2024",
    "titulo": "Nosso Mané: Tour Bastidores",
    "tipo": "passeio",
    "competicao": "Tour pelos bastidores do estádio",
    "data": "2024-02-23",
    "hora": "10:00",
    "local": "Arena BRB Mané Garrincha",
    "estadio": "mane-garrincha",
    "cidade": "Brasília",
    "uf": "DF",
    "pais": "BR",
    "ibge": 5300108,
    "lat": -15.7835,
    "lon": -47.8994,
    "setor": "Meia-entrada",
    "valor": 27.5,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/mane-tour-2024.webp",
    "programacao": [],
    "nota": ""
  },
  {
    "id": "museu-futebol-2023",
    "titulo": "Museu do Futebol",
    "tipo": "museu",
    "competicao": "Exposição temporária Futebol de Brinquedo",
    "data": "2023-07-29",
    "hora": "",
    "local": "Museu do Futebol, Estádio do Pacaembu",
    "estadio": "pacaembu",
    "cidade": "São Paulo",
    "uf": "SP",
    "pais": "BR",
    "ibge": 3550308,
    "lat": -23.54862,
    "lon": -46.66529,
    "setor": "Meia-entrada, entrada das 9h às 16h45",
    "valor": 10,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/museu-futebol-2023.webp",
    "programacao": [],
    "nota": ""
  },
  {
    "id": "masp-2023",
    "titulo": "MASP Exposições 2023",
    "tipo": "museu",
    "competicao": "Museu de Arte de São Paulo Assis Chateaubriand",
    "data": "2023-03-12",
    "hora": "15:00",
    "local": "MASP, Av. Paulista",
    "cidade": "São Paulo",
    "uf": "SP",
    "pais": "BR",
    "ibge": 3550308,
    "lat": -23.5614,
    "lon": -46.6559,
    "setor": "Inteira",
    "valor": 60,
    "moeda": "BRL",
    "fonteValor": "Preço da inteira do MASP em 2023 (pesquisado)",
    "imagem": "fotos/ingressos/masp-2023.webp",
    "programacao": [],
    "nota": ""
  },
  {
    "id": "rock-in-rio-2022",
    "titulo": "Rock in Rio 2022",
    "tipo": "festival",
    "competicao": "Dia 5, quinta-feira",
    "data": "2022-09-08",
    "hora": "14:00",
    "local": "Cidade do Rock",
    "cidade": "Rio de Janeiro",
    "uf": "RJ",
    "pais": "BR",
    "ibge": 3304557,
    "setor": "Meia-entrada",
    "valor": 312.5,
    "moeda": "BRL",
    "fonteValor": "Preço oficial da meia-entrada do Rock in Rio 2022 (pesquisado)",
    "imagem": "fotos/ingressos/rock-in-rio-2022.webp",
    "programacao": [
      {
        "palco": "Palco Mundo",
        "hora": "18:00",
        "atracao": "CPM 22"
      },
      {
        "palco": "Palco Mundo",
        "hora": "20:10",
        "atracao": "The Offspring"
      },
      {
        "palco": "Palco Mundo",
        "hora": "22:20",
        "atracao": "Måneskin"
      },
      {
        "palco": "Palco Mundo",
        "hora": "00:10",
        "atracao": "Guns N' Roses"
      },
      {
        "palco": "Palco Sunset",
        "hora": "15:30",
        "atracao": "Duda Beat"
      },
      {
        "palco": "Palco Sunset",
        "hora": "16:55",
        "atracao": "Gloria Groove"
      },
      {
        "palco": "Palco Sunset",
        "hora": "19:05",
        "atracao": "Corinne Bailey Rae"
      },
      {
        "palco": "Palco Sunset",
        "hora": "21:15",
        "atracao": "Jessie J"
      },
      {
        "palco": "Rock District",
        "hora": "15:20",
        "atracao": "The Lokomotiv"
      },
      {
        "palco": "Rock District",
        "hora": "17:00",
        "atracao": "Deia Cassali"
      },
      {
        "palco": "Rock District",
        "hora": "19:10",
        "atracao": "Fernando Badauí"
      },
      {
        "palco": "Rock District",
        "hora": "20:30",
        "atracao": "Rock Street Band"
      }
    ],
    "nota": ""
  },
  {
    "id": "beto-carrero-2022",
    "titulo": "Beto Carrero World",
    "tipo": "parque",
    "competicao": "Passaporte de acesso de 1 dia, temporada de 18 a 31 de julho",
    "data": "2022-07-26",
    "hora": "",
    "local": "Beto Carrero World",
    "cidade": "Penha",
    "uf": "SC",
    "pais": "BR",
    "ibge": 4212502,
    "lat": -26.8008,
    "lon": -48.6152,
    "setor": "Passaporte de 1 dia",
    "valor": 159,
    "valorAte": 320,
    "moeda": "BRL",
    "estimado": "sim",
    "fonteValor": "Preço exato não encontrado. Em 2022 o passaporte de 1 dia ia de R$ 159 (promoção) a R$ 320",
    "imagem": "fotos/ingressos/beto-carrero-2022.webp",
    "programacao": [],
    "nota": ""
  },
  {
    "id": "valeriodoce-democrata-2025",
    "titulo": "Valeriodoce x Democrata-SL",
    "tipo": "jogo",
    "competicao": "Campeonato Mineiro Módulo II 2025",
    "placar": "1 x 2",
    "data": "2025-05-11",
    "hora": "10:00",
    "local": "Estádio Israel Pinheiro",
    "estadio": "israel-pinheiro",
    "cidade": "Itabira",
    "uf": "MG",
    "pais": "BR",
    "ibge": 3131703,
    "lat": -19.61099,
    "lon": -43.22431,
    "setor": "Arquibancada do mandante, meia-entrada",
    "valor": 15,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/valeriodoce-democrata-2025.webp",
    "programacao": [
      {
        "palco": "Jogo",
        "hora": "10:00",
        "atracao": "Início da partida"
      },
      {
        "palco": "Jogo",
        "hora": "Final",
        "atracao": "Valeriodoce 1 x 2 Democrata-SL"
      }
    ],
    "nota": "Ingresso vendido pela Ticket Hub."
  },
  {
    "id": "fluminense-volta-redonda-2025",
    "titulo": "Fluminense x Volta Redonda",
    "tipo": "jogo",
    "competicao": "Campeonato Carioca 2025, semifinal (ida)",
    "placar": "4 x 0",
    "data": "2025-03-02",
    "hora": "18:00",
    "local": "Maracanã",
    "estadio": "maracana",
    "cidade": "Rio de Janeiro",
    "uf": "RJ",
    "pais": "BR",
    "ibge": 3304557,
    "lat": -22.91216,
    "lon": -43.23016,
    "setor": "Leste Inferior, setor 118, assento DD-18 (acesso D), meia-entrada",
    "valor": 33,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/fluminense-volta-redonda-2025.webp",
    "programacao": [
      {
        "palco": "Jogo",
        "hora": "18:00",
        "atracao": "Início da partida"
      },
      {
        "palco": "Jogo",
        "hora": "7'",
        "atracao": "Gol do Fluminense: Canobbio (1 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "18'",
        "atracao": "Gol do Fluminense: Canobbio (2 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "39'",
        "atracao": "Gol do Fluminense: Jhon Arias (3 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "71'",
        "atracao": "Gol do Fluminense: Germán Cano (4 x 0)"
      },
      {
        "palco": "Jogo",
        "hora": "Final",
        "atracao": "Fluminense 4 x 0 Volta Redonda"
      }
    ],
    "nota": "Ingresso comprado pela Futebolcard."
  },
  {
    "id": "congresso-nacional-2024",
    "titulo": "Visita ao Congresso Nacional",
    "tipo": "passeio",
    "competicao": "Visita institucional",
    "data": "2024-02-22",
    "hora": "10:30",
    "local": "Congresso Nacional, Praça dos Três Poderes",
    "cidade": "Brasília",
    "uf": "DF",
    "pais": "BR",
    "ibge": 5300108,
    "lat": -15.79975,
    "lon": -47.8641,
    "setor": "Visita agendada, entrada pela Chapelaria",
    "valor": 0,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/congresso-nacional-2024.webp",
    "programacao": [],
    "nota": "Agendamento confirmado por e-mail. A visita é gratuita."
  },
  {
    "id": "stf-2024",
    "titulo": "Visita ao Supremo Tribunal Federal",
    "tipo": "passeio",
    "competicao": "Visita guiada ao edifício-sede",
    "data": "2024-02-23",
    "hora": "14:00",
    "local": "Supremo Tribunal Federal, Praça dos Três Poderes",
    "cidade": "Brasília",
    "uf": "DF",
    "pais": "BR",
    "ibge": 5300108,
    "lat": -15.80205,
    "lon": -47.8614,
    "setor": "Reserva das 14:00 às 15:15",
    "valor": 0,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/stf-2024.webp",
    "programacao": [],
    "nota": "No mesmo dia do tour pelo Mané Garrincha. A visita é gratuita."
  },
  {
    "id": "jolimont-2024",
    "titulo": "Vinícola Jolimont: visita e degustação",
    "tipo": "passeio",
    "competicao": "Visitação + degustação (taça de vidro)",
    "data": "2024-01-31",
    "hora": "",
    "local": "Vinícola Jolimont, Morro Calçado",
    "cidade": "Canela",
    "uf": "RS",
    "pais": "BR",
    "ibge": 4304408,
    "lat": -29.356,
    "lon": -50.8119,
    "setor": "Meia-entrada, voucher TRL 352111",
    "valor": 80,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/jolimont-2024.webp",
    "programacao": [],
    "nota": ""
  },
  {
    "id": "beira-rio-tour-2024",
    "titulo": "Museu do Inter e Beira-Rio",
    "tipo": "passeio",
    "competicao": "Visita ao Museu do Inter, no Beira-Rio",
    "data": "2024-01-28",
    "hora": "",
    "local": "Estádio Beira-Rio",
    "estadio": "beira-rio",
    "cidade": "Porto Alegre",
    "uf": "RS",
    "pais": "BR",
    "ibge": 4314902,
    "lat": -30.06549,
    "lon": -51.23589,
    "setor": "Pulseira Museu Inter nº 00808",
    "valor": 10,
    "valorAte": 25,
    "moeda": "BRL",
    "estimado": "sim",
    "fonteValor": "Preço exato não encontrado. Em 2024 a meia-entrada ia de R$ 10 (só o museu) a R$ 25 (Visita Colorada, com o tour pelo estádio)",
    "imagem": "fotos/ingressos/beira-rio-tour-2024.webp",
    "programacao": [],
    "nota": "No dia seguinte ao tour na Arena do Grêmio."
  },
  {
    "id": "arena-gremio-tour-2024",
    "titulo": "Arena do Grêmio: Arena Tour + Museu",
    "tipo": "passeio",
    "competicao": "Combo Arena Tour + Museu",
    "data": "2024-01-27",
    "hora": "16:00",
    "local": "Arena do Grêmio",
    "estadio": "arena-do-gremio",
    "cidade": "Porto Alegre",
    "uf": "RS",
    "pais": "BR",
    "ibge": 4314902,
    "lat": -29.97394,
    "lon": -51.19503,
    "setor": "Meia-entrada, acesso pela rampa oeste",
    "valor": 24,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/arena-gremio-tour-2024.webp",
    "programacao": [],
    "nota": "O papel térmico apagou com o tempo; o ingresso foi refeito com os dados que ainda dava para ler."
  },
  {
    "id": "trem-corcovado-2023",
    "titulo": "Trem do Corcovado",
    "tipo": "passeio",
    "competicao": "Subida ao Cristo Redentor",
    "data": "2023-11-06",
    "hora": "09:40",
    "local": "Estação do Trem do Corcovado, Cosme Velho",
    "cidade": "Rio de Janeiro",
    "uf": "RJ",
    "pais": "BR",
    "ibge": 3304557,
    "lat": -22.9406,
    "lon": -43.196,
    "setor": "Estudante, compra pela internet",
    "valor": 85,
    "moeda": "BRL",
    "estimado": "sim",
    "fonteValor": "Preço de 2023 não encontrado. Em 2024 o ingresso de estudante na baixa temporada custava R$ 85",
    "imagem": "fotos/ingressos/trem-corcovado-2023.webp",
    "programacao": [],
    "nota": ""
  },
  {
    "id": "red-hot-chili-peppers-2023",
    "titulo": "Red Hot Chili Peppers",
    "tipo": "show",
    "competicao": "Unlimited Love Tour",
    "data": "2023-11-04",
    "hora": "20:30",
    "local": "Estádio Nilton Santos",
    "estadio": "nilton-santos",
    "cidade": "Rio de Janeiro",
    "uf": "RJ",
    "pais": "BR",
    "ibge": 3304557,
    "lat": -22.89322,
    "lon": -43.29218,
    "setor": "Pista, cadeira sul, meia-entrada",
    "valor": 264,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/red-hot-chili-peppers-2023.webp",
    "programacao": [
      {
        "palco": "Estádio",
        "hora": "15:00",
        "atracao": "Abertura dos portões"
      },
      {
        "palco": "Estádio",
        "hora": "Abertura",
        "atracao": "Irontom"
      },
      {
        "palco": "Estádio",
        "hora": "20:30",
        "atracao": "Red Hot Chili Peppers"
      }
    ],
    "nota": "Meia-entrada de R$ 240 mais R$ 24 de taxa de serviço. Primeiro show da turnê no Brasil."
  },
  {
    "id": "casa-do-povo-tour-2023",
    "titulo": "Tour Casa do Povo",
    "tipo": "passeio",
    "competicao": "Tour guiado pela Neo Química Arena",
    "data": "2023-07-28",
    "hora": "11:35",
    "local": "Neo Química Arena",
    "estadio": "neo-quimica-arena",
    "cidade": "São Paulo",
    "uf": "SP",
    "pais": "BR",
    "ibge": 3550308,
    "lat": -23.54531,
    "lon": -46.47428,
    "setor": "Tour guiado",
    "valor": 27.5,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/casa-do-povo-tour-2023.webp",
    "programacao": [],
    "nota": ""
  },
  {
    "id": "pinacoteca-2023",
    "titulo": "Pinacoteca de São Paulo",
    "tipo": "museu",
    "competicao": "Um museu, três prédios",
    "data": "2023-07-27",
    "hora": "10:00",
    "local": "Pinacoteca de São Paulo, Luz",
    "cidade": "São Paulo",
    "uf": "SP",
    "pais": "BR",
    "ibge": 3550308,
    "lat": -23.5342,
    "lon": -46.6339,
    "setor": "Meia-entrada",
    "valor": 17,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/pinacoteca-2023.webp",
    "programacao": [],
    "nota": "R$ 15 da meia-entrada mais R$ 2 de taxa de conveniência."
  },
  {
    "id": "coldplay-2023",
    "titulo": "Coldplay",
    "tipo": "show",
    "competicao": "Music of the Spheres World Tour",
    "data": "2023-03-13",
    "hora": "20:30",
    "local": "Estádio do Morumbi",
    "estadio": "morumbi",
    "cidade": "São Paulo",
    "uf": "SP",
    "pais": "BR",
    "ibge": 3550308,
    "lat": -23.60035,
    "lon": -46.72028,
    "setor": "Arquibancada, meia-entrada",
    "valor": 294,
    "moeda": "BRL",
    "imagem": "fotos/ingressos/coldplay-2023.webp",
    "programacao": [
      {
        "palco": "Estádio",
        "hora": "16:00",
        "atracao": "Abertura dos portões"
      },
      {
        "palco": "Estádio",
        "hora": "18:15",
        "atracao": "Elana Dara"
      },
      {
        "palco": "Estádio",
        "hora": "19:15",
        "atracao": "CHVRCHES"
      },
      {
        "palco": "Estádio",
        "hora": "20:30",
        "atracao": "Coldplay"
      }
    ],
    "nota": "Meia-entrada de R$ 245 mais R$ 49 de taxa de serviço."
  },
  {
    "id": "maracana-tour-2022",
    "titulo": "Tour do Maracanã",
    "tipo": "passeio",
    "competicao": "Tour pelos bastidores do estádio",
    "data": "2022-09-12",
    "hora": "",
    "local": "Maracanã",
    "estadio": "maracana",
    "cidade": "Rio de Janeiro",
    "uf": "RJ",
    "pais": "BR",
    "ibge": 3304557,
    "lat": -22.91216,
    "lon": -43.23016,
    "setor": "Localizador 0516YBJ287",
    "valor": 30,
    "valorAte": 60,
    "moeda": "BRL",
    "estimado": "sim",
    "fonteValor": "Preço exato não encontrado. Em 2021 e 2022 o tour custava R$ 30 (meia) e R$ 60 (inteira)",
    "imagem": "fotos/ingressos/maracana-tour-2022.webp",
    "programacao": [],
    "nota": "No mesmo dia do Bondinho do Pão de Açúcar."
  },
  {
    "id": "bondinho-pao-de-acucar-2022",
    "titulo": "Bondinho Pão de Açúcar",
    "tipo": "passeio",
    "competicao": "Bondinho Jovem, passeio completo (ida e volta)",
    "data": "2022-09-12",
    "hora": "15:25",
    "local": "Parque Bondinho Pão de Açúcar, Praia Vermelha",
    "cidade": "Rio de Janeiro",
    "uf": "RJ",
    "pais": "BR",
    "ibge": 3304557,
    "lat": -22.9556,
    "lon": -43.165,
    "setor": "Bondinho Jovem (meia-entrada)",
    "valor": 65,
    "moeda": "BRL",
    "estimado": "sim",
    "fonteValor": "Preço exato não encontrado. Em julho de 2022 a meia-entrada do Bilhete Bondinho custava R$ 65",
    "imagem": "fotos/ingressos/bondinho-pao-de-acucar-2022.webp",
    "programacao": [],
    "nota": ""
  }
];
