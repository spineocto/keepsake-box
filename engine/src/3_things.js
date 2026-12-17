// ================= 小東西：每一樣回傳 {obj, h(高度), back:'self'|'tag'} =================
const THINGS = {};
THINGS.musicbox = (it) => {
  const box = new THREE.Group(), C = it.color || '#c9566c';
  box.add(mesh(roundBox(3.2, 1.05, 3.2, .22), woodM));
  box.add(mesh(roundBox(3.35, .16, 3.35, .26), woodM, 0, 1.05, 0));
  const num = it.number == null ? '' : String(it.number);
  if (num){ const plate = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#d8b56c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a6a32'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#5a3e1e'; g.font = `84px ${FONT_LAT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num, w/2, h/2 + 4); });
    const pl = mesh(new THREE.PlaneGeometry(.7, .35), new THREE.MeshStandardMaterial({map:plate, roughness:.45, metalness:.55})); pl.position.set(0, .55, 1.672); box.add(pl); }
  const crank = new THREE.Group(); crank.position.set(1.62, .55, 0); box.add(crank);
  const ax = mesh(new THREE.CylinderGeometry(.06, .06, .34, 16), brass); ax.rotation.z = Math.PI/2; ax.position.x = .17; crank.add(ax);
  [.14, -.14].forEach(y => { const wg = mesh(new THREE.TorusGeometry(.16, .05, 12, 24), brass); wg.rotation.y = Math.PI/2; wg.position.set(.36, y, 0); crank.add(wg); });
  // 底座下面刻字
  if (it.engrave){ const eng = canvasTex(1024, 1024, g => { g.fillStyle = '#7a4c30'; g.fillRect(0, 0, 1024, 1024); g.fillStyle = 'rgba(40,20,8,.75)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `70px ${FONT_HAND}`; const ls = wrapLines(g, it.engrave, 820); ls.forEach((l, i) => g.fillText(l, 512, 512 + (i - (ls.length - 1)/2)*110)); });
    const bp = mesh(new THREE.PlaneGeometry(2.8, 2.8), new THREE.MeshStandardMaterial({map:eng, roughness:.9})); bp.rotation.x = Math.PI/2; bp.position.y = -.005; box.add(bp); }
  const spin = new THREE.Group(); spin.position.y = 1.21; box.add(spin);
  spin.add(mesh(new THREE.CylinderGeometry(1.35, 1.4, .14, 48), clay('#efe3cf')));
  spin.add(mesh(new THREE.TorusGeometry(1.37, .05, 10, 64).rotateX(Math.PI/2).translate(0, .07, 0), brass));
  spin.add(mesh(new THREE.CylinderGeometry(.07, .07, 2.4, 16), brass, 0, 1.2, 0));
  const stripes = canvasTex(512, 64, (g, w, h) => { for (let i = 0; i < 12; i++){ g.fillStyle = i % 2 ? '#f3ebe0' : C; g.fillRect(i*w/12, 0, w/12 + 1, h); } });
  spin.add(mesh(lumpy(new THREE.ConeGeometry(1.55, .9, 12, 4, true), .018, 2), new THREE.MeshStandardMaterial({map:stripes, roughness:.9, bumpMap:clayBump, bumpScale:1.2, side:THREE.DoubleSide}), 0, 2.85, 0));
  for (let i = 0; i < 24; i++){ const a = (i + .5)/24*Math.PI*2; const sc = mesh(lumpy(new THREE.SphereGeometry(.16, 14, 10), .05, i), clay(i % 4 < 2 ? C : '#f3ebe0')); sc.scale.set(1, .55, 1); sc.position.set(Math.cos(a)*1.52, 2.4, Math.sin(a)*1.52); spin.add(sc); }
  spin.add(mesh(new THREE.SphereGeometry(.13, 20, 14), brass, 0, 3.36, 0));
  function horse(col, saddleCol){
    const g = new THREE.Group(), body = clay(col), sad = clay(saddleCol), hoof = clay('#a08a78');
    const b = mesh(lumpy(new THREE.CapsuleGeometry(.22, .5, 8, 16), .03, 3), body); b.rotation.z = Math.PI/2; g.add(b);
    const neck = mesh(lumpy(new THREE.CapsuleGeometry(.12, .32, 6, 12), .03, 4), body, .36, .24, 0); neck.rotation.z = -.55; g.add(neck);
    const head = mesh(lumpy(new THREE.CapsuleGeometry(.11, .22, 6, 12), .03, 5), body, .52, .42, 0); head.rotation.z = Math.PI/2 + .45; g.add(head);
    [-.08, .08].forEach(z => g.add(mesh(new THREE.ConeGeometry(.04, .1, 8), body, .5, .56, z)));
    [.078, -.078].forEach(z => g.add(mesh(new THREE.SphereGeometry(.022, 8, 6), clay('#2e2430', .5), .6, .46, z)));
    const mane = mesh(lumpy(new THREE.CapsuleGeometry(.06, .34, 4, 8), .06, 6), clay('#d9b36a'), .3, .34, 0); mane.rotation.z = -.55; g.add(mane);
    [[-.24, .1], [-.24, -.1], [.24, .1], [.24, -.1]].forEach((q, i) => { const l = mesh(lumpy(new THREE.CapsuleGeometry(.055, .3, 4, 8), .04, 7 + i), body, q[0], -.3, q[1]); l.rotation.z = (i < 2 ? .35 : -.35); g.add(l); g.add(mesh(new THREE.SphereGeometry(.06, 10, 8), hoof, q[0] + (i < 2 ? .07 : -.07), -.47, q[1])); });
    const tail = mesh(lumpy(new THREE.CapsuleGeometry(.05, .3, 4, 8), .06, 9), clay('#d9b36a'), -.45, -.02, 0); tail.rotation.z = -.9; g.add(tail);
    const s = mesh(lumpy(new THREE.CylinderGeometry(.19, .19, .07, 16, 1, false, 0, Math.PI), .03, 10), sad, 0, .18, 0); s.rotation.z = Math.PI/2; s.rotation.y = Math.PI/2; g.add(s);
    return g; }
  const horses = [];
  [['#f7f1e8', C], ['#e8dcf3', '#7a55b0'], ['#f3e4cf', '#5f8fbf']].forEach((c, i) => { const holder = new THREE.Group(); holder.rotation.y = -i/3*Math.PI*2; spin.add(holder);
    const h = horse(c[0], c[1]); h.position.set(.95, 1.25, 0); h.rotation.y = -Math.PI/2; h.scale.setScalar(1.15); holder.add(h);
    holder.add(mesh(new THREE.CylinderGeometry(.03, .03, 2.3, 10), brass, .95, 1.2, 0)); horses.push(h); });
  box.userData.tick = (t, active) => { if (!active) return; spin.rotation.y = -t*.5; horses.forEach((h, i) => h.position.y = 1.25 + Math.sin(t*2 + i*2.1)*.12); crank.rotation.x = t*.8; };
  return {obj:box, h:3.5, back:it.engrave ? 'under' : 'tag'};
};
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
// 羊毛氈小章魚 v3：照魚魚找的那張參考——雲斑混色、霧面、邊緣微微發亮、觸手粗粗的往上捲、底下一排白色小吸盤
function feltOctopus(it){
  const c = it.color || '#8fb0e6', spotC = it.spots || '#9673d4', octo = new THREE.Group();
  const SPOTS = [[-.35, .55, .76, .24], [.3, .72, .62, .19], [.62, .35, .7, .2], [-.7, .25, .62, .15], [0, .92, .38, .15], [-.15, .2, -.97, .22], [.6, .5, -.6, .2], [-.62, .62, -.45, .18]];
  // 小玩偶 toy：短絨布縫起來的玩偶（舊名 plush，留著當別名）
  const plush = it.material === 'toy' || it.material === 'plush';
  const headTex = feltPatches(plush ? plushTex(c, 3) : woolTex(c, 3), SPOTS.map(q => [new THREE.Vector3(q[0], q[1], q[2]).normalize(), Math.asin(Math.min(.99, q[3])), spotC]), plush);
  const headM = plush ? (m => { m.bumpMap = pileBump().clone(); m.bumpMap.repeat.set(8, 4); m.bumpMap.needsUpdate = true; return m; })(plushMat(headTex, c)) : addDetail(woolMat(headTex, {rim:.35, soft:.14}), [14, 7]);
  const armM = plush ? (m => { m.bumpMap = pileBump().clone(); m.bumpMap.repeat.set(6, 2); m.bumpMap.needsUpdate = true; return m; })(plushMat(plushTex(c, 7), c)) : addDetail(woolMat(woolTex(c, 7), {rim:.35, soft:.14}), [10, 3]), whiteM = plush ? plushMat(plushTex('#f6f1e8', 9, 256), '#f6f1e8') : woolMat(woolTex('#f6f1e8', 9, {size:256})), spotM = woolMat(woolTex(spotC, 11, {size:256}));
  const button = new THREE.MeshStandardMaterial({color:'#1d171f', roughness:.3, metalness:.05});
  const HY = 1.3, S = new THREE.Vector3(1, .96, .96), up = new THREE.Vector3(0, HY, 0);
  const hg = plush ? seamPuff(new THREE.SphereGeometry(1, 96, 64), 4, .035, .05, Math.PI/4) : lumpy(new THREE.SphereGeometry(1, 72, 54), .012, 4); hg.scale(S.x, S.y, S.z);
  const head = mesh(hg, headM, 0, HY, 0); octo.add(head);
  if (plush){ const thr = mixHex(c, '#3a4a70', .45);
    // 縫線貼著真的布面走：在每個點上量一下頭有多鼓、縫線那裡收進去多少，再往外浮一點點
    for (let k = 0; k < 4; k++){ const ph = Math.PI/4 + k*Math.PI/2, pts = [], ns = [];
      for (let j = 9; j <= 58; j++){ const th = j/64*Math.PI, st = Math.sin(th), n = new THREE.Vector3(Math.cos(ph)*st, Math.cos(th), Math.sin(ph)*st), rr = 1 - .035*st + .004;
        pts.push(n.clone().multiplyScalar(rr).multiply(S).add(up)); ns.push(n); }
      stitchRow(octo, pts, ns, thr, {len:.05, r:.009}); }
    // 四片布在頭頂收口的地方，縫一顆小小的布包扣
    const topN = new THREE.Vector3(0, 1, 0), tb = mesh(new THREE.SphereGeometry(.09, 24, 12).scale(1, .45, 1), headM); tb.position.copy(up).addScaledVector(topN, S.y*1.0 + .01); octo.add(tb);
    for (let k = 0; k < 4; k++){ const a = Math.PI/4 + k*Math.PI/2, st = mesh(new THREE.CapsuleGeometry(.008, .05, 3, 6), new THREE.MeshStandardMaterial({color:thr, roughness:.85})); st.position.copy(tb.position).add(new THREE.Vector3(Math.cos(a)*.085, -.004, Math.sin(a)*.085)); st.rotation.set(0, -a, Math.PI/2); octo.add(st); } }
  if (plush) plushPile(head, {len:.022, layers:6, rep:[36, 18]});
  edgeFuzz(head, c, plush ? {len:.04, layers:10, rep:[40, 20]} : undefined);
  const ARMS = it.arms || 8, rr = rnd(21);
  for (let i = 0; i < ARMS; i++){
    const a = (i + .5)/ARMS*Math.PI*2 + (rr() - .5)*.12, d = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), L = .92 + rr()*.16;
    const P = (rad, y) => d.clone().multiplyScalar(rad*L).setY(y);
    const curve = new THREE.CatmullRomCurve3([P(.25, .62), P(.7, .36), P(1.15, .3), P(1.55, .34), P(1.82, .55), P(1.78, .8), P(1.6, .82)]);
    const TS = 80, RS = 22, R0 = .3, rad = t => R0*(1 - .42*t)*(1 + .04*Math.sin(t*9 + i));
    const tg = new THREE.TubeGeometry(curve, TS, 1, RS, false), p = tg.attributes.position, v = new THREE.Vector3();
    for (let j = 0; j < p.count; j++){ const t = Math.floor(j/(RS + 1))/TS, cc = curve.getPointAt(t); v.fromBufferAttribute(p, j).sub(cc).multiplyScalar(rad(t)); v.y *= .88; v.add(cc); p.setXYZ(j, v.x, v.y, v.z); }
    tg.computeVertexNormals(); const arm = mesh(tg, armM); octo.add(arm);
    const tip = curve.getPointAt(1); octo.add(mesh(new THREE.SphereGeometry(rad(1), 18, 14), armM, tip.x, tip.y, tip.z));
    // 吸盤：沿著觸手的「肚子那一面」排一排，捲起來的地方就跟著翻上來
    const N = 40, T = [], U = []; for (let k = 0; k <= N; k++) T.push(curve.getTangentAt(k/N));
    const m0 = Math.round(N*.45); U[m0] = new THREE.Vector3(0, -1, 0).addScaledVector(T[m0], T[m0].y).normalize();
    for (let k = m0 + 1; k <= N; k++){ U[k] = U[k - 1].clone().applyQuaternion(new THREE.Quaternion().setFromUnitVectors(T[k - 1], T[k])); }
    for (let k = m0 - 1; k >= 0; k--){ U[k] = U[k + 1].clone().applyQuaternion(new THREE.Quaternion().setFromUnitVectors(T[k + 1], T[k])); }
    if (plush){ const pts = [], ns = []; for (let k = 2; k <= 76; k++){ const t = k/80, kk = Math.round(t*40), uu = U[Math.min(40, kk)]; if (!uu) continue; const nn = uu.clone().negate().normalize(); pts.push(curve.getPointAt(t).addScaledVector(nn, rad(t)*.9)); ns.push(nn); } stitchRow(octo, pts, ns, mixHex(c, '#3a4a70', .45), {len:.04, r:.007}); } edgeFuzz(arm, c, plush ? {len:.03, layers:8, rep:[24, 6]} : {len:.022, layers:7, rep:[14, 4]});
    for (let k = 14; k <= N - 1; k += 2){ const t = k/N, pt = curve.getPointAt(t), u = U[k].clone().normalize(); u.y *= .88; const sr = .075*(1 - .4*t);
      const s = mesh(new THREE.SphereGeometry(sr, 14, 10).scale(1, .45, 1), whiteM); s.position.copy(pt).addScaledVector(u.normalize(), rad(t)*.93); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), u); octo.add(s); }
  }
  const onHead = (n, lift = 0) => n.clone().normalize().multiply(S).add(up).addScaledVector(n.clone().normalize(), lift);
  const face = (x, y, lift) => { const n = new THREE.Vector3(x, y, Math.sqrt(Math.max(0, 1 - x*x - y*y))).normalize(); return {n, p:onHead(n, lift)}; };
  // 扣子眼睛：魚魚誇過的那對，留著
  [-.27, .27].forEach(x => { const f = face(x, .03, .02); const b = mesh(new THREE.CylinderGeometry(.12, .12, .06, 28), button); b.position.copy(f.p); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), f.n); octo.add(b);
    [[-.032, -.032], [.032, .032], [-.032, .032], [.032, -.032]].forEach(h => b.add(mesh(new THREE.CylinderGeometry(.013, .013, .02, 8), new THREE.MeshStandardMaterial({color:'#0c090e'}), h[0], .03, h[1])));
    b.add(mesh(new THREE.SphereGeometry(.026, 8, 6), new THREE.MeshStandardMaterial({color:'#fff', roughness:.2}), -.045, .035, -.045)); });
  [-.5, .5].forEach(x => { const f = face(x, -.14, plush ? .02 : .002); const bl = mesh(new THREE.CircleGeometry(.13, 28), new THREE.MeshStandardMaterial({color:'#ffffff', roughness:1, transparent:true, opacity:.6, map:woolTex('#f3aca8', 30 + (x > 0), {size:256}), depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2})); bl.position.copy(f.p); bl.lookAt(f.p.clone().add(f.n)); octo.add(bl);
    if (plush){ const pts = [], ns = []; for (let k = 0; k <= 24; k++){ const a = k/24*Math.PI*2; bl.updateMatrix(); const q = new THREE.Vector3(Math.cos(a)*.115, Math.sin(a)*.115, 0).applyMatrix4(bl.matrix).sub(up).divide(S).normalize(); pts.push(q.clone().multiplyScalar(1.022).multiply(S).add(up)); ns.push(q); } stitchRow(octo, pts, ns, '#d9868a', {len:.03, r:.006}); } });
  { const f = face(0, -.17, .006); const mo = mesh(new THREE.TorusGeometry(.085, .015, 8, 20, Math.PI*.9), button); mo.position.copy(f.p); mo.lookAt(f.p.clone().add(f.n)); mo.rotateZ(Math.PI*1.05); octo.add(mo); }
  octo.userData.tick = (t) => { head.scale.setScalar(1 + Math.sin(t*1.6)*.006); };
  return {obj:octo, h:2.3, back:'tag'};
}
const _octoOld = (it) => {
  const c = it.color || '#5f9fe0', spotC = it.spots || '#8c55cf';
  const yarn = (it.material || 'felt') === 'crochet';
  const body = felt(c), spotM = yarn ? crochetDisc(spotC) : felt(spotC); body.emissive = C3(c).multiplyScalar(.08); body.bumpScale = 1.5;
  const headM = yarn ? yarnMat(crochetTex(c, 36, r => Math.max(6, Math.round(54*Math.sin(Math.PI*(r + .5)/36))), {seed:4}), c) : body;
  const tubeT = yarn ? crochetTex(c, 4, () => 9, {seed:6}) : null, tubeM = yarn ? yarnMat(tubeT, c) : body;
  const thread = clay('#fbf6ee', .8), button = new THREE.MeshStandardMaterial({color:'#2a2230', roughness:.35, metalness:.1});
  const octo = new THREE.Group(), up = new THREE.Vector3(0, 1.25, 0), S = new THREE.Vector3(1, .9, .95);
  const headG = lumpy(new THREE.SphereGeometry(1, 64, 48), .045, 4); headG.scale(1, .9, .95);
  const head = mesh(yarn ? lumpy(new THREE.SphereGeometry(1, 72, 54), .018, 4).scale(1, .9, .95) : headG, headM, 0, 1.25, 0); octo.add(head); if (!yarn) fuzz(head, '#ffffff', {layers:14, len:.05, rep:[7, 4]}); octo.add(strays(head, mixHex(c, '#ffffff', .15), yarn ? 90 : 260, .07, 3));
  for (let i = 0; i < 6; i++){
    const a = (i + .5)/6*Math.PI*2, dx = Math.cos(a), dz = Math.sin(a), curl = (i % 2 ? 1 : -1);
    const pts = [[.45, .95], [.85, .55], [1.3, .3], [1.7, .28], [1.88, .5], [1.72, .7]].map((q, k) => { const side = k > 3 ? curl*.18*(k - 3) : 0; return new THREE.Vector3(dx*q[0] - dz*side, q[1], dz*q[0] + dx*side); });
    const curve = new THREE.CatmullRomCurve3(pts), TS = 60, RS = 16;
    const tg = new THREE.TubeGeometry(curve, TS, .27, RS, false), p = tg.attributes.position, v = new THREE.Vector3(), uv = tg.attributes.uv;
    for (let j = 0; j < p.count; j++){ const t = Math.floor(j/(RS + 1))/TS, cc = curve.getPointAt(t); v.fromBufferAttribute(p, j).sub(cc).multiplyScalar((1 - .7*t)*(1 + .05*Math.sin(j*1.7))).add(cc); p.setXYZ(j, v.x, v.y, v.z); if (yarn){ const ri = j % (RS + 1); uv.setXY(j, ri/RS, 1 - t*6.5); } else uv.setX(j, uv.getX(j)*4); }
    tg.computeVertexNormals(); const tm = mesh(tg, tubeM); octo.add(tm); if (!yarn){ fuzz(tm, '#ffffff', {layers:10, len:.035, rep:[2, 2]}); octo.add(strays(tm, mixHex(c, '#ffffff', .15), 50, .05, 10 + i)); }
    const tip = curve.getPointAt(1); { const tp = mesh(new THREE.SphereGeometry(.08, 16, 12), tubeM, tip.x, tip.y, tip.z); octo.add(yarn ? tp : fuzz(tp, '#ffffff', {layers:8, len:.03, rep:[2, 1]})); }
  }
  const onHead = (n, lift = 0) => n.clone().normalize().multiply(S).add(up).addScaledVector(n.clone().normalize(), lift);
  [[-.35, .55, .76, .26], [.3, .72, .62, .2], [.62, .35, .7, .22], [-.7, .25, .62, .16], [0, .9, .4, .15], [-.15, .2, -.97, .22], [.6, .5, -.6, .2], [-.62, .62, -.45, .18]].forEach((q, i) => {
    const n = new THREE.Vector3(q[0], q[1], q[2]).normalize(), sp = mesh(lumpy(new THREE.CylinderGeometry(q[3], q[3]*1.05, .06, 32, 1), .05, i), spotM);
    sp.position.copy(onHead(n, yarn ? .005 : .03)); if (!yarn) fuzz(sp, '#ffffff', {layers:6, len:.018, rep:[1, 1]}); sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); octo.add(sp);
    for (let k = 0; k < 11; k++){ const a = k/11*Math.PI*2, st = mesh(new THREE.CapsuleGeometry(.009, .035, 2, 4), thread); st.position.set(Math.cos(a)*q[3]*.8, .04, Math.sin(a)*q[3]*.8); st.rotation.x = Math.PI/2; st.rotation.z = -a; sp.add(st); } });
  const face = (x, y, lift) => { const n = new THREE.Vector3(x, y, Math.sqrt(Math.max(0, 1 - x*x - y*y))).normalize(); return {n, p:onHead(n, lift)}; };
  [-.26, .26].forEach(x => { const f = face(x, .02, .02); const b = mesh(new THREE.CylinderGeometry(.11, .11, .06, 24), button); b.position.copy(f.p); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), f.n); octo.add(b);
    [[-.03, -.03], [.03, .03], [-.03, .03], [.03, -.03]].forEach(h => b.add(mesh(new THREE.CylinderGeometry(.012, .012, .02, 8), new THREE.MeshStandardMaterial({color:'#100c14'}), h[0], .03, h[1])));
    b.add(mesh(new THREE.SphereGeometry(.025, 8, 6), new THREE.MeshStandardMaterial({color:'#fff', roughness:.2}), -.04, .035, -.04)); });
  [-.5, .5].forEach(x => { const f = face(x, -.14, .01); [1, -1].forEach(s => { const cc = mesh(new THREE.CapsuleGeometry(.014, .09, 2, 6), clay('#f08a9a', .8)); cc.position.copy(f.p); cc.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), f.n); cc.rotateY(s*Math.PI/4); cc.rotateX(Math.PI/2); octo.add(cc); }); });
  { const f = face(0, -.2, .015); const mo = mesh(new THREE.TorusGeometry(.08, .016, 6, 16, Math.PI), button); mo.position.copy(f.p); mo.lookAt(f.p.clone().add(f.n)); mo.rotateZ(Math.PI); octo.add(mo); }
  return {obj:octo, h:2.3, back:'tag'};
};
THINGS.octopus = it => (it.material === 'crochet' || it.material === 'oldfelt') ? _octoOld(it) : feltOctopus(it);
// 黏土刺蝟：魚魚捏的那隻（奶油色乾裂黏土、杏仁形紫色軟刺、小手捧著紅心）
let _crack = null;
function crackDraw(g, w, h, forBump){ const r = rnd(21);
  g.fillStyle = forBump ? '#808080' : '#f2e6d6'; g.fillRect(0, 0, w, h);
  if (!forBump) for (let i = 0; i < 260; i++){ g.fillStyle = `rgba(${r() < .5 ? '255,236,214' : '255,252,246'},${.04 + r()*.06})`; g.beginPath(); g.ellipse(r()*w, r()*h, 8 + r()*40, 6 + r()*30, r()*3, 0, 7); g.fill(); }
  for (let f = 0; f < 7; f++){ const cx = r()*w, cy = r()*h, a = r()*3; for (let k = 1; k < 9; k++){ g.strokeStyle = forBump ? 'rgba(105,105,105,.28)' : 'rgba(0,0,0,0)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(cx, cy, k*3.2, k*2.4, a, .3, 2.6); g.stroke(); } }
  for (let c = 0; c < 14; c++){ let x = r()*w, y = r()*h, ang = r()*6.28; const len = 6 + r()*14;
    for (let j = 0; j < len; j++){ const nx = x + Math.cos(ang)*5, ny = y + Math.sin(ang)*5; g.strokeStyle = forBump ? `rgba(70,70,70,${.35 + r()*.25})` : 'rgba(0,0,0,0)'; g.lineWidth = (1 - j/len)*1.6 + .3; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); x = nx; y = ny; ang += (r() - .5)*1.1;
      if (r() < .12){ let bx = x, by = y, ba = ang + (r() < .5 ? 1 : -1)*(.6 + r()*.6); for (let q = 0; q < 3 + r()*4; q++){ const mx = bx + Math.cos(ba)*4, my = by + Math.sin(ba)*4; g.lineWidth = .5; g.beginPath(); g.moveTo(bx, by); g.lineTo(mx, my); g.stroke(); bx = mx; by = my; ba += (r() - .5); } } } } }
function creamClay(tint){ if (!_crack){ const m = canvasTex(1024, 1024, (g, w, h) => crackDraw(g, w, h, false), [2, 2]); const b = canvasTex(1024, 1024, (g, w, h) => crackDraw(g, w, h, true), [2, 2]); b.colorSpace = THREE.NoColorSpace; _crack = {m, b}; }
  return new THREE.MeshStandardMaterial({map:_crack.m, bumpMap:_crack.b, bumpScale:1.3, roughness:.9, metalness:0, color:tint || '#ffffff'}); }
THINGS.hedgehog = (it) => {
  const g = new THREE.Group(), bodyG = new THREE.Group(); g.add(bodyG); const up = new THREE.Vector3(0, 1, 0);
  const cream = creamClay(it.body), dark = clay('#2a2024', .3), nose = clay('#4a3530', .45), pink = clay('#f2a9b0'), white = clay('#ffffff', .3), earIn = clay('#f0b8b8');
  const CX = .85, CY = 1.05, CZ = .8;
  const body = mesh(lumpy(new THREE.SphereGeometry(1, 48, 36), .025, 11), cream, 0, CY, 0); body.scale.set(CX, CY, CZ); bodyG.add(body);
  bodyG.add(mesh(lumpy(new THREE.SphereGeometry(.55, 36, 28), .025, 12), cream, 0, 1.5, .35));
  const snout = mesh(lumpy(new THREE.SphereGeometry(.3, 28, 20), .03, 13), cream, 0, 1.42, .95); snout.scale.set(.75, .7, 1.6); snout.rotation.x = -.12; bodyG.add(snout);
  bodyG.add(mesh(new THREE.SphereGeometry(.1, 20, 14), nose, 0, 1.47, 1.42));
  const eyes = [];
  [-1, 1].forEach(s => {
    const e = mesh(new THREE.SphereGeometry(.075, 18, 14), dark, s*.26, 1.62, .82); bodyG.add(e); eyes.push(e);
    e.add(mesh(new THREE.SphereGeometry(.022, 10, 8), white, s*.015 + .01, .03, .06));
    const b = mesh(new THREE.SphereGeometry(.11, 16, 10), pink, s*.41, 1.42, .7); b.scale.set(1, .8, .3); b.lookAt(s*2.5, 1.3, 3); bodyG.add(b);
    const ear = mesh(lumpy(new THREE.SphereGeometry(.14, 16, 12), .04, 30 + s), cream, s*.44, 1.9, .18); ear.scale.set(1, 1, .5); ear.lookAt(s*1.5, 2.2, 2); bodyG.add(ear);
    const ei = mesh(new THREE.SphereGeometry(.08, 12, 10), earIn, 0, 0, .09); ei.scale.set(1, 1, .4); ear.add(ei);
  });
  const smile = mesh(new THREE.TorusGeometry(.06, .014, 8, 16, Math.PI*.8), dark, 0, 1.3, 1.17); smile.rotation.z = Math.PI*1.1; bodyG.add(smile);
  // 刺：杏仁形的軟片，一片壓一片往後下方順
  const leafGeo = lumpy(new THREE.SphereGeometry(1, 16, 12).scale(.13, .32, .065), .04, 14);
  const base = it.color || '#9b77cf', leafMats = [clay(base), clay(mixHex(base, '#5b3a8a', .2)), clay(mixHex(base, '#ffffff', .2)), clay(mixHex(base, '#c9a8f0', .3))];
  const flow = new THREE.Vector3(0, -.35, -1), sink = new THREE.Vector3(0, -.85, -.55).normalize(), spikes = [], N = 360;
  for (let i = 0; i < N; i++){
    const y = 1 - (i + .5)/N*2, r = Math.sqrt(1 - y*y), th = i*2.39996, n = new THREE.Vector3(Math.cos(th)*r, y, Math.sin(th)*r);
    if (!(n.z < .05 || (n.y > .5 && n.z < .5)) || n.y < -.5) continue;
    const p = new THREE.Vector3(n.x*CX, n.y*CY + CY, n.z*CZ).addScaledVector(n, -.03);
    const t1 = flow.clone().addScaledVector(n, -flow.dot(n)).normalize();
    const t2 = sink.clone().addScaledVector(n, -sink.dot(n)); if (t2.length() < .05) t2.copy(t1); t2.normalize();
    const w = Math.max(0, Math.min(1, (n.y + .1)/.45)), ws = w*w*(3 - 2*w);
    let t = t2.clone().lerp(t1, ws); if (t.length() < .05) t.copy(t1); t.normalize();
    const low = Math.max(0, Math.min(1, (-n.y - .1)/.4));
    const ay = t.multiplyScalar(.9).addScaledVector(n, (.3 + ws*.15) - low*.18).normalize();
    const az = n.clone().addScaledVector(ay, -n.dot(ay)).normalize(), ax = new THREE.Vector3().crossVectors(ay, az);
    const s = {m:i % 4, q:new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(ax, ay, az)), p:p.clone().addScaledVector(ay, .24)};
    s.k = (.9 + ((i*37) % 10)/40)*(1 - low*.3); spikes.push(s);
  }
  // 刺用 InstancedMesh 畫：四種顏色各一次畫完（以前是幾百個小網格各畫一次），樣子不變
  const spikeIM = leafMats.map((mat, mi) => { const list = spikes.filter(s => s.m === mi), im = new THREE.InstancedMesh(leafGeo, mat, list.length); im.castShadow = im.receiveShadow = true; im.userData.solid = true; list.forEach((s, j) => { s.im = im; s.j = j; }); bodyG.add(im); return im; });
  const _sm = new THREE.Matrix4(), _sv = new THREE.Vector3();
  const setSpikes = f => { spikes.forEach((s, i) => { const k = f(s, i); s.im.setMatrixAt(s.j, _sm.compose(s.p, s.q, _sv.set(k, k, k))); }); spikeIM.forEach(im => { im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.computeBoundingBox(); }); };
  setSpikes(s => s.k);
  // 小手捧心
  const hs = new THREE.Shape(); hs.moveTo(0, -.32); hs.bezierCurveTo(-.05, -.24, -.36, -.06, -.3, .14); hs.bezierCurveTo(-.25, .3, -.05, .3, 0, .16); hs.bezierCurveTo(.05, .3, .25, .3, .3, .14); hs.bezierCurveTo(.36, -.06, .05, -.24, 0, -.32);
  const heartGeo = new THREE.ExtrudeGeometry(hs, {depth:.12, bevelEnabled:true, bevelThickness:.07, bevelSize:.06, bevelSegments:5, curveSegments:16}); heartGeo.center();
  const heart = mesh(lumpy(heartGeo, .02, 50), clay(it.heart || '#d8463f', .8), 0, .95, .9); heart.scale.setScalar(.75); heart.rotation.x = -.1; bodyG.add(heart);
  [-1, 1].forEach(s => {
    const a0 = new THREE.Vector3(s*.58, 1.12, .4), a1 = new THREE.Vector3(s*.27, .92, .92), d = a1.clone().sub(a0);
    const arm = mesh(lumpy(new THREE.CapsuleGeometry(.1, d.length(), 6, 12), .04, 70 + s), cream); arm.position.copy(a0.clone().add(a1).multiplyScalar(.5)); arm.quaternion.setFromUnitVectors(up, d.normalize()); bodyG.add(arm);
    bodyG.add(mesh(lumpy(new THREE.SphereGeometry(.12, 14, 10), .04, 60 + s), cream, a1.x, a1.y, a1.z + .02));
    const f = mesh(lumpy(new THREE.SphereGeometry(.17, 14, 10), .04, 40 + s), cream, s*.36, .1, .55); f.scale.set(1, .6, 1.3); bodyG.add(f);
  });
  // 呼吸、眨眼、心跳；拿在手上時刺會輕輕蓬一下
  let puff = 0, wasActive = false;
  g.userData.tick = (t, active, probe) => {
    const br = Math.sin(t*2.2)*.018; bodyG.scale.set(1 - br*.5, 1 + br, 1 - br*.5);
    if (!probe){ if (active && !wasActive) puff = 1; wasActive = active; puff *= .95; }
    setSpikes((s, i) => s.k*(1 + puff*.25) + Math.sin(t*3 + i)*.01);
    const bl = (t % 3.7) < .13 ? .12 : 1; eyes.forEach(e => e.scale.y = bl);
    heart.scale.setScalar(.75 + .75*Math.max(0, Math.sin(t*4.2))**8*.12);
  };
  g.rotation.y = .5; return {obj:g, h:2.2, back:'tag'};
};
// 毛線聖誕襪：魚魚搓的那隻（一針一針排的雪花和小愛心、毛絨絨的白邊、紅毛線掛繩）
function smoothN(g){ g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, m = new Map();
  for (let i = 0; i < p.count; i++){ const k = Math.round(p.getX(i)*1e4) + ',' + Math.round(p.getY(i)*1e4) + ',' + Math.round(p.getZ(i)*1e4); (m.get(k) || m.set(k, []).get(k)).push(i); }
  const v = new THREE.Vector3(); m.forEach(ids => { if (ids.length < 2) return; v.set(0, 0, 0); ids.forEach(i => { v.x += n.getX(i); v.y += n.getY(i); v.z += n.getZ(i); }); v.normalize(); ids.forEach(i => n.setXYZ(i, v.x, v.y, v.z)); });
  n.needsUpdate = true; return g; }
