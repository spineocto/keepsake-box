// ================= 拆、拿、轉、讀 =================
const hint = document.getElementById('hint');
const HT = Object.assign({open:'點一下緞帶', pick:'拿一樣起來看看 · 點盒蓋可以蓋回去', turn:'拖著轉，翻到背面看悄悄話', back:'點旁邊放回去', turnPure:'拖著轉，轉到背面聽悄悄話', book:'點一下打開 · 拖著轉', bookTurn:'點右頁翻下一頁 · 點左頁翻回來', bookEnd:'點右邊闔上 · 點左頁翻回來'}, R.hints || {});
// 純享版：不掛吊牌，轉到背面時悄悄話浮出來
if (PETAL && !(R.hints && R.hints.pick)) HT.pick = '拿一樣起來看看 · 點包裝紙可以包回去';
let pure = R.tags !== true || // 預設純享版：不掛吊牌，轉到背面悄悄話自己浮出來；"tags": true 才掛
  /[?&]pure/.test(location.search);
const tagBtn = document.getElementById('tagbtn'); if (!R.tagToggle) tagBtn.style.display = 'none'; const whisper = document.getElementById('whisper');
function applyPure(){ tagBtn.textContent = pure ? '純享 · 不掛吊牌' : '掛著吊牌'; if (typeof picks !== 'undefined') picks.forEach(p => { if (p.userData.tag) p.userData.tag.visible = !pure; }); }
tagBtn.onclick = e => { e.stopPropagation(); pure = !pure; applyPure(); if (state === 'held') say(pure ? HT.turnPure : HT.turn); };
tagBtn.addEventListener('pointerdown', e => e.stopPropagation());
window.__say = t => say(t);
function say(t){ hint.classList.remove('on'); setTimeout(() => { hint.textContent = t; hint.classList.add('on'); }, 250); }
const ease = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2;
const tweens = [];
function tween(dur, fn, delay = 0){ return new Promise(res => tweens.push({t0:performance.now() + delay, dur, fn, res})); }
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// 鏡頭
const span = Math.max(BW, BD*1.2);
const camClosed = {p:V(0, span*.95 + 3, span*1.45 + 4), l:V(0, 1.1, 0)}, camOpen = PETAL ? {p:V(0, span*1.3 + 3.4, span*.95 + 2.6), l:V(0, .2, .45)} : Array.isArray(R.layout) ? {p:V(0, span*1.32 + 3.2, span*.72 + 2.2), l:V(0, .2, .3)} : {p:V(0, span*1.12 + 3, span*.8 + 2.4), l:V(0, .3, .35)};
let camNow = {p:camClosed.p.clone(), l:camClosed.l.clone()};
function fit(){ const a = W()/H(); cam.fov = a < 1 ? 40 : 30; const hf = 2*Math.atan(Math.tan(cam.fov*Math.PI/360)*a), need = (BW*1.12/2)/Math.tan(hf/2), have = camOpen.p.distanceTo(camOpen.l), k = Math.max(1, need/have); cam.aspect = a; cam.updateProjectionMatrix(); renderer.setSize(W(), H()); camNow.k = k; }
fit(); addEventListener('resize', fit);
function camLerp(to, dur){ const fp = camNow.p.clone(), fl = camNow.l.clone(); return tween(dur, t => { const e = ease(t); camNow.p.lerpVectors(fp, to.p, e); camNow.l.lerpVectors(fl, to.l, e); }); }
// 狀態
let baseQ = new THREE.Quaternion(), baseX = 0, state = 'closed', held = null, yaw = 0, pitch = 0, vy = 0, dragging = null, moved = 0;
const lidHome = lid.position.clone(), lidRotHome = lid.rotation.clone();
let lidOpen = null;
async function openBox(){
  if (state !== 'closed') return; state = 'opening'; hint.classList.remove('on');
  await tween(260, t => { const e = t*t; bow.scale.setScalar(1 - e*.6); bow.position.y = bowY0 + e*.35; fadeMs.forEach(m => m.opacity = 1 - e); }); // 短短一下、越來越快地收掉，不拖泥帶水
  ribbon.visible = false;
  if (PETAL){ camLerp(camOpen, 1700); await tween(1700, t => setPetal(t)); state = 'open'; say(HT.pick); return; }
  const p0 = lidHome;
  await tween(900, t => { const e = ease(t); lid.position.set(p0.x, p0.y + e*2.4, p0.z); lid.rotation.x = -e*.15; });
  camLerp(camOpen, 1400);
  await tween(1100, t => { const e = ease(t); lid.position.set(p0.x - e*(BW*.18), p0.y + 2.4 - e*(2.4 - LD*.38), p0.z - e*(BD*.5 + LD*.42 + .4)); lid.rotation.x = -.15 - e*(Math.PI/2 - .55); });
  lidOpen = {p:lid.position.clone(), rx:lid.rotation.x}; state = 'open'; say(HT.pick);
}
async function closeBox(){
  if (state !== 'open') return; state = 'closing'; hint.classList.remove('on');
  if (PETAL){ camLerp(camClosed, 1500); await tween(1500, t => setPetal(1 - t)); }
  else {
  const p0 = lidOpen.p, r0 = lidOpen.rx; camLerp(camClosed, 1400);
  await tween(1000, t => { const e = ease(t); lid.position.set(p0.x + (lidHome.x - p0.x)*e, p0.y + (lidHome.y + 2.4 - p0.y)*e, p0.z + (lidHome.z - p0.z)*e); lid.rotation.x = r0 + (-.15 - r0)*e; });
  await tween(800, t => { const e = ease(t); lid.position.set(lidHome.x, lidHome.y + 2.4*(1 - e), lidHome.z); lid.rotation.x = -.15*(1 - e); });
  lid.rotation.copy(lidRotHome); }
  ribbon.visible = true;
  await tween(600, t => { const e = ease(t); bow.scale.setScalar(.1 + e*.9); bow.rotation.y = (1 - e)*1.2; bow.position.y = bowY0 + (1 - e)*.8; fadeMs.forEach(m => m.opacity = e); });
  state = 'closed'; say(HT.open);
}
// 拿起來：放到鏡頭前面，畫在最上層
const veilScene = new THREE.Scene(), veilCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const veilM = new THREE.MeshBasicMaterial({color:'#2e2016', transparent:true, opacity:0, depthTest:false}); veilScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), veilM));
function setLayer(o, l){ o.traverse(c => c.layers.set(l)); }
async function pick(h){
  if (state !== 'open') return;
  if (h.userData.letter){ if (LS) openLetter(h); else showLetter(); return; }
  state = 'busy'; held = h; yaw = 0; pitch = 0; vy = 0;
  const wp = new THREE.Vector3(), wq = new THREE.Quaternion(); h.getWorldPosition(wp); h.getWorldQuaternion(wq);
  boxG.remove(h); scene.add(h); h.position.copy(wp); h.quaternion.copy(wq); setLayer(h, 1);
  const cp = cam.position.clone(), dir = new THREE.Vector3(); cam.getWorldDirection(dir); const dist = (W()/H() < 1 ? 8.5 : 7.5);
  const target = cp.clone().addScaledVector(dir, dist); h.userData.view = target;
  const flip = h.userData.made && h.userData.made.flat; const to = new THREE.Vector3().subVectors(cp, target), elev = Math.atan2(to.y, Math.hypot(to.x, to.z)); baseX = flip ? Math.PI/2 - elev : -elev + .3;
  const hb = h.userData.lbb || new THREE.Box3().setFromObject(h.children[0]), hs = hb.getSize(new THREE.Vector3()); const fp = h.position.clone(), fs = h.scale.x, ts = Math.min(1.6, 2.9/Math.max(hs.x, hs.z, hs.y*1.2)), fq = h.quaternion.clone();
  baseQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(baseX, Math.atan2(cp.x - target.x, cp.z - target.z), 0, 'YXZ')); const tq = baseQ.clone();
  const tag = h.userData.tag; if (tag){ tag.userData.home = {p:tag.position.clone(), r:tag.rotation.clone()}; const tb = new THREE.Box3().setFromObject(h.children[0]), ts2 = tb.getSize(new THREE.Vector3()); const lb = h.userData.lbb, lc = lb.getCenter(new THREE.Vector3()), ls = lb.getSize(new THREE.Vector3()), tagSpot = new THREE.Vector3(lc.x + Math.hypot(ls.x, ls.z)*.42 + .9, lc.y + ls.y*.1, lc.z); const tp = tag.position.clone(), tr = tag.rotation.clone(); tween(800, t => { const e = ease(t); tag.position.lerpVectors(tp, tagSpot, e); tag.scale.setScalar(.62 + .13*e); tag.rotation.set(tr.x*(1 - e), tr.y*(1 - e), tr.z*(1 - e) + e*(-.12)); }); }
  const lie = h.userData.made && h.userData.made.lie, inr = h.children[0];
  await tween(800, t => { const e = ease(t); h.position.lerpVectors(fp, target, e); h.position.y += Math.sin(e*Math.PI)*.6; h.scale.setScalar(fs + (ts - fs)*e); h.quaternion.slerpQuaternions(fq, tq, e); if (lie) inr.rotation.set(lie[0]*(1 - e), lie[1]*(1 - e), lie[2]*(1 - e)); if (h.userData.made && h.userData.made.hold) h.userData.made.hold(e); veilM.opacity = e*.45; });
  pitch = 0; state = 'held'; say(bookOf(h) ? HT.book : window.__hasFlame && window.__hasFlame(h) ? (HT.light || '點一下點燃 · 拖著轉') : pure ? HT.turnPure : HT.turn); if (window.__duang) window.__duang(h, .8);
}
const bookOf = h => h && h.userData.made && h.userData.made.obj.userData.book;
function bookHint(b){ return b.cur === 0 ? HT.book : b.cur >= b.count ? HT.bookEnd : HT.bookTurn; }
async function putBack(){
  if (state !== 'held') return; if (bookOf(held)) bookOf(held).reset(); if (window.__light) window.__light(held, false); state = 'busy'; whisper.classList.remove('on'); whisper.dataset.n = ''; say(HT.pick);
  const h = held, home = h.userData.home; const tag = h.userData.tag; if (tag && tag.userData.home){ const tp = tag.position.clone(), tr = tag.rotation.clone(), th = tag.userData.home; tween(700, t => { const e = ease(t); tag.position.lerpVectors(tp, th.p, e); tag.rotation.set(tr.x + (th.r.x - tr.x)*e, tr.y + (th.r.y - tr.y)*e, tr.z + (th.r.z - tr.z)*e); tag.scale.setScalar(.75 - .13*e); }); }
  const fp = h.position.clone(), fq = h.quaternion.clone(), fs = h.scale.x;
  const wHome = home.p.clone().applyMatrix4(boxG.matrixWorld);
  const lie = h.userData.made && h.userData.made.lie, inr = h.children[0];
  await tween(700, t => { const e = ease(t); h.position.lerpVectors(fp, wHome, e); h.scale.setScalar(fs + (1 - fs)*e); h.quaternion.slerpQuaternions(fq, home.q, e); if (lie) inr.rotation.set(lie[0]*e, lie[1]*e, lie[2]*e); if (h.userData.made && h.userData.made.hold) h.userData.made.hold(1 - e); veilM.opacity = (1 - e)*.45; });
  scene.remove(h); boxG.add(h); h.position.copy(home.p); h.quaternion.copy(home.q); h.scale.setScalar(1); setLayer(h, 0); held = null; state = 'open';
}
// 火漆信：信封從盒子裡浮起來，在盒子上方自己的小舞台拆開、抽信、攤開、翻頁；讀完收回信封就放回去
const letterX = document.createElement('button'); letterX.id = 'letterx'; letterX.textContent = '×'; letterX.setAttribute('aria-label', 'close'); document.body.appendChild(letterX);
// 信封在鏡頭前、正面朝人的樣子：拿起來時飛到這裡再交給信的小舞台，收回來時從這裡一路飛回盒子
function envFront(){ const cp = cam.position.clone(), dir = new THREE.Vector3(); cam.getWorldDirection(dir); const p = cp.addScaledVector(dir, W()/H() < 1 ? 8.5 : 7.5);
  const q = cam.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2, 0, 0))); return {p, q, s:1.55}; }
