"""
Coerencia de um CT: as condicoes de TODOS os steps precisam poder ser verdadeiras na MESMA ligacao.
Ex.: um passo que exige "Nao ligou de celular" e outro "Ligou de celular? SIM", ou a chave X ligada num estado e
desligada em outro, ou ANI Sim e ANI Nao — CT impossivel de executar. Aqui so se DETECTA; o motor usa as mesmas
extracoes para escolher caminhos que nao se contradizem.
"""
import re

_RX_NAO_CELULAR = re.compile(r"n[aã]o\s+ligou\s+de\s+celular|ligou\s+de\s+celular\??\s*[:=-]?\s*n[aã]o\b", re.IGNORECASE)
_RX_CELULAR = re.compile(r"ligou\s+de\s+celular", re.IGNORECASE)
_RX_CHAVE_ON = re.compile(r"\bchaves?\s*:?\s*\[?([A-Za-z][A-Za-z0-9_]{4,})\]?\s*(?:=\s*)?(ligad[ao]|ativad[ao]|habilitad[ao]|ativa)\b", re.IGNORECASE)
_RX_CHAVE_OFF = re.compile(r"\bchaves?\s*:?\s*\[?([A-Za-z][A-Za-z0-9_]{4,})\]?\s*(?:=\s*)?(desligad[ao]|desativad[ao]|desabilitad[ao]|inativa)\b", re.IGNORECASE)
_RX_DNIS_NA = re.compile(r"\bdnis\s+na\s+chave\s+\[?([A-Za-z][A-Za-z0-9_]{4,})\]?", re.IGNORECASE)
_RX_DNIS_FORA = re.compile(r"\bdnis\s+fora\s+d[ao]s?\s+chaves?\s+\[?([A-Za-z][A-Za-z0-9_]{4,})\]?", re.IGNORECASE)
_RX_ANI = re.compile(r"^\s*(?:[eé]\s+)?ani\s*(sim|n[aã]o)\b(?!\s+reconhecid)", re.IGNORECASE)
_RX_AH_SIM = re.compile(r"(?<!n[aã]o )(?<!n[aã]o est[aá] )\best[aá]\s+em\s+after\s*hours?", re.IGNORECASE)
_RX_AH_NAO = re.compile(r"n[aã]o\s+est[aá]\s+em\s+after\s*hours?", re.IGNORECASE)
_RX_RTDM = re.compile(r"rtdm\s+cliente\s+(apenas\s+res\w+|apenas\s+m[oó]vel|res\w+\s+e\s+m[oó]vel)", re.IGNORECASE)


def _segmentos(acao):
    m = re.search(r"\((.*)\)(?:\s*➜.*)?\s*$", str(acao or ""), re.DOTALL)
    if not m:
        return []
    return [x.strip() for x in re.split(r"\s+>\s+", m.group(1)) if x.strip()]


def fatos_do_texto(texto):
    """[(assunto, valor)] que um trecho de condicao afirma."""
    fatos = []
    t = str(texto or "")
    if _RX_NAO_CELULAR.search(t):
        fatos.append(("liga de celular", "não"))
    elif _RX_CELULAR.search(t):
        fatos.append(("liga de celular", "sim"))
    for rx, valor in ((_RX_CHAVE_ON, "ativa"), (_RX_DNIS_NA, "ativa"), (_RX_CHAVE_OFF, "desativada"), (_RX_DNIS_FORA, "desativada")):
        for m in rx.finditer(t):
            nome = m.group(1)
            if re.fullmatch(r"ani(sim|nao)", re.sub(r"[^a-z]", "", nome.lower())):
                continue   # "Chave ANISIM desativada" e uma chave, nao o perfil do ANI
            fatos.append((f"chave {nome}", valor if rx in (_RX_CHAVE_ON, _RX_DNIS_NA, _RX_CHAVE_OFF, _RX_DNIS_FORA) and valor else valor))
    m = _RX_ANI.match(t)
    if m:
        fatos.append(("ANI", "sim" if m.group(1).lower() == "sim" else "não"))
    if _RX_AH_NAO.search(t):
        fatos.append(("After Hours", "não"))
    elif _RX_AH_SIM.search(t):
        fatos.append(("After Hours", "sim"))
    for m in _RX_RTDM.finditer(t):
        fatos.append(("produtos do cliente (RTDM)", re.sub(r"\s+", " ", m.group(1).lower())))
    return fatos


def conflitos_do_ct(steps):
    """[{assunto, a:(valor, step), b:(valor, step)}] — afirmacoes contraditorias entre os steps do CT."""
    vistos = {}
    conflitos = []
    for st in steps or []:
        acao = str(st.get("acao") or "")
        if acao.startswith("Ligar na URA"):
            m = re.search(r"ANI\s*(Sim|Não|Nao)", acao, re.IGNORECASE)
            fatos = [("ANI", "sim" if m and m.group(1).lower() == "sim" else "não")] if m else []
        else:
            fatos = []
            for seg in _segmentos(acao):
                fatos += fatos_do_texto(seg)
        for assunto, valor in fatos:
            if assunto in vistos and vistos[assunto][0] != valor:
                par = (vistos[assunto][0], vistos[assunto][1], valor, st.get("step_num"))
                if not any(c["assunto"] == assunto for c in conflitos):
                    conflitos.append({"assunto": assunto, "a": (par[0], par[1]), "b": (par[2], par[3])})
            else:
                vistos.setdefault(assunto, (valor, st.get("step_num")))
    return conflitos
