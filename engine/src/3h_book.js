// ===== 繪本（設計：octo）：一本闔著的小書。拿起來點一下打開，點右邊翻下一頁、點左邊翻回來，翻完再點右邊闔上 =====
// it.pages = [{image, text}]：image 是照片路徑、data: 或一段 <svg>…</svg>，text 是一兩行字。一張紙兩面，所以兩頁是一張。
// it.cover = {title, color, material, ink, image, label}：material 有書自己的 cloth 布面、kraft 牛皮紙、paper 紙，也可以穿積木的任何一件衣服（felt 羊毛氈、leather 皮、knit、suede、wood、carved……）；it.paper = 顏色 或 {color, kind: handmade|plain}；it.endpaper 顏色；it.size = [頁寬, 頁高]
THINGS.book = (it) => {
  const C = it.cover || {}, P = typeof it.paper === 'string' ? {color:it.paper} : (it.paper || {}), pages = [].concat(it.pages || []);
  if (pages.length % 2) pages.push({});
  if (!pages.length) pages.push({}, {});
  const [W, H] = it.size || [2.2, 2.9], SEG = 40, M = pages.length/2, D = Math.min(.03, .2/M) + .012, BT = .07, CT = .07;
  const PW = 900, PH = Math.round(PW*H/W), ink = C.ink || it.ink || '#3f3446', paperCol = P.color || '#f9f4ea', endCol = it.endpaper || mixHex(C.color || '#8a6a4e', '#ffffff', .45);
  const svgSrc = s => /^\s*</.test(s) ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s) : s;
  // 紙
  const paintPaper = (g, w, h, seed) => { if (P.kind === 'plain'){ paperFill(g, w, h, paperCol, seed); return; } const r = rnd(seed), T = _toneOf(paperCol); g.fillStyle = T(0); g.fillRect(0, 0, w, h);
    for (let i = 0; i < 220; i++){ const x = r()*w, y = r()*h, rr = 30 + r()*120, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, T(.03, .25)); gr.addColorStop(1, T(.03, 0)); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr*2, rr*2); }
    for (let i = 0; i < w*h/90; i++){ let x = r()*w, y = r()*h, a = r()*7; const dark = r() < .1; g.strokeStyle = dark ? T(-.12, .08 + r()*.1) : `rgba(255,255,255,${.15 + r()*.25})`; g.lineWidth = .6 + r()*.7; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 6 + r()*20; s += 3){ a += (r() - .5)*.9; x += Math.cos(a)*3; y += Math.sin(a)*3; g.lineTo(x, y); } g.stroke(); } };
  // 一頁：上面一張圖，下面一兩行字；只有字就放中間
  const pageTex = (n, pg, left) => { const tex = canvasTex(PW, PH, () => {}), g = tex.image.getContext('2d'); let img = null;
    const paint = () => { g.setTransform(1, 0, 0, 1, 0, 0); paintPaper(g, PW, PH, 11 + n*7);
      const gx = left ? PW : 0, gr = g.createLinearGradient(gx, 0, left ? PW - 110 : 110, 0); gr.addColorStop(0, 'rgba(110,80,40,.16)'); gr.addColorStop(1, 'rgba(110,80,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, PW, PH);
      const txt = pg.text || '', mx = PW*.1; let ty = PH*.5;
      if (img){ const bx = mx, by = PH*.08, bw = PW - 2*mx, bh = txt ? PH*.6 : PH*.8, s = Math.min(bw/img.width, bh/img.height), iw = img.width*s, ih = img.height*s; g.drawImage(img, bx + (bw - iw)/2, by + (bh - ih)/2, iw, ih); ty = by + bh + PH*.08; }
      if (txt){ let fs = pg.size || 46; g.font = `${fs}px ${FONT_HAND}`; let lines = wrapLines(g, txt, PW - 2*mx); const room = img ? PH*.82 - ty + PH*.06 : PH*.7;
        while (lines.length*fs*1.55 > room && fs > 22){ fs -= 2; g.font = `${fs}px ${FONT_HAND}`; lines = wrapLines(g, txt, PW - 2*mx); }
        g.fillStyle = pg.ink || ink; g.textAlign = 'center'; g.textBaseline = 'middle'; const y0 = img ? ty : PH*.5 - (lines.length - 1)*fs*1.55/2; lines.forEach((l, i) => g.fillText(l, PW/2, y0 + i*fs*1.55)); }
      if (it.numbers !== false){ g.font = `24px ${FONT_HAND}`; g.fillStyle = 'rgba(80,60,70,.45)'; g.textAlign = 'center'; g.fillText(String(n), PW/2, PH - 38); }
      tex.needsUpdate = true; };
    paint(); const src = pg.image || pg.photo || pg.svg; if (src){ const im = new Image(); im.onload = () => { img = im; paint(); }; im.src = svgSrc(src); }
    return tex; };
  // 封面料子
  const cc = C.color || '#8a6a4e', mat = C.material || 'cloth', own = ['cloth', 'kraft', 'paper'].includes(mat); // 不是書自己的三種，封面板就用積木的衣服做
  const coverTex = (withFace) => { const tex = canvasTex(PW, PH, () => {}), g = tex.image.getContext('2d'); let img = null;
    const paint = () => { const w = PW, h = PH, r = rnd(9), T = _toneOf(cc); if (!own){ g.clearRect(0, 0, w, h); } else { g.fillStyle = cc; g.fillRect(0, 0, w, h); }
      if (!own){} else if (mat === 'cloth'){ for (let i = 0; i < 30000; i++){ g.fillStyle = r() < .5 ? T(-.12, r()*.12) : T(.12, r()*.1); r() < .5 ? g.fillRect(r()*w, r()*h, 3 + r()*9, 1) : g.fillRect(r()*w, r()*h, 1, 3 + r()*9); } }
      else if (mat === 'kraft'){ for (let i = 0; i < w*h/60; i++){ let x = r()*w, y = r()*h, a = r()*7; g.strokeStyle = r() < .5 ? T(-.1, .15) : T(.1, .15); g.lineWidth = .7; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 12; s += 3){ a += (r() - .5)*.8; x += Math.cos(a)*3; y += Math.sin(a)*3; g.lineTo(x, y); } g.stroke(); } }
      else { for (let i = 0; i < w*h/50; i++){ g.fillStyle = r() < .5 ? T(-.05, .1) : T(.06, .12); g.fillRect(r()*w, r()*h, 1 + r()*3, 1); } }
      if (withFace){ if (img){ const box = C.label === false ? [w*.1, h*.1, w*.8, h*.62] : [w*.18, h*.14, w*.64, h*.44], s = Math.min(box[2]/img.width, box[3]/img.height); g.drawImage(img, box[0] + (box[2] - img.width*s)/2, box[1] + (box[3] - img.height*s)/2, img.width*s, img.height*s); }
        const t = C.title || it.title || ''; if (t){ const ly = img ? h*.66 : h*.3, lh = h*.17;
          if (C.label !== false){ g.fillStyle = C.labelColor || '#f1e7d3'; g.fillRect(w*.18, ly, w*.64, lh); g.strokeStyle = 'rgba(60,40,30,.35)'; g.lineWidth = 2; g.strokeRect(w*.18 + 10, ly + 10, w*.64 - 20, lh - 20); }
          let fs = 64; g.font = `${fs}px ${FONT_HAND}`; while (g.measureText(t).width > w*.56 && fs > 26){ fs -= 2; g.font = `${fs}px ${FONT_HAND}`; }
          g.fillStyle = C.label === false ? (C.ink || (own ? '#f1e7d3' : ink)) : ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w/2, ly + lh/2); } }
      tex.needsUpdate = true; };
    paint(); if (withFace && C.image){ const im = new Image(); im.onload = () => { img = im; paint(); }; im.src = svgSrc(C.image); } return tex; };
  const rough = 1, faceTex = coverTex(true), plainTex = coverTex(false);
  const endTex = canvasTex(PW, PH, (g, w, h) => { const r = rnd(5); g.fillStyle = endCol; g.fillRect(0, 0, w, h); for (let i = 0; i < 20000; i++){ g.fillStyle = `rgba(255,255,255,${r()*.06})`; g.fillRect(r()*w, r()*h, 1 + r()*4, 1); } });
  const flipX = t => { t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; t.offset.x = 1; return t; };
  const book = new THREE.Group(), root = new THREE.Group(); root.add(book);
  const sheets = [];
  class Sheet { constructor(front, back, z, stiff){ const geo = new THREE.PlaneGeometry(W, H, stiff ? 1 : SEG, 1); geo.rotateX(-Math.PI/2); geo.translate(W/2, 0, 0);
      this.geo = geo; this.base = geo.attributes.position.array.slice(); this.stiff = stiff; this.z = z; this.t = 0; this.target = 0; this.g = new THREE.Group();
      this.front = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map:front, roughness:stiff ? rough : .95}));
      this.back = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map:flipX(back), roughness:.95, side:THREE.BackSide}));
      for (const m of [this.front, this.back]){ m.castShadow = m.receiveShadow = true; this.g.add(m); } book.add(this.g); this.shape(0); }
    shape(t){ const e = Math.min(1, Math.max(0, t));
      if (this.stiff){ this.g.rotation.z = Math.PI*t; const yc = BT + M*D + .004, yo = CT; this.g.position.y = yc + (yo - yc)*e + Math.sin(Math.PI*e)*.04; return; }
      const p = this.geo.attributes.position, th = Math.PI*t, curl = -1.15*Math.sin(Math.PI*e)*(1 - .35*Math.abs(.5 - e)), lift = Math.sin(Math.PI*e)*.06*W;
      const xs = [0], ys = [0]; for (let i = 1; i <= SEG; i++){ const u = (i - .5)/SEG, a = th + curl*Math.pow(u, 1.4) - .06*Math.sin(Math.PI*e); xs.push(xs[i - 1] + Math.cos(a)*W/SEG); ys.push(ys[i - 1] + Math.sin(a)*W/SEG); }
      for (let k = 0; k < p.count; k++){ const i = Math.round(this.base[k*3]/W*SEG); p.setXYZ(k, xs[i], ys[i] + lift*Math.sin(i/SEG*Math.PI)*.5, this.base[k*3 + 2]); }
      p.needsUpdate = true; this.geo.computeVertexNormals(); this.geo.computeBoundingSphere();
      const yr = BT + (M + 1 - this.z)*D, yl = BT + this.z*D; this.g.position.y = yr + (yl - yr)*e; } }
  sheets.push(new Sheet(faceTex, endTex, 0, true));
  for (let i = 0; i < pages.length; i += 2) sheets.push(new Sheet(pageTex(i + 1, pages[i] || {}, false), pageTex(i + 2, pages[i + 1] || {}, true), sheets.length, false));
  // 封面加一塊硬板（跟著封面轉），封底和書頁兩疊
  const clothM = new THREE.MeshStandardMaterial({map:plainTex, roughness:rough});
  const board = (th, top) => { if (own) return new THREE.Mesh(new THREE.BoxGeometry(W + .06, th, H + .06), top ? [clothM, clothM, top, clothM, clothM, clothM] : clothM);
    const r = buildParts([{shape:'box', size:[W + .06, th, H + .06], lump:.002}], {material:mat, color:cc, seed:it.seed || 17, gloss:C.gloss, glow:C.glow, fuzz:C.fuzz}); r.obj.children[0].position.y = 0; const g = new THREE.Group(); g.add(r.obj);
    if (top){ const e = new THREE.Mesh(new THREE.PlaneGeometry(W, H), top); e.rotation.x = -Math.PI/2; e.position.y = th/2 + .004; g.add(e); } return g; };
  const fuzzy = ['felt', 'plush', 'toy', 'knit', 'crochet', 'suede'].includes(mat) ? .03 : 0; // 毛毛的料子會蓬起來，書名籤貼在毛上面
  const coverBoard = board(CT); coverBoard.position.set(W/2, CT/2, 0); coverBoard.traverse(o => { o.castShadow = true; }); sheets[0].g.add(coverBoard);
  sheets[0].front.position.y = CT + .003 + fuzzy; sheets[0].back.position.y = -.003 - fuzzy; if (!own){ sheets[0].front.material.transparent = true; sheets[0].front.material.alphaTest = .5; sheets[0].front.castShadow = false; }
  const backBoard = board(BT, new THREE.MeshStandardMaterial({map:endTex, roughness:1}));
  backBoard.traverse(o => { o.castShadow = o.receiveShadow = true; }); book.add(backBoard);
  const edgeTex = canvasTex(64, 256, (g, w, h) => { const r = rnd(4); g.fillStyle = mixHex(paperCol, '#d9c9ad', .3); g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 3){ g.fillStyle = `rgba(150,120,80,${.08 + r()*.1})`; g.fillRect(0, y, w, 1); } });
  const edgeM = new THREE.MeshStandardMaterial({map:edgeTex, roughness:1}), topM = new THREE.MeshStandardMaterial({color:mixHex(paperCol, '#e8dcc6', .25), roughness:1});
  const blocks = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(W - .02, 1, H - .02), [edgeM, edgeM, topM, topM, edgeM, edgeM]); m.castShadow = m.receiveShadow = true; book.add(m); return m; });
  let cur = 0, closing = false, last = 0, anim = true;
  const place = () => { const o = Math.min(1, Math.max(0, sheets[0].t)), off = -W/2*(1 - o); for (const s of sheets) s.g.position.x = off; backBoard.position.set(W/2 + off, BT/2, 0);
    let nl = 0; for (let i = 1; i < sheets.length; i++) nl += Math.min(1, Math.max(0, sheets[i].t)); const nr = M - nl;
    [[nr, W/2], [nl, -W/2]].forEach(([n, x], k) => { const h = Math.max(.001, n*D - .006); blocks[k].scale.y = h; const v = n > .05 && (k === 0 || o > .5); blocks[k].visible = v; blocks[k].position.set((v ? x : W/2) + off, BT + h/2 - .002, 0); }); }; // 藏起來的那疊也放回書裡，不然拿在手上時量大小會把它算進去，書就偏了
  place();
  const closeBook = (fast) => { if (fast){ cur = 0; sheets.forEach(s => { s.t = s.target = 0; s.shape(0); }); place(); return; }
    closing = true; for (let i = sheets.length - 1, k = 0; i >= 0; i--, k++) setTimeout(() => { sheets[i].target = 0; anim = true; }, k*170 + (i === 0 ? 900 : 0)); setTimeout(() => { cur = 0; closing = false; }, sheets.length*170 + 1800); };
  root.userData.keep = true;
  root.userData.book = {
    // x：點到的地方在書裡的位置（書脊那條線是 0 的時候往右翻，負的往回翻）
    tap(x, now){ if (closing) return; anim = true; const before = sheets.map(s => s.target); const spine = -W/2*(1 - Math.min(1, Math.max(0, sheets[0].t)));
      if (cur === 0 || (cur < sheets.length && x > spine)){ sheets[cur].target = 1; cur++; }
      else if (cur >= sheets.length && x > spine) closeBook();
      else if (cur > 0){ cur--; sheets[cur].target = 0; }
      if (now) sheets.forEach((s, i) => { if (s.target !== before[i] || s.t !== s.target){ s.t = s.target; s.shape(s.t); } }), place(); }, // now：不演動畫直接翻到（拍聯絡表用）
    reset(){ closeBook(true); }, get cur(){ return cur; }, get count(){ return sheets.length; }, get open(){ return cur > 0; } };
  root.userData.tick = (t, active, probe) => { if (probe) return; const now = performance.now(), dt = Math.min(.1, last ? (now - last)/1000 : .016); last = now; if (!anim) return;
    let moving = false; for (const s of sheets){ const d = s.target - s.t; if (Math.abs(d) > .001){ s.t += Math.sign(d)*Math.min(Math.abs(d), dt*1.25*(.35 + Math.sin(Math.PI*Math.min(1, Math.max(0, s.t)))*1.1)); s.shape(s.t); moving = true; } }
    place(); if (!moving && !closing) anim = false; };
  return {obj:root, h:BT + M*D + CT, back:'self', flat:true, book:true};
};