async function openLetter(h){ state = 'busy'; held = h; const wp = new THREE.Vector3(), wq = new THREE.Quaternion(); h.getWorldPosition(wp); h.getWorldQuaternion(wq);
  boxG.remove(h); scene.add(h); h.position.copy(wp); h.quaternion.copy(wq); setLayer(h, 1); const F = envFront();
  await tween(550, t => { const e = ease(t); h.position.lerpVectors(wp, F.p, e); h.position.y += Math.sin(e*Math.PI)*.4; h.quaternion.slerpQuaternions(wq, F.q, e); h.scale.setScalar(1 + (F.s - 1)*e); veilM.opacity = e*.55; });
  h.visible = false; held = null; state = 'letter'; LS.frame(); LS.enter(); letterX.classList.add('on'); }
async function closeLetter(){ if (state !== 'letter') return; state = 'busy'; letterX.classList.remove('on'); LS.hide(); const h = envelope, home = h.userData.home, F = envFront();
  h.position.copy(F.p); h.quaternion.copy(F.q); h.scale.setScalar(F.s); h.visible = true; held = h; const wHome = home.p.clone().applyMatrix4(boxG.matrixWorld);
  await tween(750, t => { const e = ease(t); h.position.lerpVectors(F.p, wHome, e); h.position.y += Math.sin(e*Math.PI)*.4; h.quaternion.slerpQuaternions(F.q, home.q, e); h.scale.setScalar(F.s + (1 - F.s)*e); veilM.opacity = (1 - e)*.55; });
  scene.remove(h); boxG.add(h); h.position.copy(home.p); h.quaternion.copy(home.q); h.scale.setScalar(1); setLayer(h, 0); held = null; state = 'open'; say(HT.pick); }
