/* Lugares por onde passei. Pode editar aqui ou pelo painel (painel.html).
   municipios: cidades do Brasil pelo código do IBGE. tipo: "morei", "visitei" ou "passei".
   paises: países visitados (código de 2 letras). O Brasil entra sozinho.
   exterior: cidades fora do Brasil, com latitude e longitude.
   queroIr: países que quero conhecer. */
window.THIGAS_DADOS = window.THIGAS_DADOS || {};
THIGAS_DADOS.lugares = {
  "municipios": [
    { "ibge": 3106200, "nome": "Belo Horizonte", "uf": "MG", "tipo": "morei", "nota": "Onde moro hoje." },
    { "ibge": 3131703, "nome": "Itabira", "uf": "MG", "tipo": "morei", "nota": "Minha cidade." },
    { "ibge": 3202405, "nome": "Guarapari", "uf": "ES", "tipo": "visitei" },
    { "ibge": 3204203, "nome": "Piúma", "uf": "ES", "tipo": "visitei" },
    { "ibge": 3200409, "nome": "Anchieta", "uf": "ES", "tipo": "visitei", "nota": "Iriri, distrito de Anchieta." },
    { "ibge": 3123908, "nome": "Entre Rios de Minas", "uf": "MG", "tipo": "visitei" },
    { "ibge": 3136207, "nome": "João Monlevade", "uf": "MG", "tipo": "visitei" },
    { "ibge": 3146107, "nome": "Ouro Preto", "uf": "MG", "tipo": "visitei" },
    { "ibge": 3140001, "nome": "Mariana", "uf": "MG", "tipo": "visitei" },
    { "ibge": 3127701, "nome": "Governador Valadares", "uf": "MG", "tipo": "visitei" },
    { "ibge": 3157203, "nome": "Santa Bárbara", "uf": "MG", "tipo": "visitei" },
    { "ibge": 3106705, "nome": "Betim", "uf": "MG", "tipo": "visitei" },
    { "ibge": 3548500, "nome": "Santos", "uf": "SP", "tipo": "visitei" },
    { "ibge": 3550308, "nome": "São Paulo", "uf": "SP", "tipo": "visitei" },
    { "ibge": 3300258, "nome": "Arraial do Cabo", "uf": "RJ", "tipo": "visitei" },
    { "ibge": 3300704, "nome": "Cabo Frio", "uf": "RJ", "tipo": "visitei" },
    { "ibge": 3300233, "nome": "Armação dos Búzios", "uf": "RJ", "tipo": "visitei", "nota": "Búzios." },
    { "ibge": 3304557, "nome": "Rio de Janeiro", "uf": "RJ", "tipo": "visitei" },
    { "ibge": 3304904, "nome": "São Gonçalo", "uf": "RJ", "tipo": "visitei" },
    { "ibge": 4314902, "nome": "Porto Alegre", "uf": "RS", "tipo": "visitei" },
    { "ibge": 4304408, "nome": "Canela", "uf": "RS", "tipo": "visitei" },
    { "ibge": 4309100, "nome": "Gramado", "uf": "RS", "tipo": "visitei" },
    { "ibge": 4108304, "nome": "Foz do Iguaçu", "uf": "PR", "tipo": "visitei" },
    { "ibge": 4212502, "nome": "Penha", "uf": "SC", "tipo": "visitei" },
    { "ibge": 4205407, "nome": "Florianópolis", "uf": "SC", "tipo": "visitei" },
    { "ibge": 4202008, "nome": "Balneário Camboriú", "uf": "SC", "tipo": "visitei" },
    { "ibge": 5208707, "nome": "Goiânia", "uf": "GO", "tipo": "visitei" },
    { "ibge": 5204508, "nome": "Caldas Novas", "uf": "GO", "tipo": "visitei" },
    { "ibge": 5300108, "nome": "Brasília", "uf": "DF", "tipo": "visitei" },
    { "ibge": 2925303, "nome": "Porto Seguro", "uf": "BA", "tipo": "visitei", "nota": "Inclui Trancoso, Caraíva e Arraial d'Ajuda." },
    { "ibge": 2927408, "nome": "Salvador", "uf": "BA", "tipo": "visitei" },
    { "ibge": 2704500, "nome": "Maragogi", "uf": "AL", "tipo": "visitei" },
    { "ibge": 2704302, "nome": "Maceió", "uf": "AL", "tipo": "visitei" },
    { "ibge": 2707107, "nome": "Piranhas", "uf": "AL", "tipo": "visitei" },
    { "ibge": 2607208, "nome": "Ipojuca", "uf": "PE", "tipo": "visitei", "nota": "Porto de Galinhas." },
    { "ibge": 2304400, "nome": "Fortaleza", "uf": "CE", "tipo": "visitei" },
    { "ibge": 2408102, "nome": "Natal", "uf": "RN", "tipo": "visitei" },
    { "ibge": 2507507, "nome": "João Pessoa", "uf": "PB", "tipo": "visitei" },
    { "ibge": 2504603, "nome": "Conde", "uf": "PB", "tipo": "visitei" },
    { "ibge": 2800308, "nome": "Aracaju", "uf": "SE", "tipo": "visitei" },
    { "ibge": 3158003, "nome": "Santa Maria de Itabira", "uf": "MG", "tipo": "visitei" },
    { "ibge": 2303501, "nome": "Cascavel", "uf": "CE", "tipo": "visitei" }
  ],
  "paises": [
    { "pais": "AR", "ano": "2026" },
    { "pais": "UY", "ano": "2026" },
    { "pais": "PY", "ano": "2024" },
    { "pais": "BO", "ano": "2026" },
    { "pais": "CO", "ano": "2026" },
    { "pais": "DO", "ano": "2024" }
  ],
  "exterior": [
    { "nome": "Buenos Aires", "pais": "AR", "lat": -34.613, "lon": -58.377, "ano": "2026" },
    { "nome": "Tigre", "pais": "AR", "lat": -34.426, "lon": -58.5797, "ano": "2026" },
    { "nome": "Montevidéu", "pais": "UY", "lat": -34.9011, "lon": -56.1645, "ano": "2026" },
    { "nome": "Punta del Este", "pais": "UY", "lat": -34.962, "lon": -54.941, "ano": "2026" },
    { "nome": "Assunção", "pais": "PY", "lat": -25.2637, "lon": -57.5759, "ano": "2024" },
    { "nome": "La Paz", "pais": "BO", "lat": -16.4955, "lon": -68.1336, "ano": "2026" },
    { "nome": "Uyuni", "pais": "BO", "lat": -20.4604, "lon": -66.8261, "ano": "2026" },
    { "nome": "Santo Domingo", "pais": "DO", "lat": 18.4861, "lon": -69.9312, "ano": "2024" }
  ],
  "queroIr": []
};
