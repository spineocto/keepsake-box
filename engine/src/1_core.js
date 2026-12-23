// ================= 核心：引擎、光、材質、小工具 =================
const THREE = window.__THREE; // three.js 以普通 <script> 內嵌（不再用 blob 動態 import，網頁殼不讓載）
const R = JSON.parse(document.getElementById('recipe').textContent.replace('/*RECIPE*/', '').replace('/*END*/', ''));
await Promise.all([document.fonts.load('80px Caveat'), document.fonts.load('60px Hand', document.getElementById('recipe').textContent.slice(0, 4000))]).catch(() => {});
window.__whenReady = new Promise(res => { window.__readyResolve = res; });
const PAL = Object.assign({desk:'#d9cab6', box:'#b98a5c', ribbon:'#a8434a', tissue:'#fbf7f2', accent:'#7a55b0', ink:'#3b2f2a', paper:'#f6eedd', seal:'#8a2f3a'}, R.colors || {});
const W = () => innerWidth, H = () => innerHeight;
// 畫質：手機、小螢幕、核心少的機器自動減量（毛絨層數減半、像素比 1.5）；recipe.quality 'low'/'high' 可以強制
const Q = {low: R.quality === 'low' || (R.quality !== 'high' && (matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600 || (navigator.hardwareConcurrency || 8) <= 4))};
const QL = n => Q.low ? Math.max(2, Math.ceil(n*.5)) : n;
const renderer = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true, powerPreference:'high-performance'});
// 手機也先用清楚的 2 倍；畫面卡的話 5_ui 的 loop 會自己往下調
const AQ = {dpr:Math.min(devicePixelRatio, 2), sum:0, n:0, last:0};
renderer.setPixelRatio(AQ.dpr); renderer.setSize(W(), H());
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.autoClear = false;
document.getElementById('gl').appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(PAL.desk);
scene.fog = new THREE.Fog(PAL.desk, 40, 95);
const cam = new THREE.PerspectiveCamera(30, W()/H(), .1, 200);
cam.layers.enable(1);

// ---- 光：暖色主光左上，冷補光，天光 ----
const hemi = new THREE.HemisphereLight('#fff4e6', '#b49c84', 1.0); hemi.layers.enableAll(); scene.add(hemi);
const key = new THREE.DirectionalLight('#ffe3c2', 2.5); key.position.set(-7, 12, 7); key.castShadow = true; key.layers.enableAll();
key.shadow.mapSize.set(innerWidth < 700 ? 1024 : 2048, innerWidth < 700 ? 1024 : 2048); key.shadow.radius = 6; key.shadow.bias = -.0004; key.shadow.normalBias = .02;
Object.assign(key.shadow.camera, {left:-9, right:9, top:9, bottom:-9, near:1, far:40}); scene.add(key);
const rim = new THREE.DirectionalLight('#d6e4ff', .6); rim.position.set(8, 5, -8); rim.layers.enableAll(); scene.add(rim);

// ---- 程序紋理 ----
function rnd(s){ s = s % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function canvasTex(w, h, draw, rep, data){ const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = data ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; return t; }
function noiseTex(seed, scale, rep){ const r = rnd(seed); return canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++){ const v = 110 + r()*40; g.fillStyle = `rgba(${v},${v},${v},${.25 + r()*.35})`; const s = scale*(.4 + r()); g.beginPath(); g.ellipse(r()*w, r()*h, s, s*(.5 + r()*.6), r()*3, 0, 7); g.fill(); } }, rep, true); }
const clayBump = noiseTex(7, 3, [2, 2]);
const C3 = c => new THREE.Color(c);
function mixHex(a, b, t){ return '#' + C3(a).lerp(C3(b), t).getHexString(); }
const clay = (c, rough = .92) => new THREE.MeshStandardMaterial({color:c, roughness:rough, metalness:0, bumpMap:clayBump, bumpScale:1.4});
const brass = new THREE.MeshStandardMaterial({color:'#d4ad66', roughness:.5, metalness:.3, bumpMap:clayBump, bumpScale:.4});
const woodTex = canvasTex(512, 256, (g, w, h) => { const r = rnd(3); g.fillStyle = '#8a5a3a'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 2){ const k = Math.sin(y*.07 + Math.sin(y*.013)*4)*.5 + .5; g.fillStyle = `rgba(${60 + k*40},${34 + k*24},${18 + k*12},${.18 + r()*.18})`; g.fillRect(0, y, w, 2); }
  for (let i = 0; i < 40; i++){ g.strokeStyle = 'rgba(50,28,14,.25)'; g.lineWidth = .8; g.beginPath(); const y = r()*h; g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x*.02 + i)*3); g.stroke(); } });
