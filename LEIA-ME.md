# Thigas Trip

Site de viagens que funciona inteiro a partir desta pasta: sem banco de dados, sem PHP e sem internet. Os textos, os lugares visitados, as fotos, os mapas e até as fontes ficam aqui dentro. Se a pasta estiver salva, o site está salvo.

## Abrir o site

Dê dois cliques em `index.html`, ou coloque a pasta dentro do `htdocs` do XAMPP, ligue o Apache e acesse http://localhost/thigastrip/. Funciona no Chrome, Edge, Firefox e Safari, inclusive offline. Não precisa de PHP nem de MySQL.

Se depois de trocar a pasta alguma imagem continuar antiga (como aconteceu com o ingresso do Argentinos), é o navegador mostrando a cópia que guardou. Aperte Ctrl+F5 na página. Os arquivos do site já levam um número de versão no endereço para isso não se repetir.

## Página inicial: o mapa de raspar

A página inicial é um mapa de raspar, com as cores do próprio site, na projeção dos pôsteres de parede. Os países onde você ainda não foi ficam cobertos de um marrom claro e fosco, sem brilho, como a tinta de uma raspadinha, e os que já visitou aparecem raspados, cada um de uma cor (vizinhos nunca ficam com cores parecidas). No Brasil, cada estado visitado é raspado separadamente, em tons de verde. A Groenlândia fica em azul gelo e os países da lista de desejos ganham um contorno tracejado.

Quando o mapa aparece na tela, os países visitados são raspados um por um. O botão **Raspar de novo** repete a animação. Embaixo do mapa ficam as bandeiras: os 195 países (os 193 da ONU, mais Vaticano e Palestina) separados por continente, e as dos 27 estados no quadro "Estados brasileiros". As bandeiras dos lugares visitados aparecem; as outras continuam cobertas.

Clicar num país ou estado raspado, no mapa ou na bandeira, abre uma janela com as cidades, os pontos turísticos, os estádios e os ingressos dali. Nada disso precisa de cadastro novo: o mapa usa os mesmos dados do painel.

O mapa é desenhado em canvas e usa versões leves dos mapas (`geo/mundo-leve.js` e `geo/estados-br.js`), por isso a página abre rápido e a raspagem não trava.

Lista de desejos, estádios, pontos turísticos e ingressos ficam cada um na sua aba. O botão Meu passaporte, embaixo do mapa de raspar, abre o Passaporte, e o botão Retrospectiva abre o resumo de cada ano. O mapa detalhado, com os municípios pintados de verde, continua na aba Mapa.

## Aba Mapa

A aba Mapa é o mapa detalhado: abre no Brasil, com os estados onde você esteve em verde claro e cada município visitado marcado com um ponto verde (ao aproximar, o próprio município aparece pintado). O botão Mundo troca para o mapa-múndi, na mesma projeção do mapa de raspar da página inicial. Em cima do mapa ficam o nome do lugar e os números dele; embaixo, a legenda, com botões para mostrar ou esconder pontos turísticos, estádios, cidades no exterior e as rotas. As rotas são linhas de Belo Horizonte até cada cidade onde você esteve; embaixo do mapa aparecem os quilômetros em linha reta, indo e voltando, a cidade mais longe e quantas voltas na Terra isso dá.

Abaixo do mapa aparece a lista do que está na tela: os estados (ou os países) com a bandeira; ao escolher um estado, os municípios, com o ano da visita, os pontos turísticos e os estádios e ingressos dali. Clicar num município aproxima o mapa nele, e clicar num ponto ou ingresso abre os detalhes na mesma página. O endereço guarda onde você está (por exemplo `mapa.html#brasil/BA` ou `mapa.html#mundo/AR`).

## Paisagens do topo das páginas

Cada página abre com uma paisagem em tons de nascer do sol (pasta `fotos/fundos/`): a barraca aberta para as montanhas na página inicial, serras com névoa no mapa, os balões subindo sobre os vales na Lista de desejos, o mar de nuvens visto da janela do avião no Passaporte, o estádio aceso ao entardecer, o lago no pôr do sol nos pontos turísticos, o festival com varal de luzes nos eventos e a barraca no alto da pedra no Sobre. Foram pintadas por código, porque aqui não havia gerador de imagens por IA.

