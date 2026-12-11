"""
Leitura da SPEC (.xlsx) de um projeto URA/IVR da Claro.

Formato real observado (confirmado contra SPECs de producao, nao inventado):

Cada aba de estado segue o layout fixo:
    Nome do estado:      <nome>
    Estados anteriores:  <lista, pode continuar em linhas seguintes>
    Obs:                 <texto livre>
    <linha em branco>
    Nome do Prompt | Conteudo do Prompt | Contexto p/ Locutor | Observacoes | Marcacoes de B.I.
    <prompt 1>
    <prompt 2>
    ...
    Resultado | Vai para o estado... | Prompt que vai ouvir... | Observacoes | Marcacoes de B.I.
    <condicao 1 (pode ser hierarquica com prefixo ".." por nivel)>
    <condicao 2>
    ...

A aba `_Versionamento_` traz, por versao, a lista de estados alterados (coluna C)
e a descricao da alteracao (coluna D). A aba `VersionamentoBI` traz os
ScriptPoints novos publicados naquela versao.
"""
import datetime
import difflib
import re
import unicodedata

import openpyxl

# As SPECs "manuais" (template CRN/TLV antigo) usam colunas A-E lado a lado.
# SPECs exportadas pela ferramenta Rogue usam um layout bem mais largo (a
# marcacao real comeca la pela coluna I/K/L/N) com varias colunas de
# metadado extra a mais. Em vez de assumir uma posicao fixa, mapeamos cada
# campo pelo TEXTO do cabecalho (onde quer que ele esteja na linha) — isso
# funciona pros dois formatos, e pra variantes futuras, sem precisar saber a
# ferramenta de origem de antemao.
PROMPT_ID_ALIASES = ("nome do prompt", "prompt", "prompts", "id prompt", "id da fala", "nome da gravação", "nome da gravacao", "nome da gravaçao")
PROMPT_TEXTO_ALIASES = ("conteúdo do prompt", "conteudo do prompt", "fala", "texto", "conteúdo", "conteudo", "texto a gravar")
PROMPT_SP_ALIASES = ("marcações de b.i.", "marcacoes de b.i.", "anotação", "anotacao", "marcação de bi", "marcacao de bi", "marcações de bi", "marcacoes de bi", "marcação de b.i.", "marcacao de b.i.")

TRANSICAO_CONDICAO_ALIASES = ("resultado", "resultados", "transição", "transicao", "condição", "condicao")
TRANSICAO_DESTINO_ALIASES = ("vai para o estado", "próximo estado", "proximo estado")
TRANSICAO_PROMPT_ALIASES = ("prompt que vai ouvir", "próximo prompt", "proximo prompt", "prompt")
TRANSICAO_OBS_ALIASES = ("observações", "observacoes", "obs.", "obs")
TRANSICAO_SP_ALIASES = ("marcações de b.i.", "marcacoes de b.i.", "anotação", "anotacao", "marcação de bi", "marcacao de bi", "marcações de bi", "marcacoes de bi", "marcação de b.i.", "marcacao de b.i.")

ESTADO_LABELS = ("nome do estado", "estado:")
ANTERIORES_LABELS = ("estados anteriores", "estado anterior")
OBS_LABELS = ("obs", "observações", "observacoes")

SP_INLINE_RE = re.compile(r"\b(spt|spp|ch|at|chr|et)\s*[:=]?\s*(\d{2,8})\b", re.IGNORECASE)
SP_BARE_RE = re.compile(r"\b(\d{4,8})\b")
# Formato real e dominante da Versionamento BI: "6846 - TLV_IDX_..." (codigo,
# hifen, descricao completa na MESMA celula) — ver secao 8 da skill.
CODE_WITH_DESC_RE = re.compile(r"^(\d{4,8})\s*[-–]\s*(.+)$")


def normalizar_chave(texto):
    if not texto:
        return ""
    txt = str(texto).strip().lower()
    txt = txt.replace(" ", "_")
    nfkd = unicodedata.normalize("NFKD", txt)
    txt = "".join(c for c in nfkd if not unicodedata.combining(c))
    txt = re.sub(r"[^a-z0-9_]", "", txt)
    txt = re.sub(r"_+", "_", txt)
    return txt


def classificar_sp(texto):
    """Extrai (tipo, codigo) de uma marcacao de B.I. Ex.: 'ch = 62004' -> ('ch','62004')."""
    if not texto:
        return None
    m = SP_INLINE_RE.search(str(texto))
    if m:
        return (m.group(1).lower(), m.group(2))
    m = SP_BARE_RE.search(str(texto))
    if m:
        return ("spt", m.group(1))
    return None


def _normalizar_cabecalho(texto):
    return re.sub(r"\s+", " ", str(texto or "").strip().lower())


_SUFIXO_PONTUACAO_RE = re.compile(r"^[\s.…:]*$")


def _achar_coluna(normalizados, aliases):
    """Primeira coluna cujo texto normalizado bate com algum dos aliases —
    exato, ou por prefixo quando o que sobra depois do alias e so pontuacao/
    reticencias (ex.: 'vai para o estado...' bate com 'vai para o estado').
    NAO usa prefixo "solto": 'prompt que vai ouvir...' NAO pode bater com o
    alias 'prompt', porque o que sobra (' que vai ouvir...') tem palavras de
    verdade — isso classificaria errado o cabecalho de Transicao como se
    fosse o de Prompt."""
    for idx, val in enumerate(normalizados):
        if not val:
            continue
        for alias in aliases:
            if val == alias:
                return idx
            if val.startswith(alias) and _SUFIXO_PONTUACAO_RE.match(val[len(alias):]):
                return idx
    return None


