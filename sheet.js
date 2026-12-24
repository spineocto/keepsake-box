// 聯絡表：python3 build.py 配方.json 盒子.html --sheet 會叫它；也可以直接 node sheet.js 盒子.html 輸出.png
// 把盒子裡每一樣拿起來，拍正面和側面，拼成一張圖。要 playwright（npm i playwright）。
const path = require('path');
let chromium; try { ({chromium} = require('playwright')); } catch (e) { console.error('找不到 playwright：npm i playwright && npx playwright install chromium'); process.exit(2); }
const [html, out] = [path.resolve(process.argv[2] || ''), process.argv[3] || 'sheet.png'];
let shapes = []; try { shapes = JSON.parse(process.argv[4] || '[]'); } catch (e) {} // build.py 傳來的：每一樣用了幾塊、哪些形狀
(async () => {
  // 先找電腦上現成的 Chrome / Edge（不用再下載瀏覽器），找不到才用 playwright 自己下載的那個
  const fs = require('fs'), args = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
  const paths = [process.env.KEEPSAKE_CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium'].filter(x => x && fs.existsSync(x));
  const tries = [...paths.map(x => ({executablePath: x})), {channel: 'chrome'}, {channel: 'msedge'}, {}];
  let b, last;
  for (const t of tries){ try { b = await chromium.launch({args, ...t}); break; } catch (e) { last = e; } }
  if (!b){ const m = String(last && last.message || last); console.error('瀏覽器起不來：' + m.split('\n').slice(0, 6).join('\n'));
    if (/Executable doesn't exist|playwright install/i.test(m)) console.error('→ 電腦上找不到 Chrome 或 Edge，playwright 自己的瀏覽器也還沒下載：npx playwright install chromium（約 150 MB）；或設環境變數 KEEPSAKE_CHROME 指到你的 Chrome');
    else if (/shared librar|error while loading|exit(ed)? (code )?127|missing dependencies|Host system is missing/i.test(m)) console.error('→ 系統少了瀏覽器要的函式庫：npx playwright install --with-deps chromium（可能要 sudo）');
    process.exit(3); }
  const p = await b.newPage({viewport: {width: 900, height: 640}});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + html); await p.addStyleTag({content: '#whisper{display:none!important}'}); await p.evaluate('window.__whenReady'); await p.waitForTimeout(1200);
  await p.evaluate('__box.open()'); await p.waitForTimeout(3500);
  const wide = []; wide.push({name: '打開的盒子', img: (await p.screenshot()).toString('base64')});
  const names = await p.evaluate('__box.items()'); const cells = [];
  for (let i = 0; i < names.length; i++) {
    await p.evaluate(`__box.pick(${i})`); await p.waitForTimeout(3000); const two = [];
    for (const [a, c] of [[0, .15], [Math.PI/2, .1], [Math.PI, .15], [0, 1.35]]) {
      await p.evaluate(`__box.turn(${a},${c})`); await p.waitForTimeout(700);
      two.push((await p.screenshot({clip: {x: 90, y: 20, width: 720, height: 600}})).toString('base64'));
    }
    // 書：一頁一頁翻開來拍（每一個攤開的跨頁一張）
    const spreads = []; const bk = await p.evaluate('__box.book ? __box.book(0) : null');
    if (bk){ await p.evaluate('__box.turn(0,0)'); for (let k = 0; k < bk.count; k++){ await p.evaluate('__box.book(1, true)'); await p.waitForTimeout(900); spreads.push((await p.screenshot()).toString('base64')); } }
    cells.push({name: names[i] || ('第 ' + (i + 1) + ' 樣'), two, spreads, shapes: shapes[i] || ''});
    await p.evaluate('__box.back()'); await p.waitForTimeout(1300);
  }
  // 信：拆開、攤開那一格（拍不到就算了，不影響其他）
  try { if (await p.evaluate('!!__box.env()')){ await p.evaluate('__box.letter()'); await p.waitForTimeout(3500);
    for (let k = 0; k < 16; k++){ const t = await p.evaluate("(document.getElementById('hint') || {}).textContent || ''");
      if (/下一張|收回/.test(t)) break; if (/拆開|攤開/.test(t)) await p.evaluate('__box.lclick()'); await p.waitForTimeout(1500); }
    await p.waitForTimeout(1500);
    wide.push({name: '信', img: (await p.screenshot()).toString('base64')}); await p.evaluate('__box.lclose()'); } } catch (e) {}
  const s = await b.newPage({viewport: {width: 1200, height: 400}});
  // 上面一排：打開的整盒、攤開的信；下面每一樣一排：正面、側面、背面、俯視
  await s.setContent(`<body style="margin:0;background:#eee6da;font:15px sans-serif;color:#3b2f2a"><div style="display:grid;grid-template-columns:repeat(2,572px);gap:12px;padding:12px">` +
    wide.map(w => `<div><div style="padding:2px 4px">${w.name}</div><img width=572 src="data:image/png;base64,${w.img}"></div>`).join('') + '</div>' +
    cells.map((c, i) => `<div style="padding:0 12px 12px"><div style="padding:2px 4px">${i + 1}. ${c.name.replace(/</g, '&lt;')}　<span style="color:#8a7a6a;font-size:13px">正面 · 側面 · 背面 · 俯視${c.shapes ? '　｜　' + c.shapes.replace(/</g, '&lt;') : ''}</span></div>` + c.two.map(x => `<img width=286 style="margin-right:4px" src="data:image/png;base64,${x}">`).join('') + (c.spreads && c.spreads.length ? '<div style="padding:6px 4px 2px;color:#8a7a6a;font-size:13px">翻開的每一頁</div>' + c.spreads.map(x => `<img width=572 style="margin:0 8px 8px 0" src="data:image/png;base64,${x}">`).join('') : '') + '</div>').join('') + '</body>');
  await s.screenshot({path: out, fullPage: true});
  if (errs.length) console.error('網頁錯誤：' + errs.join(' | '));
  await b.close();
})().catch(e => { console.error(e.message); process.exit(1); });