const woodM = new THREE.MeshStandardMaterial({map:woodTex, bumpMap:clayBump, bumpScale:.8, roughness:.88, color:'#f4e8dc'});
// 牛皮紙：細纖維、斑駁
function kraftTex(base, seed){ return canvasTex(512, 512, (g, w, h) => { const r = rnd(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++){ const gr = g.createRadialGradient(r()*w, r()*h, 0, r()*w, r()*h, 60 + r()*120); gr.addColorStop(0, `rgba(${r() < .5 ? '60,35,15' : '255,240,220'},${.06*r()})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
  for (let i = 0; i < 5000; i++){ g.strokeStyle = r() < .6 ? `rgba(70,40,18,${r()*.22})` : `rgba(255,235,205,${r()*.25})`; g.lineWidth = .6 + r()*.8; g.beginPath(); const x = r()*w, y = r()*h, a = r()*7, l = 2 + r()*9; g.moveTo(x, y); g.lineTo(x + Math.cos(a)*l, y + Math.sin(a)*l); g.stroke(); } }, [1, 1]); }
// 毛氈：雜色羊毛
function feltTex(base, seed){ const b = C3(base); return canvasTex(512, 512, (g, w, h) => { const r = rnd(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
  const tints = [b.clone().offsetHSL(0, -.12, .12), b.clone().offsetHSL(.03, 0, -.08), b.clone().offsetHSL(-.04, .05, .05), b.clone().offsetHSL(0, -.25, .2)];
  for (let i = 0; i < 9000; i++){ const c = tints[i % 4]; g.strokeStyle = `rgba(${c.r*255|0},${c.g*255|0},${c.b*255|0},${.25 + r()*.4})`; g.lineWidth = .7 + r()*1.3; g.beginPath(); const x = r()*w, y = r()*h, a = r()*7, l = 4 + r()*14; g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 1)*l*.5, y + Math.sin(a + 1)*l*.5, x + Math.cos(a)*l, y + Math.sin(a)*l); g.stroke(); } }, [3, 3]); }
const feltBump = canvasTex(512, 512, (g, w, h) => { const r = rnd(77); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 12000; i++){ const v = r() < .5 ? 60 : 200; g.strokeStyle = `rgba(${v},${v},${v},${r()*.35})`; g.lineWidth = .8 + r(); g.beginPath(); const x = r()*w, y = r()*h, a = r()*7, l = 3 + r()*10; g.moveTo(x, y); g.lineTo(x + Math.cos(a)*l, y + Math.sin(a)*l); g.stroke(); } }, [3, 3], true);
const feltCache = {};
function felt(c){ if (!feltCache[c]) feltCache[c] = new THREE.MeshStandardMaterial({color:'#ffffff', map:feltTex(c, c.length*31 + parseInt(c.slice(1), 16) % 997), roughness:1, metalness:0, bumpMap:feltBump, bumpScale:3}); return feltCache[c]; }

// 手捏的不完美
function lumpy(geo, amt = .025, seed = 1){ const p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++){ v.fromBufferAttribute(p, i); const n = Math.sin(v.x*7.1 + seed)*Math.sin(v.y*6.3 + seed*2)*Math.sin(v.z*5.7 + seed*3) + .5*Math.sin(v.x*17 + seed)*Math.sin(v.y*15 + seed)*Math.sin(v.z*13); v.multiplyScalar(1 + n*amt); p.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals(); return geo; }
// 把一件東西裡不會動的小零件按材質合併成一個網格：畫面一模一樣，但一次畫完，不用畫幾百次。
// 會動的部分是自己量出來的：先記下每個零件的位置，讓 tick 跑兩下，有變的就是會動的，整條分支都不碰。
// 一件東西如果用 InstancedMesh 畫（一根一根的刺、雪花），量大小時一根一根量，跟以前每根是獨立網格時一樣緊，不會因為整團的外框被轉斜而變大
{ const _ebo = THREE.Box3.prototype.expandByObject, _M = new THREE.Matrix4(), _b = new THREE.Box3();
  THREE.Box3.prototype.expandByObject = function(o, precise){ if (!(o.isInstancedMesh && o.userData.solid)) return _ebo.call(this, o, precise);
    o.updateWorldMatrix(false, false); const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox();
    for (let i = 0; i < o.count; i++){ o.getMatrixAt(i, _M); _M.premultiply(o.matrixWorld); this.union(_b.copy(g.boundingBox).applyMatrix4(_M)); }
    for (const c of o.children) this.expandByObject(c, precise); return this; }; }
const _matSig = new WeakMap();
function matSig(m){ if (_matSig.has(m)) return _matSig.get(m); const out = [m.type];
  for (const k of Object.keys(m).sort()){ if (/^(uuid|id|name|version|userData|_.*)$/.test(k)) continue; const v = m[k];
    if (v && v.isColor) out.push(k + v.getHex()); else if (v && v.isTexture) out.push(k + v.uuid); else if (v && v.isVector2) out.push(k + v.x + ',' + v.y);
    else if (typeof v === 'function') out.push(k + v.toString()); else if (v == null || typeof v !== 'object') out.push(k + v); else out.push(k + '#' + (v.uuid || Math.random())); }
  const sig = out.join('|'); _matSig.set(m, sig); return sig; }
function mergeStatic(root){
  const tick = root.userData.tick, anim = new Set(), keep = [];
  root.traverse(o => keep.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone(), o.visible]));
  if (tick){ const diff = () => keep.forEach(([o, p, q, s, v]) => { if (!o.position.equals(p) || !o.quaternion.equals(q) || !o.scale.equals(s) || o.visible !== v) anim.add(o); });
    for (const [t, a] of [[1.37, true], [2.91, true], [.53, false], [4.2, true]]){ try { tick(t, a, true); } catch (e){} diff(); }
    keep.forEach(([o, p, q, s, v]) => { o.position.copy(p); o.quaternion.copy(q); o.scale.copy(s); o.visible = v; }); }
  root.updateMatrixWorld(true); const groups = new Map(), mats = new Map();
  root.traverse(o => { if (!o.isMesh || o === root || anim.has(o) || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(o.material) || o.userData.keep) return;
    const g = o.geometry; if (g.groups.length || Object.keys(g.morphAttributes).length || o.customDepthMaterial || o.customDistanceMaterial || o.renderOrder || o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender) return;
    let frame = o.parent; for (let a = o; a; a = a.parent){ if (!a.visible || a.userData.keep) return; if (a === root) break; } while (frame !== root && !anim.has(frame)) frame = frame.parent;
    const names = Object.keys(g.attributes).sort(); if (names.some(n => g.attributes[n].isInterleavedBufferAttribute)) return;
    const M = frame.matrixWorld.clone().invert().multiply(o.matrixWorld); if (M.determinant() <= 0) return;
    const ms = matSig(o.material); if (!mats.has(ms)) mats.set(ms, o.material);
    const key = [frame.uuid, ms, o.castShadow, o.receiveShadow, o.layers.mask, !!g.index, names.map(n => n + g.attributes[n].itemSize + g.attributes[n].array.constructor.name).join()].join('|');
    if (!groups.has(key)) groups.set(key, {frame, mat:mats.get(ms), list:[]}); groups.get(key).list.push([o, M]); });
  let saved = 0;
  groups.forEach(({frame, mat, list}) => { if (list.length < 2) return; const [o0] = list[0], names = Object.keys(o0.geometry.attributes), parts = list.map(([o, M]) => o.geometry.clone().applyMatrix4(M));
    const out = new THREE.BufferGeometry(); names.forEach(n => { const a0 = parts[0].attributes[n], len = parts.reduce((t, g) => t + g.attributes[n].array.length, 0), arr = new a0.array.constructor(len); let off = 0; parts.forEach(g => { arr.set(g.attributes[n].array, off); off += g.attributes[n].array.length; }); out.setAttribute(n, new THREE.BufferAttribute(arr, a0.itemSize, a0.normalized)); });
    if (o0.geometry.index){ const idx = new Uint32Array(parts.reduce((t, g) => t + g.index.count, 0)); let off = 0, base = 0; parts.forEach(g => { const a = g.index.array; for (let i = 0; i < a.length; i++) idx[off + i] = a[i] + base; off += a.length; base += g.attributes.position.count; }); out.setIndex(new THREE.BufferAttribute(idx, 1)); }
    out.computeBoundingSphere(); out.computeBoundingBox(); const m = new THREE.Mesh(out, mat); m.castShadow = o0.castShadow; m.receiveShadow = o0.receiveShadow; m.layers.mask = o0.layers.mask; m.name = 'merged';
    list.forEach(([o]) => o.parent.remove(o)); parts.forEach(g => g.dispose()); frame.add(m); saved += list.length - 1; });
  return saved; }
function mesh(geo, mat, x = 0, y = 0, z = 0){ const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; }
function roundBox(w, h, d, r, bevel = .06){ const s = new THREE.Shape(), x = -w/2, y = -d/2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d); s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, {depth:Math.max(.001, h - 2*bevel), bevelEnabled:bevel > 0, bevelThickness:bevel, bevelSize:bevel, bevelSegments:4, curveSegments:10}); g.rotateX(-Math.PI/2); g.translate(0, bevel, 0); return g; }
// 羊毛氈：飛出來的細毛
function strays(target, col, n, len, seed){
  const r = rnd(seed), geo = new THREE.CylinderGeometry(.0028, .0012, 1, 3, 1); geo.translate(0, .5, 0);
  const inst = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({color:col, roughness:1}), n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  const src = target.geometry, pos = src.attributes.position, nor = src.attributes.normal, p = new THREE.Vector3(), d = new THREE.Vector3();
  for (let i = 0; i < n; i++){ const j = r()*pos.count | 0; p.fromBufferAttribute(pos, j); d.fromBufferAttribute(nor, j);
    d.add(new THREE.Vector3(r() - .5, r() - .5, r() - .5).multiplyScalar(1.6)).normalize(); q.setFromUnitVectors(up, d);
    m.compose(p, q, new THREE.Vector3(1, len*(.4 + r()), 1)); inst.setMatrixAt(i, m); }
  inst.position.copy(target.position); inst.quaternion.copy(target.quaternion); inst.scale.copy(target.scale); return inst; }
// 文字畫到紙上
const FONT_HAND = '"Hand","Iansui","PingFang TC","Noto Sans CJK TC",serif', FONT_LAT = '"Caveat","Hand",cursive';
function paperFill(g, w, h, base, seed){ const r = rnd(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < w*h/60; i++){ g.fillStyle = r() < .5 ? `rgba(120,90,50,${r()*.06})` : `rgba(255,255,255,${r()*.12})`; g.fillRect(r()*w, r()*h, 1 + r()*8, 1 + r()*1.4); }
  const gr = g.createRadialGradient(w/2, h/2, Math.min(w, h)*.3, w/2, h/2, Math.max(w, h)*.62); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(120,80,30,.14)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
// 手抄紙：米白的紙漿雲紋、短短捲捲的纖維、零星的小花瓣和草屑（壓在紙裡的那種）
function handmadeFill(g, w, h, base, seed, o = {}){ const r = rnd(seed), T = _toneOf(base); g.fillStyle = T(0); g.fillRect(0, 0, w, h);
  for (let i = 0; i < w*h/2600; i++){ const x = r()*w, y = r()*h, rr = 20 + r()*90, gr = g.createRadialGradient(x, y, 0, x, y, rr), k = (r() - .55)*.06; gr.addColorStop(0, T(k, .55)); gr.addColorStop(1, T(k, 0)); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr*2, rr*2); }
  for (let i = 0; i < w*h/90; i++){ let x = r()*w, y = r()*h, a = r()*Math.PI*2; const L = 6 + r()*r()*40, k = r() < .65 ? .05 + r()*.05 : -.07 - r()*.05;
    g.strokeStyle = T(k, .25 + r()*.35); g.lineWidth = .5 + r()*.8; g.beginPath(); g.moveTo(x, y); for (let s2 = 0; s2 < L; s2 += 3){ a += (r() - .5)*.9; x += Math.cos(a)*3; y += Math.sin(a)*3; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < w*h/700; i++){ g.fillStyle = T(-.12 - r()*.1, .25 + r()*.3); g.fillRect(r()*w, r()*h, 1 + r()*1.5, 1 + r()*1.5); }
  const incl = o.petals == null ? 1 : o.petals; const pc = ['#b9a2d8', '#d8a6b4', '#c9b3e0', '#a7b98e', '#e3c79a'];
  for (let i = 0; i < w*h/26000*incl; i++){ const x = r()*w, y = r()*h, c = pc[(r()*pc.length)|0], s = 2.5 + r()*5; g.save(); g.translate(x, y); g.rotate(r()*7); g.globalAlpha = .35 + r()*.35; g.fillStyle = c;
    g.beginPath(); g.ellipse(0, 0, s, s*(.35 + r()*.35), 0, 0, 7); g.fill(); if (r() < .4){ g.beginPath(); g.ellipse(s*.9, s*.3, s*.7, s*.25, .6, 0, 7); g.fill(); } g.restore(); } }
function wrapLines(g, text, maxW){ const out = []; String(text || '').split('\n').forEach(par => { let line = ''; for (const ch of par){ if (g.measureText(line + ch).width > maxW && line){ out.push(line); line = ch; } else line += ch; } out.push(line); }); return out; }
function noteTex(text, opts = {}){ const w = opts.w || 1024, h = opts.h || 640; return canvasTex(w, h, g => {
  paperFill(g, w, h, opts.paper || PAL.paper, opts.seed || 5);
  const B = opts.box || [.1, .1, .9, .9], bw = (B[2] - B[0])*w, bh = (B[3] - B[1])*h, bx = (B[0] + B[2])/2*w, by = (B[1] + B[3])/2*h;
  let fs = opts.size || 64; g.font = `${fs}px ${FONT_HAND}`; let lines = wrapLines(g, text, bw);
  while (lines.length*fs*1.6 > bh && fs > 26){ fs -= 4; g.font = `${fs}px ${FONT_HAND}`; lines = wrapLines(g, text, bw); }
  g.fillStyle = opts.ink || '#4a3a5e'; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => g.fillText(l, bx, by + (i - (lines.length - 1)/2)*fs*1.6));
  if (opts.sign){ const sa = opts.signAt || [.9, .9]; g.font = `${fs*.9}px ${FONT_LAT}`; g.fillStyle = PAL.accent; g.textAlign = 'right'; g.fillText(opts.sign, w*sa[0], h*sa[1]); } }); }
// 軟邊盒片：圓角、微微不平、上緣有一點撕過的毛邊（紙盒不是機器切的）
function softBox(w, h, d, r = .035, o = {}){
  const E = 3, nx = Math.max(4, Math.round(w/.12)), ny = Math.max(4, Math.round(h/.12)), nz = Math.max(4, Math.round(d/.12));
  const g = new THREE.BoxGeometry(1, 1, 1, nx + 2*E, ny + 2*E, nz + 2*E), p = g.attributes.position, v = new THREE.Vector3(), seed = o.seed || 1, H = [w/2, h/2, d/2], N = [nx + 2*E, ny + 2*E, nz + 2*E];
  const remap = (u, half, n) => { const t = u + .5, e = E/n, rr = Math.min(r, half*.95); if (t < e) return -half + (t/e)*rr; if (t > 1 - e) return half - ((1 - t)/e)*rr; return -half + rr + (t - e)/(1 - 2*e)*(2*half - 2*rr); };
  for (let i = 0; i < p.count; i++){
    v.fromBufferAttribute(p, i); const q = [remap(v.x, H[0], N[0]), remap(v.y, H[1], N[1]), remap(v.z, H[2], N[2])];
    const rr = [0, 1, 2].map(a => Math.min(r, H[a]*.95)), inner = q.map((c, a) => Math.max(-H[a] + rr[a], Math.min(H[a] - rr[a], c)));
    const dv = new THREE.Vector3(q[0] - inner[0], q[1] - inner[1], q[2] - inner[2]), L = dv.length();
    if (L > 1e-6){ dv.multiplyScalar(Math.min(rr[0], rr[1], rr[2])/L); }
    let x = inner[0] + dv.x, y = inner[1] + dv.y, z = inner[2] + dv.z;
    const wob = (Math.sin(x*2.3 + seed)*Math.sin(z*2.9 + seed*1.7) + Math.sin(y*3.1 + x*1.3 + seed*2.3)*.6)*(o.wob ?? .012);
    if (L > 1e-6 || true){ const n = new THREE.Vector3(x - inner[0], y - inner[1], z - inner[2]); if (n.lengthSq() > 1e-9){ n.normalize(); x += n.x*wob; y += n.y*wob; z += n.z*wob; } }
    if (o.deckle && y > H[1] - rr[1]*1.5){ const k = Math.sin(x*23 + z*19 + seed)*.5 + Math.sin(x*57 - z*41 + seed*3)*.35 + Math.sin(x*131 + z*97)*.15; y += k*o.deckle; }
    p.setXYZ(i, x, y, z);
  }
  if (o.uvTile){ const nm = g.attributes.normal, uv = g.attributes.uv, q = new THREE.Vector3(); for (let i = 0; i < p.count; i++){ q.fromBufferAttribute(p, i); const ax = Math.abs(nm.getX(i)), ay = Math.abs(nm.getY(i));
      if (ay > .5) uv.setXY(i, q.x/o.uvTile, q.z/o.uvTile); else if (ax > .5) uv.setXY(i, q.z/o.uvTile + .37, q.y/o.uvTile); else uv.setXY(i, q.x/o.uvTile + .61, q.y/o.uvTile); } uv.needsUpdate = true; }
  g.computeVertexNormals(); return g;
}
// 包裝紙：牛皮紙的底色＋纖維＋紙屑點＋淺摺線（貼圖，世界尺寸平鋪）
function wrapTex(hex, seed){ const base = C3(hex).getRGB({}, THREE.SRGBColorSpace);
  const tone = k => { const f = 1 + k*.35; return `${Math.min(255, base.r*255*f)|0},${Math.min(255, base.g*255*f)|0},${Math.min(255, base.b*255*f)|0}`; };
  return canvasTex(512, 512, (g, w, h) => { const r = rnd(seed);
    g.fillStyle = `rgb(${tone(0)})`; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++){ const x = r()*w, y = r()*h, rr = 60 + r()*160, k = (r() - .5)*.12, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(${tone(k)},.5)`); gr.addColorStop(1, `rgba(${tone(k)},0)`); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr*2, rr*2); }
    for (let i = 0; i < 7000; i++){ const x = r()*w, y = r()*h, a = r()*Math.PI*2, l = 3 + r()*r()*30, k = r() < .55 ? .12 + r()*.2 : -.1 - r()*.16;
      g.strokeStyle = `rgba(${tone(k)},${.2 + r()*.35})`; g.lineWidth = .5 + r()*.8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + .9)*l*.5, y + Math.sin(a + .9)*l*.5, x + Math.cos(a)*l, y + Math.sin(a)*l); g.stroke(); }
    for (let i = 0; i < 2200; i++){ const k = r() < .6 ? -.35 - r()*.25 : .3; g.fillStyle = `rgba(${tone(k)},${.35 + r()*.4})`; g.fillRect(r()*w, r()*h, 1 + (r() < .2), 1); }
    for (let i = 0; i < 10; i++){ const x1 = r()*w, y1 = r()*h, a = r()*Math.PI, l = 60 + r()*220, x2 = x1 + Math.cos(a)*l, y2 = y1 + Math.sin(a)*l, s2 = .45 + r()*.5;
      g.lineWidth = 1.4; g.strokeStyle = `rgba(${tone(-.2*s2)},.45)`; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      g.strokeStyle = `rgba(${tone(.18*s2)},.4)`; g.beginPath(); g.moveTo(x1 + 1.5*Math.sin(a), y1 - 1.5*Math.cos(a)); g.lineTo(x2 + 1.5*Math.sin(a), y2 - 1.5*Math.cos(a)); g.stroke(); } }); }