def _colunas_texto_prompt(normalizados):
    """TODAS as colunas que podem trazer o texto do prompt (ex.: "Fala" e "Texto" lado a lado: em alguns
    templates a "Fala" fica vazia ou com "..." e o texto de verdade esta em "Texto")."""
    achadas = []
    for idx, val in enumerate(normalizados):
        if not val:
            continue
        for alias in PROMPT_TEXTO_ALIASES:
            if val == alias or (val.startswith(alias) and _SUFIXO_PONTUACAO_RE.match(val[len(alias):])):
                achadas.append(idx)
                break
    return achadas


def _mapear_cabecalho_prompt(normalizados):
    return {
        "id": _achar_coluna(normalizados, PROMPT_ID_ALIASES),
        "texto": _achar_coluna(normalizados, PROMPT_TEXTO_ALIASES),
        "texto_extra": _colunas_texto_prompt(normalizados),
        "sp": _achar_coluna(normalizados, PROMPT_SP_ALIASES),
    }


_PLACEHOLDER_TEXTO = {"", "...", "…", "-", "—", "–", "n/a"}


def _texto_do_prompt(row, mapa_prompt):
    """Texto do prompt: a primeira coluna de texto com conteudo REAL (ignora vazio e "...")."""
    candidatos = [mapa_prompt["texto"]] + [c for c in mapa_prompt.get("texto_extra", []) if c != mapa_prompt["texto"]]
    vistos = [_valor(row, c) for c in candidatos if c is not None]
    for v in vistos:
        if v.strip() not in _PLACEHOLDER_TEXTO:
            return v
    return next((v for v in vistos if v), "")


def _mapear_cabecalho_transicao(normalizados):
    return {
        "condicao": _achar_coluna(normalizados, TRANSICAO_CONDICAO_ALIASES),
        "destino": _achar_coluna(normalizados, TRANSICAO_DESTINO_ALIASES),
        "prox_prompt": _achar_coluna(normalizados, TRANSICAO_PROMPT_ALIASES),
        "obs": _achar_coluna(normalizados, TRANSICAO_OBS_ALIASES),
        "sp": _achar_coluna(normalizados, TRANSICAO_SP_ALIASES),
        # SPECs de canal digital (ChatBOT no Rogue): o que o cliente manda/clica para seguir essa
        # transição, ex.: "[Sim, por favor; Sim; Sim, sou eu]".
        "valor": _achar_coluna(normalizados, ("dígito valor", "digito valor", "dígito / valor", "digito / valor", "dígito/valor", "digito/valor")),
    }


def _entradas_do_valor(valor):
    """'[Sim, por favor; Sim; sim; Sim, sou eu]' -> ['Sim, por favor', 'Sim', 'Sim, sou eu'] (sem repetir)."""
    texto = str(valor or "").strip()
    if not texto or texto.lower() in ("nan", "none"):
        return []
    texto = texto.strip("[]")
    vistos, saida = set(), []
    for parte in re.split(r"\s*;\s*", texto):
        parte = parte.strip().strip("[]").strip()
        if parte and parte.lower() not in vistos:
            vistos.add(parte.lower())
            saida.append(parte)
    return saida


def _valor(row, idx):
    if idx is None or idx >= len(row):
        return ""
    return str(row[idx] or "").strip()


def _materializar_linhas(sheet, max_col):
    """
    Le a aba inteira de uma vez via iter_rows (leitura sequencial). Em modo
    read_only, .cell(row, column) individual reprocessa o XML a cada chamada
    — para uma aba com ~80 linhas isso vira uma lentidao severa (varios
    segundos por aba). iter_rows() e a forma eficiente de ler tudo de uma vez,
    tanto em modo normal quanto em read_only.
    """
    # sheet.max_row pode vir None quando a aba nao declara <dimension> correta
    # no XML (comum em exports programaticos, ex.: ferramenta Rogue) mesmo
    # tendo dados reais. Nesse caso NAO se deve forcar max_row=1 (isso
    # truncava a aba inteira pra 1 linha!) — melhor omitir o limite e deixar
    # o iter_rows descobrir a extensao real pelas linhas de fato presentes.
    kwargs = {"min_row": 1, "min_col": 1, "max_col": max_col, "values_only": True}
    if sheet.max_row:
        kwargs["max_row"] = sheet.max_row
    return [list(row) for row in sheet.iter_rows(**kwargs)]


