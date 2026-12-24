"""Embed the handwriting fonts (Iansui, Xiaolai for simplified-only characters, Caveat; SIL OFL) as base64 @font-face, subset to the characters a box uses."""
import argparse, base64, io, json, mimetypes, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, "fonts")

def warn(msg):
    print("warning:", msg, file=sys.stderr)

def parse_range(s):
    out = set()
    for part in s.split(","):
        part = part.strip().replace("U+", "")
        if not part:
            continue
        if "-" in part:
            a, b = part.split("-")
            out.update(range(int(a, 16), int(b, 16) + 1))
        else:
            out.add(int(part, 16))
    return out


def urange(cps):
    cps = sorted(cps)
    out, i = [], 0
    while i < len(cps):
        j = i
        while j + 1 < len(cps) and cps[j + 1] == cps[j] + 1:
            j += 1
        out.append("U+%x" % cps[i] if i == j else "U+%x-%x" % (cps[i], cps[j]))
        i = j + 1
    return ",".join(out)


def subset(data, cps):
    try:
        from fontTools import subset as fts
        from fontTools.ttLib import TTFont
    except ImportError:
        if not getattr(subset, '_warned', False):
            subset._warned = True
            sys.stderr.write('提醒：沒有安裝 fonttools / brotli，字體會整包塞進去，檔案會很胖（約 2.5 MB）。執行下面這行（就是你剛剛用來跑 build 的那個 python）再 build 一次會小很多：\n  ' + '"' + sys.executable + '" -m pip install fonttools brotli\n')
        return None
    try:
        f = TTFont(io.BytesIO(data))
        opts = fts.Options()
        opts.flavor = "woff2"
        opts.layout_features = ["*"]
        s = fts.Subsetter(opts)
        s.populate(unicodes=cps)
        s.subset(f)
        buf = io.BytesIO()
        f.flavor = "woff2"
        f.save(buf)
        return buf.getvalue()
    except Exception as e:  # 精簡失敗就整塊嵌入
        warn("字體精簡失敗（%s），改為整塊嵌入" % e)
        return None


def font_css(text):
    cps = {ord(c) for c in text if ord(c) > 32}
    css, total = [], 0
    # 簡體字：芫荽只有繁體，芫荽沒有的字（们、这、说……）從同一位作者系列的小賴字體補上，字形一樣是手寫風
    xl, extra, small = os.path.join(FONTS, "xiaolai", "xiaolai-sc-extra-400-normal.woff2"), set(), None
    if os.path.isfile(xl):
        raw = open(xl, "rb").read()
        try:
            from fontTools.ttLib import TTFont
            extra = set(TTFont(io.BytesIO(raw)).getBestCmap()) & cps
        except ImportError:
            extra = {c for c in cps if c >= 0x2e80}
        if extra:
            small = subset(raw, extra)
            data = small or raw
            total += len(data)
            css.append("@font-face{font-family:'Hand';font-display:block;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}"
                       % (base64.b64encode(data).decode(), urange(extra)))
    cps_ian = cps - extra if extra and small else cps
    ian = os.path.join(FONTS, "iansui")
    if os.path.isdir(ian):
        table = json.load(open(os.path.join(ian, "unicode.json"), encoding="utf-8"))
        for key, rng in table.items():
            need = parse_range(rng) & cps_ian
            if not need:
                continue
            name = "iansui-%s-400-normal.woff2" % key.strip("[]")
            path = os.path.join(ian, name)
            if not os.path.isfile(path):
                continue
            raw = open(path, "rb").read()
            small = subset(raw, need)
            data, rr = (small, urange(need)) if small else (raw, rng)
            total += len(data)
            css.append("@font-face{font-family:'Hand';font-display:block;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}"
                       % (base64.b64encode(data).decode(), rr))
    cav = os.path.join(FONTS, "caveat", "caveat-latin-400-normal.woff2")
    if os.path.isfile(cav):
        raw = open(cav, "rb").read()
        latin = {c for c in cps if c < 0x250} | {ord(c) for c in "Merry Christmas To Admit One Two"}
        small = subset(raw, latin)
        data = small or raw
        total += len(data)
        css.append("@font-face{font-family:'Caveat';font-display:block;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:U+0000-00FF,U+2000-206F}"
                   % base64.b64encode(data).decode())
    if not css:
        warn("找不到 fonts/ 資料夾，盒子會用系統字體")
    return "\n".join(css), total


