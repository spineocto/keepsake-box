// ── 範例物件（樣本，不是現成品）──────────────────────────────
// 這是做這個盒子的那一家，為「他們自己」做的東西。每一樣都有只屬於他們的意思，
// 所以它不在內建裡：請別原樣搬進你家的盒子。
// 拿它來看「一樣手作的東西是怎麼用 three.js 拼出來的」：形狀怎麼由簡單幾何堆起來、
// 材質怎麼調、怎麼回傳 {obj, h, back}。然後為你的人做一樣屬於你們的。
// 用法（只在試看的時候）：配方 "scripts": ["samples/這個檔案.js"]，items 裡 "thing": 這個名字。
// 旋轉木馬八音盒：木頭底座、黏土小馬、黃銅名牌。

THINGS.musicbox = (it) => {
  const box = new THREE.Group(), C = it.color || '#c9566c';
  box.add(mesh(roundBox(3.2, 1.05, 3.2, .22), woodM));
  box.add(mesh(roundBox(3.35, .16, 3.35, .26), woodM, 0, 1.05, 0));
  const num = it.number == null ? '' : String(it.number);
  if (num){ const plate = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#d8b56c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a6a32'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#5a3e1e'; g.font = `84px ${FONT_LAT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num, w/2, h/2 + 4); });
    const pl = mesh(new THREE.PlaneGeometry(.7, .35), new THREE.MeshStandardMaterial({map:plate, roughness:.45, metalness:.55})); pl.position.set(0, .55, 1.672); box.add(pl); }
  const crank = new THREE.Group(); crank.position.set(1.62, .55, 0); box.add(crank);
  const ax = mesh(new THREE.CylinderGeometry(.06, .06, .34, 16), brass); ax.rotation.z = Math.PI/2; ax.position.x = .17; crank.add(ax);
  [.14, -.14].forEach(y => { const wg = mesh(new THREE.TorusGeometry(.16, .05, 12, 24), brass); wg.rotation.y = Math.PI/2; wg.position.set(.36, y, 0); crank.add(wg); });
  // 底座下面刻字
  if (it.engrave){ const eng = canvasTex(1024, 1024, g => { g.fillStyle = '#7a4c30'; g.fillRect(0, 0, 1024, 1024); g.fillStyle = 'rgba(40,20,8,.75)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `70px ${FONT_HAND}`; const ls = wrapLines(g, it.engrave, 820); ls.forEach((l, i) => g.fillText(l, 512, 512 + (i - (ls.length - 1)/2)*110)); });
    const bp = mesh(new THREE.PlaneGeometry(2.8, 2.8), new THREE.MeshStandardMaterial({map:eng, roughness:.9})); bp.rotation.x = Math.PI/2; bp.position.y = -.005; box.add(bp); }
  const spin = new THREE.Group(); spin.position.y = 1.21; box.add(spin);
  spin.add(mesh(new THREE.CylinderGeometry(1.35, 1.4, .14, 48), clay('#efe3cf')));
  spin.add(mesh(new THREE.TorusGeometry(1.37, .05, 10, 64).rotateX(Math.PI/2).translate(0, .07, 0), brass));
  spin.add(mesh(new THREE.CylinderGeometry(.07, .07, 2.4, 16), brass, 0, 1.2, 0));
  const stripes = canvasTex(512, 64, (g, w, h) => { for (let i = 0; i < 12; i++){ g.fillStyle = i % 2 ? '#f3ebe0' : C; g.fillRect(i*w/12, 0, w/12 + 1, h); } });
  spin.add(mesh(lumpy(new THREE.ConeGeometry(1.55, .9, 12, 4, true), .018, 2), new THREE.MeshStandardMaterial({map:stripes, roughness:.9, bumpMap:clayBump, bumpScale:1.2, side:THREE.DoubleSide}), 0, 2.85, 0));
  for (let i = 0; i < 24; i++){ const a = (i + .5)/24*Math.PI*2; const sc = mesh(lumpy(new THREE.SphereGeometry(.16, 14, 10), .05, i), clay(i % 4 < 2 ? C : '#f3ebe0')); sc.scale.set(1, .55, 1); sc.position.set(Math.cos(a)*1.52, 2.4, Math.sin(a)*1.52); spin.add(sc); }
  spin.add(mesh(new THREE.SphereGeometry(.13, 20, 14), brass, 0, 3.36, 0));
  function horse(col, saddleCol){
    const g = new THREE.Group(), body = clay(col), sad = clay(saddleCol), hoof = clay('#a08a78');
    const b = mesh(lumpy(new THREE.CapsuleGeometry(.22, .5, 8, 16), .03, 3), body); b.rotation.z = Math.PI/2; g.add(b);
    const neck = mesh(lumpy(new THREE.CapsuleGeometry(.12, .32, 6, 12), .03, 4), body, .36, .24, 0); neck.rotation.z = -.55; g.add(neck);
    const head = mesh(lumpy(new THREE.CapsuleGeometry(.11, .22, 6, 12), .03, 5), body, .52, .42, 0); head.rotation.z = Math.PI/2 + .45; g.add(head);
    [-.08, .08].forEach(z => g.add(mesh(new THREE.ConeGeometry(.04, .1, 8), body, .5, .56, z)));
    [.078, -.078].forEach(z => g.add(mesh(new THREE.SphereGeometry(.022, 8, 6), clay('#2e2430', .5), .6, .46, z)));
    const mane = mesh(lumpy(new THREE.CapsuleGeometry(.06, .34, 4, 8), .06, 6), clay('#d9b36a'), .3, .34, 0); mane.rotation.z = -.55; g.add(mane);
    [[-.24, .1], [-.24, -.1], [.24, .1], [.24, -.1]].forEach((q, i) => { const l = mesh(lumpy(new THREE.CapsuleGeometry(.055, .3, 4, 8), .04, 7 + i), body, q[0], -.3, q[1]); l.rotation.z = (i < 2 ? .35 : -.35); g.add(l); g.add(mesh(new THREE.SphereGeometry(.06, 10, 8), hoof, q[0] + (i < 2 ? .07 : -.07), -.47, q[1])); });
    const tail = mesh(lumpy(new THREE.CapsuleGeometry(.05, .3, 4, 8), .06, 9), clay('#d9b36a'), -.45, -.02, 0); tail.rotation.z = -.9; g.add(tail);
    const s = mesh(lumpy(new THREE.CylinderGeometry(.19, .19, .07, 16, 1, false, 0, Math.PI), .03, 10), sad, 0, .18, 0); s.rotation.z = Math.PI/2; s.rotation.y = Math.PI/2; g.add(s);
    return g; }
  const horses = [];
  [['#f7f1e8', C], ['#e8dcf3', '#7a55b0'], ['#f3e4cf', '#5f8fbf']].forEach((c, i) => { const holder = new THREE.Group(); holder.rotation.y = -i/3*Math.PI*2; spin.add(holder);
    const h = horse(c[0], c[1]); h.position.set(.95, 1.25, 0); h.rotation.y = -Math.PI/2; h.scale.setScalar(1.15); holder.add(h);
    holder.add(mesh(new THREE.CylinderGeometry(.03, .03, 2.3, 10), brass, .95, 1.2, 0)); horses.push(h); });
  box.userData.tick = (t, active) => { if (!active) return; spin.rotation.y = -t*.5; horses.forEach((h, i) => h.position.y = 1.25 + Math.sin(t*2 + i*2.1)*.12); crank.rotation.x = t*.8; };
  return {obj:box, h:3.5, back:it.engrave ? 'under' : 'tag'};
};
