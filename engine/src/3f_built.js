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
  function partGeo(p){ const s = p.size || [.5, .5, .5]; let g;
    switch (p.shape){
      case 'capsule': g = new THREE.CapsuleGeometry(s[0], s[1] ?? s[0], 10, 28); break;
      case 'cylinder': g = new THREE.CylinderGeometry(s[0], s[2] ?? s[0], s[1] ?? s[0]*2, 40, 6); break;
      case 'cone': g = new THREE.ConeGeometry(s[0], s[1] ?? s[0]*2, 40, 6); break;
      case 'torus': g = new THREE.TorusGeometry(s[0], s[1] ?? s[0]*.3, 20, 48, p.arc ? D(p.arc) : Math.PI*2); break;
      case 'box': g = new THREE.BoxGeometry(s[0], s[1] ?? s[0], s[2] ?? s[0], 8, 8, 8); break;
      case 'lathe': g = new THREE.LatheGeometry((p.profile || [[0, 0], [.4, 0], [.4, .6], [0, .6]]).map(([r, y]) => V2(Math.max(0, r), y)), 56); break;
      case 'extrude': { const sh = new THREE.Shape();
        if (p.circle){ const [cx, cy, r] = p.circle; sh.absarc(cx, cy, r, 0, Math.PI*2, false); } else { (p.outline || [[-.3, -.3], [.3, -.3], [0, .3]]).forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); sh.closePath(); }
        (p.holes || []).forEach(h => { const hp = new THREE.Path(); if (h.length === 3 && typeof h[0] === 'number') hp.absarc(h[0], h[1], h[2], 0, Math.PI*2, true); else h.forEach(([x, y], i) => i ? hp.lineTo(x, y) : hp.moveTo(x, y)); sh.holes.push(hp); });
        const d = p.depth || .15; g = new THREE.ExtrudeGeometry(sh, {depth:d, bevelEnabled:true, bevelThickness:d*.35, bevelSize:Math.min(d*.3, .05), bevelSegments:4, curveSegments:32}); g.translate(0, 0, -d/2); break; }
      default: g = new THREE.SphereGeometry(1, 48, 36); g.scale(s[0], s[1] ?? s[0], s[2] ?? s[0]); }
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
  window.buildParts = (parts, o = {}) => {
    const g = new THREE.Group(), base = o.material || 'clay', col = o.color || '#c9a27a', list = [], Y = new THREE.Vector3(0, 1, 0), ray = new THREE.Raycaster();
    const all = []; (parts || []).forEach((p, i) => { all.push(Object.assign({_i:i}, p)); if (p.mirror === 'x' || p.mirror === true){ const q = Object.assign({}, p, {_i:i, _mirror:true}); if (q.at) q.at = [-q.at[0], q.at[1], q.at[2]]; if (q.rotate) q.rotate = [q.rotate[0], -q.rotate[1], -q.rotate[2]]; all.push(q); } });
    const byIndex = {};
    all.forEach((p, k) => { const W = wear(p.material || base, p.color || col, (o.seed || 7) + p._i); let geo = partGeo(p);
      if (p.on !== undefined && byIndex[p.on]){ geo.computeBoundingBox(); geo.translate(0, -geo.boundingBox.min.y, 0); }
      const R = (geo.computeBoundingSphere(), geo.boundingSphere.radius);
      geo = boxUV(geo, typeof W.uv === 'function' ? W.uv(R) : W.uv); if (W.tube) geo.type = 'TubeGeometry';
      const m = mesh(geo, W.mat); m.userData.wear = W; m.userData.shape = p.shape;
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
      else { if (p.at) m.position.set(...p.at); if (p.rotate) m.rotation.set(...p.rotate.map(D)); }
      g.add(m); list.push(m); if (!p._mirror) byIndex[p._i] = m; else if (!byIndex[p._i]) byIndex[p._i] = m; });
    if (o.rotate) g.rotation.set(...o.rotate.map(D));
    const out = new THREE.Group(); out.add(g); g.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(g); g.position.y = -bb.min.y; out.updateMatrixWorld(true);
    // 毛絨不長在封起來的地方（杯子、碗、瓶子的內面）：先把那些面切出去，只穿底色
    list.slice().forEach(m => { if (m.userData.wear.outside && m.userData.shape === 'lathe'){ const im = splitInside(m, [m]); if (im) m.parent.add(im); } });
    const dressed = list.filter(m => m.userData.wear.dress);
    dressed.forEach(m => m.userData.wear.dress(m, m.parent, dressed));
    return {obj:out, h:bb.max.y - bb.min.y}; };
  THINGS.built = it => { const r = buildParts(it.parts, {material:it.material, color:it.color, rotate:it.rotate, seed:it.seed}); return {obj:r.obj, h:r.h, back:'tag'}; };
})();
