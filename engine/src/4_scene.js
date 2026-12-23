// ================= 桌子、盒子、緞帶、薄紙 =================
const desk = mesh(new THREE.CircleGeometry(80, 64), new THREE.MeshStandardMaterial({map:canvasTex(512, 512, (g, w, h) => { const r = rnd(9); g.fillStyle = PAL.desk; g.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++){ g.fillStyle = `rgba(110,85,60,${r()*.05})`; g.fillRect(r()*w, r()*h, 1 + r()*7, 1); } }, [14, 14]), roughness:1}));
desk.rotation.x = -Math.PI/2; desk.castShadow = false; scene.add(desk);

const items = (R.items || []).slice(0, 12), hasLetter = !!(R.letter && (R.letter.body || R.letter.greeting));
const n = items.length + (hasLetter ? 1 : 0), cols = n <= 4 ? 2 : n <= 9 ? 3 : 4, rows = Math.ceil(n/cols);
const CELL = 2.3, FIT = (R.box && R.box.fit) || 1, BW = (cols*CELL + 1.0)*FIT, BD = (rows*CELL*.92 + 1.3)*FIT, BH = 2.4, WT = .09, LH = .9, GH = BH + LH, PW = BW + WT + .05, PD = BD + WT + .05;
// 外面整個包一層牛皮紙（像小樣那樣）：每一面自己的紙紋，兩頭摺邊、背面接縫；摺痕只做光影（法線，用世界尺寸平鋪）
// 外層包裝：recipe.wrap = {material:'kraft'|'crumpled'|'stamped'|'washi'|'card'|'linen'|'velvet', color, stamp:{shapes, ink, spacing, size}}
const WR = Object.assign({}, R.wrap || {}); if (!WR.color && PAL.wrap) WR.color = PAL.wrap; const WRAP = WR.color || WRAP_DEF[WR.material] || '#94775a';
const wrapM = (kind, w, h, seed) => wrapMaterial(WR.material || 'kraft', {kind, w, h, seed, color:WR.color, stamp:WR.stamp});
const wEnd = wrapM('end', PD, GH, 520), wSide = wrapM('side', PW, GH, 521), wSeam = wrapM('seam', PW, GH, 522), wTop = wrapM('side', PW, PD, 523);
const kraftIn = new THREE.MeshStandardMaterial({map:kraftTex(mixHex(PAL.box, '#f3e6d2', .12), 4), roughness:.95});
const PETAL = !!(R.box && R.box.open === 'petal');
// 沒有烘焙擺法時自動排成一窩（R.layout:false 退回舊的格子）。先放一個空陣列，後面量好每件東西的大小再填
const AUTO = !PETAL && !Array.isArray(R.layout) && R.layout !== false; if (AUTO) R.layout = [];
// 盒內襯紙：R.lining = {style: "kraft" 牛皮原色 | "plain" 純色 | "stars" 小星點 | "stamp" 印章, color, ink, shapes, spacing, size}
// 不寫 R.lining：有 colors.lining 就是小星點（舊寫法），都沒有就是牛皮原色
const LN = R.lining === false ? {style:'kraft'} : Object.assign({}, typeof R.lining === 'string' ? {style:R.lining} : (R.lining || {}));
if (!LN.style) LN.style = PAL.lining || LN.color ? 'stars' : 'kraft'; const LC = LN.color || PAL.lining || '#a996c9', LI = LN.ink || PAL.liningInk || 'rgba(255,250,240,.55)';
const liningM = LN.style === 'kraft' ? null : new THREE.MeshStandardMaterial({roughness:.92, map:canvasTex(512, 512, (g, w, h) => { const r = rnd(31); g.fillStyle = LC; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++){ g.fillStyle = `rgba(255,255,255,${r()*.05})`; g.fillRect(r()*w, r()*h, 1 + r()*3, 1); }
  g.fillStyle = LI; g.strokeStyle = LI;
  if (LN.style === 'stars') for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++){ const x = (i + (j % 2)*.5 + (r() - .5)*.25)*w/8, y = (j + .5 + (r() - .5)*.25)*h/8, s = 5 + r()*4;
    if ((i + j) % 3){ g.beginPath(); for (let k = 0; k < 8; k++){ const a = k*Math.PI/4, rr = k % 2 ? s*.32 : s; g.lineTo(x + Math.cos(a)*rr, y + Math.sin(a)*rr); } g.closePath(); g.fill(); }
    else { g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill(); } }
  if (LN.style === 'stamp') stampLayer(g, w, h, 512/2.2, {shapes:LN.shapes || (R.wrap && R.wrap.stamp && R.wrap.stamp.shapes) || ['star'], ink:LI, spacing:LN.spacing || .5, size:LN.size || .7}, 37); }, [2.2, 1.2])});
