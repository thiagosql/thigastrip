#!/usr/bin/env python3
"""Bot do Telegram que atualiza o Thigas Trip.

Roda no GitHub Actions (.github/workflows/telegram.yml) a cada 10 minutos, em duas etapas:

    python bot/telegram_bot.py processar PASTA   lê as mensagens novas, muda os arquivos de dados/ e fotos/
                                                 e deixa em PASTA as respostas e a mensagem do commit
    (o workflow faz o commit e o push)
    python bot/telegram_bot.py confirmar PASTA   se o push deu certo, marca as mensagens como lidas e responde;
                                                 se não deu, avisa e deixa as mensagens para a próxima rodada

O que dá para mandar (só do seu chat, o TELEGRAM_CHAT_ID; o resto é ignorado):
    um link + destino               novo achado na lista de desejos
        https://vm.tiktok.com/xxx Cusco, Peru
        https://youtu.be/xxx comer Lima, Peru | ceviche no mercado
    uma foto com o link e o destino na legenda: a foto vira a capa do achado
    /fui Cristo Redentor            marca um ponto turístico como visitado (/fui MASP, 10/03/2026)
    /cidade Ouro Preto, MG          marca uma cidade no mapa (/cidade Lima, Peru, 2026)
    /desfazer                       desfaz a última mudança feita pelo bot
    /ajuda                          mostra os comandos
Respondendo a uma mensagem do bot sobre um achado: um novo destino, um tipo (comer...), "feito" ou "apagar".

Só usa a biblioteca padrão do Python. Credenciais nas variáveis TELEGRAM_TOKEN e TELEGRAM_CHAT_ID
(Secrets do repositório). O token nunca aparece nos logs.
"""

import datetime
import json
import os
import random
import re
import string
import subprocess
import sys
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

try:
    from zoneinfo import ZoneInfo
    FUSO = ZoneInfo("America/Sao_Paulo")
except Exception:  # sem tzdata: usa UTC-3 fixo
    FUSO = datetime.timezone(datetime.timedelta(hours=-3))

RAIZ = Path(__file__).resolve().parent.parent
TELEGRAM = "https://api.telegram.org/bot{token}/{metodo}"
TELEGRAM_ARQUIVO = "https://api.telegram.org/file/bot{token}/{caminho}"
AGENTE = "Mozilla/5.0 (thigastrip-bot)"

TIPOS = {"ver": "Para ver", "comer": "Para comer", "fazer": "Para fazer", "ficar": "Onde ficar", "dica": "Dica"}
SINONIMOS_TIPO = {
    "ver": "ver", "visitar": "ver", "conhecer": "ver", "lugar": "ver", "mirante": "ver",
    "comer": "comer", "comida": "comer", "restaurante": "comer", "bar": "comer", "beber": "comer", "cafe": "comer",
    "fazer": "fazer", "passeio": "fazer", "trilha": "fazer", "role": "fazer", "atividade": "fazer", "experiencia": "fazer",
    "ficar": "ficar", "hotel": "ficar", "hostel": "ficar", "pousada": "ficar", "hospedagem": "ficar", "airbnb": "ficar",
    "dica": "dica", "dicas": "dica",
}
UFS = {
    "RO": (11, "Rondônia"), "AC": (12, "Acre"), "AM": (13, "Amazonas"), "RR": (14, "Roraima"), "PA": (15, "Pará"),
    "AP": (16, "Amapá"), "TO": (17, "Tocantins"), "MA": (21, "Maranhão"), "PI": (22, "Piauí"), "CE": (23, "Ceará"),
    "RN": (24, "Rio Grande do Norte"), "PB": (25, "Paraíba"), "PE": (26, "Pernambuco"), "AL": (27, "Alagoas"),
    "SE": (28, "Sergipe"), "BA": (29, "Bahia"), "MG": (31, "Minas Gerais"), "ES": (32, "Espírito Santo"),
    "RJ": (33, "Rio de Janeiro"), "SP": (35, "São Paulo"), "PR": (41, "Paraná"), "SC": (42, "Santa Catarina"),
    "RS": (43, "Rio Grande do Sul"), "MS": (50, "Mato Grosso do Sul"), "MT": (51, "Mato Grosso"), "GO": (52, "Goiás"),
    "DF": (53, "Distrito Federal"),
}
UF_POR_CODIGO = {cod: uf for uf, (cod, _) in UFS.items()}
ALIAS_PAISES = {
    "eua": "US", "usa": "US", "estados unidos": "US", "estados unidos da america": "US", "inglaterra": "GB", "escocia": "GB",
    "reino unido": "GB", "pais de gales": "GB", "holanda": "NL", "paises baixos": "NL", "coreia": "KR", "coreia do sul": "KR",
    "russia": "RU", "tchequia": "CZ", "republica tcheca": "CZ", "emirados": "AE", "emirados arabes": "AE",
    "porto rico": "PR", "aruba": "AW", "curacao": "CW", "hong kong": "HK", "macau": "MO", "taiwan": "TW",
    "groenlandia": "GL", "polinesia francesa": "PF", "guiana francesa": "GF", "martinica": "MQ", "guadalupe": "GP",
    "ilhas cayman": "KY", "bermudas": "BM", "palestina": "PS", "vaticano": "VA", "bolivia": "BO", "peru": "PE",
}
# nomes em português das cidades grandes -> como estão na lista de cidades do mundo (GeoNames)
ALIAS_CIDADES = {
    "lisboa": "lisbon", "londres": "london", "roma": "rome", "milao": "milan", "veneza": "venice", "florenca": "florence",
    "napoles": "naples", "madri": "madrid", "sevilha": "seville", "nova york": "new york city", "nova iorque": "new york city",
    "cidade do mexico": "mexico city", "cidade do panama": "panama city", "cidade da guatemala": "guatemala city",
    "cidade do cabo": "cape town", "toquio": "tokyo", "pequim": "beijing", "xangai": "shanghai", "seul": "seoul",
    "moscou": "moscow", "atenas": "athens", "istambul": "istanbul", "praga": "prague", "viena": "vienna",
    "budapeste": "budapest", "berlim": "berlin", "munique": "munich", "amsterda": "amsterdam", "bruxelas": "brussels",
    "genebra": "geneva", "zurique": "zurich", "copenhague": "copenhagen", "estocolmo": "stockholm", "varsovia": "warsaw",
    "edimburgo": "edinburgh", "montevideu": "montevideo", "assuncao": "asuncion", "sao francisco": "san francisco",
    "filadelfia": "philadelphia", "nova orleans": "new orleans", "singapura": "singapore", "marrakech": "marrakesh",
    "antigua": "antigua guatemala", "cuzco": "cusco",
}


