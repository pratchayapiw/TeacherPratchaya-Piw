/* หน้าปก: วาดลง canvas จากเลขสุ่ม (seed) ปีเดิม+seed เดิมได้ปกเดิมเสมอ */
(function (root) {
  const PALS = [
    { name: 'ครามทอง', bg: '#14285a', ink: '#ffffff', sub: '#c9d4f2', c: ['#1f3b82', '#2f58b5', '#e0a63a', '#f6d98a', '#f4efe2'] },
    { name: 'มรกต', bg: '#00463c', ink: '#ffffff', sub: '#cfe6dc', c: ['#006654', '#2c9a7f', '#e6f5c8', '#ff6f59', '#a6d8c3'] },
    { name: 'บานเย็น', bg: '#7a1244', ink: '#ffffff', sub: '#f6cfdf', c: ['#a51f60', '#d9447f', '#f7b7c9', '#ffd28a', '#fff1e6'] },
    { name: 'ฟ้าใส', bg: '#eaf5fb', ink: '#0d3350', sub: '#3c6580', c: ['#8fcbea', '#3a9bd1', '#0f5f94', '#f2b63d', '#ffffff'] },
    { name: 'ม่วงบัว', bg: '#37215f', ink: '#ffffff', sub: '#dccff2', c: ['#54348c', '#8559c4', '#c9a5ec', '#f5c2dc', '#ffe9b8'] },
    { name: 'ส้มแสด', bg: '#fff4e6', ink: '#5a2410', sub: '#8a5138', c: ['#f9c784', '#f28f3b', '#c8553d', '#2d7f86', '#fffaf2'] }
  ];
  const STYLES = ['กลีบบัว', 'ลายประจำยาม', 'คลื่นคะแนน', 'กระเบื้องสี'];
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // กลีบปลายแหลม โคนที่ (x,y) ยาว L กว้าง W เอียง a
  function petal(g, x, y, L, W, a, fill, line) {
    g.save(); g.translate(x, y); g.rotate(a);
    const p = new Path2D(); p.moveTo(0, 0);
    p.bezierCurveTo(-W * .95, -L * .22, -W * .8, -L * .7, 0, -L); p.bezierCurveTo(W * .8, -L * .7, W * .95, -L * .22, 0, 0);
    g.fillStyle = fill; g.fill(p);
    g.save(); g.clip(p); g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(0, -L, W, L); g.restore();
    if (line) { g.strokeStyle = line; g.lineWidth = L * .008; g.stroke(p); g.beginPath(); g.moveTo(0, -L * .1); g.lineTo(0, -L * .8); g.stroke(); }
    g.restore();
  }
  const ART = {
    // ดอกบัวบานจากขอบล่าง
    0(g, W, H, P, r) {
      const cx = W * (.5 + (r() - .5) * .12), y = H * 1.03, rings = 4 + (r() * 2 | 0), off = r() * 3 | 0;
      g.fillStyle = P.c[3]; g.globalAlpha = .16; for (let i = 3; i; i--) { g.beginPath(); g.arc(cx, y, W * (.45 + i * .17), 0, 7); g.fill(); } g.globalAlpha = 1;
      for (let k = rings; k > 0; k--) {
        const n = 5 + k * 2, L = H * (.17 + k * .078), spread = 1.05 + k * .13;
        const order = [...Array(n).keys()].sort((a, b) => Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2));
        for (const i of order) petal(g, cx, y, L * (1 - Math.abs(i - (n - 1) / 2) / n * .35), L * (.2 + r() * .012), (i - (n - 1) / 2) / ((n - 1) / 2) * spread, P.c[(k + off) % 4], P.c[4]);
      }
    },
    // ดอกประจำยามสี่กลีบเรียงตาราง
    1(g, W, H, P, r) {
      const n = 4 + (r() * 3 | 0), s = W / n, top = H * .46, pick = () => P.c[r() * 5 | 0];
      const A = pick(), rot = r() < .5 ? Math.PI / 4 : 0; let B = pick(); while (B === A) B = pick();
      for (let j = 0; top + j * s < H + s; j++) for (let i = 0; i < n; i++) {
        const x = i * s + s / 2, y = top + j * s + s / 2, alt = (i + j) % 2, f = Math.min(1, .55 + j * .2);
        g.fillStyle = P.c[0]; g.globalAlpha = alt ? .9 : .45; g.fillRect(i * s, top + j * s, s + 1, s + 1); g.globalAlpha = 1;
        for (let k = 0; k < 4; k++) petal(g, x, y, s * .5 * f + s * .02, s * .2 * f, k * Math.PI / 2 + (alt ? rot : 0) + Math.PI / 4 * (rot ? 1 : 0), alt ? A : B, null);
        for (let k = 0; k < 4; k++) petal(g, x, y, s * .27 * f, s * .1 * f, k * Math.PI / 2 + (alt ? rot : 0) + (rot ? 0 : Math.PI / 4), P.c[4], null);
        g.fillStyle = P.c[3]; g.beginPath(); g.arc(x, y, s * .075, 0, 7); g.fill();
      }
    },
    // ชั้นคลื่น ความสูงมาจากค่าเฉลี่ยของข้อมูลปีนั้น
    2(g, W, H, P, r, data) {
      const v = data?.length > 1 ? data : [3, 3.2, 2.9, 3.3, 3.1, 3.4], mn = Math.min(...v), mx = Math.max(...v), R = W * (.13 + r() * .07);
      g.fillStyle = P.c[3]; g.beginPath(); g.arc(W * (.2 + r() * .6), H * .53, R, 0, 7); g.fill();
      for (let k = 0; k < 6; k++) {
        const base = H * (.6 + k * .068), amp = H * (.085 - k * .007), sh = r() * v.length | 0, flip = r() < .4;
        const pts = v.map((_, i) => { const q = v[(i + sh) % v.length], z = (q - mn) / (mx - mn || 1); return [i / (v.length - 1) * W, base - (flip ? 1 - z : z) * amp]; });
        g.beginPath(); g.moveTo(0, H); g.lineTo(...pts[0]);
        for (let i = 1; i < pts.length; i++) { const m = (pts[i - 1][0] + pts[i][0]) / 2; g.bezierCurveTo(m, pts[i - 1][1], m, pts[i][1], ...pts[i]); }
        g.lineTo(W, H); g.closePath(); g.fillStyle = P.c[[0, 1, 4, 2, 1, 0][k]]; g.fill();
      }
    },
    // กระเบื้องเสี้ยววงกลม
    3(g, W, H, P, r) {
      const n = 5 + (r() * 2 | 0), s = W / n, rows = Math.floor(H * .54 / s), top = H - rows * s;
      for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) {
        const x = i * s, y = top + j * s; if (r() > .5 + j * .22) continue;
        let a = r() * 5 | 0, b = r() * 5 | 0; if (a === b) b = (b + 1) % 5;
        g.fillStyle = P.c[a]; g.fillRect(x, y, s + 1, s + 1); g.fillStyle = P.c[b];
        const q = r() * 4 | 0, X = x + (q % 2) * s, Y = y + (q >> 1) * s, k = r();
        g.save(); g.beginPath(); g.rect(x, y, s + 1, s + 1); g.clip(); g.beginPath();
        if (k < .55) { g.moveTo(X, Y); g.arc(X, Y, s, 0, 7); } else if (k < .8) g.arc(x + s / 2, y + s / 2, s * .34, 0, 7); else petal(g, x + s / 2, y + s, s, s * .42, 0, P.c[b], null);
        g.fill(); g.restore();
      }
    }
  };

  function fit(g, t, max, size, weight, font) { do { g.font = `${weight} ${size}px ${font}`; size -= 2; } while (g.measureText(t).width > max && size > 18); return size + 2; }

  async function draw(cv, o, w = 1240) {
    const W = cv.width = w, H = cv.height = Math.round(w * 297 / 210), g = cv.getContext('2d'), P = PALS[o.pal % PALS.length], u = W / 100;
    const font = "'IBM Plex Sans Thai','Sarabun',sans-serif";
    try { await Promise.all(['700', '600', '400'].map(x => document.fonts.load(`${x} 40px 'IBM Plex Sans Thai'`, 'รายงาน2567'))); } catch { }
    g.fillStyle = P.bg; g.fillRect(0, 0, W, H);
    ART[o.style % 4](g, W, H, P, rng((o.seed | 0) * 7919 + (o.year | 0)), o.data);
    const x = u * 9; let y = o.logo ? u * 7 : u * 9; g.textBaseline = 'top'; g.textAlign = 'left';
    let side = 0;                          // ความกว้างของตรา ชื่อโรงเรียนวางด้านขวาของตรา เพื่อไม่ดันข้อความลงไปทับลายปก
    if (o.logo) { const im = new Image(); await new Promise(k => { im.onload = im.onerror = k; im.src = o.logo; }); if (im.width) {
      // แผ่นขาวรองหลังตรา ให้เส้นดำและพื้นโปร่งของตราเห็นชัดทุกสีปก โดยไม่แก้ตัวตรา
      const h = u * 14.5, lw = Math.min(h * im.width / im.height, u * 26), lh = lw * im.height / im.width, m = u * 1.5;
      g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(x, y - m, lw + 2 * m, lh + 2 * m, u * 1.6); g.fill(); g.imageSmoothingQuality = 'high'; g.drawImage(im, x + m, y, lw, lh); side = lw + 2 * m + u * 3; o = { ...o, lh };
    } }
    g.fillStyle = P.sub; const ss = fit(g, o.school, W - 2 * x - side, u * 3.5, 600, font); g.fillText(o.school, x + side, side ? y + o.lh / 2 - ss * .7 : y); y += side ? o.lh + u * 4.2 : u * 7.6;
    g.fillStyle = P.ink;
    for (const t of [o.title, o.title2].filter(Boolean)) { const s = fit(g, t, W - 2 * x, u * 8, 700, font); g.fillText(t, x, y); y += s * 1.36; }
    y += side ? u * 4.6 : u * 6.4; g.fillStyle = P.sub; g.font = `600 ${u * 3.8}px ${font}`; g.fillText('ปีการศึกษา', x, y + u * 2.2);
    const lab = g.measureText('ปีการศึกษา').width; g.fillStyle = P.ink; g.font = `700 ${u * 13}px ${font}`; g.fillText(String(o.year), x + lab + u * 2.6, y - u * 5.4);
    y += side ? u * 8.6 : u * 11; if (o.scope) { g.fillStyle = P.sub; g.font = `400 ${u * 3}px ${font}`; g.fillText(o.scope, x, y); }
    if (o.dept) { g.font = `600 ${u * 2.5}px ${font}`; const tw = g.measureText(o.dept).width, bh = u * 6; g.fillStyle = P.bg; g.fillRect(0, H - u * 13, tw + x + u * 5, bh); g.fillStyle = P.ink; g.textBaseline = 'middle'; g.fillText(o.dept, x, H - u * 10); }
    return cv;
  }
  root.Cover = { PALS, STYLES, draw };
})(window);