const boxG = new THREE.Group(); scene.add(boxG);
if (!PETAL){
boxG.add(mesh(wrappedPart(PW, BH, PD, 0, GH, {openTop:true}), [wEnd, wEnd, wTop, wTop, wSide, wSeam]));
boxG.add(mesh(softBox(BW, .06, BD, .02, {wob:.004}), Array.isArray(R.layout) ? new THREE.MeshStandardMaterial({color:'#2a2018', roughness:1}) : kraftIn, 0, .03, 0));
[[0, BD/2, BW, 0], [0, -BD/2, BW, 0], [BW/2, 0, BD, 1], [-BW/2, 0, BD, 1]].forEach((q, i) => { const wall = mesh(softBox(q[3] ? WT : q[2] + WT, BH, q[3] ? q[2] + WT : WT, .03, {seed:i + 1, wob:.003}), liningM || kraftIn); wall.position.set(q[0], BH/2, q[1]); boxG.add(wall); });
{ const y = BH + .005, c = [[-BW/2, -BD/2], [BW/2, -BD/2], [BW/2, BD/2], [-BW/2, BD/2]], pts = []; c.forEach((a, i) => { const b = c[(i + 1) % 4]; for (let k = 0; k < 24; k++) pts.push(new THREE.Vector3(a[0] + (b[0] - a[0])*k/24, y, a[1] + (b[1] - a[1])*k/24)); }); if (R.box && R.box.fibers) rimFibers(boxG, pts, mixHex(PAL.box, '#f3e6d2', .35), 700, 31); }
}
const slots = []; for (let i = 0; i < n; i++){ const c = i % cols, r = Math.floor(i/cols); slots.push([(c - (cols - 1)/2)*CELL, (r - (rows - 1)/2)*CELL*.92]); }
const jr = rnd(17), jit = slots.map(() => [(jr() - .5)*.35, (jr() - .5)*.25, (jr() - .5)*.6]);
let tissueMesh = null;
// 薄紙：皺皺地鋪在底，邊翻出盒口
if (!PETAL && !Array.isArray(R.layout)){ const TW = BW + .7, TD = BD + .7, g = new THREE.PlaneGeometry(TW, TD, 120, 90); g.rotateX(-Math.PI/2); const p = g.attributes.position, r = rnd(5);
  const bumps = Array.from({length:90}, () => [(r() - .5)*TW, (r() - .5)*TD, .12 + r()*.45, (r() - .3)*.32]);
  for (let i = 0; i < p.count; i++){ const x = p.getX(i), z = p.getZ(i); let y = .1;
    bumps.forEach(b => { const d = Math.hypot(x - b[0], z - b[1]); y += b[3]*Math.exp(-(d*d)/(b[2]*b[2])); });
    y = Math.max(y, .1); y += .03*Math.sin(x*9.1 + z*3.3) + .025*Math.sin(z*11.7 - x*5.1) + .02*Math.abs(Math.sin(x*4.3 - z*6.7));
    slots.forEach((sl, si) => { const d = Math.hypot(x - sl[0] - jit[si][0], (z - sl[1] - jit[si][1])*1.1); if (d < 1.2) y = Math.min(y, .09 + d*.02); else if (d < 1.5) y += .1*Math.sin((d - 1.2)/.3*Math.PI); });
    const s = Math.max(Math.abs(x)/(BW/2 - .05), Math.abs(z)/(BD/2 - .05));
    if (s > .965) y = Math.max(y, .1 + (BH - .12)*Math.min(1, (s - .965)/.035));
    let xx = x, zz = z;
    // 薄紙不翻出盒口（外面整個包著紙），貼著內壁收到口沿下面
    if (s > 1){ y = BH - .12; xx = Math.max(-(BW/2 - .05), Math.min(BW/2 - .05, x)); zz = Math.max(-(BD/2 - .05), Math.min(BD/2 - .05, z)); }
    p.setXYZ(i, xx, Math.max(y, .1), zz); }
  g.computeVertexNormals();
  const tm = new THREE.MeshStandardMaterial({color:PAL.tissue, roughness:1, side:THREE.DoubleSide, bumpMap:noiseTex(31, 4, [6, 6]), bumpScale:2, transparent:true, opacity:.96});
  const tissue = mesh(g, tm); tissue.castShadow = false; boxG.add(tissue); tissueMesh = tissue;
  // 撕掉超出太多的角，讓邊不整齊
  const alpha = canvasTex(256, 256, (x, w, h) => { const r2 = rnd(8); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#000'; for (let i = 0; i < 70; i++){ const e = r2()*4|0, t = r2(); const px = e < 2 ? t*w : (e == 2 ? 0 : w), py = e < 2 ? (e ? h : 0) : t*h; x.beginPath(); x.arc(px, py, 6 + r2()*16, 0, 7); x.fill(); } }, null, true);
  tm.transparent = false; tm.opacity = 1; }

// ---- 盒蓋 ----
const LW = PW, LD = PD;
const lid = new THREE.Group(); scene.add(lid);
// 盒蓋：跟盒身一樣寬、平平地坐在上面，只留一條細細的縫；包紙的摺邊圖案跟盒身接在一起
if (!PETAL) lid.add(mesh(wrappedPart(PW, LH, PD, BH, GH), [wEnd, wEnd, wTop, kraftIn, wSide, wSeam]));
lid.position.y = BH + .004;
// 蓋子上的卡片
const L = R.lid || {}; let lidCard = null;
if (R.lid !== false){ const cw = 1400, ch = 900, w = Math.min(LW*.5, 4.2)*(L.size || 1), h = w*ch/cw;
  // 卡片的字和顏色都能換：title / subtitle / date / color 紙色 / ink 主字色 / accent 框線和副標 / font "latin"|"hand" / border false 不要框 / size 卡片寬
  const LC = L.color || PAL.paper, LI = L.ink || PAL.ink, LA = L.accent || PAL.accent, LT = L.title ?? 'Merry Christmas', LF = L.font === 'hand' || (L.font !== 'latin' && /[^\x00-\x7f]/.test(LT)) ? FONT_HAND : FONT_LAT;
  const front = canvasTex(cw, ch, g => { paperFill(g, cw, ch, LC, 30);
    if (L.border !== false){ g.strokeStyle = LA; g.globalAlpha = .7; g.lineWidth = 4; g.strokeRect(40, 40, cw - 80, ch - 80); g.lineWidth = 2; g.strokeRect(54, 54, cw - 108, ch - 108); g.globalAlpha = 1; }
    g.fillStyle = LI; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = LF === FONT_HAND ? 210 : 190; g.font = `${fs}px ${LF}`; while (g.measureText(LT).width > cw*.82){ fs -= 8; g.font = `${fs}px ${LF}`; } g.fillText(LT, cw/2, ch*(L.subtitle ? .44 : .5));
    if (L.subtitle){ g.font = `64px ${FONT_HAND}`; g.fillStyle = LA; g.fillText(L.subtitle, cw/2, ch*.66); }
    if (L.date){ g.font = `46px ${FONT_LAT}`; g.fillStyle = mixHex(LI, LC, .4); g.textAlign = 'right'; g.fillText(L.date, cw - 90, ch - 100); } });
  const card = paperPiece(rectShape(w, h, .02), w, h, front, null, {thick:.025, bend:.03, wave:.02});
  card.rotation.x = -Math.PI/2; card.rotation.z = .04; card.position.set(-LW*.12, LH + .03, LD*.08); lid.add(card); lidCard = card; }
// 緞帶：細細薄薄的絲緞，繞整個盒子十字一圈（蓋子和盒身都繞到），蝴蝶結兩個空空的圈、一個小結、兩條往不同方向躺的燕尾
const ribbon = new THREE.Group(); lid.add(ribbon);
const ribM = new THREE.MeshPhysicalMaterial({color:PAL.ribbon, metalness:0, roughness:.42, map:satinTex, bumpMap:satinBump, bumpScale:.35, sheen:.7, sheenRoughness:.35, sheenColor:mixHex(PAL.ribbon, '#ffffff', .75), side:THREE.DoubleSide, transparent:true});
const fadeMs = [ribM];
const RX = LW*.3, RZ = -LD*.22, RS = Math.max(1.15, Math.min(1.7, LW/5.4)), RW = .2*RS, RT = .006, LY0 = BH + .004;
function band(axis, off){ const pts = [], hl = (axis === 'z' ? LD : LW)/2 + off, hb = hl, yT = LH + off, yb = -LY0 + .006, R2 = .05, st = 16;
  const add = (a, y) => pts.push(axis === 'z' ? new THREE.Vector3(RX, y, a) : new THREE.Vector3(a, y, RZ));
  add(hb - .3, yb - .01); add(hb - .05, yb); for (let i = 0; i <= st; i++) add(hb, yb + (-.025 - yb)*i/st); add(hl, .004);
  for (let i = 0; i <= 6; i++) add(hl, .06 + (yT - R2 - .06)*i/6);
  for (let i = 1; i < 6; i++){ const t = i/6*Math.PI/2; add(hl - R2 + Math.cos(t)*R2, yT - R2 + Math.sin(t)*R2); }
  for (let i = 0; i <= st*3; i++) add(hl - R2 - (2*hl - 2*R2)*i/(st*3), yT);
  for (let i = 1; i < 6; i++){ const t = Math.PI/2 + i/6*Math.PI/2; add(-hl + R2 + Math.cos(t)*R2, yT - R2 + Math.sin(t)*R2); }
  for (let i = 0; i <= 6; i++) add(-hl, yT - R2 - (yT - R2 - .06)*i/6); add(-hl, .004);
  for (let i = 0; i <= st; i++) add(-hb, -.025 + (yb + .025)*i/st); add(-hb + .05, yb); add(-hb + .3, yb - .01);
  const Wd = axis === 'z' ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
  return ribbonStrip(pts, RW, RT, () => Wd.clone(), ribM, {wrinkle:.003, N:260}); }
ribbon.add(band('z', .012)); ribbon.add(band('x', .026));
const bowY0 = LH + .04 + .036*RS + .012;
const bow = new THREE.Group(); bow.position.set(RX, bowY0, RZ); ribbon.add(bow);
const bowIn = new THREE.Group(); bowIn.scale.setScalar(RS); bowIn.rotation.y = .2; bow.add(bowIn);
for (const sx of [-1, 1]){ const P = [[0, .04, 0], [.14, .2, -.03], [.4, .55, -.07], [.82, .74, -.05], [1.16, .6, 0], [1.2, .3, .04], [.86, .1, .04], [.4, .04, .01], [.04, .05, 0]].map(([x, y, z]) => new THREE.Vector3(x*sx, y, z));
  bowIn.add(ribbonStrip(P, s => .26*(.45 + .55*Math.sin(Math.PI*s)**.55), .004, (Pp, T, s) => new THREE.Vector3(.18*sx*Math.sin(s*Math.PI*2), -.08, 1), ribM, {cup:.045})); }
{ const pts = []; for (let i = 0; i < 24; i++){ const a = i/24*Math.PI*2; pts.push(new THREE.Vector3(0, .07 + .07*Math.sin(a), .1*Math.cos(a))); }
  bowIn.add(ribbonStrip(pts, .17, .005, () => new THREE.Vector3(1, 0, 0), ribM, {closed:true, cup:-.02})); }
// 兩條尾巴：一條往右前、一條往左後，分開不交疊；只往上輕輕拱、不往下沉；長度自己量到盒邊為止
const tails = new THREE.Group(); tails.scale.setScalar(RS); bow.add(tails);
for (const [ang, want, sx] of [[.7, 1.3, 1], [3.75, 1.2, -1]]){ const d = new THREE.Vector3(Math.cos(ang), 0, Math.sin(ang)), sd = new THREE.Vector3(-d.z, 0, d.x), pts = [];
  const room = Math.min(Math.abs(d.x) > .01 ? ((d.x > 0 ? LW/2 - RX : LW/2 + RX) - .35)/Math.abs(d.x) : 99, Math.abs(d.z) > .01 ? ((d.z > 0 ? LD/2 - RZ : LD/2 + RZ) - .35)/Math.abs(d.z) : 99)/RS, ln = Math.max(.5, Math.min(want, room - .06));
  for (let i = 0; i <= 10; i++){ const f = i/10; pts.push(d.clone().multiplyScalar(.06 + f*ln).addScaledVector(sd, .09*Math.sin(f*Math.PI)*sx).setY(-.036 + .045*Math.sin(f*Math.PI*1.6)**2*(1 - f*.5))); }
  tails.add(ribbonStrip(pts, s => .22*(.72 + .28*Math.min(1, s*3)), .004, () => sd.clone(), ribM, {notch:.12})); }
// 小吊牌：奶油色紙卡，剪掉兩個角、打一個洞，用細繩繫在蝴蝶結上。字是手寫的「給誰／誰送的」
// 吊牌也能換：to / from 兩行字，color 紙色，ink 字色，accent 第二行顏色，heart false 不畫小愛心，doodle 換成別的小字或符號
const TG = R.tag || {};
if (R.tag !== false){ const tw = .62*RS, th = .87*RS, cw = 400, ch = 560, TC = TG.color || PAL.paper, TI = TG.ink || PAL.ink, TA = TG.accent || PAL.accent;
  const tagTex = canvasTex(cw, ch, (g, w, h) => { const r = rnd(701); g.clearRect(0, 0, w, h);
    g.beginPath(); g.moveTo(70, 0); g.lineTo(w - 70, 0); g.lineTo(w, 70); g.lineTo(w, h); g.lineTo(0, h); g.lineTo(0, 70); g.closePath(); g.save(); g.clip(); paperFill(g, w, h, TC, 61);
    for (let i = 0; i < 2000; i++){ g.strokeStyle = r() < .5 ? 'rgba(255,250,240,.35)' : 'rgba(170,140,100,.16)'; g.lineWidth = .7; const x = r()*w, y = r()*h, a = r()*7, l = 4 + r()*14; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a)*l, y + Math.sin(a)*l); g.stroke(); }
    g.restore(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(w/2, 62, 18, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(150,120,85,.6)'; g.lineWidth = 3; g.beginPath(); g.arc(w/2, 62, 21, 0, 7); g.stroke();
    const fit = (txt, font, max, size) => { let fs = size; g.font = `${fs}px ${font}`; while (g.measureText(txt).width > max && fs > 24){ fs -= 3; g.font = `${fs}px ${font}`; } };
    g.fillStyle = TI; g.textAlign = 'center'; g.textBaseline = 'middle';
    const L1 = R.tag?.to ?? (R.to ? '給 ' + R.to : 'Merry Christmas'), L2 = R.tag?.from ?? (R.from ? 'from ' + R.from : '');
    fit(L1, FONT_HAND, w*.8, 62); g.fillText(L1, w/2, 250);
    if (L2){ fit(L2, /[^\x00-\x7f]/.test(L2) ? FONT_HAND : FONT_LAT, w*.75, 64); g.fillStyle = TA; g.fillText(L2, w/2, 345); }
    // 一顆小小的手畫愛心
    if (TG.doodle){ g.globalAlpha = .8; fit(String(TG.doodle), FONT_HAND, w*.6, 60); g.fillStyle = TI; g.fillText(String(TG.doodle), w/2, 440); g.globalAlpha = 1; }
    else if (TG.heart !== false){ g.strokeStyle = TI; g.globalAlpha = .75; g.lineWidth = 3.5; g.lineCap = 'round'; const hx = w/2, hy = 440; g.beginPath(); g.moveTo(hx, hy + 26); g.bezierCurveTo(hx - 46, hy - 6, hx - 22, hy - 38, hx, hy - 12); g.bezierCurveTo(hx + 22, hy - 38, hx + 46, hy - 6, hx, hy + 26); g.stroke(); g.globalAlpha = 1; } });
  const tagM = new THREE.MeshStandardMaterial({map:tagTex, roughness:1, alphaTest:.5, side:THREE.DoubleSide, transparent:true}); fadeMs.push(tagM);
  // 吊牌平平躺在蓋子上（避開緞帶），繩子從蝴蝶結的結裡鑽出來，貼著紙面彎過去，跨過緞帶的地方跟著墊高，最後穿過吊牌的洞
  const tr = .5, ext = (tw*Math.abs(Math.cos(tr)) + th*Math.abs(Math.sin(tr)))/2, tx = Math.min(LW/2 - ext - .15, RX + RW/2 + .12 + ext), tz = Math.min(LD*.27, LD/2 - th*.7);
  const tag = mesh(new THREE.PlaneGeometry(tw, th), tagM); tag.position.set(tx, LH + .007, tz); tag.rotation.set(-Math.PI/2, 0, tr); tag.castShadow = true; ribbon.add(tag);
  const SR = .014, hole = new THREE.Vector3(0, th/2 - th*.11, 0).applyEuler(tag.rotation).add(tag.position), knot = new THREE.Vector3(RX, bowY0 + .03*RS, RZ);
  const onRib = (x, z) => Math.abs(x - RX) < RW/2 + .03 || Math.abs(z - RZ) < RW/2 + .03, floorY = (x, z) => LH + SR + .002 + (onRib(x, z) ? .03 : 0);
  const exit = knot.clone().lerp(hole, .1/hole.distanceTo(knot)*RS + .06), side = new THREE.Vector3(-(hole.z - exit.z), 0, hole.x - exit.x).normalize(), pts = [knot.clone(), new THREE.Vector3(exit.x, LH + .07, exit.z)];
  for (let i = 1; i <= 14; i++){ const f = i/14, P = exit.clone().lerp(hole, f).addScaledVector(side, .1*Math.sin(f*Math.PI)*(1 - f*.3)); P.y = floorY(P.x, P.z); pts.push(P); }
  // 穿過洞：往下鑽到吊牌底下，再從洞邊翻上來繞一個小圈
  const hd = new THREE.Vector3(0, 1, 0).applyEuler(tag.rotation).setY(0).normalize(); pts.pop();
  pts.push(hole.clone().addScaledVector(hd, -.07).setY(LH + SR + .012), hole.clone().setY(LH + .004), hole.clone().addScaledVector(hd, .05).setY(LH + .002), hole.clone().addScaledVector(hd, .07).addScaledVector(side, .05).setY(LH + SR + .01), hole.clone().addScaledVector(side, .07).setY(LH + SR + .012));
  const strM = new THREE.MeshStandardMaterial({color:TG.twine || PAL.twine || '#a98a62', roughness:1, transparent:true}); fadeMs.push(strM);
  const str = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 90, SR, 6), strM); str.castShadow = true; ribbon.add(str); }