def parse_state_sheet(sheet):
    """
    Interpreta uma aba de estado. Os cabecalhos de Prompt/Transicao podem
    estar em qualquer coluna (template manual: colunas A-E; export do Rogue:
    colunas bem mais a direita, ~I/K/L/N, com varias colunas extras de
    metadado) — o mapeamento e feito pelo TEXTO do cabecalho, nao pela
    posicao. Abas vazias (sem nenhuma celula usada — openpyxl devolve
    max_row/max_column como None nesse caso) viram um estado sem
    prompts/transicoes, sem quebrar.
    """
    # Mesmo motivo do max_row: sheet.max_column vindo None nao significa aba
    # vazia — usa um teto generoso (30) nesse caso em vez de colapsar pra 6.
    max_col = max(6, min(sheet.max_column, 30)) if sheet.max_column else 30
    rows = _materializar_linhas(sheet, max_col)

    dados = {
        "nome": sheet.title,
        "estados_anteriores": [],
        "obs": "",
        "prompts": [],
        "transicoes": [],
        "concat_exemplos": [],
    }
    secao_concat = ""

    section = None
    mapa_prompt = None
    mapa_transicao = None
    stack = {}
    i = 0
    total = len(rows)

    while i < total:
        row = rows[i]
        normalizados = [_normalizar_cabecalho(v) for v in row]
        col_a = str(row[0] or "").strip()
        col_a_low = col_a.lower().rstrip(":").strip()

        if any(col_a_low.startswith(lbl) for lbl in ESTADO_LABELS):
            valor = str(row[1] or "").strip()
            if valor:
                dados["nome"] = valor
            i += 1
            continue

        if any(col_a_low.startswith(lbl) for lbl in ANTERIORES_LABELS):
            vals = [str(v).strip() for v in row[1:] if v not in (None, "")]
            dados["estados_anteriores"].extend(vals)
            j = i + 1
            while j < total and not str(rows[j][0] or "").strip():
                more = [str(v).strip() for v in rows[j][1:] if v not in (None, "")]
                if not more:
                    break
                dados["estados_anteriores"].extend(more)
                j += 1
            i = j
            continue

        if any(col_a_low.startswith(lbl) for lbl in OBS_LABELS):
            obs_vals = [str(v).strip() for v in row[1:] if v not in (None, "")]
            dados["obs"] = " | ".join(obs_vals)
            i += 1
            continue

        candidato_transicao = _mapear_cabecalho_transicao(normalizados)
        if candidato_transicao["condicao"] is not None and (candidato_transicao["destino"] is not None or candidato_transicao["sp"] is not None):
            section = "transicoes"
            mapa_transicao = candidato_transicao
            stack = {}
            i += 1
            continue

        # Deteccao de cabecalho de PROMPTS: exige achar a coluna de id +
        # pelo menos mais um campo (texto ou sp) na mesma linha, pra evitar
        # falso positivo de uma celula solta contendo "prompt".
        candidato_prompt = _mapear_cabecalho_prompt(normalizados)
        if candidato_prompt["id"] is not None and (candidato_prompt["texto"] is not None or candidato_prompt["sp"] is not None):
            section = "prompts"
            mapa_prompt = candidato_prompt
            stack = {}
            i += 1
            continue


        if section == "prompts" and mapa_prompt:
            prompt_id = _valor(row, mapa_prompt["id"])
            texto = _texto_do_prompt(row, mapa_prompt)
            marcacao = _valor(row, mapa_prompt["sp"])
            eh_secao = not texto and prompt_id.upper() == prompt_id and len(prompt_id) > 3
            if eh_secao:
                # "EXEMPLOS DE CONCAT PARA CHAVE ..." abre uma secao de exemplos; outro titulo a encerra.
                secao_concat = re.sub(r"\s+", " ", prompt_id) if prompt_id.upper().startswith("EXEMPLOS") else ""
            titulo_exemplo = prompt_id if "exemplo" in prompt_id.lower() else next(
                (re.sub(r"\s+", " ", str(v)).strip() for v in row if isinstance(v, str) and v.strip().lower().startswith("exemplo")),
                "",
            )
            if titulo_exemplo and texto and not eh_secao:
                # Estados dinamicos (menu montado por concat) descrevem cada variacao como "Exemplo ...".
                concat_txt = next(
                    (re.sub(r"\s+", " ", str(v)).strip() for v in row if isinstance(v, str) and v.strip().lower().startswith("concat")),
                    "",
                )
                dados["concat_exemplos"].append(
                    {
                        "secao": secao_concat,
                        "titulo": re.sub(r"\s+", " ", titulo_exemplo).strip(),
                        "texto": texto,
                        "concat": concat_txt,
                        "sp": classificar_sp(marcacao) if re.search(r"\d{3,}", marcacao or "") else None,
                        "sp_raw": marcacao or None,
                    }
                )
            if prompt_id and texto and "exemplo" not in prompt_id.lower() and not eh_secao:
                dados["prompts"].append(
                    {
                        "id": prompt_id,
                        "texto": texto,
                        "sp": classificar_sp(marcacao),
                        "sp_raw": marcacao or None,
                    }
                )
            i += 1
            continue

        if section == "transicoes" and mapa_transicao:
            condicao_bruta = _valor(row, mapa_transicao["condicao"])
            if condicao_bruta:
                depth = 0
                label = condicao_bruta
                while label.startswith(".."):
                    depth += 1
                    label = label[2:].lstrip()
                label = label.strip()

                if depth == 0:
                    # Convencao alternativa de hierarquia observada em
                    # algumas SPECs reais: em vez de um prefixo ".." no
                    # proprio texto da condicao, cada NIVEL de profundidade
                    # tem sua PROPRIA coluna numerada (cabecalhos "1º", "2º",
                    # "3º"...) ANTES da coluna da condicao — ex.: uma unica
                    # celula "1" preenchida = nivel 1 (DTMF 1), celulas "1"
                    # e "1" preenchidas = nivel 2 (uma opcao dentro do DTMF
                    # 1). Sem detectar isso, toda a hierarquia colapsa pro
                    # texto da folha (ex.: "Chamada gerou protocolo" repetido
                    # identico pra CADA opcao de DTMF), e a deduplicacao por
                    # condicao mais na frente descarta quase tudo como
                    # "repetido" por engano.
                    col_condicao = mapa_transicao["condicao"]
                    num_indices = 0
                    for v in row[:col_condicao]:
                        if v is None or (isinstance(v, str) and not v.strip()):
                            break
                        try:
                            float(v)
                        except (TypeError, ValueError):
                            break
                        num_indices += 1
                    if num_indices > 1:
                        depth = num_indices - 1

                destino_raw = _valor(row, mapa_transicao["destino"])
                prox_prompt = _valor(row, mapa_transicao["prox_prompt"])
                obs_transicao = _valor(row, mapa_transicao["obs"])
                marcacao = _valor(row, mapa_transicao["sp"])
                if not marcacao and mapa_transicao["sp"] is None and mapa_transicao["destino"] is not None:
                    # Algumas SPECs (ex.: ClaroEmpresas) deixam a coluna do SP SEM cabecalho,
                    # depois das colunas nomeadas: procura ali uma marcacao "NNNN - nome" / "spt=NNNN".
                    for idx_extra in range(mapa_transicao["destino"] + 1, len(row)):
                        candidato_sp = _valor(row, idx_extra)
                        if candidato_sp and (CODE_WITH_DESC_RE.match(candidato_sp) or SP_INLINE_RE.search(candidato_sp)):
                            marcacao = candidato_sp
                            break

                stack[depth] = label
                for d in [d for d in stack if d > depth]:
                    del stack[d]

                if destino_raw and destino_raw.lower() not in ("nan",):
                    path = [stack[d] for d in sorted(stack) if d <= depth]
                    condicao = " > ".join(path) if path else label
                    dados["transicoes"].append(
                        {
                            "condicao": condicao,
                            "path": path,
                            "destino": destino_raw,
                            "prox_prompt": prox_prompt if prox_prompt.lower() not in ("nan", "") else "",
                            "obs": obs_transicao,
                            "sp": classificar_sp(marcacao),
                            "sp_raw": marcacao or None,
                            "entradas": _entradas_do_valor(_valor(row, mapa_transicao.get("valor"))),
                        }
                    )
            i += 1
            continue

        i += 1

    dados["destinos_unicos"] = sorted({t["destino"] for t in dados["transicoes"] if t["destino"]})
    return dados


