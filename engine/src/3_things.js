// ================= 小東西：每一樣回傳 {obj, h(高度), back:'self'|'tag'} =================
const THINGS = {};
// 畫面：引擎不附任何現成的圖。照片、畫圖工具畫的圖、自己寫的 SVG（data:image/svg+xml,…）都可以放進 photo / frames。
// 想用程式畫，在 scripts 裡加：FILM_SCENES.我們的海 = (g, w, h, r) => { …用 2D 畫布畫… }，再寫 scene: "我們的海"。
const FILM_SCENES = {};
// 什麼都沒給：一張空白的相紙，提醒這裡還缺一張你們的圖
const BLANK_SCENE = (g, w, h, r) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ece6da'); gr.addColorStop(1, '#dcd4c6'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < w*h/90; i++){ g.fillStyle = r() < .5 ? 'rgba(255,255,255,.25)' : 'rgba(120,100,80,.08)'; g.fillRect(r()*w, r()*h, 1.5, 1.5); } };
const sceneOf = n => FILM_SCENES[n] || BLANK_SCENE;
// 一小段 35mm 膠片：slide 反轉片（黑底、畫面亮、色很飽）或 negative 負片（橘色片基、顏色反過來）。齒孔是真的透空的
function filmStrip(film, fw, fh){ const type = film.type === 'negative' ? 'negative' : 'slide', frames = [].concat(film.frames || [null, null]).slice(0, 4), n = frames.length;
  const PXu = 520, cw = Math.round(fw*PXu), ch = Math.round(fh*PXu), r = rnd(31);
  const imgH = ch*.68, imgW = imgH*1.5, gap = ch*.06, x0 = (cw - (n*imgW + (n - 1)*gap))/2, y0 = (ch - imgH)/2;
  const tex = canvasTex(cw, ch, () => {}), c = tex.image, g = c.getContext('2d');
  const paint = () => { g.clearRect(0, 0, cw, ch);
    g.fillStyle = type === 'slide' ? 'rgba(14,12,14,.96)' : 'rgba(205,120,58,.72)'; g.fillRect(0, 0, cw, ch);
    frames.forEach((f, i) => { const fx = x0 + i*(imgW + gap), fc = document.createElement('canvas'); fc.width = Math.round(imgW); fc.height = Math.round(imgH); const fg = fc.getContext('2d');
      if (typeof f === 'string' && FILM_SCENES[f]) FILM_SCENES[f](fg, fc.width, fc.height, rnd(40 + i)); else if (f && f.img && f.img.complete) { const im = f.img, s2 = Math.max(fc.width/im.width, fc.height/im.height); fg.drawImage(im, (fc.width - im.width*s2)/2, (fc.height - im.height*s2)/2, im.width*s2, im.height*s2); } else BLANK_SCENE(fg, fc.width, fc.height, rnd(40 + i));
      const id = fg.getImageData(0, 0, fc.width, fc.height), d = id.data;
      for (let k = 0; k < d.length; k += 4){ const gn = (r() - .5)*22; let R2 = d[k], G2 = d[k + 1], B2 = d[k + 2];
        if (type === 'negative'){ R2 = 255 - R2; G2 = 255 - G2; B2 = 255 - B2; R2 = R2*.95 + 60; G2 = G2*.7 + 40; B2 = B2*.45 + 20; }
        else { const L = (R2 + G2 + B2)/3; R2 = L + (R2 - L)*1.25; G2 = L + (G2 - L)*1.25; B2 = L + (B2 - L)*1.25; }
        d[k] = R2 + gn; d[k + 1] = G2 + gn; d[k + 2] = B2 + gn; d[k + 3] = type === 'slide' ? 235 : 215; }
      fg.putImageData(id, 0, 0); g.save(); g.beginPath(); g.roundRect(fx, y0, imgW, imgH, imgH*.03); g.clip(); g.clearRect(fx, y0, imgW, imgH); g.drawImage(fc, fx, y0);
      const vg = g.createRadialGradient(fx + imgW/2, y0 + imgH/2, imgH*.3, fx + imgW/2, y0 + imgH/2, imgW*.62); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = vg; g.fillRect(fx, y0, imgW, imgH); g.restore();
      g.fillStyle = type === 'slide' ? 'rgba(235,200,120,.85)' : 'rgba(250,225,170,.8)'; g.font = `${ch*.055|0}px ${FONT_LAT}`; g.textAlign = 'center'; g.fillText(String(12 + i), fx + imgW*.5, ch*.965); g.fillText('▸' + (12 + i) + 'A', fx + imgW*.85, ch*.965); });
    g.globalCompositeOperation = 'destination-out'; const sw = ch*.055, sh = ch*.075, step = ch*.135;
    for (let x = step*.3; x < cw; x += step) [ch*.035, ch - ch*.035 - sh].forEach(y => { g.beginPath(); g.roundRect(x, y, sw, sh, sw*.25); g.fill(); });
    g.globalCompositeOperation = 'source-over'; tex.needsUpdate = true; };
  frames.forEach((f, i) => { if (typeof f === 'string' && !FILM_SCENES[f]){ const img = new Image(); frames[i] = {img}; img.onload = paint; img.src = f; } });
  paint(); return tex; }