// ---- 花瓣式包裝（R.box.open = 'petal'）：沒有盒蓋。一張牛皮紙把東西包成一份禮物；拆的時候四面紙往外倒、平平攤在桌上 ----
let petalG = null, setPetal = () => {};
if (PETAL){ const t = .02, IN = kraftIn; petalG = new THREE.Group(); scene.add(petalG);
  // 給 BoxGeometry 補 uv1（世界尺寸），摺痕法線才會跟大盒子一樣細
  const geo = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d), nm = g.attributes.normal, uv = g.attributes.uv, a = new Float32Array(uv.count*2);
    for (let i = 0; i < uv.count; i++){ const ax = Math.abs(nm.getX(i)), ay = Math.abs(nm.getY(i)), fw = ax > .5 ? d : w, fh = ay > .5 ? d : h; a[i*2] = uv.getX(i)*fw/3; a[i*2 + 1] = uv.getY(i)*fh/3; }
    g.setAttribute('uv1', new THREE.BufferAttribute(a, 2)); return g; };
  const half = k => { const m = wTop.clone(); m.map = wTop.map.clone(); m.map.repeat.set(1, .5); m.map.offset.set(0, k*.5); m.map.needsUpdate = true; return m; };
  const piv = (x, y, z, parent = petalG) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  petalG.add(mesh(geo(PW, t, PD), [IN, IN, IN, wTop, IN, IN], 0, t/2, 0));
  const pF = piv(0, 0, PD/2), pB = piv(0, 0, -PD/2), pR = piv(PW/2, 0, 0), pL = piv(-PW/2, 0, 0);
  pF.add(mesh(geo(PW, GH, t), [IN, IN, IN, IN, wSide, IN], 0, GH/2, -t/2));
  pB.add(mesh(geo(PW, GH, t), [IN, IN, IN, IN, IN, wSeam], 0, GH/2, t/2));
  pR.add(mesh(geo(t, GH, PD - 2*t), [wEnd, IN, IN, IN, IN, IN], -t/2, GH/2, 0));
  pL.add(mesh(geo(t, GH, PD - 2*t), [IN, wEnd, IN, IN, IN, IN], t/2, GH/2, 0));
  // 頂上兩片：前面一片、後面一片，在中間碰在一起（包禮物時紙在頂上交疊的那條線）
  const tF = piv(0, GH, 0, pF), tB = piv(0, GH, 0, pB);
  tF.add(mesh(geo(PW, t, PD/2), [IN, IN, half(0), IN, IN, IN], 0, -t/2, -PD/4));
  tB.add(mesh(geo(PW, t, PD/2 + .004), [IN, IN, half(1), IN, IN, IN], 0, -t/2 + .002, PD/4));
  const c01 = x => Math.max(0, Math.min(1, x)), sm = x => x*x*(3 - 2*x);
  setPetal = e => { const a = sm(c01(e*1.5)), b = sm(c01((e - .05)*1.4)), c = sm(c01((e - .35)/.65));
    pF.rotation.x = a*Math.PI/2; tF.rotation.x = b*Math.PI/2; pB.rotation.x = -a*Math.PI/2; tB.rotation.x = -b*Math.PI/2;
    pR.rotation.z = -c*Math.PI/2; pL.rotation.z = c*Math.PI/2; };
  setPetal(0); }

