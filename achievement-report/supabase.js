/* ตัวเชื่อม Supabase: เข้าสู่ระบบ แล้วคืนที่เก็บข้อมูลแบบเดียวกับ db ของ claude.ai ให้ app.js ใช้ */
(function (root) {
  const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js', T = 'achievement_docs';
  const load = () => new Promise((ok, no) => { const s = document.createElement('script'); s.src = LIB; s.onload = ok; s.onerror = () => no(new Error('โหลดตัวเชื่อม Supabase ไม่สำเร็จ')); document.head.append(s); });
  const say = m => /invalid login/i.test(m) ? 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' : /not confirmed/i.test(m) ? 'ยังไม่ได้ยืนยันอีเมล เปิดลิงก์ในอีเมลก่อน' : /at least|weak/i.test(m) ? 'รหัสผ่านสั้นหรือเดาง่ายเกินไป' : /signups? not allowed|disabled/i.test(m) ? 'ปิดรับสมัครบัญชีใหม่' : 'เชื่อมต่อไม่สำเร็จ: ' + m;

  function login(c, el) {
    el.innerHTML = `<h2>เข้าสู่ระบบ</h2><p class="mut">ข้อมูลผลการเรียนเก็บแยกตามบัญชี แต่ละบัญชีเห็นเฉพาะข้อมูลของตนเอง</p><form id="lf" class="f" style="max-width:420px;grid-template-columns:1fr"><label>อีเมล<input id="lf-email" type="email" autocomplete="username" required></label><label>รหัสผ่าน<input id="lf-pass" type="password" autocomplete="current-password" minlength="8" required></label><p id="lf-msg" role="status"></p><div class="row"><button class="go">เข้าสู่ระบบ</button><button type="button" id="lf-new">สมัครบัญชีใหม่</button></div></form>`;
    const f = el.querySelector('#lf'), msg = el.querySelector('#lf-msg'), val = i => el.querySelector(i).value;
    return new Promise(done => {
      const go = async make => {
        if (!f.reportValidity()) return; msg.textContent = 'กำลังตรวจสอบ';
        const cred = { email: val('#lf-email').trim(), password: val('#lf-pass') };
        try {
          const { data, error } = make ? await c.auth.signUp({ ...cred, options: { emailRedirectTo: location.origin + location.pathname } }) : await c.auth.signInWithPassword(cred);
          if (error) msg.textContent = say(error.message); else if (data.session) done(data.session); else msg.textContent = 'ส่งอีเมลยืนยันแล้ว เปิดลิงก์ในอีเมลเพื่อเริ่มใช้งาน';
        } catch (e) { msg.textContent = say(String(e.message || e)); }
      };
      f.onsubmit = e => { e.preventDefault(); go(false); }; el.querySelector('#lf-new').onclick = () => go(true);
    });
  }

  async function open(el) {
    const { url, key } = root.SUPABASE || {}; if (!url || !key) return null;
    if (/^sb_secret_/.test(key)) throw new Error('config.js ใส่ secret key ไว้ ต้องใช้ publishable key เท่านั้น');
    await load(); const c = root.supabase.createClient(url, key);
    const s = (await c.auth.getSession()).data.session || await login(c, el), owner = s.user.id, docs = new Map(), subs = new Set();
    const { data, error } = await c.from(T).select('path,data').order('path'); if (error) throw new Error(say(error.message));
    data.forEach(r => docs.set(r.path, r.data));
    const meta = { fromCache: false, hasPendingWrites: false }, snap = p => ({ id: p.split('/')[1], exists: docs.has(p), data: () => docs.get(p), metadata: meta }), fire = () => subs.forEach(f => f());
    const sub = g => { subs.add(g); queueMicrotask(g); return () => subs.delete(g); }, fail = e => { if (e) throw { code: /row-level|permission/i.test(e.message) ? 'invalid_argument' : 'supabase', message: e.message }; };
    const out = document.createElement('button'); out.textContent = 'ออกจากระบบ'; out.style.cssText = 'background:#00594c;border-color:#3d8475;color:#fff'; out.onclick = async () => { await c.auth.signOut(); location.reload(); }; document.querySelector('.top').append(out);
    return {
      who: s.user.email,   // บัญชีของตนเองเท่านั้น ข้อมูลแยกตามบัญชีอยู่แล้ว
      collection: n => ({ onSnapshot: f => sub(() => f({ docs: [...docs.keys()].filter(p => p.startsWith(n + '/')).map(snap), metadata: meta })) }),
      doc: p => ({
        onSnapshot: f => sub(() => f(snap(p))),
        set: async v => { fail((await c.from(T).upsert({ owner, path: p, data: v, updated_at: new Date().toISOString() }, { onConflict: 'owner,path' })).error); docs.set(p, v); fire(); },
        delete: async () => { fail((await c.from(T).delete().eq('owner', owner).eq('path', p)).error); docs.delete(p); fire(); }
      })
    };
  }
  root.Supa = { open };
})(window);