Para trocar por imagens de IA mais realistas, gere com um destes pedidos (em inglês funcionam melhor), salve como `.jpg` com o mesmo nome em `fotos/fundos/` e recarregue a página. Formato largo, 16:9, pelo menos 2400 x 1350.

- **inicio.jpg**: `view from inside an orange camping tent at sunrise, open door framing misty layered mountains, golden sun low on the horizon, green grass in the foreground, warm orange and peach tones, soft haze, cinematic photo`
- **mapa.jpg**: `aerial view of layered misty mountain ridges at sunrise, golden light, peach sky, blue-gray haze in the valleys, warm cinematic photo`
- **desejos.jpg**: `hot air balloons rising over layered misty valleys at sunrise, one large striped red and mustard balloon close, peach and rose sky, golden grass in the foreground, cinematic photo`
- **passaporte.jpg**: `view from an airplane window over a sea of clouds at sunrise, mountain peaks above the clouds, airplane wing in the foreground, warm peach and gold tones, cinematic photo`
- **estadios.jpg**: `football stadium with floodlights on in a valley at dusk, warm orange and purple sky, distant hills, city lights, cinematic photo`
- **pontos.jpg**: `calm mountain lake at golden hour, reflection of misty mountains, reeds and a small wooden pier, warm peach and gold tones, cinematic photo`
- **ingressos.jpg**: `outdoor music festival at sunset, stage lights beaming into the sky, string lights over the crowd silhouettes, warm amber and violet tones, cinematic photo`
- **sobre.jpg**: `small glowing tent on a rocky summit above a sea of clouds at sunrise, golden light, warm peach tones, cinematic photo`

Se preferir outro nome de arquivo, mude o caminho no painel, em Textos do site.

## Ingressos

Todos os ingressos ficam em `fotos/ingressos/`, um por evento e só o seu. Eles seguem o visual real de cada um:

- Argentinos Juniors x River: recriado reto a partir da foto, com o mesmo layout. Os escudos, o logo da LPF e o escudo do River foram tirados do próprio ingresso e endireitados um por um. O QR foi refeito a partir do link que ele guarda.
- Rock in Rio, Libertad x Sol de América e MASP: os passes da carteira do celular, recortados (sem a parte do QR vencido).
- Beto Carrero: o voucher real, sem a linha do documento.
- Allianz Parque, Museu do Ipiranga, Museu do Futebol e Mané Garrincha: o ingresso do Sympla montado na horizontal, com o banner real do evento e os dados do pedido (sem o e-mail).
- Tour do River, Tango Porteño e Danubio x Boston River: montados a partir dos comprovantes, no mesmo estilo de cada um, só com o seu ingresso e sem documento, telefone ou e-mail. O escudo do River veio do ingresso do Argentinos x River. O ingresso da RedTickets (Danubio) não tem escudos, então ficou só com a marca da RedTickets.
- Valeriodoce x Democrata, Casa do Povo, Pinacoteca, Coldplay e Red Hot Chili Peppers: os ingressos reais, recortados. O CPF foi apagado e, nos dois shows da Eventim, saiu o nome e o CPF de quem comprou. Do Red Hot ficou só um dos dois ingressos.
- Libertad x Sol de América: agora é o e-ticket da Red UTS, com o valor exato (₲ 20.000) e os escudos do banner do próprio ingresso. Saiu o número do documento que vinha antes do nome.
- Arena do Grêmio: o papel térmico estava quase apagado, então o ingresso foi refeito no mesmo layout da LessClick, com tudo o que ainda dava para ler (data, setor, acesso, preço, localizador e código de acesso).
- Trem do Corcovado e Bondinho Pão de Açúcar: as fotos dos bilhetes de papel, endireitadas e com a sombra tirada.
- Museu do Inter: a pulseira verde, endireitada e recortada.
- Tour do Maracanã, Fluminense x Volta Redonda, Congresso Nacional, STF e Vinícola Jolimont: só havia e-mail ou voucher, então os ingressos foram montados com os dados deles e os logos que vieram nos próprios e-mails (Maracanã Tour, Futebolcard e os escudos de Fluminense e Volta Redonda, foto do Congresso, Jolimont). Nenhum leva CPF, telefone ou e-mail. Da Jolimont, só o seu voucher.

