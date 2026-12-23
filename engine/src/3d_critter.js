// ================= 捏一隻自己家的動物：critter =================
// 配方：{"thing":"critter", "critter":{...}}。全部欄位都可省略；preset 給一個起點，其他欄位蓋過它。
// 任何形狀都能套任何材質：material = clay 黏土 | toy 小玩偶 | felt 羊毛氈 | crochet 鉤針 | wood 木頭 | 也可以每個部位自己指定
// 座標：動物面向 +z（面向看的人），y 往上，坐姿身高大約 2。
const CRITTER_PRESETS = {
  fox:    {color:'#d9783a', belly:'#f6ead8', body:[.55, .62, .5], head:.5, snout:{len:.42, size:.2, color:'#f6ead8'}, ears:{shape:'pointy', size:.34, inner:'#f6ead8', tip:'#3b2a24'}, tail:{shape:'fluffy', length:1.25, size:.3, tip:'#f6ead8'}, paws:'#3b2a24', eyes:{type:'safety'}, nose:'#2b211e'},
  cat:    {color:'#e9a65d', belly:'#fbf3e6', body:[.52, .62, .48], head:.5, snout:{len:.14, size:.2, color:'#fbf3e6'}, ears:{shape:'pointy', size:.26, inner:'#f2b8b8'}, tail:{shape:'thin', length:1.3, size:.09}, eyes:{type:'safety'}, nose:'#e08a94', whiskers:true, cheeks:'#f2a7ad'},
  bunny:  {color:'#f1ebe2', belly:'#ffffff', body:[.55, .58, .52], head:.5, snout:{len:.1, size:.2}, ears:{shape:'long', size:.62, inner:'#f2b8c0'}, tail:{shape:'puff', size:.2}, eyes:{type:'button'}, nose:'#e48b98', cheeks:'#f6b6c0'},
  bear:   {color:'#9a6a46', belly:'#e8cfae', body:[.62, .64, .55], head:.52, snout:{len:.2, size:.24, color:'#e8cfae'}, ears:{shape:'round', size:.2, inner:'#e8cfae'}, tail:{shape:'puff', size:.15}, eyes:{type:'button'}, nose:'#2b211e'},
  dog:    {color:'#c9a27a', belly:'#f4e8d6', body:[.55, .64, .5], head:.5, snout:{len:.3, size:.24, color:'#f4e8d6'}, ears:{shape:'floppy', size:.36, color:'#8a6448'}, tail:{shape:'curl', length:.8, size:.1}, eyes:{type:'safety'}, nose:'#2b211e'},
  mouse:  {color:'#b9b4ae', belly:'#f3eee8', body:[.5, .56, .46], head:.46, snout:{len:.3, size:.17}, ears:{shape:'round', size:.32, inner:'#f2b8c0'}, tail:{shape:'thin', length:1.5, size:.05, color:'#e8b2b6'}, eyes:{type:'button'}, nose:'#e48b98', whiskers:true},
  bird:   {color:'#7fb2d6', belly:'#f4efe4', body:[.5, .6, .5], head:.46, snout:{shape:'beak', len:.24, size:.12, color:'#f0b04a'}, ears:{shape:'none'}, tail:{shape:'fan', length:.5, size:.3}, paws:'#f0b04a', eyes:{type:'button'}, wings:true},
  otter:  {color:'#7a5a42', belly:'#ecdcc6', body:[.5, .66, .47], head:.46, snout:{len:.16, size:.22, color:'#ecdcc6'}, ears:{shape:'round', size:.1}, tail:{shape:'thin', length:1.2, size:.13}, eyes:{type:'button'}, nose:'#2b211e', whiskers:true},
  frog:   {color:'#8fbf6a', belly:'#eef2cf', body:[.62, .5, .55], head:.52, snout:{len:.06, size:.3}, ears:{shape:'none'}, tail:{shape:'none'}, eyes:{type:'bulge'}, nose:null, cheeks:'#f2a7ad', mouth:true},
};

