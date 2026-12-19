// 毛絨 plush（material:"plush"）：長毛的定版配方，設計：octo。
// 參數：一縷一縷的成縷殼層（Voronoi 毛縷，越往尖端越收攏，alpha 不做 mipmap 才不糊）、往下垂、根部暗尖端亮、霧面。
// 毛長看部位大小：身體長、頭短一點、腳和嘴巴最短；眼睛鼻子周圍自動變短，不會蓋住臉。
// 比羊毛氈吃效能（殼層多），一盒放一兩隻就好；手機會自動減半層數。
(() => {
  const cache = {};
  // 淺色毛：根部不要壓太暗、毛縷密一點，不然露出的空隙會變成一溜一溜的暗紋（黑色本來就看不出來）
  const lum = c => { const h = {}; new THREE.Color(c).getHSL(h); return h.l; }, root = c => .5 + .2*lum(c);
  // 毛縷：N 縷，每縷半徑 r0～r0+r1 像素，keep 是有毛的比例
  function clumpTex(seed, N, r0, r1, keep){ if (cache[seed]) return cache[seed];
    const t = canvasTex(512, 512, (g, w, h) => { const r = rnd(seed), best = new Float32Array(w*h).fill(1), bri = new Float32Array(w*h);
      for (let i = 0; i < N; i++){ const cx = r()*w, cy = r()*h, rad = r0 + r()*r1, b = .75 + r()*.25, R = Math.ceil(rad);
        for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++){ const q = (dx*dx + dy*dy)/(rad*rad); if (q >= 1) continue;
          const x = ((Math.round(cx) + dx) % w + w) % w, y = ((Math.round(cy) + dy) % h + h) % h, o = y*w + x; if (q < best[o]){ best[o] = q; bri[o] = b; } } }
      const img = g.createImageData(w, h), d = img.data, rr = rnd(seed + 2);
      for (let o = 0; o < w*h; o++){ const k = 1 - Math.sqrt(best[o]), v = rr() < keep ? Math.pow(k, .6)*bri[o]*(.75 + rr()*.25) : 0; d[o*4] = d[o*4 + 1] = d[o*4 + 2] = v*255 | 0; d[o*4 + 3] = 255; }
      g.putImageData(img, 0, 0); });
    t.colorSpace = THREE.NoColorSpace; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return cache[seed] = t; }
  // 正面看的地方：殼層毛會露出一撮一撮的縫，真的毛絨正面是一整片密的；所以越正對鏡頭，毛縷之間的縫越填滿，側邊輪廓才保留一縷一縷
  const faceOn = m => { m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <alphatest_fragment>',
    'float foK = abs(dot(normalize(vNormal), normalize(vViewPosition))); foK = smoothstep(.25, .85, foK); diffuseColor.a = mix(diffuseColor.a, .42 + .58*diffuseColor.a, foK);\n#include <alphatest_fragment>'); };
    m.customProgramCacheKey = () => 'plushFaceOn'; return m; };
  let grey = null;
  const furGrey = () => grey || (grey = canvasTex(512, 512, (g, w, h) => { const r = rnd(502); g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++){ const x = r()*w, y = r()*h, l = 4 + r()*12, a = Math.PI/2 + (r() - .5)*.6; g.strokeStyle = r() < .5 ? 'rgba(120,120,120,.25)' : 'rgba(255,255,255,.3)'; g.lineWidth = .8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a)*l, y + Math.sin(a)*l); g.stroke(); } }, [3, 3]));
  const big = (L = 0) => clumpTex(521 + (L > .45 ? 1000 : 0), 340, 11, 9, L > .45 ? .88 : .7), mid = (L = 0) => clumpTex(571 + (L > .45 ? 1000 : 0), 700, 7, 6, L > .45 ? .85 : .65), small = (L = 0) => clumpTex(561 + (L > .45 ? 1000 : 0), 1500, 4, 4, L > .45 ? .82 : .6);
  const furLen = R => Math.max(.03, Math.min(.16, R*.17));
  CRITTER_MATS.plush = { all: true,
    // 五官要浮出來多少：大約毛長的六成，埋在毛裡、但不被蓋住
    lift: R => furLen(R)*.75,
    make: (c) => new THREE.MeshStandardMaterial({color:new THREE.Color(c).multiplyScalar(root(c)), roughness:1}),
    dress: (mesh, parent, c, feats = [], others = [], dyes = []) => { const geo = mesh.geometry; geo.computeBoundingSphere(); if (!geo.attributes.normal) geo.computeVertexNormals();
      const ws = new THREE.Vector3(); mesh.getWorldScale(ws); const R = mesh.userData.furR || geo.boundingSphere.radius*Math.max(ws.x, ws.y, ws.z);
      // 部位越大毛越長：身體 ~.15、頭 ~.09、腳和嘴 ~.035
      const len = furLen(R), am = (R < .3 ? small(lum(c)) : R < .55 ? mid(lum(c)) : big(lum(c))).clone();
      const rep = Math.max(1, Math.round(2*R/.72*1.1));
      // 球和錐的貼圖橫向被拉寬一倍，毛縷會變成橫的一溜一溜；橫向多鋪幾次，讓每一縷像尾巴那樣順著毛垂的方向細長
      const ty = mesh.geometry.type, ax = ty === 'TubeGeometry' ? 1 : ty === 'ConeGeometry' ? 3 : 4; am.repeat.set(rep*ax, rep); am.needsUpdate = true;
      const P = geo.attributes.position, n = geo.attributes.normal, v = new THREE.Vector3(), L = new Float32Array(P.count), toW = mesh.matrixWorld, sl = 1/Math.max(ws.x, ws.y, ws.z);
      // 被別的、比較小的毛絨部位蓋住的地方（像肚子那塊、嘴巴）不長毛，不然兩層毛會穿插成花斑
      const covers = others.filter(o => o !== mesh).map(o => { o.geometry.computeBoundingSphere(); const os = new THREE.Vector3(); o.getWorldScale(os); return {o, inv:o.matrixWorld.clone().invert(), r:o.geometry.boundingSphere.radius, R:o.geometry.boundingSphere.radius*Math.max(os.x, os.y, os.z)}; }).filter(q => q.R < R), lp = new THREE.Vector3();
      for (let i = 0; i < P.count; i++){ v.fromBufferAttribute(P, i).applyMatrix4(toW); let k = 1;
        for (const q of covers){ lp.copy(v).applyMatrix4(q.inv); const bb = q.o.geometry.boundingBox || (q.o.geometry.computeBoundingBox(), q.o.geometry.boundingBox), c0 = bb.getCenter(new THREE.Vector3()), hs = bb.getSize(new THREE.Vector3()).multiplyScalar(.5);
          const e = ((lp.x - c0.x)/hs.x)**2 + ((lp.y - c0.y)/hs.y)**2 + ((lp.z - c0.z)/hs.z)**2; if (e < 1.15) { k = 0; break; } } for (const f of feats){ const c0 = f.p || f, fr = f.r || .08, dy = v.y - c0.y, dd = Math.hypot(v.x - c0.x, v.z - c0.z, dy > 0 ? dy*.6 : dy); if (dd < fr + .09) k = Math.min(k, Math.max(0, (dd - fr*.85)/(fr*.15 + .09))**1.3); } L[i] = k > 0 ? len*k*sl : -.06*sl; }
      // 染色：腮紅附近的毛，越往毛尖越粉
      let tint = null; if (dyes.length){ const base = new THREE.Color(c), col = new Float32Array(P.count*3), w = new THREE.Vector3(); let any = false;
        for (let i = 0; i < P.count; i++){ w.fromBufferAttribute(P, i).applyMatrix4(toW); let r0 = 1, g0 = 1, b0 = 1;
          for (const d of dyes){ const t = Math.max(0, 1 - w.distanceTo(d.p)/(d.r*1.5)); if (t > 0){ any = true; const k = Math.min(1, t*1.6)*.8; r0 += (d.color.r/Math.max(.05, base.r) - 1)*k; g0 += (d.color.g/Math.max(.05, base.g) - 1)*k; b0 += (d.color.b/Math.max(.05, base.b) - 1)*k; } }
          col.set([Math.min(r0, 3), Math.min(g0, 3), Math.min(b0, 3)], i*3); }
        if (any) tint = new THREE.BufferAttribute(col, 3); }
      const layers = QL(20);
      for (let k = 1; k <= layers; k++){ const f = k/layers, g = geo.clone(), p = g.attributes.position; if (tint) g.setAttribute('color', tint);
        for (let i = 0; i < p.count; i++){ const nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i), side = 1 - Math.abs(ny)*.5, l = L[i];
          p.setXYZ(i, p.getX(i) + nx*l*f, p.getY(i) + ny*l*f - .9*l*f*f*side, p.getZ(i) + nz*l*f); }
        const m = new THREE.Mesh(g, faceOn(new THREE.MeshStandardMaterial({vertexColors:!!tint, map:furGrey(), color:new THREE.Color(c).multiplyScalar(root(c) + (1.05 - root(c))*f), roughness:1, alphaMap:am, alphaTest:.04 + f*.88})));
        m.receiveShadow = true; if (k < layers*.4) m.castShadow = true; m.position.copy(mesh.position); m.quaternion.copy(mesh.quaternion); m.scale.copy(mesh.scale); parent.add(m); } } };
})();