def _find_ivr_block_row(linhas, ivr_code=None):
    """Acha a ultima linha que contem 'IVR' (ou o codigo informado) na aba de versionamento.

    Specs reais escrevem o codigo do IVR com espacamento/pontuacao
    inconsistente entre blocos ("IVR-245786", "IVR- 245786", "IVR -245786"...).
    Comparar a string alvo inteira ("IVR-245786") como substring exata contra
    o texto da celula falha nesses casos (ex.: "IVR- 245786" tem um espaco
    a mais) — a busca nunca acha o bloco certo, cai no fallback de "sem
    bloco identificavel" e a aba INTEIRA (todas as versoes/projetos
    historicos do mesmo IVR, anos de mudancas nao relacionadas) e tratada
    como se fosse a versao atual, inflando os CTs gerados com centenas de
    SPs de outras versoes. Por isso comparamos so os DIGITOS do codigo,
    exigindo que a mesma celula tambem contenha "IVR" pra nao casar um
    numero solto por acaso.
    """
    alvo = (ivr_code or "").strip().upper()
    alvo_digitos = re.sub(r"\D", "", alvo)
    padrao_digitos = re.compile(r"(?<!\d)" + re.escape(alvo_digitos) + r"(?!\d)") if alvo_digitos else None
    melhor = -1
    for idx in range(len(linhas) - 1, -1, -1):
        r = idx + 1
        for val in linhas[idx]:
            val = str(val or "").strip()
            if not val:
                continue
            val_upper = val.upper()
            if alvo:
                if padrao_digitos and "IVR" in val_upper and padrao_digitos.search(val_upper):
                    return r
                if alvo in val_upper:
                    return r
            elif "IVR" in val_upper:
                melhor = r if melhor == -1 else melhor
        if melhor != -1 and not alvo:
            break
    return melhor


def _padrao_ivr(ivr_code):
    alvo = (ivr_code or "").strip().upper()
    digitos = re.sub(r"\D", "", alvo)
    padrao = re.compile(r"(?<!\d)" + re.escape(digitos) + r"(?!\d)") if digitos else None
    return alvo, padrao


def celula_casa_ivr(val_upper, alvo, padrao):
    """True se o texto (maiusculo) da celula cita o IVR informado — pelos
    digitos (tolera "IVR-245421" / "IVR- 245421") ou pela string exata."""
    if padrao and "IVR" in val_upper and padrao.search(val_upper):
        return True
    return bool(alvo) and alvo in val_upper


def _find_ivr_block_rows(linhas, ivr_code):
    """TODAS as linhas de cabecalho (1-indexadas, em ordem) dos blocos do IVR
    informado. Um mesmo IVR pode ter varios blocos na aba de versionamento
    (ex.: uma versao em rosa e uma atualizacao em amarelo, que pode ter
    sobrescrito a anterior) — todos fazem parte do escopo do projeto."""
    alvo, padrao = _padrao_ivr(ivr_code)
    if not alvo:
        return []
    achadas = []
    for idx, linha in enumerate(linhas):
        for val in linha:
            val_upper = str(val or "").strip().upper()
            if val_upper and celula_casa_ivr(val_upper, alvo, padrao):
                achadas.append(idx + 1)
                break
    return achadas


def eh_aba_versionamento(nome, bi=None):
    """True se o nome da aba e de versionamento. A SPEC ClaroEmpresas usa
    "VersionControl"/"VersionControlBI" em vez de "_Versionamento_"/"_VersionamentoBI_".
    `bi`: None = qualquer uma; True = so a de BI; False = so a de estados."""
    limpo = re.sub(r"[^a-z]", "", str(nome).lower())
    if "versionamento" not in limpo and "versioncontrol" not in limpo:
        return False
    return True if bi is None else limpo.endswith("bi") == bi


def _achar_aba_versionamento(wb, aba_candidatas, bi):
    """Nome exato primeiro; depois qualquer aba de versionamento (ver eh_aba_versionamento)."""
    for nome in aba_candidatas:
        if nome in wb.sheetnames:
            return wb[nome]
    for nome in wb.sheetnames:
        if eh_aba_versionamento(nome, bi):
            return wb[nome]
    return None


# Rollback no versionamento: a alteracao foi publicada e depois DESFEITA — o comportamento da URA voltou ao
# anterior, entao nao ha o que testar (nada foi alterado). Cobre "rollback", "roll-back", "roll back",
# "reversao", "reverter/revertido" e "retorno/voltar ao comportamento|versao|configuracao anterior|original".
ROLLBACK_RE = re.compile(
    r"\broll[\s\-]?back\b|\brolled\s+back\b|\brevers[ãa]o\b|\brevert(?:er|id[oa]s?)\b"
    r"|\b(?:retorn\w*|volt\w*)\s+(?:à|a|ao|para\s+o)\s+(?:comportamento|vers[ãa]o|configura[çc][ãa]o)\s+(?:anterior|original)",
    re.IGNORECASE,
)


