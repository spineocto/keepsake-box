// ── 範例物件（樣本，不是現成品）──────────────────────────────
// 這是做這個盒子的那一家，為「他們自己」做的東西。每一樣都有只屬於他們的意思，
// 所以它不在內建裡：請別原樣搬進你家的盒子。
// 拿它來看「一樣手作的東西是怎麼用 three.js 拼出來的」：形狀怎麼由簡單幾何堆起來、
// 材質怎麼調、怎麼回傳 {obj, h, back}。然後為你的人做一樣屬於你們的。
// 用法（只在試看的時候）：配方 "scripts": ["samples/這個檔案.js"]，items 裡 "thing": 這個名字。
// 水晶球：黏土小屋、層層的樹、會飄的雪。

THINGS.snowglobe = (it) => {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(1.15, 1.35, .6, 48), woodM, 0, .3, 0));
  g.add(mesh(new THREE.TorusGeometry(1.12, .05, 8, 48).rotateX(Math.PI/2), brass, 0, .62, 0));
  const snow = lumpy(new THREE.SphereGeometry(1.02, 40, 20, 0, Math.PI*2, 0, Math.PI/2), .03, 6); snow.scale(1, .3, 1); g.add(mesh(snow, clay('#fbfbff', .95), 0, .62, 0));
  const house = new THREE.Group(); house.position.set(0, .8, -.1); g.add(house);
  // 黏土小屋：牆是軟軟的圓角、兩片雪屋頂厚厚地蓋下來、有煙囪；窗戶亮著、有十字窗框
  const wallM = clay(it.color || '#c97a5a'), snowM = clay('#fbfbff', .95);
  house.add(mesh(lumpy(softBox(.62, .46, .5, .06), .008, 4), wallM, 0, .23, 0));
  for (const sx of [-1, 1]){ const rf = mesh(lumpy(softBox(.42, .09, .62, .04), .012, 5 + sx), snowM); rf.position.set(sx*.17, .55, 0); rf.rotation.z = -sx*.62; house.add(rf); }
  const ch2 = mesh(lumpy(softBox(.1, .2, .1, .025), .006, 9), wallM, .18, .66, -.1); house.add(ch2); house.add(mesh(lumpy(new THREE.SphereGeometry(.07, 12, 8), .01, 2).scale(1, .55, 1), snowM, .18, .77, -.1));
  house.add(mesh(lumpy(softBox(.15, .24, .04, .05), .005, 11), clay('#6b4a30'), -.1, .12, .25));
  house.add(mesh(softBox(.15, .15, .03, .02), new THREE.MeshStandardMaterial({color:'#ffd27a', emissive:'#ffb347', emissiveIntensity:.9}), .15, .26, .25));
  const fr = clay('#f3ebdd'); house.add(mesh(new THREE.BoxGeometry(.16, .02, .035), fr, .15, .26, .26)); house.add(mesh(new THREE.BoxGeometry(.02, .16, .035), fr, .15, .26, .26));
  [[-.55, .1, 1], [.55, .25, .85], [.35, -.5, .7]].forEach((q, i) => { const tg = new THREE.Group(); tg.position.set(q[0], .78, q[1]); tg.scale.setScalar(q[2]); g.add(tg);
    tg.add(mesh(new THREE.CylinderGeometry(.04, .05, .14, 8), clay('#6b4a30'), 0, .06, 0));
    [[.26, .3, .18], [.2, .26, .36], [.13, .22, .52]].forEach(([rr, hh, yy], k) => tg.add(mesh(lumpy(new THREE.ConeGeometry(rr, hh, 12), .02, i*3 + k), clay('#5f8a6a'), 0, yy, 0)));
    tg.add(mesh(lumpy(new THREE.SphereGeometry(.07, 10, 8), .01, i), snowM, 0, .64, 0)); });
  const glass = mesh(new THREE.SphereGeometry(1.26, 56, 36), new THREE.MeshPhysicalMaterial({color:'#ffffff', roughness:.03, metalness:0, transparent:true, opacity:.12, depthWrite:false, clearcoat:1, clearcoatRoughness:.02, specularIntensity:1.4}), 0, 1.3, 0); glass.castShadow = false; g.add(glass);
  const r = rnd(21), FL = Array.from({length:60}, () => ({a:r()*7, r:r()*.85, y:r()}));
  const flakes = new THREE.InstancedMesh(new THREE.SphereGeometry(.025, 6, 4), new THREE.MeshStandardMaterial({color:'#fff'}), FL.length); flakes.receiveShadow = true; flakes.frustumCulled = false; g.add(flakes);
  const _fm = new THREE.Matrix4();
  g.userData.tick = (t) => { FL.forEach((u, i) => { const y = ((u.y - t*.05) % 1 + 1) % 1; const Y = .75 + y*1.7, lim = Math.sqrt(Math.max(0, 1.18*1.18 - (Y - 1.3)**2)); flakes.setMatrixAt(i, _fm.makeTranslation(Math.cos(u.a + t*.2)*u.r*lim, Y, Math.sin(u.a + t*.2)*u.r*lim*.95)); }); flakes.instanceMatrix.needsUpdate = true; };
  g.userData.tick(0);
  return {obj:g, h:2.6, back:'tag'};
};
