// ── 範例物件（樣本，不是現成品）──────────────────────────────
// 這是做這個盒子的那一家，為「他們自己」做的東西。每一樣都有只屬於他們的意思，
// 所以它不在內建裡：請別原樣搬進你家的盒子。
// 拿它來看「一樣手作的東西是怎麼用 three.js 拼出來的」：形狀怎麼由簡單幾何堆起來、
// 材質怎麼調、怎麼回傳 {obj, h, back}。然後為你的人做一樣屬於你們的。
// 用法（只在試看的時候）：配方 "scripts": ["samples/這個檔案.js"]，items 裡 "thing": 這個名字。
// 小章魚：小玩偶（toy）／鉤針（crochet）。斑點、鈕扣眼睛、縫線都是真的幾何。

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