# =========================================================================== utilidades

def normalizar(texto):
    sem = unicodedata.normalize("NFD", str(texto or ""))
    return "".join(c for c in sem if not unicodedata.combining(c)).lower().strip()


def slug(texto):
    return re.sub(r"[^a-z0-9]+", "-", normalizar(texto)).strip("-")


def hoje():
    return datetime.datetime.now(FUSO).date().isoformat()


def baixar(url, limite=10 * 1024 * 1024, tempo=20):
    pedido = urllib.request.Request(url, headers={"User-Agent": AGENTE})
    with urllib.request.urlopen(pedido, timeout=tempo) as r:
        dados = r.read(limite + 1)
        if len(dados) > limite:
            raise ValueError("arquivo grande demais")
        return dados, r.headers.get("Content-Type", ""), r.geturl()


def ler_js(texto, marca=None):
    """O JSON depois de 'marca =' (ou do primeiro '= [' / '= {') num arquivo .js do site."""
    padrao = re.escape(marca) + r"\s*=\s*" if marca else r"=\s*(?=[\[{\"])"
    for m in re.finditer(padrao, texto):
        try:
            return json.JSONDecoder().raw_decode(texto, m.end())[0]
        except json.JSONDecodeError:
            continue
    raise ValueError("dados não encontrados" + (f" ({marca})" if marca else ""))


# ---- o mesmo formato que o painel grava (assets/js/painel.js, função formatar) ----

def _js_num(v):
    if isinstance(v, bool) or v is None:
        return v
    if isinstance(v, float):
        if v != v or v in (float("inf"), float("-inf")):
            return None
        if v.is_integer() and abs(v) < 1e21:
            return int(v)
    if isinstance(v, dict):
        return {k: _js_num(x) for k, x in v.items()}
    if isinstance(v, list):
        return [_js_num(x) for x in v]
    return v


def _js(v):
    """JSON.stringify(v)."""
    return json.dumps(_js_num(v), ensure_ascii=False, separators=(",", ":"))


def _len_js(s):
    return len(s.encode("utf-16-le")) // 2


def formatar(v, nivel=0):
    ind, fim = "  " * (nivel + 1), "  " * nivel

    def simples(o):
        return isinstance(o, dict) and all(x is None or not isinstance(x, (dict, list)) for x in o.values())

    if isinstance(v, list):
        if not v:
            return "[]"
        if all(x is None or not isinstance(x, (dict, list)) for x in v):
            s = _js(v)
            if _len_js(s) < 100:
                return s
        partes = []
        for x in v:
            if simples(x):
                s = _js(x).replace('","', '", "')
                s = s.replace(',"', ', "')
                s = re.sub(r"^\{", "{ ", s)
                s = re.sub(r"\}$", " }", s)
                s = s.replace('":', '": ')
                if _len_js(s) < 150:
                    partes.append(ind + s)
                    continue
            partes.append(ind + formatar(x, nivel + 1))
        return "[\n" + ",\n".join(partes) + "\n" + fim + "]"
    if isinstance(v, dict):
        ks = [k for k in v if not k.startswith("_")]
        if not ks:
            return "{}"
        return "{\n" + ",\n".join(ind + _js(k) + ": " + formatar(v[k], nivel + 1) for k in ks) + "\n" + fim + "}"
    return _js(v)


# =========================================================================== dados do site

class Dados:
    """Lê e grava dados/*.js mantendo o comentário do começo de cada arquivo."""

    def __init__(self, raiz=RAIZ):
        self.raiz = Path(raiz)
        self.valores, self.cabecalhos, self.sujos = {}, {}, set()

    def __getitem__(self, nome):
        if nome not in self.valores:
            texto = (self.raiz / "dados" / f"{nome}.js").read_text("utf-8")
            corte = texto.find("window.THIGAS_DADOS")
            self.cabecalhos[nome] = texto[:corte] if corte >= 0 else ""
            self.valores[nome] = ler_js(texto, f"THIGAS_DADOS.{nome}")
        return self.valores[nome]

    def marcar(self, nome):
        self.sujos.add(nome)

    def esquecer(self):
        self.valores.clear(); self.cabecalhos.clear(); self.sujos.clear()

    def foto(self):
        return json.dumps({n: self.valores[n] for n in self.valores})

    def voltar(self, foto, sujos):
        self.valores = json.loads(foto)
        self.sujos = set(sujos)

    def gravar(self):
        for nome in sorted(self.sujos):
            texto = (self.cabecalhos.get(nome) or "") + "window.THIGAS_DADOS = window.THIGAS_DADOS || {};\n" \
                f"THIGAS_DADOS.{nome} = {formatar(self.valores[nome])};\n"
            (self.raiz / "dados" / f"{nome}.js").write_text(texto, "utf-8", newline="\n")
        gravados = sorted(self.sujos)
        self.sujos.clear()
        return gravados


