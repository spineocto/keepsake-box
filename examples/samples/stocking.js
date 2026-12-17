// ── 範例物件（樣本，不是現成品）──────────────────────────────
// 這是做這個盒子的那一家，為「他們自己」做的東西。每一樣都有只屬於他們的意思，
// 所以它不在內建裡：請別原樣搬進你家的盒子。
// 拿它來看「一樣手作的東西是怎麼用 three.js 拼出來的」：形狀怎麼由簡單幾何堆起來、
// 材質怎麼調、怎麼回傳 {obj, h, back}。然後為你的人做一樣屬於你們的。
// 用法（只在試看的時候）：配方 "scripts": ["samples/這個檔案.js"]，items 裡 "thing": 這個名字。
// 毛線聖誕襪（設計：魚魚）：照針織圖一針一針排的花樣、蓬蓬的白邊、掛繩。

// 毛線聖誕襪：魚魚搓的那隻（一針一針排的雪花和小愛心、毛絨絨的白邊、紅毛線掛繩）
THINGS.stocking = (it) => {
  const g = new THREE.Group(), body = new THREE.Group(); body.position.x = -.45; g.add(body);
  const RED = C3(it.color || '#cc2c30'), RS = RED.getRGB({}, THREE.SRGBColorSpace), lit = (c, l) => `rgb(${Math.min(255, RS.r*255*l)|0},${Math.min(255, RS.g*255*l)|0},${Math.min(255, RS.b*255*l)|0})`;
  const spine = new THREE.CatmullRomCurve3([[0, 2.75], [0, 2.0], [.02, 1.3], [.18, .82], [.62, .63], [1.1, .62], [1.62, .63]].map(p => new THREE.Vector3(p[0], p[1], 0)), false, 'centripetal');
  const L = spine.getLength(), toeL = .6;
  const rad = s => { let r = .68 - .05*Math.min(1, s/2.2); r += .05*Math.exp(-(((s - 1.75)/.35)**2));
    if (s > L - toeL){ const q = Math.min(1, (s - (L - toeL))/toeL); r *= Math.pow(Math.max(0, 1 - q**2.2), 1/2.2); } return r; };
  const COLS = 40, ROWS = Math.round(L/.082), SH = L/ROWS;
  let sockGeo; {
    const SEG = 180, RAD = 72, pos = [], uv = [], idx = [], P = new THREE.Vector3(), T = new THREE.Vector3(), Bz = new THREE.Vector3(0, 0, 1), Nn = new THREE.Vector3();
    for (let i = 0; i <= SEG; i++){ const v = i/SEG, s = v*L; spine.getPointAt(v, P); spine.getTangentAt(v, T); Nn.crossVectors(Bz, T).normalize();
      for (let j = 0; j <= RAD; j++){ const th = j/RAD*Math.PI*2, r = rad(s)*(1 + .022*Math.sin(th*5 + s*3)*Math.sin(s*7.3 + th*2));
        const cc = Math.cos(th), sn = Math.sin(th), ce = Math.sign(cc)*Math.abs(cc)**.72, se = Math.sign(sn)*Math.abs(sn)**.72;
        pos.push(P.x + Nn.x*ce*r, P.y + Nn.y*ce*r, se*r*.46); uv.push(j/RAD, v); } }
    for (let i = 0; i < SEG; i++) for (let j = 0; j < RAD; j++){ const a = i*(RAD + 1) + j, b = a + 1, c = a + RAD + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    sockGeo = new THREE.BufferGeometry(); sockGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sockGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); sockGeo.setIndex(idx); smoothN(sockGeo);
  }
  const pat = document.createElement('canvas'); pat.width = COLS; pat.height = ROWS; const pg = pat.getContext('2d'); pg.fillStyle = '#fff';
  const FLAKE = ['....#...#....','.....#.#.....','.#....#....#.','..#...#...#..','...#..#..#...','#...#.#.#...#','.###########.','#...#.#.#...#','...#..#..#...','..#...#...#..','.#....#....#.','.....#.#.....','....#...#....'], HEART = ['#.#', '###', '.#.'];
  const chart = (rows, c0, r0) => rows.forEach((line, y) => [...line].forEach((ch, x) => ch === '#' && pg.fillRect(c0 + x, r0 + y, 1, 1)));
  const r0 = Math.round(1.03/SH), flake = cx => { chart(FLAKE, cx - 6, r0 - 6); [[-7, -9], [5, -9], [-7, 7], [5, 7]].forEach(([dx, dy]) => chart(HEART, cx + dx, r0 + dy)); };
  flake(10); flake(30);
  const pd = pg.getImageData(0, 0, COLS, ROWS).data, isWhite = (c, r) => pd[(r*COLS + c)*4 + 3] > 115, CW = 24, CHh = 20;
  const knitCanvas = bump => { const c = document.createElement('canvas'); c.width = COLS*CW; c.height = ROWS*CHh; const x = c.getContext('2d'), r = rnd(bump ? 77 : 78);
    x.fillStyle = bump ? '#262626' : lit(RED, .6); x.fillRect(0, 0, c.width, c.height);
    for (let row = -1; row <= ROWS; row++){ const rr = Math.max(0, Math.min(ROWS - 1, row)), nc = Math.max(5, Math.min(COLS, Math.round(COLS*rad((rr + .5)*SH)/.66))), cwr = c.width/nc;
      for (let col = 0; col < nc; col++){ const x0 = col*cwr, y0 = row*CHh, w = isWhite(Math.floor((col + .5)*COLS/nc), rr), l = 1 + (r() - .5)*.08;
        for (const sd of [-1, 1]){ const cx = x0 + cwr*(.5 + sd*.21), cy = y0 + CHh*.5, gr = x.createRadialGradient(cx - sd*1.5, cy - 3, 1, cx, cy, CHh*.7);
          if (bump){ gr.addColorStop(0, '#f0f0f0'); gr.addColorStop(.7, '#8a8a8a'); gr.addColorStop(1, '#4a4a4a'); }
          else if (w){ gr.addColorStop(0, '#fffaf0'); gr.addColorStop(.65, '#efe4d0'); gr.addColorStop(1, '#cdbda3'); }
          else { gr.addColorStop(0, lit(RED, 1.18*l)); gr.addColorStop(.65, lit(RED, l)); gr.addColorStop(1, lit(RED, .73)); }
          x.fillStyle = gr; x.beginPath(); x.ellipse(cx, cy, cwr*.27, CHh*.7, sd*.42, 0, 7); x.fill(); } } }
    const t = new THREE.CanvasTexture(c); t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = bump ? THREE.NoColorSpace : THREE.SRGBColorSpace; return t; };
  const sheenC = new THREE.Color().copy(RED).lerp(new THREE.Color('#ffffff'), .5);
  body.add(mesh(sockGeo, new THREE.MeshPhysicalMaterial({map:knitCanvas(false), bumpMap:knitCanvas(true), bumpScale:3, roughness:.95, sheen:1, sheenRoughness:.55, sheenColor:sheenC, side:THREE.DoubleSide})));
  // 白色毛絨絨的邊：一圈軟軟的圈，外面疊十八層殼
  const CA = .64, CB = .25, CT = .14, CY = 2.74, CS = 3; let cuffGeo; {
    const NP = 96, NS = 28, pos = [], uv = [], idx = [];
    for (let i = 0; i <= NP; i++){ const ph = i/NP*Math.PI*2, cx = CA*Math.cos(ph), cz = CB*Math.sin(ph), n = new THREE.Vector3(Math.cos(ph)/CA, 0, Math.sin(ph)/CB).normalize();
      for (let j = 0; j <= NS; j++){ const ps = j/NS*Math.PI*2, lp = 1 + .07*Math.sin(ph*7 + ps*2)*Math.sin(ph*3 + 1) + .04*Math.sin(ph*13 + ps*3);
        pos.push(cx + n.x*CT*Math.cos(ps)*lp, CY + CT*CS*Math.sin(ps)*lp, cz + n.z*CT*Math.cos(ps)*lp); uv.push(i/NP, j/NS); } }
    for (let i = 0; i < NP; i++) for (let j = 0; j < NS; j++){ const a = i*(NS + 1) + j, b = a + 1, c = a + NS + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    cuffGeo = new THREE.BufferGeometry(); cuffGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); cuffGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); cuffGeo.setIndex(idx); smoothN(cuffGeo);
  }
  const furA = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); const rr = rnd(34);
    for (let i = 0; i < 1500; i++){ const px = rr()*w, py = rr()*h, s = 2.5 + rr()*5.5, v = 140 + rr()*115 | 0;
      for (const ox of [0, -w, w]) for (const oy of [0, -h, h]){ const gr = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, s); gr.addColorStop(0, `rgb(${v},${v},${v})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(px + ox - s, py + oy - s, 2*s, 2*s); } } }, [12, 3]);
  furA.colorSpace = THREE.NoColorSpace;
  const cuffBase = mesh(cuffGeo, new THREE.MeshStandardMaterial({color:'#f4eee6', roughness:1, emissive:'#f4eee6', emissiveIntensity:.22})); cuffBase.receiveShadow = false; body.add(cuffBase);
  const shells = [], NL = QL(18);
  for (let k = 1; k <= NL; k++){ const f = k/NL, sg = cuffGeo.clone(), p = sg.attributes.position, n = sg.attributes.normal;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i)*.09*f, p.getY(i) + n.getY(i)*.09*f - f*f*.015, p.getZ(i) + n.getZ(i)*.09*f);
    const fc = new THREE.Color('#f1ebe2').lerp(new THREE.Color('#ffffff'), f), m = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({color:fc, roughness:1, emissive:fc, emissiveIntensity:.24 + f*.14, alphaMap:furA, alphaTest:.06 + f*.86}));
    m.castShadow = false; body.add(m); shells.push(m); }
  const hole = mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshStandardMaterial({color:lit(RED, .3), roughness:1, side:THREE.DoubleSide}), 0, CY + .06, 0); hole.rotation.x = -Math.PI/2; hole.scale.set(.5, .12, 1); body.add(hole);
  const ropeTex = bump => { const t = canvasTex(512, 64, (x, w, h) => { const a = bump ? '#303030' : lit(RED, .7), b = bump ? '#eeeeee' : lit(RED, 1.1); x.fillStyle = bump ? '#303030' : lit(RED, .8); x.fillRect(0, 0, w, h);
    for (let k = -2; k < 34; k++){ const px = k*16, gr = x.createLinearGradient(px, 0, px + 12, 0); gr.addColorStop(0, a); gr.addColorStop(.5, b); gr.addColorStop(1, a);
      x.fillStyle = gr; x.beginPath(); x.moveTo(px, 0); x.lineTo(px + 12, 0); x.lineTo(px + 38, h); x.lineTo(px + 26, h); x.fill(); } }, [4, 1]); if (bump) t.colorSpace = THREE.NoColorSpace; return t; };
  const ropeCurve = new THREE.CatmullRomCurve3([[-.5, 2.85, 0], [-.5, 3.05, 0], [-.6, 3.4, 0], [-.48, 3.7, 0], [-.3, 3.68, 0], [-.24, 3.4, 0], [-.34, 3.1, 0], [-.36, 2.88, 0]].map(p => new THREE.Vector3(...p))); // 兩頭都往下多走一段，埋進襪口毛毛裡
  { const ropeM = new THREE.MeshPhysicalMaterial({map:ropeTex(false), bumpMap:ropeTex(true), bumpScale:2, roughness:.95, sheen:1, sheenRoughness:.55, sheenColor:sheenC}); body.add(mesh(new THREE.TubeGeometry(ropeCurve, 100, .075, 12), ropeM));
    for (const t of [0, 1]){ const e = ropeCurve.getPoint(t); body.add(mesh(new THREE.SphereGeometry(.075, 12, 8), ropeM, e.x, e.y, e.z)); } } // 繩頭封起來：從底下看不會是空心的管子
  g.userData.tick = (t, active) => { if (!active) return; const sw = Math.sin(t*1.6)*.02; body.rotation.z = sw; shells.forEach((s, i) => s.position.y = Math.sin(t*3.2)*.004*(i/NL)); };
  // 在盒子裡躺著；拿起來的時候站正（襪口在上、腳尖在下）
  const lie = [-Math.PI/2, 0, -Math.PI/2 + .2]; g.rotation.set(...lie); return {obj:g, h:3.7, back:'tag', lie};
};
