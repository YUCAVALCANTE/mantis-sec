#!/usr/bin/env python3
"""Mantis.sec · gera o conteúdo do jogo: conteudo/mundos.json e conteudo/missoes/<id>.json.

    python3 ferramentas/gerar_missoes.py            # grava os arquivos
    python3 ferramentas/gerar_missoes.py --conferir # só confere se estão em dia (usado no CI)

O conteúdo das missões mora em ferramentas/missoes_*.py. Formato de uma etapa (lido por js/jogo/motor.js):
    quem       mantis | iris | volt
    pergunta   falas da personagem (podem ter **destaque**)
    dados      tabela mostrada junto (opcional)
    previsao   { pergunta, opcoes, certa, explica }: escolher e dizer a certeza ANTES de ver a bancada
    bancada    { tipo, ... } uma das bancadas de js/jogo/bancadas.js
    resposta   { tipo: 'meta' } | { tipo: 'escolha', opcoes } | { tipo: 'numero', valor, tol, erros }
    pistas     degraus; o último é sempre um exemplo resolvido
    regra      frase para o relatório de defesa
Tudo é fictício: escola Trilha Lúmen, clínica Vila Sol, domínios .exemplo e chaves pub_demo_/sec_demo_.
O conferidor também barra qualquer coisa com cara de segredo de verdade e endereço real de banco.
"""
import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DEST = RAIZ / "conteudo"
sys.path.insert(0, str(RAIZ / "ferramentas"))

from textos import P  # noqa: E402
from missoes_1a4 import MUNDOS_1A4, MISSOES_1A4  # noqa: E402
from missoes_5a8 import MUNDOS_5A8, MISSOES_5A8  # noqa: E402
from missoes_9a10 import MUNDOS_9A10, MISSOES_9A10  # noqa: E402

MUNDOS = list(MUNDOS_1A4) + list(MUNDOS_5A8) + list(MUNDOS_9A10)
MISSOES = list(MISSOES_1A4) + list(MISSOES_5A8) + list(MISSOES_9A10)
try:
    from projeto_final import PROJETO  # noqa: E402
except ImportError:
    PROJETO = None

# Os 10 mundos do GDD, em 4 atos (NIST: identificar, proteger, detectar, responder e recuperar)
ATOS = [
    {"no": P("Ato I", "Act I"), "nome": "Inventory", "sub": P("Inventário: saber o que existe", "Inventory: know what exists"), "mundos": ["01"]},
    {"no": P("Ato II", "Act II"), "nome": "Protection", "sub": P("Proteção: identidade, chaves e confiança", "Protection: identity, keys and trust"), "mundos": ["02", "03", "04"]},
    {"no": P("Ato III", "Act III"), "nome": "Investigation", "sub": P("Investigação: sinais, iscas, escudos e privacidade", "Investigation: signals, lures, shields and privacy"), "mundos": ["05", "06", "07", "08"]},
    {"no": P("Ato IV", "Act IV"), "nome": "Resilience", "sub": P("Resiliência: responder e recuperar", "Resilience: respond and recover"), "mundos": ["09", "10"]},
]
TODOS = [
    ("01", "Assets", P("Ativos, ameaças, vulnerabilidades e riscos", "Assets, threats, vulnerabilities and risks")),
    ("02", "Identity", P("Autenticação e autorização", "Authentication and authorisation")),
    ("03", "Keys", P("Criptografia, hashes e segredos", "Cryptography, hashes and secrets")),
    ("04", "Trust", P("Menor privilégio e segmentação", "Least privilege and segmentation")),
    ("05", "Signals", P("Logs, alertas e anomalias", "Logs, alerts and anomalies")),
    ("06", "Deception", P("Phishing e engenharia social", "Phishing and social engineering")),
    ("07", "Shields", P("Segurança de aplicações", "Application security")),
    ("08", "Privacy", P("Minimização, retenção e acesso a dados", "Data minimisation, retention and access")),
    ("09", "Response", P("Triagem, contenção e recuperação", "Triage, containment and recovery")),
    ("10", "Resilience", P("Plano defensivo e continuidade", "Defensive plan and continuity")),
]
FUTUROS = [{"numero": n, "nome": nome, "tema": tema} for n, nome, tema in TODOS if n not in {m["numero"] for m in MUNDOS}]

