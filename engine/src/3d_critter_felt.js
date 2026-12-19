// 羊毛氈 felt（material:"felt"）：戳針羊毛氈的定版配方，設計：octo。
// 參數：雜色羊毛（約 12% 白纖維，深色會自動少一點）、纖維凹凸 + 針眼、邊光、4 層薄殼、側面少量白毛束。
// 任何顏色都能用；捏動物的 material / materials 寫 "felt" 就是它。
(() => {
  const mixC = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
  const light = c => { const h = {}; new THREE.Color(c).getHSL(h); return h.l; };
  const cols = c => [mixC(c, '#ffffff', .14), mixC(c, '#1a1410', .12), mixC(c, '#1a1410', .22), mixC(c, '#ffffff', .26), mixC(c, '#f6f3ee', light(c) > .7 ? 1 : .55), new THREE.Color(c).offsetHSL(.03, 0, 0).getHexString().replace(/^/, '#')];
  function fiber(g, r, x, y, l, a, col, alpha, lw){ g.strokeStyle = col; g.globalAlpha = alpha; g.lineWidth = lw; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 1)*l*.5, y + Math.sin(a + 1)*l*.5, x + Math.cos(a)*l, y + Math.sin(a)*l); g.stroke(); }
  function heather(g, w, h, base, seed, k){ const r = rnd(seed), cs = cols(base); g.globalAlpha = 1; g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 300*k; i++){ const x = r()*w, y = r()*h, rr = 20 + r()*60, c = cs[r()*4 | 0], gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, c + '66'); gr.addColorStop(1, c + '00'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr*2, rr*2); }
    for (let i = 0; i < 14000*k; i++) fiber(g, r, r()*w, r()*h, 6 + r()*22, r()*Math.PI*2, cs[r() < .08 ? 4 : r()*6 | 0], .25 + r()*.45, .6 + r()*1.1);
    g.globalAlpha = 1; }
  function bumpDraw(g, w, h, seed, k){ const r = rnd(seed); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 12000*k; i++){ const v = r() < .5 ? 210 : 60; fiber(g, r, r()*w, r()*h, 6 + r()*20, r()*Math.PI*2, `rgb(${v},${v},${v})`, .2 + r()*.4, .8 + r()); }
    for (let i = 0; i < 1600*k; i++){ const x = r()*w, y = r()*h, s = 1.2 + r()*2.2, gr = g.createRadialGradient(x, y, 0, x, y, s*2); gr.addColorStop(0, 'rgba(40,40,40,.55)'); gr.addColorStop(1, 'rgba(40,40,40,0)'); g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(x - s*2, y - s*2, s*4, s*4); }
    g.globalAlpha = 1; }
  function rimify(m, strength, c){ const v = new THREE.Color(c).lerp(new THREE.Color('#ffffff'), .5); m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>',
    `float rimF = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.4); outgoingLight = mix(outgoingLight, vec3(${v.r.toFixed(3)}, ${v.g.toFixed(3)}, ${v.b.toFixed(3)})*(0.55 + 0.45*outgoingLight), rimF*${strength.toFixed(2)});\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'rim' + c; return m; }
  let bumpT = null; const bump = () => bumpT || (bumpT = (t => (t.colorSpace = THREE.NoColorSpace, t))(canvasTex(1024, 512, (g, w, h) => bumpDraw(g, w, h, 1203, 1.8))));
  const shellA = canvasTex(512, 512, (g, w, h) => { const r = rnd(1301); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++){ const v = 110 + r()*145 | 0; fiber(g, r, r()*w, r()*h, 5 + r()*14, r()*Math.PI*2, `rgb(${v},${v},${v})`, 1, .8 + r()*.9); } g.globalAlpha = 1; });
  shellA.colorSpace = THREE.NoColorSpace;
  const tuftT = canvasTex(128, 96, (g, w, h) => { const r = rnd(1401); g.clearRect(0, 0, w, h);
    for (let i = 0; i < 26; i++){ const x0 = w/2 + (r() - .5)*30, a = -Math.PI/2 + (r() - .5)*1.5, l = h*(.45 + r()*.55), bend = (r() - .5)*40; const gr = g.createLinearGradient(x0, h, x0 + Math.cos(a)*l, h + Math.sin(a)*l); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.strokeStyle = gr; g.lineWidth = 1 + r()*1.6; g.beginPath(); g.moveTo(x0, h); g.quadraticCurveTo(x0 + Math.cos(a)*l*.5 + bend, h + Math.sin(a)*l*.5, x0 + Math.cos(a)*l, h + Math.sin(a)*l); g.stroke(); } });
  const maps = {};
  const mapOf = (c, seed) => maps[c] || (maps[c] = canvasTex(1024, 512, (g, w, h) => heather(g, w, h, c, 1201 + seed, 1.8)));
  CRITTER_MATS.felt = {
    make: (c, seed) => rimify(new THREE.MeshStandardMaterial({map:mapOf(c, seed), bumpMap:bump(), bumpScale:3, roughness:1}), .4, c),
    dress: (mesh, parent, c) => { const geo = mesh.geometry, len = .03, layers = 4, am = shellA.clone(); am.repeat.set(8, 4); am.needsUpdate = true;
      if (!geo.attributes.normal) geo.computeVertexNormals();
      for (let k = 1; k <= layers; k++){ const f = k/layers, g = geo.clone(), p = g.attributes.position, n = g.attributes.normal;
        for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i)*len*f, p.getY(i) + n.getY(i)*len*f, p.getZ(i) + n.getZ(i)*len*f);
        const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({map:mapOf(c, 0), color:new THREE.Color('#ffffff').lerp(new THREE.Color(c).lerp(new THREE.Color('#ffffff'), .25), f*.6), roughness:1, alphaMap:am, alphaTest:.3 + f*.6}));
        m.position.copy(mesh.position); m.quaternion.copy(mesh.quaternion); m.scale.copy(mesh.scale); m.receiveShadow = true; parent.add(m); }
      // 少量白毛束：側面和底下多、頂上少
      const r = rnd(17 + Math.round(mesh.position.y*100)), p = geo.attributes.position, nn = geo.attributes.normal, count = 160, pg = new THREE.PlaneGeometry(.13, .09); pg.translate(0, .045, 0);
      const tc = mixC(c, '#ffffff', light(c) > .7 ? .6 : .3), mat = new THREE.MeshStandardMaterial({map:tuftT, color:tc, emissive:new THREE.Color(tc).multiplyScalar(.22), emissiveMap:tuftT, roughness:1, alphaTest:.12, transparent:true, depthWrite:false, side:THREE.DoubleSide});
      const im = new THREE.InstancedMesh(pg, mat, count), o = new THREE.Object3D(), Y = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), N = new THREE.Vector3(); mesh.updateMatrix(); const nm = new THREE.Matrix3().getNormalMatrix(mesh.matrix); let placed = 0, guard = 0;
      while (placed < count && guard++ < count*8){ const i = r()*p.count | 0; P.fromBufferAttribute(p, i).applyMatrix4(mesh.matrix); N.fromBufferAttribute(nn, i).applyMatrix3(nm).normalize(); if (N.y > .55 && r() > .35) continue; if (N.y < -.6) continue;
        const tilt = new THREE.Vector3(r() - .5, r() - .5, r() - .5).multiplyScalar(1.1).add(N).normalize(); o.position.copy(P).addScaledVector(N, -.02); o.quaternion.setFromUnitVectors(Y, tilt); o.rotateY(r()*Math.PI*2); const s = .7 + r()*.7; o.scale.set(s, s, s); o.updateMatrix(); im.setMatrixAt(placed++, o.matrix); }
      im.count = placed; parent.add(im); } };
})();