// 揉過再攤平的紙：一條條帳篷形的長摺痕，只做成法線（改光影、不改形狀，所以東西貼上去不會穿模）。四邊可以無縫平鋪
function creaseNormalTex(seed, n = 256, count = 34, k = .2){ const r = rnd(seed), H = new Float32Array(n*n);
  const cr = Array.from({length:count}, () => { const a = r()*Math.PI; return {x:r(), y:r(), cx:Math.cos(a), cy:Math.sin(a), w:.04 + r()*.1, h:(r() - .5)*2*(.4 + r()*.6), len:.12 + r()*.4}; });
  const wrap = d => d - Math.round(d);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++){ const u = i/n, v = j/n; let d = 0;
    for (const c of cr){ const dx = wrap(u - c.x), dy = wrap(v - c.y), dist = dx*c.cx + dy*c.cy, along = -dx*c.cy + dy*c.cx, fade = Math.max(0, 1 - Math.abs(along)/c.len); if (fade > 0) d += c.h*c.w*Math.max(0, 1 - Math.abs(dist)/c.w)*fade; }
    H[j*n + i] = d; }
  const t = canvasTex(n, n, (g) => { const im = g.createImageData(n, n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++){ const hx = (H[j*n + (i + 1) % n] - H[j*n + (i + n - 1) % n])*n/2, hy = (H[((j + 1) % n)*n + i] - H[((j + n - 1) % n)*n + i])*n/2;
      let nx = -hx*k, ny = -hy*k, nz = 1; const L = Math.hypot(nx, ny, nz); nx /= L; ny /= L; nz /= L; const o = (j*n + i)*4;
      im.data[o] = (nx*.5 + .5)*255; im.data[o + 1] = (ny*.5 + .5)*255; im.data[o + 2] = (nz*.5 + .5)*255; im.data[o + 3] = 255; }
    g.putImageData(im, 0, 0); });
  t.colorSpace = THREE.NoColorSpace; return t; }