// ---- 放東西進去 ----
const picks = [];
function settle(obj, sx, sz, rot){ obj.rotation.y = rot; obj.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(obj); obj.position.y += (PETAL ? .2 : .14) - bb.min.y; obj.position.x = sx; obj.position.z = sz; }
// 先把蓋著的盒子畫出來給人看，裡面的東西再一件一件慢慢做（反正蓋著看不見），開頭不會白屏
{ const span = Math.max(BW, BD*1.2), a = W()/H(); cam.fov = a < 1 ? 40 : 30; cam.aspect = a; cam.updateProjectionMatrix(); renderer.setSize(W(), H());
  const hf = 2*Math.atan(Math.tan(cam.fov*Math.PI/360)*a), oP = new THREE.Vector3(0, span*1.32 + 3.2, span*.72 + 2.2), oL = new THREE.Vector3(0, .2, .3), k = Math.max(1, (BW*1.12/2)/Math.tan(hf/2)/oP.distanceTo(oL));
  const l = new THREE.Vector3(0, 1.1, 0); cam.position.set(0, span*.95 + 3, span*1.45 + 4).sub(l).multiplyScalar(k).add(l); cam.lookAt(l);
  try { renderer.render(scene, cam); } catch (e){}
  if (!window.__early){ window.__early = {tap:false}; const h = document.getElementById('hint'); h.textContent = (R.hints && R.hints.wait) || '稍等一下，正在把東西放進盒子'; h.classList.add('on'); addEventListener('pointerup', () => { window.__early.tap = true; }, {once:true}); } await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))); }
const _yield = () => new Promise(r => setTimeout(r, 0));
for (const [i, it] of items.entries()){
  const kind = THINGS[it.thing || it.type] ? (it.thing || it.type) : 'ticket', made = (() => { const _t = performance.now(), m = THINGS[kind](it); if (R.merge !== false) m.saved = mergeStatic(m.obj); (window.__tm = window.__tm || []).push([kind, Math.round(performance.now() - _t), m.saved]); return m; })();
  // face：轉幾度（繞直立的軸）。拿起來第一眼看到的是朝 +z 的那一面；側面才好看的東西（鯨魚、魚、車），轉 90 讓側面朝前
  let inner = made.obj; if (typeof it.face === 'number' && it.face){ const w = new THREE.Group(); w.add(inner); inner.rotation.y += it.face*Math.PI/180; inner = w; }
  const holder = new THREE.Group(); holder.add(inner);
  const bb = new THREE.Box3().setFromObject(inner), sz = bb.getSize(new THREE.Vector3());
  const k = Math.min(Math.min(2.15/sz.x, 1.9/sz.z), (BH - .45)/sz.y, 1); inner.scale.setScalar(k);
// 純享版又不給切換：吊牌永遠看不到，就不做了（以前每樣東西都揹著一張隱形吊牌）；拿起來時的大小照舊用東西本身量
  if (made.back === 'tag'){ inner.updateMatrixWorld(true); holder.userData.lbb = new THREE.Box3().setFromObject(inner); }
  if (made.back === 'tag' && (it.note || it.title) && !(R.tags === false && !R.tagToggle)){ const tag = hangTag(it.title || '', it.note || '', 60 + i); tag.scale.setScalar(.62); inner.updateMatrixWorld(true); const lb = new THREE.Box3().setFromObject(inner); holder.userData.lbb = lb; tag.rotation.set(-Math.PI/2, 0, .35); tag.position.set(Math.min(lb.max.x - .2, .5), .06 - lb.min.y, lb.max.z + .28); holder.add(tag); holder.userData.tag = tag; }
  const s = slots[i + (hasLetter ? 1 : 0)];
  boxG.add(holder); const jj = jit[i + (hasLetter ? 1 : 0)]; settle(holder, s[0] + jj[0], s[1] + jj[1], jj[2]);
  holder.userData = Object.assign(holder.userData, {it, made, home:{p:holder.position.clone(), q:holder.quaternion.clone(), s:1}, k});
  picks.push(holder); await _yield();
}
// 小卡平躺在薄紙上：先把卡底下那塊薄紙壓平，再把卡放到紙面上一點點
{ const pads = []; boxG.updateMatrixWorld(true);
  picks.forEach(h => { const tag = h.userData.tag; if (!tag) return; tag.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(tag); pads.push(b);
    const wp = new THREE.Vector3(); tag.getWorldPosition(wp); tag.position.y += .135 - b.min.y; });
  if (tissueMesh && pads.length){ const p = tissueMesh.geometry.attributes.position;
    for (let i = 0; i < p.count; i++){ const x = p.getX(i), z = p.getZ(i); let lim = 9;
      pads.forEach(b => { const dx = Math.max(b.min.x - x, 0, x - b.max.x), dz = Math.max(b.min.z - z, 0, z - b.max.z), d = Math.hypot(dx, dz); if (d < .35) lim = Math.min(lim, .1 + d*d*1.2); });
      if (lim < 9 && p.getY(i) > lim) p.setY(i, Math.max(.1, lim)); }
    p.needsUpdate = true; tissueMesh.geometry.computeVertexNormals(); } }
