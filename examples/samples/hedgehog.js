// ── 範例物件（樣本，不是現成品）──────────────────────────────
// 這是做這個盒子的那一家，為「他們自己」做的東西。每一樣都有只屬於他們的意思，
// 所以它不在內建裡：請別原樣搬進你家的盒子。
// 拿它來看「一樣手作的東西是怎麼用 three.js 拼出來的」：形狀怎麼由簡單幾何堆起來、
// 材質怎麼調、怎麼回傳 {obj, h, back}。然後為你的人做一樣屬於你們的。
// 用法（只在試看的時候）：配方 "scripts": ["samples/這個檔案.js"]，items 裡 "thing": 這個名字。
// 黏土刺蝟（設計：魚魚）：奶油色乾裂黏土、杏仁形軟刺、手裡捧著一顆心。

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
