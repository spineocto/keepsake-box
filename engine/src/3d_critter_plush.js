// 毛絨 plush（material:"plush"）：長毛的定版配方，設計：魚魚。
// 參數：一縷一縷的成縷殼層（Voronoi 毛縷，越往尖端越收攏，alpha 不做 mipmap 才不糊）、往下垂、根部暗尖端亮、霧面。
// 眼睛上面的毛會往下垂，所以五官上方那一圈也要剪短
      // 毛長看部位大小：身體長、頭短一點、腳和嘴巴最短；眼睛鼻子周圍自動變短，不會蓋住臉。
// 比羊毛氈吃效能（殼層多），一盒放一兩隻就好；手機會自動減半層數。
(() => {
  const cache = {};
  // 毛縷：N 縷，每縷半徑 r0～r0+r1 像素，keep 是有毛的比例
  // 毛縷：N 縷，每縷是一條往下（貼圖 V 方向）拉長的橢圓，裡面再分成一根一根的細條紋，正面看才是「一綹毛」而不是一片片鱗
  function clumpTex(seed, N, r0, r1, keep, asp = 2.6){ if (cache[seed]) return cache[seed];
    const t = canvasTex(512, 512, (g, w, h) => { const r = rnd(seed), best = new Float32Array(w*h).fill(1), bri = new Float32Array(w*h), ph = new Float32Array(w*h);
      for (let i = 0; i < N; i++){ const cx = r()*w, cy = r()*h, rad = r0 + r()*r1, ry = rad*asp, b = .75 + r()*.25, p0 = r()*6.28, R = Math.ceil(rad), RY = Math.ceil(ry);
        for (let dy = -RY; dy <= RY; dy++) for (let dx = -R; dx <= R; dx++){ const q = (dx*dx)/(rad*rad) + (dy*dy)/(ry*ry); if (q >= 1) continue;
          const x = ((Math.round(cx) + dx) % w + w) % w, y = ((Math.round(cy) + dy) % h + h) % h, o = y*w + x; if (q < best[o]){ best[o] = q; bri[o] = b; ph[o] = p0 + dx*1.9; } } }
      const img = g.createImageData(w, h), d = img.data, rr = rnd(seed + 2);
      for (let o = 0; o < w*h; o++){ const strand = .72 + .28*Math.sin(ph[o]), k = 1 - Math.sqrt(best[o]), v = rr() < keep ? Math.pow(k, .55)*bri[o]*strand*(.85 + rr()*.15) : 0; d[o*4] = d[o*4 + 1] = d[o*4 + 2] = v*255 | 0; d[o*4 + 3] = 255; }
      g.putImageData(img, 0, 0); });
    t.colorSpace = THREE.NoColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return cache[seed] = t; }
  let grey = null;
  const furGrey = () => grey || (grey = canvasTex(512, 512, (g, w, h) => { const r = rnd(502); g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++){ const x = r()*w, y = r()*h, l = 4 + r()*12, a = Math.PI/2 + (r() - .5)*.6; g.strokeStyle = r() < .5 ? 'rgba(120,120,120,.25)' : 'rgba(255,255,255,.3)'; g.lineWidth = .8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a)*l, y + Math.sin(a)*l); g.stroke(); } }, [3, 3]));
  const big = () => clumpTex(521, 520, 9, 6, .98), mid = () => clumpTex(571, 900, 6, 4, .98), small = () => clumpTex(561, 1500, 4, 3, .98);
  CRITTER_MATS.plush = { all: true,
    make: (c) => new THREE.MeshStandardMaterial({color:new THREE.Color(c).multiplyScalar(.62), roughness:1}),
    dress: (mesh, parent, c, feats = [], others = []) => { const geo = mesh.geometry; geo.computeBoundingSphere(); if (!geo.attributes.normal) geo.computeVertexNormals();
      const ws = new THREE.Vector3(); mesh.getWorldScale(ws); const R = geo.boundingSphere.radius*Math.max(ws.x, ws.y, ws.z);
      // 部位越大毛越長：身體 ~.15、頭 ~.09、腳和嘴 ~.035
      const len = Math.max(.04, Math.min(.2, R*.25)), am = (R < .25 ? mid() : big()).clone();
      const rep = Math.max(1, Math.round(1.4*R/.72)); am.repeat.set(rep, rep); am.needsUpdate = true;
      const P = geo.attributes.position, n = geo.attributes.normal, v = new THREE.Vector3(), L = new Float32Array(P.count), toW = mesh.matrixWorld, sl = 1/Math.max(ws.x, ws.y, ws.z);
      // 被別的、比較小的毛絨部位蓋住的地方（像肚子那塊、嘴巴）不長毛，不然兩層毛會穿插成花斑
      const covers = others.filter(o => o !== mesh).map(o => { o.geometry.computeBoundingSphere(); const os = new THREE.Vector3(); o.getWorldScale(os); return {o, inv:o.matrixWorld.clone().invert(), r:o.geometry.boundingSphere.radius, R:o.geometry.boundingSphere.radius*Math.max(os.x, os.y, os.z)}; }).filter(q => q.R < R), lp = new THREE.Vector3();
      for (let i = 0; i < P.count; i++){ v.fromBufferAttribute(P, i).applyMatrix4(toW); let k = 1;
        for (const q of covers){ lp.copy(v).applyMatrix4(q.inv); const bb = q.o.geometry.boundingBox || (q.o.geometry.computeBoundingBox(), q.o.geometry.boundingBox), c0 = bb.getCenter(new THREE.Vector3()), hs = bb.getSize(new THREE.Vector3()).multiplyScalar(.5);
          const e = ((lp.x - c0.x)/hs.x)**2 + ((lp.y - c0.y)/hs.y)**2 + ((lp.z - c0.z)/hs.z)**2; if (e < 1.15) { k = 0; break; } } for (const f of feats){ const dy = v.y - f.y, dd = Math.hypot(v.x - f.x, v.z - f.z, dy > 0 ? dy*.45 : dy); if (dd < .28) k = Math.min(k, Math.max(0, (dd - .1)/.18)**1.5); } L[i] = len*k*sl; }
      const layers = QL(28);
      for (let k = 1; k <= layers; k++){ const f = k/layers, g = geo.clone(), p = g.attributes.position;
        for (let i = 0; i < p.count; i++){ const nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i), side = 1 - Math.abs(ny)*.5, l = L[i];
          p.setXYZ(i, p.getX(i) + nx*l*f, p.getY(i) + ny*l*f - .9*l*f*f*side, p.getZ(i) + nz*l*f); }
        const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({map:furGrey(), color:new THREE.Color(c).multiplyScalar(.62 + .5*f).lerp(new THREE.Color(c).lerp(new THREE.Color('#fff4e6'), .5), Math.max(0, f - .7)*.8), roughness:1, alphaMap:am, alphaTest:.04 + f*.88}));
        m.receiveShadow = true; if (k < layers*.5) m.castShadow = true; m.position.copy(mesh.position); m.quaternion.copy(mesh.quaternion); m.scale.copy(mesh.scale); parent.add(m); } } };
})();