// ---- 紙絲：一窩一窩捲捲的細紙條（花瓣式包裝用），每樣東西陷在自己的小窩裡 ----
if (PETAL){ boxG.updateMatrixWorld(true);
  const foot = picks.map(h => { const b = new THREE.Box3().setFromObject(h.children[0]); return [b.min.x, b.max.x, b.min.z, b.max.z, b.min.y, b.max.y]; });
  const hx = PW/2 - .75, hz = PD/2 - .75, nr = rnd(77), bumps = Array.from({length:40}, () => [(nr() - .5)*PW, (nr() - .5)*PD, .5 + nr()*1.2, (nr() - .3)*.14]);
  const H = (x, z) => { let y = .2; bumps.forEach(b => { const d = Math.hypot(x - b[0], z - b[1]); y += b[3]*Math.exp(-d*d/(b[2]*b[2])); });
    foot.forEach(f => { const dx = Math.max(f[0] - x, 0, x - f[1]), dz = Math.max(f[2] - z, 0, z - f[3]), d = Math.hypot(dx, dz); if (d === 0) y = Math.min(y, .14); else if (d < .5){ const top = f[5] - f[4] < .5 ? Math.min(.36, f[4] + .06) : .46; y = Math.max(y, Math.min(top, .2 + .26*Math.sin(d/.5*Math.PI))); } });
    const e = Math.min(hx - Math.abs(x), hz - Math.abs(z)); if (e < .5) y *= Math.max(.15, e/.5); return y; };
  const tri = x => 2*Math.abs(2*(x - Math.floor(x + .5))) - 1;
  const shred = (seed) => { const r = rnd(seed), g = new THREE.PlaneGeometry(1, .075, 40, 1); g.rotateX(-Math.PI/2); const p = g.attributes.position, curl = (r() - .5)*.5, ph = r()*6, arc = .1 + r()*.25;
    for (let i = 0; i < p.count; i++){ const x = p.getX(i); p.setXYZ(i, x, p.getY(i) + .022*tri(x*13 + ph) + arc*x*x*.6, p.getZ(i) + curl*Math.sin(x*Math.PI*1.3 + ph)*.5); }
    g.computeVertexNormals(); return g; };
  const cols = [mixHex(WRAP, '#ffffff', .08), mixHex(WRAP, '#ffffff', .25), mixHex(WRAP, '#3a2a1a', .12), mixHex(PAL.ribbon, '#ffffff', .3), mixHex(PAL.ribbon, '#ffffff', .55), '#efe6d6'], wts = [.3, .24, .16, .14, .08, .08];
  const m = new THREE.MeshStandardMaterial({color:'#ffffff', roughness:.85, side:THREE.DoubleSide}), V = 4, per = Math.round(PW*PD*85/V), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), P = new THREE.Vector3(), C = new THREE.Color(), r = rnd(91);
  for (let v = 0; v < V; v++){ const im = new THREE.InstancedMesh(shred(300 + v), m, per); im.castShadow = false; im.receiveShadow = true;
    for (let i = 0; i < per; i++){ const x = (r()*2 - 1)*hx, z = (r()*2 - 1)*hz; P.set(x, H(x, z) - r()*r()*.16, z); for (const f of foot){ const dx = Math.max(f[0] - x, 0, x - f[1]), dz = Math.max(f[2] - z, 0, z - f[3]); const flat = f[5] - f[4] < .5, R2 = flat ? .9 : .5; if (dx < R2 && dz < R2){ if (flat) P.y = Math.min(P.y, f[4] - .13); else if (dx < .15 && dz < .15) P.y = Math.min(P.y, f[4] - .1); } } E.set((r() - .5)*.6, r()*Math.PI*2, (r() - .5)*.6); Q.setFromEuler(E); const L = .45 + r()*.6; S.set(L, 1, 1);
      M4.compose(P, Q, S); im.setMatrixAt(i, M4); let k = r(), ci = 0; while (k > wts[ci] && ci < wts.length - 1){ k -= wts[ci]; ci++; } C.set(cols[ci]).offsetHSL(0, 0, (r() - .5)*.06); im.setColorAt(i, C); }
    im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; boxG.add(im); } }
let envelope = null;
let LS = null;
if (hasLetter && R.letter.style !== 'sheet'){
  // 火漆信：盒子裡放一個封好的信封（牛皮紙信封 + 火漆），拿起來在盒子上方拆
  LS = makeLetterStage(R.letter, {say:t => window.__say && window.__say(t), close:() => window.__closeLetter && window.__closeLetter()});
  const holder = new THREE.Group(), env = LS.boxCopy(); env.scale.setScalar(R.letter.scale || .53); holder.add(env); // 跟舊信封一樣高（1.6），烘焙好的位置才放得下，角不會戳進盒壁
  boxG.add(holder); settle(holder, slots[0][0] + .1, slots[0][1], -.18); holder.position.y += .25; holder.rotation.x = .06;
  holder.userData = {letter:true, home:{p:holder.position.clone(), q:holder.quaternion.clone()}}; picks.push(holder); envelope = holder; }
