// ================= 魚魚搓的兩樣：反轉片（白紙框幻燈片）、鐳射透卡 =================
// 原稿：3d小樣 slide.html / ticket.final-1217.html（她的設計，樣子照搬，只補了背面、影子、和盒子的連動）

const loadImg = (src, done) => { if (!src) return null; const im = new Image(); im.onload = () => done(im); im.src = src; return im; };
const coverDraw = (g, im, x, y, w, h) => { const s = Math.max(w/im.width, h/im.height); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(im, x + (w - im.width*s)/2, y + (h - im.height*s)/2, im.width*s, im.height*s); g.restore(); };
const rrectP = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

// ---- 反轉片：點起來（拿在手上）背後的燈就亮，片子透出顏色；放回盒子裡暗暗的 ----
// recipe: {type:'slide', photo:'圖片網址或 data:', scene:'snow' (沒照片時用內建小畫), caption:'A & B', label:'REVERSAL  35mm  ·  01', note:'…'}
THINGS.slide = (it) => {
  const SZ = 4.2, DP = .09, WW = 2.88*1.05, WH = 1.92*1.05;
  const rr = (sh, x, y, w, h, r) => { sh.moveTo(x + r, y); sh.lineTo(x + w - r, y); sh.quadraticCurveTo(x + w, y, x + w, y + r); sh.lineTo(x + w, y + h - r); sh.quadraticCurveTo(x + w, y + h, x + w - r, y + h); sh.lineTo(x + r, y + h); sh.quadraticCurveTo(x, y + h, x, y + h - r); sh.lineTo(x, y + r); sh.quadraticCurveTo(x, y, x + r, y); };
  const sh = new THREE.Shape(); rr(sh, -SZ/2, -SZ/2, SZ, SZ, .22); const hole = new THREE.Path(); rr(hole, -WW/2, -WH/2, WW, WH, .07); sh.holes.push(hole);
  const mg = new THREE.ExtrudeGeometry(sh, {depth:DP, bevelEnabled:true, bevelThickness:.012, bevelSize:.012, bevelSegments:2, curveSegments:10}); mg.rotateX(-Math.PI/2);
  // 一張圖兩半：左半是正面（她畫的版面），右半是背面（鉛筆寫的悄悄話，左右對好不會反字）
  { const p = mg.attributes.position, n = mg.attributes.normal, uv = mg.attributes.uv; for (let i = 0; i < p.count; i++){ const u = (p.getX(i) + SZ/2)/SZ, v = (-p.getZ(i) + SZ/2)/SZ; uv.setXY(i, n.getY(i) < -.5 ? .5 + (1 - u)*.5 : u*.5, v); } }
  const caption = it.caption != null ? it.caption : [R.from, R.to].filter(Boolean).join(' & '), label = it.mark != null ? it.mark : 'REVERSAL  35mm  ·  01';
  const paper = canvasTex(2048, 1024, (g, W2, h) => { const w = W2/2;
    for (const side of [0, 1]){ g.save(); g.translate(side*w, 0); const r = rnd(2512 + side);
      g.fillStyle = it.mount || '#f5f1e8'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++){ g.fillStyle = r() < .5 ? 'rgba(120,100,80,.05)' : 'rgba(255,255,255,.35)'; g.fillRect(r()*w, r()*h, 1 + r()*2, 1 + r()*2); }
      g.lineWidth = 1; for (let i = 0; i < 160; i++){ const x = r()*w, y = r()*h, a = r()*6.3, l = 6 + r()*16; g.strokeStyle = 'rgba(150,130,110,.12)'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a)*l*.5 + 3, y + Math.sin(a)*l*.5, x + Math.cos(a)*l, y + Math.sin(a)*l); g.stroke(); }
      const ww = WW/SZ*w, wh = WH/SZ*h, x0 = (w - ww)/2, y0 = (h - wh)/2;
      g.strokeStyle = 'rgba(140,125,110,.22)'; g.lineWidth = 3; g.strokeRect(x0 - 22, y0 - 22, ww + 44, wh + 44);
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.strokeRect(x0 - 19, y0 - 19, ww + 38, wh + 38);
      if (side === 0){
        g.fillStyle = 'rgba(150,140,130,.55)'; g.font = '600 24px monospace'; g.textAlign = 'left'; g.fillText(label, 70, 92);
        g.fillStyle = 'rgba(92,88,84,.8)'; g.font = 'italic 54px Georgia,"Times New Roman",serif'; g.textAlign = 'right';
        g.save(); g.translate(w - 70, h - 64); g.rotate(-.03); g.fillText(caption, 0, 0); g.restore();
        g.save(); g.translate(108, h - 92); g.rotate(-.12); g.strokeStyle = 'rgba(92,88,84,.75)'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(0, 12); g.bezierCurveTo(-24, -8, -6, -26, 0, -8); g.bezierCurveTo(6, -26, 24, -8, 0, 12); g.stroke(); g.restore();
      } else if (it.note){
        // 背面：上下兩條邊上用鉛筆寫，像在幻燈片框背面隨手寫的日期和一句話
        const lines = String(it.note).split('\n').filter(Boolean); g.fillStyle = 'rgba(88,80,92,.78)'; g.textAlign = 'center'; g.textBaseline = 'middle';
        let fs = 44; g.font = `${fs}px ${FONT_HAND}`; const fit = s => { g.font = `${s}px ${FONT_HAND}`; return lines.every(l => g.measureText(l).width < w - 150); }; while (fs > 22 && !fit(fs)) fs -= 2;
        const top = lines.slice(0, Math.ceil(lines.length/2)), bot = lines.slice(Math.ceil(lines.length/2));
        const put = (arr, cy) => arr.forEach((l, k) => { const yy = cy + (k - (arr.length - 1)/2)*fs*1.25; g.save(); g.translate(w/2, yy); g.rotate((r() - .5)*.03); g.fillText(l, 0, 0); g.restore(); });
        put(top, y0/2 + 6); put(bot, h - (h - y0 - wh)/2 - 4);
        if (it.sign !== false){ g.font = `40px ${FONT_LAT}`; g.textAlign = 'right'; g.fillText(it.sign || '— V', w - 60, h - 36); }
      }
      g.restore(); } });
  paper.wrapS = paper.wrapT = THREE.ClampToEdgeWrapping;
  const mount = new THREE.Mesh(mg, new THREE.MeshStandardMaterial({map:paper, roughness:.9, bumpMap:paper, bumpScale:.4})); mount.castShadow = mount.receiveShadow = true;
  // 片子：沒照片就用內建的小畫（snow/lake/stars）
  const pc = document.createElement('canvas'); pc.width = 768; pc.height = 512; const pg = pc.getContext('2d');
  const scene0 = FILM_SCENES[it.scene] || FILM_SCENES.snow; scene0(pg, pc.width, pc.height, rnd(12));
  const photo = new THREE.CanvasTexture(pc); photo.colorSpace = THREE.SRGBColorSpace;
  loadImg(it.photo, im => { coverDraw(pg, im, 0, 0, pc.width, pc.height); photo.needsUpdate = true; });
  // 雙面：翻過來看是反著的畫面（真的幻燈片就是這樣），不會變成一個空洞
  const filmM = new THREE.MeshStandardMaterial({map:photo, emissiveMap:photo, emissive:'#ffffff', emissiveIntensity:0, color:'#5a524c', roughness:.15, metalness:0, side:THREE.DoubleSide});
  const film = new THREE.Mesh(new THREE.PlaneGeometry(WW + .16, WH + .16), filmM); film.rotation.x = -Math.PI/2; film.position.y = DP*.5; film.userData.keep = true;
  const gloss = new THREE.Mesh(new THREE.PlaneGeometry(WW, WH), new THREE.MeshPhysicalMaterial({color:'#ffffff', transparent:true, opacity:.08, roughness:.05, clearcoat:1, depthWrite:false, side:THREE.DoubleSide}));
  gloss.rotation.x = -Math.PI/2; gloss.position.y = DP*.5 + .014; gloss.renderOrder = 3; gloss.userData.keep = true;
  const g = new THREE.Group(); g.add(mount, film, gloss);
  // 背後的暖光：拿起來的時候才亮
  const glowT = canvasTex(256, 256, (x, w, h) => { const gr = x.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,236,200,1)'); gr.addColorStop(.35, 'rgba(255,214,160,.55)'); gr.addColorStop(1, 'rgba(255,200,140,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({map:glowT, transparent:true, opacity:0, depthWrite:false, blending:THREE.AdditiveBlending})); glow.scale.set(5.2, 4.4, 1); glow.position.y = -.5; glow.renderOrder = -1; glow.visible = false; g.add(glow);
  // 不放真的燈：場景裡多一盞燈，整盒每一樣東西都要多算一次光，拿起放下還會讓所有材質重編譯（這就是卡的原因）。
  // 亮起來只靠片子自己發光＋背後一團暖光；暖光只在看正面時出現，隨角度慢慢淡，不會一跳一跳地閃（照她原稿：燈固定在片子後面）
  let lit = 0; const _n = new THREE.Vector3(), _p = new THREE.Vector3(), _q = new THREE.Quaternion();
  const hold = e => { lit = e; filmM.emissiveIntensity = e*1.05; filmM.color.setScalar(.35 + e*.25); if (e < .01){ glow.visible = false; glow.material.opacity = 0; } };
  g.userData.tick = () => { if (lit < .01) return; g.getWorldQuaternion(_q); g.getWorldPosition(_p); const f = _n.set(0, 1, 0).applyQuaternion(_q).dot(_p.sub(cam.position).negate().normalize());
    const k = Math.min(1, Math.max(0, (f - .05)/.35)), a = lit*.6*k*k*(3 - 2*k); glow.material.opacity = a; glow.visible = a > .003; };
  hold(it.lit ? 1 : 0); g.rotation.y = .12;
  return {obj:g, h:.4, back:'self', flat:true, hold:it.lit ? null : hold};
};