THINGS.stocking = (it) => {
  const g = new THREE.Group(), body = new THREE.Group(); body.position.x = -.45; g.add(body);
  const RED = C3(it.color || '#cc2c30'), RS = RED.getRGB({}, THREE.SRGBColorSpace), lit = (c, l) => `rgb(${Math.min(255, RS.r*255*l)|0},${Math.min(255, RS.g*255*l)|0},${Math.min(255, RS.b*255*l)|0})`;
  const spine = new THREE.CatmullRomCurve3([[0, 2.75], [0, 2.0], [.02, 1.3], [.18, .82], [.62, .63], [1.1, .62], [1.62, .63]].map(p => new THREE.Vector3(p[0], p[1], 0)), false, 'centripetal');
  const L = spine.getLength(), toeL = .6;
  const rad = s => { let r = .68 - .05*Math.min(1, s/2.2); r += .05*Math.exp(-(((s - 1.75)/.35)**2));
    if (s > L - toeL){ const q = Math.min(1, (s - (L - toeL))/toeL); r *= Math.pow(Math.max(0, 1 - q**2.2), 1/2.2); } return r; };
  const COLS = 40, ROWS = Math.round(L/.082), SH = L/ROWS;
  let sockGeo; {
    const SEG = 180, RAD = 72, pos = [], uv = [], idx = [], P = new THREE.Vector3(), T = new THREE.Vector3(), Bz = new THREE.Vector3(0, 0, 1), Nn = new THREE.Vector3();
    for (let i = 0; i <= SEG; i++){ const v = i/SEG, s = v*L; spine.getPointAt(v, P); spine.getTangentAt(v, T); Nn.crossVectors(Bz, T).normalize();
      for (let j = 0; j <= RAD; j++){ const th = j/RAD*Math.PI*2, r = rad(s)*(1 + .022*Math.sin(th*5 + s*3)*Math.sin(s*7.3 + th*2));
        const cc = Math.cos(th), sn = Math.sin(th), ce = Math.sign(cc)*Math.abs(cc)**.72, se = Math.sign(sn)*Math.abs(sn)**.72;
        pos.push(P.x + Nn.x*ce*r, P.y + Nn.y*ce*r, se*r*.46); uv.push(j/RAD, v); } }
    for (let i = 0; i < SEG; i++) for (let j = 0; j < RAD; j++){ const a = i*(RAD + 1) + j, b = a + 1, c = a + RAD + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    sockGeo = new THREE.BufferGeometry(); sockGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sockGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); sockGeo.setIndex(idx); smoothN(sockGeo);
  }
  const pat = document.createElement('canvas'); pat.width = COLS; pat.height = ROWS; const pg = pat.getContext('2d'); pg.fillStyle = '#fff';
  const FLAKE = ['....#...#....','.....#.#.....','.#....#....#.','..#...#...#..','...#..#..#...','#...#.#.#...#','.###########.','#...#.#.#...#','...#..#..#...','..#...#...#..','.#....#....#.','.....#.#.....','....#...#....'], HEART = ['#.#', '###', '.#.'];
  const chart = (rows, c0, r0) => rows.forEach((line, y) => [...line].forEach((ch, x) => ch === '#' && pg.fillRect(c0 + x, r0 + y, 1, 1)));
  const r0 = Math.round(1.03/SH), flake = cx => { chart(FLAKE, cx - 6, r0 - 6); [[-7, -9], [5, -9], [-7, 7], [5, 7]].forEach(([dx, dy]) => chart(HEART, cx + dx, r0 + dy)); };
  flake(10); flake(30);
  const pd = pg.getImageData(0, 0, COLS, ROWS).data, isWhite = (c, r) => pd[(r*COLS + c)*4 + 3] > 115, CW = 24, CHh = 20;
  const knitCanvas = bump => { const c = document.createElement('canvas'); c.width = COLS*CW; c.height = ROWS*CHh; const x = c.getContext('2d'), r = rnd(bump ? 77 : 78);
    x.fillStyle = bump ? '#262626' : lit(RED, .6); x.fillRect(0, 0, c.width, c.height);
    for (let row = -1; row <= ROWS; row++){ const rr = Math.max(0, Math.min(ROWS - 1, row)), nc = Math.max(5, Math.min(COLS, Math.round(COLS*rad((rr + .5)*SH)/.66))), cwr = c.width/nc;
      for (let col = 0; col < nc; col++){ const x0 = col*cwr, y0 = row*CHh, w = isWhite(Math.floor((col + .5)*COLS/nc), rr), l = 1 + (r() - .5)*.08;
        for (const sd of [-1, 1]){ const cx = x0 + cwr*(.5 + sd*.21), cy = y0 + CHh*.5, gr = x.createRadialGradient(cx - sd*1.5, cy - 3, 1, cx, cy, CHh*.7);
          if (bump){ gr.addColorStop(0, '#f0f0f0'); gr.addColorStop(.7, '#8a8a8a'); gr.addColorStop(1, '#4a4a4a'); }
          else if (w){ gr.addColorStop(0, '#fffaf0'); gr.addColorStop(.65, '#efe4d0'); gr.addColorStop(1, '#cdbda3'); }
          else { gr.addColorStop(0, lit(RED, 1.18*l)); gr.addColorStop(.65, lit(RED, l)); gr.addColorStop(1, lit(RED, .73)); }
          x.fillStyle = gr; x.beginPath(); x.ellipse(cx, cy, cwr*.27, CHh*.7, sd*.42, 0, 7); x.fill(); } } }
    const t = new THREE.CanvasTexture(c); t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = bump ? THREE.NoColorSpace : THREE.SRGBColorSpace; return t; };
  const sheenC = new THREE.Color().copy(RED).lerp(new THREE.Color('#ffffff'), .5);
  body.add(mesh(sockGeo, new THREE.MeshPhysicalMaterial({map:knitCanvas(false), bumpMap:knitCanvas(true), bumpScale:3, roughness:.95, sheen:1, sheenRoughness:.55, sheenColor:sheenC, side:THREE.DoubleSide})));
  // 白色毛絨絨的邊：一圈軟軟的圈，外面疊十八層殼
  const CA = .64, CB = .25, CT = .14, CY = 2.74, CS = 3; let cuffGeo; {
    const NP = 96, NS = 28, pos = [], uv = [], idx = [];
    for (let i = 0; i <= NP; i++){ const ph = i/NP*Math.PI*2, cx = CA*Math.cos(ph), cz = CB*Math.sin(ph), n = new THREE.Vector3(Math.cos(ph)/CA, 0, Math.sin(ph)/CB).normalize();
      for (let j = 0; j <= NS; j++){ const ps = j/NS*Math.PI*2, lp = 1 + .07*Math.sin(ph*7 + ps*2)*Math.sin(ph*3 + 1) + .04*Math.sin(ph*13 + ps*3);
        pos.push(cx + n.x*CT*Math.cos(ps)*lp, CY + CT*CS*Math.sin(ps)*lp, cz + n.z*CT*Math.cos(ps)*lp); uv.push(i/NP, j/NS); } }
    for (let i = 0; i < NP; i++) for (let j = 0; j < NS; j++){ const a = i*(NS + 1) + j, b = a + 1, c = a + NS + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    cuffGeo = new THREE.BufferGeometry(); cuffGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); cuffGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); cuffGeo.setIndex(idx); smoothN(cuffGeo);
  }
  const furA = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); const rr = rnd(34);
    for (let i = 0; i < 1500; i++){ const px = rr()*w, py = rr()*h, s = 2.5 + rr()*5.5, v = 140 + rr()*115 | 0;
      for (const ox of [0, -w, w]) for (const oy of [0, -h, h]){ const gr = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, s); gr.addColorStop(0, `rgb(${v},${v},${v})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(px + ox - s, py + oy - s, 2*s, 2*s); } } }, [12, 3]);
  furA.colorSpace = THREE.NoColorSpace;
  const cuffBase = mesh(cuffGeo, new THREE.MeshStandardMaterial({color:'#f4eee6', roughness:1, emissive:'#f4eee6', emissiveIntensity:.22})); cuffBase.receiveShadow = false; body.add(cuffBase);
  const shells = [], NL = QL(18);
  for (let k = 1; k <= NL; k++){ const f = k/NL, sg = cuffGeo.clone(), p = sg.attributes.position, n = sg.attributes.normal;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i)*.09*f, p.getY(i) + n.getY(i)*.09*f - f*f*.015, p.getZ(i) + n.getZ(i)*.09*f);
    const fc = new THREE.Color('#f1ebe2').lerp(new THREE.Color('#ffffff'), f), m = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({color:fc, roughness:1, emissive:fc, emissiveIntensity:.24 + f*.14, alphaMap:furA, alphaTest:.06 + f*.86}));
    m.castShadow = false; body.add(m); shells.push(m); }
  const hole = mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshStandardMaterial({color:lit(RED, .3), roughness:1, side:THREE.DoubleSide}), 0, CY + .06, 0); hole.rotation.x = -Math.PI/2; hole.scale.set(.5, .12, 1); body.add(hole);
  const ropeTex = bump => { const t = canvasTex(512, 64, (x, w, h) => { const a = bump ? '#303030' : lit(RED, .7), b = bump ? '#eeeeee' : lit(RED, 1.1); x.fillStyle = bump ? '#303030' : lit(RED, .8); x.fillRect(0, 0, w, h);
    for (let k = -2; k < 34; k++){ const px = k*16, gr = x.createLinearGradient(px, 0, px + 12, 0); gr.addColorStop(0, a); gr.addColorStop(.5, b); gr.addColorStop(1, a);
      x.fillStyle = gr; x.beginPath(); x.moveTo(px, 0); x.lineTo(px + 12, 0); x.lineTo(px + 38, h); x.lineTo(px + 26, h); x.fill(); } }, [4, 1]); if (bump) t.colorSpace = THREE.NoColorSpace; return t; };
  const ropeCurve = new THREE.CatmullRomCurve3([[-.5, 2.85, 0], [-.5, 3.05, 0], [-.6, 3.4, 0], [-.48, 3.7, 0], [-.3, 3.68, 0], [-.24, 3.4, 0], [-.34, 3.1, 0], [-.36, 2.88, 0]].map(p => new THREE.Vector3(...p))); // 兩頭都往下多走一段，埋進襪口毛毛裡
  { const ropeM = new THREE.MeshPhysicalMaterial({map:ropeTex(false), bumpMap:ropeTex(true), bumpScale:2, roughness:.95, sheen:1, sheenRoughness:.55, sheenColor:sheenC}); body.add(mesh(new THREE.TubeGeometry(ropeCurve, 100, .075, 12), ropeM));
    for (const t of [0, 1]){ const e = ropeCurve.getPoint(t); body.add(mesh(new THREE.SphereGeometry(.075, 12, 8), ropeM, e.x, e.y, e.z)); } } // 繩頭封起來：從底下看不會是空心的管子
  g.userData.tick = (t, active) => { if (!active) return; const sw = Math.sin(t*1.6)*.02; body.rotation.z = sw; shells.forEach((s, i) => s.position.y = Math.sin(t*3.2)*.004*(i/NL)); };
  // 在盒子裡躺著；拿起來的時候站正（襪口在上、腳尖在下）
  const lie = [-Math.PI/2, 0, -Math.PI/2 + .2]; g.rotation.set(...lie); return {obj:g, h:3.7, back:'tag', lie};
};
THINGS.snowglobe = (it) => {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(1.15, 1.35, .6, 48), woodM, 0, .3, 0));
  g.add(mesh(new THREE.TorusGeometry(1.12, .05, 8, 48).rotateX(Math.PI/2), brass, 0, .62, 0));
  const snow = lumpy(new THREE.SphereGeometry(1.02, 40, 20, 0, Math.PI*2, 0, Math.PI/2), .03, 6); snow.scale(1, .3, 1); g.add(mesh(snow, clay('#fbfbff', .95), 0, .62, 0));
  const house = new THREE.Group(); house.position.set(0, .8, -.1); g.add(house);
  // 黏土小屋：牆是軟軟的圓角、兩片雪屋頂厚厚地蓋下來、有煙囪；窗戶亮著、有十字窗框
  const wallM = clay(it.color || '#c97a5a'), snowM = clay('#fbfbff', .95);
  house.add(mesh(lumpy(softBox(.62, .46, .5, .06), .008, 4), wallM, 0, .23, 0));
  for (const sx of [-1, 1]){ const rf = mesh(lumpy(softBox(.42, .09, .62, .04), .012, 5 + sx), snowM); rf.position.set(sx*.17, .55, 0); rf.rotation.z = -sx*.62; house.add(rf); }
  const ch2 = mesh(lumpy(softBox(.1, .2, .1, .025), .006, 9), wallM, .18, .66, -.1); house.add(ch2); house.add(mesh(lumpy(new THREE.SphereGeometry(.07, 12, 8), .01, 2).scale(1, .55, 1), snowM, .18, .77, -.1));
  house.add(mesh(lumpy(softBox(.15, .24, .04, .05), .005, 11), clay('#6b4a30'), -.1, .12, .25));
  house.add(mesh(softBox(.15, .15, .03, .02), new THREE.MeshStandardMaterial({color:'#ffd27a', emissive:'#ffb347', emissiveIntensity:.9}), .15, .26, .25));
  const fr = clay('#f3ebdd'); house.add(mesh(new THREE.BoxGeometry(.16, .02, .035), fr, .15, .26, .26)); house.add(mesh(new THREE.BoxGeometry(.02, .16, .035), fr, .15, .26, .26));
  [[-.55, .1, 1], [.55, .25, .85], [.35, -.5, .7]].forEach((q, i) => { const tg = new THREE.Group(); tg.position.set(q[0], .78, q[1]); tg.scale.setScalar(q[2]); g.add(tg);
    tg.add(mesh(new THREE.CylinderGeometry(.04, .05, .14, 8), clay('#6b4a30'), 0, .06, 0));
    [[.26, .3, .18], [.2, .26, .36], [.13, .22, .52]].forEach(([rr, hh, yy], k) => tg.add(mesh(lumpy(new THREE.ConeGeometry(rr, hh, 12), .02, i*3 + k), clay('#5f8a6a'), 0, yy, 0)));
    tg.add(mesh(lumpy(new THREE.SphereGeometry(.07, 10, 8), .01, i), snowM, 0, .64, 0)); });
  const glass = mesh(new THREE.SphereGeometry(1.26, 56, 36), new THREE.MeshPhysicalMaterial({color:'#ffffff', roughness:.03, metalness:0, transparent:true, opacity:.12, depthWrite:false, clearcoat:1, clearcoatRoughness:.02, specularIntensity:1.4}), 0, 1.3, 0); glass.castShadow = false; g.add(glass);
  const r = rnd(21), FL = Array.from({length:60}, () => ({a:r()*7, r:r()*.85, y:r()}));
  const flakes = new THREE.InstancedMesh(new THREE.SphereGeometry(.025, 6, 4), new THREE.MeshStandardMaterial({color:'#fff'}), FL.length); flakes.receiveShadow = true; flakes.frustumCulled = false; g.add(flakes);
  const _fm = new THREE.Matrix4();
  g.userData.tick = (t) => { FL.forEach((u, i) => { const y = ((u.y - t*.05) % 1 + 1) % 1; const Y = .75 + y*1.7, lim = Math.sqrt(Math.max(0, 1.18*1.18 - (Y - 1.3)**2)); flakes.setMatrixAt(i, _fm.makeTranslation(Math.cos(u.a + t*.2)*u.r*lim, Y, Math.sin(u.a + t*.2)*u.r*lim*.95)); }); flakes.instanceMatrix.needsUpdate = true; };
  g.userData.tick(0);
  return {obj:g, h:2.6, back:'tag'};
};
THINGS.boat = (it) => {
  // 紙船：用一張寫過字的手抄紙摺的（看得到淡淡的字跡和摺痕），坐在一塊手繪藍色水波的小木墩上（霧面顏料，不是樹脂）
  const g = new THREE.Group(), pr = rnd(88), paperM = new THREE.MeshStandardMaterial({map:canvasTex(512, 512, (x, w, h) => { handmadeFill(x, w, h, it.color || '#f4ecdc', 8, {petals:.3});
      x.strokeStyle = 'rgba(70,55,75,.22)'; x.lineWidth = 2; for (let y = 40; y < h; y += 34){ let X = 20 + pr()*30; x.beginPath(); x.moveTo(X, y); while (X < w - 30){ X += 8 + pr()*16; x.lineTo(X, y + (pr() - .5)*5); } x.stroke(); } }),
    roughness:.96, side:THREE.DoubleSide, bumpMap:clayBump, bumpScale:.25});
  const v = [-1.5, .5, 0, 1.5, .5, 0, 1, -.1, .35, -1, -.1, .35, 1, -.1, -.35, -1, -.1, -.35, 0, 1.6, 0, -.9, .5, 0, .9, .5, 0];
  const idx = [0, 3, 2, 0, 2, 1, 0, 1, 4, 0, 4, 5, 3, 5, 4, 3, 4, 2, 7, 8, 6, 0, 5, 3, 1, 2, 4];
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); bg.setIndex(idx);
  const uv = []; for (let i = 0; i < v.length; i += 3) uv.push(v[i]/3 + .5, v[i + 1]/2 + v[i + 2]*.6); bg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const boat = mesh(bg.toNonIndexed(), paperM); boat.geometry.computeVertexNormals(); boat.position.y = .5;
  // 摺痕：沿著每條摺線一條細細的亮邊
  const crease = new THREE.MeshStandardMaterial({color:'#fffaf0', roughness:.9}), edge = (a, b) => { const A = new THREE.Vector3(...v.slice(a*3, a*3 + 3)), B = new THREE.Vector3(...v.slice(b*3, b*3 + 3)); boat.add(mesh(new THREE.TubeGeometry(new THREE.LineCurve3(A, B), 2, .012, 4), crease)); };
  [[0, 1], [7, 6], [6, 8], [2, 3], [4, 5], [0, 3], [1, 2]].forEach(([a, b]) => edge(a, b)); g.add(boat);
  const wv = new THREE.Group(), r = rnd(5), bw = '#7fa6c9';
  const top = canvasTex(512, 512, (x, w, h) => { const T = _toneOf(bw); x.fillStyle = T(0); x.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++){ const y0 = r()*h, x0 = r()*w, L = 20 + r()*60; x.strokeStyle = r() < .6 ? T(.15 + r()*.15, .35) : T(-.12, .3); x.lineWidth = 3 + r()*6; x.lineCap = 'round'; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(x0 + L/2, y0 - 6 - r()*6, x0 + L, y0); x.stroke(); }
    x.strokeStyle = 'rgba(250,250,245,.75)'; x.lineWidth = 4; for (let k = 0; k < 9; k++){ const y0 = 60 + k*48 + (r() - .5)*18; let X = 20 + r()*80; x.beginPath(); x.moveTo(X, y0); for (let q = 0; q < 3 + r()*3; q++){ x.quadraticCurveTo(X + 14, y0 - 12, X + 28, y0); X += 28; } x.stroke(); } });
  const disc = lumpy(new THREE.CylinderGeometry(1.9, 1.98, .22, 64, 1), .012, 3); disc.scale(1, 1, .72);
  const wood = new THREE.MeshStandardMaterial({map:kraftTex('#8a5f3c', 12), roughness:.85});
  const dm = mesh(disc, [wood, new THREE.MeshStandardMaterial({map:top, roughness:.88, bumpMap:clayBump, bumpScale:.6}), wood], 0, .11, 0); wv.add(dm); g.add(wv);
  g.userData.tick = (t, active) => { boat.rotation.z = Math.sin(t*1.3)*.04; boat.position.y = .5 + Math.sin(t*1.7)*.02; };
  return {obj:g, h:2.1, back:'tag'};
};