// 自己的材質（任何 agent 都能加）：在 scripts 裡寫 CRITTER_MATS.名字 = {make:(顏色, seed) => 材質, dress:(mesh, group, 顏色) => {...可選：加殼層、毛束}}
const CRITTER_MATS = {};
// 舊名 plush 指的是小玩偶 toy；真正的毛絨 plush 等材質庫的那一份放進來（CRITTER_MATS.plush）就會接手
const _matAlias = n => n === 'plush' && !CRITTER_MATS.plush ? 'toy' : n;
THINGS.critter = (it) => {
  const S = Object.assign({}, CRITTER_PRESETS[(it.critter && it.critter.preset) || it.preset] || CRITTER_PRESETS.bear, it.critter || {});
  const sub = (k, d) => S[k] === false || S[k] === null ? null : Object.assign({}, d || {}, (CRITTER_PRESETS[S.preset] || {})[k] || {}, typeof S[k] === 'object' && !Array.isArray(S[k]) ? S[k] : {});
  const g = new THREE.Group(), seed = S.seed || 7, matName = _matAlias(S.material || it.material || 'clay'), base = S.color || it.color || '#c9a27a';
  const fuzzy = m => m === 'felt' || m === 'toy';
  // ---- 材質：一個名字 → 一種手作的料子 ----
  const cache = {};
  const MAT = (name, col, k = 0) => { name = _matAlias(name); const key = name + col + (name === 'crochet' ? k : ''); if (cache[key]) return cache[key]; let m;
    if (CRITTER_MATS[name]) m = CRITTER_MATS[name].make(col, seed + k);
    else if (name === 'toy'){ m = plushMat(plushTex(col, seed + k), col); m.bumpMap = pileBump().clone(); m.bumpMap.repeat.set(6, 3); m.bumpMap.needsUpdate = true; }
    else if (name === 'felt') m = addDetail(woolMat(woolTex(col, seed + k, {size:512}), {rim:.35, soft:.14}), [10, 5]);
    else if (name === 'crochet') m = yarnMat(crochetTex(col, 22, r => Math.max(8, Math.round(40*Math.sin(Math.PI*(r + .5)/22))), {seed:seed + k}), col);
    else if (name === 'wood'){ m = new THREE.MeshStandardMaterial({map:canvasTex(512, 512, (x, w, h) => { const r = rnd(seed + k), T = _toneOf(col); x.fillStyle = T(0); x.fillRect(0, 0, w, h);
        for (let i = 0; i < 120; i++){ const y0 = r()*h; x.strokeStyle = r() < .5 ? T(-.08 - r()*.08, .5) : T(.06, .4); x.lineWidth = 1 + r()*3; x.beginPath(); x.moveTo(0, y0); for (let X = 0; X <= w; X += 16) x.lineTo(X, y0 + Math.sin(X*.02 + i)*6 + (r() - .5)*2); x.stroke(); } }), roughness:.78, bumpMap:clayBump, bumpScale:.25}); }
    else m = new THREE.MeshStandardMaterial({color:col, roughness:.88, bumpMap:clayBump, bumpScale:.55}); // clay
    m.userData.critMat = name; m.userData.critCol = col; return cache[key] = m; };
  const matOf = (part, col, k) => MAT((S.materials && S.materials[part]) || matName, col || base, k);
  const soft = m => m === 'clay' || m === 'wood' ? .018 : .01;
  const blob = (r, sc, mat, p, lump = soft(matName), seg = 40) => { const geo = lumpy(new THREE.SphereGeometry(r, seg, Math.round(seg*.75)), lump, seed + Math.round(p[0]*13 + p[1]*7)); geo.scale(...sc); return mesh(geo, mat, ...p); };
  const parts = {};
  // ---- 身體：坐著的梨形 ----
  const [bw, bh, bd] = S.body || [.55, .62, .5], by = bh*.95;
  const body = blob(1, [bw, bh, bd], matOf('body'), [0, by, 0]); body.geometry.translate(0, 0, 0);
  { const p = body.geometry.attributes.position; for (let i = 0; i < p.count; i++){ const y = p.getY(i); if (y < 0){ const k = 1 + .12*(-y/bh); p.setX(i, p.getX(i)*k); p.setZ(i, p.getZ(i)*k); } } body.geometry.computeVertexNormals(); }
  g.add(body); parts.body = body;
  if (S.belly) { const b = blob(1, [bw*.72, bh*.72, bd*.5], matOf('belly', S.belly, 2), [0, by - bh*.05, bd*.55]); g.add(b); parts.belly = b; }
  // ---- 頭 ----
  const hr = S.head || .5, hy = by + bh*.92 + hr*.5, hz = bd*.18, head = blob(hr, [1.06, .96, 1], matOf('head'), [0, hy, hz], soft(matName), 48); g.add(head); parts.head = head;
  g.updateMatrixWorld(true);
  // 吸附：從外面朝著部位中心打一條線，貼到表面上（臉上的東西才不會浮在空中）
  const ray = new THREE.Raycaster(), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const snap = (target, dir, sink = 0) => { target.updateMatrixWorld(true); const c = new THREE.Vector3(); target.getWorldPosition(c); const d = dir.clone().normalize();
    ray.set(c.clone().addScaledVector(d, 10), d.clone().negate()); const h = ray.intersectObject(target, false)[0]; if (!h) return {p:c.clone().addScaledVector(d, hr), n:d};
    const n = h.face.normal.clone().transformDirection(target.matrixWorld); return {p:h.point.addScaledVector(n, -sink), n}; };
  const orient = (m, n) => { m.quaternion.setFromUnitVectors(V(0, 0, 1), n); return m; };
  // ---- 口鼻 / 嘴喙 ----
  const SN = sub('snout', {len:.2, size:.2}); let snout = head;
  if (SN && SN.len > 0){
    if (SN.shape === 'beak'){ const s = snap(head, V(0, -.15, 1), .03); const beak = mesh(new THREE.ConeGeometry(SN.size, SN.len, 24), matOf('snout', SN.color || '#f0b04a', 3)); beak.geometry.rotateX(Math.PI/2); beak.geometry.translate(0, 0, SN.len/2); beak.position.copy(s.p); g.add(beak); }
    else { const s = snap(head, V(0, -.32, 1), SN.size*.55); snout = blob(SN.size, [1.15, .8, Math.max(.6, SN.len/SN.size*.9)], matOf('snout', SN.color || base, 3), s.p.toArray()); snout.position.z += SN.len*.25; g.add(snout); parts.snout = snout; } }
  g.updateMatrixWorld(true);
  // ---- 鼻子：鼻頭最前面 ----
  if (S.nose !== null && S.nose !== false){ const s = snap(snout, V(0, snout === head ? -.1 : .35, 1), .015), nm = new THREE.MeshPhysicalMaterial({color:S.nose || '#2b211e', roughness:.35, clearcoat:.6});
    const nose = orient(mesh(new THREE.SphereGeometry(.07*(hr/.5), 20, 14).scale(1.35, .9, .8), nm), s.n); nose.position.copy(s.p); g.add(nose); }
  // ---- 眼睛 ----
  const E = sub('eyes', {type:'button', size:.075, gap:.36, height:.12}), es = E.size*(hr/.5);
  [-1, 1].forEach(sd => { const dir = V(sd*E.gap, E.height, 1);
    if (E.type === 'bulge'){ const s = snap(head, V(sd*.5, .75, .55), .04), ball = blob(es*2.1, [1, 1, 1], matOf('head'), s.p.toArray(), .004, 24); g.add(ball); g.updateMatrixWorld(true); const s2 = snap(ball, V(sd*.15, .2, 1), .01); const pu = orient(mesh(new THREE.SphereGeometry(es*1.05, 20, 14).scale(1, 1, .5), new THREE.MeshPhysicalMaterial({color:'#1d1a1a', roughness:.2, clearcoat:1})), s2.n); pu.position.copy(s2.p); g.add(pu); return; }
    const s = snap(head, dir, E.type === 'stitched' ? 0 : es*.12);
    if (E.type === 'stitched'){ const c = new THREE.CatmullRomCurve3([-1, 0, 1].map(t => s.p.clone().add(V(t*es*1.3, -Math.abs(t)*es*.6 + es*.3, 0)))); const pts = c.getPoints(10).map(p => { const q = snap(head, p.clone().sub(head.position), -.006); return q.p; });
      g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, .012, 6), new THREE.MeshStandardMaterial({color:'#2b211e', roughness:.8}))); return; }
    if (E.type === 'button'){ const b = orient(mesh(new THREE.CylinderGeometry(es, es, es*.5, 24).rotateX(Math.PI/2), new THREE.MeshStandardMaterial({color:'#17120f', roughness:.6})), s.n); b.position.copy(s.p); g.add(b);
      [-1, 1].forEach(k => { const hole = orient(mesh(new THREE.CylinderGeometry(es*.16, es*.16, .01, 10).rotateX(Math.PI/2), new THREE.MeshStandardMaterial({color:'#000000'})), s.n); hole.position.copy(s.p).addScaledVector(s.n, es*.26).add(V(k*es*.3, 0, 0)); g.add(hole); }); return; }
    const e = orient(mesh(new THREE.SphereGeometry(es, 24, 16).scale(1, 1.15, .55), new THREE.MeshPhysicalMaterial({color:'#15110f', roughness:.08, clearcoat:1, clearcoatRoughness:.05})), s.n); e.position.copy(s.p); g.add(e); });
  // ---- 腮紅 ----
  if (S.cheeks){ [-1, 1].forEach(sd => { const s = snap(head, V(sd*.62, -.1, .8), -.002); const c = orient(mesh(new THREE.CircleGeometry(.075*(hr/.5), 24), new THREE.MeshStandardMaterial({color:S.cheeks, roughness:1, transparent:true, opacity:.75, polygonOffset:true, polygonOffsetFactor:-2})), s.n); c.position.copy(s.p); c.userData.dye = S.cheeks; g.add(c); }); }
  // ---- 鬍鬚 ----
  if (S.whiskers){ const wm = new THREE.MeshStandardMaterial({color:S.whiskers === true ? '#5b4a40' : S.whiskers, roughness:.8}); [-1, 1].forEach(sd => [-.04, .04].forEach(dy => { const s = snap(snout, V(sd*.8, .1, .6), -.004);
    const c = new THREE.QuadraticBezierCurve3(s.p, s.p.clone().add(V(sd*.22, dy*2 + .02, .05)), s.p.clone().add(V(sd*.42, dy*3 - .03, .02))); const wk = mesh(new THREE.TubeGeometry(c, 10, .006, 5), wm); wk.userData.rooted = true; g.add(wk); })); }
  // ---- 嘴：沿著口鼻表面的一條線 ----
  if (S.mouth){ const pts = []; for (let k = -6; k <= 6; k++){ const t = k/6; pts.push(snap(snout, V(t*.45, -.25 - .12*(1 - t*t), 1), -.004).p); } g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .012, 6), new THREE.MeshStandardMaterial({color:'#3b2a24', roughness:.8}))); }
  // ---- 耳朵 ----
  const EA = sub('ears', {shape:'round', size:.25});
  if (EA && EA.shape !== 'none') [-1, 1].forEach(sd => { const ec = EA.color || base, em = matOf('ears', ec, 4), im = EA.inner ? matOf('ears', EA.inner, 5) : null, z = EA.size;
    let ear; const grp = new THREE.Group();
    if (EA.shape === 'pointy'){ ear = mesh(lumpy(new THREE.ConeGeometry(z*.62, z*1.35, 24, 3), .006, seed + sd).scale(1, 1, .45), em, 0, z*.6, 0); grp.add(ear);
      if (im){ grp.add(mesh(new THREE.ConeGeometry(z*.4, z*.95, 20).scale(1, 1, .2), im, 0, z*.5, z*.15)); }
      if (EA.tip){ grp.add(mesh(new THREE.ConeGeometry(z*.27, z*.45, 16).scale(1, 1, .5), matOf('ears', EA.tip, 6), 0, z*1.1, 0)); } }
    else if (EA.shape === 'long'){ ear = blob(1, [z*.26, z*.82, z*.12], em, [0, z*.78, 0]); grp.add(ear); if (im) grp.add(blob(1, [z*.15, z*.6, z*.05], im, [0, z*.8, z*.08], .004)); }
    else if (EA.shape === 'floppy'){ ear = blob(1, [z*.36, z*.75, z*.13], em, [0, -z*.45, 0]); grp.add(ear); }
    else { ear = blob(1, [z*.6, z*.55, z*.28], em, [0, z*.35, 0]); grp.add(ear); if (im) grp.add(blob(1, [z*.36, z*.32, z*.1], im, [0, z*.36, z*.17], .004)); }
    const at = EA.shape === 'floppy' ? V(sd*.92, .35, -.05) : EA.shape === 'long' ? V(sd*.3, 1, -.15) : V(sd*.55, .82, -.05), s = snap(head, at, EA.shape === 'floppy' ? .02 : z*.12);
    grp.position.copy(s.p); grp.rotation.z = EA.shape === 'floppy' ? sd*.35 : -sd*(EA.shape === 'long' ? .12 : .32); grp.rotation.x = EA.shape === 'long' ? -.12 : 0; if (EA.tilt) grp.rotation.z += -sd*EA.tilt; g.add(grp); });
  // ---- 腳：前掌、坐下來的後腿和腳掌 ----
  const pm = matOf('paws', S.paws || base, 8), hm = matOf('body');
  [-1, 1].forEach(sd => { g.add(blob(1, [.13, .14, .2], pm, [sd*bw*.4, .12, bd*.72])); g.add(blob(1, [bw*.42, bh*.42, bd*.62], hm, [sd*bw*.62, bh*.4, -bd*.05])); g.add(blob(1, [.14, .09, .24], pm, [sd*bw*.82, .08, bd*.45])); });
  // ---- 翅膀 ----
  if (S.wings){ const wm = matOf('wings', S.wings === true ? base : S.wings, 9); [-1, 1].forEach(sd => { const w = blob(1, [.1, bh*.6, bd*.75], wm, [sd*bw*.95, by + .05, -.05]); w.rotation.z = sd*.15; g.add(w); }); }
  // ---- 尾巴 ----
  const TA = sub('tail', {shape:'thin', length:1, size:.08});
  if (TA && TA.shape !== 'none'){ const tc = TA.color || base, tm = matOf('tail', tc, 10), L = TA.length || 1, r0 = TA.size || .1, ty = .25, tz = -bd*.85;
    if (TA.shape === 'puff'){ g.add(blob(r0, [1, 1, 1], tm, [0, ty + .2, tz - r0*.4])); }
    else if (TA.shape === 'fan'){ for (let k = -2; k <= 2; k++){ const f = blob(1, [r0*.32, .04, L*.55], tm, [k*r0*.22, ty + .25, tz - L*.4]); f.rotation.y = k*.22; f.rotation.x = -.35; g.add(f); } }
    else { const sd = TA.side || 1, pts = TA.shape === 'curl' ? [V(0, ty, tz), V(0, ty + L*.35, tz - .25), V(sd*.12, ty + L*.65, tz - .1), V(sd*.18, ty + L*.55, tz + .12)]
        : TA.shape === 'fluffy' ? [V(0, ty, tz + .05), V(sd*.3, ty + .05, tz - .35), V(sd*.8, ty + .18, tz - .2), V(sd*1.05, ty + .35, tz + .2), V(sd*.95, ty + .45, tz + .55)].map((p, i) => p.multiplyScalar(i ? L/1.25 : 1).setY(p.y))
        : [V(0, ty, tz), V(sd*bw*.7, .1, tz - .12), V(sd*bw*1.15, .07, 0), V(sd*bw*.9, .07, bd*.75), V(sd*bw*.45, .07, bd*1.05)].slice(0, 3 + Math.round(Math.min(2, Math.max(0, (L - .6)/.4)))); // 細尾巴：從背後繞到身側，貼著地面往前收（坐著的貓那樣）
      const curve = new THREE.CatmullRomCurve3(pts), N = 48, rad = t => TA.shape === 'fluffy' ? r0*(.35 + 1.1*Math.sin(Math.PI*Math.min(1, t*1.15))*(1 - .25*t)) : r0*(1 - .35*t);
      const tg = new THREE.TubeGeometry(curve, N, 1, 18, false), p = tg.attributes.position, nrm = new THREE.Vector3();
      for (let i = 0; i <= N; i++){ const t = i/N, c = curve.getPointAt(t); for (let j = 0; j <= 18; j++){ const k = i*19 + j; nrm.set(p.getX(k), p.getY(k), p.getZ(k)).sub(c); p.setXYZ(k, c.x + nrm.x*rad(t), c.y + nrm.y*rad(t), c.z + nrm.z*rad(t)); } }
      tg.computeVertexNormals(); g.add(mesh(tg, tm)); g.add(blob(rad(0), [1, 1, 1], tm, pts[0].toArray(), .004, 16));
      const end = curve.getPointAt(1); g.add(blob(Math.max(rad(1), .02), [1, 1, 1], TA.tip ? matOf('tail', TA.tip, 11) : tm, end.toArray(), .004, 16));
      if (TA.tip){ const tipC = new THREE.CatmullRomCurve3(curve.getPoints(20).slice(15)); const tt = new THREE.TubeGeometry(tipC, 12, 1, 18, false), q = tt.attributes.position;
        for (let i = 0; i <= 12; i++){ const t = .75 + .25*i/12, c = tipC.getPointAt(i/12); for (let j = 0; j <= 18; j++){ const k = i*19 + j; nrm.set(q.getX(k), q.getY(k), q.getZ(k)).sub(c); q.setXYZ(k, c.x + nrm.x*rad(t)*1.03, c.y + nrm.y*rad(t)*1.03, c.z + nrm.z*rad(t)*1.03); } }
        tt.computeVertexNormals(); g.add(mesh(tt, matOf('tail', TA.tip, 11))); } } }
  // ---- 花紋：貼在頭或身上的斑點 ----
  (S.spots || []).forEach((sp, i) => { const tgt = parts[sp.on || 'body'] || body, s = snap(tgt, V(...(sp.at || [0, 0, 1])), (sp.size || .12)*.7);
    const m = orient(blob(sp.size || .12, [1, 1, .4], matOf('spots', sp.color || '#ffffff', 20 + i), [0, 0, 0], .004, 20), s.n); m.position.copy(s.p); g.add(m); });
  // ---- 自由零件：角、圍巾、帽子、翅膀……任何東西。shape: sphere|box|cylinder|cone|capsule|torus；at 位置；size；rotate 角度；snap:'head' 會貼到頭上 ----
  // 配件穿的是動物身上沒有的料子（針織、皮革、金屬、陶瓷……）：交給「自己拼」那一套做，料子一樣，針目、紋路一樣排得整齊
  const NATIVE = m => !!CRITTER_MATS[_matAlias(m)] || ['toy', 'felt', 'crochet', 'wood', 'clay'].includes(_matAlias(m));
  (S.extras || []).forEach((x, i) => { const sz = [].concat(x.size || .2), a = sz[0], b = sz[1] ?? a, c = sz[2] ?? a; let geo;
    if (x.material && !NATIVE(x.material) && window.buildParts){
      const size = x.shape === 'cylinder' ? [a, c, b] : x.shape === 'cone' ? [a, b] : x.shape === 'capsule' || x.shape === 'torus' ? [a, b] : [a, b, c];
      const pg = buildParts([Object.assign({}, x, {size, at:[0, 0, 0], rotate:undefined, snap:undefined, lump:x.lump ?? .004})], {material:x.material, color:x.color || base, seed:seed + 30 + i}).obj; pg.children[0].position.y = 0; // 拼的那一套會把東西放到地上，配件要留在原地
      if (x.snap && parts[x.snap]){ const s = snap(parts[x.snap], V(...(x.at || [0, 1, 0])), x.sink ?? 0); pg.position.copy(s.p); } else pg.position.set(...(x.at || [0, 0, 0]));
      if (x.rotate) pg.rotation.set(...x.rotate.map(d => d*Math.PI/180)); g.add(pg); return; }
    switch (x.shape){ case 'box': geo = new THREE.BoxGeometry(a, b, c, 4, 4, 4); break; case 'cylinder': geo = new THREE.CylinderGeometry(a, b, c, 32); break; case 'cone': geo = new THREE.ConeGeometry(a, b, 32); break;
      case 'capsule': geo = new THREE.CapsuleGeometry(a, b, 8, 20); break; case 'torus': geo = new THREE.TorusGeometry(a, b, 16, 48); break; default: geo = new THREE.SphereGeometry(1, 32, 24).scale(a, b, c); }
    const m = mesh(lumpy(geo, x.lump ?? .004, seed + i), MAT(x.material || matName, x.color || base, 30 + i));
    if (x.snap && parts[x.snap]){ const s = snap(parts[x.snap], V(...(x.at || [0, 1, 0])), x.sink ?? 0); m.position.copy(s.p); } else m.position.set(...(x.at || [0, 0, 0]));
    if (x.rotate) m.rotation.set(...x.rotate.map(d => d*Math.PI/180)); g.add(m); });
  // ---- 料子的邊：毛絨、羊毛氈的輪廓會毛一點 ----
  // 材質如果說 all:true（像長毛），每一塊用到它的部位都穿上（尾巴、耳朵、腳也長毛），毛長滿全身。
  // 不是毛去躲五官，是五官浮到毛上面：眼睛、鼻子、嘴線、鬍鬚、腮紅往外推，像真的玩偶把眼睛釘在毛上、毛從旁邊擠出來
  if (CRITTER_MATS[matName] && CRITTER_MATS[matName].all){ g.updateMatrixWorld(true); const mine = [], others = [];
    g.traverse(o => { if (!o.isMesh) return; const ud = o.material && o.material.userData; (ud && ud.critMat === matName ? mine : others).push(o); });
    const M = CRITTER_MATS[matName], info = mine.map(t => { t.geometry.computeBoundingSphere(); const ws = t.getWorldScale(new THREE.Vector3()); return {t, c:t.geometry.boundingSphere.center.clone().applyMatrix4(t.matrixWorld), R:t.geometry.boundingSphere.radius*Math.max(ws.x, ws.y, ws.z)}; });
    // 腮紅這種貼片：不浮起來，改成把那一小塊毛染色（真的毛絨玩偶腮紅就是染在毛尖上的）；鬍鬚是從毛裡長出來的，根留在原地
    const dyes = []; others.forEach(o => { if (o.userData.dye && M.lift){ o.geometry.computeBoundingSphere(); const ws = o.getWorldScale(new THREE.Vector3()); dyes.push({p:o.getWorldPosition(new THREE.Vector3()), r:o.geometry.boundingSphere.radius*Math.max(ws.x, ws.y, ws.z), color:new THREE.Color(o.userData.dye)}); o.visible = false; } });
    if (M.lift) others.forEach(o => { if (o.userData.dye || o.userData.rooted) return; o.geometry.computeBoundingSphere(); const ws = o.getWorldScale(new THREE.Vector3()), r = o.geometry.boundingSphere.radius*Math.max(ws.x, ws.y, ws.z); if (r > .25) return;
      const p = o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld); let best = null; for (const q of info){ const d = p.distanceTo(q.c) - q.R*1.15; if (!best || d < best.d) best = {d, q}; } if (!best) return;
      const dir = p.clone().sub(best.q.c).normalize().multiplyScalar(M.lift(best.q.R)), lp = o.parent.worldToLocal(o.getWorldPosition(new THREE.Vector3()).add(dir)); o.position.copy(lp); });
    g.updateMatrixWorld(true); mine.forEach(t => M.dress(t, t.parent, t.material.userData.critCol, [], mine, dyes)); }
  else if (CRITTER_MATS[matName] && CRITTER_MATS[matName].dress){ g.updateMatrixWorld(true); [body, head, parts.belly, parts.snout].filter(Boolean).forEach(t => CRITTER_MATS[matName].dress(t, g, t === parts.belly ? S.belly : t === parts.snout ? ((S.snout && S.snout.color) || base) : base)); }
  else if (fuzzy(matName) && S.fuzz !== false){ [body, head].forEach(t => edgeFuzz(t, base, matName === 'toy' ? {len:.035, layers:8, rep:[30, 15]} : {len:.025, layers:7, rep:[24, 12]})); }
  g.scale.setScalar(S.scale || 1);
  return {obj:g, h:2.2, back:'tag'};
};
