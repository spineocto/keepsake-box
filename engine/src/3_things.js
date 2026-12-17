// ================= 小東西：每一樣回傳 {obj, h(高度), back:'self'|'tag'} =================
const THINGS = {};
// 膠片小場景（沒有照片的時候用）：snow 雪夜小屋、lake 鏡湖上的小船、stars 星空。畫成有顆粒的底片
const FILM_SCENES = {
  snow:(g, w, h, r) => { let gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1d2a52'); gr.addColorStop(.6, '#4b5d93'); gr.addColorStop(1, '#8b9cc8'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#eef2fb'; g.beginPath(); g.moveTo(0, h*.72); g.quadraticCurveTo(w*.35, h*.58, w*.6, h*.7); g.quadraticCurveTo(w*.85, h*.8, w, h*.66); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    g.fillStyle = '#3f2a2a'; g.fillRect(w*.52, h*.5, w*.2, h*.2); g.fillStyle = '#f4f6ff'; g.beginPath(); g.moveTo(w*.49, h*.52); g.lineTo(w*.62, h*.36); g.lineTo(w*.75, h*.52); g.fill();
    g.fillStyle = '#ffc865'; g.shadowColor = '#ffb040'; g.shadowBlur = 18; g.fillRect(w*.58, h*.56, w*.06, h*.07); g.shadowBlur = 0;
    g.fillStyle = '#2d4a3c'; [[.2, .7, .1], [.3, .74, .07], [.85, .7, .08]].forEach(([x, y, s2]) => { g.beginPath(); g.moveTo(w*x, h*y - h*s2*3); g.lineTo(w*x + w*s2*.7, h*y); g.lineTo(w*x - w*s2*.7, h*y); g.fill(); });
    g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 70; i++){ g.beginPath(); g.arc(r()*w, r()*h*.8, 1 + r()*2.2, 0, 7); g.fill(); } },
  lake:(g, w, h, r) => { let gr = g.createLinearGradient(0, 0, 0, h*.55); gr.addColorStop(0, '#5b6aa8'); gr.addColorStop(.55, '#c99bc0'); gr.addColorStop(1, '#f2c7a6'); g.fillStyle = gr; g.fillRect(0, 0, w, h*.55);
    g.fillStyle = '#5d5a86'; g.beginPath(); g.moveTo(0, h*.55); g.lineTo(w*.18, h*.36); g.lineTo(w*.36, h*.5); g.lineTo(w*.55, h*.33); g.lineTo(w*.8, h*.52); g.lineTo(w, h*.42); g.lineTo(w, h*.55); g.fill();
    gr = g.createLinearGradient(0, h*.55, 0, h); gr.addColorStop(0, '#e9bfa8'); gr.addColorStop(.4, '#b78db8'); gr.addColorStop(1, '#4c5a95'); g.fillStyle = gr; g.fillRect(0, h*.55, w, h*.45);
    g.strokeStyle = 'rgba(255,240,230,.35)'; g.lineWidth = 2; for (let i = 0; i < 26; i++){ const y = h*(.58 + r()*.4), x = r()*w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + r()*40, y); g.stroke(); }
    const bx = w*.5, by = h*.66; g.fillStyle = '#2b2433'; g.beginPath(); g.moveTo(bx - w*.12, by); g.lineTo(bx + w*.12, by); g.lineTo(bx + w*.08, by + h*.05); g.lineTo(bx - w*.08, by + h*.05); g.fill();
    g.fillStyle = '#7f63b8'; g.beginPath(); g.arc(bx - w*.04, by - h*.035, h*.035, 0, 7); g.fill(); g.fillStyle = '#7fa3dd'; g.beginPath(); g.arc(bx + w*.035, by - h*.03, h*.032, 0, 7); g.fill();
    g.globalAlpha = .35; g.save(); g.translate(0, by*2 + h*.1); g.scale(1, -1); g.fillStyle = '#2b2433'; g.beginPath(); g.moveTo(bx - w*.12, by); g.lineTo(bx + w*.12, by); g.lineTo(bx + w*.08, by + h*.05); g.lineTo(bx - w*.08, by + h*.05); g.fill(); g.restore(); g.globalAlpha = 1; },
  stars:(g, w, h, r) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0f1430'); gr.addColorStop(1, '#3b3f78'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++){ g.fillStyle = `rgba(255,${230 + r()*25|0},${200 + r()*55|0},${.4 + r()*.6})`; g.beginPath(); g.arc(r()*w, r()*h, r()*1.8 + .3, 0, 7); g.fill(); }
    g.fillStyle = '#1a1830'; g.beginPath(); g.moveTo(0, h); g.quadraticCurveTo(w*.5, h*.7, w, h*.9); g.lineTo(w, h); g.fill(); } };
