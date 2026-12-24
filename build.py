"""keepsake-box 3D：配方 JSON → 單一 HTML（離線可開）
用法：python3 build.py recipe.json out.html [--sheet] [--only 3]　｜　--validate 只檢查　｜　--doctor 檢查環境
--sheet：做完再把每一樣拿起來拍正面、側面、背面、俯視，拼成一張「聯絡表」圖（要 node + playwright），讓你自己看哪裡粗。
three.js 0.170（MIT，engine/vendor/）和字體（fonts/，OFL）會一起塞進檔案。"""
import sys, json, os, importlib.util
here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('mb', os.path.join(here, 'fontpack.py')); mb = importlib.util.module_from_spec(spec); spec.loader.exec_module(mb)
import re
# three.js 以普通 <script> 內嵌：把最後的 export{a as X,...} 改成 window.__THREE={X:a,...}（claude.ai 的網頁殼不讓 blob 動態 import）
three = open(os.path.join(here, 'engine', 'vendor', 'three.module.min.js'), encoding='utf-8').read()
m = list(re.finditer(r'export\{([^}]*)\};?', three))[-1]
pairs = [x.strip().split(' as ') for x in m.group(1).split(',')]
three = '(()=>{' + three[:m.start()] + ';window.__THREE=Object.freeze({' + ','.join(f'{b}:{a}' for a, b in pairs) + '});' + three[m.end():] + '})();'
three = three.replace('</script', '<\\/script')
WARNS = []
def warn(m): WARNS.append(m); print('提醒：' + m, file=sys.stderr)
SHEET = '--sheet' in sys.argv; VALIDATE = '--validate' in sys.argv; DOCTOR = '--doctor' in sys.argv; ONLY = None
_a = []
for i, a in enumerate(sys.argv):
  if a == '--only' or a.startswith('--only='):
    v = a.split('=', 1)[1] if '=' in a else (sys.argv[i + 1] if i + 1 < len(sys.argv) else '')
    try: ONLY = int(v)
    except ValueError: sys.exit('--only 後面要接第幾樣（從 1 數），例如 --only 3')
    if '=' not in a: sys.argv[i + 1] = '--only-value'
  elif a not in ('--sheet', '--validate', '--doctor', '--only-value'): _a.append(a)