// 整個包起來的禮物紙：每一面一張自己的紙貼圖（世界尺寸一樣細），兩頭是包禮物摺進去的梯形摺邊，背面一條接縫
// kind: 'side' 一般面、'end' 兩頭摺邊、'seam' 背面接縫。w,h 是這一面的世界尺寸（end/side/seam 的 h 是整個禮物的總高）
function wrapFaceTex(kind, w, h, hex, seed, stamp){ const PX = Math.min(Q.low ? 110 : 150, (Q.low ? 1280 : 2048)/Math.max(w, h)), cw = Math.round(w*PX), ch = Math.round(h*PX), base = C3(hex).getRGB({}, THREE.SRGBColorSpace), A = cw*ch/(512*512);
  const tone = k => { const f = 1 + k*.35; return `${Math.min(255, base.r*255*f)|0},${Math.min(255, base.g*255*f)|0},${Math.min(255, base.b*255*f)|0}`; };
  return canvasTex(cw, ch, (g) => { const r = rnd(seed); g.fillStyle = `rgb(${tone(0)})`; g.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 120*A; i++){ const x = r()*cw, y = r()*ch, rr = 60 + r()*160, k = (r() - .5)*.12, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(${tone(k)},.5)`); gr.addColorStop(1, `rgba(${tone(k)},0)`); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr*2, rr*2); }
    for (let i = 0; i < 7000*A; i++){ const x = r()*cw, y = r()*ch, a = r()*Math.PI*2, l = 3 + r()*r()*30, k = r() < .55 ? .12 + r()*.2 : -.1 - r()*.16;
      g.strokeStyle = `rgba(${tone(k)},${.2 + r()*.35})`; g.lineWidth = .5 + r()*.8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + .9)*l*.5, y + Math.sin(a + .9)*l*.5, x + Math.cos(a)*l, y + Math.sin(a)*l); g.stroke(); }
    for (let i = 0; i < 2200*A; i++){ const k = r() < .6 ? -.35 - r()*.25 : .3; g.fillStyle = `rgba(${tone(k)},${.35 + r()*.4})`; g.fillRect(r()*cw, r()*ch, 1 + (r() < .2), 1); }
    const crease = (x1, y1, x2, y2, s2 = 1) => { const nx = -(y2 - y1), ny = x2 - x1, L = Math.hypot(nx, ny) || 1, ox = nx/L*1.6, oy = ny/L*1.6;
      g.lineWidth = 1.6; g.strokeStyle = `rgba(${tone(-.22*s2)},.55)`; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      g.strokeStyle = `rgba(${tone(.2*s2)},.5)`; g.beginPath(); g.moveTo(x1 + ox, y1 + oy); g.lineTo(x2 + ox, y2 + oy); g.stroke(); };
    for (let i = 0; i < 8*A + 3; i++){ const x = r()*cw, y = r()*ch, a = r()*Math.PI, l = 60 + r()*260; crease(x, y, x + Math.cos(a)*l, y + Math.sin(a)*l, .45 + r()*.5); }
    const flap = (poly, k) => { g.save(); g.beginPath(); poly.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath();
      g.shadowColor = `rgba(${tone(-.75)},.85)`; g.shadowBlur = 16; g.shadowOffsetY = 5; g.fillStyle = `rgba(${tone(k)},.75)`; g.fill(); g.restore();
      g.lineWidth = 2.5; g.strokeStyle = `rgba(${tone(.32)},.8)`; g.stroke(); };
    if (kind === 'end'){ const d1 = ch*.56, a1 = Math.min(d1, cw*.42), d2 = ch*.54, a2 = Math.min(d2*.9, cw*.4);
      // 先摺進去的兩片側邊三角，再上面一片往下、下面一片往上蓋住
      crease(0, 0, a1, ch*.5, .7); crease(cw, 0, cw - a1, ch*.5, .7); crease(0, ch, a2, ch*.5, .7); crease(cw, ch, cw - a2, ch*.5, .7);
      flap([[0, 0], [cw, 0], [cw - a1, d1], [a1, d1]], .1); flap([[-2, ch + 2], [cw + 2, ch + 2], [cw - a2, ch - d2], [a2, ch - d2]], .18); }
    if (kind === 'seam') flap([[-2, ch*.58], [cw + 2, ch*.58], [cw + 2, ch + 2], [-2, ch + 2]], .12);
    if (stamp) stampLayer(g, cw, ch, PX, stamp, seed); }); }
// 手蓋的印章：一格一格錯開排，每顆濃淡不一、角度歪一點、印泥有缺。shapes 可以放圖案名，也可以直接放字（"V"、"6"、"魚"）
const STAMPS = {
  star:(g, s) => { g.beginPath(); for (let k = 0; k < 10; k++){ const a = -Math.PI/2 + k*Math.PI/5, rr = k % 2 ? s*.42 : s; g.lineTo(Math.cos(a)*rr, Math.sin(a)*rr); } g.closePath(); g.fill(); },
  sparkle:(g, s) => { g.beginPath(); for (let k = 0; k < 8; k++){ const a = -Math.PI/2 + k*Math.PI/4, rr = k % 2 ? s*.22 : s; g.lineTo(Math.cos(a)*rr, Math.sin(a)*rr); } g.closePath(); g.fill(); },
  snowflake:(g, s) => { g.lineWidth = s*.16; g.lineCap = 'round'; for (let k = 0; k < 6; k++){ const a = k*Math.PI/3, c = Math.cos(a), n = Math.sin(a); g.beginPath(); g.moveTo(0, 0); g.lineTo(c*s, n*s); g.stroke();
    [-.6, .6].forEach(d => { g.beginPath(); g.moveTo(c*s*.6, n*s*.6); g.lineTo(c*s*.6 + Math.cos(a + d)*s*.3, n*s*.6 + Math.sin(a + d)*s*.3); g.stroke(); }); } },
  heart:(g, s) => { g.beginPath(); g.moveTo(0, s*.85); g.bezierCurveTo(-s*1.25, -s*.05, -s*.55, -s*1.05, 0, -s*.4); g.bezierCurveTo(s*.55, -s*1.05, s*1.25, -s*.05, 0, s*.85); g.fill(); },
  dot:(g, s) => { g.beginPath(); g.arc(0, 0, s*.4, 0, 7); g.fill(); },
  moon:(g, s) => { g.beginPath(); g.arc(0, 0, s*.85, .5, Math.PI*2 - .5 + Math.PI/2); g.arc(s*.38, -s*.18, s*.62, Math.PI*2 - .3 + Math.PI/2, .7, true); g.fill(); },
  tree:(g, s) => { g.beginPath(); g.moveTo(0, -s); g.lineTo(s*.62, s*.55); g.lineTo(-s*.62, s*.55); g.closePath(); g.fill(); g.fillRect(-s*.1, s*.5, s*.2, s*.38); },
  flower:(g, s) => { for (let k = 0; k < 5; k++){ const a = k*Math.PI*2/5; g.beginPath(); g.ellipse(Math.cos(a)*s*.48, Math.sin(a)*s*.48, s*.38, s*.26, a, 0, 7); g.fill(); } g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(0, 0, s*.17, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; } };
// 自己畫的印章：{"svg": "<svg viewBox=…>…</svg>"}，一色的粗剪影（path / circle / ellipse / rect / polygon，填滿，不要細線），照原本的比例蓋
const _svgStamps = new Map();
function svgStamp(src){ if (_svgStamps.has(src)) return _svgStamps.get(src); let fn = null;
  try { const doc = new DOMParser().parseFromString(src, 'image/svg+xml'), root = doc.documentElement, vb = (root.getAttribute('viewBox') || `0 0 ${root.getAttribute('width') || 100} ${root.getAttribute('height') || 100}`).split(/[\s,]+/).map(Number);
    const paths = []; root.querySelectorAll('path,circle,ellipse,rect,polygon').forEach(el => { const p = new Path2D(), a = k => +el.getAttribute(k) || 0, t = el.tagName.toLowerCase();
      if (t === 'path') p.addPath(new Path2D(el.getAttribute('d') || ''));
      else if (t === 'circle') p.arc(a('cx'), a('cy'), a('r'), 0, Math.PI*2);
      else if (t === 'ellipse') p.ellipse(a('cx'), a('cy'), a('rx'), a('ry'), 0, 0, Math.PI*2);
      else if (t === 'rect') p.rect(a('x'), a('y'), a('width'), a('height'));
      else { const pts = (el.getAttribute('points') || '').trim().split(/[\s,]+/).map(Number); for (let i = 0; i + 1 < pts.length; i += 2) i ? p.lineTo(pts[i], pts[i + 1]) : p.moveTo(pts[i], pts[i + 1]); p.closePath(); }
      // transform（rotate / translate / scale / matrix）照抄
      let m = new DOMMatrix(); for (let e = el; e && e !== root; e = e.parentElement){ const tr = e.getAttribute && e.getAttribute('transform'); if (tr) m = _svgMatrix(tr).multiply(m); }
      const q = new Path2D(); q.addPath(p, m); paths.push(q); });
    const big = Math.max(vb[2], vb[3]) || 100, cx = vb[0] + vb[2]/2, cy = vb[1] + vb[3]/2;
    fn = (g, s) => { g.save(); const k = 2*s/big; g.scale(k, k); g.translate(-cx, -cy); paths.forEach(p => g.fill(p)); g.restore(); }; } catch (e) { fn = null; }
  _svgStamps.set(src, fn); return fn; }
function _svgMatrix(tr){ let m = new DOMMatrix(); const re = /(\w+)\s*\(([^)]*)\)/g; let x;
  while ((x = re.exec(tr))){ const v = x[2].trim().split(/[\s,]+/).map(Number), f = x[1];
    if (f === 'translate') m = m.translate(v[0] || 0, v[1] || 0); else if (f === 'scale') m = m.scale(v[0], v[1] ?? v[0]);
    else if (f === 'rotate') m = v.length > 2 ? m.translate(v[1], v[2]).rotate(v[0]).translate(-v[1], -v[2]) : m.rotate(v[0]);
    else if (f === 'matrix') m = m.multiply(new DOMMatrix(v)); } return m; }
function drawStamp(g, sh, s){ const f = sh && typeof sh === 'object' && sh.svg ? svgStamp(sh.svg) : STAMPS[sh];
  if (f) f(g, s); else { sh = String(sh); g.font = `${s*2.7}px ${/[^\x00-\x7f]/.test(sh) ? FONT_HAND : FONT_LAT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sh, 0, 0); } }
function stampLayer(g, cw, ch, PX, st, seed){ const r = rnd(seed*7 + 3), sp = (st.spacing || .62)*PX, sz = (st.size || 1)*.13*PX, ink = st.ink || '#f4ead8', shapes = [].concat(st.shapes || ['star', 'snowflake']);
  let n = 0; for (let j = -1, y = -sp*.3; y < ch + sp; j++, y += sp*.87) for (let x = (j % 2 ? sp*.5 : 0) - sp*.4 + r()*sp*.2; x < cw + sp; x += sp){
    const px = x + (r() - .5)*sp*.3, py = y + (r() - .5)*sp*.3, sh = shapes[(n++ + (r() < .25 ? 1 : 0)) % shapes.length];
    g.save(); g.globalAlpha = .55 + r()*.4; g.fillStyle = g.strokeStyle = ink; g.translate(px, py); g.rotate((r() - .5)*.6); const s = sz*(.85 + r()*.35);
    drawStamp(g, sh, s);
    g.globalCompositeOperation = 'destination-out'; for (let q = 0; q < 60; q++){ g.globalAlpha = r()*.8; g.fillRect((r() - .5)*s*2.6, (r() - .5)*s*2.6, 1 + r()*s*.12, 1 + r()*s*.08); } g.restore(); } }
// 外層包裝的材質預設：kraft 牛皮紙、crumpled 揉皺、stamped 印章紙（三種都有摺邊和接縫）；washi 和紙、card 霧面卡紙、linen 亞麻布、velvet 絲絨（整片平鋪）
const WRAP_DEF = {kraft:'#94775a', crumpled:'#94775a', stamped:'#9a7b5c', washi:'#eee5d4', card:'#e9dcc8', linen:'#c9b89c', velvet:'#6c5884'};
const _wrapN = {}, _wrapTiled = {};
const _tile = (t, rep) => { t.channel = 1; t.repeat.set(rep, rep); return t; };
const _bumpC = (n, draw) => { const t = canvasTex(n, n, draw); t.colorSpace = THREE.NoColorSpace; return t; };
const _toneOf = hex => { const b = C3(hex).getRGB({}, THREE.SRGBColorSpace); return (k, a = 1) => `rgba(${Math.min(255, b.r*255*(1 + k))|0},${Math.min(255, b.g*255*(1 + k))|0},${Math.min(255, b.b*255*(1 + k))|0},${a})`; };
function wrapMaterial(name, o = {}){ name = WRAP_DEF[name] ? name : 'kraft'; const hex = o.color || WRAP_DEF[name];
  if (name === 'kraft' || name === 'crumpled' || name === 'stamped'){ const key = name === 'crumpled' ? 'cr' : 'n';
    const nm = _wrapN[key] || (_wrapN[key] = name === 'crumpled' ? _tile(creaseNormalTex(91, 256, 170, .2), 2.6) : (t => (t.channel = 1, t))(creaseNormalTex(77)));
    return new THREE.MeshStandardMaterial({map:wrapFaceTex(o.kind || 'side', o.w, o.h, hex, o.seed || 1, name === 'stamped' ? (o.stamp || {}) : null), normalMap:nm, normalScale:new THREE.Vector2(name === 'crumpled' ? .9 : .75, name === 'crumpled' ? .9 : .75), roughness:name === 'crumpled' ? .93 : .9}); }
  const key = name + hex; if (_wrapTiled[key]) return _wrapTiled[key]; const T = _toneOf(hex); let m;
  if (name === 'card'){ const map = canvasTex(512, 512, (g, w, h) => { const r = rnd(41); g.fillStyle = T(0); g.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++){ g.fillStyle = T((r() - .5)*.08, .5); g.fillRect(r()*w, r()*h, 1, 1); } });
    const bump = _bumpC(512, (g, w, h) => { const r = rnd(42); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 3){ g.fillStyle = `rgba(255,255,255,${.12 + r()*.12})`; g.fillRect(0, y, w, 1); } for (let x = 0; x < w; x += 3){ g.fillStyle = `rgba(0,0,0,${.1 + r()*.1})`; g.fillRect(x, 0, 1, h); } });
    m = new THREE.MeshStandardMaterial({map:_tile(map, 2), bumpMap:_tile(bump, 6), bumpScale:.6, roughness:.82}); }
  else if (name === 'washi'){ const map = canvasTex(1024, 1024, (g, w, h) => { const r = rnd(51); g.fillStyle = T(0); g.fillRect(0, 0, w, h);
      for (let i = 0; i < 160; i++){ const x = r()*w, y = r()*h, rr = 40 + r()*140, gr = g.createRadialGradient(x, y, 0, x, y, rr), k = (r() - .55)*.07; gr.addColorStop(0, T(k, .6)); gr.addColorStop(1, T(k, 0)); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr*2, rr*2); }
      for (let i = 0; i < 3400; i++){ let x = r()*w, y = r()*h, a = r()*Math.PI*2; const L = 30 + r()*160, k = r() < .6 ? .07 + r()*.06 : -.1 - r()*.06; g.strokeStyle = T(k, .4 + r()*.4); g.lineWidth = .8 + r()*1.4; g.beginPath(); g.moveTo(x, y); for (let s2 = 0; s2 < L; s2 += 6){ a += (r() - .5)*.5; x += Math.cos(a)*6; y += Math.sin(a)*6; g.lineTo(x, y); } g.stroke(); }
      for (let i = 0; i < 90; i++){ g.fillStyle = `rgba(${90 + r()*40|0},${70 + r()*30|0},${50 + r()*20|0},${.35 + r()*.4})`; g.save(); g.translate(r()*w, r()*h); g.rotate(r()*3); g.fillRect(0, 0, 2 + r()*7, 1 + r()*1.4); g.restore(); } });
    const bump = _bumpC(512, (g, w, h) => { const r = rnd(52); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++){ let x = r()*w, y = r()*h, a = r()*Math.PI*2; g.strokeStyle = `rgba(255,255,255,${.15 + r()*.25})`; g.lineWidth = .6 + r(); g.beginPath(); g.moveTo(x, y); for (let s2 = 0; s2 < 80; s2 += 6){ a += (r() - .5)*.5; x += Math.cos(a)*6; y += Math.sin(a)*6; g.lineTo(x, y); } g.stroke(); } });
    m = new THREE.MeshStandardMaterial({map:_tile(map, 1.6), bumpMap:_tile(bump, 1.6), bumpScale:1.6, normalMap:_tile(creaseNormalTex(13, 256, 22, .12), .9), normalScale:new THREE.Vector2(.5, .5), roughness:.95}); }
  else if (name === 'linen'){ const weave = bump => canvasTex(512, 512, (x, w, h) => { const r = rnd(bump ? 61 : 62), c = k => bump ? `rgba(${128 + k*400|0},${128 + k*400|0},${128 + k*400|0},.9)` : T(k, .9); x.fillStyle = bump ? '#808080' : T(0); x.fillRect(0, 0, w, h);
      for (let pass = 0; pass < 2; pass++) for (let q = 0; q < w; q += 8){ let s0 = 0; while (s0 < w){ const L = 10 + r()*60, k = (r() - .5)*.16 + (r() < .07 ? .14 : 0), th = 4 + r()*2.2 + (r() < .06 ? 2.5 : 0); x.fillStyle = c(k); pass ? x.fillRect(q + (r() - .5), s0, th, L) : x.fillRect(s0, q + (r() - .5), L, th); s0 += L; } }
      for (let q = 0; q < w; q += 8){ x.fillStyle = bump ? 'rgba(30,30,30,.6)' : T(-.3, .5); x.fillRect(0, q + 6.5, w, 1.4); x.fillRect(q + 6.5, 0, 1.4, h); } });
    const b = weave(true); b.colorSpace = THREE.NoColorSpace;
    m = new THREE.MeshPhysicalMaterial({map:_tile(weave(false), 4), bumpMap:_tile(b, 4), bumpScale:1.6, normalMap:_tile(creaseNormalTex(27, 256, 18, .1), .7), normalScale:new THREE.Vector2(.9, .9), roughness:.95, sheen:.4, sheenRoughness:.8, sheenColor:C3('#fff6e8')}); }
  else { const map = canvasTex(512, 512, (g, w, h) => { const r = rnd(71); g.fillStyle = T(0); g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++){ const x = r()*w, y = r()*h, rr = 50 + r()*150, gr = g.createRadialGradient(x, y, 0, x, y, rr), k = (r() - .5)*.16; gr.addColorStop(0, T(k, .5)); gr.addColorStop(1, T(k, 0)); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr*2, rr*2); } for (let i = 0; i < 40000; i++){ g.fillStyle = T((r() - .5)*.2, .35); g.fillRect(r()*w, r()*h, 1, 1); } });
    const bump = _bumpC(256, (g, w, h) => { const r = rnd(72); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++){ const v = 100 + r()*56|0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(r()*w, r()*h, 1, 1); } });
    m = new THREE.MeshPhysicalMaterial({map:_tile(map, 1), bumpMap:_tile(bump, 8), bumpScale:.4, roughness:.97, sheen:1, sheenRoughness:.3, sheenColor:C3(hex).lerp(C3('#ffffff'), .75)}); }
  return (_wrapTiled[key] = m); }
