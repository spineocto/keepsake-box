"""keepsake-box 3D：配方 JSON → 單一 HTML（離線可開）
用法：python3 build.py recipe.json out.html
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
if len(sys.argv) < 3: sys.exit('用法：python3 build.py 配方.json 輸出.html')
try: r = json.load(open(sys.argv[1], encoding='utf-8'))
except json.JSONDecodeError as e: sys.exit(f'配方不是合法的 JSON：第 {e.lineno} 行第 {e.colno} 個字附近，{e.msg}')
rdir = os.path.dirname(os.path.abspath(sys.argv[1]))
src = os.path.join(here, 'engine', 'src'); parts = [os.path.join(src, f) for f in sorted(os.listdir(src)) if f[0].isdigit()]
# 配方的 "scripts": ["我們的刺蝟.js"]：自己寫的物件（THINGS.xxx = it => ({obj, h})），路徑相對於配方，插在內建物件之後、場景之前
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
  if k not in known: print(f'提醒：items[{i}]（{it.get("title") or it.get("label") or ""}）的 thing「{k}」不存在，會變成票根。可用的有：{", ".join(sorted(known))}', file=sys.stderr)
  if len(str(it.get('note', ''))) > 80: print(f'提醒：items[{i}] 的悄悄話有 {len(str(it["note"]))} 個字，背面可能放不下，長的話寫進信裡', file=sys.stderr)
if len(r.get('items', [])) > 9: print(f'提醒：{len(r["items"])} 樣東西，盒子會很擠，建議 5～8 樣', file=sys.stderr)
text = json.dumps(r, ensure_ascii=False) + '點一下緞帶拿一樣起來看看拖著轉，翻到背面看悄悄話點旁邊放回去To Admit One×'
css = mb.font_css(text); css = css[0] if isinstance(css, tuple) else css
html = html.replace('/*THREE*/', three, 1).replace('/*RECIPE*/{}/*END*/', '/*RECIPE*/' + json.dumps(r, ensure_ascii=False).replace('</', '<\\/') + '/*END*/', 1).replace('/*FONTS*/ /*ENDFONTS*/', '/*FONTS*/' + css + '/*ENDFONTS*/', 1)
html = html.replace('<title>A gift</title>', '<title>' + (r.get('title') or 'A gift') + '</title>')
open(sys.argv[2], 'w', encoding='utf-8').write(html); print(len(html)//1024, 'KB')
