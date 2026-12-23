/* อ่านไฟล์ทุกชนิดให้เป็นแถวตารางแบบเดียวกัน ดูชนิดจากเนื้อไฟล์ ไม่ใช่จากนามสกุล
   read(name, bytes, need) คืน { sheets: [{name, rows}], scans: [{label, blob(), nums}], notes: [], backup }
   scans คือหน้าหรือภาพที่ไม่มีตัวอักษรให้อ่าน ต้องให้ Claude อ่านภาพ ไม่เดาตัวเลขเอง */
(function (root) {
  const THAI = /[ก-ฮ]/g, thai = s => (s.match(THAI) || []).length;
  const fail = m => { throw new Error(m); };
  const decode = u => { if (u[0] === 0xff && u[1] === 0xfe) return new TextDecoder('utf-16le').decode(u); if (u[0] === 0xfe && u[1] === 0xff) return new TextDecoder('utf-16be').decode(u); try { return new TextDecoder('utf-8', { fatal: true }).decode(u); } catch { return new TextDecoder('windows-874').decode(u); } };
  const xmlOf = u => new DOMParser().parseFromString(new TextDecoder().decode(u), 'application/xml');
  const all = (n, t) => [...n.getElementsByTagNameNS('*', t)], kids = (n, t) => [...n.childNodes].filter(x => x.localName === t);
  const at = (u, s, i = 0) => [...s].every((c, k) => u[i + k] === c.charCodeAt(0));

  /* ---------- ไฟล์ตาราง ---------- */
  function book(wb) {
    return wb.SheetNames.filter(n => wb.Sheets[n]?.['!ref']).map(n => { const s = wb.Sheets[n], o = XLSX.utils.decode_range(s['!ref']).s; return { name: n, rows: [...Array(o.r).fill([]), ...XLSX.utils.sheet_to_json(s, { header: 1, raw: true, defval: null, blankrows: true }).map(r => o.c ? [...Array(o.c).fill(null), ...r] : r)] }; });
  }
  function plain(t) {
    const L = t.split(/\r?\n/), full = L.filter(x => x.trim()), most = re => full.filter(x => re.test(x)).length > full.length * .4;
    if (/^\s*\|.*\|\s*$/m.test(t)) return [{ name: 'ข้อความ', rows: L.filter(x => !/^\s*\|?[\s:|-]+\|?\s*$/.test(x) || !x.trim()).map(x => /^\s*\|/.test(x) ? x.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim()) : [x.trim()]) }];
    if (!most(/[\t,;]/) && L.some(x => /\S {2,}\S/.test(x))) return [{ name: 'ข้อความ', rows: L.map(x => x.trim().split(/ {2,}|\t/)) }];
    return book(XLSX.read(t, { type: 'string' }));
  }
  // หน้าเว็บ: ข้อความรอบตาราง (ชั้น ภาคเรียน ปี) ต้องอ่านด้วย และกางช่องที่ผสานให้ตรงคอลัมน์
  function html(t) {
    const doc = new DOMParser().parseFromString(t.replace(/^\ufeff/, ''), 'text/html'), rows = [], BL = /^(P|DIV|BR|LI|TR|H\d|TABLE|SECTION|CENTER)$/; let cur = ''; const end = () => { const x = E.txt(cur); if (x) rows.push([x]); cur = ''; };
    const text = n => { let o = ''; for (const c of n.childNodes) o += c.nodeType === 3 ? c.data : c.nodeType !== 1 || /^(STYLE|SCRIPT)$/.test(c.tagName) ? '' : (BL.test(c.tagName) ? ' ' : '') + text(c) + (BL.test(c.tagName) ? ' ' : ''); return o; };
    const table = tb => { const g = []; [...tb.rows].forEach((r, i) => { const o = g[i] ||= []; let k = 0; for (const c of r.cells) { while (o[k] !== undefined) k++; const v = E.txt(text(c)); for (let a = 0; a < Math.min(c.rowSpan || 1, 200); a++) for (let b = 0; b < Math.min(c.colSpan || 1, 100); b++) (g[i + a] ||= [])[k + b] = a || b ? '' : v; } }); rows.push(...g.slice(0, tb.rows.length).map(r => Array.from(r, x => x ?? '')), []); };
    const walk = n => { for (const c of n.childNodes) { if (c.nodeType === 3) cur += c.data; else if (c.nodeType !== 1 || /^(STYLE|SCRIPT|HEAD|TITLE)$/.test(c.tagName)) continue; else if (c.tagName === 'TABLE') { end(); if ([...c.querySelectorAll('table')].length) walk(c); else table(c); } else { if (BL.test(c.tagName)) end(); walk(c); if (BL.test(c.tagName)) end(); } } };
    walk(doc.body); end(); return [{ name: 'หน้าเว็บ', rows }];
  }
  function mht(t) {   // หน้าเว็บไฟล์เดียวที่ Word หรือ Excel บันทึก
    const out = [], bin = s => Uint8Array.from(s, c => c.charCodeAt(0) & 255);
    for (const p of t.split(/\r?\n--[^\r\n]+/)) {
      const m = /^([\s\S]*?)\r?\n\r?\n([\s\S]*)$/.exec(p.trim()); if (!m || !/content-type:\s*text\/html/i.test(m[1])) continue;
      const b = /base64/i.test(m[1]) ? atob(m[2].replace(/\s/g, '')) : /quoted-printable/i.test(m[1]) ? m[2].replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))) : m[2];
      out.push(...html(decode(bin(b))));
    }
    return out;
  }

  /* ---------- เอกสารที่เป็น XML ใน ZIP ---------- */
  function odtRows(xml) {
    const blocks = [], text = n => all(n, 'p').map(p => p.textContent).join(' '), line = r => { const o = []; let hide = 0; for (const c of r.childNodes) { const n = +c.getAttribute?.('table:number-columns-repeated') || 1; if (c.localName === 'table-cell') { hide = (+c.getAttribute('table:number-columns-spanned') || 1) - 1; o.push(...Array(Math.min(n, 60)).fill(text(c))); } else if (c.localName === 'covered-table-cell') for (let i = 0; i < n; i++) if (hide) hide--; else o.push(''); } return o; };
    const walk = n => { for (const el of n.childNodes) {
      if (el.localName === 'p' || el.localName === 'h') blocks.push(el.textContent);
      else if (el.localName === 'table') { const tb = []; const go = x => { for (const r of x.childNodes) if (r.localName === 'table-row') tb.push(line(r)); else if (/^table-(header-)?rows|^table-row-group/.test(r.localName || '')) go(r); }; go(el); blocks.push(tb); }
      else if (el.childNodes?.length) walk(el);
    } };
    walk(all(xml, 'text')[0] || xml); return E.wordRows(blocks);
  }
  function slideRows(xml) {
    const blocks = [], line = n => all(n, 't').map(x => x.textContent).join('');
    for (const f of all(xml, 'spTree')[0]?.childNodes || []) {
      const t = f.localName === 'graphicFrame' && all(f, 'tbl')[0];
      if (t) blocks.push(kids(t, 'tr').map(r => kids(r, 'tc').filter(c => !c.getAttribute('hMerge')).map(c => all(c, 'p').map(line).join(' ')))); else if (f.localName === 'sp') blocks.push(...all(f, 'p').map(line));
    }
    return E.wordRows(blocks);
  }

  /* ---------- Word 97–2003 (.doc) ---------- */
  function docRows(cfb) {
    const get = n => { const e = XLSX.CFB.find(cfb, n); return e && Uint8Array.from(e.content); }, w = get('WordDocument'), V = u => new DataView(u.buffer, u.byteOffset, u.byteLength), d = V(w), fl = d.getUint16(10, true);
    if (fl & 0x100) fail('ไฟล์ Word นี้ใส่รหัสผ่านไว้ เอารหัสผ่านออกก่อนอัปโหลด');
    if (d.getUint16(2, true) < 0xc1) fail('ไฟล์ Word นี้เก่ากว่า Word 97 เปิดแล้วบันทึกเป็น .docx ก่อนอัปโหลด');
    const tb = get(fl & 0x200 ? '1Table' : '0Table'); if (!tb) fail('ไฟล์ Word นี้เสียหาย เปิดไม่ได้'); const t = V(tb), u32 = o => t.getUint32(o, true);
    // ชิ้นข้อความ: ตำแหน่งในไฟล์ของตัวอักษรแต่ละตัว
    let o = d.getUint32(418, true); while (tb[o] === 1) o += 3 + t.getUint16(o + 1, true);
    const n = (u32(o + 1) - 4) / 12, base = o + 5, end = d.getUint32(76, true), ch = [];
    for (let i = 0; i < n; i++) { const a = u32(base + i * 4), b = Math.min(u32(base + i * 4 + 4), end), fc = u32(base + (n + 1) * 4 + i * 8 + 2), one = fc & 0x40000000, p = (fc & 0x3fffffff) / (one ? 2 : 1); for (let c = a; c < b; c++) { const q = p + (c - a) * (one ? 1 : 2); ch.push([one ? w[q] : d.getUint16(q, true), q]); } }
    // ย่อหน้าที่เป็นเครื่องหมายจบแถวตาราง (sprmPFTtp)
    const f0 = d.getUint32(258, true), k = (d.getUint32(262, true) - 4) / 8, ends = [], inT = [];
    // คุณสมบัติย่อหน้าที่ยาวเกินหน้าเก็บไว้ใน Data (sprmPHugePapx)
    const data = get('Data'), scan = (B, dv, q, lim, a, b, deep) => {
      while (q + 2 < lim) { const sp = dv.getUint16(q, true), s = sp >> 13; q += 2; if (sp === 0x2417 && B[q]) ends.push([a, b]); if (sp === 0x2416 && B[q]) inT.push([a, b]); if ((sp === 0x6646 || sp === 0x6645) && data && !deep) { const e = V(data), z = dv.getUint32(q, true); if (z + 2 < data.length) scan(data, e, z + 2, Math.min(data.length, z + 2 + e.getUint16(z, true)), a, b, 1); } q += s < 2 ? 1 : s === 3 ? 4 : s === 7 ? 3 : s === 6 ? sp === 0xd608 ? 1 + dv.getUint16(q, true) : 1 + B[q] : 2; }
    };
    for (let i = 0; i < k; i++) {
      const pg = (u32(f0 + (k + 1) * 4 + i * 4) & 0x3fffff) * 512, cr = w[pg + 511];
      for (let j = 0; j < cr; j++) {
        const a = d.getUint32(pg + j * 4, true), b = d.getUint32(pg + j * 4 + 4, true), bo = w[pg + (cr + 1) * 4 + j * 13] * 2; if (!bo) continue;
        let q = pg + bo, len = w[q] ? w[q] * 2 - 1 : w[q + 1] * 2; q += w[q] ? 1 : 2; const lim = q + len; q += 2;
        scan(w, d, q, lim, a, b);
      }
    }
    const inside = (L, x) => L.some(([a, b]) => x >= a && x < b), blocks = []; let cur = '', row = [], tab = null, skip = 0;
    for (const [c, q] of ch) {
      if (c === 19) { skip++; continue; } if (c === 20) { skip = Math.max(0, skip - 1); continue; } if (c === 21 || skip) continue;   // รหัสฟิลด์ไม่ใช่ข้อความ
      if (c === 7) { if (inside(ends, q)) { if (!tab) blocks.push(tab = []); tab.push(row); row = []; } else row.push(cur); cur = ''; }
      else if (c === 13) { if (inside(inT, q)) cur += ' '; else { tab = null; blocks.push(cur); cur = ''; } }
      else if (c === 9 || c === 11 || c === 12) cur += ' '; else if (c >= 32) cur += String.fromCharCode(c);
    }
    if (cur) blocks.push(cur); return E.wordRows(blocks);
  }

  /* ---------- RTF ---------- */
  function rtfRows(s) {
    const cp = +/\\ansicpg(\d+)/.exec(s)?.[1] || 874, dec = new TextDecoder(cp === 1252 || cp === 0 ? 'windows-874' : 'windows-' + cp), blocks = [], st = []; let cur = '', bytes = [], row = [], tab = null, g = { off: false, uc: 1, tbl: false }, eat = 0;
    const flush = () => { if (bytes.length) { cur += dec.decode(Uint8Array.from(bytes)); bytes = []; } }, OFF = /^(fonttbl|colortbl|stylesheet|info|pict|header[lrf]?|footer[lrf]?|object|listtable|listoverridetable|generator|themedata|datastore|latentstyles|fldinst|nonshppict)$/;
    const re = /\\'([0-9a-fA-F]{2})|\\([a-z]+)(-?\d+)? ?|\\([^a-z])|([{}])|([^\\{}\r\n]+)|[\r\n]+/g; let m;
    while ((m = re.exec(s))) {
      if (m[5] === '{') { flush(); st.push({ ...g }); continue; } if (m[5] === '}') { flush(); g = st.pop() || g; continue; }
      if (m[4]) { if (m[4] === '*') g.off = true; else if (!g.off) { flush(); if (m[4] === '~') cur += ' '; else if (/[\\{}]/.test(m[4])) cur += m[4]; } continue; }
      if (m[1]) { if (eat) eat--; else if (!g.off) bytes.push(parseInt(m[1], 16)); continue; }
      if (m[2]) {
        const w = m[2]; if (OFF.test(w)) { g.off = true; continue; } if (w === 'uc') { g.uc = +m[3]; continue; } if (g.off) continue; if (w === 'bin') { re.lastIndex += +m[3] || 0; continue; }
        if (w === 'u') { flush(); cur += String.fromCharCode((+m[3] + 65536) % 65536); eat = g.uc; continue; } eat = 0;
        if (w === 'intbl') g.tbl = true; else if (w === 'pard') g.tbl = false;
        else if (w === 'cell') { flush(); row.push(cur); cur = ''; } else if (w === 'row') { flush(); if (!tab) blocks.push(tab = []); tab.push(row); row = []; cur = ''; }
        else if (w === 'par' || w === 'sect' || w === 'page') { flush(); if (g.tbl) cur += ' '; else { if (cur.trim()) { tab = null; blocks.push(cur); } cur = ''; } } else if (w === 'tab' || w === 'line') { flush(); cur += ' '; }
        continue;
      }
      if (m[6] && !g.off) { flush(); let x = m[6]; if (eat) { const k = Math.min(eat, x.length); x = x.slice(k); eat -= k; } cur += x; }
    }
    flush(); if (cur.trim()) blocks.push(cur); return E.wordRows(blocks);
  }

  /* ---------- PDF ---------- */
  // ฟอนต์ไทยรุ่นเก่าเก็บสระและวรรณยุกต์ที่เลื่อนตำแหน่งไว้ในรหัสส่วนตัว F700–F71A
  const PUA = 'ฐ ิ ี ึ ื ่ ้ ๊ ๋ ์ ่ ้ ๊ ๋ ์ ญ ั ํ ็ ่ ้ ๊ ๋ ์ ุ ู ฺ'.split(' ');
  const fixThai = s => s.replace(/[\uf700-\uf71a]/g, c => PUA[c.charCodeAt(0) - 0xf700]).replace(/[\u200b\u00ad]/g, '').replace(/\s+(?=[ัิ-ฺ็-๎])/g, '').replace(/ํ([่-๋]?)\s*า/g, '$1ำ').replace(/ำา/g, 'ำ').replace(/([่-๋])([ัิ-ฺ])/g, '$2$1');
  const join = (list) => {     // รวมชิ้นข้อความในช่องเดียวกัน เรียงตามบรรทัด แล้วตามลำดับที่ไฟล์เขียน
    const lines = []; for (const i of list) { const l = lines.find(l => Math.abs(l.y - i.y) < Math.max(3, i.h * .55)); if (l) l.v.push(i); else lines.push({ y: i.y, v: [i] }); }
    return lines.sort((a, b) => a.y - b.y).map(l => {
      const runs = []; for (const i of l.v) { const r = runs[runs.length - 1], e = r?.[r.length - 1]; if (e && i.x >= e.x - i.h && i.x - (e.x + e.w) < i.h * 3) r.push(i); else runs.push([i]); }
      return runs.sort((a, b) => a[0].x - b[0].x).map(r => r.reduce((s, i, k) => s + (k && i.x - (r[k - 1].x + r[k - 1].w) > i.h * .22 ? ' ' : '') + i.s, '')).join(' ');
    }).join(' ');
  };
  function lines(P, op, vt) {
    const O = P.OPS, H = [], V = [], st = []; let m = vt; const T = P.Util.transform, pt = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; let path = [];
    const seg = (a, b) => { const w = Math.abs(a[0] - b[0]), h = Math.abs(a[1] - b[1]); if (h < 2.5 && w > 4) H.push([Math.min(a[0], b[0]), Math.max(a[0], b[0]), (a[1] + b[1]) / 2]); else if (w < 2.5 && h > 4) V.push([Math.min(a[1], b[1]), Math.max(a[1], b[1]), (a[0] + b[0]) / 2]); };
    op.fnArray.forEach((f, i) => {
      const a = op.argsArray[i];
      if (f === O.save) st.push(m); else if (f === O.restore) m = st.pop() || m; else if (f === O.transform) m = T(m, a);
      else if (f === O.paintFormXObjectBegin) { st.push(m); if (a[0]) m = T(m, a[0]); } else if (f === O.paintFormXObjectEnd) m = st.pop() || m;
      else if (f === O.constructPath) { let k = 0, c = null, s = null; const [ops, v] = a; for (const x of ops) {
        if (x === O.rectangle) { const [X, Y, W, Q] = v.slice(k, k + 4); k += 4; path.push({ r: [pt(X, Y), pt(X + W, Y + Q)] }); } else if (x === O.moveTo) { c = s = pt(v[k], v[k + 1]); k += 2; path.push({ p: [c] }); }
        else if (x === O.lineTo) { c = pt(v[k], v[k + 1]); k += 2; path[path.length - 1]?.p?.push(c); } else if (x === O.closePath) { const q = path[path.length - 1]; if (q?.p && s) q.p.push(s); } else k += x === O.curveTo ? 6 : 4; } }
      else if (/^(stroke|closeStroke|fill|eoFill|fillStroke|eoFillStroke|closeFillStroke|closeEOFillStroke)$/.test(NAME(O, f))) {
        const stroke = /stroke/i.test(NAME(O, f));
        for (const q of path) { const P2 = q.r || q.p, xs = P2.map(z => z[0]), ys = P2.map(z => z[1]), a1 = [Math.min(...xs), Math.min(...ys)], b1 = [Math.max(...xs), Math.max(...ys)];
          if (b1[0] - a1[0] < 2.5 || b1[1] - a1[1] < 2.5) seg(a1, b1); else if (stroke && q.r) { seg(a1, [b1[0], a1[1]]); seg([a1[0], b1[1]], b1); seg(a1, [a1[0], b1[1]]); seg([b1[0], a1[1]], b1); } else if (stroke) for (let z = 1; z < P2.length; z++) seg(P2[z - 1], P2[z]); }
        path = [];
      } else if (f === O.endPath) path = [];
    });
    return { H, V };
  }
  let names; const NAME = (O, f) => (names ||= Object.fromEntries(Object.entries(O).map(([k, v]) => [v, k])))[f] || '';
  const cluster = (v, tol) => { const o = []; for (const x of [...v].sort((a, b) => a - b)) if (!o.length || x - o[o.length - 1].b > tol) o.push({ a: x, b: x }); else o[o.length - 1].b = x; return o.map(q => (q.a + q.b) / 2); };
  // เส้นตารางที่แตะกันนับเป็นตารางเดียวกัน แล้วใส่ข้อความลงช่องตามตำแหน่งจริง
  function grids({ H, V }) {
    const S = [...H.map(h => ({ x0: h[0], x1: h[1], y0: h[2], y1: h[2], h: 1 })), ...V.map(v => ({ x0: v[2], x1: v[2], y0: v[0], y1: v[1] }))], id = S.map((_, i) => i), f = i => id[i] === i ? i : (id[i] = f(id[i])), t = 2.5;
    for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) { const a = S[i], b = S[j]; if (a.x0 - t <= b.x1 && b.x0 - t <= a.x1 && a.y0 - t <= b.y1 && b.y0 - t <= a.y1) id[f(i)] = f(j); }
    const g = new Map(); S.forEach((s, i) => { const k = f(i); g.set(k, [...(g.get(k) || []), s]); });
    return [...g.values()].map(s => { const v = s.filter(q => !q.h), xs = cluster(v.map(q => q.x0), 3), ys = cluster(s.filter(q => q.h).map(q => q.y0), 3); return { v, xs, ys }; }).filter(q => q.xs.length > 2 && q.ys.length > 2);
  }
  function pageRows(items, L) {
    const G = grids(L), out = [], used = new Set();
    for (const { v, xs, ys } of G) {
      const rows = [], inn = items.filter(i => { const x = i.x + i.w / 2, y = i.y - i.h * .3; return !used.has(i) && x > xs[0] - 1 && x < xs[xs.length - 1] + 1 && y > ys[0] - 1 && y < ys[ys.length - 1] + 1; }); inn.forEach(i => used.add(i));
      for (let r = 0; r + 1 < ys.length; r++) {
        const mid = (ys[r] + ys[r + 1]) / 2, on = xs.map((x, k) => k === 0 || k === xs.length - 1 || v.some(q => Math.abs(q.x0 - x) < 3 && q.y0 <= mid && q.y1 >= mid)), row = Array(xs.length - 1).fill('');
        const band = inn.filter(i => { const y = i.y - i.h * .3; return y >= ys[r] && y < ys[r + 1]; });
        for (let a = 0; a < xs.length - 1;) { let b = a + 1; while (!on[b]) b++; row[a] = fixThai(join(band.filter(i => { const x = i.x + i.w / 2; return x >= xs[a] && x < xs[b]; }))).trim(); a = b; }
        if (row.some(Boolean)) rows.push(row);
      }
      if (rows.length) out.push({ y: ys[0], rows });
    }
    // ข้อความนอกตาราง หรือตารางที่ไม่มีเส้น: จัดคอลัมน์ตามช่องว่างที่ตรงกันทุกบรรทัด
    const rest = [], ln = []; for (const i of items) if (!used.has(i)) { const l = ln.find(l => Math.abs(l.y - i.y) < Math.max(2.5, i.h * .4)); if (l) l.v.push(i); else ln.push({ y: i.y, v: [i] }); }
    for (const l of ln.sort((a, b) => a.y - b.y)) { const c = []; for (const i of l.v.sort((a, b) => a.x - b.x)) { const e = c[c.length - 1]; if (e && i.x - e.x1 < i.h * .75) { e.v.push(i); e.x1 = Math.max(e.x1, i.x + i.w); } else c.push({ x0: i.x, x1: i.x + i.w, v: [i] }); } rest.push({ y: l.y, c: c.map(q => ({ ...q, s: fixThai(join(q.v)).trim() })).filter(q => q.s) }); }
    // บรรทัดที่สองของชื่อวิชาที่ยาว: ต่อเข้ากับช่องเดียวกันของแถวบน ไม่ให้ตารางขาดกลางทาง (เฉพาะข้อความ ไม่ใช่ตัวเลข)
    for (let i = 1; i < rest.length; i++) {
      const a = rest[i - 1], b = rest[i], q = b.c[0]; if (a.c.length <= 4 || b.c.length !== 1 || b.y - (a.y2 || a.y) > q.v[0].h * 1.8 || !/[ก-ฮA-Za-z]/.test(q.s) || /^(ตาราง|ภาพ|หมายเหตุ|ชั้น|ภาคเรียน|รวม|ร้อยละ|ที่มา)/.test(q.s)) continue;
      const k = a.c.filter(z => q.x0 < z.x1 && q.x1 > z.x0); if (k.length !== 1 || !/[ก-ฮA-Za-z]/.test(k[0].s) || Math.abs(k[0].x0 - q.x0) > 6) continue;
      k[0].s += ' ' + q.s; k[0].x1 = Math.max(k[0].x1, q.x1); a.y2 = b.y; rest.splice(i--, 1);
    }
    let loose = 0; const lost = [];
    for (let i = 0; i < rest.length;) {
      let j = i; while (j < rest.length && rest[j].c.length > 4) j++;
      if (j - i < 3) { const w = rest[i].c.map(q => q.s).join(' '), code = /^([ก-ฮA-Z]\s?\d{5})\s/.exec(w); if (code && (w.match(/\s\d+(\.\d+)?(?=\s|$)/g) || []).length >= 9) lost.push(code[1]); out.push({ y: rest[i].y, rows: [[rest[i].c.map(q => q.s).join(' ')]] }); i++; continue; }
      const col = []; for (const q of rest.slice(i, j).flatMap(r => r.c).sort((a, b) => (a.x1 - a.x0) - (b.x1 - b.x0))) { const k = col.filter(z => q.x0 < z.b && q.x1 > z.a); if (!k.length) col.push({ a: q.x0, b: q.x1 }); else if (k.length === 1) { k[0].a = Math.min(k[0].a, q.x0); k[0].b = Math.max(k[0].b, q.x1); } }
      col.sort((a, b) => a.a - b.a); loose++;
      out.push({ y: rest[i].y, rows: rest.slice(i, j).map(r => { const o = Array(col.length).fill(''); for (const q of r.c) { const k = col.findIndex(z => q.x0 < z.b && q.x1 > z.a); if (k >= 0) o[k] = (o[k] + ' ' + q.s).trim(); } return o; }) }); i = j;
    }
    return { rows: out.sort((a, b) => a.y - b.y).flatMap(t => t.rows), loose, lost };
  }
  async function pdf(u, tick) {
    const P = root.pdfjsLib; let d;
    try { d = await P.getDocument({ data: u.slice(), isEvalSupported: false, useSystemFonts: true, verbosity: 0 }).promise; } catch (e) { fail(e?.name === 'PasswordException' ? 'PDF นี้ใส่รหัสผ่านไว้ เอารหัสผ่านออกก่อนอัปโหลด' : 'เปิด PDF นี้ไม่ได้ ไฟล์อาจเสียหาย'); }
    const own = /pdfmake/.test((await d.getMetadata().catch(() => null))?.info?.Producer || ''), mend = s => own ? s.replace(/\u0003/g, 'า').replace(/([\u0e00-\u0e7f]) +(?=[\u0e00-\u0e7f])/g, '$1') : s;   // PDF ที่แอปนี้สร้างเอง: อักษร า ตัวหนาและจุดตัดคำอ่านกลับไม่ตรง
    const rows = [], scans = [], notes = [], lost = []; let loose = 0;
    for (let n = 1; n <= d.numPages; n++) {
      if (n % 5 === 1) tick?.(`อ่านหน้า ${n} จาก ${d.numPages}`);
      const p = await d.getPage(n), vp = p.getViewport({ scale: 1 }), t = await p.getTextContent(); if (own) t.items.forEach(i => { if (i.str) i.str = i.str.replace(/\u0003/g, 'า'); }); const str = t.items.map(i => i.str || '').join(' ');
      const odd = (str.match(/[\u0000-\u0008\u000e-\u001f\ufffd]/g) || []).length;
      if (thai(str) < 3 || odd > thai(str) * .05) {       // สแกน วาดตัวอักษรเป็นเส้น หรือฟอนต์ที่ถอดรหัสไทยไม่ถูก
        const op = await p.getOperatorList(); if (op.fnArray.length > 12 || op.fnArray.some(f => /^paint.*Image/.test(NAME(P.OPS, f)))) scans.push({ label: 'หน้า ' + n, n, nums: (str.match(/\d+(\.\d+)?/g) || []), blob: k => draw(p, k) }); continue;
      }
      const items = t.items.filter(i => i.str?.trim()).map(i => { const m = P.Util.transform(vp.transform, i.transform), h = Math.hypot(m[2], m[3]) || 8; return { s: i.str, x: m[4], y: m[5], w: i.width, h }; });
      const r = pageRows(items, lines(P, await p.getOperatorList(), vp.transform)); loose += r.loose; lost.push(...r.lost.map(c => `${c} (หน้า ${n})`)); rows.push(...r.rows.map(x => x.map(mend))); p.cleanup();
    }
    if (lost.length) notes.push(`มี ${lost.length} แถวที่จัดคอลัมน์ไม่ได้และยังไม่ได้อ่าน: ${lost.slice(0, 8).join(', ')}${lost.length > 8 ? ' และอื่น ๆ' : ''} โปรดใช้ไฟล์ต้นฉบับ Excel หรือ Word แทน`);
    if (loose) notes.push('PDF นี้มีตารางที่ไม่มีเส้นแบ่งคอลัมน์ แอปจัดคอลัมน์จากตำแหน่งตัวเลข โปรดเทียบกับต้นฉบับก่อนบันทึก');
    return { sheets: rows.length ? [{ name: 'PDF', rows }] : [], scans, notes };
  }
  // k = 0 ทั้งหน้า, 1 ครึ่งบน, 2 ครึ่งล่าง (ซ้อนกันเล็กน้อย) ให้ตัวเลขใหญ่พออ่าน
  async function draw(p, k) {
    const v1 = p.getViewport({ scale: 1 }), s = Math.min(3, 1700 / Math.max(v1.width, k ? v1.height * .56 : v1.height)), v = p.getViewport({ scale: s, offsetY: k === 2 ? -v1.height * .44 * s : 0 }), c = document.createElement('canvas'); c.width = v.width; c.height = v.height * (k ? .56 : 1);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); await p.render({ canvasContext: x, viewport: v }).promise; return new Promise(ok => c.toBlob(ok, 'image/png'));
  }
  async function picture(u, name) {
    let b; try { b = await createImageBitmap(new Blob([u])); } catch { fail('เบราว์เซอร์นี้เปิดภาพชนิดนี้ไม่ได้ บันทึกเป็น JPG หรือ PNG ก่อนอัปโหลด'); }
    return { label: name, nums: [], blob: k => { const s = Math.min(2, 1700 / Math.max(b.width, b.height * (k ? .56 : 1))), c = document.createElement('canvas'); c.width = b.width * s; c.height = b.height * s * (k ? .56 : 1); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, k === 2 ? -b.height * .44 * s : 0, b.width * s, b.height * s); return new Promise(ok => c.toBlob(ok, 'image/png')); } };
  }
  const isPic = u => u[0] === 0xff && u[1] === 0xd8 || at(u, 'PNG', 1) || at(u, 'GIF8') || at(u, 'RIFF') && at(u, 'WEBP', 8) || at(u, 'BM') && u[6] === 0 && u[7] === 0 || at(u, 'II*') || at(u, 'MM') && u[3] === 42 || at(u, 'ftyp', 4) && /hei|hev|mif|msf|avi[fs]/.test(String.fromCharCode(...u.slice(8, 12)));

  async function read(name, u, need, tick, deep = 0) {
    const done = (sheets, scans = [], notes = [], extra) => [{ name, sheets, scans, notes, extra }];   // extra = ภาพประกอบในเอกสาร ใช้เฉพาะเมื่อไม่พบตาราง
    if (!u.length) fail('ไฟล์ว่าง ไม่มีข้อมูล');
    if (at(u, '%PDF') || new TextDecoder('latin1').decode(u.slice(0, 1024)).includes('%PDF-')) { await need('pdfjsLib'); await need('pdfjsWorker'); const r = await pdf(u, tick); return done(r.sheets, r.scans, r.notes); }
    if (isPic(u)) return done([], [await picture(u, 'ภาพ')]);
    await need('XLSX');
    if (at(u, 'PK')) {
      const z = XLSX.CFB.read(u, { type: 'array' }), paths = z.FullPaths.map((p, i) => [p.replace(/^[^/]*\//, ''), z.FileIndex[i]]).filter(([p, e]) => p && !/\/$/.test(p) && e.content?.length), file = p => { const e = paths.find(x => x[0] === p); return e && Uint8Array.from(e[1].content); };
      const pics = async re => { const o = []; for (const [p, e] of paths) if (re.test(p) && e.content.length > 15000 && isPic(Uint8Array.from(e.content.slice(0, 16)))) try { o.push(await picture(Uint8Array.from(e.content), 'ภาพที่ ' + (o.length + 1))); } catch { } return o; };
      const doc = file('word/document.xml'); if (doc) return done([{ name: 'Word', rows: E.docxRows(xmlOf(doc)) }], await pics(/^word\/media\//), [], true);
      const sl = paths.filter(([p]) => /^ppt\/slides\/slide\d+\.xml$/.test(p)).sort((a, b) => +/\d+/.exec(a[0]) - +/\d+/.exec(b[0])); if (sl.length) return done(sl.map(([p, e]) => ({ name: 'สไลด์ ' + /\d+/.exec(p), rows: slideRows(xmlOf(Uint8Array.from(e.content))) })), await pics(/^ppt\/media\//), [], true);
      const od = file('content.xml'); if (od) { const x = xmlOf(od); if (all(x, 'spreadsheet').length) return done(book(XLSX.read(u))); return done([{ name: 'เอกสาร', rows: odtRows(x) }], await pics(/^Pictures\//), [], true); }
      if (paths.some(([p]) => /^xl\/|^Index\/|^Index\.zip$/i.test(p))) { try { const s = book(XLSX.read(u)); if (s.length) return done(s); } catch { } fail('เปิดไฟล์นี้ไม่ได้ ถ้าเป็นไฟล์ Pages หรือ Keynote ให้ส่งออกเป็น PDF หรือ Word ก่อน'); }
      if (deep) fail('มีไฟล์ ZIP ซ้อนกัน แตกไฟล์ก่อนอัปโหลด');
      const out = []; for (const [p, e] of paths) { const nm = p.split('/').pop(); if (/^(\.|~\$|__MACOSX)/.test(nm) || /^__MACOSX/.test(p) || /^Sh33tJ5/.test(nm.replace(/^[^A-Za-z]/, ''))) continue; const label = `${name} › ${nm}`; try { out.push(...(await read(nm, Uint8Array.from(e.content), need, tick, 1)).map(r => ({ ...r, name: label }))); } catch (x) { out.push({ name: label, error: x.message }); } }
      return out.length ? out : fail('ไฟล์ ZIP นี้ว่างหรือเปิดไม่ได้');
    }
    if (u[0] === 0xd0 && u[1] === 0xcf) {
      const c = XLSX.CFB.read(u, { type: 'array' }), has = n => XLSX.CFB.find(c, n);
      if (has('EncryptedPackage')) fail('ไฟล์นี้ใส่รหัสผ่านไว้ เอารหัสผ่านออกก่อนอัปโหลด');
      if (has('WordDocument')) return done([{ name: 'Word', rows: docRows(c) }]);
      if (has('PowerPoint Document')) fail('PowerPoint รุ่นเก่า (.ppt) อ่านตารางไม่ได้ เปิดแล้วบันทึกเป็น .pptx หรือ PDF ก่อนอัปโหลด');
      try { return done(book(XLSX.read(u))); } catch (e) { fail(/password|encrypt/i.test(e.message) ? 'ไฟล์นี้ใส่รหัสผ่านไว้ เอารหัสผ่านออกก่อนอัปโหลด' : 'เปิดไฟล์นี้ไม่ได้ ไฟล์อาจเสียหาย'); }
    }
    if (at(u, '{\\rtf')) return done([{ name: 'RTF', rows: rtfRows(new TextDecoder('latin1').decode(u)) }]);
    if (at(u, 'ID3') || at(u, 'ftyp', 4) || at(u, 'RIFF') || at(u, 'OggS') || u[0] === 0xff && (u[1] & 0xe0) === 0xe0 && u[1] !== 0xfe) fail('ไฟล์เสียงหรือวิดีโอไม่มีตารางให้อ่าน');
    if (at(u, 'Rar!') || at(u, '7z') || u[0] === 0x1f && u[1] === 0x8b) fail('แตกไฟล์บีบอัดนี้ก่อน หรือบีบเป็น .zip แล้วอัปโหลดใหม่');
    const wide = u[0] === 0xff && u[1] === 0xfe || u[0] === 0xfe && u[1] === 0xff, ctl = wide ? 0 : u.slice(0, 4000).filter(x => x < 9 || x > 13 && x < 32).length;
    if (ctl > 8) { let s = []; if (/\.(dbf|wk\d|wks|wb\d|qpw|xlr|biff\d?|xl\w)$/i.test(name)) try { s = book(XLSX.read(u)); } catch { } return s.length ? done(s) : fail('ไม่รู้จักไฟล์ชนิดนี้ จึงไม่เดาข้อมูล เปิดด้วยโปรแกรมต้นทางแล้วบันทึกเป็น PDF, Excel หรือ Word'); }
    const t = decode(u);
    if (/\.json$/i.test(name) || /^\s*[[{]/.test(t)) { let j; try { j = JSON.parse(t); } catch { } if (j?.app === 'rai-pi') return [{ name, backup: j }]; const a = Array.isArray(j) ? j : j && Object.values(j).find(Array.isArray); if (a?.length) return done([{ name: 'JSON', rows: Array.isArray(a[0]) ? a : [Object.keys(a[0] || {}), ...a.map(r => Object.values(r || {}))] }]); if (j) fail('ไฟล์ JSON นี้ไม่ใช่ไฟล์สำรองของแอป และไม่มีตารางข้อมูล'); }
    if (/^MIME-Version:/im.test(t.slice(0, 2000)) && /multipart\/related/i.test(t.slice(0, 4000))) return done(mht(t));
    if (/^\s*</.test(t) && /<table[\s>]/i.test(t)) return done(html(t));
    return done(plain(t));
  }
  root.Reader = { read, fixThai };
})(window);