// 禮物的一段（盒身或盒蓋）：紙包得緊、邊微圓；uv 照整個禮物算（兩段的摺邊圖案接得起來），uv1 是世界尺寸（給摺痕法線平鋪）
function wrappedPart(w, h, d, y0, HT, o = {}){ const br = o.br ?? .03, seg = u => Math.max(6, Math.round(u/.09)), g = new THREE.BoxGeometry(w, h, d, seg(w), seg(h), seg(d));
  const p = g.attributes.position, nm = g.attributes.normal, uv = g.attributes.uv, uv1 = new Float32Array(p.count*2), v = new THREE.Vector3(), c = new THREE.Vector3(), hw = w/2 - br, hh = h/2 - br, hd = d/2 - br;
  for (let i = 0; i < p.count; i++){ v.fromBufferAttribute(p, i); const ax = Math.abs(nm.getX(i)), ay = Math.abs(nm.getY(i)), Y = v.y + h/2 + y0;
    if (ay > .5){ uv.setXY(i, v.x/w + .5, -v.z/d + .5); uv1[i*2] = v.x/3; uv1[i*2 + 1] = v.z/3; }
    else if (ax > .5){ uv.setXY(i, (nm.getX(i) > 0 ? -v.z : v.z)/d + .5, Y/HT); uv1[i*2] = v.z/3 + .37; uv1[i*2 + 1] = Y/3; }
    else { uv.setXY(i, (nm.getZ(i) > 0 ? v.x : -v.x)/w + .5, Y/HT); uv1[i*2] = v.x/3 + .61; uv1[i*2 + 1] = Y/3; }
    c.set(Math.max(-hw, Math.min(hw, v.x)), Math.max(-hh, Math.min(hh, v.y)), Math.max(-hd, Math.min(hd, v.z))); const dd = v.clone().sub(c); if (dd.lengthSq() > 1e-12){ dd.setLength(br); v.copy(c).add(dd); }
    p.setXYZ(i, v.x, v.y + h/2, v.z); }
  g.setAttribute('uv1', new THREE.BufferAttribute(uv1, 2)); smoothN(g);
  if (o.openTop) g.groups = g.groups.filter(gr => gr.materialIndex !== 2);
  return g; }