letterX.onclick = closeLetter; window.__closeLetter = closeLetter; addEventListener('keydown', e => { if (e.key === 'Escape') closeLetter(); });
addEventListener('resize', () => { if (LS) LS.frame(); });
// 指標
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
function hitList(e, list){ ptr.set(e.clientX/W()*2 - 1, -e.clientY/H()*2 + 1); ray.setFromCamera(ptr, cam); ray.layers.enableAll(); return ray.intersectObjects(list, true).filter(h => h.object.isMesh); }
function ownerOf(o){ while (o && !picks.includes(o)) o = o.parent; return o; }
const cv = renderer.domElement;
cv.addEventListener('pointerdown', e => { dragging = {x:e.clientX, y:e.clientY}; moved = 0; vy = 0; cv.setPointerCapture(e.pointerId); if (state === 'letter') LS.down(); });
cv.addEventListener('pointermove', e => { if (!dragging) return; const dx = e.clientX - dragging.x, dy = e.clientY - dragging.y; moved += Math.abs(dx) + Math.abs(dy); dragging = {x:e.clientX, y:e.clientY};
  if (state === 'letter') LS.move(dx, dy); else if (state === 'held'){ yaw += dx*.01; pitch += dy*.01; vy = dx*.01; } else if (state === 'closed' || state === 'open'){ orbit += dx*.006; orbEl = Math.max(-.5, Math.min(.75, orbEl + dy*.004)); } });
