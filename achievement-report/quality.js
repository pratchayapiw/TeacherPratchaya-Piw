/* หน้าคุณภาพผู้เรียน: ผลประเมิน 3 ด้าน กรอกเอง และเกณฑ์ระดับคุณภาพรายปี
   รับ A (ความสามารถของ app.js: esc, opts, upd, ask, toast, render, S) แล้วคืน view และ bind */
(function (root) {
  const { KIND, TERMS, nf } = E, pc = x => x == null ? '–' : x.toFixed(1) + '%', LV = l => 'ม.' + l;
  const tint = (i, n) => i === 0 ? 'var(--red)' : `color-mix(in srgb,var(--bar) ${Math.round(30 + 70 * i / (n - 1))}%,var(--bg))`;
  const pill = s => `<span class="pill st-${s}">${{ PASS: '✓', WARNING: '!', ERROR: '✕', PENDING: '…' }[s]} ${s}</span>`;
  const stacked = (e, s) => `<div class="tr" role="img" aria-label="${A.esc(e.levels.map((n, i) => `${n} ${pc(s.pct[i])}`).join(', '))}">${e.levels.map((n, i) => s.c[i] ? `<i style="width:${s.c[i] / (s.n || 1) * 100}%;background:${tint(i, e.levels.length)}" title="${A.esc(n)}: ${nf(s.c[i])} คน (${pc(s.pct[i])})"></i>` : '').join('')}</div>`;
  const legend = L => `<p class="key">${L.map((n, i) => `<span><i style="background:${tint(i, L.length)}"></i>${A.esc(n)}</span>`).join('')}</p>`;
  let A;

  // แถบภาพรวมรายข้อ ใช้ทั้งหน้าภาพรวมและหน้าคุณภาพผู้เรียน
  function bars(info, kind, term, pick) {
    const ev = E.evalsOf(info, kind).filter(e => e.term === term), first = ev[0]; if (!ev.length) return '';
    return `<div class="bars q">${ev.map(e => { const s = E.statOf(e, info); if (!s) return ''; const n = `${e.item ? e.item + '. ' : ''}${A.esc(E.itemName(kind, e.item, info))}${s.part ? ' *' : ''}`; return `<div class="b"><span>${pick ? `<button class="lk" data-qi="${e.item}">${n}</button>` : n}</span>${stacked(e, s)}<b>${pc(s.goodPct)}</b></div>`; }).join('')}</div>${legend(first.levels)}<p class="mut">ตัวเลขท้ายแถบคือร้อยละระดับดีขึ้นไป${ev.some(e => E.statOf(e, info)?.part) ? ' * ผลยังไม่ครบทุกคน ใช้เฉพาะผู้มีผลเป็นฐาน' : ''}</p>`;
  }
  const termsWith = (info, kind) => [0, 1, 2].filter(t => E.evalsOf(info, kind).some(e => e.term === t));

  function view(info, q, sets) {
    const { S, esc, opts } = A, y = S.year, k = S.qk, K = KIND[k], extra = Object.keys(info.attrExtra || {}).map(Number), has = E.evalsOf(info, k);
    const items = [...(k === 'comp' || k === 'attr' && !has.some(e => !e.item) ? [] : [0]), ...K.items.map((_, i) => i + 1), ...(k === 'attr' ? extra : [])]; if (!items.includes(S.qi)) S.qi = items[0];
    const ev = E.evalAt(info, k, S.qi, S.qt), L = ev?.levels || (E.critNames(info, k).length > 1 ? E.critNames(info, k) : has[0]?.levels), hc = E.headcount(sets, info), sc = q.sec[k], c = info.criteria?.[k] || {}, cs = E.critStatus(info, k, y), gi = L ? E.goodAt(L, info.criteria?.[k]) : null;
    const id = (l, i) => `qv-${y}-${k}-${S.qi}-${S.qt}-${l}-${i}`, inp = (i, v, ph, lab, w) => `<input id="${i}" value="${esc(v ?? '')}" placeholder="${esc(ph || '')}" aria-label="${esc(lab)}" ${w || ''}>`;
    const grid = !L ? `<p class="msg">${pill('PENDING')} ยังไม่มีชื่อระดับคุณภาพของด้านนี้ กำหนดเกณฑ์ด้านล่างก่อน แล้วจึงกรอกจำนวนนักเรียน</p>` : `<div class="scroll"><table class="en"><thead><tr><th class="l">ชั้น</th><th>นักเรียนทั้งหมด</th>${L.map(n => `<th>${esc(n)}</th>`).join('')}<th>รวม</th><th>ส่วนต่าง</th><th>ดีขึ้นไป</th></tr></thead><tbody>${[1, 2, 3, 4, 5, 6].map(l => {
      const r = ev?.rows[l], h = S.qt ? hc[l]?.[S.qt] : hc[l]?.y, n = r && E.rowN(r), st = r && E.evalStat([r], gi);
      return `<tr><td class="l">${LV(l)}</td>${[0, ...L.map((_, i) => i + 1)].map(i => `<td><input inputmode="numeric" id="${id(l, i)}" data-q="${l},${i}" aria-label="${LV(l)} ${i ? esc(L[i - 1]) : 'นักเรียนทั้งหมด'}" value="${r ? r[i] ?? '' : ''}" placeholder="${!i && h ? h.t : ''}"></td>`).join('')}<td>${r ? nf(n) : '–'}</td><td>${r ? n === r[0] ? '0' : `<b style="color:var(--red)">${n - r[0] > 0 ? '+' : ''}${n - r[0]}</b>` : '–'}</td><td>${st ? pc(st.goodPct) + (st.part ? ' *' : '') : '–'}</td></tr>`;
    }).join('')}</tbody></table></div><p class="mut">ช่องสีจางคือจำนวนนักเรียนอ้างอิง${S.qt ? 'ของภาคเรียนนี้' : 'ทั้งปีจากไฟล์'} แอปไม่เติมหรือปรับยอดให้เอง</p>`;
    const other = [...A.years.keys()].filter(z => z !== y && A.years.get(z)?.criteria?.[k]?.levels?.length).sort((a, b) => b - a);
    return `<h2>คุณภาพผู้เรียน ปีการศึกษา ${y}</h2><p>บันทึกเฉพาะจำนวนนักเรียนในแต่ละระดับคุณภาพ ไม่เก็บชื่อ รหัส หรือผลรายบุคคล</p>
    <div class="sw">${Object.keys(KIND).map(x => `<button data-qk="${x}" aria-pressed="${x === k}">${KIND[x].name} ${pill(q.sec[x].st)}</button>`).join('')}</div>
    <div class="sw" style="margin-top:10px">${TERMS.map((t, i) => `<button data-qt="${i}" aria-pressed="${S.qt === i}">${t}${termsWith(info, k).includes(i) ? '' : ' (ยังไม่มีข้อมูล)'}</button>`).join('')}</div>
    ${sc.miss.length ? `<p class="msg">${pill('PENDING')} ยังขาด ${esc(sc.miss.join(', '))}</p>` : ''}${sc.err ? `<p class="msg bad">${pill('ERROR')} พบข้อผิดพลาด ${sc.err} รายการ <a href="#checks">ดูรายการ</a></p>` : ''}
    <h3>${K.name} ${TERMS[S.qt]}</h3>${bars(info, k, S.qt, true) || '<p class="mut">ยังไม่มีผลการประเมินของรอบนี้</p>'}${k === 'comp' ? '<p class="mut">แสดงแยก 5 ด้าน ไม่รวมเป็นค่าเดียว เพราะยังไม่มีหลักเกณฑ์รองรับ</p>' : ''}
    <h3>กรอกหรือแก้ไขรายชั้น</h3><div class="filt"><label>รายการประเมิน<select id="qi">${opts(items.map(i => [i, `${i ? i + '. ' : ''}${E.itemName(k, i, info)}`]), S.qi)}</select></label><button id="qtpl">แบบฟอร์ม Excel ผลประเมิน</button>${ev ? '<button id="qdel">ลบตารางนี้</button>' : ''}</div>${grid}
    <div class="f"><label class="wide">แหล่งข้อมูลของตารางนี้${inp('qsrc', ev?.src || ev?.sheet, 'เช่น ชื่อไฟล์หรือบันทึกข้อความ', 'แหล่งข้อมูล', ev ? 'maxlength="160"' : 'disabled')}</label><label class="wide">หลักฐานประกอบของด้านนี้ (ระบุชื่อเอกสาร ไม่ใส่ข้อมูลรายบุคคล)${inp('qevi', info.evidence?.[k], 'เช่น แบบสรุปผลประเมินระดับชั้น เลขที่คำสั่ง', 'หลักฐานประกอบ', 'maxlength="300"')}</label></div>
    ${k === 'attr' ? `<h4>คุณลักษณะเพิ่มเติมของสถานศึกษา</h4><p class="mut">แยกจาก 8 ข้อหลัก ${extra.length ? 'ตอนนี้มี ' + extra.map(n => `${n}. ${esc(info.attrExtra[n])}`).join(', ') : 'ยังไม่มี'}</p><div class="row"><input id="qx" maxlength="80" placeholder="ชื่อคุณลักษณะ" aria-label="ชื่อคุณลักษณะเพิ่มเติม" style="width:min(320px,100%)"><button id="qxa">เพิ่มข้อ</button></div>` : ''}
    <h3>เกณฑ์ระดับคุณภาพ ปีการศึกษา ${y} ${pill(cs.st)}</h3><p>กรอกตามหลักสูตรสถานศึกษาหรือเอกสารที่ใช้จริง เรียงจากระดับต่ำไปสูง ${cs.miss.length ? `<b>ยังขาด ${esc(cs.miss.join(', '))}</b>` : ''}</p>${cs.warn.map(w => `<p class="msg">${pill('WARNING')} ${esc(w)}</p>`).join('')}
    <div class="scroll"><table class="cr"><thead><tr><th class="l">ชื่อระดับ</th><th class="l">คำอธิบายหรือตัวบ่งชี้</th><th class="l">คะแนนหรือเงื่อนไข</th><th></th></tr></thead><tbody>${(c.levels || []).map((l, i, a) => `<tr>${[['name', 'ชื่อระดับ'], ['desc', 'คำอธิบาย'], ['cond', 'เงื่อนไข']].map(([f, t]) => `<td class="l"><input id="ql-${i}-${f}" data-ql="${i},${f}" maxlength="400" aria-label="${t} ระดับที่ ${i + 1}" value="${esc(l[f] || '')}"></td>`).join('')}<td><button data-qm="${i},-1" aria-label="เลื่อนขึ้น" ${i ? '' : 'disabled'}>↑</button> <button data-qm="${i},1" aria-label="เลื่อนลง" ${i < a.length - 1 ? '' : 'disabled'}>↓</button> <button data-qr="${i}" aria-label="ลบระดับ">ลบ</button></td></tr>`).join('') || '<tr><td class="l" colspan="4">ยังไม่ได้กำหนดระดับ</td></tr>'}</tbody></table></div>
    <div class="row"><button id="qla">เพิ่มระดับ</button>${other.length ? `<button id="qcp" data-y="${other[0]}">คัดลอกเกณฑ์จากปี ${other[0]}</button>` : ''}</div>
    <div class="f"><label class="wide">เอกสารอ้างอิง${inp('qc-source', c.source, 'ชื่อระเบียบหรือหลักสูตร ข้อ และวันที่ประกาศ', 'เอกสารอ้างอิง', 'data-qc="source" maxlength="400"')}</label><label>ผู้กำหนดเกณฑ์<select id="qc-scope" data-qc="scope">${opts([['school', 'สถานศึกษากำหนด'], ['guide', 'นำมาจากแนวทางของ สพฐ.'], ['national', 'ข้อกำหนดระดับชาติ']], c.scope || 'school')}</select></label><label>เริ่มใช้ (ปีหรือวันที่ พ.ศ.)${inp('qc-effective', c.effective, 'เช่น ปีการศึกษา 2567', 'เริ่มใช้', 'data-qc="effective" maxlength="60"')}</label><label>ตรวจสอบกับเอกสารจริงเมื่อ${inp('qc-checked', c.checked, '', 'วันที่ตรวจสอบเกณฑ์', 'data-qc="checked" type="date"')}</label><label>นับ “ดีขึ้นไป” ตั้งแต่ระดับ<select id="qc-good" data-qc="good">${opts([['', 'ระดับชื่อ “ดี”'], ...(c.levels || []).filter(l => l.name).map(l => [l.name, l.name])], c.good || '')}</select></label></div>${guide(info, k)}`;
  }

  // แนวทางของ สพฐ. เป็นข้อมูลอ้างอิง โรงเรียนต้องกดเลือกเองจึงจะกลายเป็นเกณฑ์ของปีนั้น
  function guide(info, k) {
    const g = E.GUIDE[k], { esc } = A; if (!g) return '';
    const d = E.evalsOf(info, k)[0]?.levels, c = E.critNames(info, k), cmp = (n, v) => v?.length ? `<li>${pill(E.guideSame(k, v) ? 'PASS' : 'WARNING')} ${n}: ${esc(v.join(' '))} ${E.guideSame(k, v) ? 'ตรงกับ' : 'ไม่ตรงกับ'}แนวทางของ สพฐ.</li>` : '';
    return `<h3>แนวทางของ สพฐ. (อ้างอิง)</h3><p class="mut">${esc(g.source)} ${esc(g.pages)}</p><ul>${cmp('ไฟล์ผลประเมิน', d)}${cmp('เกณฑ์ที่ตั้งไว้', c)}</ul>
    <div class="scroll"><table class="cr"><thead><tr><th class="l">ระดับ</th><th class="l">ความหมาย</th><th class="l">ช่วงคะแนนตัวอย่าง</th></tr></thead><tbody>${g.levels.map(l => `<tr><td class="l">${l.name}</td><td class="l" style="white-space:normal;min-width:260px">${l.desc}</td><td class="l">${l.cond}</td></tr>`).join('')}</tbody></table></div>
    ${g.notes.map(n => `<p class="mut">${n}</p>`).join('')}<div class="row"><button id="qguide">ใช้แนวทางของ สพฐ. เป็นเกณฑ์ปีนี้</button></div>`;
  }

  function bind(info) {
    const { S, upd, ask, toast, render, $ } = A, k = S.qk, y = S.year, on = (s, e, f) => { const x = $(s); if (x) x[e] = f; }, all = (s, f) => document.querySelectorAll('#main ' + s).forEach(f), key = `${k}-${S.qi}-${S.qt}`, nm = E.evalTitle({ kind: k, item: S.qi, term: S.qt, name: E.itemName(k, S.qi, info) });
    all('[data-qk]', b => b.onclick = () => { S.qk = b.dataset.qk; S.qi = S.qk === 'read' ? 0 : 1; S.qt = termsWith(info, S.qk)[0] ?? 0; render(); }); all('[data-qt]', b => b.onclick = () => { S.qt = +b.dataset.qt; render(); }); all('[data-qi]', b => b.onclick = () => { S.qi = +b.dataset.qi; render(); $('#qi')?.focus(); }); on('#qi', 'onchange', e => { S.qi = +e.target.value; render(); });
    all('[data-q]', i => i.onchange = () => {
      const [l, n] = i.dataset.q.split(',').map(Number), v = E.num(i.value); if (i.value.trim() && (v == null || v < 0 || v % 1)) { i.value = ''; return toast('ใส่เป็นจำนวนเต็ม'); }
      let old, lab; upd(o => {
        const L = (o.evals || []).find(e => E.evalKey(e) === key), names = E.critNames(o, k); let e = L;
        if (!e) { e = { year: y, kind: k, item: S.qi, term: S.qt, title: nm, levels: names.length > 1 ? names : E.evalsOf(o, k)[0]?.levels || E.LEVELS, rows: {}, src: 'กรอกในแอป', ...(k === 'attr' && S.qi > 8 ? { name: E.itemName(k, S.qi, o) } : {}) }; (o.evals ||= []).push(e); }
        lab = n ? (e.levels || E.LEVELS)[n - 1] : 'นักเรียนทั้งหมด'; const w = (e.levels || E.LEVELS).length + 1, r = e.rows[l] || Array(w).fill(0); old = e.rows[l]?.[n]; r[n] = v || 0; e.rows[l] = r; if (!r.some(Boolean)) delete e.rows[l]; if (!Object.keys(e.rows).length) o.evals = o.evals.filter(x => x !== e);
      }, 'แก้ไข', () => `${nm} ${LV(l)} ${lab}: ${old ?? 'ว่าง'} เป็น ${v ?? 'ว่าง'}`);
    });
    on('#qsrc', 'onchange', e => upd(o => { o.evals.find(x => E.evalKey(x) === key).src = e.target.value.trim(); }, 'แก้ไข', () => 'แหล่งข้อมูล ' + nm));
    on('#qevi', 'onchange', e => upd(o => { (o.evidence ||= {})[k] = e.target.value.trim(); }, 'แก้ไข', () => 'หลักฐานประกอบ ' + KIND[k].name));
    on('#qdel', 'onclick', async () => { if (await ask(`ลบ${nm} ปีการศึกษา ${y} ทุกชั้น`, 'ลบตาราง')) upd(o => { o.evals = o.evals.filter(x => E.evalKey(x) !== key); }, 'ลบ', () => nm); });
    on('#qxa', 'onclick', () => { const v = $('#qx').value.trim(); if (!v) return toast('ใส่ชื่อคุณลักษณะก่อน'); let n; upd(o => { const x = o.attrExtra ||= {}; n = Math.max(8, ...Object.keys(x).map(Number)) + 1; x[n] = v; S.qi = n; }, 'แก้ไข', () => `เพิ่มคุณลักษณะข้อที่ ${n} ${v}`); });
    on('#qtpl', 'onclick', () => A.template());
    const crit = (f, what) => upd(o => { const c = (o.criteria ||= {})[k] ||= { levels: [], scope: 'school' }; f(c); }, 'แก้ไข', () => `เกณฑ์${KIND[k].name}: ${what}`);
    all('[data-ql]', i => i.onchange = () => { const [n, f] = i.dataset.ql.split(','); crit(c => { const was = c.levels[n].name; c.levels[n][f] = i.value.trim(); if (f === 'name' && c.good === was) c.good = i.value.trim(); }, `ระดับที่ ${+n + 1}`); });
    all('[data-qm]', b => b.onclick = () => { const [n, d] = b.dataset.qm.split(',').map(Number); crit(c => c.levels.splice(n + d, 0, c.levels.splice(n, 1)[0]), 'เลื่อนลำดับระดับ'); });
    all('[data-qr]', b => b.onclick = async () => { const n = +b.dataset.qr; if (await ask('ลบระดับนี้ออกจากเกณฑ์ ข้อมูลจำนวนนักเรียนที่บันทึกไว้ไม่เปลี่ยน', 'ลบระดับ')) crit(c => c.levels.splice(n, 1), 'ลบระดับ'); });
    on('#qla', 'onclick', () => crit(c => (c.levels ||= []).push({ name: '', desc: '', cond: '' }), 'เพิ่มระดับ'));
    all('[data-qc]', i => i.onchange = () => crit(c => { c[i.dataset.qc] = i.value.trim(); }, { source: 'เอกสารอ้างอิง', scope: 'ผู้กำหนดเกณฑ์', effective: 'วันเริ่มใช้', checked: 'วันที่ตรวจสอบ', good: 'ระดับดีขึ้นไป' }[i.dataset.qc]));
    on('#qguide', 'onclick', async () => { const g = E.GUIDE[k]; if (!await ask(`${info.criteria?.[k]?.levels?.length ? 'แทนที่เกณฑ์เดิมของ' : 'ตั้งเกณฑ์'}${KIND[k].name} ปี ${y} ด้วยแนวทางของ สพฐ. จำนวนนักเรียนที่บันทึกไว้ไม่เปลี่ยน และเกณฑ์ยังเป็น PENDING จนกว่าจะใส่ปีที่เริ่มใช้และวันที่ตรวจสอบ`, 'ใช้เกณฑ์นี้')) return; upd(o => { (o.criteria ||= {})[k] = { levels: g.levels.map(l => ({ ...l })), scope: 'guide', source: `${g.source} ${g.pages}`, effective: '', checked: '' }; }, 'แก้ไข', () => `ใช้แนวทางของ สพฐ. เป็นเกณฑ์${KIND[k].name}`); });
    on('#qcp', 'onclick', async e => { const z = +e.target.dataset.y; if (info.criteria?.[k]?.levels?.length && !await ask(`แทนที่เกณฑ์${KIND[k].name}ของปี ${y} ด้วยเกณฑ์ปี ${z}`, 'แทนที่')) return; upd(o => { (o.criteria ||= {})[k] = { ...JSON.parse(JSON.stringify(A.years.get(z).criteria[k])), checked: '' }; }, 'แก้ไข', () => `คัดลอกเกณฑ์${KIND[k].name}จากปี ${z} (ต้องตรวจสอบใหม่)`); });
  }
  // แบบฟอร์มกรอกผลประเมิน แยกชีตตามด้าน
  function templateRows(info, year) {
    return Object.keys(KIND).map(k => {
      const L = E.critNames(info, k).length > 1 ? E.critNames(info, k) : E.evalsOf(info, k)[0]?.levels || ['ระดับที่ 1 (ต่ำสุด)', 'ระดับที่ 2', 'ระดับที่ 3', 'ระดับที่ 4 (สูงสุด)'], items = k === 'read' ? [0] : [...KIND[k].items.map((_, i) => i + 1), ...(k === 'attr' ? Object.keys(info?.attrExtra || {}).map(Number) : [])];
      return { name: { attr: 'คุณลักษณะ', comp: 'สมรรถนะ', read: 'อ่าน คิด เขียน' }[k], rows: [[...E.QHEAD, ...L, E.QEND], ...items.flatMap(i => [1, 2, 3, 4, 5, 6].map(l => [KIND[k].name, i || 'ภาพรวม', year || '', 'ทั้งปี', LV(l), '', ...L.map(() => ''), '']))] };
    });
  }
  root.Quality = { init: a => { A = a; }, view, bind, bars, pill, termsWith, templateRows };
})(window);