// 絲緞帶：順著帶子方向的細經線
const satinTex = canvasTex(256, 256, (g, w, h) => { const r = rnd(909); g.fillStyle = '#ededed'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x++){ const v = 222 + r()*33 | 0; g.fillStyle = `rgba(${v},${v},${v},.8)`; g.fillRect(x, 0, 1, h); } for (let i = 0; i < 60; i++){ const y = r()*h, v = r() < .5 ? 255 : 215; g.fillStyle = `rgba(${v},${v},${v},.12)`; g.fillRect(0, y, w, 2 + r()*6); } }, [3, 1]);
const satinBump = canvasTex(256, 16, (g, w, h) => { const r = rnd(911); for (let x = 0; x < w; x++){ const v = 110 + r()*40 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, 1, h); } }, [3, 1]); satinBump.colorSpace = THREE.NoColorSpace;
// 一條緞帶：沿著一串點走；寬度可變、橫切面微彎、細皺；notch = 尾端燕尾剪口
function ribbonStrip(pts, width, thick, Wf, mat, opt = {}){ const closed = !!opt.closed, cup = opt.cup || 0, wr = opt.wrinkle || 0;
  const curve = new THREE.CatmullRomCurve3(pts, closed, 'centripetal'), N = opt.N || 110, M = 12, pos = [], uv = [], idx = [];
  const P = new THREE.Vector3(), T = new THREE.Vector3(), L = curve.getLength();
  for (let i = 0; i <= N; i++){ const s = i/N; curve.getPointAt(s % 1, P); curve.getTangentAt(s % 1, T); const Wv = Wf(P, T, s).normalize(), Nv = new THREE.Vector3().crossVectors(T, Wv).normalize(); Wv.crossVectors(Nv, T).normalize();
    const wd = typeof width === 'function' ? width(s) : width, pinch = typeof width === 'function' ? 1 - wd/width(.5) : 0;
    for (let j = 0; j <= M; j++){ const a = j/M*Math.PI*2, c = Math.cos(a), sn = Math.sin(a), cx = Math.sign(c)*Math.abs(c)**.15, sy = Math.sign(sn)*Math.abs(sn)**.5;
      const bend = cup*cx*cx + (wr + pinch*.06*(opt.scale || 1))*Math.sin(cx*9 + s*37)*(.4 + pinch), off = sy*thick/2 + bend;
      let Q = P; if (opt.notch){ const sj = Math.min(s, 1 - opt.notch/L*(1 - Math.abs(cx))); if (sj < s) Q = curve.getPointAt(sj, new THREE.Vector3()); }
      pos.push(Q.x + Wv.x*cx*wd/2 + Nv.x*off, Q.y + Wv.y*cx*wd/2 + Nv.y*off, Q.z + Wv.z*cx*wd/2 + Nv.z*off); uv.push(j/M, s*L/1.5); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++){ const a = i*(M + 1) + j, b = a + 1, c = a + M + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return mesh(g, mat); }
// 紙邊的小纖維：沿著一條線撒短短的細毛
function rimFibers(parent, pts, col, n, seed){ const r = rnd(seed), geo = new THREE.CylinderGeometry(.0022, .001, 1, 3, 1); geo.translate(0, .5, 0);
  const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({color:col, roughness:1}), n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), D = new THREE.Vector3();
  for (let i = 0; i < n; i++){ const a = pts[Math.floor(r()*pts.length)], b = pts[(pts.indexOf(a) + 1) % pts.length]; P.lerpVectors(a, b, r());
    D.set(r() - .5, r()*.9 + .1, r() - .5).normalize(); Q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), D); S.set(1, .03 + r()*.06, 1); M.compose(P, Q, S); m.setMatrixAt(i, M); }
  m.castShadow = false; parent.add(m); return m; }
// 毛氈的絨：一層一層往外疊半透明的殼，越外層纖維越稀
let _fuzzA = null;
function fuzzAlpha(){ if (_fuzzA) return _fuzzA; _fuzzA = canvasTex(512, 512, (g, w, h) => { const r = rnd(91); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.lineCap = 'round';
  for (let i = 0; i < 26000; i++){ const v = 90 + r()*165 | 0, x = r()*w, y = r()*h, a = r()*7, l = 2 + r()*7; g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = .8 + r()*1.4;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 1.3)*l*.6, y + Math.sin(a + 1.3)*l*.6, x + Math.cos(a)*l, y + Math.sin(a)*l); g.stroke(); } }); _fuzzA.colorSpace = THREE.NoColorSpace; return _fuzzA; }
function fuzz(target, col, {layers = 12, len = .045, rep = [6, 3]} = {}){ layers = QL(layers);
  const base = target.geometry, A = fuzzAlpha().clone(); A.repeat.set(rep[0], rep[1]); A.needsUpdate = true;
  const map = target.material.map ? target.material.map.clone() : null; if (map){ map.repeat.copy(target.material.map.repeat); map.needsUpdate = true; }
  for (let k = 1; k <= layers; k++){ const f = k/layers, g = base.clone(), p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i)*len*f, p.getY(i) + n.getY(i)*len*f - f*f*len*.15, p.getZ(i) + n.getZ(i)*len*f);
    const c = C3(col).lerp(C3('#ffffff'), f*.04);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({color:c, map, roughness:1, metalness:0, emissive:(map ? C3(target.material.color) : C3(col)).multiplyScalar(0), emissiveMap:null, alphaMap:A, alphaTest:.25 + f*.7, side:THREE.FrontSide}));
    m.castShadow = false; m.receiveShadow = true; target.add(m); }
  return target; }

// 火漆：一灘蠟，邊緣不規則地流開，中間被印章壓下去，字是凸起來的
function waxSeal(letter, col){
  const N = 140, S = .72, g = new THREE.PlaneGeometry(S, S, N, N); g.rotateX(-Math.PI/2);
  const lc = document.createElement('canvas'); lc.width = lc.height = 256; const lg = lc.getContext('2d'); lg.fillStyle = '#000'; lg.fillRect(0, 0, 256, 256);
  lg.filter = 'blur(2.5px)'; lg.fillStyle = '#fff'; lg.textAlign = 'center'; lg.textBaseline = 'middle'; lg.font = `170px ${FONT_LAT}`; lg.fillText(letter, 128, 140);
  lg.filter = 'none'; const L = lg.getImageData(0, 0, 256, 256).data, lt = (u, v) => { const x = Math.max(0, Math.min(255, u*256|0)), y = Math.max(0, Math.min(255, v*256|0)); return L[(y*256 + x)*4]/255; };
  const p = g.attributes.position, cols = [], inside = new Uint8Array(p.count), base = C3(col), hi = base.clone().offsetHSL(0, -.05, .1), lo = base.clone().offsetHSL(0, .05, -.12), r = rnd(5);
  const ss = t => t <= 0 ? 0 : t >= 1 ? 1 : t*t*(3 - 2*t);
  for (let i = 0; i < p.count; i++){
    const x = p.getX(i), z = p.getZ(i), rr = Math.hypot(x, z), a = Math.atan2(z, x);
    const R0 = .27*(1 + .07*Math.sin(3*a + 1) + .05*Math.sin(5*a + 2.3) + .035*Math.sin(9*a + .7) + .02*Math.sin(17*a));
    let y = 0, k = 0;
    if (rr < R0){ inside[i] = 1;
      y = .05*Math.pow(Math.min(1, (R0 - rr)/.06), .55);
      const press = ss((.19 - rr)/.015); y -= .02*press;
      y += .012*Math.exp(-(((rr - .2)/.014)**2));
      if (rr < .185){ const l = lt(x/.36 + .5, z/.36 + .5); y += .013*l*press; k = l; }
      y += (r() - .5)*.0015; }
    p.setY(i, y);
    const c = (k > .4 ? hi : (rr < .19 && rr < R0 ? lo : base)).clone().lerp(base, .35); cols.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const idx = g.index.array, keep = []; for (let i = 0; i < idx.length; i += 3) if (inside[idx[i]] || inside[idx[i + 1]] || inside[idx[i + 2]]) keep.push(idx[i], idx[i + 1], idx[i + 2]);
  g.setIndex(keep); g.computeVertexNormals();
  return mesh(g, new THREE.MeshPhysicalMaterial({color:'#ffffff', vertexColors:true, roughness:.42, metalness:0, clearcoat:.25, clearcoatRoughness:.55, bumpMap:clayBump, bumpScale:.35, sheen:.3, sheenRoughness:.8, sheenColor:hi}));
}
// 鉤織：一針一針排出來的毛線紋。rows 排，每排 ncOf(row) 針；同一張畫布出顏色跟凹凸
function crochetTex(base, rows, ncOf, {CW = 26, CH = 22, seed = 3} = {}){
  const b = C3(base).getRGB({}, THREE.SRGBColorSpace), col = l => `rgb(${Math.min(255, b.r*255*l)|0},${Math.min(255, b.g*255*l)|0},${Math.min(255, b.b*255*l)|0})`;
  const maxC = Math.max(...Array.from({length:rows}, (_, r) => ncOf(r))), W = maxC*CW, H = rows*CH;
  const draw = bump => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = rnd(seed);
    g.fillStyle = bump ? '#202020' : col(.55); g.fillRect(0, 0, W, H);
    for (let row = 0; row < rows; row++){ const nc = ncOf(row), cw = W/nc, off = (row % 2)*cw*.5;
      for (let k = -1; k <= nc; k++){ const x0 = k*cw + off, y0 = row*CH, l = 1 + (r() - .5)*.1;
        for (const sd of [-1, 1]){ const cx = x0 + cw*(.5 + sd*.2), cy = y0 + CH*.56, gr = g.createRadialGradient(cx - sd*1.5, cy - 3, 1, cx, cy, CH*.62);
          if (bump){ gr.addColorStop(0, '#f2f2f2'); gr.addColorStop(.7, '#8a8a8a'); gr.addColorStop(1, '#3a3a3a'); }
          else { gr.addColorStop(0, col(1.2*l)); gr.addColorStop(.6, col(l)); gr.addColorStop(1, col(.68)); }
          g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy, cw*.25, CH*.5, sd*.5, 0, 7); g.fill(); }
        const gr = g.createLinearGradient(0, y0, 0, y0 + CH*.3); gr.addColorStop(0, bump ? '#d8d8d8' : col(1.1*l)); gr.addColorStop(1, bump ? '#555' : col(.75));
        g.fillStyle = gr; g.beginPath(); g.ellipse(x0 + cw*.5, y0 + CH*.14, cw*.42, CH*.15, 0, 0, 7); g.fill(); } }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = bump ? THREE.NoColorSpace : THREE.SRGBColorSpace; return t; };
  return {map:draw(false), bump:draw(true)}; }
