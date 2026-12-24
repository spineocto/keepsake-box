// ---- 積木 built + 衣服 wear ----
// 你們家的東西自己拼：recipe 裡寫一串零件（parts），每個零件一個形狀，最後說穿什麼材質。不用寫程式。
//   {"thing":"built", "material":"felt", "color":"#d39a52", "parts":[ {...}, {...} ]}
// 形狀 shape：
//   sphere   size [x, y, z] 三個半徑（預設）           box      size [寬, 高, 深]
//   capsule  size [半徑, 中段長]                       cylinder size [上半徑, 高, 下半徑]
//   cone     size [底半徑, 高]                          torus    size [圈半徑, 管半徑]，arc 角度（200 = 半圈多，杯把手）
//   lathe    profile [[半徑, 高], …] 側面一條線，轉一圈（杯子、碗、瓶子、蠟燭、帽子）
//   extrude  outline [[x, y], …] 或 circle [cx, cy, r]，可以挖洞 holes，壓出 depth 厚（鑰匙、星星、餅乾、葉子）
// 擺放：at [x, y, z]、rotate [度, 度, 度]、scale [x, y, z]、lump 手捏的不平（0 很平，.03 很歪）
// 吸附：on: 第幾個零件（從 0 數），at 指一個大概的方向，零件會貼到那個零件的表面上、底朝表面；sink 埋進去多少（零件高度的比例，預設 .25）
// 對稱：mirror: "x" 會在另一邊再放一個（耳朵、眼睛、把手）
// 每個零件可以有自己的 material / color；整件東西可以 rotate。
// 衣服（材質）：felt 羊毛氈、plush 毛絨、toy 小玩偶、clay 黏土、wood 木頭。自己寫 JS 的物件也能穿：見下面的 wear()。
(() => {
  // ---- 黏土：啞光、一點點斑駁和手捏的指紋，不要塑膠光 ----
  const clayMaps = {};
  // 畫在貼圖邊上的東西，另一邊也畫一次：貼圖一格一格鋪開時接得起來，看不到縫
  const tile = (w, h, x, y, m, f) => { for (const dx of [0, x < m ? w : x > w - m ? -w : 0]) for (const dy of [0, y < m ? h : y > h - m ? -h : 0]) f(x + dx, y + dy); };
  function handClay(col, seed){ const key = col + seed; if (clayMaps[key]) return clayMaps[key];
    const map = canvasTex(512, 512, (g, w, h) => { const r = rnd(seed*31 + 5); g.fillStyle = col; g.fillRect(0, 0, w, h);
      // 揉進去的深淺：大塊、很淡
      for (let i = 0; i < 70; i++){ const rr = 30 + r()*90, c = r() < .5 ? mixHex(col, '#ffffff', .12) : mixHex(col, '#3a2a20', .1); tile(w, h, r()*w, r()*h, rr, (x, y) => { const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, c + '55'); gr.addColorStop(1, c + '00'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr*2, rr*2); }); }
      // 小雜點：黏土裡的灰塵和顏料顆粒
      for (let i = 0; i < 900; i++){ g.fillStyle = r() < .6 ? mixHex(col, '#2a1e18', .35) + '40' : mixHex(col, '#ffffff', .4) + '40'; g.fillRect(r()*w, r()*h, 1 + r()*1.5, 1 + r()*1.5); } });
    const bump = canvasTex(512, 512, (g, w, h) => { const r = rnd(seed*17 + 3); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
      // 手指壓過的淺窩
      for (let i = 0; i < 40; i++){ const rr = 14 + r()*30; tile(w, h, r()*w, r()*h, rr, (x, y) => { const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(90,90,90,.45)'); gr.addColorStop(1, 'rgba(90,90,90,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr*2, rr*2); }); }
      // 指紋：一小組同心弧，很淺
      g.lineWidth = 1.1; for (let i = 0; i < 9; i++){ const x = 30 + r()*(w - 60), y = 30 + r()*(h - 60), a = r()*Math.PI, s = .6 + r()*.6; g.save(); g.translate(x, y); g.rotate(a); g.scale(1, s);
        for (let k = 1; k < 9; k++){ g.strokeStyle = `rgba(${k % 2 ? 150 : 100},${k % 2 ? 150 : 100},${k % 2 ? 150 : 100},.35)`; g.beginPath(); g.arc(0, 0, k*2.6, Math.PI*(.05 + r()*.1), Math.PI*(.95 - r()*.1)); g.stroke(); } g.restore(); }
      // 工具刮過的細痕
      for (let i = 0; i < 60; i++){ const l = 10 + r()*40, a = r()*Math.PI; tile(w, h, r()*w, r()*h, l, (x, y) => { g.strokeStyle = 'rgba(110,110,110,.3)'; g.lineWidth = .8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a)*l, y + Math.sin(a)*l); g.stroke(); }); } }, null, true);
    return clayMaps[key] = {map, bump}; }
  const woodMaps = {};
  const woodMap = (col, seed) => woodMaps[col] || (woodMaps[col] = canvasTex(512, 512, (x, w, h) => { const r = rnd(seed + 41); x.fillStyle = col; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++){ const y0 = r()*h; x.strokeStyle = r() < .5 ? mixHex(col, '#2a1a10', .1 + r()*.1) + '99' : mixHex(col, '#ffffff', .08) + '66'; x.lineWidth = 1 + r()*3; x.beginPath(); x.moveTo(0, y0); for (let X = 0; X <= w; X += 16) x.lineTo(X, y0 + Math.sin(X*.02 + i)*6 + (r() - .5)*2); x.stroke(); } }));
  // ---- 衣服：一個名字 → {mat, dress, uv} ----
  // uv：一格貼圖在東西上量起來多大（單位是盒子裡的長度），貼圖不會因為形狀被拉歪
  const furRep = R => Math.max(1, Math.round(2*R/.72*1.1));
  const WEARS = {
    clay: (c, s) => { const T = handClay(c, s); return {mat:new THREE.MeshStandardMaterial({color:'#ffffff', map:T.map, bumpMap:T.bump, bumpScale:1.1, roughness:.93, metalness:0}), uv:[2.2, 2.2]}; },
    wood: (c, s) => ({mat:new THREE.MeshStandardMaterial({map:woodMap(c, s), roughness:.8, bumpMap:clayBump, bumpScale:.3}), uv:[2.4, 2.4]}),
    felt: (c, s) => ({mat:CRITTER_MATS.felt.make(c, s), dress:(m, p) => CRITTER_MATS.felt.dress(m, p, c), uv:[3.2, 1.6]}),
    plush: (c, s) => ({mat:CRITTER_MATS.plush.make(c, s), dress:(m, p, all) => CRITTER_MATS.plush.dress(m, p, c, [], all, []), outside:true,
      // 毛縷要圓、方向一致：貼圖格子兩邊一樣大，大小跟著部位走（跟捏動物的毛一樣密）
      uv:R => [furRep(R)/2, furRep(R)/2], tube:true}),
    toy: (c, s) => { const m = plushMat(plushTex(c, s), c); m.bumpMap = pileBump().clone(); m.bumpMap.repeat.set(6, 3); m.bumpMap.needsUpdate = true;
      return {mat:m, dress:(mm) => edgeFuzz(mm, c, {len:.035, layers:8, rep:[30, 15]}), uv:[3.2, 1.6]}; },
  };
  // ---- 金屬（底子是 octo 做的那根別針的銀）：真的金屬，顏色就是金屬本身的顏色（銀 #e4e6ea、金 #e2c27a、黃銅 #c9a25a、紅銅 #c98a62）
  // 表面有很細的手磨髮絲紋和幾道淺刮痕，邊緣反著柔柔的光；花紋是刻進去的（顏色變暗、往下凹一點）
  const metalTex = (col, seed) => canvasTex(512, 512, (g, w, h) => { const r = rnd(seed*3 + 9); g.fillStyle = col; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++){ const y = r()*h, x = r()*w, l = 40 + r()*200; g.strokeStyle = r() < .5 ? 'rgba(255,255,255,.07)' : 'rgba(30,30,40,.06)'; g.lineWidth = .6 + r()*.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + (r() - .5)*1.5); g.stroke(); g.beginPath(); g.moveTo(x - w, y); g.lineTo(x - w + l, y); g.stroke(); }
      for (let i = 0; i < 14; i++){ g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = .7; const x = r()*w, y = r()*h, a = r()*6.3, l = 10 + r()*40; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a)*l, y + Math.sin(a)*l); g.stroke(); } });
  const metalBump = canvasTex(512, 512, (g, w, h) => { const r = rnd(41); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++){ const y = r()*h, x = r()*w, l = 30 + r()*220; g.strokeStyle = r() < .5 ? 'rgba(160,160,160,.35)' : 'rgba(96,96,96,.35)'; g.lineWidth = .7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y); g.stroke(); g.beginPath(); g.moveTo(x - w, y); g.lineTo(x - w + l, y); g.stroke(); } });
  metalBump.colorSpace = THREE.NoColorSpace;
  WEARS.metal = (c, s) => ({mat:new THREE.MeshPhysicalMaterial({color:'#ffffff', map:metalTex(c, s), bumpMap:metalBump, bumpScale:.25, metalness:1, roughness:.2, clearcoat:.3, clearcoatRoughness:.25, envMap:softEnv(), envMapIntensity:1}), uv:[1.6, 1.6]});
  // 鉤針：毛線一圈一圈鉤出來的針目（跟捏動物的鉤針同一種），一針大約 .05
  WEARS.crochet = (c, s) => ({mat:yarnMat(crochetTex(c, 16, () => 24, {seed:s}), c), uv:[1.2, .8]});
  // ---- 陶瓷：手做的釉（設計：octo）。釉有一點點光、深淺不勻、土裡有小鐵點；底部沒上釉，露出燒過的米黃土色，交界那條線歪歪的像真的浸釉 ----
  // 拼的時候寫 "dip": .1（底下多少比例不上釉，0 全上釉）
  let _env = null;
  const softEnv = () => { if (_env) return _env; const env = new THREE.Scene(), room = new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({color:'#8a7f74', side:THREE.BackSide})); env.add(room);
    const pnl = (w, h, c, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color:c, side:THREE.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
    pnl(9, 6, new THREE.Color('#fff0dc').multiplyScalar(5), -6, 5, 5); pnl(3, 8, new THREE.Color('#dfe8ff').multiplyScalar(2.2), 8, 2, -4); pnl(14, 14, new THREE.Color('#e8dccb').multiplyScalar(1.1), 0, -5.9, 0);
    const pm = new THREE.PMREMGenerator(renderer); _env = pm.fromScene(env, .14).texture; pm.dispose(); return _env; };
  let _lenv = null; // 液體用的環境：頭頂一片亮、側邊一扇窗，表面才像一面暗暗的鏡子
  const liquidEnv = () => { if (_lenv) return _lenv; const env = new THREE.Scene(); env.add(new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({color:'#3a3430', side:THREE.BackSide})));
    const pnl = (w, h, c, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color:c, side:THREE.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
    pnl(7, 7, new THREE.Color('#fff4e4').multiplyScalar(3.2), 0, 5.9, 2); pnl(2.2, 3.2, new THREE.Color('#eef3ff').multiplyScalar(4), -3, 4, 7); pnl(2.2, 3.2, new THREE.Color('#eef3ff').multiplyScalar(4), 0, 4, 7.5);
    const pm = new THREE.PMREMGenerator(renderer); _lenv = pm.fromScene(env, .02).texture; pm.dispose(); return _lenv; };
  const glazeMaps = {};
  const glazeTex = (col, seed) => glazeMaps[col] || (glazeMaps[col] = canvasTex(512, 512, (g, w, h) => { const r = rnd(seed*7 + 4); g.fillStyle = col; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++){ const rr = 60 + r()*110, c = r() < .5 ? 'rgba(255,255,252,.18)' : `rgba(${mixC(col, '#8a6a40', .25).slice(1).match(/../g).map(x => parseInt(x, 16)).join(',')},.12)`; tile(w, h, r()*w, r()*h, rr, (x, y) => { const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr*2, rr*2); }); }
    for (let i = 0; i < 90; i++){ g.fillStyle = `rgba(${80 + r()*30},${55 + r()*20},${40 + r()*15},${.35 + r()*.35})`; g.beginPath(); g.arc(r()*w, r()*h, .5 + r()*1.1, 0, 7); g.fill(); } }));
  const glazeBump = canvasTex(256, 256, (g, w, h) => { const r = rnd(13); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++){ const rr = 30 + r()*50, v = r() < .5 ? 110 : 146; tile(w, h, r()*w, r()*h, rr, (x, y) => { const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(${v},${v},${v},.3)`); gr.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr*2, rr*2); }); } }, null, true);
  const bisqueOn = m => { m.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float glz; varying float vGlz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlz = glz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlz;')
        .replace('#include <map_fragment>', '#include <map_fragment>\nfloat bqN = fract(sin(dot(floor(vMapUv*180.0), vec2(12.9898, 78.233)))*43758.5453);\ndiffuseColor.rgb = mix(vec3(0.745, 0.565, 0.36)*(0.93 + 0.1*bqN), diffuseColor.rgb, vGlz);')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(0.96, roughnessFactor, vGlz);')
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat *= vGlz;'); };
    m.customProgramCacheKey = () => 'bisque'; return m; };
  WEARS.ceramic = (c, s) => ({mat:bisqueOn(new THREE.MeshPhysicalMaterial({map:glazeTex(c, s), bumpMap:glazeBump, bumpScale:.35, roughness:.5, clearcoat:.35, clearcoatRoughness:.45, metalness:0, envMap:softEnv(), envMapIntensity:.5})), uv:[2.4, 2.4], dip:true});
  // 浸釉：底下一圈不上釉（頂點顏色把釉色推成土色），交界上面釉積得厚一點、深一點
  function dipGlaze(m, W, H, dip){ const g = m.geometry, P = g.attributes.position, a1 = new Float32Array(P.count), v = new THREE.Vector3(), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a)/(b - a))); return t*t*(3 - 2*t); };
    const N = g.attributes.normal, n = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(m.matrixWorld), c0 = new THREE.Vector3(); new THREE.Box3().setFromObject(m).getCenter(c0);
    // 裡面（朝著中軸、朝上的杯底內面）是倒釉進去上滿的；只有外壁和底下會露土
    for (let i = 0; i < P.count; i++){ v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); const a = Math.atan2(v.z - c0.z, v.x - c0.x), line = H*(dip + .025*Math.sin(3*a + 1) + .012*Math.sin(7*a + 2));
      const dl = Math.hypot(v.x - c0.x, v.z - c0.z) || 1, outward = (n.x*(v.x - c0.x) + n.z*(v.z - c0.z))/dl > .35 || n.y < -.3; a1[i] = dip > 0 && outward ? sm(line - .006, line + .006, v.y) : 1; }
    g.setAttribute('glz', new THREE.BufferAttribute(a1, 1)); }
  const cache = {};
  // wear('felt', '#c9a27a') → {mat, dress(mesh, parent, others), uv, outside}；同色同材質共用一個材質，省效能
  window.wear = (name, col = '#c9a27a', seed = 7) => { name = name in WEARS ? name : 'clay'; const k = name + col + seed; if (cache[k]) return cache[k];
    const w = WEARS[name](col, seed); w.name = name; w.mat.userData.critMat = name; w.mat.userData.critCol = col; return cache[k] = w; };
  // 盒子投影的 UV：每個三角形看它朝哪邊，就從哪邊把貼圖印上去；什麼形狀都不會拉長
  window.boxUV = (geo, [su, sv] = [2, 2]) => { const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position, uv = new Float32Array(P.count*2), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
    for (let i = 0; i < P.count; i += 3){ a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1); c.fromBufferAttribute(P, i + 2); n.subVectors(b, a).cross(c.clone().sub(a)); const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
      for (let j = 0; j < 3; j++){ const v = j === 0 ? a : j === 1 ? b : c; let U, V;
        if (ay >= ax && ay >= az){ U = v.x; V = v.z*Math.sign(n.y || 1); } else if (ax >= az){ U = v.z*-Math.sign(n.x || 1); V = v.y; } else { U = v.x*Math.sign(n.z || 1); V = v.y; }
        uv[(i + j)*2] = U/su; uv[(i + j)*2 + 1] = V/sv; } }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g; };
  const V2 = (x, y) => new THREE.Vector2(x, y), D = d => d*Math.PI/180;
  // 轉一圈的側面線：每段切細（不超過 .03），表面才圓順、浸釉線才畫得出彎
  // 預設把點連成圓順的曲線（花瓶、碗）；"smooth": false 就照直線連（有稜有角的東西）
  const latheProf = p => { let src = (p.profile || [[0, 0], [.4, 0], [.4, .6], [0, .6]]).map(([r, y]) => [Math.max(0, r), y]);
    if (p.smooth !== false && src.length > 2){ const c = new THREE.CatmullRomCurve3(src.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, 'centripetal'), L = c.getLength(); src = c.getSpacedPoints(Math.max(8, Math.ceil(L/(p._hi ? .012 : .03)))).map(v => [Math.max(0, v.x), v.y]); }
    // 壁厚 wall：只畫外面那條線，內壁和口自己長出來（杯子、花瓶、碗才看得進去）
    if (p.wall){ const w = p.wall, y0 = Math.min(...src.map(q => q[1])), top = src[src.length - 1], inner = [];
      for (let i = src.length - 1; i >= 0; i--){ const [r, y] = src[i]; if (y < y0 + w) break; inner.push([Math.max(0, r - w), y]); }
      src = src.concat([[Math.max(0, top[0] - w*.5), top[1] + w*.35]], inner, [[0, y0 + w]]); }
    const out = [src[0]];
    for (let i = 1; i < src.length; i++){ const [r0, y0] = src[i - 1], [r1, y1] = src[i], n = Math.max(1, Math.ceil(Math.hypot(r1 - r0, y1 - y0)/.03)); for (let k = 1; k <= n; k++) out.push([r0 + (r1 - r0)*k/n, y0 + (y1 - y0)*k/n]); } return out; };
  function shapeOf(p){ const sh = new THREE.Shape();
    // 圓自己用點排一圈（absarc 會頭尾重複一個點，壓出來側邊會有一道缺口）；手寫的輪廓頭尾重複也去掉
    const ring = (cx, cy, r, cw) => { const n = Math.max(48, Math.round(r*160)), out = []; for (let i = 0; i < n; i++){ const a = (cw ? -1 : 1)*i/n*Math.PI*2; out.push([cx + Math.cos(a)*r, cy + Math.sin(a)*r]); } return out; };
    const clean = pts => pts.filter((q, i) => { const n = pts[(i + 1) % pts.length]; return Math.hypot(q[0] - n[0], q[1] - n[1]) > 1e-5; });
    const trace = (path, pts) => clean(pts).forEach(([x, y], i) => i ? path.lineTo(x, y) : path.moveTo(x, y));
    trace(sh, p.circle ? ring(p.circle[0], p.circle[1], p.circle[2], false) : (p.outline || [[-.3, -.3], [.3, -.3], [0, .3]]));
    (p.holes || []).forEach(h => { const hp = new THREE.Path(); trace(hp, h.length === 3 && typeof h[0] === 'number' ? ring(h[0], h[1], h[2], true) : h); sh.holes.push(hp); });
    return sh; }
  // 倒進去的液體："fill": "#顏色" 或 {color, level, foam, clear}，只給轉一圈的容器用
  //   平平亮亮的表面會反射燈和杯口；貼著杯壁一圈彎月往上爬；中間深、靠邊淡
  //   level 0～1 是多滿（預設 .82）；foam "ring" 杯邊一圈泡、"top" 整片奶泡、"crema" 咖啡油脂；clear 0～1 越大越透（茶、果汁）
  function pour(m, p){ const F = typeof p.fill === 'string' ? {color:p.fill} : p.fill, prof = latheProf(p), ys = prof.map(q => q[1]);
    const top = Math.max(...ys), last = prof[prof.length - 1], floor = last[0] < 1e-4 && prof.length > 2 ? last[1] : Math.min(...ys), lv = F.level ?? .82, yL = floor + (top - floor)*Math.min(.96, Math.max(.05, lv));
    const wallAt = y => { const cross = []; for (let i = 1; i < prof.length; i++){ const [r0, a] = prof[i - 1], [r1, b] = prof[i]; if ((a - y)*(b - y) <= 0 && a !== b){ const r = r0 + (r1 - r0)*(y - a)/(b - a); if (r > 1e-3) cross.push(r); } } return cross.length ? Math.min(...cross) : 0; };
    const rIn = wallAt(yL); if (!rIn) return;
    // 液體是一整塊倒滿杯子的體積，用一個「永遠水平」的面切掉上面：杯子歪了，液面還是平的，還會晃
    const yT = floor + (top - floor)*.985, pts = [V2(0, yT)], N = 48;
    for (let k = N; k >= 0; k--){ const y = floor + .004 + (yT - floor - .004)*k/N, r = wallAt(y); if (r) pts.push(V2(r*.992, y)); }
    pts.push(V2(0, floor + .004)); pts.reverse(); const geo = new THREE.LatheGeometry(pts, 96);
    const c = new THREE.Color(F.color || '#5a3a24'), hsl = {}; c.getHSL(hsl); const deep = c.clone().multiplyScalar(.74), edge = c.clone().lerp(new THREE.Color().setHSL(hsl.h, hsl.s*.75, Math.min(.85, hsl.l + .14)), .6);
    const hx = x => '#' + x.getHexString(), foam = F.foam, sd = (p._i || 0)*31 + 5, cream = F.foamColor || hx(new THREE.Color('#f6ead8').lerp(c, .12));
    const paint = rough => canvasTex(512, 512, (g, w, h) => { const r = rnd(sd); const cx = w/2, R0 = w/2;
      if (rough){ g.fillStyle = '#141414'; g.fillRect(0, 0, w, h); } else { const gr = g.createRadialGradient(cx, cx, 0, cx, cx, R0); gr.addColorStop(0, hx(deep)); gr.addColorStop(.62, hx(c)); gr.addColorStop(.93, hx(edge)); gr.addColorStop(1, hx(edge)); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
      const blob = (x, y, rr, col, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr*2, rr*2); g.globalAlpha = 1; };
      const fcol = rough ? '#d8d8d8' : cream, ring = (r0, r1, col, a) => { const gr = g.createRadialGradient(cx, cx, R0*r0, cx, cx, R0*r1); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, col); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(cx, cx, R0, 0, 7); g.fill(); g.globalAlpha = 1; };
      const fleck = (n, d0, d1, s0, s1, cols, a) => { for (let i = 0; i < n; i++){ const an = r()*6.283, d = R0*(d0 + (d1 - d0)*Math.sqrt(r())); blob(cx + Math.cos(an)*d, cx + Math.sin(an)*d, s0 + r()*(s1 - s0), cols[Math.floor(r()*cols.length)], a); } };
      if (foam === 'top'){ // 整片奶泡：中間奶白，靠杯邊透出一圈咖啡色，細細的泡
        g.fillStyle = fcol; g.beginPath(); g.arc(cx, cx, R0, 0, 7); g.fill();
        if (!rough){ ring(.72, 1, hx(c), .85); ring(.9, 1, hx(deep), .5); fleck(500, .0, .98, 3, 10, ['#ffffff', hx(new THREE.Color(cream).lerp(c, .18))], .22); } }
      else if (foam === 'crema'){ // 咖啡油脂：一整片榛果色，細細的斑紋，杯邊深一點
        if (!rough){ const t = c.clone().lerp(new THREE.Color('#b77a40'), .7); g.fillStyle = hx(t); g.fillRect(0, 0, w, h);
          fleck(1600, 0, 1, 2, 6, [hx(t.clone().lerp(new THREE.Color('#e2b07a'), .5)), hx(t.clone().multiplyScalar(.85))], .09); ring(.78, 1, hx(t.clone().multiplyScalar(.62)), .7); }
        else { g.fillStyle = '#a0a0a0'; g.fillRect(0, 0, w, h); } }
      else if (foam === 'ring'){ // 杯邊一圈泡：一團一團擠在杯壁
        fleck(rough ? 500 : 700, .8, 1, 3, 10, rough ? ['#e0e0e0'] : [fcol, hx(new THREE.Color(cream).lerp(c, .3))], rough ? .6 : .38); ring(.86, 1, rough ? '#d0d0d0' : fcol, .5); }
    }, null, rough);
    const clear = F.clear ?? 0, surf = paint(false), rough = foam ? paint(true) : null;
    for (const t of [surf, rough]) if (t){ t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; }
    const u = {uN:{value:new THREE.Vector3(0, 1, 0)}, uD:{value:0}, uMi:{value:new THREE.Matrix4()}, uR:{value:rIn}, uT:{value:0}, uRip:{value:0}, uSurf:{value:surf}, uRough:{value:rough || surf}, uFoam:{value:foam ? 1 : 0}, uSide:{value:deep.clone()}};
    const mat = new THREE.MeshPhysicalMaterial({color:'#ffffff', roughness:.05, metalness:0, clearcoat:foam === 'top' ? 0 : 1, clearcoatRoughness:.03, envMap:liquidEnv(), envMapIntensity:1, side:THREE.DoubleSide, transparent:clear > 0, opacity:1 - clear*.45, depthWrite:clear < .5});
    mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWp = (modelMatrix*vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform vec3 uN, uSide; uniform float uD, uR, uT, uRip, uFoam; uniform mat4 uMi; uniform sampler2D uSurf, uRough;\nvec3 lqP; vec2 lqUV; float lqTop;')
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  if (dot(uN, vWp) > uD) discard;
  lqTop = gl_FrontFacing ? 0.0 : 1.0; lqUV = vec2(.5);
  if (lqTop > .5){ vec3 rd = vWp - cameraPosition; float t = (uD - dot(uN, cameraPosition))/dot(uN, rd); vec3 P = cameraPosition + rd*t; lqP = (uMi*vec4(P, 1.0)).xyz; lqUV = lqP.xz/(2.0*uR) + .5; }`)
        .replace('#include <map_fragment>', `#include <map_fragment>
  if (lqTop > .5) diffuseColor.rgb = texture2D(uSurf, lqUV).rgb; else diffuseColor.rgb = uSide;`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
  if (lqTop > .5 && uFoam > .5) roughnessFactor = mix(.06, 1.0, texture2D(uRough, lqUV).g);`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  if (lqTop > .5){ float rr = length(lqP.xz)/uR; vec2 dir = lqP.xz/max(1e-4, length(lqP.xz));
    float w = sin(rr*26.0 - uT*7.0)*uRip*(1.0 - rr*.5) + sin(lqP.x*31.0 + uT*1.7)*sin(lqP.z*27.0 - uT*1.3)*.035;
    vec3 nw = normalize(uN + vec3(dir.x, 0.0, dir.y)*w*.22); normal = normalize((viewMatrix*vec4(nw, 0.0)).xyz);
  }`).replace('#include <clearcoat_normal_fragment_maps>', `#include <clearcoat_normal_fragment_maps>
  #ifdef USE_CLEARCOAT
  if (lqTop > .5) clearcoatNormal = normal;
  #endif`); };
    mat.customProgramCacheKey = () => 'liquid2';
    m.userData.keep = true; const lm = new THREE.Mesh(geo, mat); lm.position.y = m.userData.sdfOff || 0; lm.castShadow = false; lm.receiveShadow = false; lm.userData.keep = true; lm.userData.liquid = true; lm.renderOrder = 2; m.add(lm);
    // 透的液體（茶）：先只寫最近那層的深度，再只畫那一層，不然杯壁、杯底好幾層疊在一起
    if (clear > 0){ mat.side = THREE.BackSide; mat.depthWrite = false; mat.depthFunc = THREE.LessEqualDepth; const pre = new THREE.MeshBasicMaterial({colorWrite:false, depthWrite:true, transparent:true, side:THREE.BackSide});
      pre.onBeforeCompile = sh => { Object.assign(sh.uniforms, {uN:u.uN, uD:u.uD}); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix*vec4(transformed, 1.0)).xyz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform vec3 uN; uniform float uD;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n  if (dot(uN, vWp) > uD) discard;'); };
      pre.customProgramCacheKey = () => 'liquidpre'; const pm = new THREE.Mesh(geo, pre); pm.position.copy(lm.position); pm.renderOrder = 1; pm.userData.keep = true; pm.castShadow = false; m.add(pm); }
    LIQ.push({mesh:lm, u, yL, rIn, maxT:Math.max(.05, Math.atan((yT - yL)/rIn)*.85), sx:0, sz:0, vx:0, vz:0, prevAx:null, prevP:null, prevV:null, live:1, rip:0});
    if (F.steam) addSteam(lm, yL, rIn, sd); }
  // 火苗："shape": "flame"，at 寫燭芯頂端的位置，size [高]（預設 .34）。自己帶一根燭芯（"wick": false 不要）
  //   藍色的底、暗一點的內芯、黃白的身體、橘色的尖，邊是軟的；一直輕輕搖。不是真的燈，旁邊的東西不會被照亮，外面有一圈暖光暈
  //   火永遠往上：拿在手上歪了，火還是朝螢幕上方
  const FLAMES = [];
  function makeFlame(p, sd){ const H = (p.size && p.size[0]) || .34, W = H*.42, grp = new THREE.Group(), r = rnd(sd*17 + 3); let em = null;
    if (p.wick !== false){ const wk = new THREE.Mesh(new THREE.CylinderGeometry(H*.035, H*.045, H*.42, 8), new THREE.MeshStandardMaterial({color:'#1d1815', roughness:.9})); wk.position.y = -H*.16; wk.rotation.z = .1; wk.castShadow = false; grp.add(wk);
      em = new THREE.Mesh(new THREE.SphereGeometry(H*.03, 10, 8), new THREE.MeshBasicMaterial({color:'#c2481a'})); em.position.set(-H*.014, H*.06, 0); grp.add(em); }
    const u = {uT:{value:r()*20}, uS:{value:r()*50}, uLit:{value:0}, uSm:{value:0}, uSmT:{value:0}};
    const quad = (w, h, y0) => { const q = new THREE.PlaneGeometry(w, h); q.translate(0, h/2 - y0, 0); q.boundingBox = new THREE.Box3(new THREE.Vector3(), new THREE.Vector3()); return q; };
    const vs = 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }';
    const body = new THREE.Mesh(quad(W*2.2, H*1.25, H*.1), new THREE.ShaderMaterial({uniforms:u, transparent:true, depthWrite:false, premultipliedAlpha:true, blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcAlphaFactor, vertexShader:vs,
      fragmentShader:GLSL_NOISE + `\nvarying vec2 vU; uniform float uT, uS, uLit;
      void main(){ float y = (vU.y*1.25 - .1); float x = (vU.x - .5)*2.2*.42/0.5;
        float sw = (vn(vec3(uT*1.3, uS, 0.)) - .5)*.5 + (vn(vec3(uT*3.7, uS + 3., 0.)) - .5)*.22; x -= sw*y*y*1.1;
        float yy = y/(1.0 + (vn(vec3(uT*4.1, uS + 9., 0.)) - .5)*.18);
        float rr = .5*pow(max(0., sin(3.14159*pow(clamp(yy, 0., 1.), .58))), .9)*(1. - yy*.25) + 1e-3;
        float d = abs(x)/rr; if (yy < 0. || yy > 1.) discard;
        float a = 1. - smoothstep(.45, 1., d);
        a *= smoothstep(-.02, .08, yy)*(1. - smoothstep(.72, 1., yy));
        vec3 white = vec3(1., .96, .84), yel = vec3(1., .82, .42), org = vec3(1., .5, .16), blue = vec3(.32, .45, 1.);
        vec3 c = mix(white, yel, smoothstep(.15, .7, d)); c = mix(c, org, smoothstep(.55, 1., d)*.8 + smoothstep(.55, 1., yy)*.6);
        float core = (1. - smoothstep(.0, .5, d))*(1. - smoothstep(.08, .38, yy))*smoothstep(.0, .06, yy); c = mix(c, vec3(.95, .55, .25), core*.55); a *= 1. - core*.35;
        float bb = 1. - smoothstep(.05, .2, yy); c = mix(c, blue, bb*.85); a *= mix(1., .55, bb);
        a = clamp(a*uLit, 0., 1.); gl_FragColor = vec4(c*a, a); }`}));
    const halo = new THREE.Mesh(quad(H*3.2, H*3.2, H*1.3), new THREE.ShaderMaterial({uniforms:u, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, vertexShader:vs,
      fragmentShader:`varying vec2 vU; uniform float uT, uLit; void main(){ vec2 q = vU - vec2(.5, .48); q.y *= .8; float r = length(q)*2.; float f = .92 + .08*sin(uT*9.7) + .05*sin(uT*15.3);
        gl_FragColor = vec4(vec3(1., .66, .32)*exp(-r*r*7.)*.42*f*uLit, 1.); }`}));
    const holder = new THREE.Object3D();
    // 吹熄的時候冒一縷煙
    const smoke = new THREE.Mesh(quad(H*1.1, H*3.4, -H*.1), new THREE.ShaderMaterial({uniforms:u, transparent:true, depthWrite:false, vertexShader:vs,
      fragmentShader:GLSL_NOISE + `\nvarying vec2 vU; uniform float uSm, uSmT, uS; void main(){ float y = vU.y; float x = vU.x - .5 + (vn(vec3(y*2.5 - uSmT*.6, uS, 1.)) - .5)*.6*y;
        float n = fbm(vec3(x*4., y*3. - uSmT*.9, uS)); float band = smoothstep(.22, .0, abs(x))*smoothstep(1., .3, y)*smoothstep(uSmT*.55 - .05, uSmT*.55 - .35, y - .02);
        float a = smoothstep(.3, .7, n)*band*.85*uSm; gl_FragColor = vec4(vec3(.7, .68, .66)*a, a); }`, premultipliedAlpha:true, blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcAlphaFactor}));
    smoke.renderOrder = 6; holder.add(smoke);
    body.renderOrder = 5; halo.renderOrder = 4; [body, halo, smoke].forEach(m => { m.frustumCulled = false; m.castShadow = false; m.userData.keep = true; });
    holder.add(halo, body); grp.add(holder); grp.userData.keep = true;
    const F = {grp, holder, u, g:null, lit:0, litV:0, sm:0, body, halo, smoke, em}; if (em) em.visible = false; FLAMES.push(F); body.visible = halo.visible = smoke.visible = false;
    // 每一幀把火轉成：往上 ＝「往上」（盒子裡是真的上，拿在手上是螢幕上方），正面朝鏡頭
    const face = (rd, sc, camera, geo, mat, grpObj) => { const t = new THREE.Vector3(); grp.getWorldPosition(t); const ws = new THREE.Vector3(); grp.getWorldScale(ws);
      const up = (F.g || _up).clone().normalize(), toC = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld).sub(t); toC.addScaledVector(up, -toC.dot(up));
      if (toC.lengthSq() < 1e-8) toC.set(0, 0, 1); toC.normalize(); const xa = new THREE.Vector3().crossVectors(up, toC);
      const M = new THREE.Matrix4().makeBasis(xa, up, toC).scale(ws).setPosition(t); body.matrixWorld.copy(M); halo.matrixWorld.copy(M); smoke.matrixWorld.copy(M); };
    body.onBeforeRender = face; halo.onBeforeRender = face; smoke.onBeforeRender = face; body.matrixAutoUpdate = halo.matrixAutoUpdate = smoke.matrixAutoUpdate = false;
    return grp; }
  window.__flameTick = dt => { dt = Math.min(dt, .05); const Hd = window.__box && window.__box.held ? window.__box.held() : null;
    let any = false;
    FLAMES.forEach(F => { F.u.uT.value += dt; F.litV += (F.lit - F.litV)*Math.min(1, dt*(F.lit ? 2.5 : 6)); if (Math.abs(F.lit - F.litV) < .01) F.litV = F.lit;
      const fl = 1 + .06*Math.sin(F.u.uT.value*11.3) + .04*Math.sin(F.u.uT.value*17.9 + 1.3); F.u.uLit.value = F.litV*fl; F.body.visible = F.halo.visible = F.litV > .01;
      if (F.sm > 0){ F.sm = Math.max(0, F.sm - dt); F.u.uSmT.value += dt; F.u.uSm.value = Math.min(1, F.sm/1.2); any = true; } F.smoke.visible = F.sm > 0; if (F.em) F.em.visible = F.litV > .01 || F.sm > 1.4; if (F.lit || F.litV > .01) any = true;
      let inH = false; if (Hd) for (let o = F.grp; o; o = o.parent) if (o === Hd){ inH = true; break; }
      const tgt = inH && typeof cam !== 'undefined' ? new THREE.Vector3(0, 1, 0).transformDirection(cam.matrixWorld) : _up; if (!F.g) F.g = tgt.clone(); F.g.lerp(tgt, 1 - Math.exp(-dt*6)).normalize(); });
    return any; };
  const flamesIn = obj => FLAMES.filter(F => { for (let o = F.grp; o; o = o.parent) if (o === obj) return true; return false; });
  window.__hasFlame = obj => flamesIn(obj).length > 0;
  // 拿在手上點一下：點燃／吹熄（冒一縷煙）；放回盒子自己熄掉
  window.__light = (obj, on) => { const L = flamesIn(obj); if (!L.length) return; const want = on === undefined ? !L.some(F => F.lit) : on;
    L.forEach(F => { if (F.lit && !want){ F.sm = 2.6; F.u.uSmT.value = 0; } F.lit = want ? 1 : 0; }); };
  // 每一杯一組彈簧：杯子一動，液面往反方向晃，慢慢停下來；拿起來、點一下也會盪一下
  const LIQ = [], _v = new THREE.Vector3(), _ax = new THREE.Vector3(), _pw = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
  const _prevDuang = window.__duang;
  window.__duang = (obj, power = 1) => { if (_prevDuang) _prevDuang(obj, power); LIQ.forEach(L => { let o = L.mesh; while (o && o !== obj) o = o.parent; if (o){ const a = Math.random()*6.283; L.vx += Math.cos(a)*1.4*power; L.vz += Math.sin(a)*1.4*power; L.rip = Math.max(L.rip, .9*power); L.live = 1; } }); };
  // 「往下」跟著看的人走：拿在手上時是螢幕的下方（相機的上方向反過來），放在盒子裡是真的往下；換手的時候慢慢轉過去，順便盪一下
  const _g = new THREE.Vector3(), _cu = new THREE.Vector3();
  window.__liquidTick = dt => { dt = Math.min(dt, .05); let any = false; const H = window.__box && window.__box.held ? window.__box.held() : null;
    LIQ.forEach(L => { const m = L.mesh; m.updateWorldMatrix(true, false); _ax.set(0, 1, 0).transformDirection(m.matrixWorld); _pw.set(0, L.yL, 0).applyMatrix4(m.matrixWorld);
      let inH = false; if (H) for (let o = m; o; o = o.parent) if (o === H){ inH = true; break; }
      const tgt = inH && typeof cam !== 'undefined' ? _cu.set(0, 1, 0).transformDirection(cam.matrixWorld) : _up; if (!L.g) L.g = tgt.clone();
      const before = L.g.clone(); L.g.lerp(tgt, 1 - Math.exp(-dt*5)).normalize(); const turnG = L.g.clone().sub(before);
      const da = _ax.clone().sub(L.prevAx || _ax).sub(turnG); // 杯子相對「往下」轉了多少
      if (L.prevP && dt > 0){ const vel = _v.copy(_pw).sub(L.prevP).divideScalar(dt); if (L.prevV){ const acc = vel.clone().sub(L.prevV); L.vx -= acc.x*.2; L.vz -= acc.z*.2; } L.prevV = vel.clone();
        const dda = da.clone().sub(L.prevDa || da); L.vx += dda.x*16; L.vz += dda.z*16; L.prevDa = da.clone();
        if (da.lengthSq() > 1e-7 || turnG.lengthSq() > 1e-7){ L.live = 1; L.rip = Math.max(L.rip, Math.min(.5, da.length()*10)); } }
      L.prevP = (L.prevP || new THREE.Vector3()).copy(_pw); L.prevAx = (L.prevAx || new THREE.Vector3()).copy(_ax);
      if (L.live){ for (let k = 0; k < 2; k++){ const h = dt/2; L.vx += (-60*L.sx - 3.2*L.vx)*h; L.sx += L.vx*h; L.vz += (-60*L.sz - 3.2*L.vz)*h; L.sz += L.vz*h; }
        L.sx = Math.max(-.2, Math.min(.2, L.sx)); L.sz = Math.max(-.2, Math.min(.2, L.sz)); L.rip *= Math.exp(-dt*1.6); L.u.uT.value += dt;
        if (Math.abs(L.sx) + Math.abs(L.sz) + Math.abs(L.vx) + Math.abs(L.vz) + L.rip + L.g.distanceTo(tgt) < 2e-3) L.live = 0; else any = true; }
      const n = L.u.uN.value.copy(L.g); n.x += L.sx; n.z += L.sz; n.normalize();
      // 不會灑出來：液面最多只能跟杯口差到碰到杯緣的角度，再歪就跟著杯子走
      { const c = n.dot(_ax); if (c < Math.cos(L.maxT)){ const perp = n.clone().addScaledVector(_ax, -c); if (perp.lengthSq() < 1e-8) n.copy(_ax); else { perp.normalize(); n.copy(_ax).multiplyScalar(Math.cos(L.maxT)).addScaledVector(perp, Math.sin(L.maxT)); } } } L.u.uD.value = n.dot(_pw); L.u.uRip.value = L.rip; L.u.uMi.value.copy(m.matrixWorld).invert(); });
    return any; };
  // 熱氣：幾縷淡淡的白煙從杯口往上飄，一直面向鏡頭
  const STEAM = [];
  function addSteam(lm, yL, rIn, sd){ const r = rnd(sd*13 + 1);
    for (let k = 0; k < 3; k++){ const w = rIn*1.1, h = rIn*2.6, g = new THREE.PlaneGeometry(w, h); g.translate(0, h/2, 0); g.boundingBox = new THREE.Box3(new THREE.Vector3(), new THREE.Vector3()); // 熱氣不算進東西的大小
      const u = {uT:{value:r()*10}, uS:{value:r()*50}};
      const sm = new THREE.ShaderMaterial({uniforms:u, transparent:true, depthWrite:false, vertexShader:'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }',
        fragmentShader:GLSL_NOISE + `\nvarying vec2 vU; uniform float uT, uS; void main(){ float y = vU.y; float x = vU.x - .5 + (vn(vec3(y*2.2 - uT*.35, uS, 0.0)) - .5)*.55*y;
          float n = fbm(vec3(x*3.0, y*2.4 - uT*.55, uS + uT*.07)); float band = smoothstep(.34, .0, abs(x))*smoothstep(0.0, .18, y)*smoothstep(1.0, .45, y);
          float a = smoothstep(.42, .78, n)*band*.38; gl_FragColor = vec4(vec3(1.0), a); }`});
      const s = new THREE.Mesh(g, sm); s.position.set((r() - .5)*rIn*.6, lm.position.y + yL + .02, (r() - .5)*rIn*.6); s.userData.keep = true; s.renderOrder = 3; s.castShadow = false; s.frustumCulled = false;
      s.onBeforeRender = (rd, sc, camera) => { s.parent.updateWorldMatrix(true, false); const pq = new THREE.Quaternion(); s.parent.getWorldQuaternion(pq); const cq = new THREE.Quaternion(); camera.getWorldQuaternion(cq); s.quaternion.copy(pq.invert().multiply(cq)); s.updateMatrixWorld(); };
      lm.parent.add(s); STEAM.push(u); } }
  window.__steamTick = dt => { STEAM.forEach(u => { u.uT.value += Math.min(dt, .05); }); return false; };
  // 一條會彎的管子：沿著 points 長出平滑的管子，size [起點半徑, 終點半徑]，兩頭收圓（尾巴、腳、把手、莖、觸角）
  function tubeGeo(p, hi = 1){ const pts = (p.points || [[0, 0, 0], [0, .5, 0]]).map(q => new THREE.Vector3(...q)), s = [].concat(p.size || .08), r0 = s[0], r1 = s[1] ?? r0*.5;
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), L = curve.getLength(), N = Math.max(24, Math.round(L*60*hi)), R = Math.round(24*hi), F = curve.computeFrenetFrames(N, false);
    const pos = [], uv = [], idx = [], P = new THREE.Vector3(), C0 = Math.min(.45, r0/L), C1 = Math.min(.45, r1/L);
    for (let i = 0; i <= N; i++){ const t = i/N; curve.getPointAt(t, P); let rr = r0 + (r1 - r0)*t;
      if (t < C0) rr *= Math.sqrt(Math.max(0, 1 - ((C0 - t)/C0)**2)); if (t > 1 - C1) rr *= Math.sqrt(Math.max(0, 1 - ((t - 1 + C1)/C1)**2));
      for (let j = 0; j <= R; j++){ const a = j/R*Math.PI*2, c = Math.cos(a), sn = Math.sin(a); pos.push(P.x + rr*(c*F.normals[i].x + sn*F.binormals[i].x), P.y + rr*(c*F.normals[i].y + sn*F.binormals[i].y), P.z + rr*(c*F.normals[i].z + sn*F.binormals[i].z)); uv.push(j/R, t); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < R; j++){ const a = i*(R + 1) + j, b = a + R + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
  function partGeo(p){ const s = p.size || [.5, .5, .5], hi = p._hi ? 2.5 : 1; let g;
    switch (p.shape){
      case 'capsule': g = new THREE.CapsuleGeometry(s[0], s[1] ?? s[0], Math.round(10*hi), Math.round(28*hi)); break;
      case 'cylinder': g = new THREE.CylinderGeometry(s[0], s[2] ?? s[0], s[1] ?? s[0]*2, 40, 6); break;
      case 'cone': g = new THREE.ConeGeometry(s[0], s[1] ?? s[0]*2, 40, 6); break;
      case 'torus': g = new THREE.TorusGeometry(s[0], s[1] ?? s[0]*.3, 20, 48, p.arc ? D(p.arc) : Math.PI*2); break;
      case 'tube': g = tubeGeo(p, hi); break;
      case 'box': g = new THREE.BoxGeometry(s[0], s[1] ?? s[0], s[2] ?? s[0], Math.round(8*hi*hi), Math.round(8*hi*hi), Math.round(8*hi*hi)); break;
      case 'lathe': g = new THREE.LatheGeometry(latheProf(p).map(([r, y]) => V2(r, y)), Math.round(64*hi)); break;
      case 'extrude': { const sh = shapeOf(p), d = p.depth || .15; g = new THREE.ExtrudeGeometry(sh, {depth:d, bevelEnabled:true, bevelThickness:d*.35, bevelSize:Math.min(d*.3, .05), bevelSegments:4, curveSegments:32}); g.translate(0, 0, -d/2); break; }
      default: g = new THREE.SphereGeometry(1, 48*hi, 36*hi); g.scale(s[0], s[1] ?? s[0], s[2] ?? s[0]); }
    const lump = p.lump ?? .006; if (lump) lumpy(g, lump, 3 + (p._i || 0)); smoothN(g);
    if (p.scale) { g.scale(...p.scale); g.computeVertexNormals(); smoothN(g); }
    return g; }
  // 封在裡面的面（杯子內壁、杯底）：往外打幾條線，大多撞到自己 → 毛不長在這裡
  function splitInside(m, solids){ const g = m.geometry, P = g.attributes.position, N = g.attributes.normal, ray = new THREE.Raycaster(), a = new THREE.Vector3(), n = new THREE.Vector3(), d = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3();
    const r = rnd(99), dirs = []; for (let i = 0; i < 8; i++){ dirs.push([r()*2 - 1, r()*2 - 1, r()*2 - 1]); }
    const nm = new THREE.Matrix3().getNormalMatrix(m.matrixWorld), inside = [];
    for (let i = 0; i < P.count; i += 3){ a.set(0, 0, 0); n.set(0, 0, 0); for (let j = 0; j < 3; j++){ a.add(t.fromBufferAttribute(P, i + j)); n.add(b.fromBufferAttribute(N, i + j)); } a.multiplyScalar(1/3).applyMatrix4(m.matrixWorld); n.applyMatrix3(nm).normalize();
      let hit = 0, miss = 0; for (const q of dirs){ d.set(...q).multiplyScalar(.75).add(n).normalize(); ray.set(t.copy(a).addScaledVector(n, .004), d); ray.far = 4; if (ray.intersectObjects(solids, false).length) hit++; else if (++miss > 2) break; }
      inside.push(hit >= 6); }
    if (!inside.some(Boolean)) return null;
    const pick = want => { const out = new THREE.BufferGeometry(), keys = Object.keys(g.attributes);
      keys.forEach(k => { const A = g.attributes[k], it = A.itemSize, arr = []; for (let i = 0; i < P.count; i += 3) if (inside[i/3] === want) for (let j = 0; j < 3*it; j++) arr.push(A.array[i*it + j]); out.setAttribute(k, new THREE.BufferAttribute(new Float32Array(arr), it)); }); return out; };
    const inG = pick(true); m.geometry = pick(false); const im = new THREE.Mesh(inG, m.material); im.position.copy(m.position); im.quaternion.copy(m.quaternion); im.scale.copy(m.scale); im.castShadow = im.receiveShadow = true; return im; }
  // 拼：parts → 一個 group（自己寫 JS 的物件也能叫：const {obj, h} = buildParts(parts, {material, color})）
  // ---- 花紋：agent 自己畫一張 SVG，引擎照材質的做法把它「做進去」，不是貼紙 ----
  // 零件上寫 pattern: {svg:"<svg…>", ink:"#f6efe2", band:[y0, y1], repeat:5}
  //   轉一圈（lathe）和球（sphere）：band 是從哪個高度到哪個高度圍一圈，repeat 是一圈重複幾次
  //   壓剪影（extrude）：at:[x, y] 中心、size:[寬, 高]，畫在正面（不寫就放在中間）
  // 羊毛氈＝戳進去的（邊緣纖維交錯）、黏土＝釉下彩（滲一點、微微凸起）、針織＝照織圖排針（圖要畫粗一點，細線會被吃掉）、
  // 木頭＝燒出來的、小玩偶＝繡上去的。毛絨還不支援花紋（之後走染毛）。
  const mixC = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
  const lightOf = c => { const h = {}; new THREE.Color(c).getHSL(h); return h.l; };
  const fcols = c => [mixC(c, '#ffffff', .14), mixC(c, '#1a1410', .12), mixC(c, '#1a1410', .22), mixC(c, '#ffffff', .26), mixC(c, '#f6f3ee', lightOf(c) > .7 ? 1 : .55), mixC(c, '#ffffff', .05)];
  function fiber(g, x, y, l, a, col, alpha, lw){ g.strokeStyle = col; g.globalAlpha = alpha; g.lineWidth = lw; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 1)*l*.5, y + Math.sin(a + 1)*l*.5, x + Math.cos(a)*l, y + Math.sin(a)*l); g.stroke(); }
  // 羊毛氈的雜色（同羊毛氈材質的配方），左右接得起來
  function heather(g, w, h, base, seed, k){ const r = rnd(seed), cs = fcols(base), wrapX = (x, m, f) => { f(x); if (x < m) f(x + w); if (x > w - m) f(x - w); }; g.globalAlpha = 1; g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 300*k; i++){ const x0 = r()*w, y = r()*h, rr = 20 + r()*60, c = cs[r()*4 | 0]; wrapX(x0, rr, x => { const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, c + '66'); gr.addColorStop(1, c + '00'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr*2, rr*2); }); }
    for (let i = 0; i < 14000*k; i++){ const x0 = r()*w, y = r()*h, l = 6 + r()*22, a = r()*Math.PI*2, c = cs[r() < .08 ? 4 : r()*6 | 0], al = .25 + r()*.45, lw = .6 + r()*1.1; wrapX(x0, 30, x => fiber(g, x, y, l, a, c, al, lw)); } g.globalAlpha = 1; }
  // 每個零件自己的一張展開圖：u 繞一圈、v 沿著側面（壓剪影就是正面平鋪），量出它在盒子裡有多大
  function atlasOf(p, geo){ const P = geo.attributes.position, uv = geo.attributes.uv;
    if (p.shape === 'lathe'){ const prof = latheProf(p), n = prof.length, cum = [0];
      for (let i = 1; i < n; i++) cum.push(cum[i - 1] + Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1])); const T = cum[n - 1] || 1;
      for (let i = 0; i < uv.count; i++) uv.setY(i, cum[i % n]/T);
      const maxR = Math.max(...prof.map(q => q[0]));
      // 高度 y 在最外面那一面的位置（杯子外壁，不是內壁）
      const ys = prof.map(q => q[1]), yMin = Math.min(...ys), yMax = Math.max(...ys);
      const vAt = y => { y = Math.max(yMin + 1e-4, Math.min(yMax - 1e-4, y)); let best = null; for (let i = 1; i < n; i++){ const [r0, y0] = prof[i - 1], [r1, y1] = prof[i]; if ((y - y0)*(y - y1) > 0 || y0 === y1) continue; const t = (y - y0)/(y1 - y0), r = r0 + (r1 - r0)*t; if (!best || r > best.r) best = {r, v:(cum[i - 1] + (cum[i] - cum[i - 1])*t)/T}; } return best ? best.v : y/T; };
      return {Wu:2*Math.PI*maxR, Hu:T, band:(y0, y1) => [1 - vAt(y1), vAt(y1) - vAt(y0)], wrap:true}; }
    if (!p.shape || p.shape === 'sphere'){ const s = p.size || [.5, .5, .5], ry = s[1] ?? s[0], rx = Math.max(s[0], s[2] ?? s[0]), v = y => Math.acos(Math.max(-1, Math.min(1, y/ry)))/Math.PI;
      return {Wu:2*Math.PI*rx, Hu:Math.PI*ry, band:(y0, y1) => [v(y1), v(y0) - v(y1)], wrap:true}; }
    if (p.shape === 'extrude'){ geo.computeBoundingBox(); const b = geo.boundingBox, w = b.max.x - b.min.x || 1, h = b.max.y - b.min.y || 1;
      // 花只畫在正面：圖集最下面留一條空白，背面和側邊都貼到那條上（別針那面才是素的）
      const N = geo.getAttribute('normal'), F = .94;
      for (let i = 0; i < P.count; i++){ const u = (P.getX(i) - b.min.x)/w; if (N && N.getZ(i) < .3) uv.setXY(i, u, .03); else uv.setXY(i, u, 1 - F + F*(P.getY(i) - b.min.y)/h); }
      return {Wu:w, Hu:h/F, rect:(at, size) => { const sz = size || [w*.7, h*.7], c = at || [(b.min.x + b.max.x)/2, (b.min.y + b.max.y)/2]; return [(c[0] - sz[0]/2 - b.min.x)/w, F*(b.max.y - c[1] - sz[1]/2)/h, sz[0]/w, F*sz[1]/h]; }}; }
    return null; }
  const ST = .05, RW = .042;
  function knitPaint(c, bump, mask, base, ink, Wu, Hu){ const W = c.width, H = c.height, g = c.getContext('2d'), bg = bump.getContext('2d'), COLS = Math.max(6, Math.round(Wu/ST)), ROWS = Math.max(4, Math.round(Hu/RW)), cw = W/COLS, ch = H/ROWS, r = rnd(5);
    // 每一針看它那一格被圖蓋住多少，過半就換顏色（像照著織圖排針）
    const md = mask ? (() => { const s = document.createElement('canvas'); s.width = COLS; s.height = ROWS; const sg = s.getContext('2d'); sg.imageSmoothingQuality = 'high'; sg.drawImage(mask, 0, 0, COLS, ROWS); return sg.getImageData(0, 0, COLS, ROWS).data; })() : null;
    const S = C => new THREE.Color(C).convertLinearToSRGB(), Bs = S(base), Is = S(ink || base), lit = (C, l) => `rgb(${Math.min(255, C.r*255*l) | 0},${Math.min(255, C.g*255*l) | 0},${Math.min(255, C.b*255*l) | 0})`;
    g.fillStyle = lit(Bs, .55); g.fillRect(0, 0, W, H); bg.fillStyle = '#262626'; bg.fillRect(0, 0, W, H);
    for (let row = -1; row <= ROWS; row++) for (let col = 0; col < COLS; col++){ const x0 = col*cw, y0 = row*ch, rr = Math.max(0, Math.min(ROWS - 1, row)), on = md && md[(rr*COLS + col)*4 + 3] > 105, C = on ? Is : Bs, l = 1 + (r() - .5)*.08;
      for (const sd of [-1, 1]){ const cx = x0 + cw*(.5 + sd*.21), cy = y0 + ch*.5;
        const gr = g.createRadialGradient(cx - sd*1.5, cy - 3, 1, cx, cy, ch*.7); gr.addColorStop(0, lit(C, 1.18*l)); gr.addColorStop(.65, lit(C, l)); gr.addColorStop(1, lit(C, .73)); g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy, cw*.27, ch*.7, sd*.42, 0, 7); g.fill();
        const gb = bg.createRadialGradient(cx - sd*1.5, cy - 3, 1, cx, cy, ch*.7); gb.addColorStop(0, '#f0f0f0'); gb.addColorStop(.7, '#8a8a8a'); gb.addColorStop(1, '#4a4a4a'); bg.fillStyle = gb; bg.beginPath(); bg.ellipse(cx, cy, cw*.27, ch*.7, sd*.42, 0, 7); bg.fill(); } } }
  // 顏料／燒痕／繡線：照遮罩一個像素一個像素混進去（kind 決定顏色怎麼混、凸還是凹）
  function blendInk(c, b, mask, ink, k){ const W = c.width, H = c.height, g = c.getContext('2d'), soft = document.createElement('canvas'); soft.width = W; soft.height = H; const sg = soft.getContext('2d'); sg.filter = `blur(${k.blur}px)`; sg.drawImage(mask, 0, 0);
    const A = sg.getImageData(0, 0, W, H).data, M = g.getImageData(0, 0, W, H), m = M.data, I = new THREE.Color(ink).convertLinearToSRGB(), r = rnd(9), bg = b && b.getContext('2d'), Bm = bg && bg.getImageData(0, 0, W, H), bb = Bm && Bm.data; let tone = 1;
    // 陶瓷的釉下彩：輪廓是刻進去的一圈細線，釉積在線裡，顏色深一點
    let O = null; if (k.outline){ const o2 = document.createElement('canvas'); o2.width = W; o2.height = H; const og = o2.getContext('2d'); og.filter = 'blur(3.5px)'; og.drawImage(mask, 0, 0); O = og.getImageData(0, 0, W, H).data; }
    const ID = new THREE.Color(ink).lerp(new THREE.Color('#2a3a48'), .55).convertLinearToSRGB();
    for (let p = 0; p < W*H; p++){ const a = A[p*4 + 3]/255;
      if (O){ const e = Math.max(0, O[p*4 + 3]/255 - a)*2.2; if (e > .01){ const q = Math.min(1, e)*.35; m[p*4] += (ID.r*255 - m[p*4])*q; m[p*4 + 1] += (ID.g*255 - m[p*4 + 1])*q; m[p*4 + 2] += (ID.b*255 - m[p*4 + 2])*q; if (bb) bb[p*4] = bb[p*4 + 1] = bb[p*4 + 2] = bb[p*4] - 70*Math.min(1, e); } }
      if (!a) continue; if ((p & 63) === 0) tone = .94 + r()*.1; const q = a*k.amt;
      if (k.burn){ m[p*4] *= 1 - q*.62; m[p*4 + 1] *= 1 - q*.68; m[p*4 + 2] *= 1 - q*.72; }
      else { m[p*4] += (Math.min(255, I.r*255*tone) - m[p*4])*q; m[p*4 + 1] += (Math.min(255, I.g*255*tone) - m[p*4 + 1])*q; m[p*4 + 2] += (Math.min(255, I.b*255*tone) - m[p*4 + 2])*q; }
      if (bb) bb[p*4] = bb[p*4 + 1] = bb[p*4 + 2] = bb[p*4] + (k.height - bb[p*4])*a*.6; }
    g.putImageData(M, 0, 0); if (bg) bg.putImageData(Bm, 0, 0); }
  function feltInk(c, mask, base, ink){ const W = c.width, H = c.height, g = c.getContext('2d'), p = document.createElement('canvas'); p.width = W; p.height = H; const pg = p.getContext('2d');
    heather(pg, W, H, ink, 1301, W*H/(1024*512)*1.2); pg.globalCompositeOperation = 'destination-in'; pg.drawImage(mask, 0, 0); g.drawImage(p, 0, 0);
    // 邊緣：兩種顏色的纖維互相跨過去，像戳針戳進去的
    const md = mask.getContext('2d').getImageData(0, 0, W, H).data, r = rnd(77), cb = fcols(base), ci = fcols(ink), at = (x, y) => md[((y | 0)*W + (x | 0))*4 + 3] > 100;
    for (let i = 0; i < W*H/90; i++){ const x = 4 + r()*(W - 8), y = 4 + r()*(H - 8), a = r()*Math.PI*2, l = 6 + r()*14, x2 = x + Math.cos(a)*l*.7, y2 = y + Math.sin(a)*l*.7; if (x2 < 0 || y2 < 0 || x2 >= W || y2 >= H) continue;
      const A = at(x, y); if (A === at(x2, y2)) continue; fiber(g, x, y, l, a, A ? ci[r()*5 | 0] : cb[r()*5 | 0], .45 + r()*.4, .7 + r()*.9); } g.globalAlpha = 1; }
  const mkTex = (c, data) => { const t = new THREE.CanvasTexture(c); t.colorSpace = data ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  // ---- 皮革（設計：octo）：荔枝紋顆粒（中心亮、邊緣暗的細胞格）＋毛孔＋斑駁＋摺痕，油光靠 clearcoat。只給底色，深淺都用透明疊色 ----
  const leatherMaps = (col, seed) => { const S = 512, r = rnd(seed*5 + 3), cv = canvas(S, S), bv = canvas(S, S), g = cv.getContext('2d'), b = bv.getContext('2d');
    g.fillStyle = col; g.fillRect(0, 0, S, S); b.fillStyle = '#8c8c8c'; b.fillRect(0, 0, S, S);
    for (let i = 0; i < 46; i++){ const x = r()*S, y = r()*S, rr = 40 + r()*130, gr = g.createRadialGradient(x, y, 0, x, y, rr);
      gr.addColorStop(0, r() < .5 ? 'rgba(45,26,12,.11)' : 'rgba(255,236,210,.08)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr*2, rr*2); }
    const cell = (x, y, rad, tone) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]){ const X = x + dx, Y = y + dy;
      let gr = g.createRadialGradient(X - rad*.3, Y - rad*.3, rad*.1, X, Y, rad);
      gr.addColorStop(0, `rgba(255,240,218,${.14*tone})`); gr.addColorStop(.65, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(42,24,11,${.20*tone})`);
      g.fillStyle = gr; g.beginPath(); g.arc(X, Y, rad, 0, 6.3); g.fill();
      gr = b.createRadialGradient(X, Y, rad*.1, X, Y, rad); gr.addColorStop(0, '#c2c2c2'); gr.addColorStop(.7, '#8c8c8c'); gr.addColorStop(1, '#565656');
      b.fillStyle = gr; b.beginPath(); b.arc(X, Y, rad, 0, 6.3); b.fill(); } };
    for (let gy = 0; gy < S; gy += 25) for (let gx = 0; gx < S; gx += 25) cell(gx + 12 + (r() - .5)*15, gy + 12 + (r() - .5)*15, 12 + r()*8, .75 + r()*.5);
    for (let i = 0; i < 20000; i++){ const x = r()*S, y = r()*S; g.fillStyle = r() < .55 ? 'rgba(42,24,11,.17)' : 'rgba(255,238,214,.10)'; g.fillRect(x, y, 1 + r()*1.5, 1 + r()*1.1);
      if (i % 2){ b.fillStyle = 'rgba(40,40,40,.35)'; b.fillRect(x, y, 1.2, 1); } }
    g.lineCap = b.lineCap = 'round';
    for (let i = 0; i < 18; i++){ const x = r()*S, y = r()*S, a = r()*6.3, l = 30 + r()*100, cx = x + Math.cos(a)*l*.5, cy = y + Math.sin(a)*l*.5 + (r() - .5)*16, ex = x + Math.cos(a)*l, ey = y + Math.sin(a)*l;
      g.strokeStyle = 'rgba(45,26,12,.12)'; g.lineWidth = .8 + r(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(cx, cy, ex, ey); g.stroke();
      g.strokeStyle = 'rgba(255,242,222,.07)'; g.beginPath(); g.moveTo(x, y + 1.6); g.quadraticCurveTo(cx, cy + 1.6, ex, ey + 1.6); g.stroke();
      b.strokeStyle = 'rgba(50,50,50,.4)'; b.lineWidth = 1.2; b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(cx, cy, ex, ey); b.stroke(); }
    return {map:mkTex(cv), bump:mkTex(bv, true)}; };
  WEARS.leather = (c, s) => { const t = leatherMaps(c, s); return {mat:new THREE.MeshPhysicalMaterial({color:'#ffffff', map:t.map, bumpMap:t.bump, bumpScale:.9, roughness:.54, metalness:0, clearcoat:.22, clearcoatRoughness:.42, sheen:.28, sheenColor:new THREE.Color(c).lerp(new THREE.Color('#ffffff'), .4), sheenRoughness:.65, envMap:softEnv(), envMapIntensity:.35}), uv:[1.7, 1.7]}; };
  // ---- 麂皮（設計：octo）：翻毛的絨面，霧的，一塊塊順毛逆毛的深淺，sheen 讓轉的時候顏色跟著變 ----
  const suedeTex = (col, seed) => { const S = 512, r = rnd(seed*7 + 17), cv = canvas(S, S), g = cv.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, S, S);
    const blot = (x, y, rr, dark) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]){ const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rr); gr.addColorStop(0, dark ? 'rgba(40,22,10,.22)' : 'rgba(255,235,205,.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x + dx - rr, y + dy - rr, rr*2, rr*2); } };
    for (let i = 0; i < 130; i++) blot(r()*S, r()*S, 20 + r()*70, r() < .5);
    g.lineCap = 'round'; for (let i = 0; i < 30; i++){ const x = r()*S, y = r()*S, l = 30 + r()*70, dy = (r() - .5)*30; g.strokeStyle = r() < .5 ? `rgba(40,22,10,${.05 + r()*.06})` : `rgba(255,235,205,${.04 + r()*.06})`; g.lineWidth = 8 + r()*16;
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]){ g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(x + ox + l, y + oy + dy); g.stroke(); } }
    for (let i = 0; i < 36000; i++){ g.fillStyle = r() < .5 ? `rgba(35,20,10,${.1 + r()*.15})` : `rgba(255,238,210,${.07 + r()*.11})`; g.fillRect(r()*S, r()*S, 1, 1 + r()*2); }
    return mkTex(cv); };
  const suedeBump = canvasTex(256, 256, (g, w, h) => { const r = rnd(18); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 24000; i++){ const v = 90 + r()*80; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(r()*w, r()*h, 1, 1 + r()*2); } }, null, true);
  // 大塊的麂皮：絨面的樣子靠「邊上亮一層」（毛尖在斜看的地方反光）＋手指順毛刷過的深淺道子，不靠顏色噪點
  const suedeBrush = (cv, seed) => { const S = cv.width, g = cv.getContext('2d'), r = rnd(seed*11 + 5), tmp = canvas(S, S), t = tmp.getContext('2d'); t.lineCap = 'round';
    for (let i = 0; i < 16; i++){ const x = r()*S, y = r()*S, a = r()*6.283, l = 80 + r()*160, w = 30 + r()*60, dark = r() < .5; t.strokeStyle = dark ? 'rgba(30,16,6,.16)' : 'rgba(255,240,215,.13)'; t.lineWidth = w;
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]){ t.beginPath(); t.moveTo(x + ox, y + oy); t.quadraticCurveTo(x + ox + Math.cos(a)*l*.5 + (r() - .5)*40, y + oy + Math.sin(a)*l*.5 + (r() - .5)*40, x + ox + Math.cos(a)*l, y + oy + Math.sin(a)*l); t.stroke(); } }
    g.filter = 'blur(14px)'; g.drawImage(tmp, 0, 0); g.filter = 'none'; };
  const napRim = (mat, col) => { const c0 = new THREE.Color(col), L = c0.clone().multiplyScalar(1.75).lerp(new THREE.Color('#fff1dd'), .12 + .2*(1 - c0.getHSL({}).l)); mat.onBeforeCompile = sh => { sh.uniforms.uNap = {value:L};
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uNap;').replace('#include <dithering_fragment>', 'float nr = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.2); gl_FragColor.rgb = mix(gl_FragColor.rgb, min(uNap, vec3(1.0))*(0.55 + 0.45*dot(gl_FragColor.rgb, vec3(.6))), nr*0.5);\n#include <dithering_fragment>'); };
    mat.customProgramCacheKey = () => 'nap'; return mat; };
  WEARS.suede = (c, s) => { const map = suedeTex(c, s); suedeBrush(map.image, s); map.needsUpdate = true;
    return {mat:napRim(new THREE.MeshPhysicalMaterial({map, bumpMap:suedeBump, bumpScale:1.6, roughness:1, sheen:1, sheenColor:new THREE.Color(c).multiplyScalar(1.5).lerp(new THREE.Color('#fff4e6'), .15), sheenRoughness:.5}), c), uv:[1.4, 1.4]}; };
  // ---- 共用的 3D 噪點（shader 裡用，不靠 UV，什麼形狀都接得起來）----
  const GLSL_NOISE = `float h31(vec3 p){ p = fract(p*.3183099 + .1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x + p.y + p.z)); }
float vn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0 - 2.0*f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ return vn(p)*.5 + vn(p*2.03 + 7.1)*.28 + vn(p*4.1 + 3.3)*.15 + vn(p*8.3)*.07; }`;
  const objPos = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;\n' + GLSL_NOISE); };
  // ---- 木雕（設計：octo）：整塊木頭用刀削出來，一刀一個平面，每個刻面受光不同；年輪是立體的，邊上被摸得暗一點 ----
  WEARS.carved = (c, s) => { const L = new THREE.Color(c), Dk = L.clone().multiply(new THREE.Color(.62/.84, .43/.66, .25/.44)), so = (s % 97)*.37;
    const m = new THREE.MeshStandardMaterial({color:'#ffffff', roughness:.72});
    m.onBeforeCompile = sh => { objPos(sh); sh.uniforms.uL = {value:L}; sh.uniforms.uD = {value:Dk};
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uL; uniform vec3 uD;').replace('#include <map_fragment>', `
        vec3 q = vOP + vec3(.35 + ${so.toFixed(2)}, 0., -.2);
        float rr = length(q.xz*vec2(1., .85))*7.5 + vn(q*vec3(2., .6, 2.))*1.6 + sin(q.y*1.7)*.4;
        float ring = smoothstep(0., .35, abs(fract(rr) - .5)*2.);
        float streak = vn(q*vec3(30., 2.5, 30.))*.5 + vn(q*vec3(70., 6., 70.))*.5;
        diffuseColor.rgb *= mix(uD, uL, ring*.75 + .25)*(.9 + streak*.18);`)
        .replace('#include <dithering_fragment>', 'float rim = 1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))); gl_FragColor.rgb *= mix(1.08, .82, smoothstep(.2, .9, rim));\n#include <dithering_fragment>'); };
    m.customProgramCacheKey = () => 'carved' + so.toFixed(2); return {mat:m, uv:[1, 1], carve:true}; };
  // 削：隨機方向的平面一刀一刀切下去，切到的地方真的變平；最後拆成獨立三角形，每個刻面自己的法線
  // 規則的形狀（方塊、杯子、圓柱）削得整齊：方塊每條邊、每個角各倒一刀；轉一圈的東西一圈平均削成很多個直的面。圓圓的形狀（球、膠囊、捏在一起的）才隨機亂削
  function carveGeo(geo, seed, n, mode){ const r = rnd(seed*13 + 7), P = geo.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3(), N = new THREE.Vector3();
    geo.computeBoundingBox(); geo.boundingBox.getCenter(c);
    const planes = [];
    if (mode === 'box'){ for (const a of [[1,1,0],[1,-1,0],[-1,1,0],[-1,-1,0],[1,0,1],[1,0,-1],[-1,0,1],[-1,0,-1],[0,1,1],[0,1,-1],[0,-1,1],[0,-1,-1]]) planes.push([new THREE.Vector3(...a).normalize(), .9]);
      for (const x of [1, -1]) for (const y of [1, -1]) for (const z of [1, -1]) planes.push([new THREE.Vector3(x, y, z).normalize(), .86]); }
    else if (mode === 'lathe'){ const K = n || 14, ph = r()*6.283; for (let k = 0; k < K; k++){ const a = ph + k/K*6.283; planes.push([new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), Math.cos(Math.PI/K)*1.0]); } }
    else if (mode !== 'none') for (let k = 0; k < (n || 90); k++){ const z = r()*2 - 1, a = r()*6.283, q = Math.sqrt(1 - z*z); planes.push([new THREE.Vector3(q*Math.cos(a), z, q*Math.sin(a)), .9 + r()*.07]); }
    // 轉一圈的東西：每一層按自己的半徑削（杯口、杯腰一樣是平的直面），不是整件一刀
    if (mode === 'lathe'){ for (let i = 0; i < P.count; i++){ v.fromBufferAttribute(P, i); const rad = Math.hypot(v.x, v.z); if (rad < 1e-6) continue; let best = 1e9;
        for (const [Nn, f] of planes){ const t = (v.x*Nn.x + v.z*Nn.z)/rad; if (t > 1e-6) best = Math.min(best, f/t); } if (best < 1){ v.x *= best; v.z *= best; P.setXYZ(i, v.x, v.y, v.z); } } planes.length = 0; }
    for (const [Nv, f] of planes){ N.copy(Nv); let sup = -1e9;
      for (let i = 0; i < P.count; i++) sup = Math.max(sup, v.fromBufferAttribute(P, i).sub(c).dot(N)); const d = sup*f;
      for (let i = 0; i < P.count; i++){ v.fromBufferAttribute(P, i).sub(c); const t = v.dot(N); if (t > d){ v.addScaledVector(N, d - t).add(c); P.setXYZ(i, v.x, v.y, v.z); } } }
    const g = geo.index ? geo.toNonIndexed() : geo; g.computeVertexNormals(); return g; }
  // ---- 果凍（設計：octo）：會透光的果凍，裡面封著幾顆小氣泡；拿起來、點一下會 duang ----
  const JELLY = [];
  WEARS.jelly = (c, s) => { const base = new THREE.Color(c), m = new THREE.MeshPhysicalMaterial({color:base.clone(), roughness:.08, metalness:0, clearcoat:1, clearcoatRoughness:.06, specularIntensity:1,
      sheen:.3, sheenColor:base.clone().lerp(new THREE.Color('#ffffff'), .7), transparent:true, side:THREE.DoubleSide, depthWrite:false, envMap:softEnv(), envMapIntensity:.7});
    // 透光：正面看是淡淡一層，越斜越厚越濃；背面那層顏色深一點，像光在果凍裡走了一段
    m.onBeforeCompile = sh => { sh.uniforms.uJ = {value:base}; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uJ;').replace('#include <dithering_fragment>', `float fr = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 1.6);
      if (!gl_FrontFacing) gl_FragColor.rgb *= uJ*1.15; gl_FragColor.a = mix(.58, .93, fr);
#include <dithering_fragment>`); };
    m.customProgramCacheKey = () => 'jellyskin2'; return {mat:m, uv:[1, 1], jelly:true}; };
  // duang：壓扁、往外膨、上面晃（照 octo 的彈簧參數）。每件果凍東西一組彈簧，材質共用同一組 uniform
  function jellyfy(mat, H, y0, M){ const u = {uSq:{value:0}, uWx:{value:0}, uWz:{value:0}, uH:{value:H}, uY0:{value:y0}, uM:{value:M.clone()}, uMi:{value:M.clone().invert()}}, m = mat.clone(), prev = mat.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r); Object.assign(sh.uniforms, u); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uSq, uWx, uWz, uH, uY0; uniform mat4 uM, uMi;').replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec3 ip = (uM*vec4(transformed, 1.)).xyz; float hh = clamp((ip.y - uY0)/uH, 0., 1.); ip.y = uY0 + (ip.y - uY0)*(1. - uSq); ip.xz *= 1. + uSq*.65*(.35 + hh); ip.x += uWx*hh*hh*uH*.55; ip.z += uWz*hh*hh*uH*.55; transformed = (uMi*vec4(ip, 1.)).xyz; }`); };
    m.customProgramCacheKey = () => 'jelly'; return {m, u}; }
  window.__duang = (obj, power = 1) => { const r = Math.random()*6.283; JELLY.filter(j => { let o = j.root; while (o && o !== obj) o = o.parent; return !!o; }).forEach(j => { j.sqV += 7*power; j.wxV += Math.cos(r)*3*power; j.wzV += Math.sin(r)*3*power; j.live = 1; }); };
  window.__jellyTick = dt => { dt = Math.min(dt, .05); let any = false; JELLY.forEach(j => { if (!j.live) return; for (let k = 0; k < 2; k++){ const h = dt/2;
      j.sqV += (-170*j.sq - 5.5*j.sqV)*h; j.sq += j.sqV*h; j.wxV += (-120*j.wx - 4*j.wxV)*h; j.wx += j.wxV*h; j.wzV += (-120*j.wz - 4*j.wzV)*h; j.wz += j.wzV*h; }
    j.sq = Math.max(-.22, Math.min(.38, j.sq)); j.us.forEach(u => { u.uSq.value = j.sq; u.uWx.value = j.wx*.12; u.uWz.value = j.wz*.12; });
    if (Math.abs(j.sq) + Math.abs(j.sqV) + Math.abs(j.wx) + Math.abs(j.wxV) + Math.abs(j.wz) + Math.abs(j.wzV) < 1e-4) j.live = 0; else any = true; }); return any; };
  // 封在裡面的氣泡
  const bubbleMat = new THREE.MeshPhysicalMaterial({color:'#ffffff', roughness:0, clearcoat:1, transparent:true, opacity:.35, depthWrite:false, envMap:softEnv(), envMapIntensity:1});
  function jellyBubbles(m, seed){ const r = rnd(seed*7 + 3); m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, c = b.getCenter(new THREE.Vector3()), e = b.getSize(new THREE.Vector3()), R = Math.min(e.x, e.y, e.z);
    const n = Math.max(2, Math.round(9*Math.min(1, e.x*e.y*e.z/1.4))); for (let i = 0; i < n; i++){ const s = sphereShell(r), bb = new THREE.Mesh(new THREE.SphereGeometry(R*(.025 + r()*.045), 12, 8), bubbleMat);
      bb.position.set(c.x + s[0]*e.x*.3, c.y + s[1]*e.y*.3, c.z + s[2]*e.z*.3); bb.castShadow = false; m.add(bb); } }
  const sphereShell = r => { let x, y, z; do { x = r()*2 - 1; y = r()*2 - 1; z = r()*2 - 1; } while (x*x + y*y + z*z > 1); return [x, y, z]; };
  // ---- 琉璃（設計：octo）：兩種顏色像流水一樣混在一起，越厚的地方顏色越深，封著大大小小的氣泡，邊上暗、透光 ----
  const glassMat = (c, s, opt) => { const A = new THREE.Color(c), B = opt.second ? new THREE.Color(opt.second) : (() => { const h = {}; A.getHSL(h); return new THREE.Color().setHSL((h.h + .08) % 1, Math.min(1, h.s*1.05), Math.min(.85, h.l*1.12 + .05)); })();
    const m = new THREE.MeshStandardMaterial({color:'#ffffff', roughness:.08, metalness:0, transparent:true, side:THREE.DoubleSide, depthWrite:false, envMap:softEnv(), envMapIntensity:.6}), so = (s % 89)*.29;
    m.onBeforeCompile = sh => { objPos(sh); sh.uniforms.uA = {value:A}; sh.uniforms.uB = {value:B};
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uA; uniform vec3 uB; float gTh; float gBub;').replace('#include <map_fragment>', `
        vec3 q = vOP*2.2 + ${so.toFixed(2)};
        float flow = fbm(q + vec3(fbm(q*1.3)*1.8, 0., fbm(q*1.3 + 5.)*1.8));
        vec3 col = mix(uA, uB, smoothstep(.42, .78, flow)*${opt.dense ? '.72' : '.6'});
        gTh = .45 + .7*fbm(q*1.7 + 11.);
        col = pow(col, vec3(${opt.dense ? '.55' : '.45'} + gTh*.7));
        vec3 bq = vOP*7.0; vec3 bi = floor(bq), bf = fract(bq); float hb = h31(bi); gBub = 0.;
        if (hb < .45){ vec3 bc = vec3(h31(bi + 3.1), h31(bi + 5.7), h31(bi + 9.3))*.6 + .2; float br = .06 + .26*pow(h31(bi + 1.3), 4.); float d = length(bf - bc);
          float body = 1. - smoothstep(br*.85, br, d); float ring = smoothstep(br*.7, br*.92, d)*(1. - smoothstep(br*.92, br, d)); gBub = body; col = mix(col, col*1.3 + .03, body*.55) + ring*.18; }
        diffuseColor.rgb = col;`)
        .replace('#include <dithering_fragment>', `float fr = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.5); gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb*gl_FragColor.rgb, fr*.45);
          gl_FragColor.a = clamp(${opt.dense ? '.86 + gTh*.05 + fr*.08 - gBub*.06' : '.68 + gTh*.1 + fr*.2 - gBub*.12'}, 0., .97); if (!gl_FrontFacing) gl_FragColor.rgb *= .7;