def indica_rollback(texto):
    return bool(texto) and bool(ROLLBACK_RE.search(str(texto)))


def _texto_da_linha(linha):
    """Junta as celulas de texto de uma linha (ignora datas) — usado p/ achar 'rollback' no cabecalho do bloco."""
    return " ".join(
        str(v).strip()
        for v in linha
        if v not in (None, "") and not isinstance(v, (datetime.date, datetime.datetime, datetime.time))
    )


def parse_versionamento(wb, ivr_code=None, aba_candidatas=("_Versionamento_", "Versionamento")):
    aba = _achar_aba_versionamento(wb, aba_candidatas, bi=False)
    if not aba:
        return {"versao": None, "ivr": None, "responsavel": None, "estados_alterados": []}

    linhas = _materializar_linhas(aba, 10)
    if (ivr_code or "").strip():
        rows_ivr = _find_ivr_block_rows(linhas, ivr_code)
    else:
        unico = _find_ivr_block_row(linhas, ivr_code)
        rows_ivr = [unico] if unico != -1 else []
    if not rows_ivr:
        return {"versao": None, "ivr": None, "responsavel": None, "estados_alterados": []}

    row_ivr = rows_ivr[-1]
    linha_ivr = linhas[row_ivr - 1]
    versao = str(linha_ivr[0] or "").strip() or None
    ivr_texto = None
    for val in linha_ivr:
        val_str = str(val or "").strip()
        if "IVR" in val_str.upper() and ivr_texto is None:
            ivr_texto = val_str
    responsavel = str(linha_ivr[4] or "").strip() or None

    estados_alterados = []
    rollback_cabecalhos = []  # cabecalhos de bloco que declaram rollback (projeto inteiro desfeito)
    rollback_linhas = []  # linhas de estado cuja alteracao foi desfeita
    for row_bloco in rows_ivr:
        cab_txt = _texto_da_linha(linhas[row_bloco - 1])
        if indica_rollback(cab_txt):
            rollback_cabecalhos.append(cab_txt[:200])
            continue
        # Layout: estado na col. C e descricao na D (padrao) ou, em SPECs com uma coluna a mais (ex.: URA
        # Identificadora: versao A, data C, estado D, descricao E), uma coluna a direita. Decide pelos dados.
        padrao_c = alt_d = 0
        for linha_amostra in linhas[row_bloco: row_bloco + 12]:
            if str(linha_amostra[2] or "").strip() and str(linha_amostra[3] or "").strip():
                padrao_c += 1
            elif not str(linha_amostra[2] or "").strip() and str(linha_amostra[3] or "").strip() and str(linha_amostra[4] or "").strip():
                alt_d += 1
        col_estado = 3 if alt_d > padrao_c else 2
        for idx in range(row_bloco, len(linhas)):
            linha = linhas[idx]
            estado_nome = str(linha[col_estado] or "").strip()
            alteracao_desc = str(linha[col_estado + 1] or "").strip()
            if estado_nome and not alteracao_desc and estado_nome.isupper() and " " in estado_nome:
                continue  # titulo de secao do changelog ("ATIVAÇÃO DE CHIP"), nao e um estado
            if not estado_nome or estado_nome.lower() == "none":
                if not alteracao_desc:
                    break
                continue
            # Fim do bloco: o proximo cabecalho de versao (versao/codigo IVR na col. A ou
            # titulo "IVR-N - ..." na col. C; a col. A "Merge em" + data na B faz parte do bloco) — em algumas SPECs os blocos vem colados, sem linha em branco.
            if (
                "ivr" in estado_nome.lower()
                or re.match(r"^v\.\d+", estado_nome.lower())
                or re.match(r"^(?:v\.?\s*\d|ivr)", str(linha[0] or "").strip().lower())
            ):
                break
            if indica_rollback(alteracao_desc):
                rollback_linhas.append({"nome": estado_nome, "alteracao": alteracao_desc, "linha": idx + 1})
                continue
            estados_alterados.append({"nome": estado_nome, "alteracao": alteracao_desc, "linha": idx + 1})

    # Rollback de um estado desfaz as alteracoes ANTERIORES desse mesmo estado (linhas acima, nos blocos/versoes
    # anteriores do projeto): nada foi alterado. Alteracoes POSTERIORES ao rollback continuam valendo.
    limite_rollback = {}
    for e in rollback_linhas:
        k = normalizar_chave(e["nome"])
        limite_rollback[k] = max(limite_rollback.get(k, 0), e["linha"])
    if limite_rollback:
        mantidas = []
        for e in estados_alterados:
            lim = limite_rollback.get(normalizar_chave(e["nome"]))
            if lim is not None and e["linha"] < lim:
                rollback_linhas.append({**e, "motivo": f"anulada pelo rollback posterior (linha {lim})"})
            else:
                mantidas.append(e)
        estados_alterados = mantidas

    # Cabecalho com rollback = o projeto inteiro foi desfeito: nada a modelar.
    if rollback_cabecalhos:
        rollback_linhas.extend({**e, "motivo": "cabeçalho do projeto"} for e in estados_alterados)
        estados_alterados = []
    rollback = None
    if rollback_cabecalhos or rollback_linhas:
        rollback = {"total": bool(rollback_cabecalhos), "cabecalhos": rollback_cabecalhos, "linhas": rollback_linhas}

    return {
        "blocos": len(rows_ivr),
        "versao": versao,
        "ivr": ivr_texto,
        "responsavel": responsavel,
        "estados_alterados": estados_alterados,
        "rollback": rollback,
    }


