// ===== 魚魚的火漆信（原稿 魚魚的原稿/letter.html），搬進盒子：拿起信封時在盒子上方打開自己的小舞台 =====
function makeLetterStage(LR, hooks){
const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(32, W()/H(), .1, 100);
// ---- 光：暖色主光從左上，冷一點的補光，天光 ----
scene.add(new THREE.HemisphereLight('#fff4e6', '#b49c84', .9));
const key = new THREE.DirectionalLight('#ffe3c2', 2.6); key.position.set(-5, 9, 6); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.bias = -.0004; key.shadow.normalBias = .02;
Object.assign(key.shadow.camera, {left:-5, right:5, top:5, bottom:-5, near:1, far:30}); scene.add(key);
const rim = new THREE.DirectionalLight('#cfe0ff', .7); rim.position.set(6, 4, -6); scene.add(rim);

// ---- 程序紋理 ----
function canvasTex(w, h, draw, rep){ const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; return t; }
function rnd(s){ return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function mesh(geo, mat, x = 0, y = 0, z = 0){ const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; }
// ---- 桌面 ----
const desk = new THREE.Mesh(new THREE.CircleGeometry(9, 48), new THREE.ShadowMaterial({opacity:.28})); desk.receiveShadow = true; // 只留影子，底下透出盒子
desk.rotation.x = -Math.PI/2; scene.add(desk);

// ---- 火漆印信封：點一下火漆裂開、信滑出來，再點一下信攤開 ----
const gift = new THREE.Group(); scene.add(gift);
const fill = new THREE.DirectionalLight('#f4f6ff', .7); fill.position.set(2, 6, 10); scene.add(fill);
{ const env = new THREE.Scene(), room = new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({color:'#8a7f74', side:THREE.BackSide})); env.add(room);
  const panel = (w, h, c, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color:c, side:THREE.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  panel(9, 6, new THREE.Color('#fff0dc').multiplyScalar(5), -6, 5, 5); panel(3, 8, new THREE.Color('#dfe8ff').multiplyScalar(2.2), 8, 2, -4); panel(14, 14, new THREE.Color('#e8dccb').multiplyScalar(1.1), 0, -5.9, 0);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, .03).texture; scene.environmentIntensity = .55; pm.dispose(); }

const EW = 4.4, EH = 3.0, BT = .06; // 信封寬、高、厚
// 牛皮紙
function kraftTex(seed, base, folds){ return canvasTex(1024, 700, (g, w, h) => { const r = rnd(seed);
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5000; i++){ g.fillStyle = r() < .5 ? 'rgba(90,55,25,.06)' : 'rgba(255,235,200,.08)'; g.fillRect(r()*w, r()*h, 1 + r()*2, 1 + r()*2); }
  g.lineWidth = 1; for (let i = 0; i < 260; i++){ const x = r()*w, y = r()*h, a = r()*6.3, l = 5 + r()*14; g.strokeStyle = 'rgba(110,70,35,.10)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a)*l, y + Math.sin(a)*l); g.stroke(); }
  if (folds){ g.lineWidth = 2.2;
    const line = (x1, y1, x2, y2) => { g.strokeStyle = 'rgba(110,70,35,.22)'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.strokeStyle = 'rgba(255,230,190,.25)'; g.beginPath(); g.moveTo(x1, y1 + 2); g.lineTo(x2, y2 + 2); g.stroke(); };
    line(6, h - 6, w*.43, h*.47); line(w - 6, h - 6, w*.57, h*.47); } }); }
const ENV = LR.envelope || '#c8945f'; // 信封顏色：letter.envelope
const bodyTex = kraftTex(41, ENV, true), flapTex = kraftTex(77, LR.envelope ? mixHex(ENV, '#ffffff', .04) : '#cc9963', false);
const bulge = (x, z) => { const fx = Math.max(0, 1 - Math.pow(Math.abs(2*x/EW), 3.2)), fz = Math.max(0, 1 - Math.pow(Math.abs(2*z/EH), 3.2));
  return .02 + .002*Math.sin(x*9 + z*4) + fx*fz*(.05 + .007*Math.sin(x*2.3 + 1)*Math.sin(z*3.1) + .004*Math.sin(x*6.1 - z*5.2)); };
const bg = new THREE.PlaneGeometry(EW, EH, 56, 40); bg.rotateX(-Math.PI/2);
{ const p = bg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, bulge(p.getX(i), p.getZ(i))); bg.computeVertexNormals(); }
const body = new THREE.Mesh(bg, new THREE.MeshStandardMaterial({map:bodyTex, roughness:.92, bumpMap:bodyTex, bumpScale:.25, side:THREE.DoubleSide}));
body.castShadow = body.receiveShadow = true; gift.add(body);

