"""Mantis.sec · ajudantes de texto bilíngue usados pelos geradores de conteúdo."""


def P(pt, en):
    return {"pt": pt, "en": en}


def op(pt, en, ok=False, fb_pt="", fb_en=""):
    o = {"texto": P(pt, en), "ok": ok}
    if fb_pt:
        o["fb"] = P(fb_pt, fb_en)
    return o


def termo(t_pt, t_en, d_pt, d_en, dia_pt="", dia_en="", cid_pt="", cid_en=""):
    tm = {"termo": P(t_pt, t_en), "def": P(d_pt, d_en)}
    if dia_pt:
        tm["dia"] = P(dia_pt, dia_en)
    if cid_pt:
        tm["cidade"] = P(cid_pt, cid_en)
    return tm


def item(id_, pt, en, det_pt="", det_en=""):
    i = {"id": id_, "texto": P(pt, en)}
    if det_pt:
        i["detalhe"] = P(det_pt, det_en)
    return i