# Nada com cara de segredo real ou de endereço do banco de verdade pode entrar no conteúdo (pedido da coleção).
PROIBIDO = [r"sb_(secret|publishable)_[A-Za-z0-9_-]{6,}", r"[a-z0-9]{20}\.supabase\.co", r"eyJ[A-Za-z0-9_-]{10,}\.", r"gh[pousr]_[A-Za-z0-9]{20,}",
            r"AKIA[0-9A-Z]{16}", r"(?<![A-Za-z0-9_-])sk-[A-Za-z0-9_-]{20,}", r"yucavalcante\.com"]


def conferir_conteudo():
    ruins = []
    ids = [m["id"] for m in MISSOES]
    if len(ids) != len(set(ids)):
        ruins.append("ids de missão repetidos")
    for m in MUNDOS:
        for i in m["missoes"]:
            if i not in ids:
                ruins.append(f"mundo {m['numero']}: missão {i} não existe")
    for m in MISSOES:
        txt = json.dumps(m, ensure_ascii=False)
        for p in PROIBIDO:
            if re.search(p, txt):
                ruins.append(f"{m['id']}: conteúdo com padrão proibido ({p})")
        for et in m["etapas"] + [m["transferencia"]]:
            if len(et.get("pistas", [])) < 2:
                ruins.append(f"{m['id']}: etapa com menos de 2 pistas")
            r = et.get("resposta", {})
            if r.get("tipo") == "escolha" and sum(1 for o in r["opcoes"] if o.get("ok")) != 1:
                ruins.append(f"{m['id']}: escolha sem exatamente uma certa")
            b = et.get("bancada")
            if b and b["tipo"] == "ordenar" and sorted(b["ordem"]) != sorted(i["id"] for i in b["itens"]):
                ruins.append(f"{m['id']}: ordenar com ordem incompleta")
            if b and b["tipo"] == "controles":
                ataques = {a["id"] for a in b["ataques"]}
                sol = [c for c in b["controles"] if c["id"] in b.get("solucao", [])]
                if not sol or {x for c in sol for x in c["bloqueia"]} != ataques or any(c["quebra"] for c in sol) or len(sol) > b.get("maximo", 99):
                    ruins.append(f"{m['id']}: controles sem solução válida")
            for ch in ("pt", "en"):
                if any(ch not in (p or {}) for p in et.get("pistas", [])):
                    ruins.append(f"{m['id']}: pista sem {ch}")
    return ruins


def arquivos():
    out = {DEST / "mundos.json": {"versao": 1, "projeto": bool(PROJETO), "mundos": MUNDOS, "atos": ATOS, "futuros": FUTUROS}}
    for m in MISSOES:
        out[DEST / "missoes" / f"{m['id']}.json"] = m
    if PROJETO:
        out[DEST / "projeto.json"] = PROJETO
    return {p: json.dumps(d, ensure_ascii=False, indent=1) + "\n" for p, d in out.items()}


def main():
    conferir = "--conferir" in sys.argv
    ruins = conferir_conteudo()
    for p, txt in arquivos().items():
        if conferir:
            if not p.exists() or p.read_text(encoding="utf-8") != txt:
                ruins.append(str(p.relative_to(RAIZ)))
        else:
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(txt, encoding="utf-8")
    minimo = len(MISSOES) + (1 if PROJETO else 0)
    esquema = (RAIZ / "supabase" / "esquema.sql").read_text(encoding="utf-8")
    if f"'missoes', 'concluida', {minimo})" not in esquema:
        ruins.append(f"supabase/esquema.sql (o mínimo do certificado deve ser {minimo})")
    if ruins:
        print("Conteúdo com problema ou desatualizado (rode python3 ferramentas/gerar_missoes.py):", *ruins, sep="\n  ")
        sys.exit(1)
    print("conteúdo do jogo em dia" if conferir else f"{len(MISSOES)} missões gravadas em conteudo/")


if __name__ == "__main__":
    main()