Cada evento mostra o valor na moeda do lugar e, ao lado, em reais pelo câmbio do dia (o câmbio usado aparece nos detalhes). Quando o preço exato não foi achado, o valor aparece como faixa e com a etiqueta "estimado", com a fonte nos detalhes: é o caso do Beto Carrero, do tour do Maracanã, do Bondinho, do Trem do Corcovado e do Museu do Inter. As visitas ao Congresso e ao STF aparecem como Gratuito. Nos shows e na Pinacoteca o valor é o que você pagou, com a taxa (a meia e a taxa aparecem separadas na nota).

## Estádios

Cada estádio tem a planta vista de cima em `fotos/estadios/`, desenhada com o contorno real do estádio e do campo no OpenStreetMap (© colaboradores do OpenStreetMap, licença ODbL). São 20: além dos sete de antes, Maracanã, MorumBIS, Nilton Santos, Neo Química Arena, Arena do Grêmio, Beira-Rio, La Bombonera, Mineirão, Independência, Almeidão, Vila Belmiro, São Januário e o Israel Pinheiro, em Itabira, em vermelho como o Valeriodoce. No Maracanã ficaram de fora as rampas de acesso, para a planta mostrar só o anel do estádio. As arquibancadas ficam na cor do time da casa e o campo leva as marcações oficiais. Para um estádio novo, dá para colocar uma foto no painel no lugar do desenho.

Embaixo dos estádios fica Na arquibancada: jogos vistos, gols, média por jogo, viradas, o retrospecto do Atlético-MG com você no estádio (vitórias, empates, derrotas e se você é pé-quente), quem você mais viu marcar, o placar mais comum e o jogo com mais gols. Tudo sai dos ingressos de jogo: o placar do campo Placar e os gols das linhas "Gol do ...: Jogador (1 x 0)" da programação. O time do retrospecto vem de `dados/site.js` (campo `time`).

## Pontos turísticos

A aba é o catálogo inteiro das suas listas: 817 lugares, os pontos de cada estado do Brasil e os do mundo, país por país (os 194 países da lista, além do Brasil). Os que você marcou como "já fui" estão raspados, com o ano; o resto está coberto.

Dos 54 lugares dos roteiros e das listas de viagem (Brasília, Cartagena, Bolívia, Assunção, Montevidéu, Punta del Este e Buenos Aires), só o Palácio do Planalto, a Laguna Colorada, as Lagoas Cañapa, Hedionda e Honda e a Casa Rosada estão na aba. Os outros 50 ficam fora dela (`"naAba": false` em `dados/pontos.js`). Eles contam como visitados e aparecem em "Também passei por" na janela do país ou do estado, na página inicial e na aba Mapa. Para levar um deles para a aba, abra o ponto no painel e mude "Aparece na aba Pontos turísticos?" para Sim.

A aba separa o Brasil por região e estado, e o mundo por continente e país, cada um com a bandeira e a conta de quantos já foram raspados.

305 lugares têm desenho próprio, feito para cada um, em `fotos/pontos/silhuetas/`: todos os visitados da aba e os dos roteiros de 2024 e 2026, todos os pontos do Brasil (por exemplo, a Pirâmide de São Thomé das Letras com a casa de pedra e a rampa, o Caraça com o lobo-guará, a Maria Fumaça de Tiradentes e o Olho do Museu Oscar Niemeyer) e os marcos mais conhecidos do mundo (Moais, Golden Gate, Torre de Pisa, Santa Sofia, Burj Khalifa, Uluru, os torii de Kyoto e outros). Os 552 restantes, lugares menos conhecidos de fora, usam uma cena do catálogo, em `fotos/pontos/catalogo/`, escolhida pelo tipo de lugar (praia, vulcão, castelo, templo, deserto e assim por diante). Quando você for a um deles, a cena pode ser trocada por um desenho próprio ou por uma foto sua.

Da lista antiga saíram os pontos que não estavam nas suas listas (Geoglifos do Acre, Ponte Hercílio Luz, Forte dos Reis Magos e Torres del Paine). Ficaram o Acatenango, que você pediu à parte, e Igreja da Pampulha, Museu do Ipiranga e Museu do Futebol, que você já tinha visitado.

Cada ponto tem uma situação:

- **Já fui**: aparece raspado, em cores, e pinta o mapa.
- **Quero ir**: fica coberto, com a etiqueta Quero ir, e marca o país na lista de desejos.
- **Ainda não fui**: fica coberto, como a tinta da raspadinha. Passe o mouse para espiar o desenho.