// ---- 鐳射透卡：透明壓克力卡，印一條小膠卷（三格小畫或照片），銅扣；轉動時彩虹光滑過去 ----
// recipe: {type:'holo', frames:['earring','claw','dok'] 或照片網址, note:'…'}；內建小畫見 HOLO_ART
const HOLO_ART = (() => {
  const hog = (g, c) => { g.lineWidth = 5; g.strokeStyle = c.line;
    for (let i = 0; i <= 11; i++){ const a = (-200 + i*20)*Math.PI/180; g.save(); g.translate(-6 + Math.cos(a)*60, 4 + Math.sin(a)*54); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 26, 11, 0, 0, 7); g.fillStyle = c.spike; g.fill(); g.stroke(); g.restore(); }
    g.beginPath(); g.ellipse(0, 12, 64, 56, 0, 0, 7); g.fillStyle = c.fill; g.fill(); g.stroke(); g.beginPath(); g.ellipse(30, 22, 36, 32, 0, 0, 7); g.fillStyle = c.face; g.fill(); g.stroke();
    g.fillStyle = c.eye; g.beginPath(); g.arc(36, 10, 6, 0, 7); g.fill(); g.beginPath(); g.arc(64, 22, 6, 0, 7); g.fill();
    if (c.blush){ g.fillStyle = c.blush; g.beginPath(); g.ellipse(26, 36, 10, 6, 0, 0, 7); g.fill(); } g.beginPath(); g.arc(44, 30, 8, .2, 1.4); g.stroke();
    g.fillStyle = c.fill; for (const x of [-26, 14]){ g.beginPath(); g.ellipse(x, 66, 16, 9, 0, 0, 7); g.fill(); g.stroke(); } };
  const octo = (g, c) => { g.lineCap = 'round'; const legs = k => { const x = -50 + k*20, dir = x < 0 ? -1 : 1; g.beginPath(); g.moveTo(x*.7, 10); g.bezierCurveTo(x*1.2, 50, x*1.6 + dir*10, 70, x*1.7 + dir*24, 52); };
    for (let k = 0; k < 6; k++){ legs(k); g.strokeStyle = c.line; g.lineWidth = 24; g.stroke(); } for (let k = 0; k < 6; k++){ legs(k); g.strokeStyle = c.fill; g.lineWidth = 14; g.stroke(); }
    g.beginPath(); g.arc(0, -22, 56, 0, 7); g.fillStyle = c.fill; g.fill(); g.lineWidth = 5; g.strokeStyle = c.line; g.stroke();
    g.fillStyle = c.eye; g.beginPath(); g.arc(-19, -20, 6, 0, 7); g.fill(); g.beginPath(); g.arc(19, -20, 6, 0, 7); g.fill(); g.beginPath(); g.arc(0, -8, 10, .3, Math.PI - .3); g.strokeStyle = c.eye; g.lineWidth = 4; g.stroke();
    if (c.blush){ g.fillStyle = c.blush; for (const x of [-34, 34]){ g.beginPath(); g.ellipse(x, -4, 10, 6, 0, 0, 7); g.fill(); } }
    if (c.spot){ g.fillStyle = c.spot; for (const [x, y, r] of [[-28, -52, 10], [22, -60, 8], [40, -34, 7]]){ g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } } };
  const cat = (g, c) => { g.lineWidth = 5; g.strokeStyle = c.line; g.lineCap = 'round';
    g.beginPath(); g.moveTo(46, 66); g.bezierCurveTo(100, 60, 96, 10, 78, -6); g.lineWidth = 20; g.stroke(); g.strokeStyle = c.fill; g.lineWidth = 11; g.stroke(); g.lineWidth = 5; g.strokeStyle = c.line;
    g.beginPath(); g.ellipse(0, 36, 56, 46, 0, 0, 7); g.fillStyle = c.fill; g.fill(); g.stroke();
    for (const s of [-1, 1]){ g.beginPath(); g.moveTo(s*40, -46); g.lineTo(s*34, -88); g.lineTo(s*8, -66); g.closePath(); g.fillStyle = c.fill; g.fill(); g.stroke(); }
    g.beginPath(); g.arc(0, -28, 46, 0, 7); g.fillStyle = c.fill; g.fill(); g.stroke();
    g.strokeStyle = c.eye; g.lineWidth = 4; for (const x of [-17, 17]){ g.beginPath(); g.arc(x, -26, 8, Math.PI + .3, -.3); g.stroke(); }
    g.beginPath(); g.arc(-5, -12, 5, .2, Math.PI - .2); g.stroke(); g.beginPath(); g.arc(5, -12, 5, .2, Math.PI - .2); g.stroke();
    g.lineWidth = 2.5; for (const s of [-1, 1]) for (const d of [-4, 4]){ g.beginPath(); g.moveTo(s*26, -16 + d); g.lineTo(s*52, -18 + d*2.2); g.stroke(); }
    if (c.blush){ g.fillStyle = c.blush; for (const x of [-28, 28]){ g.beginPath(); g.ellipse(x, -10, 9, 5, 0, 0, 7); g.fill(); } } };
  const earring = (g, c) => { g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(-30, -86); g.bezierCurveTo(30, -100, 62, -48, 40, -4); g.bezierCurveTo(30, 18, 6, 22, 2, 40); g.bezierCurveTo(-2, 60, -34, 62, -40, 40); g.bezierCurveTo(-46, 18, -60, -10, -58, -40); g.bezierCurveTo(-56, -70, -46, -82, -30, -86); g.closePath();
    g.fillStyle = c.skin; g.fill(); g.lineWidth = 5; g.strokeStyle = c.line; g.stroke(); g.beginPath(); g.moveTo(-28, -60); g.bezierCurveTo(10, -70, 26, -38, 12, -16); g.lineWidth = 4; g.stroke();
    g.fillStyle = c.metal; g.beginPath(); g.arc(-20, 42, 6, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = c.metal; g.beginPath(); g.moveTo(-20, 46); g.lineTo(-20, 62); g.stroke();
    g.save(); g.translate(-20, 82); g.lineWidth = 3.5; g.strokeStyle = c.line;
    for (let i = 0; i <= 6; i++){ const a = (-170 + i*28)*Math.PI/180; g.save(); g.translate(-3 + Math.cos(a)*16, 2 + Math.sin(a)*14); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 9, 4.5, 0, 0, 7); g.fillStyle = c.spike; g.fill(); g.stroke(); g.restore(); }
    g.beginPath(); g.ellipse(0, 4, 19, 15, 0, 0, 7); g.fillStyle = c.fill; g.fill(); g.stroke(); g.fillStyle = c.eye; g.beginPath(); g.arc(9, 1, 2.6, 0, 7); g.fill(); g.beginPath(); g.arc(18, 5, 2.4, 0, 7); g.fill(); g.restore();
    g.strokeStyle = c.line; g.lineWidth = 3; for (const [x, y, r] of [[30, 70, 9], [52, 50, 6]]){ g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.moveTo(x, y - r); g.lineTo(x, y + r); g.stroke(); } };
  const claw = (g, c) => { const P = 12, px = (x, y, w = 1, h = 1) => g.fillRect(x*P, y*P, w*P, h*P); g.save(); g.translate(-5*P, -4*P);
    g.fillStyle = c.line; px(-.3, -.3, 10.6, 6.6); px(-2.3, 1.7, 2.6, 2.6); px(9.7, 1.7, 2.6, 2.6); for (const x of [.7, 2.7, 6.7, 8.7]) px(x, 6, 1.6, 2.3);
    g.fillStyle = c.fill; px(0, 0, 10, 6); px(-2, 2, 2, 2); px(10, 2, 2, 2); for (const x of [1, 3, 7, 9]) px(x, 6, 1, 2);
    g.fillStyle = c.eye; px(2.5, 1.5, 1, 2); px(6.5, 1.5, 1, 2); if (c.blush){ g.fillStyle = c.blush; px(1.3, 3.8, 1.4, .8); px(7.3, 3.8, 1.4, .8); } g.restore(); };
  const dok = (g, c) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = c.line;
    g.beginPath(); g.ellipse(0, 52, 46, 34, 0, 0, 7); g.fillStyle = c.white; g.fill(); g.stroke(); for (const x of [-20, 20]){ g.beginPath(); g.ellipse(x, 82, 13, 8, 0, 0, 7); g.fillStyle = c.white; g.fill(); g.stroke(); }
    for (const s of [-1, 1]){ g.beginPath(); g.moveTo(s*30, -54); g.quadraticCurveTo(s*68, -60, s*58, -14); g.quadraticCurveTo(s*44, -24, s*34, -30); g.closePath(); g.fillStyle = c.patch; g.fill(); g.stroke(); }
    g.beginPath(); g.ellipse(0, -18, 48, 42, 0, 0, 7); g.fillStyle = c.patch; g.fill();
    g.save(); g.clip(); g.fillStyle = c.white; g.beginPath(); g.moveTo(-8, -64); g.quadraticCurveTo(-4, -30, -26, 30); g.lineTo(26, 30); g.quadraticCurveTo(4, -30, 8, -64); g.closePath(); g.fill(); g.restore();
    g.beginPath(); g.ellipse(0, -18, 48, 42, 0, 0, 7); g.stroke(); g.fillStyle = c.eye; for (const s of [-1, 1]){ g.beginPath(); g.arc(s*20, -22, 5.5, 0, 7); g.fill(); }
    g.beginPath(); g.ellipse(0, -2, 8, 6, 0, 0, 7); g.fill(); g.strokeStyle = c.eye; g.lineWidth = 3.5; g.beginPath(); g.moveTo(0, 4); g.quadraticCurveTo(-6, 12, -12, 8); g.moveTo(0, 4); g.quadraticCurveTo(6, 12, 12, 8); g.stroke();
    if (c.blush){ g.fillStyle = c.blush; for (const x of [-30, 30]){ g.beginPath(); g.ellipse(x, -4, 8, 5, 0, 0, 7); g.fill(); } }
    g.fillStyle = c.heart; g.save(); g.translate(0, 48); g.scale(1.3, 1.3); g.beginPath(); g.moveTo(0, 8); g.bezierCurveTo(-14, -2, -8, -14, 0, -6); g.bezierCurveTo(8, -14, 14, -2, 0, 8); g.fill(); g.restore(); };
  const stack = (g, c) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = c.line;
    rrectP(g, -42, 34, 84, 46, 10); g.fillStyle = c.base; g.fill(); g.stroke(); g.beginPath(); g.moveTo(-14, 34); g.lineTo(-14, 24); g.lineTo(14, 24); g.lineTo(14, 34); g.stroke();
    rrectP(g, -58, -70, 116, 96, 20); g.fillStyle = c.fill; g.fill(); g.stroke(); rrectP(g, -46, -58, 92, 72, 12); g.fillStyle = c.screen; g.fill();
    g.fillStyle = c.eye; for (const s of [-1, 1]){ g.beginPath(); g.arc(s*20, -28, 8, 0, 7); g.fill(); } g.strokeStyle = c.eye; g.lineWidth = 4; g.beginPath(); g.moveTo(-10, -4); g.lineTo(10, -4); g.stroke();
    g.fillStyle = c.speck; for (const [x, y] of [[-30, 50], [-18, 62], [-4, 48], [10, 66], [24, 52], [34, 64], [-34, 68], [18, 42]]){ g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); } };
  return {
    hedgehog:[hog, {line:'#6b5a8c', spike:'#b9a2e0', fill:'#f6efe4', face:'#fbf6ee', eye:'#3b2e52', blush:'#f5b2bf'}],
    octopus:[octo, {line:'#4f6a9c', fill:'#a9c3ee', eye:'#24324f', blush:'#f5b2bf', spot:'#b48ad8'}],
    cat:[cat, {line:'#7a6a5c', fill:'#f3e6d6', eye:'#3a2e26', blush:'#f5b2bf'}],
    earring:[earring, {skin:'#fde8dc', line:'#7a62b0', metal:'#b9a6d8', fill:'#e9def7', spike:'#bba5e2', eye:'#3b2e52'}],
    claw:[claw, {fill:'#d97757', line:'#a9503a', eye:'#2b1610', blush:'#f2b39e'}],
    dok:[dok, {white:'#fbf7f0', patch:'#4a4552', line:'#6b6078', eye:'#2a2530', blush:'#f5b2bf', heart:'#e58aa0'}],
    stack:[stack, {fill:'#f6f3ee', line:'#7a7f8c', base:'#e4e0da', screen:'#2a2d36', eye:'#bfe6ff', speck:'#55585f'}] };
})();
THINGS.holo = (it) => {
  const CW = 1.32, CH = 2.5, CT = .05, HY = CH/2 - .17, frames = [].concat(it.frames || ['hedgehog', 'octopus', 'cat']).slice(0, 4), N = frames.length;
  const cs = new THREE.Shape(), r = .13; cs.moveTo(-CW/2 + r, -CH/2); cs.lineTo(CW/2 - r, -CH/2); cs.quadraticCurveTo(CW/2, -CH/2, CW/2, -CH/2 + r); cs.lineTo(CW/2, CH/2 - r); cs.quadraticCurveTo(CW/2, CH/2, CW/2 - r, CH/2); cs.lineTo(-CW/2 + r, CH/2); cs.quadraticCurveTo(-CW/2, CH/2, -CW/2, CH/2 - r); cs.lineTo(-CW/2, -CH/2 + r); cs.quadraticCurveTo(-CW/2, -CH/2, -CW/2 + r, -CH/2);
  const hole = new THREE.Path(); hole.absarc(0, HY, .07, 0, Math.PI*2, true); cs.holes.push(hole);
  const card = new THREE.Group();
  const slabG = new THREE.ExtrudeGeometry(cs, {depth:CT, bevelEnabled:true, bevelThickness:.012, bevelSize:.014, bevelSegments:3, curveSegments:16}); slabG.rotateX(-Math.PI/2);
  const slabFace = new THREE.MeshPhysicalMaterial({color:'#ffffff', transparent:true, opacity:.1, roughness:.05, clearcoat:.6, clearcoatRoughness:.05, iridescence:1, iridescenceIOR:1.6, iridescenceThicknessRange:[220, 700], envMapIntensity:1.1, depthWrite:false, side:THREE.DoubleSide});
  // 壓克力的切邊比面亮一點、帶一點點綠，側面看得出是一整塊有厚度的板子
  const slab = new THREE.Mesh(slabG, [slabFace, new THREE.MeshPhysicalMaterial({color:'#e6f2ec', transparent:true, opacity:.42, roughness:.12, clearcoat:.4, depthWrite:false, side:THREE.DoubleSide})]);
  slab.renderOrder = 3; slab.userData.keep = true; card.add(slab);
  // 印刷層：深灰片框＋鏤空齒孔＋每格一張小畫或照片
  const PW = CW - .14, PH = CH - .42, ph = Math.round(512*PH/PW), imgs = [];
  const print = canvasTex(512, ph, () => {}), pc = print.image, g = pc.getContext('2d');
  const paint = () => { const w = pc.width, h = pc.height; g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(38,36,44,.9)'; g.fillRect(0, 0, 58, h); g.fillRect(w - 58, 0, 58, h);
    const fh = (h - 32 - 12*(N - 1))/N; g.fillRect(58, 0, w - 116, 16); g.fillRect(58, h - 16, w - 116, 16);
    for (let k = 0; k < N - 1; k++) g.fillRect(58, 16 + fh*(k + 1) + 12*k, w - 116, 12);
    g.globalCompositeOperation = 'destination-out'; for (let y = 18; y < h - 30; y += 58) for (const x of [16, w - 42]){ rrectP(g, x, y, 26, 34, 5); g.fill(); } g.globalCompositeOperation = 'source-over';
    frames.forEach((f, k) => { const y0 = 16 + k*(fh + 12); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(58, y0, w - 116, fh);
      const art = HOLO_ART[f]; if (art){ g.save(); g.translate(w/2, y0 + fh/2 + 6); g.scale(fh/220, fh/220); art[0](g, art[1]); g.restore(); }
      else if (imgs[k]) coverDraw(g, imgs[k], 64, y0 + 6, w - 128, fh - 12);
      else if (FILM_SCENES[f]){ const fc = document.createElement('canvas'); fc.width = w - 128; fc.height = Math.round(fh - 12); FILM_SCENES[f](fc.getContext('2d'), fc.width, fc.height, rnd(60 + k)); g.drawImage(fc, 64, y0 + 6); }
      g.fillStyle = 'rgba(255,255,255,.85)'; g.font = 'bold 18px monospace'; g.textAlign = 'center'; g.fillText('0' + (k + 1), w - 29, y0 + 12); });
    print.needsUpdate = true; };
  frames.forEach((f, k) => { if (!HOLO_ART[f] && !FILM_SCENES[f]) loadImg(f, im => { imgs[k] = im; paint(); }); }); paint();
  print.wrapS = print.wrapT = THREE.ClampToEdgeWrapping;
  // 雙面印刷：翻過來看到的是透過壓克力的反面（真的透卡就是這樣），不會整張空掉；有影子，不會像飄著
  const prM = new THREE.MeshStandardMaterial({map:print, transparent:true, roughness:.5, depthWrite:false, side:THREE.DoubleSide, alphaTest:.02});
  const pr = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), prM); pr.rotation.x = -Math.PI/2; pr.position.set(0, CT*.5, -((CH/2 - .32) + (-CH/2 + .1))/2); pr.renderOrder = 2; pr.userData.keep = true;
  pr.castShadow = true; pr.customDepthMaterial = new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking, map:print, alphaTest:.5}); card.add(pr);
  // 鐳射彩虹：一大片柔光譜，跟著真實的觀看角度滑過去（在盒子裡、拿在手上都一樣）
  const holo = canvasTex(512, 512, (x, w, h) => { x.clearRect(0, 0, w, h); x.filter = 'blur(28px)'; const gr = x.createLinearGradient(0, 0, w, 0);
    [['rgba(255,140,190,0)', 0], ['rgba(255,140,190,.55)', .22], ['rgba(255,214,120,.6)', .36], ['rgba(150,245,170,.55)', .5], ['rgba(110,215,255,.6)', .64], ['rgba(170,140,255,.55)', .78], ['rgba(170,140,255,0)', 1]].forEach(([c, t]) => gr.addColorStop(t, c));
    x.fillStyle = gr; x.fillRect(40, 0, w - 80, h); x.filter = 'none'; x.globalAlpha = .05; x.strokeStyle = '#fff'; x.lineWidth = 1; for (let X = 0; X < w; X += 3){ x.beginPath(); x.moveTo(X, 0); x.lineTo(X, h); x.stroke(); } x.globalAlpha = 1; });
  holo.repeat.set(1.3, 1); const capG = new THREE.ShapeGeometry(cs, 16); capG.rotateX(-Math.PI/2);
  { const p = capG.attributes.position, uv = capG.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + CW/2)/CW + (-p.getZ(i))*.35, (-p.getZ(i) + CH/2)/CH); }
  const holoM = new THREE.MeshBasicMaterial({map:holo, transparent:true, opacity:0, depthWrite:false, side:THREE.DoubleSide});
  const hl = new THREE.Mesh(capG, holoM); hl.position.y = CT + .014; hl.renderOrder = 4; hl.userData.keep = true; card.add(hl);
  const st = canvasTex(64, 64, (x, w, h) => { const gr = x.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = '#fff'; x.beginPath(); x.moveTo(32, 0); x.lineTo(35, 29); x.lineTo(64, 32); x.lineTo(35, 35); x.lineTo(32, 64); x.lineTo(29, 35); x.lineTo(0, 32); x.lineTo(29, 29); x.closePath(); x.fill(); });
  const sr = rnd(4501), glints = []; for (let i = 0; i < 3; i++){ const sp = new THREE.Sprite(new THREE.SpriteMaterial({map:st, color:['#ffd6f0', '#fff3c4', '#d4fff4'][i], transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false}));
    sp.position.set((sr() - .5)*CW*.9, CT + .03, (sr() - .5)*CH*.9); sp.userData.ph = sr()*6.3; sp.renderOrder = 5; sp.scale.set(.02, .02, 1); card.add(sp); glints.push(sp); }
  const brassM = new THREE.MeshStandardMaterial({color:'#caa24f', metalness:.9, roughness:.28});
  const eye = new THREE.Mesh(new THREE.TorusGeometry(.085, .03, 14, 36), brassM); eye.rotation.x = Math.PI/2; eye.position.set(0, CT + .02, -HY); eye.castShadow = true; card.add(eye);
  const eyeB = eye.clone(); eyeB.position.y = -.024; card.add(eyeB);
  // 扣眼是一整顆：一截銅管穿過壓克力把上下兩圈連起來，側面看不會像兩片
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, CT + .05, 28, 1, true), new THREE.MeshStandardMaterial({color:'#caa24f', metalness:.9, roughness:.32, side:THREE.DoubleSide})); tube.position.set(0, CT/2 - .002, -HY); card.add(tube);
  card.rotation.y = .12;
  // 角度：卡面法線和「看過去的方向」之間的夾角，決定彩虹滑到哪、閃光亮不亮
  const _n = new THREE.Vector3(), _v = new THREE.Vector3(), _x = new THREE.Vector3(), _z = new THREE.Vector3(), _p = new THREE.Vector3(), _q = new THREE.Quaternion();
  card.userData.tick = () => { card.getWorldQuaternion(_q); card.getWorldPosition(_p); _v.subVectors(cam.position, _p).normalize();
    _x.set(1, 0, 0).applyQuaternion(_q); _z.set(0, 0, 1).applyQuaternion(_q); _n.set(0, 1, 0).applyQuaternion(_q);
    const yaw = Math.atan2(_v.dot(_x), Math.abs(_v.dot(_n)) + .001), pitch = Math.atan2(_v.dot(_z), Math.abs(_v.dot(_n)) + .001);
    holo.offset.x = yaw*.9 + pitch*.6; const a = yaw*2.4 + pitch*2.3 + .8, k = Math.pow(Math.max(0, Math.sin(a)), 4); holoM.opacity = .05 + k*.38;
    for (const sp of glints){ const f = Math.pow(Math.max(0, Math.sin(yaw*3.2 + pitch*3 + sp.userData.ph)), 24), z = .02 + f*.16; sp.scale.set(z, z, 1); sp.material.opacity = f; } };
  return {obj:card, h:.3, back:'self', flat:true};
};
