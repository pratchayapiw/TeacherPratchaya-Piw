/* รูปเล่ม: buildBook สร้างรายการเนื้อหาชุดเดียว แล้วแปลงเป็นหน้าจอ / Word / PDF จากชุดเดียวกัน */
(function (root) {
  const { AREA, AREA_ORDER, GL, f2, nf } = E, pc = x => x == null ? '–' : x.toFixed(2);
  const LV = l => 'ม.' + l, SP = c => c.s[0] + c.s[1] + c.s[2] + c.s[4];

  function chart(rows, o = {}) {           // แผนภูมิแท่งนอนเป็นภาพ PNG ใช้ในเล่ม
    const W = 1400, rh = 74, L = o.left || 470, cv = document.createElement('canvas'); cv.width = W; cv.height = rows.length * rh + 70;
    const g = cv.getContext('2d'), max = o.max || 4, w = W - L - 130; g.fillStyle = '#fff'; g.fillRect(0, 0, W, cv.height);
    const F = "'Sarabun','IBM Plex Sans Thai',sans-serif"; g.textBaseline = 'middle';
    g.strokeStyle = '#d5dcda'; g.fillStyle = '#5b6663'; g.font = '26px ' + F; g.textAlign = 'center';
    for (let i = 0; i <= 4; i++) { const x = L + w * i / 4; g.beginPath(); g.moveTo(x, 8); g.lineTo(x, rows.length * rh + 14); g.stroke(); g.fillText(String(max * i / 4), x, rows.length * rh + 42); }
    rows.forEach((r, i) => {
      const y = i * rh + rh / 2 + 10; g.textAlign = 'right'; g.fillStyle = '#17211f'; g.font = '30px ' + F; g.fillText(r[0], L - 18, y, L - 30);
      g.fillStyle = '#00705d'; g.beginPath(); g.roundRect(L, y - 19, Math.max(2, w * r[1] / max), 38, [0, 6, 6, 0]); g.fill();
      if (r[2] != null) { const x = L + w * r[2] / max; g.fillStyle = '#d8432b'; g.fillRect(x - 3, y - 27, 6, 54); }
      g.textAlign = 'left'; g.fillStyle = '#17211f'; g.font = 'bold 30px ' + F; g.fillText(r[1].toFixed(2), L + Math.max(w * r[1] / max, r[2] != null ? w * r[2] / max : 0) + 14, y);
    });
    return { url: cv.toDataURL('image/png'), w: cv.width, h: cv.height };
  }

  // แผนภูมิแท่งตั้ง: รายวิชา (ใช้รหัสเป็นป้าย) รายชั้น และร้อยละผลประเมิน
  function columns(rows, o = {}) {
    const W = 1400, H = o.h || 560, many = rows.length > 16, B = many ? 130 : 70, L = 80, T = many ? 90 : 50, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'), max = o.max || 4, h = H - T - B, step = (W - L - 20) / rows.length, bw = Math.min(90, step * .62), F = "'Sarabun','IBM Plex Sans Thai',sans-serif"; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.textBaseline = 'middle';
    for (let i = 0; i <= 4; i++) { const y = T + h - h * i / 4; g.strokeStyle = '#d5dcda'; g.beginPath(); g.moveTo(L, y); g.lineTo(W - 20, y); g.stroke(); g.fillStyle = '#5b6663'; g.font = '24px ' + F; g.textAlign = 'right'; g.fillText(String(max * i / 4), L - 12, y); }
    rows.forEach(([label, v], i) => {
      const x = L + step * (i + .5), bh = Math.max(2, h * v / max); g.fillStyle = '#00705d'; g.beginPath(); g.roundRect(x - bw / 2, T + h - bh, bw, bh, [6, 6, 0, 0]); g.fill(); g.fillStyle = '#17211f';
      if (many) { g.font = 'bold 22px ' + F; g.save(); g.translate(x, T + h - bh - 8); g.rotate(-Math.PI / 2); g.textAlign = 'left'; g.fillText(v.toFixed(2), 0, 0); g.restore(); g.font = '22px ' + F; g.save(); g.translate(x, T + h + 10); g.rotate(-Math.PI / 2); g.textAlign = 'right'; g.fillText(label, 0, 0); g.restore(); }
      else { g.textAlign = 'center'; g.font = 'bold 26px ' + F; g.fillText(v.toFixed(2), x, T + h - bh - 20); g.font = (rows.length > 12 ? 22 : 26) + 'px ' + F; g.fillText(label, x, T + h + 30, step - 4); }
    });
    return { url: cv.toDataURL('image/png'), w: W, h: H };
  }
  // ในเล่มรวมรายการผลรวมไม่ตรงของตารางเดียวกันไว้แถวเดียว รายแถวดูได้ในแอป
  function issueRows(iss) {
    const SUMX = /^(\S+) .*ผลรวมทุกระดับไม่เท่ากับยอดผู้เรียน$/, rows = [], seen = new Map();
    for (const i of iss) {
      const m = SUMX.exec(i.topic), k = m && i.where.replace(/ \(.*/, '');
      if (!m) { rows.push([i.sev, i.where, i.topic, i.was, i.calc, i.diff, i.todo]); continue; }
      if (!seen.has(k)) { seen.set(k, { r: [i.sev, k, '', 'ยอดผู้เรียนในตาราง', '', '', 'ตรวจนักเรียนที่ไม่มีผล สถานะพิเศษที่ไม่ได้ลง หรือการนับซ้ำ'], v: [] }); rows.push(seen.get(k).r); }
      seen.get(k).v.push(`${m[1]} ${i.was} เป็น ${i.calc}`);
    }
    for (const { r, v } of seen.values()) { r[2] = `ผลรวมทุกระดับไม่เท่ากับยอดผู้เรียน ${v.length} วิชา`; r[4] = v.join(', '); r[5] = '–'; }
    return { rows, merged: seen.size };
  }
  const ISS = [['ระดับ', 'ตำแหน่ง', 'ประเด็น', 'ข้อมูลเดิม', 'คำนวณได้', 'ส่วนต่าง', 'แนวทางตรวจสอบ'], [1.2, 3, 3.4, 2.4, 3.2, 1.5, 3.6], { small: 1, left: [0, 1, 2, 3, 4, 5, 6] }];

  /* ---------- สองภาคเรียนที่มีนักเรียนไม่เท่ากัน ใช้ร่วมกันทั้งสองแบบเล่ม ---------- */
  const signed = d => d == null ? '–' : (d > 0 ? '+' : d < 0 ? '−' : '') + nf(Math.abs(d));
  function headcounts({ hc, levels, terms, year, table, note, p }) {
    const el = levels.filter(l => hc[l]), two = terms.length === 2, hasY = el.some(l => hc[l].y), N = el.some(l => hc[l].note), est = el.some(l => terms.some(t => hc[l][t]?.est));
    if (!el.length) return p('ยังไม่มีข้อมูลจำนวนนักเรียนของปีการศึกษานี้');
    const val = x => x ? nf(x.t) + (x.est ? '*' : '') : '–', tot = k => el.every(l => hc[l][k]) ? nf(el.reduce((s, l) => s + hc[l][k].t, 0)) + (el.some(l => hc[l][k].est) ? '*' : '') : '–';
    const all2 = two && el.every(l => E.termDiff(hc[l]) != null), dif = two ? el.filter(l => E.termDiff(hc[l])) : [];
    table(`จำนวนนักเรียนรายภาคเรียน ปีการศึกษา ${year}`, ['ระดับชั้น', ...terms.map(t => 'ภาคเรียนที่ ' + t), ...(two ? ['ส่วนต่าง'] : []), ...(hasY ? ['ยอดทั้งปีในไฟล์'] : []), ...(N ? ['เหตุผล'] : [])],
      [...el.map(l => [LV(l), ...terms.map(t => val(hc[l][t])), ...(two ? [signed(E.termDiff(hc[l]))] : []), ...(hasY ? [val(hc[l].y)] : []), ...(N ? [hc[l].note || '–'] : [])]),
        ['รวม', ...terms.map(tot), ...(two ? [all2 ? signed(el.reduce((s, l) => s + E.termDiff(hc[l]), 0)) : '–'] : []), ...(hasY ? [tot('y')] : []), ...(N ? [''] : [])]],
      [2, ...terms.map(() => 2), ...(two ? [1.7] : []), ...(hasY ? [2.2] : []), ...(N ? [4.5] : [])], { sum: 1, left: N ? [0, 2 + terms.length + (two ? 1 : 0) + (hasY ? 1 : 0) - 1] : [0] });
    const mf = el.flatMap(l => terms.filter(t => hc[l][t]?.m != null && hc[l][t]?.f != null).map(t => [LV(l), 'ภาคเรียนที่ ' + t, nf(hc[l][t].m), nf(hc[l][t].f), nf(hc[l][t].t)]));
    if (mf.length) table(`จำนวนนักเรียนจำแนกตามเพศ ปีการศึกษา ${year}`, ['ระดับชั้น', 'ภาคเรียน', 'ชาย', 'หญิง', 'รวม'], mf, [2, 3, 2, 2, 2], { left: [0, 1] });
    if (est) note('* ค่าประมาณจากยอดผู้เรียนที่ตรงกันเกินครึ่งของวิชาพื้นฐานในภาคเรียนนั้น เพราะไฟล์ไม่ได้ให้จำนวนนักเรียนแยกภาคเรียน');
    if (el.some(l => terms.some(t => !hc[l][t]))) note('เครื่องหมาย – หมายถึงยังไม่มีจำนวนนักเรียนของภาคเรียนนั้น และไม่ได้นำยอดทั้งปีมาใส่แทน');
    const src = [...new Set(el.flatMap(l => [hc[l].y && 'ยอดทั้งปี: ' + hc[l].y.from, ...terms.map(t => hc[l][t] && !hc[l][t].est && 'รายภาคเรียน: ' + hc[l][t].from)]).filter(Boolean))]; if (src.length) note('ที่มา ' + src.join(' / '));
    if (two) p((dif.length ? `จำนวนนักเรียนสองภาคเรียนไม่เท่ากันใน ${dif.map(LV).join(' ')} ` : '') + 'ส่วนต่างคือภาคเรียนที่ 2 ลบภาคเรียนที่ 1 เป็นยอดสุทธิ จึงไม่ใช่จำนวนผู้ย้ายออกหรือย้ายเข้าโดยตรง รายงานไม่นำจำนวนนักเรียนสองภาคมาบวกกันเป็นยอดทั้งปี');
  }
  // ผลรายภาคเรียนและทั้งปี: ทั้งปีรวมทุกรายการผล ไม่ใช่เฉลี่ยค่าของสองภาค
  function byTerm({ gr, levels, year, table, note, name }) {
    const S = f => E.sumOf(gr.filter(f)), cell = a => a.graded ? [nf(a.graded), pc(a.passPct), f2(a.mean)] : ['–', '–', '–'], row = (n, f) => [n, ...cell(S(c => c.term === 1 && f(c))), ...cell(S(c => c.term === 2 && f(c))), ...cell(S(f))], H = ['รายการผล', 'ผ่าน (ร้อยละ)', 'เฉลี่ย'];
    table(`ผลสัมฤทธิ์รายภาคเรียนและทั้งปี ปีการศึกษา ${year}`, ['ระดับชั้น', ...H, ...H, ...H], [...levels.map(l => row(name(l), c => c.level === l)), row('รวม', () => true)], [2, ...[1, 2, 3].flatMap(() => [1.8, 1.8, 1.4])], { sum: 1, small: 1, left: [0], top: [['', 1], ['ภาคเรียนที่ 1', 3], ['ภาคเรียนที่ 2', 3], ['ทั้งปี', 3]] });
    const a = S(c => c.term === 1), b = S(c => c.term === 2), y = S(() => true);
    note(`ค่าเฉลี่ยทั้งปี = (ผลรวมระดับผลการเรียนภาคเรียนที่ 1 + ภาคเรียนที่ 2) ÷ (จำนวนรายการผลภาคเรียนที่ 1 + ภาคเรียนที่ 2) = (${a.sum.toLocaleString('en-US')} + ${b.sum.toLocaleString('en-US')}) ÷ (${nf(a.graded)} + ${nf(b.graded)}) = ${f2(y.mean)} ภาคที่มีรายการผลมากกว่าจึงมีน้ำหนักมากกว่าตามจริง`);
  }
  const TERM_RULE = 'แต่ละรายวิชาใช้จำนวนผู้เรียนของรายวิชาและภาคเรียนนั้นเป็นตัวหาร ผลทั้งปีคำนวณจากทุกรายการผลของสองภาคเรียนรวมกัน ไม่ใช้ค่าเฉลี่ยของสองภาคมาเฉลี่ยซ้ำ';

  /* ---------- รายงาน 10 ฉบับ และส่วนคุณภาพผู้เรียน ใช้ร่วมกันทุกแบบเล่ม ---------- */
  const REPORTS = ['', 'รายงานประชากรนักเรียน', 'รายงานโครงสร้างหลักสูตร', 'รายงานผลสัมฤทธิ์ทางการเรียน', 'รายงานผลการเรียนรายวิชา', 'รายงานผลการเรียนกลุ่มสาระ', 'รายงานคุณลักษณะอันพึงประสงค์', 'รายงานสมรรถนะสำคัญของผู้เรียน', 'รายงานการอ่าน คิดวิเคราะห์ และเขียน', 'รายงานสรุปคุณภาพผู้เรียน', 'รายงานเปรียบเทียบผลการประเมิน'];
  const CLASS = { real: 'ข้อมูลจริง', sample: 'ข้อมูลตัวอย่าง', sim: 'ข้อมูลจำลอง' }, thDate = d => d ? new Date(d).toLocaleDateString('th-TH', { dateStyle: 'long' }) : '';
  const stText = s => `${s} ${E.STATUS[s]}`, diffPct = d => d == null ? '–' : (d > .004999 ? '+' : d < -.004999 ? '−' : '') + pc(Math.abs(d));
  // บรรทัดกำกับรายงาน: ฐาน ปีและภาค วันออกรายงาน สถานะข้อมูล
  const metaBlock = ({ q, info, year, terms }, keys, base) => {
    const w = keys.map(k => q.sec[k]), st = ['ERROR', 'PENDING', 'WARNING'].find(s => w.some(x => x.st === s)) || 'PASS', why = w.flatMap(x => [x.err && `${x.name} พบข้อผิดพลาด ${x.err} รายการ`, x.warn && `${x.name} ควรตรวจสอบ ${x.warn} รายการ`, x.miss.length && `ยังขาด ${x.miss.join(', ')}`]).filter(Boolean);
    if (keys.length > 5) why.splice(0, why.length, ...w.filter(x => x.st !== 'PASS').map(x => `${x.name} ${x.st}`), 'รายละเอียดอยู่ท้ายเล่ม');
    return { t: 'meta', st, text: `ปีการศึกษา ${year} ภาคเรียนที่ ${terms.join(' และ ')}  |  ออกรายงาน ${thDate(Date.now())}  |  ${CLASS[info?.dataClass || 'real']}\nฐานที่ใช้คำนวณ: ${base}\nสถานะข้อมูล: ${stText(st)}${why.length ? ' (' + why.join('; ') + ')' : ''}${st === 'PASS' ? '' : ' โปรดใช้ข้อสรุปด้วยความระมัดระวังจนกว่าจะแก้ครบ'}` };
  };
  const EVAL_BASE = 'จำนวนนักเรียนตามตารางประเมินของแต่ละชั้น แถวที่ผลยังไม่ครบทุกคนใช้เฉพาะผู้มีผลประเมิน';
  function critBlocks(kind, { info, year, table, p, note }) {
    const c = info?.criteria?.[kind], s = E.critStatus(info, kind, year);
    if (c?.levels?.length) {
      table(`เกณฑ์ระดับคุณภาพ ${E.KIND[kind].name}`, ['ระดับ (ต่ำไปสูง)', 'คำอธิบายหรือตัวบ่งชี้', 'คะแนนหรือเงื่อนไข'], c.levels.map(l => [l.name, l.desc || '–', l.cond || '–']), [2.4, 6, 3], { left: [0, 1, 2] });
      note(`${E.SCOPE[c.scope] || E.SCOPE.school} ที่มา ${c.source || 'ยังไม่ระบุ'} เริ่มใช้ ${c.effective || 'ยังไม่ระบุ'} ตรวจสอบเมื่อ ${thDate(c.checked) || 'ยังไม่ยืนยัน'}`);
    }
    if (s.miss.length) p(`สถานะเกณฑ์: PENDING ยังขาด${s.miss.join(', ')} ชื่อระดับในตารางผลเป็นไปตามไฟล์ของโรงเรียน ยังไม่ใช่เกณฑ์ที่ยืนยันแล้ว`);
    for (const w of s.warn) p('ข้อควรตรวจสอบ: ' + w);
    guideBlocks(kind, arguments[1]);
  }
  // แนวทางของ สพฐ. แสดงแยกจากเกณฑ์ของโรงเรียนเสมอ
  function guideBlocks(kind, { info, levels, table, p, note }) {
    const g = E.GUIDE[kind]; if (!g) return;
    table(`แนวทางของ สพฐ. ระดับคุณภาพ ${E.KIND[kind].name} (ใช้อ้างอิง)`, ['ระดับ (ต่ำไปสูง)', 'ความหมาย', 'ช่วงคะแนนตัวอย่าง'], g.levels.map(l => [l.name, l.desc, l.cond]), [2.4, 6.4, 2.6], { left: [0, 1, 2] });
    const gi = g.items.filter((_, i) => levels.some(l => i ? l > 3 : l < 4));
    table('แนวทางของ สพฐ. ตัวชี้วัด 5 ข้อ', ['ระดับชั้น', 'ข้อ', 'ตัวชี้วัด'], gi.flatMap(([n, a]) => a.map((t, i) => [i ? '' : n, i + 1, t])), [1.8, .9, 8.7], { left: [0, 2] });
    note(`ที่มา ${g.source} ${g.pages}`); g.notes.forEach(note);
    const c = E.critNames(info, kind), d = E.evalsOf(info, kind)[0]?.levels, t = (n, v) => v?.length ? `ชื่อระดับใน${n} (${v.join(' ')}) ${E.guideSame(kind, v) ? 'ตรงกับ' : 'ไม่ตรงกับ'}แนวทางของ สพฐ.` : '';
    const m = [t('ไฟล์ผลประเมิน', d), t('เกณฑ์ที่ตั้งไว้', c)].filter(Boolean); if (m.length) p(m.join(' ') + (m.some(x => /ไม่ตรง/.test(x)) ? ' รายงานไม่จับคู่ระดับให้เอง โรงเรียนต้องยืนยันว่าใช้ชุดใด' : ''));
  }
  function evalBlocks(kind, ctx) {
    const { info, year, levels, table, p, note, img, h3 } = ctx, ev = E.evalsOf(info, kind).filter(e => Object.keys(e.rows).some(l => levels.includes(+l))), K = E.KIND[kind];
    critBlocks(kind, ctx);
    if (!ev.length) return p(`สถานะ PENDING: ยังไม่มีผลการประเมิน${K.name}ของปีการศึกษานี้ รายงานจึงไม่แสดงตัวเลขและไม่สรุปผลในด้านนี้`);
    const good = e => E.goodAt(e.levels, info?.criteria?.[kind]), gn = e => `ระดับ${e.levels[good(e)]}ขึ้นไป`, nm = e => (e.item ? `${e.item}. ` : '') + E.itemName(kind, e.item, info);
    for (const t of [0, 1, 2]) {
      const list = ev.filter(e => e.term === t), a = list[0]; if (list.length < 2) continue; if (ctx.big) h3(`ภาพรวมรายข้อ ${E.TERMS[t]}`);
      const same = list.filter(e => e.levels.join() === a.levels.join());
      table(`ร้อยละของนักเรียนรายข้อ ${K.name} ${E.TERMS[t]} ปีการศึกษา ${year}`, ['รายการประเมิน', 'ฐาน (คน)', ...a.levels, ...(good(a) == null ? [] : ['ดีขึ้นไป (คน)', 'ร้อยละ'])], same.map(e => { const s = E.statOf(e, info, levels); return [nm(e) + (s.part ? '*' : ''), nf(s.base), ...s.pct.map(pc), ...(s.good == null ? [] : [nf(s.good), pc(s.goodPct)])]; }), [5.4, 1.7, ...a.levels.map(() => 1.5), ...(good(a) == null ? [] : [1.7, 1.5])], { small: 1, left: [0] });
      if (kind === 'comp') note('แสดงแยกแต่ละสมรรถนะ ไม่รวมทั้ง 5 ด้านเป็นค่าเดียว เพราะยังไม่มีหลักเกณฑ์รองรับการรวม');
    }
    let part = false;
    for (const e of ev) {
      const r = Object.entries(e.rows).filter(([l]) => levels.includes(+l)), gi = good(e), row = (n, s) => [n + (s.part ? '*' : ''), nf(s.t), ...s.c.map(nf), ...(gi == null ? [] : [nf(s.good), pc(s.goodPct)])], S = v => E.evalStat(v, gi), tot = S(r.map(x => x[1])); part ||= tot.part;
      if (ev.length < 2 && ctx.big) h3('ผลการประเมินรายชั้น', !!info?.criteria?.[kind]); if (ev.length > 1 && ctx.big) h3((e.item ? `${K.unit} ${e.item} ` : '') + E.itemName(kind, e.item, info) + (e.term ? ' ' + E.TERMS[e.term] : ''));
      table(`${E.evalTitle({ ...e, name: E.itemName(kind, e.item, info) })} ปีการศึกษา ${year}`, ['ระดับชั้น', 'จำนวนนักเรียน', ...e.levels, ...(gi == null ? [] : ['จำนวน (คน)', 'ร้อยละ'])], [...r.map(([l, v]) => row(LV(l), S([v]))), row('รวม', tot), ['ร้อยละ', '100', ...tot.pct.map(pc), ...(gi == null ? [] : [pc(tot.goodPct), ''])]], [2, 2.2, ...e.levels.map(() => 1.7), ...(gi == null ? [] : [2.1, 1.8])], { sum: 2, left: [0], ...(gi == null ? {} : { top: [['', 2], ['ระดับคุณภาพ', e.levels.length], [gn(e), 2]] }) });
      if (ctx.big && gi != null) img(columns(r.map(([l, v]) => [LV(l), S([v]).goodPct || 0]), { max: 100, h: 460 }), `ร้อยละของนักเรียนที่มีผลการประเมิน${gn(e)}`);
      if (e.src) note('ที่มา ' + e.src);
    }
    if (part) note('* ผลประเมินยังไม่ครบทุกคน ร้อยละของแถวนี้ใช้เฉพาะผู้มีผลประเมินเป็นฐาน');
    if (info?.evidence?.[kind]) note('หลักฐานประกอบระดับเอกสาร: ' + info.evidence[kind]);
  }
  // สรุป 3 ด้านเรียงข้อต่อข้อ ไม่เฉลี่ยหรือรวมข้ามข้อ
  function summaryBlocks({ info, year, levels, table, p, note }) {
    const rows = Object.keys(E.KIND).flatMap(k => { const ev = E.evalsOf(info, k); return ev.length ? ev.map(e => { const s = E.statOf(e, info, levels); return s && [E.KIND[k].name, (e.item ? e.item + '. ' : '') + E.itemName(k, e.item, info) + (s.part ? '*' : ''), E.TERMS[e.term], nf(s.base), s.good == null ? '–' : nf(s.good), pc(s.goodPct)]; }).filter(Boolean) : [[E.KIND[k].name, 'ยังไม่มีผลการประเมิน', '–', '–', '–', 'PENDING']]; });
    table(`สรุปคุณภาพผู้เรียน 3 ด้าน ระดับดีขึ้นไป ปีการศึกษา ${year}`, ['ด้าน', 'รายการประเมิน', 'รอบประเมิน', 'ฐาน (คน)', 'ดีขึ้นไป (คน)', 'ร้อยละ'], rows, [4, 4.6, 2.4, 1.6, 1.8, 1.7], { small: 1, left: [0, 1, 2] });
    note('แต่ละแถวคำนวณแยกกัน รายงานไม่นำผลต่างข้อหรือต่างด้านมาเฉลี่ยรวมเป็นค่าเดียว ระดับดีขึ้นไปนับตามชื่อระดับของตารางนั้น' + (rows.some(r => /\*$/.test(r[1])) ? ' เครื่องหมาย * คือผลยังไม่ครบทุกคน' : ''));
  }
  function compareBlocks({ info, infos, all, year, sets, levels, terms, table, p, note, h3 }) {
    const both = Object.keys(E.KIND).flatMap(k => E.evalsOf(info, k).filter(e => e.term === 1).map(a => [k, a, E.evalAt(info, k, a.item, 2)]).filter(x => x[2] && x[2].levels.join() === x[1].levels.join()));
    h3('ผลประเมินคุณภาพผู้เรียนระหว่างภาคเรียน', false);
    const cmp = (cap, A, B, rows) => table(cap, ['รายการประเมิน', 'ฐาน (คน)', 'ร้อยละ', 'ฐาน (คน)', 'ร้อยละ', 'ผลต่าง'], rows.map(([n, a, b]) => [n, nf(a.base), pc(a.goodPct), nf(b.base), pc(b.goodPct), diffPct(a.goodPct == null || b.goodPct == null ? null : b.goodPct - a.goodPct)]), [6, 1.6, 1.6, 1.6, 1.6, 1.6], { left: [0], top: [['ระดับดีขึ้นไป', 1], [A, 2], [B, 2], ['', 1]] });
    if (both.length) cmp(`เปรียบเทียบผลประเมินสองภาคเรียน ปีการศึกษา ${year}`, 'ภาคเรียนที่ 1', 'ภาคเรียนที่ 2', both.map(([k, a, b]) => [`${E.KIND[k].name} ${E.itemName(k, a.item, info)}`, E.statOf(a, info, levels), E.statOf(b, info, levels)]));
    else p('สถานะ PENDING: ยังไม่มีผลประเมินที่แยกครบทั้งสองภาคเรียน จึงเปรียบเทียบระหว่างภาคเรียนไม่ได้');
    const prev = [...new Set((all || []).map(d => d.year))].filter(y => y < year).sort().pop(); h3('ผลการประเมินระหว่างปีการศึกษา', false);
    if (!prev) return p('สถานะ PENDING: ยังไม่มีข้อมูลปีการศึกษาก่อนหน้า');
    const r = E.compare(all.filter(d => d.year === prev), sets), io = infos?.[prev];
    if (r.common.length) { const row = (y, cs) => { const s = E.sumOf(cs); return [y, nf(s.graded), pc(s.passPct), pc(s.goodPct), f2(s.mean)]; }; table(`ผลสัมฤทธิ์ปีการศึกษา ${prev} และ ${year} เฉพาะชั้นและภาคเรียนที่มีทั้งสองปี`, ['ปีการศึกษา', 'รายการผล', 'ผ่าน (ร้อยละ)', 'ระดับ 3 ขึ้นไป (ร้อยละ)', 'ค่าเฉลี่ย'], [row(prev, r.a), row(year, r.b)], [2, 2, 2, 3, 2], { left: [0] }); note(`ขอบเขต ${r.common.map(k => `ม.${k[2]} ภาคเรียนที่ ${k[0]}`).join(', ')}`); }
    const ey = Object.keys(E.KIND).flatMap(k => E.evalsOf(info, k).map(b => [k, E.evalAt(io, k, b.item, b.term), b]).filter(x => x[1] && x[1].levels.join() === x[2].levels.join()));
    if (ey.length) cmp(`เปรียบเทียบผลประเมินคุณภาพผู้เรียน ปีการศึกษา ${prev} และ ${year}`, `ปี ${prev}`, `ปี ${year}`, ey.map(([k, a, b]) => [`${E.KIND[k].name} ${E.itemName(k, b.item, info)}`, E.statOf(a, io, levels), E.statOf(b, info, levels)]));
    const no = Object.keys(E.KIND).filter(k => !ey.some(x => x[0] === k)); if (no.length) p(`สถานะ PENDING: ${no.map(k => E.KIND[k].name).join(', ')} ยังไม่มีรายการประเมินเดียวกันทั้งสองปี จึงไม่เปรียบเทียบ`);
    note('นักเรียนแต่ละปีเป็นคนละกลุ่มและมีจำนวนไม่เท่ากัน ใช้ดูแนวโน้ม ไม่ใช่พัฒนาการของนักเรียนกลุ่มเดิม');
  }
  const qaBlock = ({ q, table }) => table('การตรวจสอบก่อนออกรายงาน', ['รายการตรวจสอบ', 'สถานะ', 'รายละเอียด'], q.qa.map(x => [x.q, x.st, x.note]), [5, 2, 6], { left: [0, 1, 2] });
  const number = bl => { let n = 0; return bl.map(x => x.t === 'table' ? { ...x, cap: `ตารางที่ ${++n} ${x.cap}` } : x); };

  /* ---------- เล่มตามแบบของโรงเรียน: ส่วนนำ โครงสร้างหลักสูตร ผลสัมฤทธิ์ แล้วต่อด้วยการตรวจสอบข้อมูล ---------- */
  function school({ year, sets, info, infos, all, book }) {
    let R = 0;                              // R = หมายเลขรายงานที่บล็อกนั้นสังกัด ใช้ตัดออกเป็นรายงานเดี่ยว
    const B = []; B.push = x => Array.prototype.push.call(B, { ...x, r: R });
    const part = text => B.push({ t: 'part', text }), h2 = (text, brk) => B.push({ t: 'h2', text, brk }), p = text => B.push({ t: 'p', text }), note = text => B.push({ t: 'note', text }), img = (c, cap) => B.push({ t: 'img', ...c, cap });
    let fresh = true; const h3 = (text, brk = !fresh) => { B.push({ t: 'h3', text, brk }); fresh = false; }, sec = (text, brk = true) => { h2(text, brk); fresh = true; };
    const table = (cap, head, rows, w, o = {}) => B.push({ t: 'table', cap, head, rows, w, ...o });
    const prose = s => String(s || '').split(/\n+/).map(x => x.trim()).filter(Boolean).forEach(x => /^## /.test(x) ? B.push({ t: 'h4', text: x.slice(3) }) : /^# /.test(x) ? h2(x.slice(2)) : p(x));
    const cs = E.courses(sets), gr = E.graded(cs), hc = E.headcount(sets, info), q = E.quality(sets, info, all), iss = q.issues, tg = info?.targets || {}, tp = info?.targetPct || {};
    const levels = [...new Set(sets.map(s => s.level))].sort(), terms = [...new Set(sets.map(s => s.term))].sort(), pick = f => E.sumOf(gr.filter(f)), full = 'ชั้นมัธยมศึกษาปีที่ ';
    const scope = `${levels.length === 6 ? 'ม.1–ม.6' : levels.map(LV).join(' ')} ${terms.length === 2 ? 'ภาคเรียนที่ 1 และ 2' : 'ภาคเรียนที่ ' + terms[0]}`, files = [...new Set(sets.map(s => s.file).filter(Boolean))];
    const areas = AREA_ORDER.filter(a => gr.some(c => c.area === a)), dept = book.dept ?? 'งานวัดและประเมินผลการศึกษา';
    const ST = [[1, 'มส'], [0, 'ร'], [2, 'ขส'], [4, 'มผ']], UP = [7, 6, 5, 4, 3, 2, 1, 0], pct = (n, d) => d ? pc(n / d * 100) : '–';
    // ตารางระดับผลการเรียนแบบเล่มโรงเรียน: สถานะ (เฉพาะที่มี) แล้ว 0 ถึง 4 รวม และค่าเฉลี่ย ปิดท้ายด้วยรวมและร้อยละ
    const grades = (cap, first, list, w0, always) => {
      const tot = E.sumOf(list.flatMap(x => x.cs)), st = ST.filter(([i]) => always && i < 2 || tot.s[i]), row = (n, a) => [...n, ...st.map(([i]) => nf(a.s[i])), ...UP.map(i => nf(a.g[i])), nf(a.n), f2(a.mean)], k = first.length;
      table(cap, [...first, ...st.map(x => x[1]), ...UP.map(i => GL[i]), 'รวม', 'เฉลี่ย'], [...list.map(x => row(x.n, E.sumOf(x.cs))), row(['รวม', ...Array(k - 1).fill('')], tot), ['ร้อยละ', ...Array(k - 1).fill(''), ...st.map(([i]) => pct(tot.s[i], tot.n)), ...UP.map(i => pct(tot.g[i], tot.n)), '100', '']],
        [...w0, ...st.map(() => 1.3), ...UP.map(() => 1.5), 1.7, 1.5], { sum: 2, small: 1, left: w0.map((_, i) => i), top: [['', k], ['ระดับผลการเรียน', st.length + 8], ['', 2]] });
    };

    const ALL = [1, 2, 3, 4, 5, 6], wait = (head, text) => { B.push({ t: 'h3', text: head }); p('สถานะ PENDING: ' + text); }, ctx = { q, info, infos, all, sets, year, levels, terms, table, p, note, img, h3, big: true }, meta = (keys, base) => B.push(metaBlock(ctx, keys, base)), GBASE = 'จำนวนรายการผลการเรียนของแต่ละตาราง (ไม่ใช่จำนวนนักเรียน)';

    B.push({ t: 'front', text: 'คำนำ' });
    (book.preface || `รายงานผลสัมฤทธิ์ทางการเรียน ปีการศึกษา ${year} นี้ เป็นการจัดทำข้อมูล สถิติ ผลสัมฤทธิ์ทางการเรียนของนักเรียนจำแนกตามระดับชั้นและกลุ่มสาระการเรียนรู้ ขอบเขต ${scope} มีเนื้อหาประกอบไปด้วย 4 ส่วน ดังนี้\nส่วนที่ 1 ส่วนนำ\nส่วนที่ 2 โครงสร้างหลักสูตร\nส่วนที่ 3 ผลสัมฤทธิ์ทางการเรียนและคุณภาพผู้เรียน\nส่วนที่ 4 การตรวจสอบข้อมูลและวิธีคำนวณ\nเพื่อเป็นข้อมูลในการประชาสัมพันธ์ และการพัฒนาผู้เรียนให้เป็นไปตามมาตรฐานการเรียนรู้ในหลักสูตรแกนกลางการศึกษาขั้นพื้นฐาน พุทธศักราช 2551 (ฉบับปรับปรุง พ.ศ. 2560) ต่อไป`).split(/\n+/).forEach(x => x.trim() && p(x.trim()));
    B.push({ t: 'sign', text: book.author || '', role: book.author ? book.role || 'ผู้จัดทำ' : dept });
    B.push(metaBlock(ctx, Object.keys(E.SECT), 'ระบุไว้ใต้หัวข้อของแต่ละรายงาน'));
    B.push({ t: 'toc' });

    part('ส่วนที่ 1 ส่วนนำ');
    B.push({ t: 'mid', lines: ['หลักสูตรสถานศึกษา', book.school, 'ตามหลักสูตรแกนกลางการศึกษาขั้นพื้นฐาน พุทธศักราช 2551 (ฉบับปรับปรุง พ.ศ. 2560)'], brk: true });
    prose(book.intro || root.Intro?.part1);

    part('ส่วนที่ 2 โครงสร้างหลักสูตรสถานศึกษา');
    const n0 = B.length; prose(book.intro2 || root.Intro?.part2); if (B[n0]) B[n0].brk = true;
    R = 2; const cu = info?.curriculum || [], cn = levels.map(l => [l, new Set(cs.filter(c => c.level === l).map(c => c.code)).size]), ct = cn.reduce((s, x) => s + x[1], 0);
    h2('รายวิชาที่เปิดสอนจำแนกตามระดับชั้น'); meta(['cur'], 'จำนวนรหัสวิชาที่มีผลการเรียนในไฟล์ นับรหัสละหนึ่งครั้งต่อชั้น');
    table(`จำนวนรายวิชาที่มีผลการเรียน ปีการศึกษา ${year}`, ['ระดับชั้น', 'จำนวนรายวิชา', 'ร้อยละ'], [...cn.map(([l, n]) => [full + l, nf(n), pct(n, ct)]), ['รวม', nf(ct), '100']], [5, 3, 3], { sum: 1, left: [0] });
    let lastL = 0;
    for (const c of cu) {
      if (c.level !== lastL) { h2('โครงสร้างหลักสูตร ' + full + c.level, true); lastL = c.level; fresh = true; }
      if (c.plan) h3('แผนการเรียน ' + c.plan);
      const half = h => !h ? [{ t: '', span: 5 }] : h.head ? [{ t: h.head, span: 5, b: 1, fill: 1, mid: 1 }] : h.sum ? [{ t: h.sum, span: 2, b: 1 }, ...[0, 1, 2].map(i => ({ t: h.v[i - 3 + h.v.length] ?? '', b: 1 }))] : h.c;
      table(`โครงสร้างหลักสูตร ${LV(c.level)}${c.plan ? ' แผนการเรียน ' + c.plan : ''}`, ['รหัสวิชา', 'รายวิชาพื้นฐาน', 'นก.', 'คาบ', 'ชม.', 'รหัสวิชา', 'รายวิชาพื้นฐาน', 'นก.', 'คาบ', 'ชม.'], c.rows.map(([a, b]) => [...half(a), ...half(b)]), [1.6, 5.2, .9, .9, .9, 1.6, 5.2, .9, .9, .9], { small: 1, fit: 1, left: [0, 1, 5, 6], top: [['ภาคเรียนที่ 1', 5], ['ภาคเรียนที่ 2', 5]] });
    }
    if (cu.length) note(`ที่มาของตารางโครงสร้างหลักสูตร: ${info.curriculumSource || 'กรอกในแอป'} นก. = หน่วยกิต ชม. = ชั่วโมง`);
    ALL.filter(l => !cu.some(c => c.level === l)).forEach((l, i) => { h2('โครงสร้างหลักสูตร ' + full + l, !i); p(`สถานะ PENDING: ยังไม่มีตารางโครงสร้างหลักสูตรของชั้นนี้ ปีการศึกษา ${year}`); });

    R = 0; part('ส่วนที่ 3 ผลสัมฤทธิ์ทางการเรียนและคุณภาพผู้เรียน'); R = 3;
    sec(`3.1 ผลสัมฤทธิ์ทางการเรียนของนักเรียน ปีการศึกษา ${year}`); meta(['grade'], GBASE); note('ผลแยกตามแผนการเรียน: PENDING ไฟล์ผลการเรียนไม่ได้แยกแผนการเรียน');
    const groups = [['ระดับชั้นมัธยมศึกษาตอนต้น', c => c.level < 4], ['ระดับชั้นมัธยมศึกษาตอนปลาย', c => c.level > 3], ['ระดับชั้นมัธยมศึกษา', () => true]], noG = groups.slice(0, 2).filter(([, f]) => !gr.some(f)); if (noG.length) groups.pop();
    for (const [n, f] of groups) {
      if (!gr.some(f)) { wait(n, 'ยังไม่มีผลการเรียนของระดับนี้'); continue; }
      const list = areas.map(a => ({ n: [AREA[a]], a, cs: gr.filter(c => c.area === a && f(c)) })).filter(x => x.cs.length);
      h3(n); grades(`ผลสัมฤทธิ์ทางการเรียน${n} ปีการศึกษา ${year} จำแนกตามกลุ่มสาระการเรียนรู้`, ['กลุ่มสาระการเรียนรู้'], list, [4.6], true);
      note('รวม คือจำนวนรายการผลการเรียนทุกรายวิชาและทุกภาคเรียน นักเรียนหนึ่งคนนับมากกว่าหนึ่งครั้ง จึงไม่ใช่จำนวนนักเรียน');
      img(chart(list.map(x => [AREA[x.a], E.sumOf(x.cs).mean])), `ค่าเฉลี่ยผลการเรียน${n} จำแนกตามกลุ่มสาระการเรียนรู้`);
    }
    R = 4; sec(`3.2 สถิติผลการเรียนรายวิชา ปีการศึกษา ${year}`); meta(['grade'], 'จำนวนผู้เรียนของรายวิชาและภาคเรียนนั้น');
    const late = [];
    for (const l of ALL) for (const t of [1, 2]) {
      const v = gr.filter(c => c.level === l && c.term === t).sort((a, b) => AREA_ORDER.indexOf(a.area) - AREA_ORDER.indexOf(b.area) || (a.code < b.code ? -1 : 1)); if (!v.length) { late.push([l, t]); continue; }
      h3(`${full}${l} ภาคเรียนที่ ${t}`); grades(`สถิติผลการเรียนรายวิชา ${LV(l)} ภาคเรียนที่ ${t} ปีการศึกษา ${year}`, ['รหัส', 'รายวิชา'], v.map(c => ({ n: [c.code, c.name], cs: [c] })), [1.9, 5]);
      img(columns(v.map(c => [c.code, c.mean])), `ค่าเฉลี่ยผลการเรียนรายวิชา ${LV(l)} ภาคเรียนที่ ${t}`);
    }
    if (late.length) { h3('ชั้นและภาคเรียนที่ยังไม่มีข้อมูล', false); table(`ผลการเรียนรายวิชาที่ยังไม่มีข้อมูล ปีการศึกษา ${year}`, ['ระดับชั้น', 'ภาคเรียน', 'สถานะ'], ALL.map(l => [l, late.filter(x => x[0] === l).map(x => x[1])]).filter(x => x[1].length).map(([l, t]) => [full + l, t.join(' และ '), 'PENDING']), [5, 3, 3], { left: [0] }); }
    R = 5; sec(`3.3 สถิติผลการเรียนกลุ่มสาระการเรียนรู้ ปีการศึกษา ${year}`); meta(['grade'], GBASE);
    for (const a of areas) {
      const list = levels.flatMap(l => terms.map(t => ({ n: [`${full}${l} (${t})`], k: `${LV(l)} (${t})`, cs: gr.filter(c => c.area === a && c.level === l && c.term === t) }))).filter(x => x.cs.length);
      h3(AREA[a]); grades(`สถิติผลการเรียน${AREA[a]} ปีการศึกษา ${year} จำแนกตามระดับชั้น`, ['ระดับชั้น (ภาคเรียน)'], list, [5]);
      img(columns(list.map(x => [x.k, E.sumOf(x.cs).mean])), `ค่าเฉลี่ยผลการเรียน${AREA[a]} จำแนกตามระดับชั้น`);
    }
    let k = 3;
    for (const kind of ['attr', 'comp', 'read']) { R = k + 3; sec(`3.${++k} ผลการประเมิน${E.KIND[kind].name} ปีการศึกษา ${year}`); meta([kind], EVAL_BASE); evalBlocks(kind, ctx); }
    R = 9;
    sec(`3.${++k} สรุปคุณภาพผู้เรียน`); meta(['grade', 'attr', 'comp', 'read', 'crit'], 'ผลสัมฤทธิ์ใช้จำนวนรายการผลการเรียน ผลประเมินใช้จำนวนนักเรียนตามตารางประเมิน');
    h3('ผลการประเมินคุณภาพผู้เรียน 3 ด้าน'); summaryBlocks(ctx);
    const byL = levels.map(l => [l, pick(c => c.level === l)]).filter(x => x[1].graded), tot = E.sumOf(gr);
    h3('สรุปผลสัมฤทธิ์ทางการเรียนรายระดับชั้น');
    table(`สรุปผลสัมฤทธิ์ทางการเรียน ปีการศึกษา ${year}`, ['ระดับชั้น', 'รายการวิชา', 'รายการผล', 'ระดับ 3 ขึ้นไป (ร้อยละ)', 'ค่าเฉลี่ย'], [...byL.map(([l, a]) => [full + l, nf(a.courses), nf(a.graded), pc(a.goodPct), f2(a.mean)]), ['รวม', nf(tot.courses), nf(tot.graded), pc(tot.goodPct), f2(tot.mean)]], [4, 2, 2, 3, 2], { sum: 1, left: [0] });
    if (byL.length > 1) {
      const s = [...byL].sort((a, b) => b[1].mean - a[1].mean), z = s[s.length - 1];
      p(`ผลการเรียนเฉลี่ยของนักเรียน ${scope} ปีการศึกษา ${year} เท่ากับ ${f2(tot.mean)} ระดับชั้นที่มีค่าเฉลี่ยสูงสุด คือ ${full}${s[0][0]} (${f2(s[0][1].mean)}) และต่ำสุด คือ ${full}${z[0]} (${f2(z[1].mean)})`);
      img(columns(byL.map(([l, a]) => [LV(l), a.mean])), 'ค่าเฉลี่ยผลการเรียนรายระดับชั้น');
    }
    const ta = areas.filter(a => tg[a]);
    if (ta.length) {
      h3('ผลการเรียนเฉลี่ยเทียบกับค่าเป้าหมายที่สถานศึกษากำหนด');
      const sg = x => (x > .004999 ? '+' : x < -.004999 ? '−' : '') + f2(Math.abs(x)), R = ta.map(a => { const x = pick(c => c.area === a), hit = x.g.reduce((s, n, i) => s + (E.GP[i] >= tg[a] ? n : 0), 0) / x.graded * 100; return { a, x, hit }; }), low = R.filter(r => r.x.mean < tg[r.a]), lp = R.filter(r => tp[r.a] && r.hit < tp[r.a]);
      table(`ผลการเรียนเฉลี่ยเทียบกับค่าเป้าหมาย ปีการศึกษา ${year}`, ['กลุ่มสาระการเรียนรู้', 'ค่าเฉลี่ย', 'เป้าหมาย', 'ผลต่าง', 'ได้ถึงระดับเป้าหมาย', 'เป้าหมาย', 'ผลต่าง'], R.map(r => [AREA[r.a], f2(r.x.mean), f2(tg[r.a]), sg(r.x.mean - tg[r.a]), pc(r.hit), tp[r.a] ? f2(tp[r.a]) : '–', tp[r.a] ? sg(r.hit - tp[r.a]) : '–']), [5, 1.6, 1.6, 1.6, 2.4, 1.6, 1.6], { left: [0], top: [['', 1], ['ผลการเรียน (0–4)', 3], ['ร้อยละของรายการผลการเรียน', 3]] });
      note('ได้ถึงระดับเป้าหมาย = จำนวนผลการเรียนที่ได้ตั้งแต่ระดับเป้าหมายขึ้นไป ÷ จำนวนผู้มีผล 0–4 × 100 เทียบร้อยละกับร้อยละ การตีความเป้าหมายร้อยละเช่นนี้เป็นข้อสันนิษฐาน โปรดยืนยันกับประกาศของโรงเรียน');
      p((low.length ? `กลุ่มสาระที่ค่าเฉลี่ยต่ำกว่าเป้าหมาย ได้แก่ ${low.map(r => AREA[r.a]).join(', ')}` : `ทั้ง ${R.length} กลุ่มสาระมีค่าเฉลี่ยถึงเป้าหมาย`) + (Object.keys(tp).length ? lp.length ? ` ส่วนกลุ่มสาระที่ร้อยละต่ำกว่าเป้าหมาย ได้แก่ ${lp.map(r => AREA[r.a]).join(', ')}` : ' และมีร้อยละถึงเป้าหมายทุกกลุ่ม' : ''));
      img(chart(R.map(r => [AREA[r.a], r.x.mean, tg[r.a]])), 'ค่าเฉลี่ยผลการเรียนรายกลุ่มสาระ เส้นแดงคือค่าเป้าหมาย');
    }
    h3('ผลการเรียน 0 ร และ มส');
    const bad = (cap, first, list) => { const c = f => terms.flatMap(t => { const x = pick(q => q.term === t && f(q)); return [x.g[7], x.s[0], x.s[1]].map(n => n ? nf(n) : '–'); }); table(cap, [first, ...terms.flatMap(() => ['0', 'ร', 'มส'])], [...list.map(([n, f]) => [n, ...c(f)]), ['รวม', ...c(() => true)]], [5, ...terms.flatMap(() => [1.5, 1.5, 1.5])], { sum: 1, left: [0], top: [['', 1], ...terms.map(t => ['ภาคเรียนที่ ' + t, 3])] }); };
    bad(`ผลการเรียน 0 ร มส จำแนกตามระดับชั้น ปีการศึกษา ${year}`, 'ระดับชั้น', levels.map(l => [full + l, c => c.level === l]));
    bad(`ผลการเรียน 0 ร มส จำแนกตามกลุ่มสาระการเรียนรู้ ปีการศึกษา ${year}`, 'กลุ่มสาระการเรียนรู้', areas.map(a => [AREA[a], c => c.area === a]));
    note('นับเป็นรายการผลการเรียน นักเรียนหนึ่งคนอาจมีหลายรายการ');

    R = 10; sec(`3.${++k} การเปรียบเทียบผลการประเมินระหว่างภาคเรียนและปีการศึกษา`); meta(['grade', 'attr', 'comp', 'read'], 'ผลสัมฤทธิ์ใช้จำนวนรายการผลการเรียน ผลประเมินใช้จำนวนนักเรียนของภาคเรียนหรือปีนั้น');
    if (terms.length === 2) { h3('ผลสัมฤทธิ์เปรียบเทียบสองภาคเรียน'); byTerm({ gr, levels, year, table, note, name: LV }); }
    compareBlocks(ctx);

    R = 0; part('ส่วนที่ 4 การตรวจสอบข้อมูลและวิธีคำนวณ'); R = 1;
    h2('4.1 แหล่งข้อมูลและจำนวนนักเรียน', true); meta(['pop'], 'จำนวนนักเรียนรวมของแต่ละภาคเรียน');
    p(`ผลการเรียน: ${files.join(', ') || 'กรอกในแอป'} ขอบเขต ${scope} รวม ${nf(gr.length)} รายการวิชา ${nf(tot.graded)} รายการผลการเรียน`);
    headcounts({ hc, levels, terms, year, table, note, p });
    const share = [...terms, 'y'].filter(t => levels.every(l => hc[l]?.[t])), tt = t => levels.reduce((s, l) => s + hc[l][t].t, 0);
    if (share.length) table(`สัดส่วนนักเรียนรายชั้น ปีการศึกษา ${year}`, ['ระดับชั้น', ...share.flatMap(() => ['คน', 'ร้อยละ'])], [...levels.map(l => [LV(l), ...share.flatMap(t => [nf(hc[l][t].t) + (hc[l][t].est ? '*' : ''), pct(hc[l][t].t, tt(t))])]), ['รวม', ...share.flatMap(t => [nf(tt(t)), '100'])]], [2.4, ...share.flatMap(() => [2, 2])], { sum: 1, left: [0], top: [['', 1], ...share.map(t => [t === 'y' ? 'ยอดทั้งปีในไฟล์' : 'ภาคเรียนที่ ' + t, 2])] });
    p('วันอ้างอิงของจำนวนนักเรียน: ' + terms.map(t => `ภาคเรียนที่ ${t} ${info?.refDate?.[t] ? 'ณ วันที่ ' + thDate(info.refDate[t]) : 'PENDING ยังไม่ระบุ'}`).join(' '));
    R = 0; h2('4.2 วิธีคำนวณ');
    B.push({ t: 'ul', items: ['ค่าเฉลี่ย = ผลรวมของ (ระดับผลการเรียน × จำนวนผู้เรียนในระดับนั้น) ÷ จำนวนผู้มีผล 0–4 ไม่รวม ร มส ขส และ มผ', ...(terms.length === 2 ? [TERM_RULE] : []), 'ร้อยละในตารางระดับผลการเรียน = จำนวนในช่องนั้น ÷ จำนวนรายการทั้งหมดของตาราง × 100', 'กิจกรรมพัฒนาผู้เรียนที่ตัดสินเป็น ผ/มผ ไม่นำมารวมในค่าเฉลี่ย', 'ค่าเฉลี่ยในเล่มคำนวณใหม่จากจำนวนผู้เรียนทุกช่อง คำนวณจากค่าจริงก่อนแล้วจึงปัดเป็นทศนิยมสองตำแหน่ง'] });
    h2('4.3 การตรวจสอบก่อนออกรายงาน', true); qaBlock(ctx);
    const has = x => x ? 'มีข้อมูล' : 'PENDING', ek = k => l => has(E.evalsOf(info, k).some(e => e.rows[l]));
    table(`ความครบถ้วนของข้อมูลรายชั้น ปีการศึกษา ${year}`, ['ระดับชั้น', 'โครงสร้าง หลักสูตร', 'ผลการเรียน ภาค 1', 'ผลการเรียน ภาค 2', 'คุณลักษณะ', 'สมรรถนะ', 'อ่าน คิด เขียน'], ALL.map(l => [LV(l), has(cu.some(c => c.level === l)), ...[1, 2].map(t => has(gr.some(c => c.level === l && c.term === t))), ...['attr', 'comp', 'read'].map(k => ek(k)(l))]), [1.6, 2, 2, 2, 2, 2, 2], { small: 1, left: [0] });
    note('“มีข้อมูล” หมายถึงมีข้อมูลอย่างน้อยหนึ่งรายการ ไม่ได้แปลว่าผ่านการตรวจสอบแล้ว');
    h2('4.4 รายการที่ต้องตรวจสอบ', true);
    const cnt = v => iss.filter(i => i.sev === v).length, ir = issueRows(iss);
    p(`การตรวจสอบอัตโนมัติพบ ${iss.length} รายการ แบ่งเป็นระดับ 1 ร้ายแรง ${cnt(1)} รายการ ระดับ 2 ควรตรวจสอบ ${cnt(2)} รายการ และระดับ 3 การนำเสนอ ${cnt(3)} รายการ ตัวเลขต้นฉบับทั้งหมดคงไว้ตามเดิม ไม่มีการแก้ไข`);
    if (ir.merged) note('รายการผลรวมไม่เท่ากับยอดผู้เรียนรวมไว้แถวเดียวต่อหนึ่งตาราง');
    if (iss.length) table('ข้อมูลเดิม ข้อมูลที่คำนวณได้ และแนวทางตรวจสอบ', ISS[0], ir.rows, ISS[1], ISS[2]);
    return { blocks: B, year, scope, means: areas.map(a => pick(c => c.area === a).mean), issues: iss.length, tpl: 'school', dept, q };
  }

  // rep = 1–10 ตัดเฉพาะรายงานนั้นจากเล่มเดียวกัน ตัวเลขจึงตรงกับเล่มเต็มเสมอ
  function build(o) {
    const n = o.rep || 0, b = n || (o.book.tpl || 'school') === 'school' ? school(o) : analysis(o); b.title = 'รายงานผลสัมฤทธิ์ทางการเรียน';
    if (n) {
      b.title = REPORTS[n]; let first = true; const only = b.blocks.filter(x => x.r === n).map(x => { const y = { ...x, text: x.t === 'h2' ? x.text.replace(/^\d+\.\d+\s+/, '') : x.text, brk: x.brk && !first && !(x.t === 'h3' && n > 5 && n < 9) }; if (x.t === 'h2') first = false; return y; });
      const extra = []; qaBlock({ q: b.q, table: (cap, head, rows, w, k) => extra.push({ t: 'table', cap, head, rows, w, ...k }) }); b.blocks = [{ t: 'h1', text: `${REPORTS[n]} ปีการศึกษา ${b.year}` }, ...only, ...extra];
    }
    b.blocks = number(b.blocks); return b;
  }
  function analysis({ year, term, sets, info, infos, all, book }) {
    const B = [], h1 = (text) => B.push({ t: 'h1', text }), h2 = text => B.push({ t: 'h2', text }), p = text => B.push({ t: 'p', text }), ul = items => items.length && B.push({ t: 'ul', items });
    const table = (cap, head, rows, w, o = {}) => B.push({ t: 'table', cap, head, rows, w, ...o });
    const note = text => B.push({ t: 'note', text }), img = (c, cap) => B.push({ t: 'img', ...c, cap });
    const cs = E.courses(sets), gr = E.graded(cs), tot = E.sumOf(gr), hc = E.headcount(sets, info), q0 = E.quality(sets, info, all), iss = q0.issues, tg = info?.targets || {};
    const levels = [...new Set(sets.map(s => s.level))].sort(), terms = [...new Set(sets.map(s => s.term))].sort(), full = levels.length === 6 && terms.length === 2;
    const lvText = levels.length === 6 ? 'ม.1–ม.6' : levels.map(LV).join(' '), scope = `${lvText} ${terms.length === 2 ? 'ภาคเรียนที่ 1 และ 2' : 'ภาคเรียนที่ ' + terms[0]}`;
    const byL = levels.map(l => [l, E.sumOf(gr.filter(c => c.level === l))]).filter(x => x[1].graded), byA = AREA_ORDER.map(a => [a, E.sumOf(gr.filter(c => c.area === a))]).filter(x => x[1].graded);
    const files = [...new Set(sets.map(s => s.file).filter(Boolean))];

    B.push({ t: 'front', text: 'คำนำ' });
    (book.preface || defaultPreface(book.school, year, scope)).split(/\n+/).forEach(x => x.trim() && p(x.trim()));
    B.push({ t: 'sign', text: book.author || '', role: book.role || 'ผู้จัดทำ' });
    const ctx = { q: q0, info, infos, all, sets, year, levels, terms, table, p, note, img, h3: h2 }; B.push(metaBlock(ctx, Object.keys(E.SECT), 'ระบุไว้ในส่วนที่ 1.3 และใต้ตาราง'));
    B.push({ t: 'toc' });

    h1('ส่วนที่ 1 ข้อมูลพื้นฐาน');
    h2('1.1 ขอบเขตของรายงาน');
    p(`รายงานฉบับนี้วิเคราะห์ผลสัมฤทธิ์ทางการเรียนของ${book.school} ปีการศึกษา ${year} จากข้อมูล ${scope} รวม ${nf(gr.length)} รายการวิชาต่อภาคเรียน คิดเป็นรายการผลการเรียน ${nf(tot.graded)} รายการ`);
    if (!full) p('ข้อมูลที่นำเข้ายังไม่ครบทุกระดับชั้นหรือทุกภาคเรียน ข้อสรุปในรายงานจึงใช้ได้เฉพาะขอบเขตที่ระบุ ไม่ใช่ภาพรวมของทั้งโรงเรียนตลอดปีการศึกษา');
    if (files.length) p(`แหล่งข้อมูล: ${files.join(', ')}`);
    h2('1.2 จำนวนนักเรียน');
    headcounts({ hc, levels, terms, year, table, note, p });
    h2('1.3 วิธีคำนวณ');
    ul(['ร้อยละผ่าน = จำนวนผู้ได้ระดับผลการเรียน 1 ขึ้นไป ÷ จำนวนรายการผลการเรียนและสถานะทั้งหมดที่รายงาน × 100', 'ร้อยละระดับ 3 ขึ้นไป = จำนวนผู้ได้ระดับ 3, 3.5 และ 4 ÷ จำนวนผู้มีผล 0–4 × 100', 'ค่าเฉลี่ย = ผลรวมของ (ระดับผลการเรียน × จำนวนผู้เรียนในระดับนั้น) ÷ จำนวนผู้มีผล 0–4 โดยไม่รวม ร มส ขส และ มผ', 'กิจกรรมพัฒนาผู้เรียนที่ตัดสินเป็น ผ/มผ ไม่นำมารวมในค่าเฉลี่ย', ...(terms.length === 2 ? [TERM_RULE] : []), 'คำนวณจากค่าจริงก่อน แล้วจึงปัดเป็นทศนิยมสองตำแหน่ง']);
    note('รายการผลการเรียนนับนักเรียนคนเดิมซ้ำเมื่อเรียนหลายวิชา จึงไม่ใช่จำนวนนักเรียน');

    h1('ส่วนที่ 2 ผลการเรียนรายวิชา');
    if (gr.length) {
      const by = f => [...gr].sort(f), mx = by((a, b) => b.n - a.n)[0], mn = by((a, b) => a.n - b.n)[0], z = by((a, b) => b.g[7] - a.g[7])[0], q = by((a, b) => SP(b) - SP(a))[0], lp = by((a, b) => a.passPct - b.passPct)[0];
      const nm = c => `${c.code} ${c.name} (${LV(c.level)} ภาคเรียนที่ ${c.term})`;
      h2('2.1 ภาพรวมรายวิชา');
      const tie = (c, f) => { const n = gr.filter(x => f(x) === f(c)).length; return n > 1 ? ` (เท่ากัน ${n} รายการวิชา)` : ''; };
      ul([...(mx.n === mn.n ? [`ทุกรายวิชามีผู้เรียนเท่ากัน ${mx.n} คน`] : [`รายวิชาที่มีผู้เรียนมากที่สุด คือ ${nm(mx)} จำนวน ${mx.n} คน${tie(mx, c => c.n)}`, `รายวิชาที่มีผู้เรียนน้อยที่สุด คือ ${nm(mn)} จำนวน ${mn.n} คน${tie(mn, c => c.n)}`]),
        lp.passPct < 100 ? `อัตราการผ่านต่ำที่สุด คือ ${nm(lp)} ร้อยละ ${pc(lp.passPct)}${tie(lp, c => pc(c.passPct))}` : 'ทุกรายวิชามีอัตราการผ่านร้อยละ 100', z.g[7] ? `มีผลการเรียน 0 มากที่สุด คือ ${nm(z)} จำนวน ${z.g[7]} คน${tie(z, c => c.g[7])}` : 'ไม่พบผลการเรียน 0 ในข้อมูลที่นำเข้า', SP(q) ? `มีสถานะ ร มส ขส หรือ มผ มากที่สุด คือ ${nm(q)} จำนวน ${SP(q)} คน${tie(q, SP)}` : 'ไม่พบสถานะ ร มส ขส หรือ มผ ในรายวิชาที่ตัดสินเป็นระดับผลการเรียน']);
      let k = 1; const anySp = gr.some(c => SP(c));
      for (const l of levels) for (const t of terms) {
        const v = gr.filter(c => c.level === l && c.term === t).sort((a, b) => AREA_ORDER.indexOf(a.area) - AREA_ORDER.indexOf(b.area) || (a.code < b.code ? -1 : 1)); if (!v.length) continue;
        h2(`2.${++k} ชั้นมัธยมศึกษาปีที่ ${l} ภาคเรียนที่ ${t}`); const a = E.sumOf(v), cell = c => [nf(c.n), ...c.g.map(nf), ...(anySp ? [nf(SP(c))] : []), pc(c.passPct), f2(c.mean)];
        table(`ผลการเรียนรายวิชา ${LV(l)} ภาคเรียนที่ ${t} ปีการศึกษา ${year}`, ['รหัส', 'รายวิชา', 'ผู้เรียน', ...GL, ...(anySp ? ['อื่น ๆ'] : []), 'ผ่าน %', 'เฉลี่ย'], [...v.map(c => [c.code, c.name, ...cell(c)]), ['รวม', `${v.length} รายวิชา`, ...cell(a)]], [2, 4.3, 1.6, ...Array(8).fill(1.42), ...(anySp ? [1.4] : []), 1.9, 1.5], { sum: 1, small: 1, left: [0, 1] });
      }
      if (anySp) note('คอลัมน์ “อื่น ๆ” คือผลรวมของ ร มส ขส และ มผ');
      const act = cs.filter(c => c.act);
      if (act.length) { h2(`2.${++k} กิจกรรมพัฒนาผู้เรียน`); table('ผลการประเมินกิจกรรมพัฒนาผู้เรียน', ['รหัส', 'กิจกรรม', 'ชั้น', 'ภาคเรียน', 'ผู้เรียน', 'ผ', 'มผ', 'ผ่าน %'], act.map(c => [c.code, c.name, LV(c.level), c.term, nf(c.n), nf(c.s[3]), nf(c.s[4]), pc(c.passPct)]), [2, 5, 1.2, 1.6, 1.6, 1.4, 1.4, 1.8], { left: [0, 1] }); }
    }

    h1('ส่วนที่ 3 ผลสัมฤทธิ์รายระดับชั้น');
    const sumHead = x => [x, 'รายการวิชา', 'รายการผล', 'ระดับ 3 ขึ้นไป %', 'ผ่าน %', 'ค่าเฉลี่ย'], sumRow = (n, a) => [n, nf(a.courses), nf(a.graded), pc(a.goodPct), pc(a.passPct), f2(a.mean)];
    h2('3.1 เปรียบเทียบระดับชั้น');
    const lo = E.sumOf(gr.filter(c => c.level < 4)), up = E.sumOf(gr.filter(c => c.level > 3)), lr = byL.map(([l, a]) => sumRow(LV(l), a));
    if (lo.graded && up.graded) lr.push(sumRow('ม.ต้น (ม.1–3)', lo), sumRow('ม.ปลาย (ม.4–6)', up));
    table('ผลสัมฤทธิ์รายระดับชั้น', sumHead('ระดับชั้น'), [...lr, sumRow('รวม', tot)], [3, 2, 2, 2.4, 2, 2], { sum: 1, left: [0] });
    note('คอลัมน์ผ่าน % ใช้รายการผลและสถานะทั้งหมดเป็นตัวหาร คอลัมน์อื่นใช้ผู้มีผล 0–4');
    if (byL.length > 1) {
      img(chart(byL.map(([l, a]) => ['มัธยมศึกษาปีที่ ' + l, a.mean])), 'ค่าเฉลี่ยผลการเรียนรายระดับชั้น (เต็ม 4.00)');
      const s = [...byL].sort((a, b) => b[1].mean - a[1].mean), A = s[0], Z = s[s.length - 1];
      p(`ระดับชั้นที่มีค่าเฉลี่ยสูงสุด คือ ${LV(A[0])} (${f2(A[1].mean)}) และต่ำสุด คือ ${LV(Z[0])} (${f2(Z[1].mean)}) ต่างกัน ${f2(A[1].mean - Z[1].mean)}`);
      ul([[1, 2], [2, 3], [4, 5], [5, 6]].map(([a, b]) => { const x = byL.find(q => q[0] === a), y = byL.find(q => q[0] === b); if (!x || !y) return; const d = y[1].mean - x[1].mean; return `${LV(a)} กับ ${LV(b)}: ค่าเฉลี่ย ${f2(x[1].mean)} และ ${f2(y[1].mean)} ${Math.abs(d) < .005 ? 'เท่ากัน' : `${LV(b)} ${d > 0 ? 'สูงกว่า' : 'ต่ำกว่า'} ${f2(Math.abs(d))}`}`; }).filter(Boolean).concat(lo.graded && up.graded ? [`มัธยมศึกษาตอนต้นกับตอนปลาย: ค่าเฉลี่ย ${f2(lo.mean)} และ ${f2(up.mean)} ต่างกัน ${f2(Math.abs(lo.mean - up.mean))}`] : []));
    }
    if (terms.length === 2) byTerm({ gr, levels, year, table, note, name: LV });
    const rm = sets.filter(d => d.kind === 'rooms');
    rm.forEach((d, i) => { const r = E.rooms(d); if (r.length < 2) return; if (!i) h2('3.2 ผลสัมฤทธิ์รายห้องเรียน'); table(`ผลสัมฤทธิ์รายห้อง ${LV(d.level)} ภาคเรียนที่ ${d.term}`, ['ห้อง', 'นักเรียน', 'รายการผล', 'ระดับ 3 ขึ้นไป %', 'ผ่าน %', 'ค่าเฉลี่ย'], r.map(x => [`${LV(d.level)}/${x.room}`, nf(x.count), nf(x.graded), pc(x.goodPct), pc(x.passPct), f2(x.mean)]), [2, 2, 2, 2.4, 2, 2], { left: [0] }); });
    let kq = rm.length ? 2 : 1;
    for (const k in E.KIND) { h2(`3.${++kq} ผลการประเมิน${E.KIND[k].name}`); evalBlocks(k, ctx); }
    h2(`3.${++kq} สรุปและเปรียบเทียบคุณภาพผู้เรียน`); summaryBlocks(ctx); compareBlocks(ctx); note('ร้อยละของผลประเมินใช้ฐาน: ' + EVAL_BASE);

    h1('ส่วนที่ 4 ผลสัมฤทธิ์รายกลุ่มสาระการเรียนรู้');
    table('ผลสัมฤทธิ์รายกลุ่มสาระการเรียนรู้', ['กลุ่มสาระการเรียนรู้', 'รายการวิชา', 'ผู้เรียนรวมตามรายวิชา', 'ผู้ผ่าน', 'ผ่าน %', 'ระดับ 3 ขึ้นไป %', 'ค่าเฉลี่ย', 'เป้าหมาย'], [...byA.map(([a, x]) => [AREA[a], nf(x.courses), nf(x.n), nf(x.pass), pc(x.passPct), pc(x.goodPct), f2(x.mean), tg[a] ? f2(tg[a]) : '–']), ['รวม', nf(tot.courses), nf(tot.n), nf(tot.pass), pc(tot.passPct), pc(tot.goodPct), f2(tot.mean), '']], [4.6, 1.6, 2, 1.7, 1.7, 1.9, 1.6, 1.7], { sum: 1, left: [0] });
    note('ผู้เรียนรวมตามรายวิชานับนักเรียนคนเดิมซ้ำเมื่อเรียนหลายวิชา');
    if (byA.length) {
      img(chart(byA.map(([a, x]) => [AREA[a], x.mean, tg[a] || null])), 'ค่าเฉลี่ยผลการเรียนรายกลุ่มสาระ (เต็ม 4.00)' + (Object.keys(tg).length ? ' เส้นแดงคือค่าเป้าหมาย' : ''));
      const t = byA.filter(([a]) => tg[a]), miss = t.filter(([a, x]) => x.mean < tg[a]);
      if (t.length) p(miss.length ? `กลุ่มสาระที่ค่าเฉลี่ยต่ำกว่าเป้าหมาย ได้แก่ ${miss.map(([a, x]) => `${AREA[a]} (${f2(x.mean)} เป้าหมาย ${f2(tg[a])})`).join(', ')}` : `ทุกกลุ่มสาระที่กำหนดเป้าหมายไว้ ${t.length} กลุ่ม มีค่าเฉลี่ยถึงเป้าหมาย`);
    }

    h1('ส่วนที่ 5 รายการที่ต้องตรวจสอบ');
    const n = s => iss.filter(i => i.sev === s).length; qaBlock(ctx);
    p(`การตรวจสอบอัตโนมัติพบ ${iss.length} รายการ แบ่งเป็นระดับ 1 ร้ายแรง ${n(1)} รายการ ระดับ 2 ควรตรวจสอบ ${n(2)} รายการ และระดับ 3 การนำเสนอ ${n(3)} รายการ ตัวเลขต้นฉบับทั้งหมดคงไว้ตามเดิม ไม่มีการแก้ไข`);
    const ir = issueRows(iss);
    if (ir.merged) note('รายการผลรวมไม่เท่ากับยอดผู้เรียนรวมไว้แถวเดียวต่อหนึ่งตาราง');
    if (iss.length) table('ข้อมูลเดิม ข้อมูลที่คำนวณได้ และแนวทางตรวจสอบ', ISS[0], ir.rows, ISS[1], ISS[2]);

    h1('ส่วนที่ 6 สรุปผลเชิงวิชาการ');
    if (tot.graded) {
      if (q0.st !== 'PASS') p(`คำเตือน: สถานะข้อมูลคือ ${stText(q0.st)} ข้อสรุปต่อไปนี้คำนวณจากข้อมูลที่ยังไม่ผ่านการตรวจสอบครบถ้วน`);
      p(`ผลสัมฤทธิ์ทางการเรียนของนักเรียน ${scope} ปีการศึกษา ${year} มีค่าเฉลี่ย ${f2(tot.mean)} จากคะแนนเต็ม 4.00 โดยร้อยละ ${pc(tot.goodPct)} ของรายการผลการเรียนอยู่ในระดับ 3 ขึ้นไป และร้อยละ ${pc(tot.passPct)} ผ่านเกณฑ์ระดับ 1 ขึ้นไป`);
      const s = [...byA].sort((a, b) => b[1].mean - a[1].mean), big = gr.filter(c => c.graded >= 20).sort((a, b) => a.mean - b.mean), bad = E.sumOf(gr);
      h2('6.1 จุดเด่น');
      ul([s.length > 1 && `กลุ่มสาระที่มีค่าเฉลี่ยสูงสุดสามอันดับแรก ได้แก่ ${s.slice(0, 3).map(([a, x]) => `${AREA[a]} (${f2(x.mean)})`).join(', ')}`, `ผลการเรียนระดับ 4 คิดเป็นร้อยละ ${pc(tot.g[0] / tot.graded * 100)} ของรายการผลการเรียน`].filter(Boolean));
      h2('6.2 ประเด็นที่ควรพัฒนา');
      ul([s.length > 3 && `กลุ่มสาระที่มีค่าเฉลี่ยต่ำสุด ได้แก่ ${s.slice(-2).reverse().map(([a, x]) => `${AREA[a]} (${f2(x.mean)})`).join(', ')}`,
        big.length > 5 && `รายวิชาที่มีค่าเฉลี่ยต่ำสุดห้าอันดับ (ผู้เรียน 20 คนขึ้นไป) ได้แก่ ${big.slice(0, 5).map(c => `${c.code} ${c.name} ${LV(c.level)} (${f2(c.mean)})`).join(', ')}`,
        bad.g[7] + bad.special > 0 && `มีผลการเรียน 0 จำนวน ${nf(bad.g[7])} รายการ และสถานะ ร มส ขส มผ ${nf(bad.special)} รายการ ที่ควรติดตาม`].filter(Boolean));
      h2('6.3 ข้อเสนอแนะ');
      ul([n(1) > 0 && `แก้ไขหรือยืนยันรายการระดับ 1 ในส่วนที่ 5 จำนวน ${n(1)} รายการ ก่อนนำตัวเลขไปเผยแพร่`, 'ให้กลุ่มสาระที่ค่าเฉลี่ยต่ำพิจารณารายวิชาและห้องเรียนที่เป็นสาเหตุ โดยใช้ตารางในส่วนที่ 2 และ 3', !full && 'นำเข้าข้อมูลชั้นและภาคเรียนที่ยังขาด เพื่อสรุปผลระดับโรงเรียนตลอดปีการศึกษา'].filter(Boolean));
    }
    return { blocks: B, year, scope, means: byA.map(x => x[1].mean), issues: iss.length, q: q0 };
  }
  const defaultPreface = (school, year, scope) => `รายงานผลสัมฤทธิ์ทางการเรียน ปีการศึกษา ${year} ฉบับนี้จัดทำขึ้นเพื่อรวบรวม ตรวจสอบ และวิเคราะห์ผลการเรียนของนักเรียน${school} ขอบเขต ${scope || ''}\nเนื้อหาประกอบด้วยข้อมูลพื้นฐาน ผลการเรียนรายวิชา ผลสัมฤทธิ์รายระดับชั้นและรายกลุ่มสาระการเรียนรู้ รายการที่ต้องตรวจสอบ และข้อสรุปเชิงวิชาการ โดยแสดงวิธีคำนวณและตัวหารไว้เพื่อให้ตรวจสอบย้อนกลับได้\nหวังเป็นอย่างยิ่งว่ารายงานฉบับนี้จะเป็นประโยชน์ต่อการวางแผนพัฒนาการจัดการเรียนรู้และการประกันคุณภาพภายในของสถานศึกษา`;

  /* ---------- หน้าจอ ---------- */
  const spread = r => { let i = 0; return r.map(q => { const c = cell(q), a = [c, i]; i += c.span || 1; return a; }); };   // [ช่อง, คอลัมน์เริ่ม]
  const cell = c => c && typeof c === 'object' ? c : { t: c }, isSum = (x, j) => !!x.sum && j >= x.rows.length - x.sum;
  function html(b, esc) {
    return b.blocks.map(x => ({
      front: () => `<h3 class="bh">${esc(x.text)}</h3>`, toc: () => `<h3 class="bh">สารบัญ</h3><ol class="toc">${b.blocks.filter(q => q.t === 'h1' || q.t === 'part').map(q => `<li>${esc(q.text)}</li>`).join('')}</ol>`,
      part: () => `<h3 class="bh pt">${esc(x.text)}</h3>`, meta: () => `<p class="meta st-${x.st}">${esc(x.text).replace(/\n/g, '<br>')}</p>`, mid: () => `<p style="text-align:center"><b>${x.lines.map(esc).join('<br>')}</b></p>`, h3: () => `<h4>${esc(x.text)}</h4>`, h4: () => `<p><b>${esc(x.text)}</b></p>`,
      h1: () => `<h3 class="bh">${esc(x.text)}</h3>`, h2: () => `<h4>${esc(x.text)}</h4>`, p: () => `<p>${esc(x.text)}</p>`, note: () => `<p class="note">หมายเหตุ ${esc(x.text)}</p>`,
      sign: () => `<p class="sign">${esc(x.text)}<br>${esc(x.role)}</p>`, ul: () => `<ul>${x.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`,
      img: () => `<figure><img src="${x.url}" alt="${esc(x.cap)}"><figcaption>${esc(x.cap)}</figcaption></figure>`,
      table: () => `<p class="cap">${esc(x.cap)}</p><div class="scroll"><table class="bt"><thead>${x.top ? `<tr>${x.top.map(([t, n]) => `<th colspan="${n}" style="text-align:center">${esc(t)}</th>`).join('')}</tr>` : ''}<tr>${x.head.map((h, i) => `<th class="${x.left?.includes(i) ? 'l' : ''}">${esc(h)}</th>`).join('')}</tr></thead><tbody>${x.rows.map((r, j) => `<tr class="${isSum(x, j) ? 'sum' : ''}">${spread(r).map(([c, i]) => `<td class="${x.left?.includes(i) ? 'l' : ''}"${c.span ? ` colspan="${c.span}"` : ''}${c.mid ? ' style="text-align:center"' : ''}>${c.b ? `<b>${esc(c.t)}</b>` : esc(c.t)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
    })[x.t]()).join('');
  }

  /* ---------- PDF ---------- */
  const META = { PASS: '#e6f3ec', WARNING: '#fff1d6', ERROR: '#fde4de', PENDING: '#e8edf5' };
  const seg = 'Segmenter' in Intl ? new Intl.Segmenter('th', { granularity: 'word' }) : null, TH = /[\u0e00-\u0e7f]/;
  // แทรกจุดตัดคำไทยเพื่อให้ PDF ขึ้นบรรทัดใหม่ตรงคำ
  const br = s => { s = String(s ?? ''); if (!seg || !TH.test(s)) return s; let o = '', prev = ''; for (const { segment: w } of seg.segment(s)) { if (prev && TH.test(prev) && TH.test(w) && w !== 'ๆ' && prev !== '“') o += '\u200b'; o += w; prev = w; } return o; };
  async function b64(url) { const b = new Uint8Array(await (await fetch(url)).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); }
  async function pdf(b, cover, school) {
    const vfs = { 'R.ttf': await b64('Sarabun-Regular.ttf'), 'B.ttf': await b64('Sarabun-Bold.ttf') }, W = 595.28 - 2 * 56.7;
    const line = (i, n) => i === 0 || i === 1 || i === n.table.body.length ? .8 : .3;
    const content = [{ image: cover, absolutePosition: { x: 0, y: 0 }, width: 595.28, height: 841.89 }];
    const sch = b.tpl === 'school', pb = x => x.brk ? { pageBreak: 'before' } : {};
    for (const x of b.blocks) content.push(({
      part: () => ({ stack: [{ canvas: [{ type: 'line', x1: 60, y1: 0, x2: W - 60, y2: 0, lineWidth: 2, lineColor: '#00705d' }], margin: [0, 270, 0, 22] }, { text: br(x.text), fontSize: 26, bold: true, alignment: 'center', tocItem: true, tocMargin: [0, 6, 0, 0], tocStyle: { bold: true } }, { canvas: [{ type: 'line', x1: 60, y1: 0, x2: W - 60, y2: 0, lineWidth: 2, lineColor: '#00705d' }], margin: [0, 18, 0, 0] }], pageBreak: 'before' }),
      meta: () => ({ table: { widths: ['*'], body: [[{ text: br(x.text), fontSize: 9.5, fillColor: META[x.st] }]] }, layout: { hLineWidth: () => 0, vLineWidth: () => 0, paddingLeft: () => 8, paddingRight: () => 8, paddingTop: () => 5, paddingBottom: () => 5 }, margin: [0, 2, 0, 10] }),
      mid: () => ({ text: br(x.lines.join('\n')), bold: true, alignment: 'center', margin: [0, 0, 0, 12], ...pb(x) }), h4: () => ({ text: br(x.text), bold: true, margin: [0, 4, 0, 4], headlineLevel: 3 }),
      h3: () => ({ text: br(x.text), fontSize: 13, bold: true, margin: [0, 4, 0, 4], tocItem: true, tocMargin: [32, 0, 0, 0], tocStyle: { fontSize: 11 }, headlineLevel: 3, ...pb(x) }),
      front: () => ({ text: br(x.text), style: 'h1', alignment: 'center', pageBreak: 'before' }), toc: () => ({ toc: { title: { text: 'สารบัญ', style: 'h1', alignment: 'center' }, numberStyle: { bold: false } }, pageBreak: 'before' }),
      h1: () => ({ text: br(x.text), style: 'h1', tocItem: true, tocMargin: [0, 5, 0, 0], pageBreak: 'before' }), h2: () => ({ text: br(x.text), style: 'h2', tocItem: true, tocMargin: [16, 0, 0, 0], tocStyle: { fontSize: 11 }, headlineLevel: 2, ...pb(x) }),
      p: () => ({ text: br(x.text), style: 'p', leadingIndent: 28 }), note: () => ({ text: br('หมายเหตุ ' + x.text), style: 'note' }), sign: () => ({ text: br((x.text ? x.text + '\n' : '') + x.role), alignment: 'right', margin: [0, 24, 20, 0] }),
      ul: () => ({ ul: x.items.map(i => ({ text: br(i), margin: [0, 0, 0, 3] })), margin: [12, 0, 0, 8] }), img: () => ({ stack: [{ image: x.url, width: W }, { text: br(x.cap), alignment: 'center', style: 'note', margin: [0, 4, 0, 10] }], unbreakable: true }),
      table: () => {
        const k = x.w.reduce((a, c) => a + c, 0), pad = x.small ? 2 : 3, inner = W - x.w.length * 2 * pad, fs = x.small ? 8 : 10.5, al = i => x.left?.includes(i) ? 'left' : 'right', fillTo = (o, n) => [o, ...Array((n || 1) - 1).fill({})];
        return [{ text: br(x.cap), style: 'cap', headlineLevel: 3 }, {
          table: { headerRows: x.top ? 2 : 1, dontBreakRows: true, widths: x.w.map(q => inner * q / k), body: [...(x.top ? [x.top.flatMap(([t, n]) => fillTo({ text: br(t), colSpan: n, bold: true, fillColor: '#dcebe6', alignment: 'center' }, n))] : []), x.head.map((h, i) => ({ text: br(h), bold: true, fillColor: '#dcebe6', alignment: al(i) })), ...x.rows.map((r, j) => spread(r).flatMap(([c, i]) => fillTo({ text: br(c.t), alignment: c.mid ? 'center' : al(i), bold: !!c.b || isSum(x, j), ...(c.span ? { colSpan: c.span } : {}), ...(c.fill ? { fillColor: '#eef5f2' } : {}) }, c.span)))] },
          layout: { hLineWidth: line, vLineWidth: () => sch ? .3 : 0, vLineColor: () => '#a9b5b1', hLineColor: () => '#6c7b77', paddingLeft: () => pad, paddingRight: () => pad, paddingTop: () => 2, paddingBottom: () => 2 }, fontSize: fs, lineHeight: 1.05, margin: [0, 0, 0, 10]
        }];
      }
    })[x.t]());
    const end = [content[content.length - 1]].flat().pop(); if (end?.table) end.margin = [0, 0, 0, 0];   // ระยะท้ายตารางสุดท้ายเคยดันให้เกิดหน้าว่าง
    const doc = {
      pageSize: 'A4', pageMargins: [56.7, 62, 56.7, 56], content, info: { title: `${b.title} ปีการศึกษา ${b.year}` }, defaultStyle: { font: 'S', fontSize: 12, lineHeight: 1.18 },
      styles: { h1: { fontSize: 18, bold: true, margin: [0, 0, 0, 12] }, h2: { fontSize: 14, bold: true, margin: [0, 10, 0, 6] }, p: { margin: [0, 0, 0, 8] }, note: { fontSize: 10, color: '#444444', margin: [0, 0, 0, 8] }, cap: { bold: true, fontSize: 11, margin: [0, 6, 0, 4] } },
      header: p => p < 2 ? null : sch ? { margin: [56.7, 28, 56.7, 0], stack: [{ columns: [{ text: br(`${b.title} ปีการศึกษา ${b.year}`), fontSize: 9.5 }, { width: 34, table: { widths: ['*'], body: [[{ text: String(p), color: '#ffffff', fillColor: '#17211f', alignment: 'center', fontSize: 9.5, border: [false, false, false, false] }]] } }] }, { canvas: [{ type: 'line', x1: 0, y1: 2, x2: W, y2: 2, lineWidth: .8 }] }] } : { text: br(`${b.title} ปีการศึกษา ${b.year}   ${school}`), fontSize: 9, color: '#555555', margin: [56.7, 30, 56.7, 0] }, footer: p => p < 2 ? null : sch ? { margin: [56.7, 14, 56.7, 0], stack: [{ canvas: [{ type: 'line', x1: 0, y1: 0, x2: W, y2: 0, lineWidth: .8 }] }, { columns: [{ text: br(school), fontSize: 9.5 }, { text: br(b.dept), fontSize: 9.5, alignment: 'right' }], margin: [0, 4, 0, 0] }] } : { text: String(p), alignment: 'center', fontSize: 10, margin: [0, 18, 0, 0] },
      pageBreakBefore: (n, after) => (n.headlineLevel === 2 || n.headlineLevel === 3) && n.startPosition && n.startPosition.top > 700 && after.length > 0
    };
    return new Promise((ok, no) => { try { pdfMake.createPdf(doc, null, { S: { normal: 'R.ttf', bold: 'B.ttf', italics: 'R.ttf', bolditalics: 'B.ttf' } }, vfs).getBlob(ok); } catch (e) { no(e); } });
  }

  /* ---------- Word ---------- */
  async function word(b, cover, school) {
    const D = docx, FONT = 'TH Sarabun New', bytes = u => Uint8Array.from(atob(u.split(',')[1]), c => c.charCodeAt(0)), TW = 9638;
    const run = (text, o = {}) => new D.TextRun({ text: String(text ?? ''), font: { ascii: FONT, hAnsi: FONT, cs: FONT, eastAsia: FONT }, size: (o.pt || 16) * 2, sizeComplexScript: (o.pt || 16) * 2, bold: o.b, boldComplexScript: o.b, color: o.color });
    const para = (kids, o = {}) => new D.Paragraph({ children: [].concat(kids), ...o }), A = D.AlignmentType, line = { style: D.BorderStyle.SINGLE, size: 4, color: '6C7B77' }, none = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
    const sch = b.tpl === 'school'; let id = 0; const heads = b.blocks.filter(x => ['part', 'h1', 'h2', 'h3'].includes(x.t)).map(x => ({ x, bm: 'h' + ++id })), bm = x => heads.find(h => h.x === x).bm, kids = [];
    const mark = (x, pt) => new D.Bookmark({ id: bm(x), children: [run(x.text, { pt, b: true })] });
    b.blocks.forEach((x, n) => kids.push(...[].concat(({
      front: () => para(run(x.text, { pt: 22, b: true }), { alignment: A.CENTER, spacing: { after: 200 } }),
      toc: () => [para(run('สารบัญ', { pt: 22, b: true }), { alignment: A.CENTER, pageBreakBefore: true, spacing: { after: 160 } }), ...heads.map(h => para([run(h.x.text, { b: h.x.t === 'h1' || h.x.t === 'part' }), run('\t'), new D.PageReference(h.bm)], { tabStops: [{ type: D.TabStopType.RIGHT, position: TW, leader: D.LeaderType.DOT }], indent: { left: h.x.t === 'h3' ? 720 : h.x.t === 'h2' ? 360 : 0 } }))],
      part: () => [para(run('', { pt: 6 }), { pageBreakBefore: true, spacing: { after: 4800 } }), para(mark(x, 28), { heading: D.HeadingLevel.HEADING_1, alignment: A.CENTER, border: { top: { style: D.BorderStyle.SINGLE, size: 16, color: '00705D', space: 14 }, bottom: { style: D.BorderStyle.SINGLE, size: 16, color: '00705D', space: 14 } } })],
      meta: () => x.text.split('\n').map((t, i, a) => para(run(t, { pt: 13 }), { shading: { type: D.ShadingType.CLEAR, fill: META[x.st].slice(1).toUpperCase(), color: 'auto' }, spacing: { before: 0, after: i === a.length - 1 ? 140 : 0 } })),
      mid: () => x.lines.map((t, i) => para(run(t, { b: true, pt: 17 }), { alignment: A.CENTER, pageBreakBefore: !i && !!x.brk })), h4: () => para(run(x.text, { b: true }), { keepNext: true, spacing: { before: 80 } }),
      h3: () => para(mark(x, 17), { heading: D.HeadingLevel.HEADING_3, keepNext: true, pageBreakBefore: !!x.brk, spacing: { before: 80, after: 60 } }),
      h1: () => para(mark(x, 22), { heading: D.HeadingLevel.HEADING_1, pageBreakBefore: true, spacing: { after: 160 } }), h2: () => para(mark(x, 18), { heading: D.HeadingLevel.HEADING_2, keepNext: true, pageBreakBefore: !!x.brk, spacing: { before: 200, after: 80 } }),
      p: () => para(run(x.text), { alignment: A.THAI_DISTRIBUTE, indent: { firstLine: 720 }, spacing: { after: 120 } }), note: () => para(run('หมายเหตุ ' + x.text, { pt: 14 }), { spacing: { before: 60, after: 120 } }),
      sign: () => [x.text, x.role].filter(Boolean).map((t, i) => para(run(t), { alignment: A.RIGHT, spacing: { before: i ? 0 : 480 } })), ul: () => x.items.map(i => para(run(i), { bullet: { level: 0 }, spacing: { after: 60 } })),
      img: () => [para(new D.ImageRun({ type: 'png', data: bytes(x.url), transformation: { width: 620, height: Math.round(620 * x.h / x.w) } }), { keepNext: true, alignment: A.CENTER }), para(run(x.cap, { pt: 14 }), { alignment: A.CENTER, spacing: { after: 160 } })],
      table: () => {
        const k = x.w.reduce((a, c) => a + c, 0), ws = x.w.map(q => Math.round(TW * q / k)), pt = x.fit ? 10 : x.small ? 10.5 : 14, al = i => x.left?.includes(i) ? A.LEFT : A.RIGHT;
        const wide = (i, n) => ws.slice(i, i + n).reduce((p, c) => p + c, 0), row = (r, hd, sum) => new D.TableRow({ tableHeader: hd, cantSplit: true, children: spread(r).map(([c, i]) => new D.TableCell({ columnSpan: c.span, width: { size: wide(i, c.span || 1), type: D.WidthType.DXA }, margins: { left: x.small ? 25 : 50, right: x.small ? 25 : 50, top: 15, bottom: 15 }, shading: hd || c.fill ? { type: D.ShadingType.CLEAR, fill: hd ? 'DCEBE6' : 'EEF5F2', color: 'auto' } : undefined, children: [para(run(c.t, { pt, b: hd || sum || !!c.b }), { alignment: c.mid ? A.CENTER : al(i), run: { size: pt * 2, sizeComplexScript: pt * 2, font: FONT } })] })) });
        return [para(run(x.cap, { b: true, pt: 15 }), { keepNext: true, spacing: { before: 120, after: 60 } }), new D.Table({ width: { size: TW, type: D.WidthType.DXA }, columnWidths: ws, layout: D.TableLayoutType.FIXED, borders: { top: line, bottom: line, left: none, right: none, insideVertical: sch ? { ...line, size: 2, color: 'A9B5B1' } : none, insideHorizontal: { ...line, size: 2 } }, rows: [...(x.top ? [row(x.top.map(([t, n]) => ({ t, span: n, mid: 1 })), true)] : []), row(x.head, true), ...x.rows.map((r, j) => row(r, false, isSum(x, j)))] }), para(run('', { pt: 2 }), { run: { size: 4, sizeComplexScript: 4 }, spacing: { line: 60, lineRule: D.LineRuleType.EXACT, after: 100 } })];
      }
    })[x.t]())));
    const PW = 11906, PH = 16838, size = { width: PW, height: PH }, px = 96 / 1440;
    const d = new D.Document({
      title: `${b.title} ปีการศึกษา ${b.year}`, creator: school, features: { updateFields: true }, styles: { default: { document: { run: { font: FONT, size: 32 } }, heading1: { run: { font: FONT, color: '000000' } }, heading2: { run: { font: FONT, color: '000000' } }, heading3: { run: { font: FONT, color: '000000' } } } },
      sections: [{ properties: { page: { size, margin: { top: 0, bottom: 0, left: 0, right: 0, header: 0, footer: 0 } } }, children: [para(new D.ImageRun({ type: 'jpg', data: bytes(cover), transformation: { width: Math.round(PW * px), height: Math.round(PH * px) }, floating: { horizontalPosition: { relative: D.HorizontalPositionRelativeFrom.PAGE, offset: 0 }, verticalPosition: { relative: D.VerticalPositionRelativeFrom.PAGE, offset: 0 }, behindDocument: true } }))] },
      { properties: { page: { size, margin: { top: 1300, bottom: 1134, left: 1134, right: 1134, header: 600, footer: 500 } } }, headers: { default: new D.Header({ children: [sch ? para([run(`${b.title} ปีการศึกษา ${b.year}\t`, { pt: 13 }), new D.TextRun({ children: [D.PageNumber.CURRENT], font: FONT, size: 26, bold: true })], { tabStops: [{ type: D.TabStopType.RIGHT, position: TW }], border: { bottom: { ...line, color: '17211F' } } }) : para(run(`${b.title} ปีการศึกษา ${b.year}   ${school}`, { pt: 12, color: '555555' }))] }) }, footers: { default: new D.Footer({ children: [sch ? para(run(`${school}\t${b.dept}`, { pt: 13 }), { tabStops: [{ type: D.TabStopType.RIGHT, position: TW }], border: { top: { ...line, color: '17211F' } } }) : para(new D.TextRun({ children: [D.PageNumber.CURRENT], font: FONT, size: 28 }), { alignment: A.CENTER })] }) }, children: kids }]
    });
    return D.Packer.toBlob(d);
  }
  root.Book = { build, html, pdf, word, defaultPreface, REPORTS, CLASS, thDate, META };
})(window);