Para marcar que foi a um lugar, troque a situação dele no painel para Já fui e, se quiser, coloque a data. Se tiver uma foto sua, ela entra no lugar do desenho. Os ingressos ficam só na aba Ingressos.

## Lista de desejos

A aba Desejos guarda o que você viu no TikTok, no YouTube, no Instagram ou em qualquer site e quer viver um dia, separado por destino: um quadro por país (no Brasil, por estado). Cada achado tem o link, o tipo (para ver, para comer, para fazer, onde ficar ou dica), o lugar exato e o motivo de ter guardado. Clicar na capa abre o vídeo; clicar no título abre os detalhes.

Cada destino junta também os pontos do catálogo que você ainda não conhece ali e os ingressos já comprados para lá, se houver. O botão Planejar abre tudo do destino numa janela só, separado por tipo, e Copiar a lista copia em texto, com os links, para colar no WhatsApp ou nas notas do celular. Países com achados entram na lista de desejos do mapa (o dourado listrado).

Para guardar um achado: copie o link do vídeo, abra o painel na aba Lista de desejos (o botão Abrir o painel da página já leva para lá), clique em Novo achado, cole o link e escolha o destino e o tipo. O painel reconhece se é TikTok, YouTube ou Instagram e, no YouTube e no TikTok, tenta puxar o título e quem postou. Os vídeos do YouTube mostram a capa sozinhos; nos do TikTok e do Instagram, a capa é o desenho do lugar, a menos que você coloque um print. Quando fizer, marque Já fiz: o achado fica com a etiqueta e sai da lista copiada.

Preço das passagens: o monitor de passagens (github.com/thiagosql/monitor-passagens) lê a lista de desejos do site, acompanha o preço de ida e volta saindo de BH para o aeroporto de cada destino e o site mostra o menor preço no quadro do destino, com as datas e o link do Google Flights. O aeroporto sai da cidade, do estado ou do país, pela tabela `geo/aeroportos.js` (Barreirinhas usa São Luís, SLZ); no painel dá para escrever outro no campo Aeroporto. Para receber alerta no Telegram quando baixar de um valor, preencha Avisar no Telegram abaixo de. Sem isso, o preço só aparece no site.

Os três achados que vêm no site (Atitlán, Havana e Lençóis) são exemplos, com links de busca, só para mostrar como fica. Eles saem com Apagar exemplos no painel.

## Passaporte

O Passaporte (que substituiu Roteiros; abra pelo botão Meu passaporte na página inicial) tem um carimbo de tinta para cada país visitado, na ordem em que foram carimbados, e um carimbo de correio para cada estado do Brasil, com quantas cidades você conhece em cada um. Clicar num carimbo abre o lugar na aba Mapa. Mais embaixo ficam os próximos carimbos (viagens com ingresso já comprado), a lista de desejos e as anotações: o primeiro carimbo de fora, o lugar mais longe de Belo Horizonte, o ano mais viajado e quantos estados faltam para a meta dos 27. Tudo sai sozinho dos lugares, pontos e ingressos. As viagens escritas no painel (com texto, dias e fotos) aparecem no fim da aba. O endereço antigo, `viagens.html`, leva para lá.

## Retrospectiva

A página Retrospectiva (`retrospectiva.html`, pelo botão na página inicial ou pelo Passaporte) mostra cada ano: países, estados, destinos e lugares visitados, jogos, shows, tours, quilômetros em linha reta, as primeiras vezes (bandeiras e estádios novos), o mapa do ano com as rotas saindo de BH, tudo mês a mês, os destaques (o lugar mais longe, o mês mais cheio, o ingresso mais caro, o total dos ingressos, a comparação com o ano anterior) e o resumo de arquibancada do ano. Sai das datas dos ingressos, dos pontos e das cidades; o que não tem dia certo fica em Sem data exata.

## Bot do Telegram

Mande para o bot um link e o destino, e ele guarda na lista de desejos:

```
https://vm.tiktok.com/xxxx Cusco, Peru
https://youtu.be/xxxx comer Lima, Peru | ceviche no mercado
```

O tipo (ver, comer, fazer, ficar ou dica) vem antes do destino e a nota depois da barra. No Brasil, use Cidade, UF; só o país ou o estado também vale. Uma foto com o link e o destino na legenda vira a capa. Do YouTube e do TikTok ele puxa o título e, do TikTok, a capa. Respondendo à mensagem dele sobre um achado, dá para trocar o destino, o tipo, marcar "feito" ou "apagar".