def _find_next_ivr_row(linhas, row_ivr):
    """row_ivr e 1-indexado (linha do cabecalho do bloco atual). Devolve o
    1-indexado da proxima linha que mencione 'IVR' (inicio do proximo
    bloco/versao), ou len(linhas)+1 se nao houver mais nenhum."""
    for idx in range(row_ivr, len(linhas)):
        for val in linhas[idx]:
            if val and "IVR" in str(val).upper():
                return idx + 1
    return len(linhas) + 1


def parse_versionamento_bi(wb, ivr_code=None, aba_candidatas=("VersionamentoBI", "_VersionamentoBI_", "Versionamento BI")):
    """
    A aba de Versionamento BI acumula o HISTORICO de todas as versoes/
    projetos, um bloco por IVR (igual a _Versionamento_) — nao e uma lista
    exclusiva do IVR atual. Sem escopar pelo bloco do IVR informado, SPs de
    OUTRAS versoes/projetos entram como se fossem novos desta, inflando os
    CTs gerados com ScriptPoints que nao fazem parte do escopo do projeto.
    """
    aba = _achar_aba_versionamento(wb, aba_candidatas, bi=True)
    if not aba:
        return []

    linhas = _materializar_linhas(aba, 10)
    if (ivr_code or "").strip():
        rows_ivr = _find_ivr_block_rows(linhas, ivr_code)
    else:
        unico = _find_ivr_block_row(linhas, ivr_code)
        rows_ivr = [unico] if unico != -1 else []
    row_ivr = rows_ivr[-1] if rows_ivr else -1

    if row_ivr == -1:
        if (ivr_code or "").strip():
            # Um codigo de IVR FOI informado, mas nao bate com nenhum bloco
            # desta aba — isso normalmente significa que o projeto ainda nao
            # tem NENHUM ScriptPoint publicado na VersionamentoBI (comum em
            # estados "Novo estado criado" recem-adicionados, cujo SP ainda
            # nao foi documentado). Varrer a aba inteira aqui seria ERRADO:
            # misturaria SPs de OUTROS projetos/blocos como se fossem novos
            # desta versao, inflando (ou pior, filtrando incorretamente) os
            # CTs gerados. Lista vazia e o resultado correto — o motor cai
            # no comportamento de "projeto greenfield" (todas as transicoes
            # do changelog contam, sem filtro de SP) automaticamente.
            linhas_do_bloco = []
        else:
            # Sem codigo de IVR informado E sem bloco identificavel na aba
            # (sem cabecalhos de versao nenhum): mantem o comportamento
            # antigo de varrer a aba inteira, pra nao quebrar projetos
            # greenfield sem blocos de versionamento estruturados.
            linhas_do_bloco = linhas
    else:
        # Um mesmo IVR pode ter varios blocos (ex.: versao inicial + a
        # atualizacao que a sobrescreveu): todos entram no escopo.
        linhas_do_bloco = []
        for r in rows_ivr:
            # Bloco declarado como rollback: os SPs foram desfeitos, nada a modelar.
            if indica_rollback(_texto_da_linha(linhas[r - 1])):
                return []
            fim = _find_next_ivr_row(linhas, r)
            linhas_do_bloco.extend(linhas[r - 1 : fim - 1])

    sps = []
    indice_por_codigo = {}
    for valores in linhas_do_bloco:
        # Celulas de data/hora (ex.: quando a marcacao foi publicada) viram
        # string tipo "2026-07-10 00:00:00" via str() — isso bate por
        # acidente no MESMO formato regex de "codigo - descricao" ("2026"
        # seguido de hifen). Descarta qualquer valor que already seja
        # datetime/date/time NA ORIGEM, antes de virar string, pra nunca
        # cair nesse falso positivo.
        textos = [
            str(v).strip()
            for v in valores
            if v not in (None, "") and not isinstance(v, (datetime.date, datetime.datetime, datetime.time))
        ]
        if not textos:
            continue
        if any(indica_rollback(t) for t in textos):
            continue  # SP desfeito por rollback

        codigo = None
        descricao = None
        # Nome do estado costuma vir numa celula separada da mesma linha
        # (ex.: "SwitchIndicadorRentabilizacao"), sem nenhum digito — usamos
        # isso como heuristica pra distinguir do texto "codigo - descricao".
        estado = next((t for t in textos if not re.search(r"\d", t)), None)

        # Formato dominante real: "6846 - TLV_IDX_..." tudo na mesma celula.
        for t in textos:
            m = CODE_WITH_DESC_RE.match(t)
            if m:
                codigo, descricao = m.group(1), m.group(2).strip()
                break

        # Fallbacks: codigo puro numa celula, ou "spt=1234"/"ch = 1234"
        # embutido em texto (com a descricao na mesma celula, depois do
        # prefixo). Se so pegarmos o codigo e usarmos "o outro texto mais
        # longo" como descricao, o prefixo "ch = 1234 - " fica colado na
        # frente da descricao (ex.: "ch = 62004 - Chute_WhatsApp_Televendas"
        # em vez de so "Chute_WhatsApp_Televendas") — por isso extraimos a
        # descricao do que sobra APOS o match, nao do texto bruto.
        if not codigo:
            for t in textos:
                if re.fullmatch(r"\d{4,8}", t):
                    codigo = t
                    break
                m2 = SP_INLINE_RE.search(t)
                if m2:
                    codigo = m2.group(2)
                    resto = re.sub(r"^[\s\-–:]+", "", t[m2.end():])
                    if resto:
                        descricao = resto
                    break
            if codigo and not descricao:
                descricao = max((t for t in textos if t != codigo), key=len, default="")

        if not codigo:
            continue
        entrada = {"codigo": codigo, "descricao": descricao or "", "estado": estado}
        if codigo in indice_por_codigo:
            # Reaparece em bloco posterior (atualizacao): a versao mais
            # recente prevalece, mantendo a posicao original na lista.
            sps[indice_por_codigo[codigo]] = entrada
            continue
        indice_por_codigo[codigo] = len(sps)
        sps.append(entrada)
    return sps