function yarnMat(t, base){ return new THREE.MeshPhysicalMaterial({map:t.map, bumpMap:t.bump, bumpScale:3, roughness:.95, metalness:0, sheen:1, sheenRoughness:.5, sheenColor:C3(base).lerp(C3('#ffffff'), .45)}); }
// 鉤織小圓片：一圈一圈往外加針
function crochetDisc(base){ const b = C3(base).getRGB({}, THREE.SRGBColorSpace), col = l => `rgb(${Math.min(255, b.r*255*l)|0},${Math.min(255, b.g*255*l)|0},${Math.min(255, b.b*255*l)|0})`;
  const draw = bump => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = bump ? '#202020' : col(.55); g.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 5; k++){ const n = k ? 7*k : 1, R = k*25 + 6; for (let i = 0; i < n; i++){ const a = i/n*Math.PI*2 + k*.3, x = 128 + Math.cos(a)*R, y = 128 + Math.sin(a)*R;
      for (const sd of [-1, 1]){ g.save(); g.translate(x, y); g.rotate(a + Math.PI/2); const gr = g.createRadialGradient(sd*3 - 1, -2, 1, sd*3, 0, 13);
        if (bump){ gr.addColorStop(0, '#f0f0f0'); gr.addColorStop(.7, '#888'); gr.addColorStop(1, '#333'); } else { gr.addColorStop(0, col(1.2)); gr.addColorStop(.6, col(1)); gr.addColorStop(1, col(.68)); }
        g.fillStyle = gr; g.beginPath(); g.ellipse(sd*4, 0, 5.5, 11, sd*.5, 0, 7); g.fill(); g.restore(); } } }
    const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = bump ? THREE.NoColorSpace : THREE.SRGBColorSpace; return t; };
  return yarnMat({map:draw(false), bump:draw(true)}, base); }
// 戳出來的羊毛氈：質感在「雲斑」和「光」，不在毛。
// 顏色是好幾種深淺的羊毛混著戳進去的，一塊一塊雲一樣；光打上去沒有亮點，邊緣反而因為絨毛散光而發亮一點點。
function woolTex(base, seed = 1, {size = 1024, belly = null} = {}){
  const b = C3(base), r = rnd(seed), sh = (l, s = 0) => { const c = b.clone().offsetHSL(0, s, l).getRGB({}, THREE.SRGBColorSpace); return `rgba(${c.r*255|0},${c.g*255|0},${c.b*255|0},`; };
  const drawOn = (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const blob = (n, rmin, rmax, a, lr) => { for (let i = 0; i < n; i++){ const x = r()*w, y = r()*h, rr = rmin + r()*(rmax - rmin), l = (r() - .5)*2*lr, c = sh(l, (r() - .5)*.06);
      for (const ox of [0, -w, w]){ const gr = g.createRadialGradient(x + ox, y, 0, x + ox, y, rr); gr.addColorStop(0, c + a + ')'); gr.addColorStop(1, c + '0)'); g.fillStyle = gr; g.fillRect(x + ox - rr, y - rr, rr*2, rr*2); } } };
    blob(60, w*.06, w*.16, .32, .05); blob(300, w*.015, w*.05, .3, .06); blob(1400, w*.003, w*.012, .3, .07);
    if (belly){ const [bx, by, rx, ry, bc] = belly; const cc = C3(bc).getRGB({}, THREE.SRGBColorSpace); for (let i = 0; i < 900; i++){ const a = r()*7, d = Math.sqrt(r()), x = bx*w + Math.cos(a)*d*rx*w, y = by*h + Math.sin(a)*d*ry*h, s = 3 + r()*10;
      const gr = g.createRadialGradient(x, y, 0, x, y, s); const al = .5*(1 - d*.7); const cs = `${cc.r*255|0},${cc.g*255|0},${cc.b*255|0}`; gr.addColorStop(0, `rgba(${cs},${al})`); gr.addColorStop(1, `rgba(${cs},0)`); g.fillStyle = gr; g.fillRect(x - s, y - s, 2*s, 2*s); } }
    g.lineCap = 'round'; for (let i = 0; i < 40000; i++){ const x = r()*w, y = r()*h, a = r()*7, l = 1.5 + r()*5, lt = r() < .5; g.strokeStyle = (lt ? sh(.12, -.05) : sh(-.06)) + (.1 + r()*.14) + ')'; g.lineWidth = .6 + r()*.8;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 1.4)*l*.5, y + Math.sin(a + 1.4)*l*.5, x + Math.cos(a)*l, y + Math.sin(a)*l); g.stroke(); } };
  return canvasTex(size, size/2, drawOn); }
let _woolBump = null;
function woolBump(){ if (_woolBump) return _woolBump; _woolBump = canvasTex(512, 512, (g, w, h) => { const r = rnd(12); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 700; i++){ const x = r()*w, y = r()*h, s = 4 + r()*16, v = r() < .5 ? 100 : 160; const gr = g.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, `rgba(${v},${v},${v},.5)`); gr.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = gr; g.fillRect(x - s, y - s, 2*s, 2*s); }
  for (let i = 0; i < 14000; i++){ const v = r() < .5 ? 90 : 170; g.strokeStyle = `rgba(${v},${v},${v},${.15 + r()*.2})`; g.lineWidth = .7; g.beginPath(); const x = r()*w, y = r()*h, a = r()*7, l = 1 + r()*4; g.moveTo(x, y); g.lineTo(x + Math.cos(a)*l, y + Math.sin(a)*l); g.stroke(); } }, [3, 3]); _woolBump.colorSpace = THREE.NoColorSpace; return _woolBump; }
function woolMat(map, {rep = [1, 1], rim = .5, soft = .16} = {}){
  if (rep[0] !== 1 || rep[1] !== 1) map.repeat.set(rep[0], rep[1]);
  const m = new THREE.MeshStandardMaterial({map, roughness:1, metalness:0, bumpMap:woolBump(), bumpScale:.85});
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>',
    `{ float fr = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.0);
       outgoingLight = outgoingLight*(1.0 - ${soft.toFixed(3)}) + diffuseColor.rgb*${soft.toFixed(3)}*0.9 + diffuseColor.rgb*fr*${rim.toFixed(3)}; }
     #include <opaque_fragment>`); };
  return m; }
// 邊上那一圈很短很細的絨霧（不是毛，是霧）
function woolHalo(target, col, len = .014, layers = 5, rep = [10, 5]){ layers = QL(layers); const A = fuzzAlpha().clone(); A.repeat.set(rep[0], rep[1]); A.needsUpdate = true;
  for (let k = 1; k <= layers; k++){ const f = k/layers, g = target.geometry.clone(), p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i)*len*f, p.getY(i) + n.getY(i)*len*f, p.getZ(i) + n.getZ(i)*len*f);
    const mm = woolMat(target.material.map, {rim:.6, soft:.35}); mm.map = target.material.map; Object.assign(mm, {color:C3('#ffffff').lerp(C3(col), .0).multiplyScalar(1.06), transparent:true, opacity:.5*(1 - f*.6), alphaMap:A, alphaTest:.55 + f*.35, depthWrite:false, bumpMap:null}); const m = new THREE.Mesh(g, mm);
    m.castShadow = false; target.add(m); } return target; }

// 細纖維細節：一張會重複很多次的灰圖，乘到顏色上，近看才看得到一絲一絲的羊毛
let _fiberD = null;
function fiberDetail(){ if (_fiberD) return _fiberD; _fiberD = canvasTex(512, 512, (g, w, h) => { const r = rnd(55); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); g.lineCap = 'round';
  for (let i = 0; i < 11000; i++){ const v = r() < .5 ? 40 + r()*40 : 200 + r()*55, x = r()*w, y = r()*h, a = r()*7, l = 4 + r()*12, bend = (r() - .5)*2.2;
    g.strokeStyle = `rgba(${v|0},${v|0},${v|0},${.18 + r()*.25})`; g.lineWidth = .7 + r()*.9;
    for (const ox of [0, -w, w]) for (const oy of [0, -h, h]){ g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + Math.cos(a + bend)*l*.5, y + oy + Math.sin(a + bend)*l*.5, x + ox + Math.cos(a)*l, y + oy + Math.sin(a)*l); g.stroke(); } } }); _fiberD.colorSpace = THREE.NoColorSpace; return _fiberD; }