Outros comandos: `/fui Cristo Redentor` (com data: `/fui MASP, 10/03/2026`) marca um ponto como visitado; se o lugar não estiver no catálogo, `/fui Nome, Cidade, UF` cria um, fora da aba Pontos turísticos. `/cidade Ouro Preto, MG` pinta uma cidade no mapa (fora do Brasil: `/cidade Lima, Peru`). `/desfazer` desfaz a última mudança. `/ajuda` mostra tudo.

Ele roda no GitHub Actions a cada 10 minutos (`.github/workflows/telegram.yml` e `bot/telegram_bot.py`): lê as mensagens, grava em `dados/` e `fotos/`, faz o commit, publica o site e responde. Só obedece ao seu chat (o Secret `TELEGRAM_CHAT_ID`). O GitHub atrasa os agendamentos, então a resposta leva de 10 a 20 minutos; para rodar na hora, abra Actions > Bot do Telegram > Run workflow. Se o repositório ficar 60 dias sem nenhum commit, o GitHub desliga o agendamento; é só reativar em Actions.

Como o bot grava direto no GitHub, antes de editar no painel abra a aba Publicar e backups e clique em Comparar com o GitHub para trazer o que ele mudou.

## Viagens compradas para depois

Um ingresso com data depois de hoje é uma viagem que ainda vai acontecer. Hoje não há nenhum (o do Lago Atitlán foi tirado do site). Se você cadastrar um, ele aparece em Próximas viagens, no alto da aba Ingressos, com a etiqueta Próxima viagem, no quadro do destino na Lista de desejos e como próximo carimbo no Passaporte, mas não pinta o mapa nem conta como visita. No dia seguinte à data, ele passa sozinho para os guardados e o país é carimbado.

## Navegação

Clicar num ingresso, estádio, ponto turístico, próximo carimbo ou viagem abre os detalhes ali mesmo, numa janela, sem trocar de página. Dentro da janela, os nomes sublinhados abrem o item ligado (por exemplo, o estádio de um jogo) e o botão Voltar retorna. Só o menu do topo leva para outra página.

## Editar (pintar o mapa e cadastrar as coisas)

1. Abra `painel.html` no **Chrome** ou no **Edge**.
2. Clique em **Conectar a pasta do site** e escolha esta pasta (a que tem o `index.html`). O navegador pede permissão uma vez.
3. Na aba **Mapa e lugares**, escolha o pincel (Visitei, Morei, Passei ou Apagar) e clique nos municípios. Clicar de novo com o mesmo pincel apaga. No mapa do mundo, clicar num país marca ou desmarca.
4. Nas outras abas você cadastra estádios, pontos turísticos, eventos, viagens, a lista de desejos e os textos do site. Em cada evento dá para guardar a imagem do ingresso, o valor (na moeda do lugar e em reais) e o que teve no dia: o line-up por palco, no caso de shows e festivais, ou os gols, no caso de jogos. As fotos escolhidas no painel são copiadas sozinhas para a pasta `fotos/` (fotos muito grandes são reduzidas para 2000 px).
5. Clique em **Salvar no site** (ou Ctrl+S). Depois é só recarregar as páginas.

No Firefox e no Safari o painel não consegue gravar direto na pasta: ao salvar, ele baixa os arquivos `.js` e você coloca no lugar dos antigos, dentro de `dados/`.

Também dá para editar à mão: cada arquivo de `dados/` tem um comentário no topo explicando os campos.

### Publicar e backups

A aba **Publicar e backups** do painel compara a pasta do site com o GitHub e mostra só o que mudou de cada lado: o que você editou aqui vai para lá, o que o bot do Telegram salvou lá vem para cá. Quando o mesmo arquivo de `dados/` mudou dos dois lados, Juntar os dois mantém as duas mudanças (se o mesmo campo mudou nos dois, fica o daqui). Com um token do GitHub guardado na aba, o envio vira um commit direto; sem token, o painel traz o que mudou lá e monta um zip para você subir pelo site do GitHub.

O token é um fine-grained personal access token só do repositório `thigastrip`, com Contents: Read and write (e Workflows: Read and write, se quiser enviar arquivos de `.github/workflows`). Ele fica guardado só neste navegador; o botão Esquecer o token apaga.

