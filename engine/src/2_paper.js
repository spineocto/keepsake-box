// ================= 紙：有厚度、會捲、正反兩面 =================
// shape 用 THREE.Shape（單位跟世界一樣），front/back 是貼圖
function paperPiece(shape, w, h, front, back, o = {}){
  const t = o.thick || .03, bend = o.bend == null ? .12 : o.bend, edgeCol = o.edge || '#e8dcc4';
  const zf = (x, y) => bend*(x/(w/2))**2 + (o.wave || .03)*Math.sin(y*1.4 + x*.5);
  const alpha = canvasTex(512, Math.round(512*h/w), (g, cw, ch) => { g.fillStyle = '#000'; g.fillRect(0, 0, cw, ch); g.fillStyle = '#fff'; g.beginPath();
    shape.getPoints(64).forEach((p, i) => { const X = (p.x/w + .5)*cw, Y = (.5 - p.y/h)*ch; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.fill();
    g.fillStyle = '#000'; (shape.holes || []).forEach(hp => { g.beginPath(); hp.getPoints(48).forEach((p, i) => { const X = (p.x/w + .5)*cw, Y = (.5 - p.y/h)*ch; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); g.fill(); }); }, null, true);
  const pf = (x, y) => o.puff ? o.puff*Math.max(0, 1 - (2*x/w)**2)**.7*Math.max(0, 1 - (2*y/h)**2)**.7 : 0;
  function face(dz, puffed){ const g = new THREE.PlaneGeometry(w, h, 64, Math.max(8, Math.round(64*h/w))), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, zf(p.getX(i), p.getY(i)) + dz + (puffed ? pf(p.getX(i), p.getY(i)) : 0)); g.computeVertexNormals(); return g; }
  const grp = new THREE.Group();
  const fm = new THREE.MeshStandardMaterial({map:front, alphaMap:alpha, alphaTest:.5, roughness:o.roughnessMap ? 1 : .95, roughnessMap:o.roughnessMap || null, bumpMap:o.bumpMap || clayBump, bumpScale:o.bumpScale ?? .5});
  const bm = new THREE.MeshStandardMaterial({map:back || front, alphaMap:alpha, alphaTest:.5, roughness:.95, bumpMap:clayBump, bumpScale:.5, side:THREE.BackSide});
  if (back){ back.wrapS = THREE.RepeatWrapping; back.repeat.x = -1; back.offset.x = 1; }
  const dm = new THREE.MeshDepthMaterial({alphaMap:alpha, alphaTest:.5, depthPacking:THREE.RGBADepthPacking, side:THREE.DoubleSide});
  const f = mesh(face(0, true), fm); f.customDepthMaterial = dm; grp.add(f);
  const b = mesh(face(-t), bm); b.castShadow = false; grp.add(b);
  // 紙邊
  const pts = shape.getSpacedPoints(360), pos = [], idx = [];
  pts.forEach(p => { const z = zf(p.x, p.y); pos.push(p.x, p.y, z, p.x, p.y, z - t); });
  for (let i = 0; i < pts.length - 1; i++){ const a = i*2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  (shape.holes || []).forEach(hp => { const hpts = hp.getSpacedPoints(120), o0 = pos.length/3; hpts.forEach(p => { const z = zf(p.x, p.y); pos.push(p.x, p.y, z, p.x, p.y, z - t); }); for (let i = 0; i < hpts.length - 1; i++){ const a = o0 + i*2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
  const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); eg.setIndex(idx); eg.computeVertexNormals();
  const e = mesh(eg, new THREE.MeshStandardMaterial({color:edgeCol, roughness:1, side:THREE.DoubleSide})); e.castShadow = false; grp.add(e);
  grp.userData.zf = zf; grp.userData.thick = t; return grp;
}
function rectShape(w, h, r = .04){ const s = new THREE.Shape(), x = -w/2, y = -h/2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
function ticketShape(w, h, r){ const s = new THREE.Shape(), x = w/2, y = h/2; s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, -r); s.absarc(x, 0, r, -Math.PI/2, Math.PI/2, true); s.lineTo(x, y); s.lineTo(-x, y); s.lineTo(-x, r); s.absarc(-x, 0, r, Math.PI/2, -Math.PI/2, true); s.lineTo(-x, -y); return s; }
function tagShape(w, h){ const s = new THREE.Shape(), x = w/2, y = h/2, c = h*.32; s.moveTo(-x + c, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x + c, y); s.lineTo(-x, y - c); s.lineTo(-x, -y + c); s.lineTo(-x + c, -y);
  const hole = new THREE.Path(); hole.absarc(-x + c*.75, 0, h*.08, 0, Math.PI*2, true); s.holes.push(hole); return s; }
// 吊牌：正面標題，背面悄悄話
function hangTag(title, note, seed){
  const w = 1.5, h = .62, cw = 1024, ch = Math.round(cw*h/w);
  const front = canvasTex(cw, ch, g => { paperFill(g, cw, ch, '#f7efdf', seed); g.fillStyle = PAL.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = 110; g.font = `${fs}px ${FONT_HAND}`; while (g.measureText(title).width > cw*.7 && fs > 40){ fs -= 6; g.font = `${fs}px ${FONT_HAND}`; } g.fillText(title || '', cw*.56, ch/2);
    g.strokeStyle = PAL.ink; g.globalAlpha = .5; g.lineWidth = 4; g.beginPath(); g.arc(cw*.12, ch/2, ch*.1, 0, 7); g.stroke(); });
  const back = noteTex(note, {w:cw, h:ch, size:72, seed:seed + 1, paper:'#f7efdf'});
  return paperPiece(tagShape(w, h), w, h, front, back, {thick:.02, bend:.04, wave:.02});
}