function addDetail(m, rep, amt = [.72, 1.2]){ const prev = m.onBeforeCompile; m.onBeforeCompile = sh => { prev && prev(sh);
  sh.uniforms.fiberD = {value:fiberDetail()}; sh.uniforms.fiberRep = {value:new THREE.Vector2(rep[0], rep[1])};
  sh.fragmentShader = 'uniform sampler2D fiberD; uniform vec2 fiberRep;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    { float d = texture2D(fiberD, vMapUv*fiberRep).r; float d2 = texture2D(fiberD, vMapUv*fiberRep*2.7 + 0.37).r; diffuseColor.rgb *= mix(${amt[0].toFixed(2)}, ${amt[1].toFixed(2)}, d*0.6 + d2*0.4); }`); }; m.customProgramCacheKey = () => 'wool' + rep.join(); return m; }
// 只在邊緣看得見的絨：正面看是乾淨的，轉到輪廓那裡才毛毛的
function edgeFuzz(target, col, {len = .03, layers = 9, rep = [24, 12]} = {}){ layers = QL(layers); const A = fuzzAlpha().clone(); A.repeat.set(rep[0], rep[1]); A.needsUpdate = true;
  for (let k = 1; k <= layers; k++){ const f = k/layers, g = target.geometry.clone(), p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i)*len*f, p.getY(i) + n.getY(i)*len*f, p.getZ(i) + n.getZ(i)*len*f);
    const mm = new THREE.MeshStandardMaterial({map:target.material.map, color:C3('#ffffff').multiplyScalar(1.08 + f*.08), roughness:1, transparent:true, alphaMap:A, depthWrite:false, opacity:1});
    mm.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <alphatest_fragment>', `{ float fr = 1.0 - clamp(abs(dot(normalize(vNormal), normalize(vViewPosition))), 0.0, 1.0); float th = ${(.35 + f*.5).toFixed(3)};
        diffuseColor.a = step(th, diffuseColor.a) * smoothstep(0.25, 0.85, fr) * ${(0.9 - f*.5).toFixed(3)}; if (diffuseColor.a < 0.02) discard; }`)
        .replace('#include <opaque_fragment>', 'outgoingLight = outgoingLight*0.7 + diffuseColor.rgb*0.3;\n#include <opaque_fragment>'); };
    mm.customProgramCacheKey = () => 'efz' + k;
    const m = new THREE.Mesh(g, mm); m.castShadow = false; m.renderOrder = 2; target.add(m); } return target; }
// 把色塊直接戳進頭的羊毛貼圖裡（不是貼一片上去）：邊緣是纖維交錯的，不是暈開的
function feltPatches(tex, patches, crisp = false){ const c = tex.image, g = c.getContext('2d'), W = c.width, H = c.height, r = rnd(77);
  patches.forEach(([n, ang, col]) => { const th = Math.acos(Math.max(-1, Math.min(1, n.y))), ph = ((Math.atan2(n.z, -n.x) % (2*Math.PI)) + 2*Math.PI) % (2*Math.PI);
    const cx = ph/(2*Math.PI)*W, cy = th/Math.PI*H, ry = ang/Math.PI*H, rx = ang/(2*Math.PI*Math.max(.25, Math.sin(th)))*W;
    const cc = C3(col), shade = l => { const q = cc.clone().offsetHSL(0, 0, l).getRGB({}, THREE.SRGBColorSpace); return `${q.r*255|0},${q.g*255|0},${q.b*255|0}`; };
    const edge = Array.from({length:40}, (_, i) => crisp ? 1 : 1 + .05*Math.sin(i*.9 + r()*6) + (r() - .5)*.05);
    for (const ox of [0, -W, W]){ g.save(); g.translate(cx + ox, cy); g.beginPath(); edge.forEach((e, i) => { const a = i/40*Math.PI*2; g.lineTo(Math.cos(a)*rx*e, Math.sin(a)*ry*e); }); g.closePath();
      g.fillStyle = `rgb(${shade(0)})`; g.fill(); g.save(); g.clip();
      for (let i = 0; i < 140; i++){ const x = (r() - .5)*2*rx, y = (r() - .5)*2*ry, s = 3 + r()*rx*.35, l = (r() - .5)*.12; const gr = g.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, `rgba(${shade(l)},.5)`); gr.addColorStop(1, `rgba(${shade(l)},0)`); g.fillStyle = gr; g.fillRect(x - s, y - s, 2*s, 2*s); }
      g.restore(); g.lineCap = 'round';
      if (crisp){ g.beginPath(); g.ellipse(0, 0, rx*.9, ry*.9, 0, 0, 7); g.setLineDash([rx*.09, rx*.07]); g.strokeStyle = `rgba(${shade(-.18)},.55)`; g.lineWidth = Math.max(1.5, rx*.035); g.stroke(); g.setLineDash([]);
        g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.strokeStyle = `rgba(${shade(-.25)},.35)`; g.lineWidth = Math.max(1, rx*.02); g.stroke(); }
      if (!crisp) for (let i = 0; i < 150; i++){ const a = r()*Math.PI*2, e = edge[Math.floor(a/(Math.PI*2)*40) % 40], x = Math.cos(a)*rx*e, y = Math.sin(a)*ry*e, inward = r() < .5, l = 1.5 + r()*3, da = a + (r() - .5)*1.6 + (inward ? Math.PI : 0);
        g.strokeStyle = `rgba(${shade((r() - .5)*.1)},${.35 + r()*.3})`; g.lineWidth = .7 + r()*.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(da)*l, y + Math.sin(da)*l*ry/rx); g.stroke(); }
      g.restore(); } });
  tex.needsUpdate = true; return tex; }

// 毛絨布（短絨 minky）：絨毛倒向不同會有深淺的一片一片，側光的時候整片泛起一層柔光（sheen），邊緣毛茸茸
function plushTex(base, seed = 1, size = 1024){ const r = rnd(seed), b = C3(base), sh = l => { const c = b.clone().offsetHSL(0, 0, l).getRGB({}, THREE.SRGBColorSpace); return `${c.r*255|0},${c.g*255|0},${c.b*255|0}`; };
  return canvasTex(size, size/2, (g, w, h) => { g.fillStyle = `rgb(${sh(0)})`; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++){ const x = r()*w, y = r()*h, rx = w*(.03 + r()*.08), ry = rx*(.3 + r()*.5), a = r()*3, l = (r() - .5)*.07;
      for (const ox of [0, -w, w]){ g.save(); g.translate(x + ox, y); g.rotate(a); g.scale(1, ry/rx); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(${sh(l)},.55)`); gr.addColorStop(1, `rgba(${sh(l)},0)`); g.fillStyle = gr; g.fillRect(-rx, -rx, 2*rx, 2*rx); g.restore(); } }
    for (let i = 0; i < 30000; i++){ const x = r()*w, y = r()*h; g.fillStyle = `rgba(${sh((r() - .5)*.12)},.25)`; g.fillRect(x, y, 1.2, 1.2); } }); }
function plushMat(map, base){ const m = new THREE.MeshPhysicalMaterial({map, roughness:1, metalness:0, sheen:.6, sheenRoughness:.9, sheenColor:C3(base).lerp(C3('#ffffff'), .5), bumpMap:pileBump(), bumpScale:.45});
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `{ float fr = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.5); outgoingLight = outgoingLight*0.9 + diffuseColor.rgb*(0.1 + fr*0.25); }
    #include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'plush'; return m; }
// 縫線：把球面在幾條經線上往裡收一點，中間就鼓鼓的像塞了棉花
function seamPuff(geo, seams = 4, depth = .035, width = .05, rot = 0){ const p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++){ v.fromBufferAttribute(p, i); const len = v.length(), st = Math.hypot(v.x, v.z)/len, ph = Math.atan2(v.z, v.x) + rot, seg = Math.PI*2/seams;
    let d = ((ph % seg) + seg) % seg; d = Math.min(d, seg - d); const arc = d*st, pinch = Math.exp(-((arc/width)**2)), puff = Math.sin(Math.min(1, arc/(seg*.5*Math.max(st, .05)))*Math.PI*.5)*.012*st;
    const pucker = Math.exp(-((arc/(width*2.2))**2))*.006*Math.sin(Math.acos(Math.max(-1, Math.min(1, v.y/len)))*46)*st; v.multiplyScalar(1 - depth*pinch*st + puff + pucker); p.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals(); return geo; }

// 絨毛一撮一撮的紋路（看得見的尺寸），順著同一個方向倒，偶爾被摸亂一塊
let _pileB = null;
function pileBump(){ if (_pileB) return _pileB; _pileB = canvasTex(512, 512, (g, w, h) => { const r = rnd(31); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); g.lineCap = 'round';
  for (let i = 0; i < 9000; i++){ const x = r()*w, y = r()*h, flow = Math.sin(x*.012 + Math.sin(y*.02)*1.5)*.6 + 1.3 + (r() - .5)*.5, l = 5 + r()*9, v = r() < .55 ? 175 + r()*70 : 40 + r()*50;
    g.strokeStyle = `rgba(${v|0},${v|0},${v|0},${.35 + r()*.3})`; g.lineWidth = 1.2 + r()*1.6;
    for (const ox of [0, -w, w]) for (const oy of [0, -h, h]){ g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + Math.cos(flow + .4)*l*.5, y + oy + Math.sin(flow + .4)*l*.5, x + ox + Math.cos(flow)*l, y + oy + Math.sin(flow)*l); g.stroke(); } } });
  _pileB.colorSpace = THREE.NoColorSpace; return _pileB; }
// 一排針腳（真的小線段，跟扣子一樣是立體的）
function stitchRow(parent, pts, normals, col, {len = .045, r = .009, gap = 2} = {}){ const m = new THREE.MeshStandardMaterial({color:col, roughness:.85}), up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i + 1 < pts.length; i += gap){ const a = pts[i], b = pts[i + 1], d = b.clone().sub(a), mid = a.clone().add(b).multiplyScalar(.5), n = normals[i];
    const s = mesh(new THREE.CapsuleGeometry(r, Math.min(len, d.length()*.8), 3, 6), m); s.position.copy(mid).addScaledVector(n, r*.4); s.quaternion.setFromUnitVectors(up, d.normalize()); s.castShadow = false; parent.add(s); } }

// 整片的短絨：很密很短、每層很淡，疊起來就是軟的，不是一根一根的毛
let _pileA = null;
function pileAlpha(){ if (_pileA) return _pileA; _pileA = canvasTex(512, 512, (g, w, h) => { const r = rnd(64); g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60000; i++){ const v = 80 + r()*175 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(r()*w, r()*h, 1.3, 1.3); } }); _pileA.colorSpace = THREE.NoColorSpace; return _pileA; }
function plushPile(target, {len = .02, layers = 6, rep = [30, 15]} = {}){ layers = QL(layers); const A = pileAlpha().clone(); A.repeat.set(rep[0], rep[1]); A.needsUpdate = true;
  for (let k = 1; k <= layers; k++){ const f = k/layers, g = target.geometry.clone(), p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i)*len*f, p.getY(i) + n.getY(i)*len*f, p.getZ(i) + n.getZ(i)*len*f);
    const mm = new THREE.MeshStandardMaterial({map:target.material.map, color:C3('#ffffff').multiplyScalar(1.02 + f*.1), roughness:1, alphaMap:A, alphaTest:.3 + f*.6});
    mm.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = outgoingLight*0.82 + diffuseColor.rgb*0.16;\n#include <opaque_fragment>'); }; mm.customProgramCacheKey = () => 'pile';
    const m = new THREE.Mesh(g, mm); m.castShadow = false; m.receiveShadow = true; target.add(m); } return target; }
// 把同一個位置的頂點法線平均（接縫處不出現硬邊）
function smoothN(g){ g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, m = new Map();
  for (let i = 0; i < p.count; i++){ const k = Math.round(p.getX(i)*1e4) + ',' + Math.round(p.getY(i)*1e4) + ',' + Math.round(p.getZ(i)*1e4); (m.get(k) || m.set(k, []).get(k)).push(i); }
  const v = new THREE.Vector3(); m.forEach(ids => { if (ids.length < 2) return; v.set(0, 0, 0); ids.forEach(i => { v.x += n.getX(i); v.y += n.getY(i); v.z += n.getZ(i); }); v.normalize(); ids.forEach(i => n.setXYZ(i, v.x, v.y, v.z)); });
  n.needsUpdate = true; return g; }