def _abrir_workbook(spec_path_or_bytes):
    """
    Abre a SPEC em modo read_only sempre que possivel. Isso evita um bug
    conhecido do openpyxl ao interpretar imagens/desenhos embutidos (ex.: logo
    da Claro colado na planilha) com atributos de fonte fora do range
    esperado (`ValueError: Max value is 52` em CharacterProperties.pitchFamily,
    que aparece encapsulado como "Unable to read workbook"). Em modo
    read_only o openpyxl nem tenta interpretar desenhos/imagens/graficos, so
    le celulas — que e tudo que este parser precisa.
    """
    if hasattr(spec_path_or_bytes, "seek"):
        spec_path_or_bytes.seek(0)
    try:
        return openpyxl.load_workbook(spec_path_or_bytes, data_only=True, read_only=True)
    except Exception:
        if hasattr(spec_path_or_bytes, "seek"):
            spec_path_or_bytes.seek(0)
        return openpyxl.load_workbook(spec_path_or_bytes, data_only=True)


# Nomes reservados de estado de fluxo no formato Rogue: "_Start_" (ponto de
# entrada, documentado na propria aba: 'Primeiro estado com o nome reservado
# "_Start_"') e "_End_" (destino de encerramento). Mesmo comecando com "_"
# como as abas de metadado (_SpecInfo_, _Doc_, _Calendar_ etc.), estes DOIS
# sao estados de verdade e precisam ficar em lista_abas/mapa_rotas — senao o
# BFS nunca acha o ponto de entrada e transicoes que apontam pra "_End_"
# ficam sem destino resolvido.
RESERVED_FLOW_STATES = {"_start_", "_end_"}


def _enriquecer_mapa_rotas_com_fuzzy(mapa_rotas, estados):
    """Specs reais tem erros de digitacao em ALGUMAS celulas de destino (ex.:
    uma transicao aponta pra 'BemVindo_TLVPosVendaClaroHDTV', mas a aba real
    se chama 'BemVindo_TLVPosVendasClaroHDTV' — falta um 's'). Isso quebra
    silenciosamente aquela UNICA aresta do fluxo, e o estado de destino fica
    permanentemente inalcancavel pro BFS mesmo estando estruturalmente
    conectado — o erro esta so no texto digitado, nao na topologia real do
    fluxo. Por isso, uma unica vez por leitura da SPEC (nao a cada chamada de
    BFS, que seria caro — uma spec grande tem milhares de transicoes),
    escaneamos todos os destinos citados e, pra qualquer um que nao resolva
    por igualdade exata, tentamos achar exatamente UM nome de aba real muito
    parecido (similaridade >= 0.92, sem ambiguidade) e registramos esse
    alias direto em mapa_rotas — resolver_destino nem percebe a diferenca.
    """
    chaves_reais = list(mapa_rotas.keys())
    vistos = set()
    for dados in estados.values():
        for t in dados.get("transicoes", []):
            destino_bruto = t.get("destino")
            if not destino_bruto:
                continue
            chave = normalizar_chave(destino_bruto)
            if not chave or len(chave) < 8 or chave in vistos or chave in mapa_rotas:
                continue
            vistos.add(chave)
            limpo = re.sub(r"^[\d]+[.\-_ ]+", "", chave)
            if limpo in mapa_rotas:
                continue
            proximos = difflib.get_close_matches(chave, chaves_reais, n=2, cutoff=0.92)
            if len(proximos) == 1:
                mapa_rotas[chave] = mapa_rotas[proximos[0]]