else if (hasLetter){ const w = 2.6, h = 1.6, cw = 1300, ch = 800, EB = PAL.envelope || mixHex(PAL.paper, PAL.box, .1);
  // 軟軟的手抄紙信封：沒有硬邊線，摺進去的幾片用柔柔的陰影和一條亮邊表示，上蓋的尖角是圓的
  const front = canvasTex(cw, ch, g => { handmadeFill(g, cw, ch, EB, 40, {petals:.6}); const T = _toneOf(EB);
    const flap = (pts, k, sh) => { g.save(); g.beginPath(); pts.forEach((q, i) => i ? (q.length > 2 ? g.quadraticCurveTo(q[0], q[1], q[2], q[3]) : g.lineTo(q[0], q[1])) : g.moveTo(q[0], q[1])); g.closePath();
      g.shadowColor = `rgba(70,50,30,${sh})`; g.shadowBlur = 22; g.shadowOffsetY = 6; g.fillStyle = T(k, .55); g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 2.5; g.strokeStyle = T(.12, .7); g.stroke(); g.restore(); };
    flap([[-4, -4], [cw*.44, ch*.5], [-4, ch + 4]], -.02, .16); flap([[cw + 4, -4], [cw*.56, ch*.5], [cw + 4, ch + 4]], -.02, .16);
    flap([[-4, ch + 4], [cw*.46, ch*.47], [cw*.5, ch*.44, cw*.54, ch*.47], [cw + 4, ch + 4]], .03, .2);
    flap([[-4, -4], [cw*.45, ch*.56], [cw*.5, ch*.62, cw*.55, ch*.56], [cw + 4, -4]], .05, .3);
    if (R.to){ const r = rnd(41), txt = 'To ' + R.to; g.fillStyle = PAL.ink; g.textBaseline = 'middle'; let x = cw*.5, fs = 66; g.font = `${fs}px ${FONT_HAND}`; const W2 = g.measureText(txt).width; x = cw*.72 - W2/2;
      for (const c of txt){ const cwid = g.measureText(c).width; g.save(); g.translate(x + cwid/2, ch*.84 + (r() - .5)*6); g.rotate((r() - .5)*.12); g.globalAlpha = .78 + r()*.22; g.font = `${fs*(.92 + r()*.16)}px ${FONT_HAND}`; g.textAlign = 'center'; g.fillText(c, 0, 0); g.restore(); x += cwid*(.96 + r()*.1); } } });
  const env = paperPiece(rectShape(w, h, .09), w, h, front, null, {thick:.025, bend:.04, wave:.025, puff:.07, bumpScale:.8});
  env.rotation.x = -Math.PI/2; const holder = new THREE.Group(); holder.add(env);
  const seal = waxSeal(R.seal || (R.from || '♥').slice(0, 1), PAL.seal); seal.position.set(0, .03 + .06, h*.1 - .06); seal.rotation.y = .4; holder.add(seal);
  boxG.add(holder); settle(holder, slots[0][0] + .1, slots[0][1], -.18); holder.position.y += .25; holder.rotation.x = .06;
  holder.userData = {letter:true, home:{p:holder.position.clone(), q:holder.quaternion.clone()}}; picks.push(holder); envelope = holder; }

// 自動擺一窩：信靠在後牆，高的往後、矮的往前，互不壓到，離前牆留一段讓它看得見，整體往中間收
if (AUTO){ R.layout = autoNest(picks); window.__layoutInfo = R.layout.info; }
function autoNest(hs){
  const FL = BH*.15, IW = BW/2 - WT/2 - .12, ID = BD/2 - WT/2 - .12, FRONT = .55, GAP = .06, out = [], placed = [], r = rnd(29);
  const yawed = (h, yaw, tiltX = 0) => { h.rotation.set(tiltX, yaw, 0); h.position.set(0, 0, 0); h.updateMatrixWorld(true); return visBox(h); };
  // 只量看得見的東西（藏起來的吊牌、背面卡片不算）
  const fresh = new WeakSet(), visBox = (h) => { const B = new THREE.Box3(), t = new THREE.Box3(), skip = new Set(); if (h.userData.tag && R.tags === false) h.userData.tag.traverse(c => skip.add(c)); h.traverseVisible(m => { if (!m.isMesh || skip.has(m)) return; if (m.isInstancedMesh){ t.makeEmpty(); t.expandByObject(m); } else { if (!fresh.has(m.geometry)){ m.geometry.computeBoundingBox(); fresh.add(m.geometry); } t.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); } B.union(t); }); return B.isEmpty() ? new THREE.Box3().setFromObject(h) : B; };
  const pose = (h, x, z, bb) => { h.position.set(x, FL - bb.min.y, z); h.updateMatrixWorld(true); return {p:h.position.toArray().map(v => +v.toFixed(4)), q:h.quaternion.toArray().map(v => +v.toFixed(5))}; };
  const hit = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) + GAP) * Math.max(0, Math.min(a.z1, b.z1) - Math.max(a.z0, b.z0) + GAP);
  let back = -ID;
  // 信：躺著的信封往後掀 63°，下緣落在盒底，上緣靠著後牆
  const L = hs.find(h => h.userData.letter);
  if (L){ const bb = yawed(L, -.04, 1.1); const z = -ID - bb.min.z + .02, x = (r() - .5)*.4; out[hs.indexOf(L)] = pose(L, x, z, bb);
    placed.push({x0:x + bb.min.x, x1:x + bb.max.x, z0:-ID, z1:z + bb.max.z - .25}); }
  const items = hs.filter(h => !h.userData.letter).map(h => { const bb = yawed(h, 0); const s = bb.getSize(new THREE.Vector3()); return {h, s, a:s.x*s.z}; });
  const hMax = Math.max(...items.map(o => o.s.y), 1), hMin = Math.min(...items.map(o => o.s.y), 0);
  items.sort((a, b) => b.s.y*b.a - a.s.y*a.a);
  let crowded = 0;
  for (const o of items){ const hn = hMax > hMin ? (o.s.y - hMin)/(hMax - hMin) : .5, tz = (ID - FRONT)*(.75 - 1.5*hn);
    // 前牆會擋住矮的東西：越矮，離前牆要越遠（從上往下斜著看，牆影子的深度）
    const fr = Math.min(ID, Math.max(FRONT, (BH - FL - o.s.y)*.55));
    let best = null;
    for (const yaw of [0, .22, -.22, .45, -.45, Math.PI/2 - .2, -Math.PI/2 + .2]){ const bb = yawed(o.h, yaw);
      for (let x = -IW - bb.min.x; x <= IW - bb.max.x + 1e-6; x += .12) for (let z = -ID - bb.min.z; z <= ID - fr - bb.max.z + 1e-6; z += .12){
        const f = {x0:x + bb.min.x, x1:x + bb.max.x, z0:z + bb.min.z, z1:z + bb.max.z, h:o.s.y}; let ov = 0, occ = 0; for (const p of placed){ ov += hit(f, p);
          // 擋住後面比較矮的東西：在它前面、左右重疊、又比它高
          const xo = Math.max(0, Math.min(f.x1, p.x1) - Math.max(f.x0, p.x0)); if (xo > 0 && p.h != null){ if (p.z1 < f.z0 + .4) occ += (Math.max(0, f.h - p.h + .3))*xo; else if (f.z1 < p.z0 + .4) occ += Math.max(0, p.h - f.h)*xo*.3; } }
        let cx = 0, cz = 0; placed.forEach(p => { cx += (p.x0 + p.x1)/2; cz += (p.z0 + p.z1)/2; });
        const sc = ov*40 + occ*1.5 + Math.abs(z - tz)*.6 + Math.abs(x)*.25 + Math.abs(yaw)*.6 + (placed.length ? Math.hypot(x - cx/placed.length, z - cz/placed.length)*.15 : 0) + r()*.05;
        if (!best || sc < best.sc) best = {sc, x, z, yaw, f, ov}; } }
    if (!best){ crowded++; best = {x:0, z:0, yaw:0, f:{x0:0, x1:0, z0:0, z1:0}, ov:1}; }
    else if (best.ov > 1e-3) crowded++;
    const bb = yawed(o.h, best.yaw); out[hs.indexOf(o.h)] = pose(o.h, best.x, best.z, bb); placed.push(best.f); }
  hs.forEach((h, i) => { if (!out[i]) out[i] = pose(h, h.position.x, h.position.z, yawed(h, 0)); });
  if (crowded) console.warn(`[keepsake-box] 盒子太擠：有 ${crowded} 樣東西放不開，少放幾樣或把 box.fit 調大`);
  out.info = {crowded}; return out; }