cv.addEventListener('pointerup', e => { const wasDrag = moved > 8; dragging = null; if (state === 'letter'){ LS.up(); if (!wasDrag && LS.open) LS.click(); return; } if (wasDrag) return;
  if (state === 'closed'){ if (hitList(e, [lid, boxG].concat(petalG ? [petalG] : [])).length) openBox(); return; }
  if (state === 'open'){ const h = hitList(e, picks.concat([petalG || lid]))[0]; if (h){ const o = ownerOf(h.object); if (o) pick(o); else closeBox(); } return; }
  if (state === 'held'){ const hh = hitList(e, [held]); if (!hh.length) putBack(); else if (bookOf(held)){ const ob = held.userData.made.obj, b = ob.userData.book; b.tap(ob.worldToLocal(hh[0].point.clone()).x); say(bookHint(b)); } else { if (window.__duang) window.__duang(held, 1); if (window.__light) window.__light(held); } } });
let orbit = 0, orbEl = 0; const sph = new THREE.Spherical();
// 信
const sheet = document.getElementById('sheet');
// 手抄紙信紙（R.letter.paper !== 'ruled'）：紙是畫的、邊不整齊、三折的摺痕留著；字一顆一顆有點歪、墨有深有淺
let _hmBg = null;
function hmPaper(){ if (_hmBg) return _hmBg; const c = document.createElement('canvas'); c.width = c.height = 840; handmadeFill(c.getContext('2d'), 840, 840, PAL.letterPaper || mixHex(PAL.paper, '#ffffff', .25), 77); _hmBg = c.toDataURL('image/jpeg', .9);
  const r = rnd(78), pts = [], P = (x, y) => pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`), j = () => (r() - .5)*.7;
  for (let i = 0; i <= 25; i++) P(i*4, .4 + j()); for (let i = 1; i <= 25; i++) P(99.6 + j(), i*4); for (let i = 24; i >= 0; i--) P(i*4, 99.6 + j()); for (let i = 24; i >= 1; i--) P(.4 + j(), i*4);
  sheet.style.setProperty('--hm-clip', `polygon(${pts.join(',')})`); sheet.style.setProperty('--hm-bg', `url(${_hmBg})`); return _hmBg; }
function inky(text, seed){ const r = rnd(seed), out = []; const units = String(text).match(/[\s\S][，。、！？；：」』）,.!?;:'"]*/g) || [];
  for (const u of units){ if (u === '\n'){ out.push('<br>'); continue; } if (/^\s+$/.test(u)){ out.push(u); continue; }
    const y = (r() - .5)*3.2, rot = (r() - .5)*5, sc = .94 + r()*.12, op = .76 + r()*.24, sx = (r() - .5)*1.2;
    out.push(`<span class="c" style="transform:translate(${sx.toFixed(1)}px,${y.toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(${sc.toFixed(2)});opacity:${op.toFixed(2)}">${u.replace(/[&<>]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;'})[c])}</span>`); }
  return out.join(''); }
function stampMark(){ const c = document.createElement('canvas'); c.width = c.height = 140; const g = c.getContext('2d'), r = rnd(91), sh = ((R.wrap && R.wrap.stamp && R.wrap.stamp.shapes) || ['star'])[0];
  g.translate(70, 70); g.fillStyle = g.strokeStyle = PAL.ribbon; g.globalAlpha = .9; drawStamp(g, sh, 50);
  g.globalCompositeOperation = 'destination-out'; for (let q = 0; q < 260; q++){ g.globalAlpha = r()*.85; g.fillRect((r() - .5)*130, (r() - .5)*130, 1 + r()*4, 1 + r()*3); } return c.toDataURL(); }
function showLetter(){ const Lr = R.letter || {}; const esc = s => String(s || '').replace(/[&<>]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;'})[c]); const HM = Lr.paper !== 'ruled';
  sheet.classList.toggle('hm', HM); if (HM) hmPaper(); let sd = 300; const T = t => HM ? inky(t, sd++) : esc(t).replace(/\n/g, '<br>'), tilt = () => HM ? ` style="transform:rotate(${((Math.sin(sd*7.3))*.35).toFixed(2)}deg) translateX(${(Math.sin(sd*3.1)*3).toFixed(1)}px)"` : '';
  sheet.innerHTML = '<button class="x" aria-label="close">×</button><div class="pg">' + (HM ? `<img class="stampmk" src="${stampMark()}" alt="">` : '') + (Lr.heading ? '<h2>' + T(Lr.heading) + '</h2>' : '') + (Lr.greeting ? '<p class="greet">' + T(Lr.greeting) + '</p>' : '') +
    String(Lr.body || '').split(/\n\s*\n/).map(p => '<p' + tilt() + '>' + T(p) + '</p>').join('') + (Lr.signoff ? '<p class="sign"><span>' + T(Lr.signoff) + '</span></p>' : '') + '<p class="sign"><span>' + T(Lr.signature || R.from || '') + '</span>' + (HM && Lr.doodle ? '<span class="doodle">' + T(String(Lr.doodle)) + '</span>' : '') + '</p>' + (Lr.date ? '<p class="date">' + T(Lr.date) + '</p>' : '') + '</div>';
  sheet.scrollTop = 0; const pgHTML = sheet.querySelector('.pg').outerHTML;
  const mk = (c, crease) => `<div class="fd ${c}"><div class="fa">${pgHTML}</div>${c === 'fd2' ? '' : '<div class="fb"></div>'}${crease ? `<div class="crease" style="top:${crease}"></div>` : ''}</div>`;
  sheet.insertAdjacentHTML('beforeend', mk('fd2') + mk('fd3', '66.66%') + mk('fd1', '33.33%')); sheet.classList.add('folding');
  sheet.classList.add('on'); document.getElementById('veil').classList.add('on'); sheet.querySelector('.x').onclick = hideLetter;
  const fds = sheet.querySelectorAll('.fd'); setTimeout(() => fds[1].classList.add('open'), 650); setTimeout(() => fds[2].classList.add('open'), 1350);
  setTimeout(() => { sheet.classList.remove('folding'); fds.forEach(f => f.remove()); }, 2700); }
function hideLetter(){ sheet.classList.remove('on'); document.getElementById('veil').classList.remove('on'); }
document.getElementById('veil').onclick = hideLetter;
// 迴圈
let last = performance.now();
const tmpL = new THREE.Vector3();
// 省電：沒人碰、也沒有動畫在跑的時候，盒子蓋著就幾乎不畫，打開了就降到每秒 30 張（八音盒、雪還在慢慢動）
let lastIn = performance.now(), lastDraw = 0, frameN = 0; const poke = () => { lastIn = performance.now(); };
['pointerdown', 'pointermove', 'pointerup', 'wheel', 'keydown', 'resize', 'focus'].forEach(e => addEventListener(e, poke, {passive:true, capture:true}));
document.addEventListener('visibilitychange', poke);
function loop(now){
  requestAnimationFrame(loop); frameN++;
  const jdt = (now - (loop.lt || now))/1000; loop.lt = now; const fl = window.__flameTick ? window.__flameTick(jdt) : false; const jl = fl | (window.__jellyTick ? window.__jellyTick(jdt) : false) | (window.__liquidTick ? window.__liquidTick(jdt) : false); if (window.__steamTick) window.__steamTick(jdt);
  const active = jl || tweens.length || dragging || state === 'held' || state === 'busy' || state === 'opening' || state === 'closing' || state === 'letter' || now - lastIn < 1500 || Math.abs(vy) > .0005;
  // 畫質跟著裝置：動起來的時候量每幀花多久，太慢就把解析度往下調一階（最低 1.25 倍）
  if (active && R.quality !== 'high'){ const d = now - AQ.last; if (d > 0 && d < 200){ AQ.sum += d; if (++AQ.n >= 45){ const avg = AQ.sum/AQ.n; AQ.sum = AQ.n = 0; if (avg > 30 && AQ.dpr > 1.25){ AQ.dpr = Math.max(1.25, AQ.dpr - .25); renderer.setPixelRatio(AQ.dpr); renderer.setSize(W(), H()); } } } } AQ.last = now;
  if (!active && R.saver !== false){ if (state === 'closed' ? now - lastDraw < 1000 : (frameN & 1)) return; }
  lastDraw = now;
  const t = now/1000;
  for (let i = tweens.length - 1; i >= 0; i--){ const w = tweens[i], k = Math.min(1, Math.max(0, (now - w.t0)/w.dur)); if (now >= w.t0) w.fn(k); if (k >= 1){ tweens.splice(i, 1); w.res(); } }
  const k = camNow.k || 1, base = camNow.p.clone().sub(camNow.l).multiplyScalar(k);
  sph.setFromVector3(base); sph.theta += orbit; sph.phi = Math.max(.12, Math.min(1.42, sph.phi - orbEl)); base.setFromSpherical(sph); cam.position.copy(camNow.l).add(base); cam.lookAt(camNow.l);
  if (held && state === 'held'){ if (!dragging){ const bk = bookOf(held); if (bk && bk.open){ yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw))*.88; pitch *= .88; vy = 0; } else { vy *= .94; yaw += vy + .003; } } // 打開的書不自己轉，慢慢擺正給人讀 pitch = Math.max(-1.4, Math.min(1.6, pitch));
    const cq = cam.quaternion, qv = new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ')); held.quaternion.copy(cq).multiply(qv).multiply(cq.clone().invert()).multiply(baseQ); held.position.copy(held.userData.view);
    held.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(pure ? held.children[0] : held), c = bb.getCenter(new THREE.Vector3()); held.position.sub(c.sub(held.userData.view)); }
  if (held && state === 'held'){ const note = (held.userData.it || {}).note; const show = pure && note && Math.cos(yaw)*Math.cos(pitch) < .1; if (show && whisper.dataset.n !== note){ whisper.dataset.n = note; let k = 0; whisper.innerHTML = note.split('\n').map(line => [...line].map(ch => `<span style="animation-delay:${(k++)*70}ms">${ch === ' ' ? '&nbsp;' : ch.replace(/[&<>]/g, '')}</span>`).join('')).join('<br>'); } whisper.classList.toggle('on', !!show); }
  picks.forEach(p => { const m = p.userData.made; if (m && m.obj.userData.tick) m.obj.userData.tick(t, p === held || state !== 'held'); });
  renderer.clear(); cam.layers.set(0); renderer.render(scene, cam);
  if (veilM.opacity > .001){ renderer.render(veilScene, veilCam); }
  if (LS && LS.on){ LS.tick(now); LS.scene.background = scene.background; renderer.clearDepth(); renderer.render(LS.scene, LS.cam); } // 跟拿起其他東西一樣，信也在同一片純色裡看
  // 第二遍只畫手上那一件，陰影圖剛剛畫過了，不用再畫一次（以前每幀陰影畫兩遍）
  if (held){ renderer.clearDepth(); cam.layers.set(1); const au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; renderer.render(scene, cam); renderer.shadowMap.autoUpdate = au; }
}
applyPure();
if (R.solo) setTimeout(async () => { await openBox(); pick(picks.filter(p => !p.userData.letter)[0]); }, 400);
window.__dbg = () => boxG.children.map((c, i) => { const bb = new THREE.Box3().setFromObject(c); return i + " " + c.type + " " + [bb.min.x, bb.max.x, bb.min.y, bb.max.y, bb.min.z, bb.max.z].map(x => x.toFixed(2)).join(","); }).join("\n");
window.__hideBed = () => { boxG.children[boxG.children.length - 1].visible = false; };
window.__ray = (x, y) => { const rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(x/innerWidth*2 - 1, -y/innerHeight*2 + 1), cam); return rc.intersectObjects(scene.children, true).slice(0, 4).map(h => [h.object.type, h.object.geometry.type, h.distance.toFixed(3), h.point.toArray().map(v => v.toFixed(3)).join(','), h.object.material && (h.object.material.length ? 'multi' : (h.object.material.color && h.object.material.color.getHexString()))].join(' ')); };
window.__box = {petal:e => { ribbon.visible = false; if (lidCard) lidCard.visible = false; setPetal(e); },pure:v => { pure = v; applyPure(); }, close:() => closeBox(), open:openBox, pick:i => pick(picks.filter(p => !p.userData.letter)[i]), letter:() => LS ? pick(envelope) : showLetter(), lclick:() => LS && LS.click(), lclose:() => closeLetter(), back:putBack, flip:() => { if (state === 'held'){ yaw = Math.PI; pitch = 0; vy = 0; } }, turn:(a, b = 0) => { if (state === 'held'){ yaw = a; pitch = b; vy = 0; } }, book:(d = 1, now) => { const b = bookOf(held); if (!b) return null; if (d){ b.tap(d > 0 ? 99 : -99, now); say(bookHint(b)); } return {cur:b.cur, count:b.count}; }, state:() => state, held:() => state === 'held' ? held : null, env:() => envelope, items:() => picks.filter(p => !p.userData.letter).map(p => { const it = p.userData.it || {}; return it.title || it.thing || ''; })};
window.__perf = () => ({calls:renderer.info.render.calls, tris:renderer.info.render.triangles, geos:renderer.info.memory.geometries, tex:renderer.info.memory.textures, items:window.__tm, boot:Math.round(performance.now())});
window.__pk = i => picks[i];
window.__census = () => { const out = {}; const add = (k, o) => { const e = out[k] = out[k] || [0, 0, 0]; e[0]++; const g = o.geometry, n = g.index ? g.index.count/3 : g.attributes.position.count/3; e[1] += Math.round(n*(o.isInstancedMesh ? o.count : 1)); if (o.castShadow) e[2]++; };
  const own = new Map(); picks.forEach((h, i) => h.traverse(o => own.set(o, i + ':' + (h.userData.letter ? 'letter' : ((h.userData.it || {}).thing || (h.userData.it || {}).type)))));
  scene.traverse(o => { if (!o.isMesh || !o.visible) return; add(own.get(o) || ('scene:' + (o.parent && o.parent.name || o.geometry.type)), o); });
  return Object.entries(out).sort((a, b) => b[1][1] - a[1][1]).map(([k, v]) => k + ' meshes ' + v[0] + ' tris ' + v[1] + ' shadowcasters ' + v[2]).join('\n'); };