// 封口三角：繞著上緣翻開
const FL = 1.78;
const SZC = FL - .22; // 火漆騎在封口尖上，真的把信封住；拆開時整顆跟著封口翻起來
const flapCut = canvasTex(1024, 512, (g, w, h) => { g.drawImage(flapTex.image, 0, 0, w, h); g.globalCompositeOperation = 'destination-in'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w*.575, h*.9); g.quadraticCurveTo(w*.5, h*1.0, w*.425, h*.9); g.closePath(); g.fill(); });
flapCut.wrapS = flapCut.wrapT = THREE.ClampToEdgeWrapping;
const fg = new THREE.PlaneGeometry(EW, FL, 56, 28); fg.translate(0, -FL/2, 0); fg.rotateX(-Math.PI/2);
{ const p = fg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, bulge(p.getX(i), -EH/2 + p.getZ(i)) - .003); fg.computeVertexNormals(); }
const flapPivot = new THREE.Group(); flapPivot.position.set(0, .008, -EH/2); gift.add(flapPivot);
const flap = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({map:flapCut, alphaTest:.5, roughness:.9, bumpMap:flapCut, bumpScale:.25, side:THREE.DoubleSide}));
flap.customDepthMaterial = new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking, map:flapCut, alphaTest:.5});
flap.castShadow = flap.receiveShadow = true; flapPivot.add(flap);