// 烘焙好的擺法（R.layout：每件東西的位置和旋轉，物理沉降算出來的），有就直接套上
if (Array.isArray(R.layout)) picks.forEach((h, i) => { const L = R.layout[i]; if (!L) return; h.position.fromArray(L.p); h.quaternion.fromArray(L.q); h.userData.home = Object.assign(h.userData.home || {}, {p:h.position.clone(), q:h.quaternion.clone()}); });


// ---- 大張薄紙（有烘焙擺法時用）：兩張預先摺好的薄紙交叉鋪在盒底，大塊的摺面；東西壓著的地方被壓平，周圍鼓起來一圈托住它；靠牆的地方順著牆往上摺一點 ----
if (Array.isArray(R.layout) && !PETAL && R.bed === 'tissue'){ boxG.updateMatrixWorld(true); const FL = BH*.15, IW = BW/2 - WT/2 - .02, ID = BD/2 - WT/2 - .02;
  const foot = picks.map(h => { const b = new THREE.Box3().setFromObject(h.userData.letter ? h : h.children[0]); const thin = b.max.y - b.min.y < .7, f = thin ? 1.12 : .9; return {cx:(b.min.x + b.max.x)/2, cz:(b.min.z + b.max.z)/2, rx:(b.max.x - b.min.x)/2*f, rz:(b.max.z - b.min.z)/2*f, bot:b.min.y - (thin ? .02 : 0)}; });
  const sst = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a)/(b - a))); return t*t*(3 - 2*t); };
  const sheet = (col, w, d, rot, ox, oz, seed, lift) => { const g = new THREE.PlaneGeometry(w, d, Math.round(w*22), Math.round(d*22)); g.rotateX(-Math.PI/2); const p = g.attributes.position, r = rnd(seed);
    // 摺痕：幾條長長的直摺線（紙被摺過又攤開），帳篷形；再幾條大大的軟波浪
    const cr = Array.from({length:7}, () => { const a = r()*Math.PI; return [Math.cos(a), Math.sin(a), (r() - .5)*w*.8, .35 + r()*.5, (r() - .35)*.12]; });
    const wv = Array.from({length:3}, () => { const a = r()*Math.PI; return [Math.cos(a), Math.sin(a), 1.2 + r()*1.6, r()*6, .05 + r()*.06]; });
    const c = Math.cos(rot), sn = Math.sin(rot);
    for (let i = 0; i < p.count; i++){ const u = p.getX(i), v = p.getZ(i); let x = u*c - v*sn + ox, z = u*sn + v*c + oz, y = FL - .07;
      cr.forEach(([cx, cz, o, wd, h]) => { const dd = Math.abs(u*cx + v*cz - o); if (dd < wd) y += h*(1 - dd/wd); });
      wv.forEach(([cx, cz, L, ph, h]) => { y += h*Math.sin((u*cx + v*cz)/L*Math.PI*2 + ph); });
      // 東西底下壓平、旁邊鼓一圈托著
      foot.forEach(b => { const e = Math.hypot((x - b.cx)/b.rx, (z - b.cz)/b.rz), dd = (e - 1)*Math.min(b.rx, b.rz); if (dd > .6) return;
        const ring = b.bot - .02 + .17*Math.exp(-((dd - .12)*(dd - .12))/.03), w = 1 - sst(.25, .6, dd); y = y*(1 - w) + Math.max(Math.min(y, b.bot - .02), ring)*w; if (dd < 0) y = Math.min(y, b.bot - .02 + Math.max(0, dd + .12)*.8); });
      // 碰到盒壁：紙順著牆往上摺
      const ex = Math.abs(x) - IW, ez = Math.abs(z) - ID, over = Math.max(ex, ez);
      if (over > -.25){ const k = over + .25; y = Math.max(y, FL - .05 + k*1.1 + .04*Math.sin(x*4 + z*5)); x = Math.max(-IW, Math.min(IW, x)); z = Math.max(-ID, Math.min(ID, z)); y = Math.min(y, FL + .75); }
      p.setXYZ(i, x, Math.max(.07, y) + lift, z); }
    g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({color:col, roughness:.75, side:THREE.DoubleSide, transparent:true, opacity:.94, polygonOffset:true, polygonOffsetFactor:-lift*200, polygonOffsetUnits:-lift*200, bumpMap:noiseTex(seed, 6, [2, 2]), bumpScale:.18});
    const me = mesh(g, m); me.castShadow = false; boxG.add(me); return me; };
  sheet(PAL.tissue, BW*1.05, BD*.78, .22, -.15, .25, 41, 0);
  sheet(mixHex(PAL.ribbon, '#ffffff', .55), BW*.82, BD*1.02, -.3, .3, -.2, 43, .018); }

