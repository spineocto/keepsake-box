// 自己做一樣東西：一根手捏的黏土小蠟燭，放在陶碟上。
// 在配方寫 "scripts": ["things/candle.js"]，items 裡用 {"thing": "candle", "color": "#e8b4b8"}。
//
// 規則：
// - THINGS.名字 = it => ({obj, h, back})。obj 是一個 THREE.Group，底部放在 y = 0，大小隨意（引擎會自動縮進盒子的一格）
// - h：大概的高度；back: 'tag' 表示可以掛小吊牌
// - it 就是配方裡這一樣的整個物件，自己的欄位隨便加（這裡用 it.color）
// - 想動就設 g.userData.tick = (t, active) => {...}，t 是秒，active 是正被拿在手上
// - 不要加真的燈（PointLight 之類）。要發光用 emissive 材質
// - 可用的小工具：mesh(geo, mat, x, y, z)、lumpy(geo, 起伏, seed) 讓形狀像手捏的、clayBump（黏土凹凸貼圖）、
//   canvasTex(w, h, (g, w, h) => {...}) 用 2D 畫布畫貼圖、rnd(seed) 固定的亂數、kraftTex(底色, seed) 木頭/牛皮紙紋
//   clay(顏色) 現成的霧面黏土材質、mixHex(色1, 色2, 比例) 混兩個顏色
//   wear(材質名, 顏色) → {mat, dress(網格, 父物件, 同材質的網格們)}：穿上羊毛氈、毛絨、小玩偶、黏土、針織、木頭；有 dress 的放好位置之後再叫它（長毛殼）；
//   幾何先用 boxUV(geo, w.uv) 鋪好貼圖。buildParts(parts, {material, color}) → {obj, h}：直接用 RECIPE.md 的積木先拼一個底
// - 比例：大約 2 個單位高、2 個單位寬就是一般大小；y 往上、+z 朝向看的人
THINGS.candle = (it) => {
  const g = new THREE.Group(), wax = it.color || '#efe3cf';
  const clay = (c) => new THREE.MeshStandardMaterial({color: c, roughness: .9, bumpMap: clayBump, bumpScale: .5});
  // 陶碟
  const dish = lumpy(new THREE.CylinderGeometry(1.15, 1, .18, 48), .02, 3);
  g.add(mesh(dish, clay('#b98466'), 0, .09, 0));
  // 蠟燭身：圓柱，頂端微微融化
  const body = lumpy(new THREE.CylinderGeometry(.42, .45, 1.6, 40, 8), .018, 5);
  g.add(mesh(body, clay(wax), 0, .98, 0));
  // 往下流的蠟滴
  [[.3, .25], [2.1, .45], [4.2, .3]].forEach(([a, l]) => {
    const d = mesh(new THREE.CapsuleGeometry(.07, l, 4, 10), clay(wax), Math.cos(a)*.43, 1.78 - l/2, Math.sin(a)*.43); g.add(d);
  });
  // 燭芯和火苗（自發光，不是燈）
  g.add(mesh(new THREE.CylinderGeometry(.025, .025, .18, 8), clay('#3b2f2a'), 0, 1.86, 0));
  const flame = new THREE.Mesh(new THREE.SphereGeometry(.11, 16, 12), new THREE.MeshStandardMaterial({color: '#ffd48a', emissive: '#ffb347', emissiveIntensity: 1.6}));
  flame.scale.set(1, 1.9, 1); flame.position.y = 2.08; g.add(flame);
  g.userData.tick = (t) => { flame.scale.y = 1.9 + Math.sin(t*9)*.12; flame.rotation.z = Math.sin(t*5.3)*.06; };
  return {obj: g, h: 2.3, back: 'tag'};
};