sys.argv = _a
USAGE = '用法：python3 build.py 配方.json 輸出.html [--sheet] [--only 3]\n　　　python3 build.py 配方.json --validate（只檢查，不做盒子）\n　　　python3 build.py --doctor（開工前檢查環境）'
if DOCTOR:
  import shutil, subprocess, platform
  ok = lambda b, m, fix='': print(('  ✓ ' if b else '  ✗ ') + m + ('' if b or not fix else '\n      → ' + fix))
  print('檢查環境：')
  ok(sys.version_info >= (3, 8), f'Python {platform.python_version()}（{sys.executable}）', '需要 Python 3.8 以上')
  try: import fontTools, brotli; ok(True, '字型壓縮（fonttools、brotli）：有，盒子大約 1.2 MB')
  except ImportError: ok(False, '字型壓縮（fonttools、brotli）：沒有，盒子會胖到 2.5 MB 以上（還是能用）', f'"{sys.executable}" -m pip install fonttools brotli')
  print('下面是拍聯絡表（--sheet）才需要的：')
  node = shutil.which('node'); ok(bool(node), 'node' + (f'：{node}' if node else ''), '裝 Node.js（https://nodejs.org）')
  if node:
    pw = subprocess.run(['node', '-e', "try{const{chromium}=require('playwright');console.log(chromium.executablePath())}catch(e){process.exit(2)}"], cwd=here, capture_output=True, text=True)
    ok(pw.returncode == 0, 'playwright 套件', '在這個資料夾跑：npm i playwright')
    cands = [os.environ.get('KEEPSAKE_CHROME'), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium']
    sysb = next((c for c in cands if c and os.path.exists(c)), None)
    own = pw.returncode == 0 and os.path.exists(pw.stdout.strip())
    ok(bool(sysb or own), '瀏覽器：' + (f'電腦上的 {sysb}' if sysb else ('playwright 自己的 Chromium' if own else '找不到')), 'npx playwright install chromium（約 150 MB）；或設環境變數 KEEPSAKE_CHROME 指到你的 Chrome')
  print('拍聯絡表有問題時，build 也會印出原因和該跑的指令。')
  sys.exit(0)
if len(sys.argv) < (2 if VALIDATE else 3): sys.exit(USAGE)
if VALIDATE and len(sys.argv) < 3: sys.argv.append(os.devnull)
def _lead0(t):
  # 寫成 .5 的數字（JSON 不收）自動補成 0.5；字串裡面（例如 SVG）不動
  out, ins, esc, last = [], False, False, ''
  for i, ch in enumerate(t):
    if ins:
      out.append(ch)
      if esc: esc = False
      elif ch == '\\': esc = True
      elif ch == '"': ins = False
      continue
    if ch == '"': ins = True
    elif ch == '.' and i + 1 < len(t) and t[i + 1].isdigit() and last in '[,:-': out.append('0')
    out.append(ch)
    if not ch.isspace(): last = ch
  return ''.join(out)
_src = open(sys.argv[1], encoding='utf-8').read()
try: r = json.loads(_src)
except json.JSONDecodeError as e:
  try: r = json.loads(_lead0(_src)); print('提醒：配方裡有寫成 .5 的數字，JSON 要寫 0.5；這次已經自動補上了。', file=sys.stderr)
  except json.JSONDecodeError: sys.exit(f'配方不是合法的 JSON：第 {e.lineno} 行第 {e.colno} 個字附近，{e.msg}')
rdir = os.path.dirname(os.path.abspath(sys.argv[1]))
if ONLY is not None:
  _its = r.get('items', [])
  if not 1 <= ONLY <= len(_its): sys.exit(f'--only {ONLY}：這盒只有 {len(_its)} 樣（從 1 數）')
  r['items'] = [_its[ONLY - 1]]; r['letter'] = False
  print(f'只做第 {ONLY} 樣（{_its[ONLY - 1].get("title") or _its[ONLY - 1].get("thing")}），信先拿掉；做完整盒時把 --only 拿掉', file=sys.stderr)
# 照片可以直接寫檔案路徑（相對於配方所在的資料夾）：build 時讀進來變成 data:，成品還是一個離線檔
import base64, mimetypes
_IMGX = ('.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg', '.avif', '.bmp')
def _inline(v, where):
  if not isinstance(v, str) or v.startswith('data:') or '://' in v or v.lstrip().startswith('<'): return v
  if not v.lower().endswith(_IMGX): return v
  pth = v if os.path.isabs(v) else os.path.join(rdir, v)
  if not os.path.isfile(pth): warn(f'{where} 的圖「{v}」找不到（路徑從配方所在的資料夾算起），會是空白的'); return v
  mt = mimetypes.guess_type(pth)[0] or 'image/jpeg'
  raw = open(pth, 'rb').read()
  if len(raw) > 3*1024*1024: warn(f'{where} 的圖「{v}」有 {len(raw)//1024//1024} MB，整盒會變大；縮小一點再放會比較好開')
  return f'data:{mt};base64,' + base64.b64encode(raw).decode()
def _walk_imgs(o, path):
  if isinstance(o, dict):
    for k, v in list(o.items()):
      here_p = f'{path}.{k}' if path else k
      if k in ('photo', 'image') and isinstance(v, str): o[k] = _inline(v, here_p)
      elif k == 'frames' and isinstance(v, list): o[k] = [_inline(x, f'{here_p}[{i}]') for i, x in enumerate(v)]
      else: _walk_imgs(v, here_p)
  elif isinstance(o, list):
    for i, v in enumerate(o): _walk_imgs(v, f'{path}[{i}]')
_walk_imgs(r, '')
src = os.path.join(here, 'engine', 'src'); parts = [os.path.join(src, f) for f in sorted(os.listdir(src)) if f[0].isdigit()]
# 配方的 "scripts": ["我們的小東西.js"]：自己寫的物件（THINGS.xxx = it => ({obj, h})），路徑相對於配方，插在內建物件之後、場景之前
extra = [os.path.join(rdir, x) for x in r.get('scripts', [])]
for x in extra:
  if not os.path.isfile(x): sys.exit(f'找不到 scripts 裡的檔案：{x}')
at = next(i for i, f in enumerate(parts) if os.path.basename(f).startswith('4_'))
parts = parts[:at] + extra + parts[at:]
code = [open(f, encoding='utf-8').read() for f in parts]
html = ''.join(code)
# 檢查配方：寫錯的物件名字會悄悄變成票根，先在這裡說
known = set(re.findall(r'THINGS\.(\w+)\s*=', html))
for i, it in enumerate(r.get('items', [])):
  k = it.get('thing') or it.get('type')
  if k is not None and k not in known: sys.exit(f'items[{i}]（{it.get("title") or it.get("label") or ""}）的 thing「{k}」不存在，這次沒有做出盒子（不然它會變成一張莫名其妙的票根）。可用的有：{", ".join(sorted(known))}')
  if k is None: print(f'提醒：items[{i}]（{it.get("title") or it.get("label") or ""}）沒寫 thing，會做成票根', file=sys.stderr)
  if len(str(it.get('note', ''))) > 80: print(f'提醒：items[{i}] 的悄悄話有 {len(str(it["note"]))} 個字，背面可能放不下，長的話寫進信裡', file=sys.stderr)
# 其他寫錯會默默換掉的名字：小畫、印章圖案、動物起點、材質；還有沒給圖的相片類
scenes = set(re.findall(r"FILM_SCENES\.(\w+)\s*=", html)) | set(re.findall(r"FILM_SCENES\[['\"]([^'\"]+)['\"]\]\s*=", html))
sm = re.search(r'const STAMPS = \{(.{0,6000})', html, re.S); stamps = set(re.findall(r'(\w+)\s*:\s*\(', sm.group(1)[:sm.group(1).find('\n};') if '\n};' in sm.group(1) else 6000])) if sm else set()
pm = re.search(r'const CRITTER_PRESETS = \{(.*?)\n\};', html, re.S); presets = set(re.findall(r'^\s+(\w+):\s*\{', pm.group(1), re.M)) if pm else set()
mats = {'clay', 'toy', 'felt', 'crochet', 'wood', 'plush'} | set(re.findall(r'CRITTER_MATS\.([A-Za-z_]\w*)\s*=', html))
wears = set(re.findall(r'WEARS\.([A-Za-z_]\w*)\s*=', html)) - {'crossstitch'}
img = lambda v: isinstance(v, str) and (v.startswith('data:') or '://' in v or v.startswith('/') or '.' in v[-6:])
_w = r.get('wrap') or {}
if _w.get('stamp') and (_w.get('material') or 'kraft') != 'stamped': warn(f'wrap.stamp 只有 wrap.material 是 "stamped" 時才會蓋上去，現在是「{_w.get("material") or "kraft"}」，印章不會出現')
for sh in (((r.get('wrap') or {}).get('stamp') or {}).get('shapes') or []) + ((r.get('lining') or {}).get('shapes') or [] if isinstance(r.get('lining'), dict) else []):
  if isinstance(sh, dict):
    sv = sh.get('svg') or ''
    if not sv.strip().startswith('<svg'): warn('自畫印章要寫成 {"svg": "<svg viewBox=…>…</svg>"}')
    elif 'fill="none"' in sv: warn('自畫印章只會把形狀「填滿」蓋上去，fill="none" 的線條不會出現；畫粗粗的一色剪影')
for sh in ((r.get('wrap') or {}).get('stamp') or {}).get('shapes') or []:
  if isinstance(sh, str) and re.fullmatch(r'[A-Za-z]{3,}', sh) and sh not in stamps: warn(f'印章圖案「{sh}」不是內建圖案，會直接蓋成這幾個字母。內建的有：{", ".join(sorted(stamps))}')
for i, it in enumerate(r.get('items', [])):
  k = it.get('thing') or it.get('type'); nm = f'items[{i}]（{it.get("title") or it.get("caption") or k}）'
  sc = it.get('scene')
  if sc and sc not in scenes: warn(f'{nm} 的 scene「{sc}」沒有人畫過（引擎不附現成的圖），會是一張空白相紙。要嘛放 photo，要嘛在 scripts 裡寫 FILM_SCENES.{sc} = (g, w, h, r) => {{…}}')
  if k == 'book' and not it.get('pages'): warn(f'{nm} 沒有 pages，會是一本空白的書。一頁寫一個 {{"image": …, "text": …}}（見 RECIPE.md「繪本」）')
  if k in ('polaroid', 'postcard', 'slide') and not it.get('photo') and not sc: warn(f'{nm} 沒有圖，會是一張空白相紙。可以放照片，或放你自己畫的圖（SVG、畫圖工具都行，見 RECIPE.md「圖從哪裡來」）')
  if k == 'film':
    fr = (it.get('film') or {}).get('frames') or []
    if not fr or any(not (img(f) or f in scenes) for f in fr): warn(f'{nm} 的膠片有格子沒有圖，會是空白的')
  if k == 'critter':
    c = it.get('critter') or {}; pr = c.get('preset') or it.get('preset')
    if pr and pr not in presets: warn(f'{nm} 的 preset「{pr}」不存在，會用熊當起點。可用的有：{", ".join(sorted(presets))}')
    ms = [c.get('material') or it.get('material')] + list((c.get('materials') or {}).values())
    for m in ms:
      if m and m not in mats: warn(f'{nm} 的材質「{m}」不存在，會變成黏土。可用的有：{", ".join(sorted(mats))}')
    for x in c.get('extras') or []:
      m = x.get('material')
      if m and m not in mats | wears: warn(f'{nm} 的配件材質「{m}」不存在，會變成黏土。配件可以穿動物身上的料子，也可以穿 built 的任何一件衣服：{", ".join(sorted(mats | wears))}')
  if k == 'built':
    shapes = {'sphere', 'box', 'capsule', 'cylinder', 'cone', 'torus', 'lathe', 'extrude', 'flame', 'tube'}
    ps = it.get('parts') or []
    if not ps: warn(f'{nm} 沒有 parts，會是空的')
    for j, p in enumerate(ps):
      if p.get('shape') and p['shape'] not in shapes: warn(f'{nm} 的 parts[{j}] 形狀「{p["shape"]}」不存在，會變成球。可用的有：{", ".join(sorted(shapes))}')
      m = p.get('material') or it.get('material')
      if m and m not in ('clay', 'wood', 'felt', 'plush', 'toy', 'knit', 'ceramic', 'crossstitch', 'satin', 'crochet', 'metal', 'leather', 'suede', 'carved', 'jelly', 'glass', 'stained'): warn(f'{nm} 的 parts[{j}] 材質「{m}」積木還不能穿，會變成黏土。可用的有：ceramic, clay, crochet, crossstitch, felt, carved, leather, glass, jelly, metal, satin, stained, suede, knit, plush, toy, wood')
      pt = p.get('pattern')
      if pt:
        if not pt.get('svg') and not pt.get('text'): warn(f'{nm} 的 parts[{j}] 有 pattern 但沒有 svg 也沒有 text')
        if m == 'plush': warn(f'{nm} 的 parts[{j}] 毛絨還不能放花紋，會被忽略')
        if p.get('shape', 'sphere') not in ('lathe', 'sphere', 'extrude'): warn(f'{nm} 的 parts[{j}] 花紋只能放在 lathe、sphere、extrude 上')
      if p.get('pin') and p.get('shape') != 'extrude': warn(f'{nm} 的 parts[{j}] 的 pin 只能給 extrude（扁的東西）')
      if 'on' in p and not (isinstance(p['on'], int) and 0 <= p['on'] < j): warn(f'{nm} 的 parts[{j}] 的 on 要寫在它前面的零件編號（0～{j-1}）')
# SVG 先解析一次：一個沒轉義的 & 或沒關好的標籤，瀏覽器會整張畫成空白，而且不報錯
import xml.etree.ElementTree as _ET
def _svgs(o, path):
  if isinstance(o, dict):
    for k, v in o.items(): yield from _svgs(v, f'{path}.{k}' if path else k)
  elif isinstance(o, list):
    for i, v in enumerate(o): yield from _svgs(v, f'{path}[{i}]')
  elif isinstance(o, str) and o.lstrip().startswith('<svg'): yield path, o
for _p, _sv in _svgs(r, ''):
  try: _ET.fromstring(_sv)
  except _ET.ParseError as e:
    ln, col = e.position; line = _sv.splitlines()[ln - 1] if _sv.splitlines() else _sv
    near = line[max(0, col - 20):col + 20]
    hint = '（& 要寫成 &amp;）' if '&' in line[max(0, col - 3):col + 3] or 'not well-formed' in str(e) and '&' in near else ''
    warn(f'{_p} 的 SVG 壞了，瀏覽器會畫成空白：第 {ln} 行第 {col} 個字附近「{near}」{hint}')
# 每樣東西身上的小吊牌已經拿掉了（只有純享版）；tag 是盒子外面那張吊牌
if 'tags' in r or 'tagToggle' in r: warn('每樣東西身上的小吊牌已經拿掉了，「tags」不用寫：悄悄話一律是轉到背面時自己浮出來；盒子外面那張吊牌的 to、from、顏色寫在「tag」')
if r.get('tag') is True: warn('「tag」是盒子外面那張吊牌，寫物件改內容、寫 false 拿掉')
if len(r.get('items', [])) > 9: print(f'提醒：{len(r["items"])} 樣東西，盒子會很擠，建議 5～8 樣', file=sys.stderr)
text = json.dumps(r, ensure_ascii=False) + '點一下緞帶拿一樣起來看看拖著轉，翻到背面看悄悄話點旁邊放回去To Admit One×'
css = mb.font_css(text); css = css[0] if isinstance(css, tuple) else css
html = html.replace('/*THREE*/', three, 1).replace('/*RECIPE*/{}/*END*/', '/*RECIPE*/' + json.dumps(r, ensure_ascii=False).replace('</', '<\\/') + '/*END*/', 1).replace('/*FONTS*/ /*ENDFONTS*/', '/*FONTS*/' + css + '/*ENDFONTS*/', 1)
html = html.replace('<title>A gift</title>', '<title>' + (r.get('title') or 'A gift') + '</title>')
if not VALIDATE: open(sys.argv[2], 'w', encoding='utf-8').write(html); print(len(html)//1024, 'KB')
# 小帳：這盒有什麼。看不到圖的時候，至少對一次帳
def _mats(it):
  ms = []
  def add(m):
    if m and m not in ms: ms.append(m)
  add(it.get('material'))
  c = it.get('critter') or {}; add(c.get('material'))
  for v in (c.get('materials') or {}).values(): add(v)
  for x in c.get('extras') or []: add(x.get('material'))
  for p in it.get('parts') or []: add(p.get('material'))
  subs = list(it.get('riders') or [])
  for k in ('inside', 'center'):
    sp = it.get(k); subs += sp if isinstance(sp, list) else [sp]
  for sp in subs:
    if isinstance(sp, dict):
      add(sp.get('material'))
      for p in sp.get('parts') or []: add(p.get('material'))
  return ms
# 用了幾塊、哪些形狀：看不到圖的 agent 也讀得到自己交出了什麼（mirror、radial 照實際數量算）
def _shapes(it):
  lists = [it.get('parts') or []]
  subs = list(it.get('riders') or [])
  for k in ('inside', 'center'):
    sp = it.get(k); subs += sp if isinstance(sp, list) else [sp]
  lists += [sp.get('parts') or [] for sp in subs if isinstance(sp, dict)]
  lists.append((it.get('critter') or {}).get('extras') or [])
  cnt, n = {}, 0
  for L in lists:
    for p in L:
      if not isinstance(p, dict): continue
      m = {'x': 2, 'z': 2, 'both': 4}.get(p.get('mirror'), 1) * max(1, int((p.get('radial') or {}).get('count', 1) if isinstance(p.get('radial'), dict) else 1))
      sh = p.get('shape') or 'sphere'; cnt[sh] = cnt.get(sh, 0) + m; n += m
  return n, cnt
def _shape_line(it):
  n, cnt = _shapes(it)
  if not n: return ''
  what = '、'.join(f'{k} {v}' for k, v in sorted(cnt.items(), key=lambda kv: -kv[1]))
  return (f'動物身體之外加了 {n} 塊' if it.get('thing') == 'critter' else f'{n} 塊') + f'：{what}'
_items = r.get('items', [])
print(f'這盒有 {len(_items)} 樣：')
for i, it in enumerate(_items):
  k = it.get('thing') or it.get('type') or 'ticket'
  t = it.get('title') or it.get('caption') or ''
  ms = _mats(it); extra = []
  if any(p.get('fill') for p in it.get('parts') or []): extra.append('有液體')
  if any(p.get('shape') == 'flame' for p in it.get('parts') or []): extra.append('有火')
  if any(p.get('engrave') for p in it.get('parts') or []): extra.append('有刻字')
  if it.get('note'): extra.append('背面有悄悄話')
  print(f'  {i + 1}. {t or "（沒有名字）"}｜{k}' + (f'｜{"、".join(ms)}' if ms else '') + (f'｜{"、".join(extra)}' if extra else ''))
  sl = _shape_line(it)
  if sl: print(f'     {sl}')
print(f'信：{"有" if r.get("letter") is not False else "沒有"}　提醒：{len(WARNS)} 條' + ('（在上面，被退回預設或會變空白的都在裡面）' if WARNS else ''))

CHECK = """自己對照一遍（看不到圖的時候也照這個想）：
  - 有沒有零件浮在表面外、或整個埋進去看不見（例如腳藏在身體底下）
  - 轉到側面：眼睛、鼻子這種小東西有沒有貼在臉上，還是飄在前面
  - 接縫：該連成一塊的地方有沒有捏在一起（fuse）
  - 大形、次一級的形、小細節，三層各做到了沒有
  - 遠看認得出它是什麼嗎；換個材質、加一層細節，重建一次只要幾秒"""
if VALIDATE: print('只檢查，沒有做盒子。' + ('沒有問題。' if not WARNS else '')); sys.exit(0)
if SHEET:
  import subprocess, shutil
  out = os.path.splitext(sys.argv[2])[0] + '_sheet.png'
  ok = False
  if not shutil.which('node'): print('沒拍成聯絡表：找不到 node。', file=sys.stderr)
  else:
    try:
      res = subprocess.run(['node', os.path.join(here, 'sheet.js'), os.path.abspath(sys.argv[2]), out, json.dumps([_shape_line(it) for it in _items], ensure_ascii=False)], timeout=900)
      ok = res.returncode == 0
      if not ok: print('沒拍成聯絡表（原因在上面那幾行）。', file=sys.stderr)
    except subprocess.TimeoutExpired: print('沒拍成聯絡表：超時了。', file=sys.stderr)
  if ok: print('聯絡表：' + out + '（最上面是整盒和信，下面每一樣：正面、側面、背面、俯視）')
  else: print('看不到圖的時候，就用下面這份清單和上面那張小帳自己對一遍。', file=sys.stderr)
  print(CHECK)
