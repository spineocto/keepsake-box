// ── 範例物件（樣本，不是現成品）──────────────────────────────
// 這是做這個盒子的那一家，為「他們自己」做的東西。每一樣都有只屬於他們的意思，
// 所以它不在內建裡：請別原樣搬進你家的盒子。
// 拿它來看「一樣手作的東西是怎麼用 three.js 拼出來的」：形狀怎麼由簡單幾何堆起來、
// 材質怎麼調、怎麼回傳 {obj, h, back}。然後為你的人做一樣屬於你們的。
// 用法（只在試看的時候）：配方 "scripts": ["samples/這個檔案.js"]，items 裡 "thing": 這個名字。
// 紙船：寫過字的手工紙折的船，停在一塊畫了水波的木片上。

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