// ---- 亞麻軟墊（有烘焙擺法時的預設鋪底）：盒底一塊鼓鼓的亞麻布墊，邊緣圓圓地塞進四面牆；每件東西把墊子壓出軟凹窩 ----
// 不穿模：從每件東西正下方往上打一條線，量出它真正的底，墊子永遠比那裡再低一點
if (Array.isArray(R.layout) && !PETAL && R.bed !== 'tissue'){ boxG.updateMatrixWorld(true);
  const FL = BH*.15, T0 = FL + .11, IW = BW/2 - WT/2 + .07, ID = BD/2 - WT/2 + .07, RES = 26, nx = Math.round(IW*2*RES), nz = Math.round(ID*2*RES);
  // 1) 量底：粗網格（每單位 12 格），每格記下最低的東西底面高度
  const CR = 12, cx = Math.ceil(IW*2*CR) + 1, cz = Math.ceil(ID*2*CR) + 1, Bc = new Float32Array(cx*cz).fill(99), ray = new THREE.Raycaster(), up = new THREE.Vector3(0, 1, 0), o = new THREE.Vector3();
  // 用顯卡從盒底往上「拍一張深度照」：每個像素就是那一格上方最低的東西底面（以前是幾千條射線一條條打，開頭會頓一秒）
  { const L = 2, marked = []; picks.forEach(h => h.traverse(m => { if (m.isMesh && (!m.isInstancedMesh || m.userData.solid) && m.visible && !(h.userData.tag && (m === h.userData.tag || h.userData.tag.getObjectById(m.id)))){ m.layers.enable(L); marked.push(m); } }));
    const camY = -6, near = .01, far = 24, x0 = -IW - .5/CR, z0 = -ID - .5/CR, dc = new THREE.OrthographicCamera(x0, x0 + cx/CR, z0 + cz/CR, z0, near, far);
    dc.position.set(0, camY, 0); dc.rotation.set(Math.PI/2, 0, 0); dc.layers.set(L); boxG.add(dc); boxG.updateMatrixWorld(true);
    const rt = new THREE.WebGLRenderTarget(cx, cz, {depthBuffer:true}), buf = new Uint8Array(cx*cz*4);
    const dm = new THREE.ShaderMaterial({side:THREE.DoubleSide, vertexShader:'#include <common>\nvoid main(){\n#include <begin_vertex>\n#include <project_vertex>\n}',
      fragmentShader:'void main(){ float d = gl_FragCoord.z; vec3 e = fract(d*vec3(1.0, 255.0, 65025.0)); e -= e.yzz*vec3(1.0/255.0, 1.0/255.0, 0.0); gl_FragColor = vec4(e, 1.0); }'});
    const prevO = scene.overrideMaterial, prevC = renderer.getClearColor(new THREE.Color()), prevA = renderer.getClearAlpha(), prevAU = renderer.shadowMap.autoUpdate, prevTM = renderer.toneMapping, prevCS = renderer.outputColorSpace;
    const prevBG = scene.background; scene.background = null; scene.overrideMaterial = dm; renderer.shadowMap.autoUpdate = false; renderer.setClearColor(0x000000, 0); renderer.toneMapping = THREE.NoToneMapping;
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, dc); renderer.readRenderTargetPixels(rt, 0, 0, cx, cz, buf); renderer.setRenderTarget(null);
    scene.overrideMaterial = prevO; scene.background = prevBG; renderer.shadowMap.autoUpdate = prevAU; renderer.shadowMap.needsUpdate = true; renderer.setClearColor(prevC, prevA); renderer.toneMapping = prevTM;
    for (let j = 0; j < cz; j++) for (let i = 0; i < cx; i++){ const q = (j*cx + i)*4; if (buf[q + 3] < 128) continue; const d = buf[q]/255 + buf[q + 1]/65025 + buf[q + 2]/16581375; Bc[j*cx + i] = camY + near + d*(far - near); }
    marked.forEach(m => m.layers.disable(L)); boxG.remove(dc); rt.dispose(); dm.dispose(); }
  const botAt = (x, z) => { const fi = (x + IW)*CR, fj = (z + ID)*CR, i0 = Math.max(0, Math.floor(fi) - 1), j0 = Math.max(0, Math.floor(fj) - 1); let m = 99;
    for (let j = j0; j <= Math.min(cz - 1, j0 + 3); j++) for (let i = i0; i <= Math.min(cx - 1, i0 + 3); i++) m = Math.min(m, Bc[j*cx + i]); return m; };
  // 2) 墊子本來的形狀：中間微微鼓、四邊圓圓地收進牆角
  const g = new THREE.PlaneGeometry(IW*2, ID*2, nx, nz); g.rotateX(-Math.PI/2); const p = g.attributes.position, N = p.count, base = new Float32Array(N), press = new Float32Array(N), lim = new Float32Array(N);
  for (let k = 0; k < N; k++){ const x = p.getX(k), z = p.getZ(k), e = Math.min(IW - Math.abs(x), ID - Math.abs(z)), t = Math.min(1, Math.max(0, e)/.42), r2 = (x/IW)**2*.5 + (z/ID)**2*.5;
    base[k] = (T0 - .05) + .05*Math.sqrt(1 - (1 - t)**2) + .06*(1 - r2) + .01*Math.sin(x*3.1 + z*1.7); lim[k] = botAt(x, z) - .014; press[k] = Math.max(0, base[k] - lim[k]); }
  // 3) 壓痕往外擴散成軟軟的凹窩（模糊兩次），再保證一定在東西底下
  const W1 = nx + 1, blur = (src, rad) => { const tmp = new Float32Array(N), out = new Float32Array(N), w = []; let ws = 0; for (let d = -rad; d <= rad; d++){ const v = Math.exp(-(d*d)/(rad*rad*.45)); w.push(v); ws += v; }
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++){ let a = 0; for (let d = -rad; d <= rad; d++){ const ii = Math.min(nx, Math.max(0, i + d)); a += src[j*W1 + ii]*w[d + rad]; } tmp[j*W1 + i] = a/ws; }
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++){ let a = 0; for (let d = -rad; d <= rad; d++){ const jj = Math.min(nz, Math.max(0, j + d)); a += tmp[jj*W1 + i]*w[d + rad]; } out[j*W1 + i] = a/ws; } return out; };
  const soft = blur(press, 7);
  // 凹窩最深不超過附近東西真正壓下去的深度：大而平的東西（反轉片）以前會被軟凹窩放大成 2.6 倍的深坑，拿起來底下一坨黑
  const mx = (src, rad) => { const tmp = new Float32Array(N), out = new Float32Array(N);
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++){ let a = 0; for (let d = -rad; d <= rad; d++){ const ii = Math.min(nx, Math.max(0, i + d)); a = Math.max(a, src[j*W1 + ii]); } tmp[j*W1 + i] = a; }
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++){ let a = 0; for (let d = -rad; d <= rad; d++){ const jj = Math.min(nz, Math.max(0, j + d)); a = Math.max(a, tmp[jj*W1 + i]); } out[j*W1 + i] = a; } return out; };
  const pmax = blur(mx(press, 6), 4);
  for (let k = 0; k < N; k++){ const x = p.getX(k), z = p.getZ(k); let y = base[k] - Math.max(press[k], Math.min(soft[k]*2.6, pmax[k]*1.05));
    // 凹窩邊上被壓出來的細皺
    const rim = Math.min(1, soft[k]*40)*(1 - Math.min(1, press[k]*60)); y += rim*.012*Math.sin(x*23 + z*7)*Math.sin(z*19 - x*5);
    p.setY(k, Math.min(y, lim[k])); }
  g.computeVertexNormals();
  // 牆根的接觸陰影：墊子貼著牆的那一圈暗一點，不讓縫裡透出一條亮線
  { const col = new Float32Array(N*3); for (let k = 0; k < N; k++){ const x = p.getX(k), z = p.getZ(k), e = Math.max(0, Math.min(IW - .07 - Math.abs(x), ID - .07 - Math.abs(z))), t = Math.min(1, e/.22), v = .12 + .88*Math.sqrt(t*t*(3 - 2*t)); col[k*3] = col[k*3 + 1] = col[k*3 + 2] = v; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
  // 亞麻布紋：一根一根經緯線，粗細不勻、有竹節
  const linen = (bump) => { const t = canvasTex(512, 512, (x, w, h) => { const r = rnd(bump ? 811 : 812), bc = C3(PAL.bed || '#d8ccb4').getRGB({}, THREE.SRGBColorSpace), tone = k => bump ? `${128 + k*120|0},${128 + k*120|0},${128 + k*120|0}` : `${Math.min(255, bc.r*255*(1 + k*.3))|0},${Math.min(255, bc.g*255*(1 + k*.3))|0},${Math.min(255, bc.b*255*(1 + k*.3))|0}`;
      x.fillStyle = `rgb(${tone(0)})`; x.fillRect(0, 0, w, h);
      for (let pass = 0; pass < 2; pass++) for (let q = 0; q < w; q += 8){ let s0 = 0; while (s0 < w){ const L = 10 + r()*60, k = (r() - .5)*.4 + (r() < .07 ? .35 : 0), th = 4 + r()*2.2 + (r() < .06 ? 2.5 : 0);
        x.fillStyle = `rgba(${tone(k)},.85)`; pass ? x.fillRect(q + (r() - .5), s0, th, L) : x.fillRect(s0, q + (r() - .5), L, th); s0 += L; } }
      for (let q = 0; q < w; q += 8){ x.fillStyle = `rgba(${tone(-.6)},.5)`; x.fillRect(0, q + 6.5, w, 1.4); x.fillRect(q + 6.5, 0, 1.4, h); } }, [IW*2/.7, ID*2/.7]); if (bump) t.colorSpace = THREE.NoColorSpace; return t; };
  const bedM = new THREE.MeshPhysicalMaterial({vertexColors:true, map:linen(false), bumpMap:linen(true), bumpScale:2.2, roughness:.95, sheen:.35, sheenRoughness:.8, sheenColor:new THREE.Color('#fff8ec')});
  const bed = mesh(g, bedM); bed.castShadow = false; boxG.add(bed); }

if (PETAL && lidCard) lidCard.traverse(o => { if (o.material) [].concat(o.material).forEach(mm => { mm.transparent = true; if (!fadeMs.includes(mm)) fadeMs.push(mm); }); });