def _normalizar_titulo(texto):
    txt = unicodedata.normalize("NFKD", str(texto or "").lower())
    txt = "".join(c for c in txt if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", "", txt)


def descobrir_ivr(wb, nome_projeto=None, eep_filename="", eep_jira=""):
    """Quando o usuario nao informa o codigo do IVR, descobre qual bloco da
    aba de versionamento e do projeto: primeiro pelo NOME DO PROJETO do EEP
    (o titulo do bloco repete o nome — "IVR-245421 - [CLARO TLV] ADEQUACAO
    DA URA..."), depois pelo codigo IVR no nome do arquivo/EEP, desde que
    exista na aba. Sem isso o motor pegaria o ULTIMO bloco da aba, que e de
    outro projeto. Devolve (codigo "IVR-NNNNNN" ou None, origem)."""
    titulos = {}
    for nome in wb.sheetnames:
        if not eh_aba_versionamento(nome):
            continue
        for linha in _materializar_linhas(wb[nome], 10):
            for val in linha:
                m = re.search(r"IVR\W*(\d{5,7})\W*(.*)", str(val or ""), re.IGNORECASE | re.DOTALL)
                if m and _normalizar_titulo(m.group(2)):
                    titulos.setdefault(m.group(1), set()).add(_normalizar_titulo(m.group(2)))
    if not titulos:
        return None, None

    alvo_nome = _normalizar_titulo(nome_projeto)
    if len(alvo_nome) >= 12:
        melhor = (0.0, None)
        for codigo, lista in titulos.items():
            for titulo in lista:
                if titulo.startswith(alvo_nome) or alvo_nome.startswith(titulo):
                    pontuacao = 1.0
                else:
                    pontuacao = difflib.SequenceMatcher(None, alvo_nome, titulo).ratio()
                if pontuacao > melhor[0]:
                    melhor = (pontuacao, codigo)
        if melhor[1] and melhor[0] >= 0.88:
            return f"IVR-{melhor[1]}", "nome do projeto (EEP)"

    for fonte, rotulo in ((eep_filename, "nome do arquivo do EEP"), (eep_jira, "codigo do EEP")):
        m = re.search(r"IVR\s*[-_]?\s*(\d{5,7})", str(fonte or ""), re.IGNORECASE)
        if m and m.group(1) in titulos:
            return f"IVR-{m.group(1)}", rotulo
    return None, None


def _diagnostico_versionamento(wb):
    """Resumo do que existe nas abas de versionamento, para explicar um
    resultado vazio (abas encontradas e os ultimos codigos IVR citados)."""
    abas = [n for n in wb.sheetnames if eh_aba_versionamento(n)]
    codigos = []
    for nome in abas:
        for linha in _materializar_linhas(wb[nome], 10):
            for val in linha:
                for m in re.finditer(r"IVR\W*(\d{5,7})", str(val or ""), re.IGNORECASE):
                    if m.group(1) not in codigos:
                        codigos.append(m.group(1))
    return {"abas": abas, "ultimos_ivrs": [f"IVR-{c}" for c in codigos[-6:]], "total_ivrs": len(codigos)}


def _filtrar_estados_por_cor(spec_path_or_bytes, wb, versionamento):
    """Quando so ALGUMAS linhas do bloco do projeto estao pintadas (ex.: amarelo) e as
    demais ficam em branco, o escopo do projeto sao as pintadas — as brancas costumam ser
    de outras entregas mescladas no mesmo bloco. Se todas ou nenhuma estiverem pintadas, mantem todas."""
    estados = versionamento.get("estados_alterados") or []
    if not estados or not hasattr(spec_path_or_bytes, "seek"):
        return
    try:
        from color_utils import cor_por_linha

        aba = _achar_aba_versionamento(wb, ("_Versionamento_", "Versionamento"), bi=False)
        spec_path_or_bytes.seek(0)
        cores = cor_por_linha(spec_path_or_bytes, aba.title, "C")
        spec_path_or_bytes.seek(0)
    except Exception:
        return
    marcados = [e for e in estados if e.get("linha") in cores]
    # A cor que marca as linhas dos estados (ex.: amarelo) costuma ser a MESMA usada nas celulas
    # alteradas das abas de estado, e pode ser diferente da cor do cabecalho do bloco.
    versionamento["cores_estados"] = sorted({cores[e["linha"]] for e in marcados})
    # Linhas em branco NAO saem do escopo: o amarelo marca onde ha celula alterada, mas uma linha do
    # versionamento sem cor tambem pode ser alteracao real (ex.: tempo de silencio entre concats).


def read_spec(spec_path_or_bytes, ivr_code=None, eep_nome=None, eep_filename="", eep_jira=""):
    """Le a SPEC inteira e devolve o modelo estrutural cru (sem regras de CT ainda)."""
    wb = _abrir_workbook(spec_path_or_bytes)
    lista_abas = [
        n
        for n in wb.sheetnames
        if (not n.startswith("_") or n.lower() in RESERVED_FLOW_STATES) and not eh_aba_versionamento(n)
    ]
    mapa_rotas = {normalizar_chave(n): n for n in lista_abas}

    estados = {}
    for aba in lista_abas:
        estados[aba] = parse_state_sheet(wb[aba])

    _enriquecer_mapa_rotas_com_fuzzy(mapa_rotas, estados)

    ivr_origem = "informado pelo usuario" if (ivr_code or "").strip() else None
    if not ivr_origem:
        ivr_code, ivr_origem = descobrir_ivr(wb, eep_nome, eep_filename, eep_jira)

    versionamento = parse_versionamento(wb, ivr_code)
    versionamento_bi = parse_versionamento_bi(wb, ivr_code)
    _filtrar_estados_por_cor(spec_path_or_bytes, wb, versionamento)

    # Rollback: SPs de estados cujas alteracoes foram desfeitas (e que nao tem outra alteracao valida no
    # changelog) tambem saem — senao a BI os traria de volta como "estado so no BI".
    rb = versionamento.get("rollback")
    if rb:
        if rb.get("total"):
            versionamento_bi = []
        else:
            ainda_alterados = {normalizar_chave(e["nome"]) for e in versionamento.get("estados_alterados") or []}
            desfeitos = {normalizar_chave(e["nome"]) for e in rb.get("linhas") or []} - ainda_alterados
            versionamento_bi = [
                sp for sp in versionamento_bi if not (sp.get("estado") and normalizar_chave(sp["estado"]) in desfeitos)
            ]

    # Codigo informado que nao existe nesta SPEC: ve se o nome do projeto do EEP
    # aponta para outro bloco — so para SUGERIR ao usuario (nunca usa sozinho).
    ivr_sugerido = None
    if (ivr_code or "").strip() and not versionamento.get("estados_alterados") and not versionamento_bi:
        sugerido, _ = descobrir_ivr(wb, eep_nome, eep_filename, eep_jira)
        if sugerido and sugerido.upper() != ivr_code.strip().upper():
            ivr_sugerido = sugerido

    return {
        "lista_abas": lista_abas,
        "estados": estados,
        "mapa_rotas": mapa_rotas,
        "versionamento": versionamento,
        "versionamento_bi": versionamento_bi,
        "ivr_resolvido": ivr_code,
        "ivr_origem": ivr_origem,
        "diag_versionamento": _diagnostico_versionamento(wb),
        "ivr_sugerido": ivr_sugerido,
    }


def resolver_destino(mapa_rotas, destino_bruto):
    if not destino_bruto:
        return None
    chave = normalizar_chave(destino_bruto)
    real = mapa_rotas.get(chave)
    if real:
        return real
    limpo = re.sub(r"^[\d]+[.\-_ ]+", "", chave)
    return mapa_rotas.get(limpo)