// 一小段 35mm 膠片：slide 反轉片（黑底、畫面亮、色很飽）或 negative 負片（橘色片基、顏色反過來）。齒孔是真的透空的
function filmStrip(film, fw, fh){ const type = film.type === 'negative' ? 'negative' : 'slide', frames = [].concat(film.frames || ['snow', 'lake']).slice(0, 4), n = frames.length;
  const PXu = 520, cw = Math.round(fw*PXu), ch = Math.round(fh*PXu), r = rnd(31);
  const imgH = ch*.68, imgW = imgH*1.5, gap = ch*.06, x0 = (cw - (n*imgW + (n - 1)*gap))/2, y0 = (ch - imgH)/2;
  const tex = canvasTex(cw, ch, () => {}), c = tex.image, g = c.getContext('2d');
  const paint = () => { g.clearRect(0, 0, cw, ch);
    g.fillStyle = type === 'slide' ? 'rgba(14,12,14,.96)' : 'rgba(205,120,58,.72)'; g.fillRect(0, 0, cw, ch);
    frames.forEach((f, i) => { const fx = x0 + i*(imgW + gap), fc = document.createElement('canvas'); fc.width = Math.round(imgW); fc.height = Math.round(imgH); const fg = fc.getContext('2d');
      if (typeof f === 'string' && FILM_SCENES[f]) FILM_SCENES[f](fg, fc.width, fc.height, rnd(40 + i)); else if (f && f.img && f.img.complete) { const im = f.img, s2 = Math.max(fc.width/im.width, fc.height/im.height); fg.drawImage(im, (fc.width - im.width*s2)/2, (fc.height - im.height*s2)/2, im.width*s2, im.height*s2); } else { fg.fillStyle = '#556'; fg.fillRect(0, 0, fc.width, fc.height); }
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
    g.textAlign = 'center'; g.textBaseline = 'middle'; const cx = (70 + stubX - 40)/2;
    g.font = `150px ${FONT_LAT}`; g.fillText(it.label || 'Admit One', cx, CH*.38);
    g.font = `62px ${FONT_HAND}`; g.fillText(it.title || '', cx, CH*.66);
    if (it.serial){ g.font = `30px ${FONT_LAT}`; g.globalAlpha *= .7; g.fillText(it.serial, cx, CH*.84); g.globalAlpha /= .7; }
    g.save(); g.translate(150, CH*.5); g.lineWidth = 3; g.strokeRect(-40, -70, 80, 140); for (let i = 0; i < 6; i++){ g.fillRect(-34, -62 + i*24, 9, 12); g.fillRect(25, -62 + i*24, 9, 12); } g.restore();
    if (it.date){ g.save(); g.translate((stubX + CW)/2, CH/2); g.rotate(-Math.PI/2); g.font = `58px ${FONT_LAT}`; g.fillText(it.date, 0, 0); g.restore(); }
    g.globalAlpha = 1; };
  const front = canvasTex(CW, CH, g => { paperFill(g, CW, CH, base, 11); layout(g, 'ink');
    // 活版的墨：邊緣吃進紙一點、中間有細細的露白
    const r = rnd(12); g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 9000; i++){ g.fillStyle = `rgba(255,248,235,${r()*.25})`; g.fillRect(r()*CW, r()*CH, 1 + r()*2, 1 + r()*2); } g.globalCompositeOperation = 'source-over';
    // 副券孔旁邊被壓出來的淡淡陰影
    g.fillStyle = 'rgba(120,90,50,.12)'; for (let y = 34; y < CH - 30; y += 30){ g.beginPath(); g.arc(stubX + 1.5, y + 2, 9, 0, 7); g.fill(); } });
  const press = canvasTex(CW, CH, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, CW, CH); const r = rnd(13); for (let i = 0; i < 26000; i++){ const v = 200 + r()*55|0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(r()*CW, r()*CH, 2, 1); }
    g.filter = 'blur(2px)'; layout(g, 'press'); g.filter = 'none'; }, null, true);
  const back = noteTex(it.note, {w:CW, h:CH, size:58, seed:12, paper:mixHex(base, '#ffffff', .25), sign:R.seal ? '— ' + R.seal : ''});
  const shape = ticketShape(TW, TH, .26), px = stubX/CW*TW - TW/2;
  for (let y = TH/2 - 34/CH*TH; y > -TH/2 + 30/CH*TH; y -= 30/CH*TH){ const hp = new THREE.Path(); hp.absarc(px, y, .022, 0, Math.PI*2, true); shape.holes.push(hp); }
  const p = paperPiece(shape, TW, TH, front, back, {thick:.05, bend:.22, wave:.04, edge:'#e9d6ae', bumpMap:press, bumpScale:2.2});
  const g = new THREE.Group(); p.rotation.x = -Math.PI/2; p.position.y = .25; g.add(p);
  return {obj:g, h:.6, back:'self', flat:true};
};
// 兩格膠片（獨立的一小段）：反轉片或負片，微微捲著；拿起來對著光，畫面會亮
THINGS.film = (it) => {
  const fw = 2.9, fh = .95, film = Object.assign({type:'slide', frames:['snow', 'lake']}, it.film || {}), tex = filmStrip(film, fw, fh);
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