// 火漆：不規則融化的圓，中間壓一個 V，裂成上下兩半
const SR = .56, SRB = .66;
const WAX = LR.wax || '#4b2a5c'; // 火漆顏色：letter.wax
const SEAL = String(LR.seal != null ? LR.seal : R.seal != null ? R.seal : (R.from || LR.signature || '♥')).trim().slice(0, 1) || '♥'; // 火漆上壓的字：letter.seal，沒寫就用寄件人第一個字
const sealTex = canvasTex(512, 512, (g, w, h) => { const c = w/2, k = w/2/SRB*SR;
  g.fillStyle = WAX; g.fillRect(0, 0, w, h); { const r = rnd(11); for (let i = 0; i < 900; i++){ g.fillStyle = r() < .5 ? (LR.wax ? 'rgba(0,0,0,.10)' : 'rgba(25,8,35,.10)') : (LR.wax ? 'rgba(255,255,255,.06)' : 'rgba(140,100,160,.06)'); g.beginPath(); g.arc(r()*w, r()*h, 2 + r()*7, 0, 7); g.fill(); } }
  const gr = g.createRadialGradient(c, c, k*.5, c, c, k); gr.addColorStop(0, 'rgba(60,30,75,.0)'); gr.addColorStop(1, 'rgba(150,110,170,.16)'); g.fillStyle = gr; g.beginPath(); g.arc(c, c, k, 0, 7); g.fill();
  g.fillStyle = 'rgba(30,12,42,.30)'; g.beginPath(); g.arc(c, c, k*.72, 0, 7); g.fill();
  g.fillStyle = LR.wax ? 'rgba(0,0,0,.28)' : 'rgba(120,85,140,.45)'; g.font = 'bold 230px Georgia,"Times New Roman",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(SEAL, c, c + 10); });
const sealBump = canvasTex(512, 512, (g, w, h) => { const c = w/2, k = w/2/SRB*SR;
  g.fillStyle = '#b4b4b4'; g.fillRect(0, 0, w, h);
  g.filter = 'blur(3px)'; g.fillStyle = '#7a7a7a'; g.beginPath(); g.arc(c, c, k*.74, 0, 7); g.fill();
  g.strokeStyle = '#a8a8a8'; g.lineWidth = 7; g.beginPath(); g.arc(c, c, k*.64, 0, 7); g.stroke();
  g.fillStyle = '#d0d0d0'; g.font = 'bold 230px Georgia,"Times New Roman",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(SEAL, c, c + 10); g.filter = 'none'; });
sealBump.colorSpace = THREE.NoColorSpace;
const waxM = new THREE.MeshPhysicalMaterial({map:sealTex, color:'#ffffff', roughness:.4, clearcoat:.85, clearcoatRoughness:.18, bumpMap:sealBump, bumpScale:3.4});
const sealRim = a => SR*(1 + .06*Math.sin(3*a + 1) + .045*Math.sin(7*a + 2) + .03*Math.sin(13*a + .5) + .02*Math.sin(19*a));
const sealCrack = x => .035*Math.sin(x*9) + .018*Math.sin(x*23 + 1);
function sealHalf(up){ const s = new THREE.Shape(), N = 60, off = up ? .007 : -.007;
  for (let i = 0; i <= N; i++){ const a = (up ? 0 : Math.PI) + i/N*Math.PI, rr = sealRim(a), x = Math.cos(a)*rr, y = Math.sin(a)*rr; i ? s.lineTo(x, y) : s.moveTo(x, y + off); }
  for (let i = 0; i <= 30; i++){ const x = up ? -sealRim(Math.PI) + i/30*(sealRim(Math.PI) + sealRim(0)) : sealRim(0) - i/30*(sealRim(0) + sealRim(Math.PI)); s.lineTo(x, sealCrack(x) + off); }
  const g = new THREE.ExtrudeGeometry(s, {depth:.05, bevelEnabled:true, bevelThickness:.035, bevelSize:.04, bevelSegments:4, curveSegments:8}); g.rotateX(-Math.PI/2);
  const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) if (p.getY(i) < .01) uv.setXY(i, .03, .03); else uv.setXY(i, (p.getX(i) + SRB)/(2*SRB), (-p.getZ(i) + SRB)/(2*SRB));
  g.computeVertexNormals(); const m = new THREE.Mesh(g, waxM); m.castShadow = m.receiveShadow = true; return m; }
function sealWhole(){ const s = new THREE.Shape(), N = 120;
  for (let i = 0; i <= N; i++){ const a = i/N*Math.PI*2, rr = sealRim(a), x = Math.cos(a)*rr, y = Math.sin(a)*rr; i ? s.lineTo(x, y) : s.moveTo(x, y); }
  const g = new THREE.ExtrudeGeometry(s, {depth:.045, bevelEnabled:true, bevelThickness:.045, bevelSize:.05, bevelSegments:6, curveSegments:8}); g.rotateX(-Math.PI/2);
  const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++){ uv.setXY(i, (p.getX(i) + SRB)/(2*SRB), (-p.getZ(i) + SRB)/(2*SRB)); const d = Math.hypot(p.getX(i), p.getZ(i))/SR; if (p.getY(i) > .04) p.setY(i, p.getY(i) + .025*Math.max(0, 1 - d*d)); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, waxM); m.castShadow = m.receiveShadow = true; return m; }
const sealY = bulge(0, -EH/2 + SZC) + .045 + .012; // 底面整個浮在紙面上，紙有起伏也不會從背面透出來
const seal = sealWhole(); seal.position.set(0, sealY, SZC); flap.add(seal);


// 信：巴川紙那種薄薄的奶油色紙，有纖維、有一點皺，太長就分頁，點一下翻到下一張
const LW = 3.4, LH = 4.81; // B5 比例
const paras = [LR.greeting].concat((Array.isArray(LR.body) ? LR.body.join('\n\n') : String(LR.body || '')).split(/\n\s*\n/)).concat([LR.signoff]).filter(p => p && String(p).trim()).map(p => String(p).replace(/\s*\n\s*/g, ''));
const LETTER = paras.join('\n'), SIGN = LR.signature || '', DATE = LR.date || '';
const PW = 1448, PH = 2048, FONT = '"Songti TC","Noto Serif TC","Noto Serif CJK TC","PMingLiU",serif', FS = 54, LHgt = 92, MX = 170, TOP = 270, BOT = 210;
const pages = (() => { const g = document.createElement('canvas').getContext('2d'); g.font = FS + 'px ' + FONT;
  const out = [], maxW = PW - MX*2, perPage = Math.floor((PH - TOP - BOT)/LHgt) + 1;
  const NOHEAD = '，。、；：？！」』）》〉,.;:?!)…—～';
  LETTER.split('\n').forEach((para, pi) => { const ind = pi ? '　　' : ''; let cur = ind;
    for (const ch of para){ if (g.measureText(cur + ch).width > maxW && !NOHEAD.includes(ch)){ out.push(cur); cur = ch; } else cur += ch; } // 標點不放行首，掛在上一行尾
    out.push(cur); });
  out.push('@SIGN'); if (DATE) out.push('@DATE'); const pg = []; for (let i = 0; i < out.length; i += perPage) pg.push(out.slice(i, i + perPage)); const nb = +(LR.blank || 0); for (let i = 0; i < nb; i++) pg.push([]); return pg; })();
const paperBase = document.createElement('canvas'); paperBase.width = PW; paperBase.height = PH;
{ const g = paperBase.getContext('2d'), r = rnd(5);
  g.fillStyle = LR.paper && LR.paper[0] === '#' ? LR.paper : '#f8f3e6'; g.fillRect(0, 0, PW, PH); // 信紙顏色：letter.paper
  for (let i = 0; i < 32000; i++){ const v = r(); g.fillStyle = v < .5 ? `rgba(170,150,110,${.03 + r()*.04})` : `rgba(255,255,250,${.15 + r()*.2})`; g.fillRect(r()*PW, r()*PH, 1 + r()*2.5, 1); }
  g.lineWidth = .8; for (let i = 0; i < 1500; i++){ const x = r()*PW, y = r()*PH, a = r()*6.3, l = 4 + r()*12; g.strokeStyle = `rgba(160,140,100,${.06 + r()*.06})`; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a)*l*.5 + 2, y + Math.sin(a)*l*.5, x + Math.cos(a)*l, y + Math.sin(a)*l); g.stroke(); }
  for (const fy of [PH/3, PH*2/3]){ const gr = g.createLinearGradient(0, fy - 10, 0, fy + 10); gr.addColorStop(0, 'rgba(150,130,100,0)'); gr.addColorStop(.5, 'rgba(150,130,100,.10)'); gr.addColorStop(.52, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, fy - 10, PW, 20); }
  const vg = g.createRadialGradient(PW/2, PH/2, PH*.4, PW/2, PH/2, PW*.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(170,140,90,.10)'); g.fillStyle = vg; g.fillRect(0, 0, PW, PH); }
{ const g = paperBase.getContext('2d'), r = rnd(77);
  for (let i = 0; i < 260; i++){ const x = r()*PW, y = r()*PH, rr = 30 + r()*120, gr = g.createRadialGradient(x, y, 0, x, y, rr), d = r() < .55;
    gr.addColorStop(0, d ? `rgba(200,180,140,${.02 + r()*.025})` : `rgba(255,253,245,${.08 + r()*.08})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr*2, rr*2); }
  g.lineCap = 'round'; for (let i = 0; i < 2600; i++){ const x = r()*PW, y = r()*PH, a = r()*6.3, l = 6 + r()*22, b = r() < .5;
    g.strokeStyle = b ? `rgba(165,140,100,${.05 + r()*.07})` : `rgba(255,255,255,${.25 + r()*.25})`; g.lineWidth = .6 + r()*.9; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + Math.cos(a + .6)*l*.3, y + Math.sin(a + .6)*l*.3, x + Math.cos(a - .5)*l*.7, y + Math.sin(a - .5)*l*.7, x + Math.cos(a)*l, y + Math.sin(a)*l); g.stroke(); }
  for (let i = 0; i < 40; i++){ g.fillStyle = `rgba(150,120,80,${.12 + r()*.12})`; g.beginPath(); g.arc(r()*PW, r()*PH, .8 + r()*1.4, 0, 7); g.fill(); }
  const eg = (x0, y0, x1, y1) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(190,165,120,.14)'); gr.addColorStop(1, 'rgba(190,165,120,0)'); return gr; };
  g.fillStyle = eg(0, 0, 40, 0); g.fillRect(0, 0, 40, PH); g.fillStyle = eg(PW, 0, PW - 40, 0); g.fillRect(PW - 40, 0, 40, PH); g.fillStyle = eg(0, 0, 0, 40); g.fillRect(0, 0, PW, 40); g.fillStyle = eg(0, PH, 0, PH - 40); g.fillRect(0, PH - 40, PW, 40); }
const pageCv = document.createElement('canvas'); pageCv.width = PW; pageCv.height = PH;
const letterTex = new THREE.CanvasTexture(pageCv); letterTex.colorSpace = THREE.SRGBColorSpace; letterTex.anisotropy = 8;
const inkCv = document.createElement('canvas'); inkCv.width = PW; inkCv.height = PH;
const backCv = document.createElement('canvas'); backCv.width = PW/2; backCv.height = PH/2; let backTex = null;
function drawPage(n){ const g = inkCv.getContext('2d'); g.clearRect(0, 0, PW, PH); const r = rnd(31 + n);
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  pages[n].forEach((ln, i) => { const y = TOP + i*LHgt;
    if (ln === '@DATE'){ g.fillStyle = 'rgba(90,70,100,.7)'; g.font = '40px Georgia,' + FONT; g.textAlign = 'right'; g.fillText(DATE, PW - MX, y - 10); g.textAlign = 'left'; return; }
    if (ln === '@SIGN'){ g.fillStyle = 'rgba(50,32,72,.9)'; g.font = 'italic 58px Georgia,' + FONT; g.textAlign = 'right'; g.fillText(SIGN, PW - MX, y + 10); g.textAlign = 'left'; return; }
    g.font = (n === 0 && i === 0 ? FS + 6 : FS) + 'px ' + FONT;
    let x = MX; for (const ch of ln){ const cr = 40 + r()*12, cg = 26 + r()*8, cb = 70 + r()*16, a = .95 + r()*.05, sh = .72 + r()*.18, yy = y + (r() - .5)*1.6;
      // 鋼筆墨水在巴川紙上會「濃淡」：筆畫收尾的地方墨積起來比較深
      const gr = g.createLinearGradient(x + (r() - .5)*FS*.4, yy - FS*.85, x + FS*.3, yy + FS*.1);
      gr.addColorStop(0, `rgba(${cr + 30},${cg + 22},${cb + 30},${a*sh})`); gr.addColorStop(.55, `rgba(${cr + 8},${cg + 6},${cb + 8},${a*.85})`); gr.addColorStop(1, `rgba(${cr - 28},${cg - 22},${cb - 22},${a})`);
      g.fillStyle = gr; g.fillText(ch, x, yy); g.strokeStyle = gr; g.lineWidth = 1.6; g.strokeText(ch, x, yy); x += g.measureText(ch).width; } });
  if (pages.length > 1){ g.fillStyle = 'rgba(120,105,90,.55)'; g.font = 'italic 36px Georgia,serif'; g.textAlign = 'right'; g.fillText((n + 1) + ' / ' + pages.length, PW - 90, PH - 80); }
  const pg = pageCv.getContext('2d'); pg.drawImage(paperBase, 0, 0); pg.drawImage(inkCv, 0, 0);
  // 紙很薄：背面看得到正面的字透過來（從背面看自然就是反的）
  const bg = backCv.getContext('2d'); bg.drawImage(paperBase, 0, 0, PW/2, PH/2); bg.globalAlpha = .05; bg.filter = 'blur(1.2px)'; bg.drawImage(inkCv, 0, 0, PW/2, PH/2); bg.globalAlpha = 1; bg.filter = 'none';
  letterTex.needsUpdate = true; if (backTex) backTex.needsUpdate = true; }
drawPage(0);
const paperBump = canvasTex(512, 724, (g, w, h) => { const r = rnd(8); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5000; i++){ const v = 110 + r()*40; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(r()*w, r()*h, 1 + r()*2, 1); }
  for (const fy of [h/3, h*2/3]){ g.fillStyle = 'rgba(60,60,60,.5)'; g.fillRect(0, fy - 1, w, 2); } });
{ const g = paperBump.image.getContext('2d'), w = paperBump.image.width, h = paperBump.image.height, r = rnd(19);
  for (let i = 0; i < 140; i++){ const x = r()*w, y = r()*h, rr = 15 + r()*60, gr = g.createRadialGradient(x, y, 0, x, y, rr), v = r() < .5 ? 100 : 160; gr.addColorStop(0, `rgba(${v},${v},${v},.12)`); gr.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr*2, rr*2); }
  g.lineCap = 'round'; for (let i = 0; i < 1600; i++){ const x = r()*w, y = r()*h, a = r()*6.3, l = 3 + r()*10, v = r() < .5 ? 90 : 170; g.strokeStyle = `rgba(${v},${v},${v},.45)`; g.lineWidth = .5 + r()*.6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + .7)*l*.5, y + Math.sin(a + .7)*l*.5, x + Math.cos(a)*l, y + Math.sin(a)*l); g.stroke(); } }
{ const g = paperBump.image.getContext('2d'), r = rnd(23); for (let i = 0; i < 26000; i++){ const v = r() < .5 ? 95 : 165; g.fillStyle = `rgba(${v},${v},${v},${.25 + r()*.3})`; g.beginPath(); g.arc(r()*512, r()*724, .5 + r()*1.3, 0, 7); g.fill(); } } // 棉漿紙的細顆粒
paperBump.colorSpace = THREE.NoColorSpace; paperBump.wrapS = paperBump.wrapT = THREE.ClampToEdgeWrapping; paperBump.repeat.set(1, 1);
const letterM = new THREE.MeshStandardMaterial({map:letterTex, color:'#ffffff', roughness:.85, bumpMap:paperBump, bumpScale:1.3, side:THREE.FrontSide});
const sheetTex = canvasTex(724, 1024, (g, w, h) => g.drawImage(paperBase, 0, 0, w, h)); sheetTex.wrapS = sheetTex.wrapT = THREE.ClampToEdgeWrapping;
backTex = new THREE.CanvasTexture(backCv); backTex.colorSpace = THREE.SRGBColorSpace; backTex.anisotropy = 8; drawPage(0);
const backM = new THREE.MeshStandardMaterial({map:backTex, roughness:.85, bumpMap:paperBump, bumpScale:1.3, side:THREE.BackSide});
const sheetM = new THREE.MeshStandardMaterial({map:sheetTex, roughness:.85, bumpMap:paperBump, bumpScale:1.3, side:THREE.DoubleSide});
const h3 = LH/3;
const crinkleGeos = []; let crinkleK = -1;
const cockle = (u, v) => { const tv = 1 - v, inText = Math.max(0, Math.min(1, (tv*PH - TOP + 80)/120))*Math.max(0, Math.min(1, ((PH - BOT) - tv*PH)/120));
  return .010*Math.sin(u*6.3 + v*2.1 + 1)*Math.sin(v*8.7 + u*1.3) + .005*Math.sin(u*15.1 - v*9.3 + 2) + .0035*Math.sin(u*31 + v*7)*Math.sin(v*23)
    + inText*.0*Math.sin(tv*PH/LHgt*Math.PI*2 + u*3); };
function setCrinkle(k){ if (Math.abs(k - crinkleK) < .01) return; crinkleK = k;
  for (const g of crinkleGeos){ const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) p.setZ(i, .7*k*cockle(uv.getX(i), uv.getY(i))); p.needsUpdate = true; g.computeVertexNormals(); } }
const PT = .007; // 紙的厚度：拿起來有份量的那種厚紙
const edgeM = new THREE.MeshStandardMaterial({color:LR.paper && LR.paper[0] === '#' ? mixHex(LR.paper, '#000000', .04) : '#efe5cf', roughness:.9}), hideM = new THREE.MeshBasicMaterial({visible:false});
const edgeMats = [edgeM, edgeM, edgeM, edgeM, hideM, hideM];
function panel(v0){ const g = new THREE.PlaneGeometry(LW, h3, 40, 14), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, v0 + uv.getY(i)/3); crinkleGeos.push(g);
  const grp = new THREE.Group(), f = new THREE.Mesh(g, letterM), b = new THREE.Mesh(g, backM); f.position.z = PT/2; b.position.z = -PT/2; f.castShadow = b.castShadow = true;
  const e = new THREE.Mesh(new THREE.BoxGeometry(LW, h3, PT*.98), edgeMats); e.castShadow = true; grp.add(f, b, e); return grp; }
const letterPivot = new THREE.Group(); gift.add(letterPivot);
const letter = new THREE.Group(); letter.rotation.x = -Math.PI/2; letterPivot.add(letter);
letter.add(panel(1/3));
const topPv = new THREE.Group(); topPv.position.set(0, h3/2, PT); letter.add(topPv); { const q = panel(2/3); q.position.set(0, h3/2, -PT); topPv.add(q); }
const botPv = new THREE.Group(); botPv.position.set(0, -h3/2, PT/2); letter.add(botPv); { const q = panel(0); q.position.set(0, -h3/2, -PT/2); botPv.add(q); }
const sheets = []; for (let i = 0; i < Math.min(3, pages.length - 1); i++){ const m = new THREE.Mesh(new THREE.BoxGeometry(LW, LH, PT), [edgeM, edgeM, edgeM, edgeM, sheetM, sheetM]); m.rotation.x = -Math.PI/2; m.rotation.z = (i%2 ? -1 : 1)*.02*(i + 1); m.position.set(.04*(i + 1), -(PT + .006)*(i + 1), .03*(i + 1)); m.castShadow = true; letterPivot.add(m); sheets.push(m); }
let page = 0, turn = -1;

const HINTS = ['點一下 · 拆開火漆', '再點一下 · 攤開信', '點一下 · 下一張', '點一下 · 收回信封']; const say = t => hooks && hooks.say && hooks.say(t);

let camR = 9.5, camR2 = 9.5, camEl = 1.0; const TY = .1, Y2 = 2.45;
function placeCam(p){ const e = s2*s2*(3 - 2*s2), R = camR + (camR2 - camR)*e, el = Math.max(.3, Math.min(1.45, camEl + p - e*.35)), ty = TY + e*(Y2 - TY); cam.position.set(0, ty + R*Math.sin(el), R*Math.cos(el)); cam.lookAt(0, ty, 0); }
function frame2(){ const a = W()/H(); cam.aspect = a; const t = Math.tan(cam.fov*Math.PI/360); camR = Math.max(3.0/t, 3.0/(t*a)); camR2 = Math.max(3.0/t, 2.0/(t*a)); placeCam(0); cam.updateProjectionMatrix(); }
let st = 0, s1 = 0, s2 = 0;
frame2();
let yaw = -.1, pitch = 0, vy = 0, drag = null;
key.shadow.mapSize.set(1024, 1024);
let homing = false, inK = 0, inT = 0, onExit = null, readDone = false;
const hintNow = () => st == 2 ? (page + 1 < pages.length ? HINTS[2] : HINTS[3]) : HINTS[st];
function click(){ if (inT < 1 || turn >= 0) return;
  if (st == 2 && page < pages.length - 1){ turn = 0; say(page + 2 < pages.length ? HINTS[2] : HINTS[3]); return; }
  st = (st + 1) % 3; homing = st != 1; if (st == 0){ readDone = true; } say(st == 0 ? '' : hintNow()); }
const ease3 = x => { x = Math.max(0, Math.min(1, x)); return x*x*(3 - 2*x); };
const root = new THREE.Group(); scene.remove(gift); root.add(gift); scene.add(root); letterPivot.name = 'lp';
let lastT = 0;
function tick(now){ const f = Math.min(6, lastT ? (now - lastT)/16.7 : 1); lastT = now; const k = a => 1 - Math.pow(1 - a, f); // 照時間走，慢的手機也一樣快
  inK += (inT - inK)*k(.12); const ek = ease3(inK); root.scale.setScalar(.45 + .55*ek); root.position.set(0, -1.6*(1 - ek), 1.2*(1 - ek));
  if (readDone && st == 0 && s1 < .01 && s2 < .01 && inT == 1){ readDone = false; if (hooks && hooks.close) hooks.close(); else exit(); }
  if (inT == 0 && inK < .02 && onExit){ const f = onExit; onExit = null; f(); }
  if (!drag){ vy *= Math.pow(.94, f); yaw += vy*f; }
  const t1 = st >= 1 ? 1 : 0, t2 = st == 2 ? 1 : 0;
  s2 += (t2 - s2)*k(.06); if (s2 < .015 || t1) s1 += (t1 - s1)*k(.05);
  const flapE = ease3(s1/.5), slideE = ease3((s1 - .42)/.58), e2 = ease3(s2);
  flapPivot.rotation.x = -2.05*flapE; // 封口掀開後斜斜往後靠著（約 117°），火漆朝後、懸在空中，不碰桌面也不碰信
  const ta = 1.31*ease3(slideE/.05), // 信從信封口往上抽出來，站得比封口直（75° 對 63°），所以在封口前面、看得到
    nz = (.05 + h3/2) - slideE*(h3/2 + .05 + EH/2 - .22), dM = nz - h3/2 + EH/2;
  const z1 = -EH/2 + dM*Math.cos(ta), y1 = .004 - dM*Math.sin(ta), lf = ease3(s2/.6), u = ease3((s2 - .4)/.6);
  const yA = ease3(lf/.22), zE = ease3((lf - .12)/.5), yE = ease3((lf - .4)/.6), rE = ease3((lf - .25)/.75), yLow = y1 + .45;
  // 先輕輕抬起、往前離開立著的封口，再升起來攤開，不會撞上後面的封口和火漆
  letterPivot.position.set(0, y1 + (yLow - y1)*yA + (Y2 - yLow)*yE, z1*(1 - zE));
  letterPivot.rotation.x = ta + (.92 - ta)*rE;
  const ut = ease3(u*2), ub = ease3(u*2 - 1); setCrinkle(ease3((u - .6)/.4));
  topPv.rotation.x = .08 + (Math.PI - .001 - .08)*(1 - ut); botPv.rotation.x = -(.08 + (Math.PI - .001 - .08)*(1 - ub));
  letterPivot.visible = s1 > .4 || s2 > .01;
  sheets.forEach((m, i) => { m.visible = u > .02 && i < pages.length - 1 - page; m.scale.y = 1/3 + 2/3*u; });
  if (turn >= 0){ const tp = turn; turn += .045*f; if (turn >= .5 && page < pages.length - 1 && tp < .5){ page++; drawPage(page); sheets.forEach((m, i) => m.visible = i < pages.length - 1 - page); }
    const k = Math.sin(Math.min(1, turn)*Math.PI); letter.position.set(-k*.5, k*.25, -k*.15); letter.rotation.z = k*.12; if (turn >= 1){ turn = -1; letter.position.set(0, 0, 0); letter.rotation.z = 0; } }
  if (homing && !drag){ const w0 = Math.atan2(Math.sin(yaw), Math.cos(yaw)); yaw = w0*Math.pow(.9, f); vy = 0; if (Math.abs(yaw) < .003) homing = false; }
  gift.rotation.y = Math.atan2(Math.sin(yaw), Math.cos(yaw)); placeCam(pitch*.9);
  return !!(drag || Math.abs(vy) > .0005 || homing || Math.abs(t1 - s1) > .002 || Math.abs(t2 - s2) > .002 || turn >= 0 || Math.abs(inT - inK) > .002); }
function reset(){ st = 0; s1 = s2 = 0; page = 0; turn = -1; drawPage(0); yaw = -.1; pitch = 0; vy = 0; homing = false; readDone = false; letter.position.set(0, 0, 0); letter.rotation.z = 0; }
function enter(){ reset(); inK = .55; inT = 1; lastT = 0; tick(performance.now()); say(HINTS[0]); }
function hide(){ inT = 0; inK = 0; onExit = null; readDone = false; say(''); }
function exit(){ return new Promise(res => { inT = 0; onExit = res; say(''); }); }
// 盒子裡躺著的那個信封：封好的樣子（不帶信紙）
function boxCopy(){ flapPivot.rotation.x = 0; const c = gift.clone(true); c.rotation.set(0, 0, 0); const lp = c.getObjectByName('lp'); if (lp) lp.parent.remove(lp); c.traverse(o => { if (o.isMesh){ o.castShadow = true; o.receiveShadow = true; } }); return c; }
return {scene, cam, frame:frame2, tick, click, enter, exit, hide, boxCopy, get on(){ return inT > 0 || inK > .02; }, get open(){ return inT == 1; },
  down(){ homing = false; yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw)); drag = true; vy = 0; },
  move(dx, dy){ yaw += dx*.008; pitch = Math.max(-.5, Math.min(.5, pitch + dy*.005)); vy = dx*.008; }, up(){ drag = null; } };
}

