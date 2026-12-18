// ================= 空白的殼：拍立得、明信片 =================
// 不靠形狀，靠你們自己的照片和字。沒有照片就自己畫一張（畫圖工具、SVG，或 scripts 裡的 FILM_SCENES），引擎不附現成的圖。
// photo 可以是網址或 data:image/...；build.py 不會幫你下載，要內嵌請自己轉成 data:。

// 把照片（或小畫）鋪滿一個框，照片載入後會自己重畫
function paintPhoto(tex, draw, it, box, seed){
  const paint = (img) => { const g = tex.image.getContext('2d'), [x, y, w, h] = box; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    if (img){ const s = Math.max(w/img.width, h/img.height), iw = img.width*s, ih = img.height*s, fx = it.focus ? it.focus[0] : .5, fy = it.focus ? it.focus[1] : .5; g.drawImage(img, x + (w - iw)*fx, y + (h - ih)*fy, iw, ih); }
    else { g.translate(x, y); sceneOf(it.scene)(g, w, h, rnd(seed)); g.setTransform(1, 0, 0, 1, 0, 0); }
    draw(g); g.restore(); tex.needsUpdate = true; };
  paint(null); if (it.photo){ const im = new Image(); im.onload = () => paint(im); im.src = it.photo; } }

// 拍立得：白色厚卡紙框，上面一格方方的相片（亮一點、有一點點褪色和暗角），底下寬寬的白邊用麥克筆寫一行
THINGS.polaroid = (it) => {
  const PW = 3.3, PH = 4.0, CW = 1100, CH = Math.round(CW*PH/PW), m = CW*.065, sq = CW - 2*m, frame = it.color || '#f6f3ec';
  const front = canvasTex(CW, CH, g => { paperFill(g, CW, CH, frame, 31); });
  paintPhoto(front, g => {
    const [x, y] = [m, m];
    // 相片的色調：一點點暖、黑不死黑、四角暗一點
    g.fillStyle = 'rgba(255,214,170,.08)'; g.fillRect(x, y, sq, sq); g.fillStyle = 'rgba(40,30,60,.06)'; g.globalCompositeOperation = 'lighten'; g.fillRect(x, y, sq, sq); g.globalCompositeOperation = 'source-over';
    const vg = g.createRadialGradient(x + sq/2, y + sq/2, sq*.35, x + sq/2, y + sq/2, sq*.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(20,10,0,.28)'); g.fillStyle = vg; g.fillRect(x, y, sq, sq);
    const r = rnd(33); for (let i = 0; i < 4000; i++){ g.fillStyle = `rgba(255,255,255,${r()*.05})`; g.fillRect(x + r()*sq, y + r()*sq, 1.5, 1.5); }
  }, it, [m, m, sq, sq], 40);
  // 底下的字：麥克筆，有點歪
  { const g = front.image.getContext('2d'), cap = it.caption ?? it.title ?? '', r = rnd(35); g.fillStyle = it.ink || '#2f2a3a'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let fs = 86; g.font = `${fs}px ${FONT_HAND}`; while (g.measureText(cap).width > sq*.92 && fs > 36){ fs -= 4; g.font = `${fs}px ${FONT_HAND}`; }
    g.save(); g.translate(CW/2 + (r() - .5)*20, m + sq + (CH - m - sq)*.48); g.rotate((r() - .5)*.05); g.fillText(cap, 0, 0); g.restore();
    if (it.date){ g.font = `40px ${FONT_LAT}`; g.globalAlpha = .7; g.textAlign = 'right'; g.fillText(it.date, CW - m*1.2, CH - m*.9); g.globalAlpha = 1; } }
  // 相片那一格亮亮的，框是霧面的紙
  const rough = canvasTex(256, Math.round(256*PH/PW), (g, w, h) => { g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a3a3a'; g.fillRect(m/CW*w, m/CH*h, sq/CW*w, sq/CH*h); }); rough.colorSpace = THREE.NoColorSpace;
  const back = noteTex(it.note, {w:CW, h:CH, size:60, seed:36, paper:it.back || '#e8e4dc', box:[.12, .12, .88, .86]});
  const p = paperPiece(rectShape(PW, PH, .06), PW, PH, front, back, {thick:.045, bend:.05, wave:.015, edge:'#efeae0', roughnessMap:rough, bumpScale:.2});
  const g = new THREE.Group(); p.rotation.x = -Math.PI/2; p.position.y = .25; g.add(p);
  return {obj:g, h:.6, back:'self', flat:true};
};

// 明信片：正面整張照片（border 給白邊），背面是明信片的版面：左邊手寫、中間一條分隔線、右邊郵票、郵戳和「給 誰」
THINGS.postcard = (it) => {
  const PW = 4.4, PH = 2.9, CW = 1500, CH = Math.round(CW*PH/PW), bd = it.border ? CW*.035 : 0;
  const front = canvasTex(CW, CH, g => { paperFill(g, CW, CH, '#f7f3ea', 51); });
  paintPhoto(front, g => { const vg = g.createRadialGradient(CW/2, CH/2, CH*.4, CW/2, CH/2, CW*.62); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(30,15,0,.18)'); g.fillStyle = vg; g.fillRect(0, 0, CW, CH);
    if (it.caption){ g.font = `64px ${FONT_LAT}`; g.fillStyle = 'rgba(255,252,245,.92)'; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 8; g.textAlign = 'left'; g.fillText(it.caption, bd + 60, CH - bd - 60); g.shadowBlur = 0; } },
    it, [bd, bd, CW - 2*bd, CH - 2*bd], 52);
  const paper = it.color || '#f4eee2', ink = it.ink || '#3d3350';
  const back = canvasTex(CW, CH, g => { paperFill(g, CW, CH, paper, 53); const r = rnd(54);
    // 分隔線、地址線
    g.strokeStyle = 'rgba(90,80,70,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(CW*.56, CH*.12); g.lineTo(CW*.56, CH*.88); g.stroke();
    g.lineWidth = 1.6; [.5, .62, .74].forEach(y => { g.beginPath(); g.moveTo(CW*.61, CH*y); g.lineTo(CW*.92, CH*y); g.stroke(); });
    g.font = `26px ${FONT_LAT}`; g.fillStyle = 'rgba(90,80,70,.55)'; g.textAlign = 'left'; g.fillText('POST CARD', CW*.06, CH*.1);
    // 郵票：齒孔邊，裡面一個小圖（stamp: 字、或 snow/lake/stars）
    const sx = CW*.77, sy = CH*.09, sw = CW*.15, sh = CH*.27;
    g.fillStyle = '#fbf8f1'; g.beginPath(); g.rect(sx, sy, sw, sh); g.fill(); g.fillStyle = paper; for (let x = sx; x <= sx + sw; x += 14){ g.beginPath(); g.arc(x, sy, 5, 0, 7); g.arc(x, sy + sh, 5, 0, 7); g.fill(); } for (let y = sy; y <= sy + sh; y += 14){ g.beginPath(); g.arc(sx, y, 5, 0, 7); g.arc(sx + sw, y, 5, 0, 7); g.fill(); }
    const st = it.stamp ?? String(R.from || '♡').slice(0, 1); g.save(); g.beginPath(); g.rect(sx + 14, sy + 14, sw - 28, sh - 28); g.clip(); g.translate(sx + 14, sy + 14);
    if (FILM_SCENES[st]) FILM_SCENES[st](g, sw - 28, sh - 28, rnd(55)); else { g.fillStyle = it.stampColor || '#b9505a'; g.fillRect(0, 0, sw - 28, sh - 28); g.fillStyle = '#fbf3e6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${(sh - 28)*.5}px ${FONT_HAND}`; g.fillText(String(st).slice(0, 2), (sw - 28)/2, (sh - 28)/2); }
    g.restore();
    // 郵戳：蓋歪的圓圈 + 波浪線，印泥不勻
    g.save(); g.translate(sx - CW*.02, sy + sh*.75); g.rotate(-.25); g.strokeStyle = 'rgba(60,55,90,.55)'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, CH*.1, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, CH*.075, 0, 7); g.stroke();
    g.fillStyle = 'rgba(60,55,90,.6)'; g.font = `30px ${FONT_LAT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(it.date || '12 · 25', 0, 0);
    for (let k = 0; k < 4; k++){ g.lineWidth = 3; g.beginPath(); for (let x = CH*.12; x < CH*.45; x += 4) g.lineTo(x, -CH*.06 + k*CH*.04 + Math.sin(x*.08)*5); g.stroke(); }
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 500; i++){ g.fillStyle = `rgba(0,0,0,${r()*.5})`; g.fillRect((r() - .3)*CH*.6, (r() - .5)*CH*.25, 2 + r()*4, 2 + r()*4); } g.restore();
    // 給 誰
    g.fillStyle = ink; g.font = `58px ${FONT_HAND}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText(it.to ?? (R.to ? '給 ' + R.to : ''), CW*.62, CH*.6);
    // 左邊手寫：自己斷行，字一個一個有點歪
    const box = [CW*.06, CH*.16, CW*.5, CH*.86]; let fs = 54; const lines = () => { g.font = `${fs}px ${FONT_HAND}`; return wrapLines(g, it.note || '', box[2] - box[0]); }; let L = lines(); while (L.length*fs*1.55 > box[3] - box[1] && fs > 26){ fs -= 3; L = lines(); }
    g.textBaseline = 'middle'; L.forEach((ln, i) => { let x = box[0]; for (const ch of ln){ g.save(); g.translate(x, box[1] + fs*.8 + i*fs*1.55 + (r() - .5)*3); g.rotate((r() - .5)*.06); g.globalAlpha = .82 + r()*.18; g.fillText(ch, 0, 0); g.restore(); x += g.measureText(ch).width; } });
    if (it.sign ?? R.from){ g.textAlign = 'right'; g.font = `${fs*.95}px ${FONT_HAND}`; g.fillStyle = PAL.accent; g.fillText('— ' + (it.sign ?? R.from), box[2], Math.min(box[3], box[1] + fs*.8 + L.length*fs*1.55 + fs*.4)); }
  });
  const p = paperPiece(rectShape(PW, PH, .05), PW, PH, front, back, {thick:.035, bend:.12, wave:.03, edge:'#f1ebdf', bumpScale:.35});
  const g = new THREE.Group(); p.rotation.x = -Math.PI/2; p.position.y = .25; g.add(p);
  return {obj:g, h:.6, back:'self', flat:true};
};
