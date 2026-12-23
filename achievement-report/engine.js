/* เครื่องคำนวณและตรวจสอบ: ไม่ยุ่งกับหน้าจอ ใช้ได้ทั้งในเบราว์เซอร์และ Node
   แถวรายวิชา 1 แถว = อาร์เรย์ตามลำดับใน F */
(function (root) {
  const GP = [4, 3.5, 3, 2.5, 2, 1.5, 1, 0];
  const GL = ['4', '3.5', '3', '2.5', '2', '1.5', '1', '0'];
  const SL = ['ร', 'มส', 'ขส', 'ผ', 'มผ'];
  // ตำแหน่งในแถว
  const F = { code: 0, name: 1, room: 2, credit: 3, type: 4, area: 5, total: 6, g: 7, s: 15, src: 20, mean: 21 };
  const AREA = {
    1: 'ภาษาไทย', 2: 'คณิตศาสตร์', 3: 'วิทยาศาสตร์และเทคโนโลยี', 4: 'สังคมศึกษา ศาสนา และวัฒนธรรม',
    5: 'สุขศึกษาและพลศึกษา', 6: 'ศิลปะ', 7: 'การงานอาชีพ', 8: 'ภาษาต่างประเทศ',
    10: 'การศึกษาค้นคว้าด้วยตนเอง (IS)', 9: 'กิจกรรมพัฒนาผู้เรียน', 11: 'อื่น ๆ'
  };
  const AREA_ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 10, 11];
  const PREFIX = { ท: 1, ค: 2, ว: 3, ส: 4, พ: 5, ศ: 6, ง: 7, อ: 8, จ: 8, ญ: 8, ฝ: 8, ย: 8, ก: 9, I: 10 };
  const NAME_HINT = [[2, /คณิต/], [6, /^ศิลปะ|ทัศนศิลป์|นาฏศิลป์|^ดนตรี/], [5, /^สุขศึกษา|^พลศึกษา/], [1, /^ภาษาไทย/], [8, /^ภาษา(อังกฤษ|จีน|ญี่ปุ่น)/]];
  const CODE = /^[ก-ฮA-Z]\d{5}$/;

  const txt = v => v == null ? '' : String(v).replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  const num = v => {
    if (typeof v === 'number') return isFinite(v) ? v : null;
    const s = txt(v).replace(/,/g, '').replace(/[๐-๙]/g, d => '๐๑๒๓๔๕๖๗๘๙'.indexOf(d));
    return s !== '' && /^-?\d*\.?\d+$/.test(s) ? +s : null;
  };
  const arab = s => txt(s).replace(/[๐-๙]/g, d => '๐๑๒๓๔๕๖๗๘๙'.indexOf(d));
  const areaOf = (code, given) => {
    const p = PREFIX[code[0]];
    if (p === 10 || p === 9) return p;
    const n = num(given);
    return n && AREA[n] && n <= 9 ? n : p || 11;
  };
  // พื้นฐาน 1 / เพิ่มเติม 2 / กิจกรรม 9 จากไฟล์ หรือจากหลักที่ 4 ของรหัสวิชา
  const typeOf = (code, given) => num(given) || (code[0] === 'ก' ? 9 : +code[3] || null);
  const key = (y, t, l) => `${y}-${t}-${l}`;

  /* ---------- คุณภาพผู้เรียน 3 ด้าน ---------- */
  // ระดับคุณภาพเรียงจากต่ำไปสูงเสมอ LEVELS คือชื่อที่ไฟล์ผลประเมินของโรงเรียนใช้ ไม่ใช่เกณฑ์ระดับชาติ
  const LEVELS = ['ไม่ผ่าน', 'ผ่าน', 'ดี', 'ดีเยี่ยม'], RANK = { ไม่ผ่าน: 0, ปรับปรุง: 0, ต่ำ: 1, ผ่าน: 2, พอใช้: 2, ดี: 3, ดีมาก: 4, ดีเยี่ยม: 5 };
  const KIND = {
    attr: { name: 'คุณลักษณะอันพึงประสงค์', unit: 'ข้อที่', items: ['รักชาติ ศาสน์ กษัตริย์', 'ซื่อสัตย์สุจริต', 'มีวินัย', 'ใฝ่เรียนรู้', 'อยู่อย่างพอเพียง', 'มุ่งมั่นในการทำงาน', 'รักความเป็นไทย', 'มีจิตสาธารณะ'] },
    comp: { name: 'สมรรถนะสำคัญของผู้เรียน', unit: 'ด้านที่', items: ['ความสามารถในการสื่อสาร', 'ความสามารถในการคิด', 'ความสามารถในการแก้ปัญหา', 'ความสามารถในการใช้ทักษะชีวิต', 'ความสามารถในการใช้เทคโนโลยี'] },
    read: { name: 'การอ่าน คิดวิเคราะห์ และเขียน', unit: 'องค์ประกอบที่', items: ['การอ่าน', 'การคิดวิเคราะห์', 'การเขียน'] }
  };
  const TERMS = ['ทั้งปีการศึกษา', 'ภาคเรียนที่ 1', 'ภาคเรียนที่ 2'];
  // ข้อ 0 = ผลสรุปที่โรงเรียนประเมินมาเอง แอปไม่คำนวณสรุปข้ามข้อให้ และสมรรถนะไม่มีข้อ 0
  const itemName = (kind, n, info) => n ? KIND[kind].items[n - 1] || (kind === 'attr' && info?.attrExtra?.[n]) || `ข้อที่ ${n}` : kind === 'read' ? 'ภาพรวม' : 'สรุปรวมจากไฟล์';
  const evalTitle = e => `ผลการประเมิน${KIND[e.kind].name}${e.item ? ` ${KIND[e.kind].unit} ${e.item}: ${itemName(e.kind, e.item, { attrExtra: { [e.item]: e.name } })}` : ''}${e.term ? ' ภาคเรียนที่ ' + e.term : ''}`;
  const norm = e => ({ ...e, item: e.item ?? +(/(?:ข้อ|ด้าน|องค์ประกอบ)ที่\s*(\d+)/.exec(e.title)?.[1] || 0), term: e.term || 0, levels: e.levels || LEVELS });
  const evalKey = e => { const x = norm(e); return `${x.kind}-${x.item}-${x.term}`; };
  const evalsOf = (info, kind) => (info?.evals || []).map(norm).filter(e => !kind || e.kind === kind).sort((a, b) => a.term - b.term || a.item - b.item);
  const evalAt = (info, kind, item, term) => evalsOf(info, kind).find(e => e.item === item && e.term === term);
  // ระดับ "ดีขึ้นไป" ตามที่ตั้งในเกณฑ์ ถ้าไม่ตั้งใช้ระดับชื่อ "ดี" ถ้าไม่มีทั้งคู่จะไม่คำนวณ
  const goodAt = (levels, crit) => { const i = levels.indexOf(crit?.good || 'ดี'); return i >= 0 ? i : null; };
  // ฐานร้อยละ = จำนวนนักเรียนในตาราง ถ้าผลยังไม่ครบทุกคนใช้เฉพาะผู้มีผลประเมิน
  function evalStat(rows, gi) {
    const c = rows[0].slice(1).map((_, i) => rows.reduce((s, r) => s + (r[i + 1] || 0), 0)), t = rows.reduce((s, r) => s + r[0], 0), n = c.reduce((a, b) => a + b, 0), base = rows.reduce((s, r) => s + evalBase(r), 0), good = gi == null ? null : c.slice(gi).reduce((a, b) => a + b, 0);
    return { t, c, n, base, good, goodPct: good == null || !base ? null : good / base * 100, pct: c.map(x => base ? x / base * 100 : null), part: rows.some(r => rowN(r) < r[0]) };
  }
  const rowN = r => r.slice(1).reduce((a, b) => a + b, 0), evalBase = r => Math.min(r[0], rowN(r)) || r[0];
  const statOf = (e, info, ls) => { const rows = Object.entries(e.rows).filter(([l]) => !ls || ls.includes(+l)).map(x => x[1]); return rows.length ? evalStat(rows, goodAt(e.levels, info?.criteria?.[e.kind])) : null; };
  const critNames = (info, kind) => (info?.criteria?.[kind]?.levels || []).map(l => l.name).filter(Boolean);
  function critStatus(info, kind, year) {
    const c = info?.criteria?.[kind], miss = [], warn = [], L = c?.levels || [];
    if (L.length < 2 || L.some(l => !l.name)) miss.push('ชื่อระดับคุณภาพ');
    if (L.length && L.some(l => !l.desc && !l.cond)) miss.push('คำอธิบายหรือเงื่อนไขของทุกระดับ');
    if (!c?.source) miss.push('เอกสารอ้างอิง'); if (!c?.effective) miss.push('ปีหรือวันที่เริ่มใช้'); if (!c?.checked) miss.push('วันที่ตรวจสอบเกณฑ์');
    const from = +/25\d\d/.exec(arab(c?.effective))?.[0] || 0; if (from && year && from > year) warn.push(`เกณฑ์เริ่มใช้ปี ${from} หลังปีการศึกษา ${year}`);
    const nm = critNames(info, kind); for (const e of evalsOf(info, kind)) if (nm.length && nm.join() !== e.levels.join()) { warn.push(`ชื่อระดับในเกณฑ์ (${nm.join(' ')}) ไม่ตรงกับในข้อมูล (${e.levels.join(' ')})`); break; }
    return { st: miss.length ? 'PENDING' : warn.length ? 'WARNING' : 'PASS', miss, warn };
  }

  // แบบฟอร์มผลประเมิน 1 แถว = 1 ข้อ 1 ชั้น คอลัมน์ระหว่าง "จำนวนนักเรียน" กับ "แหล่งข้อมูล" คือชื่อระดับจากต่ำไปสูง
  const QHEAD = ['ด้าน', 'ข้อที่', 'ปีการศึกษา', 'ภาคเรียน', 'ชั้น', 'จำนวนนักเรียน'], QEND = 'แหล่งข้อมูล';
  function readQuality(rows, sheet, out, bad) {
    const h = rows.slice(0, 10).findIndex(R => (R || []).slice(0, 6).map(txt).join() === QHEAD.join()); if (h < 0) return false;
    const H = rows[h].map(txt), end = H.indexOf(QEND) < 0 ? H.length : H.indexOf(QEND), levels = H.slice(6, end).filter(Boolean), m = new Map(), seen = new Set();
    if (levels.length < 2 || new Set(levels).size < levels.length) { bad.push([sheet, h + 1, 'ชื่อระดับคุณภาพต้องมีอย่างน้อย 2 ระดับและไม่ซ้ำกัน']); return true; }
    for (let r = h + 1; r < rows.length; r++) {
      const R = rows[r] || [], c = R.map(txt); if (!c.slice(5, end).some(Boolean)) continue;
      const no = t => bad.push([sheet, r + 1, t]), kind = /สมรรถนะ/.test(c[0]) ? 'comp' : /อ่าน/.test(c[0]) ? 'read' : /คุณลักษณะ/.test(c[0]) ? 'attr' : '';
      if (!kind) { no(`ไม่รู้จักด้าน “${c[0]}”`); continue; }
      const item = /ภาพรวม|^$/.test(c[1]) ? 0 : num(c[1]), year = num(c[2]), term = /ทั้งปี|^$/.test(c[3]) ? 0 : num(c[3]), lv = +/([1-6])$/.exec(arab(c[4]))?.[1];
      if (item == null || item < 0 || item % 1 || kind !== 'attr' && item > KIND[kind].items.length || item > 30) { no(`ข้อที่ “${c[1]}” ไม่มีในด้านนี้`); continue; }
      if (kind === 'comp' && !item) { no('สมรรถนะต้องระบุด้านที่ 1–5 แอปไม่รับผลที่รวมทุกด้าน'); continue; }
      if (!(year >= 2500 && year < 2700)) { no(`ปีการศึกษา “${c[2]}” ไม่ถูกต้อง`); continue; }
      if (![0, 1, 2].includes(term)) { no(`ภาคเรียน “${c[3]}” ต้องเป็น 1, 2 หรือ ทั้งปี`); continue; }
      if (!lv || /ป\./.test(c[4])) { no(`ชั้น “${c[4]}” ต้องเป็น ม.1–ม.6`); continue; }
      const v = [c[5], ...levels.map(n => c[H.indexOf(n)])].map(x => x === '' || x == null || x === '-' ? null : num(x) ?? NaN);
      if (v[0] == null || v.some(x => x != null && !(x >= 0 && x % 1 === 0))) { no(v[0] == null ? 'ไม่มีจำนวนนักเรียน' : 'มีช่องที่ไม่ใช่จำนวนเต็ม'); continue; }
      if (v.slice(1).every(x => x == null)) { no('ยังไม่ได้กรอกจำนวนในระดับใดเลย'); continue; }
      const k = [year, kind, item, term].join('-'); if (seen.has(k + lv)) { no('ข้อ ชั้น และภาคเรียนนี้ซ้ำกับแถวก่อนหน้า ใช้แถวแรก'); continue; } seen.add(k + lv);
      if (!m.has(k)) { const e = { year, term, kind, item, levels, sheet, rows: {}, ...(c[end] ? { src: c[end] } : {}) }; if (kind === 'attr' && item > 8) e.name = /^\d+\s*[:.]?\s*(.+)/.exec(c[1])?.[1]; e.title = evalTitle(e); m.set(k, e); out.push(e); }
      m.get(k).rows[lv] = v.map(x => x || 0);
    }
    return true;
  }
  // ไฟล์ที่มีรายชื่อหรือรหัสนักเรียน: ไม่อ่านทั้งไฟล์
  function personal(sheets) {
    const HD = /^(ชื่อ\s*[-–]?\s*(นาม\s*)?สกุล(นักเรียน)?|ชื่อนักเรียน|(เลข|รหัส)(ประจำตัว)?(นักเรียน|ประชาชน)|เลขประจำตัว|เลขบัตรประชาชน)$/, NM = /^(\d+\s*[.)]?\s*)?(เด็กชาย|เด็กหญิง|ด\.\s*[ชญ]\.|นาย|นางสาว|น\.ส\.)\s*[ก-๙]+\s+[ก-๙]+/;
    for (const { name, rows } of sheets) {
      let n = 0;
      for (const R of rows) for (const v of R || []) { const t = txt(v); if (t.length > 80) continue; if (HD.test(t)) return `ช่อง “${t}” ในชีต ${name}`; if (NM.test(t) && ++n >= 5) return `รายชื่อในชีต ${name}`; }
    }
    return '';
  }

  /* ---------- อ่านไฟล์ ---------- */
  // sheets: [{name, rows:[[cell]]}]  คืน {sets, evals, warnings}
  function parse(sheets, file) {
    const sets = {}, evals = [], curriculum = [], warnings = [], bad = [];
    const who = personal(sheets); if (who) throw new Error(`ไฟล์นี้มีข้อมูลรายบุคคล (${who}) แอปเก็บเฉพาะยอดรวม จึงไม่อ่านไฟล์นี้ ให้ใช้ตารางสรุปจำนวนนักเรียนแทน`);
    const add = (y, t, l, sheet, kind) => sets[key(y, t, l)] ||= { year: y, term: t, level: l, file, sheet, kind, rows: [], bad: [], foot: null };
    let primary = 0;
    for (const { name, rows } of sheets) {
      if (readQuality(rows, name, evals, bad)) continue;
      const flat = findFlat(rows);
      if (flat) primary += readFlat(rows, flat, name, add);
      else { readBlocks(rows, name, add); }
      readEvals(rows, name, evals, warnings);
      readCurriculum(rows, curriculum);
    }
    if (primary) warnings.push(`ข้ามข้อมูลประถมศึกษา ${primary} แถว (แอปนี้วิเคราะห์เฉพาะ ม.1–ม.6)`);
    const list = Object.values(sets).filter(s => s.rows.length);
    const ys = [...new Set([...list.map(s => s.year), ...evals.map(e => e.year)])];
    if (ys.length > 1) warnings.push(`ในไฟล์เดียวกันมีหัวตารางของหลายปีการศึกษา (${ys.sort().join(', ')}) โปรดตรวจปีของแต่ละรายการก่อนบันทึก`);
    evals.forEach(e => e.src ||= file);
    return { sets: list, evals, curriculum, warnings, bad };
  }

  const H = {
    level: /^(ชั้น|ระดับชั้น)$/, room: /^(กลุ่มที่|ห้อง)$/, year: /^ปีการศึกษา$/, term: /^ภาคเรียน(ที่)?$/, code: /^รหัสวิชา$/,
    name: /^(ชื่อวิชา|รายวิชา)$/, credit: /^หน่วยกิต$/, type: /^ประเภทวิชา$/, area: /^(กลุ่มสาระ|รหัสกลุ่มสาระ)$/, total: /^(จำนวนนักเรียน|จำนวนผู้เรียน|รวมตามเล่ม)$/
  };
  function findFlat(rows) {
    for (let r = 0; r < Math.min(rows.length, 15); r++) {
      const m = { g: Array(8).fill(-1), s: Array(5).fill(-1), row: r };
      (rows[r] || []).forEach((c, i) => {
        const t = txt(c);
        for (const k in H) if (m[k] == null && H[k].test(t)) m[k] = i;
        const g = /^G(\d)(\d)$/.exec(t), v = g ? +(g[1] + '.' + g[2]) : num(t);
        if (v != null && t !== '' && GP.includes(v) && m.g[GP.indexOf(v)] < 0) m.g[GP.indexOf(v)] = i;
        const s = SL.indexOf(t.replace(/^G/, ''));
        if (s >= 0) m.s[s] = i;
      });
      if (m.code != null && m.year != null && m.term != null && m.level != null && m.g.filter(x => x >= 0).length >= 7) return m;
    }
    return null;
  }
  function readFlat(rows, m, sheet, add) {
    let primary = 0;
    for (let r = m.row + 1; r < rows.length; r++) {
      const R = rows[r] || [], code = txt(R[m.code]);
      if (!code) continue;
      const lv = /(ม|มัธยม\S*)\.?\s*(?:ปีที่\s*)?([1-6])/.exec(arab(R[m.level])), y = num(R[m.year]), t = num(R[m.term]);
      if (!lv) { primary++; continue; }
      if (!y || !t) continue;
      const set = add(y, t, +lv[2], sheet, 'rooms');
      const get = i => {
        if (i < 0 || i == null) return 0;
        const v = num(R[i]);
        if (v == null && txt(R[i]) !== '' && txt(R[i]) !== '-') set.bad.push([r + 1, code, txt(R[i])]);
        return v || 0;
      };
      const g = m.g.map(get), s = m.s.map(get);
      const total = m.total != null && num(R[m.total]) != null ? num(R[m.total]) : null;
      set.rows.push([code, txt(R[m.name]), m.room != null ? num(R[m.room]) : null, m.credit != null ? num(R[m.credit]) : null,
        typeOf(code, m.type != null ? R[m.type] : null), areaOf(code, m.area != null ? R[m.area] : null), total, ...g, ...s, r + 1, null]);
    }
    return primary;
  }
  // ตารางรูปเล่มของโรงเรียน: หัว "ชั้นมัธยมศึกษาปีที่ n" / "ภาคเรียนที่ t ปีการศึกษา yyyy" แล้วเป็นตารางระดับผลการเรียน
  function readBlocks(rows, sheet, add) {
    for (let r = 0; r < rows.length; r++) for (let c = 0; c < (rows[r] || []).length; c++) {
      const cap = arab(rows[r][c]), one = /กลุ่มสาระ/.test(cap) ? null : /(?:มัธยมศึกษาปีที่|(?:^|\s|รายวิชา)ม\.)\s*([1-6])\s*ภาคเรียนที่\s*([12])\s*ปีการศึกษา\s*(\d{4})$/.exec(cap);   // ชั้น ภาคเรียน และปี อยู่บรรทัดเดียวกันก็ได้
      const lv = one || /^ชั้นมัธยมศึกษาปีที่\s*([1-6])$/.exec(cap);
      if (!lv) continue;
      let tm = one && [0, one[2], one[3]], h = -1, k = r;
      if (!tm) for (k = r + 1; k <= r + 4 && k < rows.length; k++) if ((tm = /ภาคเรียนที่\s*([12])\s*ปีการศึกษา\s*(\d{4})/.exec(arab((rows[k] || [])[c])))) break;
      if (!tm) continue;
      const m = { g: Array(8).fill(-1), s: Array(5).fill(-1) };
      let end = c + 20;
      for (let q = k + 1; q <= k + 5 && q < rows.length; q++) {
        const cand = Array(8).fill(-1), sp = Array(5).fill(-1);
        for (let i = c; i < end; i++) {
          const v = num((rows[q] || [])[i]);
          if (v != null && GP.includes(v) && cand[GP.indexOf(v)] < 0) cand[GP.indexOf(v)] = i;
          const s = SL.indexOf(txt((rows[q] || [])[i])); if (s >= 0 && sp[s] < 0) sp[s] = i;
        }
        if (cand.every(x => x >= 0)) { m.g = cand; m.s = sp; h = q; break; }
      }
      if (h < 0) continue;
      const last = Math.max(...m.g, ...m.s), first = Math.min(...m.g, ...m.s.filter(x => x >= 0));
      // ช่องยอดผู้เรียนและค่าเฉลี่ย: ใช้ชื่อหัวคอลัมน์ก่อน ถ้าไม่มีจึงใช้สองช่องถัดจากระดับผลการเรียนแบบเล่มโรงเรียน
      const col = (re, d) => { for (const q of [h, h - 1]) { const i = (rows[q] || []).findIndex((x, i) => i >= c && i < end && re.test(txt(x))); if (i >= 0) return i; } return d; }, tc = col(/^(จำนวน)?(ผู้เรียน|นักเรียน)$/, last + 1), mc = col(/^(ค่า)?เฉลี่ย$/, last + 2);
      const set = add(+tm[2], +tm[1], +lv[1], sheet, 'courses');
      if (set.rows.length) continue;
      for (let q = h + 1; q < rows.length; q++) {
        const R = rows[q] || [], a = txt(R[c]), v = i => i < 0 ? 0 : num(R[i]) || 0;
        if (/^รวม/.test(a)) {
          set.foot = { row: q + 1, g: m.g.map(v), total: num(R[tc]), mean: num(R[mc]) };
          const p = rows[q + 1] || [];
          if (/^ร้อยละ/.test(txt(p[c]))) set.foot.pct = m.g.map(i => num(p[i]) || 0);
          break;
        }
        if (/^(สถิติ|ชั้นมัธยม)/.test(a)) break;
        if (!a || m.g.every((x, i) => num(R[x]) === GP[i])) continue;   // แถวหัวที่พิมพ์ซ้ำเมื่อขึ้นหน้าใหม่
        let code = a, nm = first - c > 1 ? txt(R[c + 1]) : '';
        const j = /^([ก-ฮA-Z]\d{4,5})\s*(\D.*)$/.exec(a);
        if (j) { code = j[1]; nm = j[2]; }
        const get = i => {
          if (i < 0) return 0;
          const x = num(R[i]);
          if (x == null && txt(R[i]) !== '' && txt(R[i]) !== '-') set.bad.push([q + 1, code, txt(R[i])]);
          return x || 0;
        };
        const g = m.g.map(get), s = m.s.map(get);
        if (!g.some(Boolean) && num(R[tc]) == null) continue;
        set.rows.push([code, nm, null, null, typeOf(code), areaOf(code), num(R[tc]), ...g, ...s, q + 1, num(R[mc])]);
      }
    }
  }
  // ตารางผลการประเมินคุณลักษณะฯ / อ่าน คิดวิเคราะห์ เขียน และจำนวนนักเรียนรายชั้น
  function readEvals(rows, sheet, out, warnings) {
    let title = '', year = 0, cols = null, cur = null, cand = '', lock = false, names = LEVELS;   // lock: ปีมาจากชื่อเรื่องแล้ว ไม่ใช้ปีที่ค้างในหัวคอลัมน์
    rows.forEach((R, r) => {
      R = R || [];
      const line = R.map(arab).filter(Boolean).join(' ');
      const ty = /^(ภาคเรียนที่\s*[12]\s*)?ปีการศึกษา\s*(\d{4})$/.exec(line);
      if (cand && ty) { title = (cand + (ty[1] ? ' ' + ty[1].trim() : '')).replace(/^สรุป/, ''); year = +ty[2]; cols = cur = null; cand = ''; lock = true; return; }
      cand = /^(สรุป)?ผลการประเมิน/.test(line) && !/\d{4}/.test(line) ? line : '';
      const y = /ผลการประเมิน.*ปีการศึกษา\s*(\d{4})/.exec(line);
      if (y && lock && !cols) { if (+y[1] !== year) warnings.push(`ตาราง ${title} ชื่อเรื่องเป็นปี ${year} แต่หัวคอลัมน์เขียนปี ${y[1]} แอปใช้ปี ${year}`); }
      else if (y) { lock = false; title = line.replace(/^\d+\s+/, '').replace(/\s*จำแนกตามระดับชั้น.*/, '').replace(/\s*ปีการศึกษา\s*\d{4}/, '').replace(/^สรุป/, ''); year = +y[1]; cols = cur = null; }
      const c = {}; R.forEach((v, i) => { const t = txt(v).replace(/\s*\(\d\)$/, ''); if (RANK[t] != null && c[t] == null) c[t] = i; });
      if (c['ดี'] != null && Object.keys(c).length >= 3) { cols = c; names = c['ผ่าน'] != null && c['ดีเยี่ยม'] != null ? LEVELS : Object.keys(c).sort((a, b) => RANK[a] - RANK[b]); return; }
      if (cols && !y && (/^(ตาราง|ภาพ)ที่\s*\d/.test(line) || R.some(v => /^(รหัส|รหัสวิชา|กลุ่มสาระ|ผู้เรียน|รายการผล|ผลการเรียน|เฉลี่ย|ค่าเฉลี่ย|เป้าหมาย)/.test(txt(v))))) { cols = cur = null; year = 0; return; }   // เริ่มตารางอื่นแล้ว
      if (!cols || !year) return;
      const i0 = R.findIndex(v => txt(v) !== ''), lv = i0 >= 0 && /^ม\.?\s*([1-6])$/.exec(arab(R[i0]));
      if (!lv) return;
      const total = num(R[i0 + 1]);
      if (total == null) return;
      const tm = /ภาคเรียนที่\s*([12])/.exec(title);
      if (!cur) out.push(cur = { year, ...(tm ? { term: +tm[1] } : {}), title, kind: /สมรรถนะ/.test(title) ? 'comp' : /อ่าน/.test(title) ? 'read' : 'attr', ...(names === LEVELS ? {} : { levels: names }), sheet, rows: {} });
      const v = k => cols[k] == null ? 0 : num(R[cols[k]]) || 0;
      cur.rows[lv[1]] = [total, ...names.map(v)];
    });
  }
  // ตารางโครงสร้างหลักสูตร: หัว "โครงสร้างหลักสูตร ชั้นมัธยมศึกษาปีที่ n" (และแผนการเรียน) สองภาคเรียนวางคู่กัน
  function readCurriculum(rows, out) {
    let title = '', plan = '', cur = null;
    for (const R of rows) {
      const c = (R || []).map(arab), full = c.filter(Boolean), line = full.join(' ');
      if (/^โครงสร้างหลักสูตร/.test(line)) { title = line; plan = ''; cur = null; }
      else if (title && !cur && /^ชั้นมัธยมศึกษาปีที่\s*[1-6]$/.test(line)) title += ' ' + line;
      const pl = /แผนการเรียน\s*(.+)$/.exec(line); if (title && !cur && pl) plan = pl[1].trim();
      if (title && !cur && c.filter(x => x === 'รหัสวิชา').length === 2) {
        const lv = /ชั้นมัธยมศึกษาปีที่\s*([1-6])/.exec(title); if (!lv) { title = ''; continue; }
        out.push(cur = { level: +lv[1], plan, rows: [] }); cur.b = c.lastIndexOf('รหัสวิชา'); continue;
      }
      if (!cur || !full.length) continue;
      const half = a => { a = a.slice(); while (a.length && !a[a.length - 1]) a.pop(); if (!a.length) return null; if (/^รวม/.test(a[0])) return { sum: a[0], v: a.slice(1).filter(x => num(x) != null).slice(-3) }; const q = a.filter(Boolean); return q.length === 1 && !CODE.test(q[0].replace(/\s/g, '')) ? { head: q[0] } : { c: [a[0].replace(/\s/g, ''), a[1] || '', a[2] || '', a[3] || '', a[4] || ''] }; };
      const sm = c.map((x, i) => /^รวม/.test(x) ? i : -1).filter(i => i >= 0), k = sm.length === 2 ? sm[1] : c.length >= 2 * cur.b ? cur.b : c.length / 2;
      cur.rows.push([half(c.slice(sm.length === 2 ? sm[0] : 0, k)), half(c.slice(k, sm.length === 2 ? undefined : 2 * k))]);
      if (/^รวมเวลาเรียนทั้งหมด/.test(line)) { delete cur.b; cur = null; title = ''; }
    }
    out.forEach(x => delete x.b);
  }
  // เนื้อหา Word (word/document.xml) เป็นแถวแบบเดียวกับชีต Excel
  function docxRows(xml) {
    const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main', kids = (n, t) => [...n.childNodes].filter(x => x.localName === t && x.namespaceURI === W), blocks = [];
    const text = n => [...n.getElementsByTagNameNS(W, 'p')].map(p => [...p.getElementsByTagNameNS(W, '*')].map(x => x.localName === 't' ? x.textContent : x.localName === 'tab' && x.parentNode.localName === 'r' || x.localName === 'br' ? ' ' : '').join('')).join(' ');
    for (const el of xml.getElementsByTagNameNS(W, 'body')[0].childNodes) {
      if (el.localName === 'p') blocks.push([...el.getElementsByTagNameNS(W, 't')].map(x => x.textContent).join(''));
      else if (el.localName === 'tbl') blocks.push(kids(el, 'tr').map(tr => kids(tr, 'tc').map(text)));
    }
    return wordRows(blocks);
  }
  // blocks: ข้อความหนึ่งย่อหน้า หรือตาราง [[ช่อง]] ใช้ร่วมกันทั้ง .docx .doc .odt .rtf .pptx
  function wordRows(blocks) {
    const rows = [];
    for (const x of blocks) {
      if (typeof x === 'string') { const t = txt(x); if (t) rows.push([t]); continue; }
      const tb = x.map(r => r.map(txt)), w = Math.max(...tb.map(r => r.length));
      // ตารางระดับผลการเรียน: แถวหัว รวม และร้อยละ ผสานช่องรหัสกับชื่อวิชา จึงเติมช่องว่างให้ตัวเลขตรงคอลัมน์กับแถวรายวิชา
      const grade = tb.some(r => r.filter(x => x !== '' && GP.includes(num(x))).length >= 8 && r.filter(x => num(x) > 4).length === 0 && r.includes('1.5') && r.includes('3.5'));
      rows.push(...tb.map(r => grade && r.length < w && r.length > w - 3 ? [r[0], ...Array(w - r.length).fill(''), ...r.slice(1)] : r), []);
    }
    return rows;
  }
  // จำนวนนักเรียนรายชั้นจากตารางประเมิน: term 1 หรือ 2 เมื่อชื่อตารางระบุภาคเรียน, 0 เมื่อให้มายอดเดียวทั้งปี
  const enrollFromEvals = (evals, term = 0) => {
    const e = {};
    for (const x of evals) if ((x.term || 0) === term) for (const l in x.rows) e[l] ||= { t: x.rows[l][0] };
    return e;
  };

  /* ---------- คำนวณ ---------- */
  const zero = () => ({ n: 0, g: Array(8).fill(0), s: Array(5).fill(0), reported: 0, rows: 0 });
  function put(a, r) {
    for (let i = 0; i < 8; i++) a.g[i] += r[F.g + i];
    for (let i = 0; i < 5; i++) a.s[i] += r[F.s + i];
    a.reported += r[F.total] == null ? rowSum(r) : r[F.total]; a.rows++;
    return a;
  }
  const rowSum = r => { let n = 0; for (let i = F.g; i < F.g + 13; i++) n += r[i]; return n; };
  function done(a) {
    const graded = a.g.reduce((x, y) => x + y, 0);
    a.graded = graded; a.n = graded + a.s.reduce((x, y) => x + y, 0);
    a.sum = a.g.reduce((x, y, i) => x + y * GP[i], 0);
    a.mean = graded ? a.sum / graded : null;
    a.pass = graded - a.g[7] + a.s[3]; a.fail = a.n - a.pass;
    a.passPct = a.n ? a.pass / a.n * 100 : null;
    a.good = a.g[0] + a.g[1] + a.g[2]; a.goodPct = graded ? a.good / graded * 100 : null;
    a.special = a.s[0] + a.s[1] + a.s[2] + a.s[4];
    return a;
  }
  const agg = rows => done(rows.reduce(put, zero()));
  const isAct = r => r[F.area] === 9;

  // รวมห้องเรียนเป็นรายวิชา
  function courses(sets) {
    const out = [];
    for (const d of sets) {
      const m = new Map();
      for (const r of d.rows) { const k = d.kind === 'rooms' ? r[0] : r[0] + '#' + r[F.src]; m.has(k) ? m.get(k).push(r) : m.set(k, [r]); }
      for (const rs of m.values()) {
        const r = rs[0];
        out.push({ year: d.year, term: d.term, level: d.level, code: r[0], name: r[1], type: r[F.type], area: r[F.area], credit: r[F.credit], act: isAct(r), rowsRaw: rs, src: rs.map(x => x[F.src]), file: d.file, sheet: d.sheet, repMean: rs.length === 1 ? r[F.mean] : null, ...agg(rs) });
      }
    }
    return out;
  }
  const group = (cs, f) => { const m = new Map(); for (const c of cs) { const k = f(c); m.has(k) ? m.get(k).push(c) : m.set(k, [c]); } return m; };
  const sumOf = cs => ({ ...agg(cs.flatMap(c => c.rowsRaw)), courses: cs.length, codes: new Set(cs.map(c => c.code)).size });
  const graded = cs => cs.filter(c => !c.act && c.graded > 0);

  function rooms(d) {
    const rs = d.rows.filter(r => r[F.room] != null);
    return [...new Set(rs.map(r => r[F.room]))].sort((a, b) => a - b).map(room => {
      const mine = rs.filter(r => r[F.room] === room), g = mine.filter(r => !isAct(r));
      return { room, count: Math.max(...mine.map(r => r[F.total] ?? rowSum(r))), ...agg(g) };
    });
  }
  // จำนวนนักเรียนที่ไฟล์ผลการเรียนบอกได้เอง: ผลรวมของยอดสูงสุดแต่ละห้อง
  const enrollFromRooms = d => d.kind === 'rooms' ? rooms(d).reduce((s, r) => s + r.count, 0) : null;

  // จำนวนนักเรียนแยกภาคเรียน คืน {ชั้น: {1, 2, y, note}} แต่ละยอดคือ {t, m, f, from, est}
  // ลำดับที่ใช้ของแต่ละภาค: ยอดที่กรอกหรือไฟล์ระบุภาค > ผลรวมห้องเรียน > ยอดผู้เรียนส่วนใหญ่ของวิชาพื้นฐาน (est = ค่าประมาณ)
  // y คือยอดเดียวทั้งปีจากไฟล์ แสดงแยกไว้ ไม่คัดลอกลงภาคเรียน และไม่นำสองภาคมาบวกกัน
  function headcount(sets, info) {
    const o = {};
    for (let l = 1; l <= 6; l++) {
      const h = {}, y = info?.enroll?.[l], note = info?.enrollNote?.[l];
      if (y?.t != null) h.y = { ...y, from: info.enrollSource || 'กรอกในแอป' };
      for (const t of [1, 2]) {
        const e = info?.enrollTerm?.[t]?.[l], ds = sets.filter(s => s.level === l && s.term === t), rm = ds.find(s => s.kind === 'rooms');
        if (e?.t != null) { h[t] = { ...e, from: e.src || 'กรอกในแอป' }; continue; }
        if (rm) { h[t] = { t: enrollFromRooms(rm), from: 'ผลรวมยอดห้องเรียน' }; continue; }
        const core = courses(ds).filter(c => c.type === 1 && !c.act), top = [...group(core, c => c.n)].sort((a, b) => b[1].length - a[1].length)[0];
        if (core.length > 2 && top[1].length * 2 > core.length) h[t] = { t: top[0], est: true, from: `ผู้เรียนวิชาพื้นฐาน ${top[1].length} จาก ${core.length} วิชา` };
      }
      if (note) h.note = note;
      if (h[1] || h[2] || h.y) o[l] = h;
    }
    return o;
  }
  // ส่วนต่างสุทธิ ภาคเรียนที่ 2 ลบภาคเรียนที่ 1
  const termDiff = h => h?.[1] && h?.[2] ? h[2].t - h[1].t : null;

  /* ---------- ตรวจสอบ ---------- */
  const f2 = x => x == null ? '–' : x.toFixed(2);
  const nf = x => x == null ? '–' : Math.round(x).toLocaleString('en-US');
  const listed = (a, n = 6) => a.length <= n ? a.join(', ') : a.slice(0, n).join(', ') + ` และอีก ${a.length - n} รายการ`;
  function check(sets, info, all) {
    const out = [];
    const push = (sev, where, topic, was, calc, diff, todo, cat = /^(จำนวนชาย|จำนวนนักเรียนสองภาค|ยอดนักเรียนทั้งปี|ยังไม่มีจำนวนนักเรียน)/.test(topic) ? 'pop' : 'grade') => out.push({ sev, where, topic, was: String(was), calc: String(calc), diff: String(diff), todo, cat });
    const hc = headcount(sets, info), year = sets[0]?.year;
    for (const [t, m] of [[0, info?.enroll], [1, info?.enrollTerm?.[1]], [2, info?.enrollTerm?.[2]]]) for (const l in m || {}) {
      const e = m[l];
      if (e.m != null && e.f != null && e.t != null && e.m + e.f !== e.t) push(1, `จำนวนนักเรียน ม.${l} ${t ? 'ภาคเรียนที่ ' + t : 'ยอดทั้งปี'}`, 'จำนวนชายรวมหญิงไม่เท่ากับยอดรวม', `ชาย ${e.m} หญิง ${e.f} รวม ${e.t}`, e.m + e.f, e.t - e.m - e.f, 'ตรวจทะเบียนนักเรียน แล้วแก้ในหน้าข้อมูล');
    }
    for (const d of sets) {
      const at = `ม.${d.level} ภาคเรียนที่ ${d.term}`, cs = courses([d]), rowAt = n => `${at} (${d.sheet && d.kind !== 'rooms' ? d.sheet + ' ' : ''}แถว ${n})`;
      for (const [r, code, v] of d.bad || []) push(1, rowAt(r), `${code} มีช่องที่ไม่ใช่ตัวเลข`, v, 'นับเป็น 0', '–', 'แก้ช่องนี้ในไฟล์ต้นฉบับแล้วอัปโหลดใหม่');
      const off = [];
      for (const r of d.rows) {
        const s = rowSum(r);
        if (r[F.total] != null && s !== r[F.total]) off.push([r, s]);
        if (!CODE.test(r[0])) push(3, rowAt(r[F.src]), 'รหัสวิชาไม่ตรงรูปแบบ', r[0], 'อักษร 1 ตัว ตามด้วยเลข 5 หลัก', '–', 'ตรวจการพิมพ์รหัสวิชา');
        if (!r[1] || num(r[1]) != null) push(1, rowAt(r[F.src]), `${r[0]} ช่องชื่อวิชาไม่ใช่ชื่อวิชา`, r[1] || '(ว่าง)', '–', '–', 'ตรวจว่าคอลัมน์ชื่อวิชาสลับกับตัวเลขหรือไม่');
        const want = NAME_HINT.find(([, re]) => re.test(r[1]));
        if (want && r[F.area] !== want[0] && r[F.area] !== 9) push(3, rowAt(r[F.src]), `${r[0]} ชื่อวิชาไม่สอดคล้องกับกลุ่มสาระของรหัส`, r[1], `รหัสอยู่กลุ่ม${AREA[r[F.area]]}`, '–', 'ตรวจอักษรนำหน้ารหัสวิชา ผลรวมกลุ่มสาระนับตามรหัส');
        const cl = CODE.test(r[0]) && r[F.area] !== 9 ? (r[0][1] === '2' ? +r[0][2] : r[0][1] === '3' ? +r[0][2] + 3 : 0) : 0;
        if (cl && +r[0][2] && cl !== d.level && !d.rows.some(q => q !== r && q[0] === r[0] && q[F.src] < r[F.src])) push(2, rowAt(r[F.src]), `${r[0]} รหัสวิชาเป็นของชั้นอื่น`, `อยู่ในตาราง ม.${d.level}`, `รหัสระบุ ม.${cl}`, '–', 'ตรวจว่าเป็นวิชาเลือกข้ามชั้นหรือวางผิดตาราง');
      }
      for (const [r, s] of off) push(1, rowAt(r[F.src]), `${r[0]} ${r[1]}${r[F.room] != null ? ` ห้อง ${r[F.room]}` : ''} ผลรวมทุกระดับไม่เท่ากับยอดผู้เรียน`, r[F.total], s, s - r[F.total], s < r[F.total] ? 'ตรวจนักเรียนที่ไม่มีผลหรือสถานะพิเศษที่ไม่ได้ลงในตาราง' : 'ตรวจการนับซ้ำหรือการบันทึกเกิน');
      // ซ้ำ
      for (const [k, v] of group(d.rows.map(r => ({ k: r[0] + '|' + r[F.room], r })), x => x.k)) if (v.length > 1) push(1, rowAt(v.map(x => x.r[F.src]).join(', ')), `${k.split('|')[0]} มีข้อมูลซ้ำ`, `${v.length} แถว`, 'ควรมี 1 แถว', v.length - 1, 'ตรวจว่ารายวิชาถูกบันทึกซ้ำหรือรหัสซ้ำกัน ตอนนี้นับรวมทุกแถว');
      for (const c of cs) if (c.repMean != null && c.mean != null && Math.abs(c.repMean - c.mean) > 0.0151) push(Math.abs(c.repMean - c.mean) >= 0.1 ? 1 : 2, rowAt(c.src[0]), `${c.code} ${c.name} ค่าเฉลี่ยไม่ตรงกับระดับผลการเรียน`, f2(c.repMean), f2(c.mean), f2(c.repMean - c.mean), 'ตรวจสูตรและตัวหาร (ใช้ผู้มีผล 0–4 เป็นตัวหาร)');
      if (d.foot && d.foot.total != null) {
        const a = agg(d.rows);
        if (d.foot.total !== a.reported) push(1, rowAt(d.foot.row), 'แถว “รวม” ไม่เท่ากับผลรวมทุกวิชาในตาราง', nf(d.foot.total), nf(a.reported), nf(d.foot.total - a.reported), 'ตรวจช่วงเซลล์ของสูตรรวมว่าครบทุกวิชา');
        const wrong = GL.map((x, i) => d.foot.g[i] !== a.g[i] ? `ระดับ ${x}: ${nf(d.foot.g[i])} ควรเป็น ${nf(a.g[i])}` : 0).filter(Boolean);
        if (wrong.length && d.foot.total === a.reported) push(1, rowAt(d.foot.row), 'ยอดรวมบางระดับไม่ตรงกับผลรวมรายวิชา', listed(wrong, 3), 'ดูช่องข้อมูลเดิม', '–', 'ตรวจสูตรรวมรายระดับ');
        if (d.foot.pct) {
          const g = d.foot.g.reduce((x, y) => x + y, 0), badp = GL.filter((_, i) => g && Math.abs(d.foot.pct[i] - d.foot.g[i] / g * 100) > 0.3);
          if (badp.length) push(1, rowAt(d.foot.row + 1), 'ร้อยละไม่สัมพันธ์กับจำนวนในแถวรวม', badp.map(x => `ระดับ ${x} = ${f2(d.foot.pct[GL.indexOf(x)])}`).join(', '), badp.map(x => f2(d.foot.g[GL.indexOf(x)] / g * 100)).join(', '), '–', 'คำนวณร้อยละใหม่จากแถวรวมเดียวกัน');
        }
      }
      // ยอดผู้เรียนเทียบจำนวนนักเรียนของภาคเรียนเดียวกัน
      const base = hc[d.level]?.[d.term], over = base ? cs.filter(c => c.n > base.t && !(base.est && c.type === 1 && !c.act)) : [], top = Math.max(...over.map(c => c.n));
      if (over.length) push(2, at, 'ผู้เรียนรายวิชามากกว่าจำนวนนักเรียนของภาคเรียน', `${base.est ? 'ประมาณ ' : ''}${base.t} คน (${base.from})`, `${over.length} วิชา สูงสุด ${top} คน (${listed(over.map(c => c.code), 4)})`, '+' + (top - base.t), 'ตรวจนักเรียนที่ย้ายเข้าหรือออกระหว่างภาค และการนับซ้ำ ไม่ปรับยอดรายวิชา');
      const core = cs.filter(c => c.type === 1 && !c.act);
      if (core.length > 2) {
        const cnt = [...group(core, c => c.n)].sort((a, b) => b[1].length - a[1].length), mode = cnt[0][0], dif = core.filter(c => c.n !== mode);
        if (dif.length) push(2, at, 'วิชาพื้นฐานมีผู้เรียนไม่เท่ากัน', `ส่วนใหญ่ ${mode} คน`, listed(dif.map(c => `${c.code} ${c.n} คน`), 5), '–', 'ตรวจทะเบียนรายวิชา อาจเป็นนักเรียนที่ไม่ลงทะเบียนหรือไม่มีผล ไม่ถือเป็นข้อผิดพลาดทันที');
      }
      if (d.kind === 'rooms') for (const [room, v] of group(d.rows, r => r[F.room])) {
        const mx = Math.max(...v.map(r => r[F.total] ?? rowSum(r))), low = v.filter(r => (r[F.total] ?? rowSum(r)) < mx);
        if (low.length && low.length < v.length && low.length <= v.length / 2) push(2, `${at} ห้อง ${room}`, 'จำนวนนักเรียนในห้องเดียวกันไม่เท่ากันทุกวิชา', listed(low.map(r => `${r[0]} ${r[F.total]} คน`), 4), `วิชาอื่น ${mx} คน`, Math.min(...low.map(r => r[F.total])) - mx, 'ตรวจรายชื่อผู้ไม่มีผลในวิชาดังกล่าว');
        const z = v.filter(r => !isAct(r) && r[F.g + 7] > 0), rest = d.rows.filter(r => r[F.room] !== room && r[F.g + 7] > 0);
        if (z.length >= 5 && z.length / v.filter(r => !isAct(r)).length >= .5) push(2, `${at} ห้อง ${room}`, 'ผลการเรียน 0 กระจุกอยู่ในห้องเดียวเกือบทุกวิชา', `${z.length} วิชา รวม ${z.reduce((s, r) => s + r[F.g + 7], 0)} รายการ`, `ห้องอื่นรวม ${rest.length} รายการ`, '–', 'ข้อสันนิษฐาน: อาจเป็นนักเรียนคนเดิม ให้ตรวจ ปพ.5 และสถานะนักเรียน');
      }
      // ตารางที่เหมือนกันทุกช่องระหว่างวิชา
      for (const [, v] of group(graded(cs).filter(c => c.g.filter(Boolean).length >= 4 && c.n >= 20), c => c.g.join())) if (v.length > 1) push(2, at, 'ผลการเรียนเหมือนกันทุกช่องระหว่างวิชา', v.map(c => c.code).join(' = '), `ผู้เรียนวิชาละ ${v[0].n} คน`, '–', 'ตรวจว่าคัดลอกแถวมาหรือไม่');
      // ตารางเหมือนปีอื่น
      for (const o of all || []) if (o.year !== d.year && o.term === d.term && o.level === d.level) {
        const m = new Map(courses([o]).map(c => [c.code, c.g.join()])), same = graded(cs).filter(c => m.get(c.code) === c.g.join()), com = graded(cs).filter(c => m.has(c.code));
        if (com.length >= 5 && same.length / com.length >= .8) push(1, at, `ข้อมูลเหมือนปีการศึกษา ${o.year} ทุกช่อง ${same.length} จาก ${com.length} วิชา`, `ปี ${d.year}`, `ปี ${o.year}`, '0', 'ตารางของปีใดปีหนึ่งน่าจะยังไม่ได้อัปเดต อย่าใช้เปรียบเทียบระหว่างปีจนกว่าจะแก้');
      }
    }
    if (sets.length) {
      const g = agg(sets.flatMap(d => d.rows).filter(r => !isAct(r)));
      if (g.g[7] + g.special === 0 && g.graded > 500) push(2, `ปีการศึกษา ${year}`, 'ไม่มีผล 0 ร มส หรือ มผ แม้แต่รายการเดียว', '0 รายการ', `จาก ${nf(g.graded)} รายการ`, '–', 'ยืนยันว่าเป็นผลหลังแก้ตัว หรือไฟล์ตัดสถานะเหล่านี้ออก');
      const miss = [];
      for (const t of [...new Set(sets.map(s => s.term))].sort()) { const no = [1, 2, 3, 4, 5, 6].filter(l => !sets.some(s => s.term === t && s.level === l)); if (no.length) miss.push(`ภาคเรียนที่ ${t}: ${no.map(l => 'ม.' + l).join(' ')}`); }
      if (miss.length) push(2, `ปีการศึกษา ${year}`, 'ข้อมูลบางระดับชั้นยังไม่มีในระบบ', miss.join(' / '), 'ต้องครบ ม.1–ม.6 จึงสรุประดับโรงเรียนได้', '–', 'อัปโหลดไฟล์ของชั้นที่ขาด');
      if (!sets.some(s => s.term === 2)) push(2, `ปีการศึกษา ${year}`, 'ยังไม่มีข้อมูลภาคเรียนที่ 2', 'มีเฉพาะภาคเรียนที่ 1', '–', '–', 'สรุปได้เฉพาะภาคเรียนที่ 1 ยังไม่ใช่ผลทั้งปี');
      const lv = [...new Set(sets.map(s => s.level))].sort(), ref = t => sets.some(s => s.term === t), two12 = l => `ม.${l} ภาค 1 ${hc[l][1].t} ภาค 2 ${hc[l][2].t}${hc[l][1].est || hc[l][2].est ? ' (ประมาณ)' : ''}`, two = lv.filter(l => termDiff(hc[l]) && !hc[l].note), yr = lv.filter(l => hc[l]?.y && hc[l][1] && hc[l][2] && ![hc[l][1].t, hc[l][2].t].includes(hc[l].y.t));
      if (two.length) push(2, `ปีการศึกษา ${year}`, 'จำนวนนักเรียนสองภาคเรียนไม่เท่ากัน ยังไม่ระบุเหตุผล', two.map(l => two12(l)).join(', '), 'แยกคำนวณตามภาคเรียน', two.map(l => `ม.${l} ${termDiff(hc[l]) > 0 ? '+' : ''}${termDiff(hc[l])}`).join(', '), 'ไม่ถือเป็นข้อผิดพลาด ให้บันทึกเหตุผล เช่น ย้ายเข้า ย้ายออก ในหน้าข้อมูล');
      if (yr.length) push(2, `ปีการศึกษา ${year}`, 'ยอดนักเรียนทั้งปีในไฟล์ไม่ตรงกับภาคเรียนใด', yr.map(l => `ม.${l} ${hc[l].y.t}`).join(', '), yr.map(l => two12(l)).join(', '), '–', 'ตรวจว่ายอดทั้งปีนับ ณ วันใด');
      const noBase = lv.filter(l => !hc[l]?.y && [1, 2].some(t => ref(t) && (!hc[l]?.[t] || hc[l][t].est)));
      if (noBase.length) push(2, `ปีการศึกษา ${year}`, 'ยังไม่มีจำนวนนักเรียนของชั้น', noBase.map(l => 'ม.' + l).join(' '), '–', '–', 'กรอกจำนวนนักเรียนของแต่ละภาคเรียนในหน้าข้อมูล');
    }
    const EV = evalsOf(info), seenKey = new Set(), off = new Map();
    for (const e of EV) {
      const k = evalKey(e), nm = e.title || evalTitle(e);
      if (seenKey.has(k)) push(1, nm, 'มีผลประเมินข้อเดียวกันซ้ำกันสองชุด', '2 ชุด', 'ควรมี 1 ชุด', 1, 'ลบชุดที่ไม่ใช้ในหน้าคุณภาพผู้เรียน', e.kind); seenKey.add(k);
      for (const l in e.rows) {
        const t = e.rows[l][0], n = rowN(e.rows[l]), h = e.term ? hc[l]?.[e.term] : hc[l]?.y;
        if (n !== t) push(1, `${nm} ม.${l}`, 'ผลรวมระดับคุณภาพไม่เท่ากับจำนวนนักเรียน', t, n, n - t, n < t ? 'ตรวจนักเรียนที่ยังไม่มีผลประเมิน' : 'ตรวจการนับซ้ำในแต่ละระดับคุณภาพ', e.kind);
        if (h && !h.est && h.t !== t) { const q = `${e.kind}|${e.term}|${l}`; off.has(q) ? off.get(q).n++ : off.set(q, { e, l, t, h, n: 1 }); }
      }
    }
    for (const { e, l, t, h, n } of off.values()) push(2, `${KIND[e.kind].name} ${TERMS[e.term]} ม.${l}`, 'จำนวนนักเรียนในตารางประเมินไม่ตรงกับประชากรอ้างอิง', `${t} คน (${n} ตาราง)`, `${h.t} คน (${h.from})`, t - h.t, 'ตรวจว่านับ ณ วันเดียวกันหรือไม่ ไม่ปรับยอดให้ตรงกัน', e.kind);
    for (const k in KIND) for (const w of critStatus(info, k, year).warn) push(2, `เกณฑ์ประเมิน${KIND[k].name}`, w, '–', '–', '–', 'ยืนยันชื่อระดับและปีที่ใช้กับงานวัดผล แล้วแก้ในหน้าคุณภาพผู้เรียน', 'crit');
    return out.sort((a, b) => a.sev - b.sev);
  }

  /* ---------- สถานะของข้อมูลก่อนออกรายงาน ---------- */
  const SEV = { 1: 'ERROR', 2: 'WARNING', 3: 'WARNING' }, STATUS = { PASS: 'ผ่านการตรวจสอบ', WARNING: 'มีประเด็นที่ควรตรวจสอบ', ERROR: 'พบข้อผิดพลาด', PENDING: 'ข้อมูลยังไม่ครบ' };
  const worst = a => ['ERROR', 'PENDING', 'WARNING'].find(s => a.includes(s)) || 'PASS';
  // สิ่งที่ยังขาด แยกตามหมวด: คืน {หมวด: [ข้อความ]}
  function missing(sets, info) {
    const o = { pop: [], cur: [], grade: [], attr: [], comp: [], read: [], crit: [] }, all = [1, 2, 3, 4, 5, 6], hc = headcount(sets, info), lv = a => a.map(l => 'ม.' + l).join(' ');
    for (const t of [1, 2]) {
      const no = all.filter(l => !hc[l]?.[t] || hc[l][t].est); if (no.length) o.pop.push(`จำนวนนักเรียนจริงภาคเรียนที่ ${t} ของ ${lv(no)}`);
      if (!info?.refDate?.[t]) o.pop.push(`วันอ้างอิงของจำนวนนักเรียนภาคเรียนที่ ${t}`);
      const g = all.filter(l => !sets.some(s => s.term === t && s.level === l)); if (g.length) o.grade.push(`ผลการเรียนภาคเรียนที่ ${t} ของ ${lv(g)}`);
    }
    const cl = all.filter(l => !(info?.curriculum || []).some(c => c.level === l)); if (cl.length) o.cur.push(`โครงสร้างหลักสูตรของ ${lv(cl)}`);
    for (const kind in KIND) {
      const ev = evalsOf(info, kind), need = kind === 'read' ? [0] : [...KIND[kind].items.keys()].map(i => i + 1).concat(kind === 'attr' ? Object.keys(info?.attrExtra || {}).map(Number) : []);
      const lack = i => { const has = t => ev.find(e => e.item === i && e.term === t)?.rows || {}; return all.filter(l => !has(0)[l] && !(has(1)[l] && has(2)[l])); };
      const none = need.filter(i => lack(i).length === 6), some = need.filter(i => lack(i).length && lack(i).length < 6);
      if (none.length === need.length) o[kind].push(ev.some(e => !e.item) ? 'ผลแยกรายข้อ (มีเฉพาะผลสรุปรวม)' : ev.length ? 'ผลครบทั้งสองภาคเรียนหรือทั้งปี' : 'ผลการประเมินทั้งหมด'); else if (none.length) o[kind].push(`ผล${KIND[kind].unit} ${none.join(', ')}`);
      for (const i of some) o[kind].push(`${itemName(kind, i, info)} ของ ${lv(lack(i))}`);
      const c = critStatus(info, kind); if (c.miss.length) o.crit.push(`${KIND[kind].name}: ${c.miss.join(', ')}`);
    }
    return o;
  }
  const SECT = { pop: 'ประชากรนักเรียน', cur: 'โครงสร้างหลักสูตร', grade: 'ผลสัมฤทธิ์ทางการเรียน', attr: KIND.attr.name, comp: KIND.comp.name, read: KIND.read.name, crit: 'เกณฑ์ประเมิน' };
  // สถานะรายหมวด และคำตอบ 7 ข้อก่อนสร้างรายงาน
  function quality(sets, info, all) {
    const is = check(sets, info, all), ms = missing(sets, info), sec = {};
    for (const k in SECT) { const m = is.filter(i => i.cat === k), e = m.filter(i => i.sev === 1).length; sec[k] = { name: SECT[k], st: worst([...(ms[k].length ? ['PENDING'] : []), ...m.map(i => SEV[i.sev])]), miss: ms[k], err: e, warn: m.length - e }; }
    // ผลประเมินที่เกณฑ์ยังไม่ครบ ถือว่ายัง PENDING ด้วย
    for (const k in KIND) { const c = critStatus(info, k, sets[0]?.year); if (c.miss.length) { sec[k].miss = [...sec[k].miss, `เกณฑ์ประเมิน (${c.miss.join(', ')})`]; sec[k].st = worst([sec[k].st, 'PENDING']); } }
    const by = f => { const m = is.filter(f); return { st: worst(m.map(i => SEV[i.sev])), n: m.length }; }, cnt = (r, ok) => r.n ? `พบ ${r.n} รายการ` : ok, lack = Object.values(ms).flat(), dup = by(i => /ซ้ำ|เหมือน/.test(i.topic)), dif = by(i => /ไม่เท่ากับ|ไม่ตรงกับ|สลับ/.test(i.topic)), pct = by(i => /ร้อยละ/.test(i.topic)), any = by(() => true), pop = by(i => i.cat === 'pop' || /ประชากรอ้างอิง|มากกว่าจำนวนนักเรียน/.test(i.topic)), cw = by(i => i.cat === 'crit');
    // ตรวจสูตรของแอปเอง: ร้อยละทุกระดับของแต่ละตารางต้องรวมได้ 100
    const g = agg(sets.flatMap(d => d.rows).filter(r => !isAct(r))), self = !g.n || Math.abs([...g.g, ...g.s].reduce((s, x) => s + x / g.n * 100, 0) - 100) < 1e-6;
    const qa = [
      ['ข้อมูลครบถ้วนหรือไม่', lack.length ? 'PENDING' : 'PASS', lack.length ? `ยังขาด ${lack.length} รายการ` : 'ครบทุกหมวด'],
      ['ข้อมูลผ่านการตรวจสอบหรือไม่', any.st, cnt(any, 'ไม่พบประเด็น')],
      ['ฐานประชากรถูกต้องหรือไม่', worst([pop.st, ms.pop.length ? 'PENDING' : 'PASS']), [pop.n && `พบ ${pop.n} รายการ`, ms.pop.length && `ยังขาด ${ms.pop.length} รายการ`].filter(Boolean).join(' ') || 'ตรงกับประชากรอ้างอิง'],
      ['สูตรคำนวณร้อยละถูกต้องหรือไม่', self ? pct.st : 'ERROR', pct.n ? `ร้อยละในไฟล์ต้นฉบับผิด ${pct.n} รายการ รายงานใช้ค่าที่คำนวณใหม่` : 'ร้อยละทุกระดับรวมได้ 100'],
      ['มีข้อมูลซ้ำหรือไม่', dup.st, cnt(dup, 'ไม่พบข้อมูลซ้ำ')],
      ['มีรายการที่ยอดไม่ตรงกันหรือไม่', dif.st, cnt(dif, 'ยอดตรงกันทุกรายการ')],
      ['เกณฑ์ประเมินตรงกับปีการศึกษาหรือไม่', worst([cw.st, ms.crit.length ? 'PENDING' : 'PASS']), ms.crit.length ? `เกณฑ์ยังไม่ครบ ${ms.crit.length} ด้าน` : cnt(cw, 'ครบและตรงปี')]
    ].map(([q, st, note]) => ({ q, st, note }));
    return { issues: is, sec, qa, miss: ms, st: worst(qa.map(x => x.st)) };
  }

  // เทียบสองปี เฉพาะชั้นและภาคเรียนที่มีทั้งคู่
  function compare(A, B) {
    const ka = new Set(A.map(d => d.term + '-' + d.level)), kb = new Set(B.map(d => d.term + '-' + d.level)), common = [...ka].filter(k => kb.has(k)).sort();
    const pick = S => graded(courses(S.filter(d => common.includes(d.term + '-' + d.level))));
    const a = pick(A), b = pick(B), mb = new Map(b.map(c => [c.term + c.level + c.code, c]));
    const pairs = a.filter(c => mb.has(c.term + c.level + c.code)).map(c => ({ a: c, b: mb.get(c.term + c.level + c.code) }));
    pairs.forEach(p => p.d = p.b.mean - p.a.mean);
    return { common, a, b, pairs };
  }

  // แนวทางของ สพฐ. ใช้อ้างอิงเท่านั้น ไม่นำไปตัดสินผลหรือแทนเกณฑ์ของโรงเรียนเอง หน้า = เลขหน้าที่พิมพ์ในเล่ม
  const GUIDE = { read: {
    source: 'แนวทางการพัฒนาและประเมินการอ่าน คิดวิเคราะห์ และเขียน ตามหลักสูตรแกนกลางการศึกษาขั้นพื้นฐาน พุทธศักราช 2551 สำนักวิชาการและมาตรฐานการศึกษา สพฐ.',
    pages: 'หน้า 5, 9, 229–231',
    levels: [
      { name: 'ไม่ผ่าน', desc: 'ไม่มีผลงานที่แสดงถึงความสามารถในการอ่าน คิดวิเคราะห์ และเขียน หรือถ้ามีผลงาน ผลงานนั้นยังมีข้อบกพร่องที่ต้องได้รับการปรับปรุงแก้ไขหลายประการ', cond: '0–49 คะแนน' },
      { name: 'ผ่าน', desc: 'มีผลงานที่แสดงถึงความสามารถในการอ่าน คิดวิเคราะห์ และเขียน ที่มีข้อบกพร่องบางประการ', cond: '50–64 คะแนน' },
      { name: 'ดี', desc: 'มีผลงานที่แสดงถึงความสามารถในการอ่าน คิดวิเคราะห์ และเขียน ที่มีคุณภาพเป็นที่ยอมรับ', cond: '65–79 คะแนน' },
      { name: 'ดีเยี่ยม', desc: 'มีผลงานที่แสดงถึงความสามารถในการอ่าน คิดวิเคราะห์ และเขียน ที่มีคุณภาพดีเลิศอยู่เสมอ', cond: '80–100 คะแนน' }],
    notes: ['ความหมายของระดับอยู่หน้า 9 ช่วงคะแนนอยู่หน้า 231 เป็นตัวอย่างที่คู่มือเสนอว่า “อาจกำหนด” เมื่อใช้แบบทดสอบ ไม่ใช่ข้อบังคับ', 'ระดับมัธยมศึกษาใช้ผลการประเมินในภาคเรียนที่ 2 พิจารณาการเลื่อนชั้น (หน้า 229)'],
    items: [['ม.1–3', ['สามารถคัดสรรสื่อที่ต้องการอ่านเพื่อหาข้อมูลสารสนเทศได้ตามวัตถุประสงค์ สามารถสร้างความเข้าใจและประยุกต์ใช้ความรู้จากการอ่าน', 'สามารถจับประเด็นสำคัญและประเด็นสนับสนุน โต้แย้ง', 'สามารถวิเคราะห์ วิจารณ์ ความสมเหตุสมผล ความน่าเชื่อถือ ลำดับความและความเป็นไปได้ของเรื่องที่อ่าน', 'สามารถสรุปคุณค่า แนวคิด แง่คิดที่ได้จากการอ่าน', 'สามารถสรุป อภิปราย ขยายความ แสดงความคิดเห็น โต้แย้ง สนับสนุน โน้มน้าว โดยการเขียนสื่อสารในรูปแบบต่าง ๆ เช่น ผังความคิด เป็นต้น']],
      ['ม.4–6', ['สามารถอ่านเพื่อการศึกษาค้นคว้า เพิ่มพูนความรู้ ประสบการณ์ และการประยุกต์ใช้ในชีวิตประจำวัน', 'สามารถจับประเด็นสำคัญ ลำดับเหตุการณ์จากการอ่านสื่อที่มีความซับซ้อน', 'สามารถวิเคราะห์สิ่งที่ผู้เขียนต้องการสื่อสารกับผู้อ่าน และสามารถวิพากษ์ ให้ข้อเสนอแนะในแง่มุมต่าง ๆ', 'สามารถประเมินความน่าเชื่อถือ คุณค่า แนวคิดที่ได้จากสิ่งที่อ่านอย่างหลากหลาย', 'สามารถเขียนแสดงความคิดเห็น โต้แย้ง สรุป โดยมีข้อมูลอธิบายสนับสนุนอย่างเพียงพอและสมเหตุสมผล']]],
  } };
  const SCOPE = { school: 'เกณฑ์ที่สถานศึกษากำหนด', guide: 'เกณฑ์ที่สถานศึกษานำมาจากแนวทางของ สพฐ.', national: 'ข้อกำหนดระดับชาติ' };
  // ชื่อระดับของชุดหนึ่งตรงกับแนวทางของ สพฐ. หรือไม่ (null = ไม่มีให้เทียบ)
  const guideSame = (kind, names) => !GUIDE[kind] || !names?.length ? null : GUIDE[kind].levels.map(l => l.name).join() === names.join();
  const API = { GUIDE, SCOPE, guideSame, GP, GL, SL, F, AREA, AREA_ORDER, parse, courses, group, sumOf, graded, rooms, headcount, termDiff, enrollFromEvals, docxRows, wordRows, check, compare, KIND, LEVELS, TERMS, QHEAD, QEND, STATUS, SEV, SECT, itemName, evalTitle, evalKey, evalsOf, evalAt, goodAt, statOf, evalStat, rowN, critNames, critStatus, missing, quality, personal, agg, key, txt, arab, num, f2, nf, rowSum, isAct };
  if (typeof module !== 'undefined') module.exports = API; else root.E = API;
})(typeof window !== 'undefined' ? window : globalThis);
