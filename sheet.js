// 聯絡表：python3 build.py 配方.json 盒子.html --sheet 會叫它；也可以直接 node sheet.js 盒子.html 輸出.png
// 把盒子裡每一樣拿起來，拍正面和側面，拼成一張圖。要 playwright（npm i playwright）。
const path = require('path');
let chromium; try { ({chromium} = require('playwright')); } catch (e) { console.error('找不到 playwright：npm i playwright && npx playwright install chromium'); process.exit(2); }
const [html, out] = [path.resolve(process.argv[2] || ''), process.argv[3] || 'sheet.png'];
(async () => {
  let b; try { b = await chromium.launch({args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']}); }
  catch (e) { const m = String(e.message || e); console.error('瀏覽器起不來：' + m.split('\n').slice(0, 6).join('\n'));
    if (/Executable doesn't exist|playwright install/i.test(m)) console.error('→ 瀏覽器還沒下載：npx playwright install chromium');
    else if (/shared librar|error while loading|exit(ed)? (code )?127|missing dependencies|Host system is missing/i.test(m)) console.error('→ 系統少了瀏覽器要的函式庫：npx playwright install --with-deps chromium（可能要 sudo）');
    process.exit(3); }
  const p = await b.newPage({viewport: {width: 900, height: 640}});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + html); await p.addStyleTag({content: '#whisper{display:none!important}'}); await p.evaluate('window.__whenReady'); await p.waitForTimeout(1200);
  await p.evaluate('__box.open()'); await p.waitForTimeout(3500);
  const names = await p.evaluate('__box.items()'); const cells = [];
  for (let i = 0; i < names.length; i++) {
    await p.evaluate(`__box.pick(${i})`); await p.waitForTimeout(3000); const two = [];
    for (const [a, c] of [[0, .15], [Math.PI/2, .1]]) {
      await p.evaluate(`__box.turn(${a},${c})`); await p.waitForTimeout(700);
      two.push((await p.screenshot({clip: {x: 180, y: 60, width: 540, height: 520}})).toString('base64'));
    }
    cells.push({name: names[i] || ('第 ' + (i + 1) + ' 樣'), two});
    await p.evaluate('__box.back()'); await p.waitForTimeout(1300);
  }
  const s = await b.newPage({viewport: {width: 1200, height: 400}});
  await s.setContent(`<body style="margin:0;background:#eee6da;font:15px sans-serif;color:#3b2f2a"><div style="display:grid;grid-template-columns:repeat(2,572px);gap:12px;padding:12px">` +
    cells.map((c, i) => `<div><div style="padding:2px 4px">${i + 1}. ${c.name.replace(/</g, '&lt;')}</div><img width=286 src="data:image/png;base64,${c.two[0]}"><img width=286 src="data:image/png;base64,${c.two[1]}"></div>`).join('') + '</div></body>');
  await s.screenshot({path: out, fullPage: true});
  if (errs.length) console.error('網頁錯誤：' + errs.join(' | '));
  await b.close();
})().catch(e => { console.error(e.message); process.exit(1); });