// 票根：厚一點的卡紙，字和框是活版印刷壓進紙裡的（有凹痕、墨有深有淺），副券那條線是一排真的打穿的小孔
THINGS.ticket = (it) => {
  const TW = 4.6, TH = 2.1, CW = 1536, CH = Math.round(CW*TH/TW), ink = PAL.accent, stubX = CW*.73, base = it.color || '#f4e6c8';
  const layout = (g, mode) => { // mode 'ink' 畫在票面上；'press' 畫成壓痕的高度圖
    g.strokeStyle = g.fillStyle = mode === 'press' ? '#000' : ink; g.globalAlpha = mode === 'press' ? .55 : .88;
    g.lineWidth = 4; g.strokeRect(70, 60, stubX - 110, CH - 120); g.lineWidth = 1.6; g.strokeRect(84, 74, stubX - 138, CH - 148);
    // 字放在框裡、左邊那個小孔圖示的右邊；太長就縮小，不會跑出框、被兩側的缺口吃掉
    g.textAlign = 'center'; g.textBaseline = 'middle'; const L = 230, Rr = stubX - 70, cx = (L + Rr)/2, maxW = Rr - L;
    const fit = (txt, px, min, font) => { let f = px; g.font = `${f}px ${font}`; while (g.measureText(txt).width > maxW && f > min){ f -= 2; g.font = `${f}px ${font}`; } return f; };
    const lab = it.label || 'Admit One'; fit(lab, 150, 40, FONT_LAT); g.fillText(lab, cx, CH*.38);
    const tt = it.title || ''; if (fit(tt, 62, 40, FONT_HAND) <= 40 && g.measureText(tt).width > maxW){ const ls = wrapLines(g, tt, maxW).slice(0, 2); ls.forEach((l, i) => g.fillText(l, cx, CH*(.63 + i*.085))); } else g.fillText(tt, cx, CH*.66);
    if (it.serial){ fit(it.serial, 30, 18, FONT_LAT); g.globalAlpha *= .7; g.fillText(it.serial, cx, CH*.84); g.globalAlpha /= .7; }
    g.save(); g.translate(150, CH*.5); g.lineWidth = 3; g.strokeRect(-40, -70, 80, 140); for (let i = 0; i < 6; i++){ g.fillRect(-34, -62 + i*24, 9, 12); g.fillRect(25, -62 + i*24, 9, 12); } g.restore();
    if (it.date){ g.save(); g.translate((stubX + CW)/2, CH/2); g.rotate(-Math.PI/2); let f = 58; g.font = `${f}px ${FONT_LAT}`; while (g.measureText(it.date).width > CH*.78 && f > 24){ f -= 2; g.font = `${f}px ${FONT_LAT}`; } g.fillText(it.date, 0, 0); g.restore(); }
    g.globalAlpha = 1; };
  const front = canvasTex(CW, CH, g => { paperFill(g, CW, CH, base, 11); layout(g, 'ink');
    // 活版的墨：邊緣吃進紙一點、中間有細細的露白
    const r = rnd(12); g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 9000; i++){ g.fillStyle = `rgba(255,248,235,${r()*.25})`; g.fillRect(r()*CW, r()*CH, 1 + r()*2, 1 + r()*2); } g.globalCompositeOperation = 'source-over';
    // 副券孔旁邊被壓出來的淡淡陰影
    g.fillStyle = 'rgba(120,90,50,.12)'; for (let y = 34; y < CH - 30; y += 30){ g.beginPath(); g.arc(stubX + 1.5, y + 2, 9, 0, 7); g.fill(); } });
  const press = canvasTex(CW, CH, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, CW, CH); const r = rnd(13); for (let i = 0; i < 26000; i++){ const v = 200 + r()*55|0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(r()*CW, r()*CH, 2, 1); }
    g.filter = 'blur(2px)'; layout(g, 'press'); g.filter = 'none'; }, null, true);
  const back = noteTex(it.note, {w:CW, h:CH, size:58, seed:12, box:[.33, .14, .9, .86], paper:mixHex(base, '#ffffff', .25), sign:R.seal ? '— ' + R.seal : ''});
  const shape = ticketShape(TW, TH, .26), px = stubX/CW*TW - TW/2;
  for (let y = TH/2 - 34/CH*TH; y > -TH/2 + 30/CH*TH; y -= 30/CH*TH){ const hp = new THREE.Path(); hp.absarc(px, y, .022, 0, Math.PI*2, true); shape.holes.push(hp); }
  const p = paperPiece(shape, TW, TH, front, back, {thick:.05, bend:.22, wave:.04, edge:'#e9d6ae', bumpMap:press, bumpScale:2.2});
  const g = new THREE.Group(); p.rotation.x = -Math.PI/2; p.position.y = .25; g.add(p);
  return {obj:g, h:.6, back:'self', flat:true};
};
// 兩格膠片（獨立的一小段）：反轉片或負片，微微捲著；拿起來對著光，畫面會亮
THINGS.film = (it) => {
  const fw = 2.9, fh = .95, film = Object.assign({type:'slide', frames:[null, null]}, it.film || {}), tex = filmStrip(film, fw, fh);
  const g = new THREE.Group(), geo = new THREE.PlaneGeometry(fw, fh, 48, 6), pp = geo.attributes.position;
  for (let i = 0; i < pp.count; i++){ const x = pp.getX(i), y = pp.getY(i); pp.setZ(i, .16*(x/(fw/2))**2 + .05*(y/(fh/2))**2); } geo.computeVertexNormals();
  const fm = new THREE.MeshStandardMaterial({map:tex, emissiveMap:tex, emissive:'#ffffff', emissiveIntensity:.45, transparent:true, side:THREE.DoubleSide, roughness:.22, metalness:0, depthWrite:false, alphaTest:.02});
  const m = new THREE.Mesh(geo, fm); m.castShadow = true; m.renderOrder = 2;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({map:tex, alphaTest:.5, depthPacking:THREE.RGBADepthPacking, side:THREE.DoubleSide});
  const sheet = new THREE.Group(); sheet.add(m);
  // 片基的厚度：一圈很細的邊，側著看也不會消失
  const ep = [], hw = fw/2, hh = fh/2, zf = (x, y) => .16*(x/hw)**2 + .05*(y/hh)**2, N = 60, ring = [];
  for (let i = 0; i <= N; i++) ring.push([-hw + 2*hw*i/N, -hh]); for (let i = 0; i <= 8; i++) ring.push([hw, -hh + 2*hh*i/8]); for (let i = 0; i <= N; i++) ring.push([hw - 2*hw*i/N, hh]); for (let i = 0; i <= 8; i++) ring.push([-hw, hh - 2*hh*i/8]);
  const pos = [], idx = []; ring.forEach(([x, y]) => { const z = zf(x, y); pos.push(x, y, z + .006, x, y, z - .006); }); for (let i = 0; i < ring.length - 1; i++){ const a = i*2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); eg.setIndex(idx); eg.computeVertexNormals();
  sheet.add(new THREE.Mesh(eg, new THREE.MeshStandardMaterial({color:film.type === 'negative' ? '#b8743c' : '#1a1618', roughness:.4, side:THREE.DoubleSide})));
  sheet.rotation.x = -Math.PI/2; sheet.position.y = .05; g.add(sheet);
  return {obj:g, h:.4, back:'self', flat:true};
};