// 先把所有材質的 shader 編好（手機上第一次畫會卡好幾秒），能平行編就平行編
if (renderer.compileAsync){ try { await renderer.compileAsync(scene, cam); if (LS) await renderer.compileAsync(LS.scene, LS.cam); } catch (e){} }
window.__ready = true; if (window.__readyResolve) window.__readyResolve(); requestAnimationFrame(loop); say(HT.open); if (window.__early && window.__early.tap){ window.__early.tap = false; openBox(); } // 等的時候就點了：東西放好就自己打開（只算這一次）

// 烘焙用：把每件東西的碰撞點（盒內座標系、相對於自己的 holder）交出去，給外面的物理烘焙
window.__bakeInfo = () => { boxG.updateMatrixWorld(true); const v = new THREE.Vector3();
  const out = picks.map((h, idx) => { h.updateMatrixWorld(true); const inv = h.matrixWorld.clone().invert(), parts = [], kind = h.userData.letter ? 'letter' : ((h.userData.it || {}).thing || (h.userData.it || {}).type);
    h.traverse(o => { if (!o.isMesh || (o.isInstancedMesh && !o.userData.solid) || !o.visible || o === h.userData.tag || (h.userData.tag && h.userData.tag.getObjectById(o.id))) return; const pa = o.geometry.attributes.position; if (!pa) return;
      const M = o.matrixWorld.clone().premultiply(inv), st = Math.max(1, Math.floor(pa.count/160)), pts = [], IM = new THREE.Matrix4(), MI = new THREE.Matrix4(); for (let n = 0; n < (o.isInstancedMesh ? o.count : 1); n++){ if (o.isInstancedMesh){ o.getMatrixAt(n, IM); MI.copy(M).multiply(IM); } else MI.copy(M); for (let i = 0; i < pa.count; i += (o.isInstancedMesh ? st*4 : st)){ v.fromBufferAttribute(pa, i).applyMatrix4(MI); pts.push(+v.x.toFixed(4), +v.y.toFixed(4), +v.z.toFixed(4)); } } parts.push(pts); });
    return {idx, kind, parts, p:h.position.toArray(), q:h.quaternion.toArray()}; });
  return {BW, BD, BH, WT, items:out}; };