class Geo:
    """Municípios do Brasil, países e cidades do mundo, dos arquivos geo/ do site."""

    def __init__(self, raiz=RAIZ):
        raiz = Path(raiz)
        self.municipios = ler_js((raiz / "geo" / "brasil.js").read_text("utf-8"), "THIGAS_GEO.municipios")
        self.por_nome_br = {}
        for m in self.municipios:
            self.por_nome_br.setdefault(normalizar(m[1]), []).append(m)
        paises = ler_js((raiz / "geo" / "paises.js").read_text("utf-8"), "THIGAS_GEO.paises")
        self.nomes_paises = {p[0]: p[1] for p in paises}
        self.nomes_paises.update({"BR": "Brasil"})
        self.pais_por_nome = {normalizar(p[1]): p[0] for p in paises}
        self.pais_por_nome.update(ALIAS_PAISES)
        self.mundo = {}
        texto = ler_js((raiz / "geo" / "cidades-mundo.js").read_text("utf-8"), "THIGAS_GEO.cidadesMundo")
        for posicao, linha in enumerate(texto.split("\n")):
            p = linha.split("|")
            if len(p) == 4:
                self.mundo.setdefault(normalizar(p[0]), []).append((p[1], float(p[2]), float(p[3]), posicao))
        try:
            self.aeroportos = ler_js((raiz / "geo" / "aeroportos.js").read_text("utf-8"), "THIGAS_GEO.aeroportos")
        except (OSError, ValueError):
            self.aeroportos = {"cidades": {}, "estados": {}, "paises": {}}

    def nome_pais(self, a2):
        return self.nomes_paises.get(a2, a2)

    def uf_de(self, texto):
        t = texto.strip()
        if re.fullmatch(r"[A-Za-z]{2}", t) and t.upper() in UFS:
            return t.upper()
        n = normalizar(t)
        for uf, (_, nome) in UFS.items():
            if normalizar(nome) == n:
                return uf
        return None

    def pais_de(self, texto):
        t = texto.strip()
        if re.fullmatch(r"[A-Z]{2}", t) and (t in self.nomes_paises or t in ALIAS_PAISES.values()):
            return t
        return self.pais_por_nome.get(normalizar(t))

    def cidade_br(self, cidade, uf):
        cod = UFS[uf][0]
        for m in self.por_nome_br.get(normalizar(cidade), []):
            if m[2] == cod:
                return {"pais": "BR", "uf": uf, "cidade": m[1], "ibge": m[0], "lat": m[3], "lon": m[4]}
        # um distrito ou vila (Trancoso, Caraíva...): fica com o nome escrito, sem código do IBGE
        return {"pais": "BR", "uf": uf, "cidade": cidade.strip(), "aproximado": True}

    def cidades_mundo(self, cidade):
        n = normalizar(cidade)
        return self.mundo.get(n, []) or self.mundo.get(ALIAS_CIDADES.get(n, ""), [])

    def cidade_mundo(self, cidade, pais):
        for c in self.cidades_mundo(cidade):
            if c[0] == pais:
                return {"pais": pais, "cidade": cidade.strip(), "lat": c[1], "lon": c[2]}
        return {"pais": pais, "cidade": cidade.strip(), "aproximado": True}

    def resolver(self, texto):
        """'Cidade, UF', 'Cidade, País', um país, um estado ou uma cidade conhecida.

        Devolve um dicionário com pais/uf/cidade/ibge/lat/lon, {"opcoes": [...]} se ficar em dúvida, ou None.
        """
        partes = [p.strip() for p in str(texto or "").split(",") if p.strip()]
        if not partes:
            return None
        if len(partes) >= 2:
            cidade, regiao = partes[0], partes[-1]
            uf = self.uf_de(regiao)
            if uf:
                return self.cidade_br(cidade, uf)
            pais = self.pais_de(regiao)
            if pais == "BR":
                return self.resolver(cidade)
            if pais:
                return self.cidade_mundo(cidade, pais)
            return {"erro": f'não sei onde fica "{regiao}". Use a sigla do estado (MG) ou o nome do país.'}
        termo = partes[0]
        brs = self.por_nome_br.get(normalizar(termo), [])
        capitais = [m for m in brs if m[5]]
        if capitais:
            m = capitais[0]
            return {"pais": "BR", "uf": UF_POR_CODIGO[m[2]], "cidade": m[1], "ibge": m[0], "lat": m[3], "lon": m[4]}
        pais = self.pais_de(termo)
        if pais:
            return {"pais": pais}
        uf = self.uf_de(termo)
        if uf:
            return {"pais": "BR", "uf": uf}
        mundo = sorted(self.cidades_mundo(termo), key=lambda c: c[3])
        if mundo and mundo[0][3] < 3000:
            c = mundo[0]
            return {"pais": c[0], "cidade": termo, "lat": c[1], "lon": c[2]}
        if len(brs) == 1:
            m = brs[0]
            return {"pais": "BR", "uf": UF_POR_CODIGO[m[2]], "cidade": m[1], "ibge": m[0], "lat": m[3], "lon": m[4]}
        if len(brs) > 1:
            return {"opcoes": [f"{m[1]}, {UF_POR_CODIGO[m[2]]}" for m in brs[:8]]}
        if mundo:
            c = mundo[0]
            return {"pais": c[0], "cidade": termo, "lat": c[1], "lon": c[2]}
        # lugares famosos sem município próprio que estão na tabela de aeroportos (Jalapão, Machu Picchu...)
        for chave in self.aeroportos.get("cidades", {}):
            nome, regiao = chave.rsplit("|", 1)
            if nome == normalizar(termo):
                if regiao in UFS:
                    return {"pais": "BR", "uf": regiao, "cidade": termo, "aproximado": True}
                return {"pais": regiao, "cidade": termo, "aproximado": True}
        return None

    def descrever(self, d):
        if not d:
            return "sem destino"
        if d.get("pais") == "BR":
            if d.get("cidade"):
                return f"{d['cidade']}, {d['uf']}"
            return UFS[d["uf"]][1] if d.get("uf") else "Brasil"
        return f"{d['cidade']}, {self.nome_pais(d['pais'])}" if d.get("cidade") else self.nome_pais(d["pais"])

    def aeroporto(self, item):
        escrito = str(item.get("aeroporto") or "").strip().upper()
        if re.fullmatch(r"[A-Z]{3}", escrito):
            return escrito
        A = self.aeroportos
        pais = item.get("pais") or ("BR" if item.get("uf") else "")
        regiao = item.get("uf") if pais == "BR" else pais
        for nome in (item.get("cidade"), item.get("lugar")):
            if nome and regiao and A["cidades"].get(f"{normalizar(nome)}|{regiao}"):
                return A["cidades"][f"{normalizar(nome)}|{regiao}"]
        if pais == "BR":
            return A["estados"].get(item.get("uf") or "", "")
        return A["paises"].get(pais, "")