Backups: toda vez que você salva, o painel guarda uma cópia de todos os dados em `backups/dados-AAAA-MM-DD_HH-MM-SS.json` e mantém os 40 mais novos. Na mesma aba dá para fazer um backup na hora, baixar ou restaurar um deles (antes de restaurar, o estado atual também vira backup). A pasta `backups` não vai para o GitHub.

## O que pinta o mapa

- Os municípios marcados no painel (`dados/lugares.js`).
- Estádios, pontos turísticos (com situação "Já fui") e ingressos que tenham cidade no Brasil.
- Países: os marcados no painel, mais qualquer país que tenha cidade, ponto, estádio ou ingresso cadastrado.

Na aba Mapa, os três tons de verde são Morei, Visitei e Passei e o dourado listrado é a lista de desejos. Na página inicial, o mesmo conteúdo vira o mapa de raspar.

## Conteúdo de exemplo

Os únicos exemplos são os três achados da Lista de desejos. Se algum item tiver a etiqueta "exemplo", ele não pinta o mapa e sai com **Apagar exemplos** no painel.

O que já está de verdade: Belo Horizonte e Itabira, mais as cidades da lista que você mandou em dezembro (Iriri entra como Anchieta e Trancoso, Caraíva e Arraial d'Ajuda como Porto Seguro); Argentina, Uruguai, Paraguai, Bolívia, Colômbia e República Dominicana; Buenos Aires, Tigre, Montevidéu, Punta del Este, Assunção, La Paz, Uyuni e Santo Domingo; Cuba e Porto Rico na lista de desejos; o texto do Sobre do site antigo; 50 ingressos, de 2021 a 2026; 21 estádios, com a Arena MRV; e os 867 pontos, 139 deles já visitados (89 na aba Pontos turísticos e 50 fora dela). Ao todo, 17 estados e 50 cidades pintados no mapa do Brasil.

## Fontes e visual

O site usa só a Montserrat (pasta `assets/fontes/`), com a barra branca no topo e o título centralizado sobre a paisagem.

## Pastas

```
index.html, mapa.html, desejos.html, passaporte.html, estadios.html, pontos.html, ingressos.html (eventos), sobre.html
painel.html        painel de edição (só funciona no seu computador)
dados/             seus dados (é isto que importa guardar)
fotos/             ingressos, paisagens do topo, plantas dos estádios, desenhos dos pontos (silhuetas e catalogo) e fotos de viagens
geo/               mapas do mundo e dos municípios do Brasil
assets/            estilos, scripts, fontes, bandeiras e bibliotecas
bot/               o bot do Telegram
.github/workflows/ o bot (telegram.yml) e a publicação do site (site.yml), no GitHub Actions
backups/           cópias dos dados feitas pelo painel (fica só no seu computador)
```

## Publicar no GitHub Pages (de graça)

O site está em `https://thiagosql.github.io/thigastrip/`, no repositório público `thiagosql/thigastrip`. Na conta gratuita o repositório precisa ser público: qualquer pessoa vê os arquivos, inclusive os de `dados/` e as imagens dos ingressos.

A publicação é feita pelo GitHub Actions (`.github/workflows/site.yml`): a cada mudança na `main` (pelo site do GitHub, pelo painel ou pelo bot) o site é publicado de novo em um ou dois minutos. Para isso, em Settings > Pages, o Source precisa estar em GitHub Actions.

Para atualizar: edite no painel, salve e use a aba Publicar e backups. Também dá para subir arquivos pelo site do GitHub (Add file > Upload files), arrastando as pastas; arquivos que começam com ponto e a pasta `.github` precisam ser criados por Add file > Create new file.

Publicado, o `painel.html` fica visível, mas não consegue alterar nada: as edições continuam sendo feitas no seu computador.

## Fontes dos mapas

- Municípios e estados: malha do IBGE (projeto geodata-br), simplificada. Nomes e coordenadas das sedes: lista de municípios do IBGE (5.571). Sete municípios criados depois da malha (como Pescaria Brava e Boa Esperança do Norte) aparecem como ponto no mapa.
- Países: Natural Earth 1:50m (pacote world-atlas).
- Cidades do mundo para a busca do painel: GeoNames.
- Plantas dos estádios: OpenStreetMap (ODbL).
- Bandeiras dos países: flag-icons (licença MIT). Bandeiras dos estados: flags-brasil (licença MIT, imagens do Wikimedia Commons).
- Lista dos países e continentes: world-countries (licença ODbL).