#include <dithering_fragment>`); };
    m.customProgramCacheKey = () => 'glass' + (opt.dense ? 'd' : '') + so.toFixed(2); return m; };
  WEARS.glass = (c, s) => ({mat:glassMat(c, s, {}), uv:[1, 1], glass:true});
  // ---- 彩繪玻璃（設計：octo）：一塊一塊不同顏色的玻璃，用深色的鉛條拼起來，每塊中間亮邊上暗 ----
  WEARS.stained = (c, s) => { const A = new THREE.Color(c), h = {}; A.getHSL(h); const pal = [0, .06, -.07, .14, -.14, .3].map((dh, i) => new THREE.Color().setHSL((h.h + dh + 1) % 1, Math.min(1, h.s*(i % 2 ? .9 : 1.1)), Math.min(.85, Math.max(.2, h.l + (i % 3 - 1)*.12))));
    const m = new THREE.MeshStandardMaterial({color:'#ffffff', roughness:.1, transparent:true, side:THREE.DoubleSide, depthWrite:false, envMap:softEnv(), envMapIntensity:.6}), so = (s % 71)*.13;
    m.onBeforeCompile = sh => { objPos(sh); sh.uniforms.uP = {value:pal};
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPU;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvPU = uv;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uP[6]; varying vec2 vPU; float gLead;').replace('#include <map_fragment>', `
        vec2 cell = floor(vPU), f = fract(vPU); float e = min(min(f.x, 1. - f.x), min(f.y, 1. - f.y));
        int k = int(floor(h31(vec3(cell, ${so.toFixed(2)}))*6.)); vec3 col = uP[0];
        for (int i = 0; i < 6; i++) if (i == k) col = uP[i];
        col *= .82 + .3*fbm(vOP*6.);
        col *= mix(.75, 1., smoothstep(0., .45, e));
        gLead = 1. - smoothstep(.035, .055, e);
        diffuseColor.rgb = mix(col, vec3(.11, .1, .095), gLead);`)
        .replace('#include <dithering_fragment>', `float fr = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 3.); gl_FragColor.a = mix(mix(.6, .85, fr), 1., gLead); if (!gl_FrontFacing) gl_FragColor.rgb *= .75;
#include <dithering_fragment>`); };
    m.customProgramCacheKey = () => 'stained' + so.toFixed(2); return {mat:m, uv:[.5, .5], glass:true}; };
  // 一個零件專屬的衣服：底先畫好，SVG 載進來以後再把圖案做進去
  // 一段字畫成一張黑字透明底的圖（手寫字體，\n 換行），給花紋和刻字用
  function textImg(text, font){ const lines = String(text).split('\n'), fs = 120, f = `${fs}px ${font === 'latin' ? FONT_LAT : FONT_HAND}`, c0 = canvas(8, 8).getContext('2d'); c0.font = f;
    const w = Math.ceil(Math.max(...lines.map(l => c0.measureText(l).width))) + fs*.4, h = Math.ceil(lines.length*fs*1.25 + fs*.2), c = canvas(w, h), g = c.getContext('2d');
    g.font = f; g.fillStyle = '#000'; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, w/2, fs*.1 + fs*1.25*(i + .5))); return c; }
  // 刻字："engrave": "字" 或 {text, at:"bottom"|"back"|"top", size, color, font}：杯底、木牌背面、盒蓋上一小行刻進去的字
  //   顏色預設是零件本身的顏色壓深（像印章、刻刀刻出來的凹痕），字邊有一點高光和陰影
  function engrave(m, p, col){ const E = typeof p.engrave === 'string' ? {text:p.engrave} : p.engrave; if (!E || !E.text) return;
    const geo = m.geometry; geo.computeBoundingBox(); const b = geo.boundingBox, sz = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
    const at = E.at || (p.shape === 'extrude' ? 'back' : 'bottom'), im = textImg(E.text, E.font), ar = im.width/im.height;
    // 字要整個落在真正平的那一塊裡（杯底只量平的圈，不算往上彎的邊），再留一圈邊；預設佔那塊的六成
    const k = E.size ?? .6; let ww, dh;
    if (at === 'back' || p.shape === 'box' || p.shape === 'extrude'){ const side = at === 'back' ? [sz.x, sz.y] : [sz.x, sz.z]; ww = Math.min(side[0]*.8*k, side[1]*.8*k*ar); dh = ww/ar; }
    else { let fr; if (p.shape === 'lathe'){ const pr = latheProf(p), y0 = Math.min(...pr.map(q => q[1])), tip = at === 'top' ? Math.max(...pr.map(q => q[1])) : y0; fr = Math.max(0, ...pr.filter(q => Math.abs(q[1] - tip) < .004).map(q => q[0])); }
      else fr = Math.min(sz.x, sz.z)/2; if (fr < .05) fr = Math.min(sz.x, sz.z)*.25;
      const diag = 2*fr*.85*k; ww = diag*ar/Math.sqrt(1 + ar*ar); dh = ww/ar; }
    const P = 4, cv = canvas(im.width + P*2, im.height + P*2), g = cv.getContext('2d'), inkC = E.color || mixC(col, '#1a120c', lightOf(col) > .55 ? .5 : .35), tint = (cc, a) => { const t = canvas(cv.width, cv.height), tg = t.getContext('2d'); tg.drawImage(im, P, P); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = cc; tg.globalAlpha = a; tg.fillRect(0, 0, t.width, t.height); return t; };
    g.drawImage(tint('#ffffff', .5), 0, 2.5); g.drawImage(tint('#000000', .35), 0, -2); g.drawImage(tint(inkC, 1), 0, 0);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const dm = new THREE.MeshStandardMaterial({map:tex, transparent:true, roughness:.85, metalness:0, polygonOffset:true, polygonOffsetFactor:-2, depthWrite:false});
    const d = new THREE.Mesh(new THREE.PlaneGeometry(ww, dh), dm); d.userData.keep = true; d.castShadow = false;
    if (at === 'back'){ d.position.set(c.x, c.y, b.min.z - .0008); d.rotation.y = Math.PI; }
    else if (at === 'top'){ d.position.set(c.x, b.max.y + .002, c.z); d.rotation.x = -Math.PI/2; }
    else { d.position.set(c.x, b.min.y - .0008, c.z); d.rotation.x = Math.PI/2; }
    m.add(d); }
  function wearAtlas(name, col, seed, A, pat){ const W = Math.min(2048, Math.max(256, Math.round(A.Wu*420))), H = Math.min(2048, Math.max(128, Math.round(W*A.Hu/A.Wu))), c = canvas(W, H), ink = (pat && pat.ink) || (name === 'metal' ? mixC(col, '#2a2622', .65) : '#f6efe2');
    let w, bump = null;
    if (name === 'felt'){ heather(c.getContext('2d'), W, H, col, 1201 + seed, W*H/(1024*512)*1.8); const mat = CRITTER_MATS.felt.make(col, seed); mat.map = mkTex(c); const bm = mat.bumpMap.clone(); bm.repeat.set(A.Wu/3.2, A.Hu/1.6); bm.needsUpdate = true; mat.bumpMap = bm;
      w = {mat, dress:(m, p) => { const before = p.children.length; CRITTER_MATS.felt.dress(m, p, col); p.children.slice(before).forEach(s => { if (s.material && s.material.alphaMap) s.material.map = mat.map; }); }}; }
    else if (name === 'knit'){ bump = canvas(W, H); knitPaint(c, bump, null, col, ink, A.Wu, A.Hu);
      w = {mat:new THREE.MeshPhysicalMaterial({map:mkTex(c), bumpMap:mkTex(bump, true), bumpScale:3, roughness:.95, sheen:1, sheenRoughness:.55, sheenColor:new THREE.Color(col).lerp(new THREE.Color('#ffffff'), .5)})}; }
    else { const base = wear(name, col, seed); if (!base.mat.map || name === 'plush'){ return base; }
      // 底：材質原本那一小塊貼圖，按真實大小鋪滿這張展開圖（繞一圈的剛好整數格，正面才不會有一條接縫）
      const u = Array.isArray(base.uv) ? base.uv : [2, 2], tileOn = (cv, img) => { const g = cv.getContext('2d'), sx = W/(A.wrap ? Math.max(1, Math.round(A.Wu/u[0])) : A.Wu/u[0])/img.width, sy = H/A.Hu*u[1]/img.height; g.save(); g.scale(sx, sy); g.fillStyle = g.createPattern(img, 'repeat'); g.fillRect(0, 0, W/sx + 2, H/sy + 2); g.restore(); };
      tileOn(c, base.mat.map.image);
      const mat = name === 'ceramic' ? WEARS.ceramic(col, seed).mat : base.mat.clone(); mat.map = mkTex(c);
      if (name !== 'ceramic' && base.mat.bumpMap && base.mat.bumpMap.image && base.mat.bumpMap.image.getContext){ bump = canvas(W, H); tileOn(bump, base.mat.bumpMap.image); mat.bumpMap = mkTex(bump, true); }
      else if (mat.bumpMap){ const u0 = Array.isArray(base.uv) ? base.uv : [2, 2]; mat.bumpMap = mat.bumpMap.clone(); mat.bumpMap.repeat.set(Math.max(1, Math.round(A.Wu/u0[0])), A.Hu/u0[1]); mat.bumpMap.needsUpdate = true; }
      w = {mat, dress:base.dress, dip:base.dip}; }
    w.atlas = true; w.name = name; w.mat.userData.critMat = name; w.mat.userData.critCol = col;
    if (pat && (pat.svg || pat.text) && name !== 'plush'){ const im = pat.text ? textImg(pat.text, pat.font) : new Image(); const draw = () => { const mask = canvas(W, H), mg = mask.getContext('2d');
        if (pat.text){ // 字：照字本來的寬高比，不拉長；繞一圈的放在 around（0～1，預設正面），壓剪影的放進 at/size 那一格
          const ar = im.width/im.height; if (A.wrap){ const [t, h] = A.band(...(pat.band || [0, 1e9]).map(Number)), hh = h*H*.8, ww = Math.min(W*.9, ar*hh), hy = ww/ar, cx = (pat.around ?? .75)*W, n = Math.max(1, pat.repeat || 1);
            for (let k = 0; k < n; k++){ const x = ((cx + k*W/n) % W) - ww/2, y = t*H + (h*H - hy)/2; mg.drawImage(im, x, y, ww, hy); if (x < 0) mg.drawImage(im, x + W, y, ww, hy); if (x + ww > W) mg.drawImage(im, x - W, y, ww, hy); } }
          else { const [x, y, ww, hh] = A.rect(pat.at, pat.size), fw = Math.min(ww*W, ar*hh*H), fh = fw/ar; mg.drawImage(im, x*W + (ww*W - fw)/2, y*H + (hh*H - fh)/2, fw, fh); } }
        else if (A.wrap){ const [t, h] = A.band(...(pat.band || [0, 1e9]).map(Number)), n = Math.max(1, pat.repeat || 1), tw = W/n; for (let k = 0; k < n; k++) mg.drawImage(im, k*tw, t*H, tw, h*H); }
        else { const [x, y, ww, hh] = A.rect(pat.at, pat.size); mg.drawImage(im, x*W, y*H, ww*W, hh*H); }
        if (name === 'felt') feltInk(c, mask, col, ink);
        else if (name === 'knit') knitPaint(c, bump, mask, col, ink, A.Wu, A.Hu);
        else blendInk(c, bump, mask, ink, name === 'ceramic' ? {amt:.94, blur:1.8, height:150, outline:true} : name === 'wood' ? {burn:true, amt:.9, blur:1, height:90} : (name === 'leather' || name === 'suede') ? {burn:true, amt:.8, blur:1.1, height:40} : name === 'toy' ? {amt:.97, blur:.6, height:190} : name === 'metal' ? {amt:.75, blur:.7, height:40} : {amt:.94, blur:1.4, height:175});
        w.mat.map.needsUpdate = true; if (bump && w.mat.bumpMap && w.mat.bumpMap.image === bump) w.mat.bumpMap.needsUpdate = true; };
      if (pat.text) draw(); else { im.onload = draw; im.src = /^\s*</.test(pat.svg) ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(pat.svg) : pat.svg; } }
    return w; }
  // 針織沒有花紋也能穿：一塊一塊鋪的針目
  WEARS.knit = (c) => { const cv = canvas(512, 512), b = canvas(512, 512); knitPaint(cv, b, null, c, c, 512/420*2.4, 512/420*2.4); return {mat:new THREE.MeshPhysicalMaterial({map:mkTex(cv), bumpMap:mkTex(b, true), bumpScale:3, roughness:.95, sheen:1, sheenRoughness:.55, sheenColor:new THREE.Color(c).lerp(new THREE.Color('#ffffff'), .5)}), uv:[2.92, 2.92]}; };
  // ---- 十字繡（設計：octo）：壓剪影的正面一格一針繡滿，每一針是兩股扭在一起的鼓鼓的線，兩針交叉成 X；
  // 底色也一針一針繡滿，花紋照 SVG 自己的顏色排針；邊用一圈斜斜繞過去的線包起來；背面是毛氈。
  // 只能穿在 extrude 上。零件可寫 stitch（一格多大，預設 .08）、edge（包邊顏色）、back（背面毛氈顏色）
  let _thread = null, _aida = null, _edgeT = {}, _feltB = {};
  const threadTex = () => _thread || (_thread = canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, w, h);
    for (let k = -8; k < 16; k++){ g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, k*20); g.lineTo(w, k*20 + 34); g.stroke(); g.strokeStyle = 'rgba(90,90,90,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, k*20 + 9); g.lineTo(w, k*20 + 43); g.stroke(); } }));
  const aidaTex = () => _aida || (_aida = canvasTex(256, 256, (g, w, h) => { const r = rnd(3), n = 8, cp = w/n; g.fillStyle = '#e9ddc6'; g.fillRect(0, 0, w, h);
    for (let gy = 0; gy < n; gy++) for (let gx = 0; gx < n; gx++){ const v = r()*14 - 7, m = cp*.16; g.fillStyle = `rgb(${236 + v},${225 + v},${204 + v})`; g.beginPath(); g.roundRect(gx*cp + m, gy*cp + m, cp - 2*m, cp - 2*m, cp*.2); g.fill(); g.fillStyle = 'rgba(120,100,75,.55)'; g.beginPath(); g.arc(gx*cp, gy*cp, cp*.09, 0, 7); g.fill(); } }));
  const edgeTex = c => _edgeT[c] || (_edgeT[c] = canvasTex(256, 64, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h);
    for (let x = -h; x < w + h; x += 7){ g.strokeStyle = mixC(c, '#ffffff', .45) + '8c'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h*.7, h); g.stroke(); g.strokeStyle = mixC(c, '#000000', .45) + '80'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x + 3.5, 0); g.lineTo(x + 3.5 + h*.7, h); g.stroke(); } }));
  const feltBack = c => _feltB[c] || (_feltB[c] = canvasTex(256, 256, (g, w, h) => { const r = rnd(5); g.fillStyle = c; g.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++){ g.strokeStyle = r() < .5 ? mixC(c, '#3a2a1a', .3) + '2e' : mixC(c, '#ffffff', .4) + '40'; g.lineWidth = .6; const x = r()*w, y = r()*h, a = r()*6.3, l = 2 + r()*6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a)*l, y + Math.sin(a)*l); g.stroke(); } }, [3, 3]));
  WEARS.crossstitch = (c) => ({mat:new THREE.MeshStandardMaterial({map:aidaTex(), color:c, roughness:.95}), uv:[.64, .64]});
  function crossStitch(m, p, col){ const sh = shapeOf(p), d = p.depth || .15, bt = d*.35, bs = Math.min(d*.3, .05), zf = d/2 + bt, P = p.stitch || .08;
    m.material = [new THREE.MeshStandardMaterial({map:feltBack(p.back || '#d9cdb6'), roughness:1}), new THREE.MeshStandardMaterial({color:p.edge || mixC(col, '#3a2440', .45), roughness:.8})];
    // 哪些格子在形狀裡（挖的洞不算），離邊留一點
    const dense = pts => { const out = []; for (let i = 0; i < pts.length; i++){ const a = pts[i], b = pts[(i + 1) % pts.length], n = Math.max(1, Math.ceil(a.distanceTo(b)/.03)); for (let k = 0; k < n; k++) out.push(a.clone().lerp(b, k/n)); } return out; };
    const clean = pts => pts.length > 1 && pts[0].distanceTo(pts[pts.length - 1]) < 1e-6 ? pts.slice(0, -1) : pts;
    const ext = dense(clean(sh.getPoints(48))), holes = sh.holes.map(h => dense(clean(h.getPoints(32)))), cv = document.createElement('canvas'), bb = new THREE.Box2().setFromPoints(ext), pad = P*.3;
    const inPoly = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++){ const a = pts[i], b = pts[j]; if ((a.y > y) !== (b.y > y) && x < (b.x - a.x)*(y - a.y)/(b.y - a.y) + a.x) c = !c; } return c; };
    const near = (pts, x, y) => { let md = 1e9; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++){ const a = pts[j], b = pts[i], dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((x - a.x)*dx + (y - a.y)*dy)/(dx*dx + dy*dy || 1))); md = Math.min(md, Math.hypot(a.x + dx*t - x, a.y + dy*t - y)); } return md; };
    // 格子置中；邊上的半格也繡（包邊會蓋住線頭），不然邊緣會露出一階一階的布
    const ox = bb.min.x + ((bb.max.x - bb.min.x) % P)/2, oy = bb.min.y + ((bb.max.y - bb.min.y) % P)/2, cells = [];
    for (let y = oy - P/2; y < bb.max.y + P; y += P) for (let x = ox - P/2; x < bb.max.x + P; x += P){
      const inE = inPoly(ext, x, y), dE = near(ext, x, y); if (!(inE ? true : dE < P*.12)) continue;
      if (holes.some(h => inPoly(h, x, y) || near(h, x, y) < P*.08)) continue; cells.push([x, y]); }
    const SL = P*Math.SQRT2*.95, SR = P*.3, sg = new THREE.CapsuleGeometry(SR, SL - 2*SR, 6, 10); sg.scale(1, 1, .55); sg.rotateZ(Math.PI/2);
    const tm = new THREE.MeshPhysicalMaterial({map:threadTex(), roughness:.42, sheen:1, sheenColor:'#ffffff', sheenRoughness:.35, bumpMap:threadTex(), bumpScale:1.2});
    const im = new THREE.InstancedMesh(sg, tm, cells.length*2); im.castShadow = im.receiveShadow = true;
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), C = new THREE.Color(), r = rnd(11), jit = [];
    cells.forEach(([x, y], i) => { for (const L of [0, 1]){ e.set(0, 0, (L ? -1 : 1)*Math.PI/4 + (r() - .5)*.08); q.setFromEuler(e); v.set(x + (r() - .5)*.006, y + (r() - .5)*.006, zf + SR*.45 + L*SR*.75); sc.set(1 + (r() - .5)*.06, 1, 1); M.compose(v, q, sc); im.setMatrixAt(i*2 + L, M); const j = (r() - .5)*.04; jit.push(j); C.set(col).offsetHSL(0, 0, j); im.setColorAt(i*2 + L, C); } });
    m.add(im);
    // 包邊：一圈斜繞的線，沿著外框（和洞）走
    const edgeR = zf + SR*1.7, tubeOf = pts => { const c = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(q.x, q.y, 0)), true, 'catmullrom', .1), L = c.getLength(), et = edgeTex(p.edge || mixC(col, '#3a2440', .45)).clone(); et.repeat.set(Math.round(L/.06), 1); et.needsUpdate = true;
      const tg = new THREE.TubeGeometry(c, Math.max(64, Math.round(L/.02)), edgeR, 14, true); tg.scale(1, 1, 1); const tmsh = new THREE.Mesh(tg, new THREE.MeshPhysicalMaterial({map:et, bumpMap:et, bumpScale:1.5, roughness:.5, sheen:1, sheenColor:mixC(p.edge || col, '#ffffff', .6), sheenRoughness:.4})); tmsh.castShadow = true; m.add(tmsh); };
    const off = (pts, k) => { const out = []; const n = pts.length; for (let i = 0; i < n; i++){ const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n], t = new THREE.Vector2(b.x - a.x, b.y - a.y).normalize(); out.push(new THREE.Vector2(pts[i].x + t.y*k, pts[i].y - t.x*k)); } return out; };
    const cw = THREE.ShapeUtils.isClockWise(ext); tubeOf(off(ext, (cw ? -1 : 1)*(bs*.2 + edgeR*.1))); holes.forEach(h => { const hc = THREE.ShapeUtils.isClockWise(h); tubeOf(off(h, (hc ? -1 : 1)*(bs*.2 + edgeR*.25))); });
    // 花紋：SVG 自己的顏色，一格一格看蓋住多少，過半就用那個顏色的線
    const pat = p.pattern; if (pat && pat.svg){ const img = new Image(); img.onload = () => { const w = bb.max.x - bb.min.x, h = bb.max.y - bb.min.y, cols = Math.round(w/P), rows = Math.round(h/P), c2 = document.createElement('canvas'); c2.width = cols; c2.height = rows; const g = c2.getContext('2d');
        const sz = pat.size || [w*.7, h*.7], ct = pat.at || [(bb.min.x + bb.max.x)/2, (bb.min.y + bb.max.y)/2]; g.drawImage(img, (ct[0] - sz[0]/2 - bb.min.x)/P, (bb.max.y - ct[1] - sz[1]/2)/P, sz[0]/P, sz[1]/P); const D = g.getImageData(0, 0, cols, rows).data;
        cells.forEach(([x, y], i) => { const cx = Math.min(cols - 1, Math.max(0, Math.floor((x - bb.min.x)/P))), cy = Math.min(rows - 1, Math.max(0, Math.floor((bb.max.y - y)/P))), o = (cy*cols + cx)*4; if (D[o + 3] < 128) return;
          const pc = pat.ink && pat.useInk ? new THREE.Color(pat.ink) : new THREE.Color().setRGB(D[o]/255, D[o + 1]/255, D[o + 2]/255, THREE.SRGBColorSpace);
          for (const L of [0, 1]){ C.copy(pc).offsetHSL(0, 0, jit[i*2 + L]); im.setColorAt(i*2 + L, C); } });
        im.instanceColor.needsUpdate = true; };
      img.src = /^\s*</.test(pat.svg) ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(pat.svg) : pat.svg; } }
  // ---- 緞面繡（設計：octo）：亞麻布上，用一根根平行的絲線把每一塊顏色鋪滿；線的方向橫過那一塊比較窄的方向（真的緞面繡就是這樣），
  // 太長的線拆成錯開的幾段；絲線有光澤；邊上一圈手縫的平針。花紋照 SVG 自己的顏色（可以多色），每一塊顏色自己決定線的方向。
  // 只能穿在 extrude 上，永遠是薄薄一片布。零件可寫 run（邊上平針的顏色，false 不要）
  let _silk = null; const linenMaps = {};
  const silkTex = () => _silk || (_silk = canvasTex(32, 128, (g, w, h) => { g.fillStyle = '#e0e0e0'; g.fillRect(0, 0, w, h); for (let k = -4; k < 12; k++){ g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, k*12); g.lineTo(w, k*12 + 20); g.stroke(); g.strokeStyle = 'rgba(110,110,110,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, k*12 + 6); g.lineTo(w, k*12 + 26); g.stroke(); } }));
  const linenTex = c => linenMaps[c] || (linenMaps[c] = canvasTex(512, 512, (g, w, h) => { const r = rnd(11); g.fillStyle = c; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4){ g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '0,0,0'},${.035 + r()*.06})`; g.fillRect(0, y, w, 2); }
    for (let x = 0; x < w; x += 4){ g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '0,0,0'},${.03 + r()*.05})`; g.fillRect(x, 0, 2, h); }
    for (let i = 0; i < 1200; i++){ g.fillStyle = r() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)'; g.fillRect(r()*w, r()*h, 2 + r()*8, 1.5); } }));
  WEARS.satin = (c) => ({mat:new THREE.MeshStandardMaterial({map:linenTex(c), roughness:.95, bumpMap:clayBump, bumpScale:.4}), uv:[.75, .75]});
  function satinStitch(m, p, col){ const sh = shapeOf(p), d = p.depth || .03, zf = d/2 + d*.35, TR = .0105, SP = TR*1.8, r = rnd(41), segs = [];
    const thread = (ax, ay, bx, by, c, z0, dome = .006) => { const L = Math.hypot(bx - ax, by - ay); if (L < .004) return; const k = Math.max(2, Math.ceil(L/.06)); let px = ax, py = ay, pz = z0 - .004;
      for (let j = 1; j <= k; j++){ const s = j/k, x = ax + (bx - ax)*s, y = ay + (by - ay)*s, z = z0 + dome*Math.sin(Math.PI*s) - (j === k ? .004 : 0); segs.push([px, py, pz, x, y, z, c]); px = x; py = y; pz = z; } };
    const flush = () => { if (!segs.length) return; const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(TR, TR, 1, 7, 1, false), new THREE.MeshPhysicalMaterial({map:silkTex(), roughness:.3, sheen:1, sheenColor:'#fff6e0', sheenRoughness:.25, clearcoat:.25, clearcoatRoughness:.4}), segs.length); im.castShadow = im.receiveShadow = true;
      const M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), dd = new THREE.Vector3(), mid = new THREE.Vector3(), sc = new THREE.Vector3();
      segs.forEach((s, i) => { a.set(s[0], s[1], s[2]); b.set(s[3], s[4], s[5]); dd.subVectors(b, a); const L = dd.length(); dd.normalize(); q.setFromUnitVectors(up, dd); mid.addVectors(a, b).multiplyScalar(.5); sc.set(1, L + TR*.5, 1); M.compose(mid, q, sc); im.setMatrixAt(i, M); im.setColorAt(i, s[6]); });
      m.add(im); segs.length = 0; };
    // 邊上一圈平針
    const ext = sh.getPoints(48); if (ext.length > 1 && ext[0].distanceTo(ext[ext.length - 1]) < 1e-6) ext.pop();
    if (p.run !== false){ const cw = THREE.ShapeUtils.isClockWise(ext), n = ext.length, ins = .07, path = ext.map((q, i) => { const a = ext[(i - 1 + n) % n], b = ext[(i + 1) % n], t = new THREE.Vector2(b.x - a.x, b.y - a.y).normalize(), k = cw ? ins : -ins; return new THREE.Vector2(q.x + t.y*k, q.y - t.x*k); });
      const rc = p.run || '#cfc6b4', run = .07, gap = .045; let acc = gap/2; for (let i = 0; i < n; i++){ const A = path[i], B = path[(i + 1) % n], L = A.distanceTo(B); let s0 = acc; while (s0 + run <= L){ thread(A.x + (B.x - A.x)*s0/L, A.y + (B.y - A.y)*s0/L, A.x + (B.x - A.x)*(s0 + run)/L, A.y + (B.y - A.y)*(s0 + run)/L, new THREE.Color(rc).offsetHSL(0, 0, (r() - .5)*.05), zf + TR*.45, .004); s0 += run + gap; } acc = Math.max(0, s0 - L); } }
    flush();
    const pat = p.pattern; if (!(pat && pat.svg)) return;
    const img = new Image(); img.onload = () => { const bb = new THREE.Box2().setFromPoints(ext), w = bb.max.x - bb.min.x, h = bb.max.y - bb.min.y, px = SP/2, cols = Math.ceil(w/px), rows = Math.ceil(h/px), cv = document.createElement('canvas'); cv.width = cols; cv.height = rows; const g = cv.getContext('2d');
      const sz = pat.size || [w*.7, h*.7], ct = pat.at || [(bb.min.x + bb.max.x)/2, (bb.min.y + bb.max.y)/2]; g.drawImage(img, (ct[0] - sz[0]/2 - bb.min.x)/px, (bb.max.y - ct[1] - sz[1]/2)/px, sz[0]/px, sz[1]/px); const D = g.getImageData(0, 0, cols, rows).data;
      // 顏色歸成幾種主要的（反鋸齒的邊色併回最近的那一種）
      const hist = new Map(); for (let i = 0; i < cols*rows; i++){ if (D[i*4 + 3] < 128) continue; const k = (D[i*4] >> 3) << 10 | (D[i*4 + 1] >> 3) << 5 | (D[i*4 + 2] >> 3); hist.set(k, (hist.get(k) || 0) + 1); }
      const tot = [...hist.values()].reduce((a, b) => a + b, 0), pal = [...hist.entries()].filter(([k, n]) => n > tot*.006).map(([k]) => [(k >> 10 & 31)*8 + 4, (k >> 5 & 31)*8 + 4, (k & 31)*8 + 4]);
      const lab = new Int32Array(cols*rows).fill(-1); for (let i = 0; i < cols*rows; i++){ if (D[i*4 + 3] < 128) continue; let best = 0, bd = 1e9; pal.forEach((c, j) => { const e = (c[0] - D[i*4])**2 + (c[1] - D[i*4 + 1])**2 + (c[2] - D[i*4 + 2])**2; if (e < bd){ bd = e; best = j; } }); lab[i] = best; }
      // 連在一起的同色一塊一塊分開
      const comp = new Int32Array(cols*rows).fill(-1), regions = []; for (let i = 0; i < cols*rows; i++){ if (lab[i] < 0 || comp[i] >= 0) continue; const id = regions.length, st = [i], pix = []; comp[i] = id;
        while (st.length){ const k = st.pop(), x = k % cols, y = (k/cols) | 0; pix.push(k); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= cols || Y >= rows) continue; const q = Y*cols + X; if (comp[q] < 0 && lab[q] === lab[i]){ comp[q] = id; st.push(q); } } }
        regions.push({c:pal[lab[i]], pix}); }
      const toX = i => bb.min.x + (i + .5)*px, toY = j => bb.max.y - (j + .5)*px, at = (x, y) => { const i = Math.floor((x - bb.min.x)/px), j = Math.floor((bb.max.y - y)/px); return i < 0 || j < 0 || i >= cols || j >= rows ? -1 : comp[j*cols + i]; };
      regions.forEach((R, id) => { if (R.pix.length < 3) return; let mx = 0, my = 0; for (const k of R.pix){ mx += toX(k % cols); my += toY((k/cols) | 0); } mx /= R.pix.length; my /= R.pix.length;
        let sxx = 0, syy = 0, sxy = 0; for (const k of R.pix){ const x = toX(k % cols) - mx, y = toY((k/cols) | 0) - my; sxx += x*x; syy += y*y; sxy += x*y; }
        // 長的方向；線橫過去（垂直長軸），像真的緞面繡
        const along = .5*Math.atan2(2*sxy, sxx - syy), ang = along + Math.PI/2 + (r() - .5)*.15, dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
        let lo = 1e9, hi = -1e9, tl = 1e9, th = -1e9; for (const k of R.pix){ const x = toX(k % cols), y = toY((k/cols) | 0), o = x*nx + y*ny, t = x*dx + y*dy; lo = Math.min(lo, o); hi = Math.max(hi, o); tl = Math.min(tl, t); th = Math.max(th, t); }
        const base = new THREE.Color().setRGB(R.c[0]/255, R.c[1]/255, R.c[2]/255, THREE.SRGBColorSpace), z0 = zf + TR*.45 + Math.min(id*.0004, .01), maxL = .32;
        let row = 0; for (let o = lo + SP*.5; o < hi; o += SP, row++){ const oo = o + (r() - .5)*SP*.06; let inRun = false, t0 = 0;
          for (let t = tl - px; t <= th + px; t += px*.5){ const inside = at(nx*oo + dx*t, ny*oo + dy*t) === id;
            if (inside && !inRun){ inRun = true; t0 = t; } else if (!inside && inRun){ inRun = false;
              // 太長就拆成錯開的幾段（長短針），不然一根線會鬆鬆垮垮
              const L = t - t0, n = Math.max(1, Math.ceil(L/maxL)), stag = (row % 2)*.5; let a = t0;
              for (let k = 0; k < n; k++){ const b = k === n - 1 ? t : t0 + L*(k + 1 - (k < n - 1 ? stag*.5 : 0))/n; const c = base.clone().offsetHSL(0, 0, (r() - .5)*.05); thread(nx*oo + dx*a, ny*oo + dy*a, nx*oo + dx*b, ny*oo + dy*b, c, z0); a = b; } } } } });
      flush(); };
    img.src = /^\s*</.test(pat.svg) ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(pat.svg) : pat.svg; }
  // ---- 別針（設計：octo）：扁東西背後加一根銀色橫別針，零件寫 "pin": true ----
  // 一片長條底板；左邊兩片立起的小鐵片夾一根鉚釘、針繞著它轉；右邊底座 + C 形鉤 + 外面一圈會轉的安全鎖 + 指甲推片
  const silver = new THREE.MeshPhysicalMaterial({color:'#e4e6ea', metalness:1, roughness:.16, clearcoat:.3});
  function barPin(){ const pin = new THREE.Group(), S = silver, add = (geo, x, y, z, f) => { const m = new THREE.Mesh(geo, S); m.position.set(x, y, z); if (f) f(m); m.castShadow = true; pin.add(m); return m; };
    add(new THREE.BoxGeometry(2.0, .2, .02), 0, 0, -.01);
    for (const dx of [-.06, .06]) add(new THREE.BoxGeometry(.025, .16, .12), -.9 + dx, .02, -.07);
    add(new THREE.CylinderGeometry(.022, .022, .17, 16), -.9, .05, -.1, m => m.rotation.z = Math.PI/2);
    for (const dx of [-.095, .095]) add(new THREE.SphereGeometry(.026, 12, 8), -.9 + dx, .05, -.1);
    add(new THREE.TorusGeometry(.034, .012, 10, 24), -.9, .05, -.1, m => m.rotation.y = Math.PI/2);
    const L = 1.78; add(new THREE.CylinderGeometry(.016, .016, L, 16), -.9 + L/2, .05, -.1, m => m.rotation.z = Math.PI/2);
    add(new THREE.ConeGeometry(.016, .07, 16), -.9 + L + .035, .05, -.1, m => m.rotation.z = -Math.PI/2);
    add(new THREE.BoxGeometry(.2, .2, .04), .86, 0, -.035);
    add(new THREE.TorusGeometry(.05, .02, 12, 28, Math.PI*1.4), .86, .05, -.1, m => { m.rotation.set(Math.PI*.15, Math.PI/2, 0); m.scale.set(1, 1, 1.6); });
    add(new THREE.TorusGeometry(.078, .016, 12, 30, Math.PI*1.1), .86, .05, -.1, m => m.rotation.set(Math.PI*.9, Math.PI/2, 0));
    add(new THREE.BoxGeometry(.04, .03, .08), .86, -.04, -.17, m => m.rotation.x = .5);
    return pin; }
  // 橫在背面正中間，長度跟著東西的寬度走（大約是寬度的 57%）
  function addPin(m){ const g = m.geometry; g.computeBoundingBox(); const b = g.boundingBox, w = b.max.x - b.min.x, pin = barPin(); if (!silver.envMap){ silver.envMap = softEnv(); silver.envMapIntensity = .85; silver.needsUpdate = true; } pin.scale.setScalar(w*.57/2); pin.position.set((b.min.x + b.max.x)/2, (b.min.y + b.max.y)/2, b.min.z); m.add(pin); }
  // ---- 旋鈕：任何一件衣服都可以再擰三下，湊出我們沒有的材質 ----
  // gloss 亮霧：0 完全吃光（粉筆、素坯），1 亮得像上了一層透明漆；不寫就是衣服自己的樣子
  // glow 透光：0 不透，1 光會鑽進去再從邊上透出來（蠟、果凍、玉、肥皂）
  // fuzz 毛量：只管羊毛氈、毛絨、小玩偶的毛長和密度，.5 是原本的樣子，0 剃光，1 加長（別的衣服沒有毛，寫了不理）
  const KN = ['gloss', 'glow', 'fuzz'], tuned = {};
  function knobsOf(p, o){ const k = {}; KN.forEach(n => { const v = p[n] ?? o[n]; if (typeof v === 'number') k[n] = Math.max(0, Math.min(1, v)); }); return k; }
  function tune(mat, k, col){ if (k.gloss === undefined && k.glow === undefined) return mat; const key = mat.uuid + JSON.stringify(k); if (tuned[key]) return tuned[key];
    let m = mat.clone(); m.onBeforeCompile = mat.onBeforeCompile; m.customProgramCacheKey = mat.customProgramCacheKey; m.userData = Object.assign({}, mat.userData);
    if (k.gloss !== undefined && m.isMeshStandardMaterial){ const g = k.gloss;
      if (g > .45 && !m.isMeshPhysicalMaterial){ const pm = new THREE.MeshPhysicalMaterial(); THREE.MeshStandardMaterial.prototype.copy.call(pm, m); pm.defines = {STANDARD:'', PHYSICAL:''}; pm.onBeforeCompile = m.onBeforeCompile; pm.customProgramCacheKey = m.customProgramCacheKey; pm.userData = m.userData; m = pm; }
      m.roughness = 1 - .88*g; if (m.isMeshPhysicalMaterial){ m.clearcoat = Math.max(0, (g - .45)*1.6); m.clearcoatRoughness = .5 - .42*g; }
      if (!m.envMap){ m.envMap = softEnv(); } m.envMapIntensity = .15 + .85*g; if (m.bumpMap) m.bumpScale *= 1 - .6*g; }
    if (k.glow && m.bumpMap) m.bumpScale *= 1 - .55*k.glow;
    if (k.glow !== undefined && k.glow > 0){ const t = k.glow.toFixed(3), prev = m.onBeforeCompile, pk = m.customProgramCacheKey;
      // 透光：背光的那面不會全黑（光從另一邊鑽過來），邊緣薄的地方亮起來，顏色更飽和一點
      // 光照包過明暗交界線（wrap），交界附近透出一圈更飽和的暖色，像光在裡面走了一段；邊緣薄的地方再亮一點；表面的凹凸也被光填平一點
      m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r);
        const lp = THREE.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;',
          `float rawNL = dot( geometryNormal, directLight.direction ); float wNL = clamp( ( rawNL + ${(k.glow*.9).toFixed(3)} ) / ${(1 + k.glow*.9).toFixed(3)}, 0.0, 1.0 );
           vec3 irradiance = wNL * directLight.color;
           float band = clamp( 1.0 - abs( rawNL - 0.05 ) * 2.2, 0.0, 1.0 ) * ${t};
           reflectedLight.directDiffuse += band * 0.9 * directLight.color * ( material.diffuseColor * material.diffuseColor * 1.8 + vec3(0.04, 0.0, 0.0) );`);
        sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_pars_fragment>', lp)
          .replace('#include <opaque_fragment>', `{ float gw = ${t}; vec3 vd = normalize(vViewPosition); float rim = pow(1.0 - clamp(abs(dot(normal, vd)), 0.0, 1.0), 2.5);
          vec3 deep = diffuseColor.rgb*diffuseColor.rgb*1.15; float lum = dot(outgoingLight, vec3(0.3, 0.59, 0.11)); outgoingLight = mix(outgoingLight, max(outgoingLight, deep*(0.35 + lum)), gw*0.7); outgoingLight += diffuseColor.rgb*diffuseColor.rgb*gw*(0.04 + 0.45*rim); }
#include <opaque_fragment>`); };
      m.customProgramCacheKey = () => (pk ? pk.call(m) : '') + 'glow' + t; }
    m.needsUpdate = true; return tuned[key] = m; }
  // 球的兩極：沿著一圈貼的貼圖到頂上會全部擠成一點（看起來像頂上捏了一個尖、或一圈放射紋）。
  // 黏土、木頭、陶瓷穿在球上時，改成從三個方向投影、按表面朝向柔柔地混在一起，沒有極點也沒有接縫
  const tri = {};
  function triplanar(mat, rep){ const key = mat.uuid + rep; if (tri[key]) return tri[key]; const m = mat.clone(), prev = mat.onBeforeCompile, pk = mat.customProgramCacheKey, S = (1/rep).toFixed(4);
    m.userData = Object.assign({}, mat.userData);
    m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP; varying vec3 vTN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTP = position; vTN = normal;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP; varying vec3 vTN;')
        .replace('#include <map_fragment>', `vec3 tw = pow(abs(normalize(vTN)), vec3(4.0)); tw /= (tw.x + tw.y + tw.z);
        vec4 tpc = texture2D(map, vTP.zy*${S})*tw.x + texture2D(map, vTP.xz*${S} + 0.37)*tw.y + texture2D(map, vTP.xy*${S} + 0.71)*tw.z; diffuseColor *= tpc;`); };
    m.customProgramCacheKey = () => (pk ? pk.call(m) : '') + 'tri' + S; m.needsUpdate = true; return tri[key] = m; }
  // 毛量：把衣服長出來的那幾層毛（跟本體一樣的形狀、往外推）推遠或拉近，毛束多一點或少一點
  function fuzzAfter(m, kids, f){ const s = Math.pow(f*2, 1.6), base = m.geometry.attributes.position;
    kids.forEach(c => { if (c.isInstancedMesh){ c.count = Math.min(c.count, Math.round(c.count*f*2)); if (!c.count) c.visible = false; return; }
      const P = c.geometry && c.geometry.attributes.position; if (!P || !c.material || !c.material.alphaMap) return; if (s < .04){ c.visible = false; return; }
      if (P.count !== base.count) return; for (let i = 0; i < P.count; i++) P.setXYZ(i, base.getX(i) + (P.getX(i) - base.getX(i))*s, base.getY(i) + (P.getY(i) - base.getY(i))*s, base.getZ(i) + (P.getZ(i) - base.getZ(i))*s);
      P.needsUpdate = true; c.geometry.computeBoundingSphere(); }); }
  // ---- 揉在一起用的距離場：每種積木一個「離表面多遠」的式子，再用平滑的最小值合起來，最後用 surface nets 撈出一整張皮 ----
  const SDF = {
    sphere:(q, s) => { const r = [s[0], s[1] ?? s[0], s[2] ?? s[0]], k0 = Math.hypot(q.x/r[0], q.y/r[1], q.z/r[2]); return (k0 - 1)*Math.min(...r); },
    capsule:(q, s) => { const L = (s[1] ?? s[0])/2, y = Math.max(-L, Math.min(L, q.y)); return Math.hypot(q.x, q.y - y, q.z) - s[0]; },
    cylinder:(q, s) => { const h = (s[1] ?? s[0]*2)/2, rt = s[0], rb = s[2] ?? s[0], t = Math.max(0, Math.min(1, q.y/(2*h) + .5)), r = rb + (rt - rb)*t, dx = Math.hypot(q.x, q.z) - r, dy = Math.abs(q.y) - h; return Math.min(Math.max(dx, dy), 0) + Math.hypot(Math.max(dx, 0), Math.max(dy, 0)); },
    cone:(q, s) => SDF.cylinder(q, [0.001, s[1] ?? s[0]*2, s[0]]),
    box:(q, s) => { const b = [s[0]/2, (s[1] ?? s[0])/2, (s[2] ?? s[0])/2], rr = Math.min(...b)*.25, dx = Math.abs(q.x) - b[0] + rr, dy = Math.abs(q.y) - b[1] + rr, dz = Math.abs(q.z) - b[2] + rr; return Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dy, dz), 0) - rr; },
    torus:(q, s) => Math.hypot(Math.hypot(q.x, q.y) - s[0], q.z) - (s[1] ?? s[0]*.3) };
  function fuseMeshes(F, k, seed){ const items = F.map(m => { m.updateMatrix(); const p = m.userData.part, sc = p.scale || [1, 1, 1];
      return {f:SDF[m.userData.shape || 'sphere'], s:p.size || [.5, .5, .5], inv:m.matrix.clone().invert(), off:m.userData.sdfOff || 0, sc, ms:Math.min(...sc)*Math.min(m.scale.x, m.scale.y, m.scale.z)}; });
    const box = new THREE.Box3(); F.forEach(m => { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrix)); }); box.expandByScalar(k + .04);
    const size = box.getSize(new THREE.Vector3()), cs = Math.max(size.x, size.y, size.z)/64, nx = Math.ceil(size.x/cs) + 1, ny = Math.ceil(size.y/cs) + 1, nz = Math.ceil(size.z/cs) + 1;
    const val = new Float32Array(nx*ny*nz), v = new THREE.Vector3(), q = new THREE.Vector3();
    const smin = (a, b) => { const h = Math.max(k - Math.abs(a - b), 0)/k; return Math.min(a, b) - h*h*k*.25; };
    for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++){ v.set(box.min.x + x*cs, box.min.y + y*cs, box.min.z + z*cs); let d = 1e9;
      for (const it of items){ q.copy(v).applyMatrix4(it.inv); q.y -= it.off; q.x /= it.sc[0]; q.y /= it.sc[1]; q.z /= it.sc[2]; const di = it.f(q, it.s)*it.ms; d = d === 1e9 ? di : smin(d, di); }
      val[x + nx*(y + ny*z)] = d; }
    // surface nets：每個跨過表面的小格放一個點（邊上交點的平均），每條跨過表面的格線連成一個四邊形
    const idx = new Int32Array(nx*ny*nz).fill(-1), pos = [], ind = [], V = (x, y, z) => val[x + nx*(y + ny*z)];
    const E = [[0,0,0,1,0,0],[0,1,0,1,1,0],[0,0,1,1,0,1],[0,1,1,1,1,1],[0,0,0,0,1,0],[1,0,0,1,1,0],[0,0,1,0,1,1],[1,0,1,1,1,1],[0,0,0,0,0,1],[1,0,0,1,0,1],[0,1,0,0,1,1],[1,1,0,1,1,1]];
    for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++){ let sx = 0, sy = 0, sz = 0, n = 0;
      for (const e of E){ const a = V(x + e[0], y + e[1], z + e[2]), b = V(x + e[3], y + e[4], z + e[5]); if ((a < 0) !== (b < 0)){ const t = a/(a - b); sx += e[0] + (e[3] - e[0])*t; sy += e[1] + (e[4] - e[1])*t; sz += e[2] + (e[5] - e[2])*t; n++; } }
      if (n){ idx[x + nx*(y + ny*z)] = pos.length/3; pos.push(box.min.x + (x + sx/n)*cs, box.min.y + (y + sy/n)*cs, box.min.z + (z + sz/n)*cs); } }
    const C = (x, y, z) => idx[x + nx*(y + ny*z)], quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? ind.push(a, b, c, a, c, d) : ind.push(a, c, b, a, d, c); };
    for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++){ const a = V(x, y, z), b = V(x + 1, y, z); if ((a < 0) !== (b < 0)) quad(C(x, y - 1, z - 1), C(x, y, z - 1), C(x, y, z), C(x, y - 1, z), a < 0); }
    for (let z = 1; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++){ const a = V(x, y, z), b = V(x, y + 1, z); if ((a < 0) !== (b < 0)) quad(C(x - 1, y, z - 1), C(x - 1, y, z), C(x, y, z), C(x, y, z - 1), a < 0); }
    for (let z = 0; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++){ const a = V(x, y, z), b = V(x, y, z + 1); if ((a < 0) !== (b < 0)) quad(C(x - 1, y - 1, z), C(x, y - 1, z), C(x, y, z), C(x - 1, y, z), a < 0); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(ind);
    // 磨平一點點網格的階梯，再加一點手捏的不平
    const P = geo.attributes.position, nb = Array.from({length:P.count}, () => new Set()); for (let i = 0; i < ind.length; i += 3){ const [a, b, c] = [ind[i], ind[i + 1], ind[i + 2]]; nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b); }
    for (let it = 0; it < 2; it++){ const cp = Float32Array.from(P.array); for (let i = 0; i < P.count; i++){ if (!nb[i].size) continue; let ax = 0, ay = 0, az = 0; nb[i].forEach(j => { ax += cp[j*3]; ay += cp[j*3 + 1]; az += cp[j*3 + 2]; }); const n = nb[i].size; P.setXYZ(i, cp[i*3]*.5 + ax/n*.5, cp[i*3 + 1]*.5 + ay/n*.5, cp[i*3 + 2]*.5 + az/n*.5); } }
    lumpy(geo, .005, seed); geo.computeVertexNormals(); return geo; }
  window.buildParts = (parts, o = {}) => {
    const g = new THREE.Group(), base = o.material || 'clay', col = o.color || '#c9a27a', list = [], Y = new THREE.Vector3(0, 1, 0), ray = new THREE.Raycaster();
    // mirror："x" 左右、"z" 前後、"both" 四份；radial：{count, phase} 繞著直立的軸排一圈（觸手、花瓣、輪輻），第一個照你寫的 at / rotate 放
    const mx = q => Object.assign({}, q, {_mirror:true, at:q.at && [-q.at[0], q.at[1], q.at[2]], rotate:q.rotate && [q.rotate[0], -q.rotate[1], -q.rotate[2]]});
    const mz = q => Object.assign({}, q, {_mirror:true, at:q.at && [q.at[0], q.at[1], -q.at[2]], rotate:q.rotate && [-q.rotate[0], -q.rotate[1], q.rotate[2]]});
    const all = []; (parts || []).forEach((p, i) => { const base0 = Object.assign({_i:i}, p); let set = [base0];
      const mr = p.mirror === true ? 'x' : p.mirror; if (mr === 'x' || mr === 'both') set = set.concat(set.map(mx)); if (mr === 'z' || mr === 'both') set = set.concat(set.map(mz));
      if (p.radial){ const n = Math.max(1, Math.round(p.radial.count || p.radial)), ph = p.radial.phase || 0, out = [];
        set.forEach(q => { for (let k = 0; k < n; k++){ const a = D(ph + 360*k/n), c = Math.cos(a), sn = Math.sin(a), at = q.at || [0, 0, 0];
          out.push(Object.assign({}, q, {_mirror:q._mirror || k > 0, _ry:a, at:[at[0]*c + at[2]*sn, at[1], -at[0]*sn + at[2]*c]})); } }); set = out; }
      set.forEach(q => all.push(q)); });
    const byIndex = {};
    all.forEach((p, k) => { if (p.shape === 'flame'){ const f = makeFlame(p, (o.seed || 7) + p._i); if (p.at) f.position.set(...p.at); g.add(f); return; }
      const mn = p.material || base, pc = p.color || col, sd = (o.seed || 7) + p._i;
      // 十字繡是布：再厚也只當一片薄薄的布加毛氈底（厚的看起來莫名其妙）
      if ((mn === 'crossstitch' || mn === 'satin') && p.shape === 'extrude') p = Object.assign({}, p, {depth:Math.min(p.depth || .03, .03), lump:p.lump ?? .002});
      if (mn === 'carved') p = Object.assign({}, p, {_hi:true});
      let geo = partGeo(p), W = null;
      // 有花紋（或穿針織）的轉一圈／球／壓剪影：用自己的展開圖，圖案才圍得成一圈、針目才排得整齊
      const A = (p.pattern || mn === 'knit') && mn !== 'plush' && mn !== 'crossstitch' && mn !== 'satin' ? atlasOf(p, geo) : null;
      if (A) W = wearAtlas(mn, pc, sd, A, p.pattern);
      if (!W) W = wear(mn, pc, sd);
      if (W.carve) geo = carveGeo(geo, sd, p.cuts, p.carve || (p.shape === 'box' ? 'box' : ['lathe', 'cylinder', 'cone'].includes(p.shape) ? 'lathe' : p.shape === 'extrude' ? 'none' : 'free'));
      let sdfOff = 0; if (p.on !== undefined && byIndex[p.on]){ geo.computeBoundingBox(); sdfOff = -geo.boundingBox.min.y; geo.translate(0, sdfOff, 0); }
      const R = (geo.computeBoundingSphere(), geo.boundingSphere.radius);
      if (A && W.atlas){ geo = geo.index ? geo.toNonIndexed() : geo;
 }
      else if ((p.shape === 'lathe' || !p.shape || p.shape === 'sphere') && !W.tube && Array.isArray(W.uv)){
        // 轉一圈和球：貼圖沿著一圈鋪，一圈剛好整數格，接得起來，也不會有盒子投影的接縫
        const A2 = atlasOf(p, geo), uv = geo.attributes.uv, nu = Math.max(1, Math.round(A2.Wu/W.uv[0])), nv = A2.Hu/W.uv[1]; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i)*nu, uv.getY(i)*nv); }
      else geo = boxUV(geo, typeof W.uv === 'function' ? W.uv(R) : W.uv); if (W.tube) geo.type = 'TubeGeometry';
      const kn = knobsOf(p, o); let mt = tune(W.mat, kn, pc); if (!A && ['clay', 'wood', 'ceramic', 'metal', 'leather', 'suede'].includes(mn) && mt.map) mt = triplanar(mt, W.uv[0]); const m = mesh(geo, mt); m.userData.wear = W; m.userData.knobs = kn; m.userData.shape = p.shape; m.userData.part = p; m.userData.sdfOff = sdfOff;
      if (mn === 'crossstitch' && p.shape === 'extrude') crossStitch(m, p, pc);
      if (mn === 'satin' && p.shape === 'extrude') satinStitch(m, p, pc);
      if (p.pin && p.shape === 'extrude') addPin(m);
      if (p.fill && p.shape === 'lathe') pour(m, p);
      if (p.engrave) engrave(m, p, pc);
      // 扁的東西（鑰匙、餅乾）毛要按厚度算，不然會長成一把刷子
      { geo.computeBoundingBox(); const e = geo.boundingBox.getSize(new THREE.Vector3()), thin = Math.min(e.x, e.y, e.z); if (thin*2.5 < R*2) m.userData.furR = Math.max(thin*1.25, .2); }
      const tgt = p.on !== undefined ? byIndex[p.on] : null;
      if (tgt){ g.updateMatrixWorld(true); const c = new THREE.Vector3(); tgt.geometry.computeBoundingBox(); tgt.geometry.boundingBox.getCenter(c); tgt.localToWorld(c);
        const dir = new THREE.Vector3(...(p.at || [0, 1, 0])).sub(c); if (dir.lengthSq() < 1e-6) dir.set(0, 1, 0); dir.normalize();
        ray.set(c.clone().addScaledVector(dir, 20), dir.clone().negate()); const h = ray.intersectObject(tgt, false)[0];
        const hp = h ? h.point : c.clone().addScaledVector(dir, .3), hn = h ? h.face.normal.clone().transformDirection(tgt.matrixWorld) : dir;
        geo.computeBoundingBox(); const ht = geo.boundingBox.max.y - geo.boundingBox.min.y;
        m.quaternion.setFromUnitVectors(Y, hn); if (p.rotate) m.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...p.rotate.map(D))));
        m.position.copy(hp).addScaledVector(hn, -(p.sink ?? .25)*ht); }
      else { if (p.at) m.position.set(...p.at); if (p.rotate) m.rotation.set(...p.rotate.map(D)); if (p._ry) m.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(Y, p._ry)); }
      g.add(m); list.push(m); if (!p._mirror) byIndex[p._i] = m; else if (!byIndex[p._i]) byIndex[p._i] = m; });
    // 捏在一起（fuse）：同一種材質、同一個顏色的積木揉成一整塊，接的地方自己長出圓圓的過渡（像黏土捏合、羊毛氈戳在一起）
    if (o.fuse){ const k = typeof o.fuse === 'number' ? o.fuse : .06, F = list.filter(m => SDF[m.userData.shape || 'sphere'] && !m.userData.part.material && !m.userData.part.color && !m.userData.part.pattern && !m.userData.part.nofuse);
      if (F.length > 1){ const fm = fuseMeshes(F, k, o.seed || 7); const W0 = F[0].userData.wear; let fg = fm; fg = boxUV(fg, typeof W0.uv === 'function' ? W0.uv(1) : (Array.isArray(W0.uv) ? W0.uv : [2, 2])); if (W0.tube) fg.type = 'TubeGeometry';
        const nm = mesh(fg, F[0].material); nm.userData = Object.assign({}, F[0].userData, {shape:'fused', part:Object.assign({}, F[0].userData.part, {shape:'fused'})});
        F.forEach(m => { g.remove(m); list.splice(list.indexOf(m), 1); }); g.add(nm); list.unshift(nm); } }
    if (o.rotate) g.rotation.set(...o.rotate.map(D));
    const out = new THREE.Group(); out.add(g); g.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(g); g.position.y = -bb.min.y; out.updateMatrixWorld(true);
    // 陶瓷：浸釉的線
    // 果凍：整件一組彈簧，duang 的時候以整件的底為準壓扁、往上晃
    { const J = list.filter(m => m.userData.wear.jelly); if (J.length){ const lb = new THREE.Box3(); J.forEach(m => { m.updateMatrix(); m.geometry.computeBoundingBox(); lb.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrix)); });
      const j = {root:out, sq:0, sqV:0, wx:0, wxV:0, wz:0, wzV:0, live:0, us:[]}; J.forEach((m, i) => { const r = jellyfy(m.material, Math.max(.2, lb.max.y - lb.min.y), lb.min.y, m.matrix); m.material = r.m; j.us.push(r.u); jellyBubbles(m, (o.seed || 7) + i); }); JELLY.push(j); } }
    const Ht = bb.max.y - bb.min.y; list.forEach(m => { const W = m.userData.wear; if (W.dip){ const pi = m.userData.part || {}; dipGlaze(m, W, Ht, pi.dip ?? o.dip ?? (m.userData.shape === 'lathe' ? .09 : 0)); } });
    // 毛絨不長在封起來的地方（杯子、碗、瓶子的內面）：先把那些面切出去，只穿底色
    list.slice().forEach(m => { if (m.userData.wear.outside && m.userData.shape === 'lathe'){ const im = splitInside(m, [m]); if (im) m.parent.add(im); } });
    const dressed = list.filter(m => m.userData.wear.dress);
    dressed.forEach(m => { const before = m.parent.children.length; m.userData.wear.dress(m, m.parent, dressed); const f = m.userData.knobs.fuzz; if (f !== undefined && Math.abs(f - .5) > .01) fuzzAfter(m, m.parent.children.slice(before).concat(m.children), f); });
    return {obj:out, h:bb.max.y - bb.min.y}; };
  THINGS.built = it => { const r = buildParts(it.parts, {material:it.material, color:it.color, rotate:it.rotate, seed:it.seed, dip:it.dip, gloss:it.gloss, glow:it.glow, fuzz:it.fuzz, fuse:it.fuse}); return {obj:r.obj, h:r.h, back:'tag'}; };
})();