# =========================================================================== Telegram

class ErroTelegram(Exception):
    pass


class Telegram:
    def __init__(self, token):
        self.token = token

    def chamar(self, metodo, **params):
        url = TELEGRAM.format(token=self.token, metodo=metodo)
        pedido = urllib.request.Request(url, data=json.dumps(params).encode(), headers={"Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(pedido, timeout=40) as r:
                corpo = json.load(r)
        except urllib.error.HTTPError as erro:  # a mensagem do erro tem a URL com o token: nunca mostrar
            try:
                corpo = json.load(erro)
            except Exception:
                raise ErroTelegram(f"o Telegram respondeu {erro.code}") from None
        except (urllib.error.URLError, TimeoutError, OSError) as erro:
            raise ErroTelegram(f"sem conexão com o Telegram ({type(erro).__name__})") from None
        if not corpo.get("ok"):
            raise ErroTelegram(corpo.get("description", "erro sem descrição"))
        return corpo["result"]

    def baixar_arquivo(self, file_id):
        info = self.chamar("getFile", file_id=file_id)
        try:
            dados, tipo, _ = baixar(TELEGRAM_ARQUIVO.format(token=self.token, caminho=info["file_path"]))
        except Exception as erro:
            raise ErroTelegram(f"não consegui baixar a foto ({type(erro).__name__})") from None
        return dados, info["file_path"]


# =========================================================================== o bot

URL = re.compile(r"https?://\S+", re.I)


def fonte_do_link(link):
    host = urllib.parse.urlparse(link).netloc.lower()
    if "tiktok.com" in host:
        return "tiktok"
    if "youtube.com" in host or "youtu.be" in host:
        return "youtube"
    if "instagram.com" in host:
        return "instagram"
    return "site"


NOME_FONTE = {"tiktok": "TikTok", "youtube": "YouTube", "instagram": "Instagram", "site": "site"}


def limpar_titulo(t, maximo=90):
    t = re.sub(r"#[\w\u00C0-\u024F]+", "", t or "")
    t = re.sub(r"@\w[\w.]*", "", t)
    t = re.sub(r"\s+", " ", t).strip(" -|·•\n\t")
    if _len_js(t) > maximo:
        t = t[:maximo].rsplit(" ", 1)[0].rstrip(",.;:-") + "…"
    return t


def ler_data(texto):
    """'10/03/2026' -> '2026-03-10'; '03/2026' -> '2026-03'; '2026' -> '2026'; senão None."""
    t = texto.strip()
    m = re.fullmatch(r"(\d{1,2})/(\d{1,2})/(\d{2,4})", t)
    if m:
        d, mes, a = int(m.group(1)), int(m.group(2)), int(m.group(3))
        a = a + 2000 if a < 100 else a
        try:
            return datetime.date(a, mes, d).isoformat()
        except ValueError:
            return None
    m = re.fullmatch(r"(\d{4})-(\d{2})-(\d{2})", t)
    if m:
        try:
            return datetime.date(*map(int, m.groups())).isoformat()
        except ValueError:
            return None
    m = re.fullmatch(r"(\d{1,2})/(\d{4})", t)
    if m and 1 <= int(m.group(1)) <= 12:
        return f"{m.group(2)}-{int(m.group(1)):02d}"
    if re.fullmatch(r"(19|20)\d{2}", t):
        return t
    return None


AJUDA = """Manda um link e o destino que eu guardo na lista de desejos do site:
https://vm.tiktok.com/... Cusco, Peru

Antes do destino dá para dizer o tipo (ver, comer, fazer, ficar ou dica) e, depois de uma barra, uma nota:
https://youtu.be/... comer Lima, Peru | ceviche no mercado

No Brasil, use Cidade, UF (Barreirinhas, MA). Só o país ou o estado também vale.
Foto com o link e o destino na legenda: a foto vira a capa do achado.

Outros comandos:
/fui Cristo Redentor: marca um ponto turístico como visitado (com data: /fui MASP, 10/03/2026)
/cidade Ouro Preto, MG: marca uma cidade no mapa (fora do Brasil: /cidade Lima, Peru)
/desfazer: desfaz a última mudança feita por aqui

Respondendo a uma mensagem minha sobre um achado, você troca o destino, o tipo (comer, fazer...), marca "feito" ou manda "apagar".
O site atualiza uns minutos depois da minha resposta."""


class Bot:
    def __init__(self, raiz=RAIZ, telegram=None, git=True):
        self.raiz = Path(raiz)
        self.dados = Dados(self.raiz)
        self._geo = None
        self.tg = telegram
        self.usar_git = git
        self.passos = []        # para o /desfazer dentro da mesma rodada: (foto dos dados, sujos, arquivos criados, descrição)
        self.descricoes = []    # o que entra na mensagem do commit
        self.criados = []

    @property
    def geo(self):
        if self._geo is None:
            self._geo = Geo(self.raiz)
        return self._geo

    # ------------------------------------------------------------------ rodada
    def tratar(self, msg):
        """Uma mensagem do Telegram -> texto da resposta."""
        texto = (msg.get("text") or msg.get("caption") or "").strip()
        resposta = msg.get("reply_to_message") or {}
        if resposta.get("from", {}).get("is_bot") and re.search(r"código: ([\w-]+)", resposta.get("text") or ""):
            return self.mudar_achado(re.search(r"código: ([\w-]+)", resposta["text"]).group(1), texto)
        comando = re.match(r"^/(\w+)(?:@\w+)?\s*(.*)$", texto, re.S)
        if comando:
            nome, resto = comando.group(1).lower(), comando.group(2).strip()
            if nome in ("start", "ajuda", "help"):
                return AJUDA
            if nome == "fui":
                return self.fui(resto)
            if nome == "cidade":
                return self.cidade(resto)
            if nome == "desfazer":
                return self.desfazer()
            return f"Não conheço o comando /{nome}.\n\n{AJUDA}"
        if URL.search(texto) or msg.get("photo"):
            return self.novo_achado(texto, msg)
        if normalizar(texto) in ("ajuda", "oi", "ola", "comandos", "?"):
            return AJUDA
        return "Não entendi. Para guardar um achado, mande o link e o destino.\n\n" + AJUDA

    def _antes(self):
        return (self.dados.foto(), sorted(self.dados.sujos), len(self.criados))

    def _depois(self, antes, descricao):
        self.passos.append((antes, descricao))
        self.descricoes.append(descricao)

    # ------------------------------------------------------------------ achados
    def novo_achado(self, texto, msg):
        desejos = self.dados["desejos"]
        antes = self._antes()
        links = URL.findall(texto)
        link = links[0].rstrip(").,;!?") if links else ""
        resto = URL.sub(" ", texto)
        linhas = [l.strip() for l in resto.split("\n") if l.strip()]
        primeira = linhas[0] if linhas else ""
        nota = " ".join(linhas[1:])
        if "|" in primeira:
            primeira, extra = [x.strip() for x in primeira.split("|", 1)]
            nota = (extra + " " + nota).strip()
        palavras = primeira.split()
        tipo = "ver"
        if palavras and normalizar(palavras[0]) in SINONIMOS_TIPO:
            tipo = SINONIMOS_TIPO[normalizar(palavras[0])]
            primeira = " ".join(palavras[1:])
        destino = self.geo.resolver(primeira) if primeira else None

        item = {"id": "", "titulo": "", "link": "", "fonte": "", "tipo": tipo}
        avisos = []
        if link:
            link = self.link_final(link)
            item["link"] = link
            item["fonte"] = fonte_do_link(link)
        titulo, autor, capa = self.oembed(link) if link else ("", "", "")
        if destino and "pais" in destino:
            for k in ("pais", "uf", "cidade", "ibge", "lat", "lon"):
                if destino.get(k) not in (None, ""):
                    item[k] = destino[k]
        elif destino and "opcoes" in destino:
            avisos.append(f'Tem mais de uma cidade "{primeira}": {", ".join(destino["opcoes"])}. Responda esta mensagem com a certa.')
            item["lugar"] = primeira
        elif destino and "erro" in destino:
            avisos.append(f"O destino ficou vazio: {destino['erro']} Responda esta mensagem com o destino.")
        elif primeira:
            avisos.append(f'Não achei "{primeira}". Responda esta mensagem com Cidade, UF ou Cidade, País.')
            item["lugar"] = primeira
        else:
            avisos.append("Faltou o destino. Responda esta mensagem com ele (ex.: Cusco, Peru).")
        onde = self.geo.descrever(destino if destino and "pais" in destino else None)
        if not titulo and nota:
            titulo, nota = limpar_titulo(nota), ""
        item["titulo"] = titulo or (f"Achado do {NOME_FONTE[item['fonte']]} em {onde}" if item.get("fonte") and onde != "sem destino"
                                    else f"Achado em {onde}" if onde != "sem destino" else "Achado sem título")
        if autor:
            item["autor"] = autor
        if nota:
            item["nota"] = nota
        item["id"] = self.novo_id(item["titulo"] if titulo else onde, desejos)
        # capa: a foto mandada junto, ou a capa do TikTok (o site não consegue puxar sozinho)
        if msg.get("photo") and self.tg:
            try:
                dados, caminho = self.tg.baixar_arquivo(msg["photo"][-1]["file_id"])
                item["imagem"] = self.salvar_foto(item["id"], dados, Path(caminho).suffix or ".jpg")
            except Exception as erro:
                avisos.append(f"Não consegui guardar a foto ({erro}).")
        elif capa and item.get("fonte") == "tiktok":
            try:
                dados, tipo_conteudo, _ = baixar(capa, limite=4 * 1024 * 1024)
                ext = ".webp" if "webp" in tipo_conteudo else ".png" if "png" in tipo_conteudo else ".jpg"
                item["imagem"] = self.salvar_foto(item["id"], dados, ext)
            except Exception:
                pass
        item["salvoEm"] = hoje()
        item["origem"] = "telegram"
        item = {k: v for k, v in item.items() if v not in ("", None)}
        desejos.append(item)
        self.dados.marcar("desejos")
        self._depois(antes, f"novo desejo ({onde})")
        aero = self.geo.aeroporto(item)
        linhas = [f"Guardei na lista de desejos: {item['titulo']}", f"{TIPOS[tipo]}, {onde}."]
        if aero and aero != "CNF":
            linhas.append(f"O monitor de passagens vai acompanhar o preço para {aero}.")
        linhas += avisos
        linhas.append(f"código: {item['id']}")
        return "\n".join(linhas)

    def mudar_achado(self, codigo, texto):
        desejos = self.dados["desejos"]
        item = next((d for d in desejos if d.get("id") == codigo), None)
        if not item:
            return f"Não achei mais o achado {codigo} (talvez já tenha sido apagado)."
        antes = self._antes()
        n = normalizar(texto)
        if n in ("apagar", "apaga", "remover", "excluir", "deletar"):
            desejos.remove(item)
            self.dados.marcar("desejos")
            self._depois(antes, f"apagou desejo {codigo}")
            return f"Apaguei da lista de desejos: {item.get('titulo')}"
        if n in ("feito", "ja fiz", "fiz", "fui"):
            item["feito"] = "sim"
            self.dados.marcar("desejos")
            self._depois(antes, f"desejo feito {codigo}")
            return f"Marquei como feito: {item.get('titulo')}\ncódigo: {codigo}"
        if n in SINONIMOS_TIPO:
            item["tipo"] = SINONIMOS_TIPO[n]
            self.dados.marcar("desejos")
            self._depois(antes, f"tipo do desejo {codigo}")
            return f"Agora é {TIPOS[item['tipo']].lower()}: {item.get('titulo')}\ncódigo: {codigo}"
        if n.startswith("nota:") or n.startswith("nota "):
            item["nota"] = texto.split(None, 1)[1].lstrip(":").strip() if " " in texto else ""
            self.dados.marcar("desejos")
            self._depois(antes, f"nota do desejo {codigo}")
            return f"Nota guardada em: {item.get('titulo')}\ncódigo: {codigo}"
        destino = self.geo.resolver(texto)
        if not destino or "pais" not in destino:
            if destino and "opcoes" in destino:
                return f"Tem mais de uma: {', '.join(destino['opcoes'])}. Responda de novo com a certa.\ncódigo: {codigo}"
            return f'Não achei "{texto}". Tente Cidade, UF ou Cidade, País.\ncódigo: {codigo}'
        for k in ("pais", "uf", "cidade", "ibge", "lat", "lon", "lugar"):
            item.pop(k, None)
        novo = {k: destino[k] for k in ("pais", "uf", "cidade", "ibge", "lat", "lon") if destino.get(k) not in (None, "")}
        # o destino entra logo depois do tipo, como o painel faz
        ordem = list(item.items())
        pos = next((i for i, (k, _) in enumerate(ordem) if k == "tipo"), len(ordem) - 1) + 1
        item.clear(); item.update(dict(ordem[:pos] + list(novo.items()) + ordem[pos:]))
        self.dados.marcar("desejos")
        onde = self.geo.descrever(destino)
        self._depois(antes, f"destino do desejo ({onde})")
        aero = self.geo.aeroporto(item)
        return f"Destino trocado para {onde}: {item.get('titulo')}" + (f"\nO monitor vai acompanhar {aero}." if aero and aero != "CNF" else "") + f"\ncódigo: {codigo}"

    def novo_id(self, base, lista):
        existentes = {x.get("id") for x in lista}
        raiz = slug(base)[:40].strip("-") or "achado"
        while True:
            novo = f"{raiz}-{''.join(random.choices(string.ascii_lowercase + string.digits, k=4))}"
            if novo not in existentes:
                return novo

    def salvar_foto(self, ident, dados, ext):
        pasta = self.raiz / "fotos" / "desejos"
        pasta.mkdir(parents=True, exist_ok=True)
        ext = ext.lower() if ext.lower() in (".jpg", ".jpeg", ".png", ".webp") else ".jpg"
        caminho = pasta / f"{ident}{ext}"
        caminho.write_bytes(dados)
        self.criados.append(caminho)
        return f"fotos/desejos/{ident}{ext}"

    def link_final(self, link):
        """Links curtos (vm.tiktok.com, youtu.be...) viram o endereço completo."""
        if not re.search(r"//(vm|vt)\.tiktok\.com/|//t\.co/|//bit\.ly/", link):
            return link
        try:
            pedido = urllib.request.Request(link, headers={"User-Agent": AGENTE}, method="HEAD")
            with urllib.request.urlopen(pedido, timeout=15) as r:
                final = r.geturl()
            return final.split("?")[0] if "tiktok.com" in final else final
        except Exception:
            return link

    def oembed(self, link):
        f = fonte_do_link(link)
        base = {"youtube": "https://www.youtube.com/oembed?format=json&url=", "tiktok": "https://www.tiktok.com/oembed?url="}.get(f)
        if not base:
            return "", "", ""
        try:
            dados, _, _ = baixar(base + urllib.parse.quote(link, safe=""), limite=512 * 1024, tempo=15)
            j = json.loads(dados.decode("utf-8"))
        except Exception:
            return "", "", ""
        autor = j.get("author_name") or ""
        if f == "tiktok" and j.get("author_unique_id"):
            autor = "@" + j["author_unique_id"]
        return limpar_titulo(j.get("title") or ""), autor, j.get("thumbnail_url") or ""

    # ------------------------------------------------------------------ /fui
    def fui(self, texto):
        if not texto:
            return "Diga qual lugar: /fui Cristo Redentor (pode pôr a data: /fui MASP, 10/03/2026)"
        partes = [p.strip() for p in texto.split(",") if p.strip()]
        data = ler_data(partes[-1]) if len(partes) > 1 else None
        if data:
            partes = partes[:-1]
        pontos = self.dados["pontos"]
        busca = partes[0]
        n = normalizar(busca)
        reais = [p for p in pontos if not p.get("exemplo")]
        achados = [p for p in reais if p.get("id") == busca or normalizar(p.get("nome")) == n]
        if not achados:
            achados = [p for p in reais if n and n in normalizar(p.get("nome"))]
        if len(partes) > 1 and len(achados) > 1:  # "/fui Catedral, Brasília" ajuda a escolher
            filtro = normalizar(partes[1])
            achados = [p for p in achados if filtro in normalizar(p.get("cidade")) or filtro == normalizar(p.get("uf")) or filtro == normalizar(self.geo.nome_pais(p.get("pais", "")))] or achados
        antes = self._antes()
        if len(achados) == 1:
            p = achados[0]
            ja = p.get("status") == "fui"
            p["status"] = "fui"
            if data:
                p["data"] = data
            if ja and not data:
                return f"{p['nome']} já estava como visitado."
            self.dados.marcar("pontos")
            self._depois(antes, f"visitei {p['nome']}")
            onde = ", ".join(x for x in [p.get("cidade"), p.get("uf") if p.get("pais") == "BR" else self.geo.nome_pais(p.get("pais", ""))] if x)
            return f"Marquei como visitado: {p['nome']} ({onde}){', em ' + data if data else ''}."
        if len(achados) > 1:
            lista = "\n".join(f"/fui {p['id']}  ({p['nome']}, {p.get('cidade') or self.geo.nome_pais(p.get('pais', ''))})" for p in achados[:10])
            mais = f"\n…e mais {len(achados) - 10}." if len(achados) > 10 else ""
            return f"Achei mais de um. Mande o comando de um deles:\n{lista}{mais}"
        # não está no catálogo: cria um lugar visitado que não aparece na aba Pontos turísticos
        if len(partes) < 2:
            return f'Não achei "{busca}" no catálogo. Para criar, mande /fui Nome do lugar, Cidade, UF (ou país).'
        nome = partes[0]
        destino = self.geo.resolver(", ".join(partes[1:]))
        if not destino or "pais" not in destino:
            return f'Não entendi onde fica "{", ".join(partes[1:])}". Use Cidade, UF ou Cidade, País.'
        ponto = {"id": self.id_ponto(nome, pontos), "nome": nome}
        for k in ("cidade", "uf", "pais", "ibge", "lat", "lon"):
            if destino.get(k) not in (None, ""):
                ponto[k] = destino[k]
        ponto.update({"categoria": "outro", "status": "fui", "naAba": False, "data": data or "", "silhueta": "", "foto": "", "texto": "", "origem": "telegram"})
        pontos.append(ponto)
        self.dados.marcar("pontos")
        self._depois(antes, f"visitei {nome}")
        return (f"Criei e marquei como visitado: {nome} ({self.geo.descrever(destino)}){', em ' + data if data else ''}.\n"
                "Ele conta no mapa e no passaporte, mas não aparece na aba Pontos turísticos (dá para mudar no painel).")

    def id_ponto(self, nome, pontos):
        base = slug(nome) or "lugar"
        ids = {p.get("id") for p in pontos}
        novo, i = base, 2
        while novo in ids:
            novo, i = f"{base}-{i}", i + 1
        return novo

    # ------------------------------------------------------------------ /cidade
    def cidade(self, texto):
        if not texto:
            return "Diga a cidade: /cidade Ouro Preto, MG (fora do Brasil: /cidade Lima, Peru)"
        partes = [p.strip() for p in texto.split(",") if p.strip()]
        ano = None
        if len(partes) > 2 and re.fullmatch(r"(19|20)\d{2}", partes[-1]):
            ano = partes.pop()
        destino = self.geo.resolver(", ".join(partes))
        if not destino or "pais" not in destino:
            if destino and "opcoes" in destino:
                return f"Tem mais de uma: {', '.join(destino['opcoes'])}. Mande de novo com o estado."
            return f'Não achei "{texto}". Use Cidade, UF ou Cidade, País.'
        if not destino.get("cidade"):
            return "Isso é um país ou um estado. Para o mapa, mande uma cidade: /cidade Cusco, Peru"
        lugares = self.dados["lugares"]
        antes = self._antes()
        if destino["pais"] == "BR":
            if not destino.get("ibge"):
                parecidas = [m[1] for m in self.geo.municipios if m[2] == UFS[destino["uf"]][0] and normalizar(destino["cidade"])[:4] in normalizar(m[1])][:6]
                dica = f" Parecidas: {', '.join(parecidas)}." if parecidas else ""
                return f"{destino['cidade']} não é um município de {destino['uf']} no IBGE (pode ser distrito).{dica} Mande o município."
            municipios = lugares.setdefault("municipios", [])
            if any(int(m.get("ibge", 0)) == destino["ibge"] for m in municipios):
                return f"{destino['cidade']}, {destino['uf']} já está no mapa."
            novo = {"ibge": destino["ibge"], "nome": destino["cidade"], "uf": destino["uf"], "tipo": "visitei"}
            if ano:
                novo["ano"] = ano
            municipios.append(novo)
        else:
            exterior = lugares.setdefault("exterior", [])
            if any(c.get("pais") == destino["pais"] and normalizar(c.get("nome")) == normalizar(destino["cidade"]) for c in exterior):
                return f"{self.geo.descrever(destino)} já está no mapa."
            if destino.get("lat") is None:
                return f"Não achei as coordenadas de {self.geo.descrever(destino)}. Adicione pelo painel (aba Mapa e lugares)."
            novo = {"nome": destino["cidade"], "pais": destino["pais"], "lat": destino["lat"], "lon": destino["lon"]}
            if ano:
                novo["ano"] = ano
            exterior.append(novo)
        self.dados.marcar("lugares")
        onde = self.geo.descrever(destino)
        self._depois(antes, f"cidade {onde}")
        return f"Pintei no mapa: {onde}{' (' + ano + ')' if ano else ''}."

    # ------------------------------------------------------------------ /desfazer
    def desfazer(self):
        if self.passos:  # algo desta mesma rodada, ainda não salvo
            (foto, sujos, n_criados), descricao = self.passos.pop()
            self.dados.voltar(foto, sujos)
            for caminho in self.criados[n_criados:]:
                try:
                    caminho.unlink()
                except OSError:
                    pass
            del self.criados[n_criados:]
            if descricao in self.descricoes:
                self.descricoes.remove(descricao)
            return f"Desfeito: {descricao}."
        if not self.usar_git:
            return "Não há nada para desfazer."
        try:
            log = subprocess.run(["git", "log", "-n", "40", "--format=%H%x1f%s%x1f%b%x1e"], cwd=self.raiz,
                                 capture_output=True, text=True, check=True).stdout
        except (subprocess.CalledProcessError, OSError):
            return "Não consegui ler o histórico do repositório para desfazer."
        commits = [c.strip("\n").split("\x1f") for c in log.split("\x1e") if c.strip()]
        revertidos = set(re.findall(r"This reverts commit ([0-9a-f]{40})", log))
        alvo = next((c for c in commits if len(c) >= 2 and c[1].startswith("Telegram:") and c[0] not in revertidos), None)
        if not alvo:
            return "Não achei nenhuma mudança recente do bot para desfazer."
        r = subprocess.run(["git", "revert", "--no-edit", alvo[0]], cwd=self.raiz, capture_output=True, text=True)
        if r.returncode != 0:
            subprocess.run(["git", "revert", "--abort"], cwd=self.raiz, capture_output=True)
            return f"Não deu para desfazer \"{alvo[1]}\" sozinho: o arquivo mudou depois. Desfaça pelo painel."
        self.dados.esquecer()
        self.descricoes.append("desfazer")
        return f"Desfeito: {alvo[1].replace('Telegram: ', '')}."


# =========================================================================== etapas do workflow

def credenciais():
    token, chat = os.getenv("TELEGRAM_TOKEN", "").strip(), os.getenv("TELEGRAM_CHAT_ID", "").strip()
    if not token or not chat:
        print("Faltam os Secrets TELEGRAM_TOKEN e TELEGRAM_CHAT_ID no repositório.")
        sys.exit(1)
    return token, chat


def mensagem_commit(descricoes):
    reais = [d for d in descricoes if d != "desfazer"]
    if not reais:
        return ""
    if len(reais) == 1:
        return f"Telegram: {reais[0]}"
    return f"Telegram: {len(reais)} mudanças\n\n" + "\n".join(f"- {d}" for d in reais)


def processar(pasta, telegram, chat_id, raiz=RAIZ, git=True):
    pasta = Path(pasta)
    pasta.mkdir(parents=True, exist_ok=True)
    updates = telegram.chamar("getUpdates", timeout=0, allowed_updates=["message"])
    bot = Bot(raiz, telegram, git)
    respostas, ultimo, outros = [], None, 0
    for u in updates:
        ultimo = u["update_id"]
        msg = u.get("message")
        if not msg:
            continue
        if str(msg.get("chat", {}).get("id")) != str(chat_id):
            # outro chat: não mexe em nada, mas avisa o número dele (se o Secret estiver errado, é assim que se descobre)
            outros += 1
            respostas.append({"chat_id": msg["chat"]["id"], "responder_a": msg.get("message_id"),
                              "texto": f"Este bot só obedece ao chat configurado no GitHub, e não é este. O número deste chat é {msg['chat']['id']}. "
                                       "Se este chat é seu, coloque esse número no Secret TELEGRAM_CHAT_ID do repositório thigastrip."})
            continue
        try:
            texto = bot.tratar(msg)
        except Exception as erro:  # uma mensagem com problema não pode travar as outras
            print(f"Erro ao tratar a mensagem {msg.get('message_id')}: {type(erro).__name__}: {erro}")
            texto = f"Deu um erro com esta mensagem ({type(erro).__name__}). Ela foi ignorada; tente de novo ou use o painel."
        respostas.append({"chat_id": msg["chat"]["id"], "texto": texto, "responder_a": msg.get("message_id")})
    gravados = bot.dados.gravar()
    commit = mensagem_commit(bot.descricoes)
    (pasta / "commit.txt").write_text(commit or "Telegram: atualização", "utf-8")
    estado = {"ultimo_update": ultimo, "respostas": respostas, "gravados": gravados,
              "mudou": bool(gravados or bot.criados or "desfazer" in bot.descricoes)}
    (pasta / "estado.json").write_text(json.dumps(estado, ensure_ascii=False, indent=1), "utf-8")
    print(f"{len(updates)} mensagem(ns) no Telegram: {len(respostas) - outros} do seu chat, {outros} de outro chat. Arquivos mudados: {', '.join(gravados) or 'nenhum'}")
    return estado


def confirmar(pasta, telegram, salvou):
    arquivo = Path(pasta) / "estado.json"
    if not arquivo.exists():
        print("Nada para confirmar (a etapa de leitura não terminou).")
        return
    estado = json.loads(arquivo.read_text("utf-8"))
    if estado["mudou"] and not salvou:
        for r in estado["respostas"]:
            telegram.chamar("sendMessage", chat_id=r["chat_id"], reply_to_message_id=r["responder_a"],
                            allow_sending_without_reply=True,
                            text="Não consegui salvar no GitHub agora. Vou tentar de novo na próxima rodada (uns 10 minutos).")
        print("O push falhou: as mensagens ficam para a próxima rodada.")
        return
    if estado["ultimo_update"] is not None:
        telegram.chamar("getUpdates", offset=estado["ultimo_update"] + 1, timeout=0, limit=1)
    for r in estado["respostas"]:
        try:
            telegram.chamar("sendMessage", chat_id=r["chat_id"], text=r["texto"], reply_to_message_id=r["responder_a"],
                            allow_sending_without_reply=True, disable_web_page_preview=True)
        except ErroTelegram as erro:
            print(f"Não consegui responder: {erro}")
    print(f"{len(estado['respostas'])} resposta(s) enviada(s).")


def main(argv):
    if len(argv) < 3 or argv[1] not in ("processar", "confirmar"):
        print(__doc__)
        return 2
    token, chat = credenciais()
    tg = Telegram(token)
    try:
        if argv[1] == "processar":
            processar(argv[2], tg, chat)
        else:
            confirmar(argv[2], tg, os.getenv("SALVAR", "") == "success")
    except ErroTelegram as erro:
        print(f"Telegram: {erro}")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
