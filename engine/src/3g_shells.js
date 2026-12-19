// ── 殼：有自己機關的成品，裡面放你們自己的東西 ──────────────────────
// 八音盒、雪花球、毛線聖誕襪、緞面繡書籤。殼負責「機關和做工」，放進去的東西由你拼（跟 built 一樣寫 material / color / parts）。
(() => {
  // 拼一樣小東西，縮到指定高度，底貼在 y = 0
  const piece = (spec, H, seed) => { if (!spec || !spec.parts) return null; const r = buildParts(spec.parts, {material:spec.material, color:spec.color, seed:spec.seed ?? seed, gloss:spec.gloss, glow:spec.glow, fuzz:spec.fuzz, fuse:spec.fuse, rotate:spec.rotate});
    const s = H/Math.max(.01, r.h); r.obj.scale.setScalar(s); return r.obj; };
  const plateTex = (txt, metal) => canvasTex(512, 160, (g, w, h) => { g.fillStyle = metal || '#d8b56c'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(70,45,15,.55)'; g.lineWidth = 7; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#4a3218'; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = 96; g.font = `${fs}px ${FONT_HAND}`; while (g.measureText(txt).width > w - 60 && fs > 28){ fs -= 4; g.font = `${fs}px ${FONT_HAND}`; } g.fillText(txt, w/2, h/2 + 4); });
  const underside = (txt, col) => canvasTex(1024, 1024, g => { g.fillStyle = col; g.fillRect(0, 0, 1024, 1024); g.fillStyle = 'rgba(40,20,8,.75)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `70px ${FONT_HAND}`;
    const ls = wrapLines(g, txt, 820); ls.forEach((l, i) => g.fillText(l, 512, 512 + (i - (ls.length - 1)/2)*110)); });

  // ---- 八音盒（設計：octo）：木頭底座、轉盤、可有可無的條紋頂棚；放上去的東西繞著轉、一上一下，柄會轉 ----
  // riders：幾樣繞圈的東西（每樣都是 {material, color, parts}，最多 6 樣，各插一根黃銅桿）；center：轉盤正中間一樣不動的東西
  // canopy：true / false，color：頂棚和小球的顏色，plate：正面名牌上的字，engrave：底座下面刻的字
  THINGS.musicbox = (it) => {
    const box = new THREE.Group(), C = it.color || '#c9566c', riders = (it.riders || []).slice(0, 6), canopy = it.canopy !== false && riders.length > 0;
    box.add(mesh(roundBox(3.2, 1.05, 3.2, .22), woodM)); box.add(mesh(roundBox(3.35, .16, 3.35, .26), woodM, 0, 1.05, 0));
    if (it.plate){ const pl = mesh(new THREE.PlaneGeometry(1.1, .34), new THREE.MeshStandardMaterial({map:plateTex(String(it.plate)), roughness:.45, metalness:.55})); pl.position.set(0, .55, 1.672); box.add(pl); }
    const crank = new THREE.Group(); crank.position.set(1.62, .55, 0); box.add(crank);
    const ax = mesh(new THREE.CylinderGeometry(.06, .06, .34, 16), brass); ax.rotation.z = Math.PI/2; ax.position.x = .17; crank.add(ax);
    [.14, -.14].forEach(y => { const wg = mesh(new THREE.TorusGeometry(.16, .05, 12, 24), brass); wg.rotation.y = Math.PI/2; wg.position.set(.36, y, 0); crank.add(wg); });
    if (it.engrave){ const bp = mesh(new THREE.PlaneGeometry(2.8, 2.8), new THREE.MeshStandardMaterial({map:underside(it.engrave, '#7a4c30'), roughness:.9})); bp.rotation.x = Math.PI/2; bp.position.y = -.005; box.add(bp); }
    const spin = new THREE.Group(); spin.position.y = 1.21; box.add(spin);
    spin.add(mesh(new THREE.CylinderGeometry(1.35, 1.4, .14, 48), clay(it.deck || '#efe3cf')));
    spin.add(mesh(new THREE.TorusGeometry(1.37, .05, 10, 64).rotateX(Math.PI/2).translate(0, .07, 0), brass));
    if (canopy){ spin.add(mesh(new THREE.CylinderGeometry(.07, .07, 2.4, 16), brass, 0, 1.2, 0));
      const stripes = canvasTex(512, 64, (g, w, h) => { for (let i = 0; i < 12; i++){ g.fillStyle = i % 2 ? '#f3ebe0' : C; g.fillRect(i*w/12, 0, w/12 + 1, h); } });
      spin.add(mesh(lumpy(new THREE.ConeGeometry(1.55, .9, 12, 4, true), .018, 2), new THREE.MeshStandardMaterial({map:stripes, roughness:.9, bumpMap:clayBump, bumpScale:1.2, side:THREE.DoubleSide}), 0, 2.85, 0));
      for (let i = 0; i < 24; i++){ const a = (i + .5)/24*Math.PI*2, sc = mesh(lumpy(new THREE.SphereGeometry(.16, 14, 10), .05, i), clay(i % 4 < 2 ? C : '#f3ebe0')); sc.scale.set(1, .55, 1); sc.position.set(Math.cos(a)*1.52, 2.4, Math.sin(a)*1.52); spin.add(sc); }
      spin.add(mesh(new THREE.SphereGeometry(.13, 20, 14), brass, 0, 3.36, 0)); }
    const bob = [];
    riders.forEach((sp, i) => { const holder = new THREE.Group(); holder.rotation.y = -i/riders.length*Math.PI*2; spin.add(holder); const o = piece(sp, .85, 11 + i); if (!o) return;
      const w = new THREE.Group(); w.position.set(.95, .75, 0); w.rotation.y = sp.face === 'out' ? 0 : -Math.PI/2; w.add(o); holder.add(w); bob.push(w);
      if (canopy) holder.add(mesh(new THREE.CylinderGeometry(.03, .03, 2.3, 10), brass, .95, 1.2, 0)); });
    if (it.center){ const o = piece(it.center, riders.length ? .9 : 1.1, 5); if (o){ o.position.y = .07; spin.add(o); } }
    box.userData.tick = (t, active) => { if (!active) return; spin.rotation.y = -t*.5; bob.forEach((h, i) => h.position.y = .75 + Math.sin(t*2 + i*2.1)*.12); crank.rotation.x = t*.8; };
    return {obj:box, h:canopy ? 3.5 : 2.8, back:it.engrave ? 'under' : 'tag'};
  };

  // ---- 雪花球（設計：octo）：木頭底座、黃銅圈、雪堆、透明玻璃，裡面放你拼的東西，雪會慢慢飄 ----
  // inside：放在裡面的一樣東西（{material, color, parts}），或幾樣的陣列（自己寫 at 擺位置）；base：底座顏色（不寫就是木頭）；snow：雪花片數（預設 60，0 不下雪）
  THINGS.snowglobe = (it) => {
    const g = new THREE.Group();
    g.add(mesh(new THREE.CylinderGeometry(1.15, 1.35, .6, 48), it.base ? clay(it.base, .7) : woodM, 0, .3, 0));
    g.add(mesh(new THREE.TorusGeometry(1.12, .05, 8, 48).rotateX(Math.PI/2), brass, 0, .62, 0));
    const snowM = clay('#fbfbff', .95), mound = lumpy(new THREE.SphereGeometry(1.02, 40, 20, 0, Math.PI*2, 0, Math.PI/2), .03, 6); mound.scale(1, .3, 1); g.add(mesh(mound, snowM, 0, .62, 0));
    const list = Array.isArray(it.inside) ? it.inside : (it.inside ? [it.inside] : []);
    list.forEach((sp, i) => { const o = piece(sp, sp.height || (list.length > 1 ? .7 : 1.05), 21 + i); if (!o) return; const at = sp.at || [0, 0, 0]; o.position.set(at[0], .78 + (at[1] || 0), at[2]); if (sp.turn) o.rotation.y = sp.turn*Math.PI/180; g.add(o); });
    const glass = mesh(new THREE.SphereGeometry(1.26, 56, 36), new THREE.MeshPhysicalMaterial({color:'#ffffff', roughness:.03, metalness:0, transparent:true, opacity:.12, depthWrite:false, clearcoat:1, clearcoatRoughness:.02, specularIntensity:1.4}), 0, 1.3, 0); glass.castShadow = false; g.add(glass);
    const n = it.snow ?? 60;
    if (n > 0){ const r = rnd(21), FL = Array.from({length:n}, () => ({a:r()*7, r:r()*.85, y:r()}));
      const flakes = new THREE.InstancedMesh(new THREE.SphereGeometry(.025, 6, 4), new THREE.MeshStandardMaterial({color:'#fff'}), FL.length); flakes.receiveShadow = true; flakes.frustumCulled = false; g.add(flakes); const fm = new THREE.Matrix4();
      g.userData.tick = (t) => { FL.forEach((u, i) => { const y = ((u.y - t*.05) % 1 + 1) % 1, Y = .75 + y*1.7, lim = Math.sqrt(Math.max(0, 1.18*1.18 - (Y - 1.3)**2)); flakes.setMatrixAt(i, fm.makeTranslation(Math.cos(u.a + t*.2)*u.r*lim, Y, Math.sin(u.a + t*.2)*u.r*lim*.95)); }); flakes.instanceMatrix.needsUpdate = true; };
      g.userData.tick(0); }
    return {obj:g, h:2.6, back:'tag'};
  };

  // ---- 毛線聖誕襪（設計：octo）：一針一針織的襪子、蓬蓬的毛邊、掛繩；在盒子裡躺著，拿起來站正 ----
  // color：襪子的顏色，yarn：花樣針的顏色，cuff：襪口毛邊的顏色，pattern：{chart: ["..#..", …]} 或 {svg, count, at, size}；不寫就是素的
  THINGS.stocking = (it) => {
    const g = new THREE.Group(), body = new THREE.Group(); body.position.x = -.45; g.add(body);
    const RED = C3(it.color || '#cc2c30'), YARN = C3(it.yarn || '#f6efe2'), YS = YARN.getRGB({}, THREE.SRGBColorSpace), ylit = l => `rgb(${Math.min(255, YS.r*255*l)|0},${Math.min(255, YS.g*255*l)|0},${Math.min(255, YS.b*255*l)|0})`, RS = RED.getRGB({}, THREE.SRGBColorSpace), lit = (c, l) => `rgb(${Math.min(255, RS.r*255*l)|0},${Math.min(255, RS.g*255*l)|0},${Math.min(255, RS.b*255*l)|0})`;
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
    // 花樣：pattern.chart 是一行一行的針織圖（"#" 是花色針），或 pattern.svg 自己畫一個圖，會照針目排成一格一格；count 是一圈排幾個（預設 2），at 是離襪口多遠（0 襪口～1 腳尖，預設 .38），size 是圖多大（預設 1）
    const P0 = it.pattern || null;
    if (P0){ const cnt = Math.max(1, P0.count || 2), rc = Math.round((P0.at ?? .38)*ROWS);
      if (P0.chart){ const rows = P0.chart, h = rows.length, w = Math.max(...rows.map(l => l.length)); for (let k = 0; k < cnt; k++){ const c0 = Math.round(COLS/cnt*(k + .5) - w/2); rows.forEach((line, y) => [...line].forEach((ch, x) => ch === '#' && pg.fillRect(((c0 + x) % COLS + COLS) % COLS, rc - Math.floor(h/2) + y, 1, 1))); } }
      else if (P0.svg){ const s = Math.min(COLS/cnt*.42, ROWS*.16)*(P0.size || 1); for (let k = 0; k < cnt; k++){ pg.save(); pg.translate(COLS/cnt*(k + .5), rc); drawStamp(pg, {svg:P0.svg}, s); pg.restore(); } } }
    const pd = pg.getImageData(0, 0, COLS, ROWS).data, isWhite = (c, r) => pd[(r*COLS + c)*4 + 3] > 115, CW = 24, CHh = 20;
    const knitCanvas = bump => { const c = document.createElement('canvas'); c.width = COLS*CW; c.height = ROWS*CHh; const x = c.getContext('2d'), r = rnd(bump ? 77 : 78);
      x.fillStyle = bump ? '#262626' : lit(RED, .6); x.fillRect(0, 0, c.width, c.height);
      for (let row = -1; row <= ROWS; row++){ const rr = Math.max(0, Math.min(ROWS - 1, row)), nc = Math.max(5, Math.min(COLS, Math.round(COLS*rad((rr + .5)*SH)/.66))), cwr = c.width/nc;
        for (let col = 0; col < nc; col++){ const x0 = col*cwr, y0 = row*CHh, w = isWhite(Math.floor((col + .5)*COLS/nc), rr), l = 1 + (r() - .5)*.08;
          for (const sd of [-1, 1]){ const cx = x0 + cwr*(.5 + sd*.21), cy = y0 + CHh*.5, gr = x.createRadialGradient(cx - sd*1.5, cy - 3, 1, cx, cy, CHh*.7);
            if (bump){ gr.addColorStop(0, '#f0f0f0'); gr.addColorStop(.7, '#8a8a8a'); gr.addColorStop(1, '#4a4a4a'); }
            else if (w){ gr.addColorStop(0, ylit(1.12)); gr.addColorStop(.65, ylit(1)); gr.addColorStop(1, ylit(.8)); }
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
    const cuffBase = mesh(cuffGeo, new THREE.MeshStandardMaterial({color:(it.cuff || '#f4eee6'), roughness:1, emissive:(it.cuff || '#f4eee6'), emissiveIntensity:.22})); cuffBase.receiveShadow = false; body.add(cuffBase);
    const shells = [], NL = QL(18);
    for (let k = 1; k <= NL; k++){ const f = k/NL, sg = cuffGeo.clone(), p = sg.attributes.position, n = sg.attributes.normal;
      for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i)*.09*f, p.getY(i) + n.getY(i)*.09*f - f*f*.015, p.getZ(i) + n.getZ(i)*.09*f);
      const fc = new THREE.Color(it.cuff || '#f1ebe2').lerp(new THREE.Color(it.cuff || '#ffffff').lerp(new THREE.Color('#ffffff'), .35), f), m = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({color:fc, roughness:1, emissive:fc, emissiveIntensity:.24 + f*.14, alphaMap:furA, alphaTest:.06 + f*.86}));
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
  // ---- 緞面繡書籤（設計：octo）：一片亞麻布，上面用絲線緞面繡你畫的圖，頂上一個小孔穿一條麂皮帶 ----
  // svg：繡上去的圖（照 SVG 裡的顏色繡），cloth：布的顏色，lace：麂皮帶的顏色（false 不要帶子），size：書籤寬高（預設 [1.3, 4.2]），picture：{at, size} 圖放在哪、多大
  const flatLace = (curve, W, T, N) => { const pos = [], uv = [], idx = [], M = 16, Z = new THREE.Vector3(0, 0, 1), t = new THREE.Vector3(), d = new THREE.Vector3(), w = new THREE.Vector3(1, 0, 0), nrm = new THREE.Vector3(), p = new THREE.Vector3();
    const sec = []; for (let j = 0; j < M; j++){ const a = j/M*Math.PI*2, c = Math.cos(a), s = Math.sin(a); sec.push([Math.sign(c)*Math.pow(Math.abs(c), .45)*W/2, Math.sign(s)*Math.pow(Math.abs(s), .75)*T/2]); }
    const len = curve.getLength(), F = [];
    for (let i = 0; i <= N; i++){ const u = i/N; curve.getTangentAt(u % 1, t); d.crossVectors(t, Z); const dl = d.length(); if (d.dot(w) < 0) d.negate();
      w.addScaledVector(t, -w.dot(t)).normalize(); if (dl > .05){ d.normalize(); w.lerp(d, .35*Math.min(1, dl)).addScaledVector(t, -w.dot(t)).normalize(); } F.push(w.clone()); }
    // 頭尾的轉向差一點點，平均分到整圈，接口才合得起來
    { curve.getTangentAt(0, t); const ang = Math.atan2(new THREE.Vector3().crossVectors(F[N], F[0]).dot(t), F[N].dot(F[0])), q = new THREE.Quaternion(); for (let i = 1; i <= N; i++){ curve.getTangentAt(Math.min(i/N, 1) % 1, t); F[i].applyQuaternion(q.setFromAxisAngle(t, ang*i/N)); } }
    for (let i = 0; i <= N; i++){ const u = i/N; curve.getPointAt(u % 1, p); curve.getTangentAt(u % 1, t); const ww = F[i]; nrm.crossVectors(t, ww).normalize();
      for (let j = 0; j < M; j++){ const [sx, sy] = sec[j]; pos.push(p.x + ww.x*sx + nrm.x*sy, p.y + ww.y*sx + nrm.y*sy, p.z + ww.z*sx + nrm.z*sy); uv.push(u*len/.7, j/M); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++){ const a = i*M + j, b = i*M + (j + 1)%M, c = (i + 1)*M + j, e = (i + 1)*M + (j + 1)%M; idx.push(a, c, e, a, e, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  THINGS.bookmark = (it) => {
    const [BW, BH] = it.size || [1.3, 4.2], cr = .07, x = BW/2, y = BH/2, HY = y - .3, BD = .03;
    const outline = [[-x + cr, -y], [x - cr, -y], [x, -y + cr], [x, y - cr], [x - cr, y], [-x + cr, y], [-x, y - cr], [-x, -y + cr]];
    const part = {shape:'extrude', outline, holes:[[0, HY, .068]], depth:BD};
    if (it.svg) part.pattern = Object.assign({svg:it.svg}, it.picture || {at:[0, -.25], size:[BW*.8, BH*.72]});
    const r = buildParts([part], {material:'satin', color:it.cloth || '#222d45', seed:it.seed || 7}), g = new THREE.Group(), inner = r.obj; g.add(inner);
    if (it.lace !== false){ const z = BD/2, pts = [[0, HY, z + .06], [.08, HY + .22, .085], [.13, HY + .55, .035], [0, HY + .74, 0], [-.13, HY + .55, -.025], [-.08, HY + .22, -.065], [0, HY, -.05], [0, HY - .03, 0]].map(q => new THREE.Vector3(...q));
      const curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', .5), W = wear('suede', it.lace || '#9a6a45', 3), lace = mesh(flatLace(curve, .1, .034, 260), W.mat);
      lace.position.copy(inner.children[0].position); inner.add(lace); }
    const lie = [-Math.PI/2, 0, 0]; g.rotation.set(...lie); return {obj:g, h:BH + .8, back:'tag', lie};
  };
})();
