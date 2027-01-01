/* Eco Hero Planet Rescue — โครงหน้าเว็บกลาง (kru.3) · ใช้ไฟล์เดียวทุกหน้า
   วาง <script src=".../assets/eco-shell.js"></script> ต่อจาก <body ...> ทันที

   1) หน้าเอกสาร/หน้าหลัก (โครงเต็ม): <body data-page="home|todo|doc" data-sub="ชื่อหน้า">
      ได้เมนูบน · แบนเนอร์ (หน้าหลักใหญ่ หน้าอื่นเล็กพร้อมปุ่มกลับ) · ส่วนท้าย
   2) หน้าแอป (แบบทดสอบ Lifeline เกม แบบสอบถาม หน้าหลักนักเรียน):
      <body data-shell="app" data-role="student|teacher" data-key="test|lifeline|game|survey|home" data-sub="ชื่อหน้า">
      ได้เมนูตามบทบาท (นักเรียน: หน้าหลัก = student/ · ครู: หน้าหลัก = kru.3/) + แบนเนอร์ + พื้นหลังกลาง (eco-app.css)
      data-own="1" = ใช้พื้นหลังและภาพหัวของแอปเอง ได้เฉพาะเมนูและปุ่มบ้าน · URL ลงท้าย #teacher = เมนูครู
   3) สื่อที่ไม่ใส่เมนู (แบบพิมพ์): <body data-shell="mini" data-home-pos="bl|br|tl|tr">
      ได้ปุ่มกลับหน้าหลักปุ่มเดียว ไม่แตะหน้าตาของสื่อ · ซ่อนเมื่อ body มี class eco-nohome เต็มจอ หรือพิมพ์ */
(function () {
  var me = document.currentScript;
  var base = me.src.replace(/assets\/eco-shell\.js.*$/, '');
  var b = document.body;
  var icon = function (n) { return base + 'assets/icons/' + n + '.png'; };
  /* เลขเวอร์ชันของเว็บ: แก้ที่นี่ที่เดียวทุกครั้งที่อัปเดต แสดงท้ายทุกหน้า */
  var VER = 'เวอร์ชัน 5.4 · อัปเดต 1 ม.ค. 2570';
  /* ไอคอนแท็บและไอคอนบนหน้าจอโทรศัพท์ ชุดเดียวทุกหน้า */
  [].forEach.call(document.querySelectorAll('link[rel="icon"]'), function (l) { l.remove(); });
  [['icon', 'app-32'], ['apple-touch-icon', 'app-180']].forEach(function (x) { var l = document.createElement('link'); l.rel = x[0]; l.href = icon(x[1]); document.head.appendChild(l); });
  /* ปุ่มหน้าหลักสองบทบาท ท้ายทุกหน้า */
  var homes = '<div class="eco-homes"><a href="' + base + 'student/"><img src="' + icon('gradcap') + '" alt="">หน้าหลักนักเรียน</a><a class="t" href="' + base + '"><img src="' + icon('key') + '" alt="">หน้าหลักครู</a></div>';
  /* แบบฝึก เกม แบบสอบถาม อยู่ในเมนูนักเรียนเมื่อส่งหลังเรียนแล้ว 1 ครั้ง (test/ บันทึก eh_done) · เปิดจากลิงก์/QR ตรงยังได้ */
  var done = function () { try { return !!localStorage.getItem('eh_done'); } catch (e) { return false; } };

  /* ---------- ประตูครู: หน้าหลักครู หน้าเอกสาร และหน้าผลทุกหน้า ใส่ PIN ครูครั้งเดียวต่อแท็บ ----------
     ตรวจ PIN กับฐานข้อมูล (eh_check_pin) · เป็นการกันระดับหน้าเว็บ ไม่ใช่การล็อกไฟล์ */
  (function () {
    var mode = b.getAttribute('data-shell');
    if (mode === 'mini') return;
    var root = document.documentElement, ok = function () { try { return sessionStorage.getItem('eh_t') === '1'; } catch (e) { return false; } };
    var isT = function () { return !mode || b.getAttribute('data-role') === 'teacher' || location.hash === '#teacher'; };
    var st = document.createElement('style');
    st.textContent = 'html.eco-locked body>*:not(.eco-gate){display:none!important}.eco-gate{display:none}html.eco-locked .eco-gate{display:flex;min-height:100vh;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;background:#eef8ea;font-family:Sarabun,sans-serif}' +
      '.eco-gate form{width:min(100%,380px);background:#fff;border-radius:22px;padding:24px 22px;box-shadow:0 12px 30px rgba(40,110,70,.16);text-align:center}.eco-gate h1{font:600 22px Kanit,sans-serif;color:#1f6f3a;margin:8px 0 4px}.eco-gate p{margin:0 0 14px;color:#4c6153;font-size:15.5px;line-height:1.6}' +
      '.eco-gate input{width:100%;box-sizing:border-box;font:inherit;font-size:18px;text-align:center;min-height:50px;border:2px solid #cfe3d5;border-radius:14px;padding:8px}.eco-gate input:focus{outline:none;border-color:#2a8047}' +
      '.eco-gate button{width:100%;min-height:50px;margin-top:10px;border:0;border-radius:999px;background:#2a8047;color:#fff;font:600 17px Kanit,sans-serif;cursor:pointer}.eco-gate button:disabled{background:#a9c5b3}' +
      '.eco-gate .e{min-height:1.5em;margin:8px 0 0;color:#b3372a}.eco-gate a{display:inline-flex;align-items:center;justify-content:center;min-height:46px;margin-top:6px;color:#1f6f3a;font:500 16px Kanit,sans-serif}';
    document.head.appendChild(st);
    b.insertAdjacentHTML('afterbegin', '<div class="eco-gate"><form><img src="' + icon('key') + '" alt="" width="48" height="48"><h1>สำหรับครู</h1><p>ใส่ PIN ครูเพื่อเข้าหน้านี้</p>' +
      '<input type="password" inputmode="numeric" autocomplete="off" aria-label="PIN ครู" placeholder="PIN ครู"><button>เข้าสู่หน้าครู</button><p class="e" role="alert"></p>' +
      '<a href="' + base + 'student/">← ไปหน้าหลักนักเรียน</a></form></div>');
    var g = b.querySelector('.eco-gate'), inp = g.querySelector('input'), btn = g.querySelector('button'), err = g.querySelector('.e');
    var sync = function () { var lock = isT() && !ok(); root.classList.toggle('eco-locked', lock); if (lock) setTimeout(function () { inp.focus(); }, 50); };
    g.querySelector('form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var pin = inp.value.trim(); if (!pin) return;
      btn.disabled = true; err.textContent = '';
      fetch('https://rwvgunkkcrddijkxguej.supabase.co/rest/v1/rpc/eh_check_pin', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: 'sb_publishable_pKnRXFNGNDERrv_2Odcszg_bP6GB5-Q' }, body: JSON.stringify({ p_pin: pin }) })
        .then(function (r) { return r.json(); })
        .then(function (yes) {
          btn.disabled = false;
          if (yes !== true) { err.textContent = 'PIN ไม่ถูกต้อง'; inp.select(); return; }
          try { sessionStorage.setItem('eh_t', '1'); sessionStorage.setItem('k1pin', pin); } catch (e) {}
          inp.value = ''; sync();
          var p = document.getElementById('pin'); /* หน้าผลแบบทดสอบ: เข้าต่อให้เลย ไม่ต้องใส่ PIN ซ้ำ */
          if (p && typeof window.login === 'function') { p.value = pin; window.login(); }
        })
        .catch(function () { btn.disabled = false; err.textContent = 'เชื่อมต่อไม่ได้ ลองอีกครั้ง'; });
    });
    sync();
    addEventListener('hashchange', sync);
    addEventListener('pageshow', sync);
  })();

  /* ---------- โหมดแอป: นักเรียน / ครู ---------- */
  var fromTest = /[?&]from=test(&|$)/.test(location.search);
  var shellMode = b.getAttribute('data-shell');
  if (shellMode === 'app') {
    var css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = base + 'assets/eco-app.css';
    document.head.appendChild(css);
    var own = b.getAttribute('data-own') === '1', key = b.getAttribute('data-key') || '', title = b.getAttribute('data-sub') || '';
    var MENUS = {
      student: { home: 'student/', label: 'นักเรียน', other: ['', 'หน้าหลักครู', 'key'], items: [
        ['home', 'หน้าหลักนักเรียน', 'house', 'student/'], ['test', 'แบบทดสอบ', 'memo', 'test/'], ['lifeline', 'Lifeline', 'turtle', 'lifeline/'],
        ['game', 'เกม', 'dice', 'planet-rescue/'], ['survey', 'ประเมินหลังเรียน', 'survey', 'survey/']] },
      teacher: { home: '', label: 'หน้าครู', other: ['student/', 'หน้าหลักนักเรียน', 'gradcap'], items: [
        ['home', 'หน้าหลักครู', 'house', ''], ['test', 'ผลแบบทดสอบ', 'chart', 'test/teacher.html'], ['lifeline', 'ผล Lifeline', 'turtle', 'lifeline/teacher.html'],
        ['survey', 'ผลประเมินหลังเรียน', 'survey', 'survey/#teacher'], ['slides', 'สไลด์สอน', 'videocam', 'eco-heroes/'], ['todo', 'To-do', 'check', 'todo.html']] }
    };
    var drawApp = function () {
      [].forEach.call(document.querySelectorAll('.ea-top,.ea-hero'), function (x) { x.remove(); });
      var m = MENUS[location.hash === '#teacher' ? 'teacher' : (b.getAttribute('data-role') || 'student')];
      var a = function (x, on) { return '<a' + (on ? ' class="on" aria-current="page"' : '') + ' href="' + base + x[3] + '"><img src="' + icon(x[2]) + '" alt="">' + x[1] + '</a>'; };
      b.insertAdjacentHTML('afterbegin',
        '<header class="ea-top"><a class="ea-brand" href="' + base + m.home + '"><img src="' + icon('seedling') + '" alt=""><span><b>Eco Hero</b><small>' + m.label + '</small></span></a>' +
        '<nav class="ea-nav" aria-label="เมนู' + m.label + '">' + m.items.filter(function (x) { return m !== MENUS.student || done() || x[0] === key || !/^(lifeline|game|survey)$/.test(x[0]); }).map(function (x) { return a(x, x[0] === key); }).join('') + '</nav>' +
        '<a class="ea-role" href="' + base + m.other[0] + '"><img src="' + icon(m.other[2]) + '" alt="">' + m.other[1] + '</a></header>' +
        (own ? '' : '<div class="ea-hero"><img src="' + base + 'assets/eco-banner-s.jpg?v=3" alt=""><div>' + (key === 'home' ? '' : '<a href="' + base + m.home + '"><img src="' + icon('house') + '" alt="">' + m.items[0][1] + '</a>') + '<b>' + (location.hash === '#teacher' ? 'ผล' : '') + title + '</b></div></div>'));
      var nv = document.querySelector('.ea-nav'), cur = nv.querySelector('.on');
      if (cur) nv.scrollLeft = cur.offsetLeft - nv.offsetLeft - 60;
      var f = document.querySelector('.eco-home'); if (f) f.href = base + m.home;
    };
    if (!own) { b.classList.add('ea-bg'); b.insertAdjacentHTML('afterbegin', '<div class="ea-bgd"></div>'); }
    drawApp();
    addEventListener('eh-done', drawApp);
    css.addEventListener('load', drawApp);
    addEventListener('hashchange', function () { drawApp(); if (location.hash === '#teacher') scrollTo(0, 0); });
    addEventListener('load', function () { if (location.hash === '#teacher') setTimeout(function () { scrollTo(0, 0); }, 60); });
    document.addEventListener('DOMContentLoaded', function () {
      b.insertAdjacentHTML('beforeend', '<footer class="ea-foot">' + homes + '<span>ครูปรัชญา ทรงบรรพต</span> · <span>โรงเรียนวรราชาทินัดดามาตุวิทยา</span><span class="eco-ver">' + VER + '</span></footer>');
    });
  }

  /* ---------- โหมดปุ่มเดียว ---------- */
  if (shellMode === 'mini' || shellMode === 'app') {
    var pos = b.getAttribute('data-home-pos') || 'bl';
    var st = document.createElement('style');
    st.textContent = '.eco-home{position:fixed;z-index:90;' + (pos.charAt(0) === 't' ? 'top:10px;' : 'bottom:10px;') + (pos.charAt(1) === 'r' ? 'right:10px;' : 'left:10px;') +
      'display:flex;align-items:center;gap:6px;height:38px;padding:0 12px 0 7px;border-radius:999px;background:rgba(255,255,255,.9);border:1px solid #cfe6d4;' +
      'box-shadow:0 4px 12px rgba(30,90,50,.18);color:#1f6f3a;font:600 13px Kanit,Sarabun,sans-serif;text-decoration:none;opacity:.78;transition:opacity .2s}' +
      '.eco-home:hover,.eco-home:focus{opacity:1}.eco-home img{width:24px;height:24px}' +
      '@media(max-width:600px){.eco-home span{display:none}.eco-home{padding:0 7px}}' +
      'body.eco-nohome .eco-home,:fullscreen .eco-home{display:none}@media print{.eco-home{display:none}}';
    document.head.appendChild(st);
    var hm = shellMode === 'app' ? base + (location.hash !== '#teacher' && b.getAttribute('data-role') !== 'teacher' ? 'student/' : '') : base;
    if (shellMode === 'mini') b.insertAdjacentHTML('beforeend', '<a class="eco-home" href="' + hm + '" title="กลับหน้าหลัก"><img src="' + icon('house') + '" alt=""><span>หน้าหลัก</span></a>');
    // มาจากหน้าผลแบบทดสอบ (?from=test): แสดงปุ่มกลับไปสอบหลังเรียน · เปิดหน้าปกติจะไม่มีปุ่มนี้
    if (fromTest) {
      /* ปุ่มกลับไปสอบ: วางเป็นแถบในหน้า (ใต้เมนู และท้ายหน้า) ไม่ลอยทับปุ่มของแอป */
      st.textContent += '.eco-post{display:flex;align-items:center;justify-content:center;gap:8px;max-width:520px;min-height:48px;margin:10px auto;padding:6px 18px;box-sizing:border-box;border-radius:999px;background:#2f7d4f;color:#fff!important;font:600 16px Kanit,Sarabun,sans-serif;text-decoration:none;text-align:center;box-shadow:0 4px 14px rgba(20,60,35,.25)}.eco-post-w{padding:0 12px}body.eco-nohome .eco-post-w,:fullscreen .eco-post-w{display:none}@media print{.eco-post-w{display:none}}';
      var postBtn = '<div class="eco-post-w"><a class="eco-post" href="' + base + 'test/?f=post&again=1">📝 ฝึกเสร็จแล้ว ไปแบบทดสอบหลังเรียน</a></div>';
      var topEl = document.querySelector('.ea-hero') || document.querySelector('.ea-top');
      if (topEl) topEl.insertAdjacentHTML('afterend', postBtn); else b.insertAdjacentHTML('afterbegin', postBtn);
      document.addEventListener('DOMContentLoaded', function () { var f = document.querySelector('.ea-foot'); if (f) f.insertAdjacentHTML('beforebegin', postBtn); else b.insertAdjacentHTML('beforeend', postBtn); });
    }
    return;
  }

  /* ---------- โครงเต็ม ---------- */
  var page = b.getAttribute('data-page') || '';
  var home = page === 'home';
  var sub = b.getAttribute('data-sub') || '';
  var BELL = 6; /* จำนวนเรื่องที่รอครูเลือก (หน้าหลักนับจากรายการจริง) */
  function h(k) { return home && k.charAt(0) === '#' ? k : base + k; }
  var MENU = [
    ['home', 'หน้าหลักครู', 'house', home ? '#home' : ''],
    ['media', 'สื่อและเอกสาร', 'books', '#media'],
    ['inst', 'เครื่องมือวัดผล', 'clipboard', '#inst'],
    ['dpa', 'ไฟล์ส่ง DPA', 'outbox', '#dpa'],
    ['docs', 'เอกสารยื่น', 'idcard', '#docs'],
    ['todo', 'To-do', 'check', 'todo.html'],
    ['student', 'หน้าหลักนักเรียน', 'gradcap', 'student/']
  ];
  function nav() {
    return MENU.map(function (m) {
      return '<a class="' + (m[0] === page ? 'on' : '') + '" href="' + h(m[3]) + '" data-k="' + m[0] + '"><img src="' + icon(m[2]) + '" alt="">' + m[1] + '</a>';
    }).join('');
  }
  var hero = home
    ? '<div class="eco-hero big"><picture><source media="(max-width:700px)" srcset="' + base + 'assets/eco-banner-m.jpg?v=3"><img src="' + base + 'assets/eco-banner.jpg?v=2" alt="ภาพประกอบโลกสีเขียวและฮีโร่ผู้พิทักษ์โลก"></picture>' +
      '<div class="ttl"><div class="h1">Eco Hero<span>Planet Rescue</span></div>' +
      '<div class="ribbon">' + (sub || 'สื่อและผลงานประเมินครูชำนาญการพิเศษ') + '</div>' +
      '<div class="tag">Learn English · Think Green · Act for a Better Planet</div></div></div>'
    : '<div class="eco-hero slim"><img src="' + base + 'assets/eco-banner-s.jpg?v=3" alt="">' +
      '<div class="crumb"><a href="' + base + '"><img src="' + icon('house') + '" alt="">หน้าหลักครู</a><b>' + sub + '</b></div></div>';
  b.insertAdjacentHTML('afterbegin',
    '<header class="eco-top">' +
      '<a class="brand" href="' + base + '" title="หน้าหลัก"><img src="' + icon('seedling') + '" alt=""><span><b>Eco Hero</b><small>Planet Rescue</small></span></a>' +
      '<nav class="pills" aria-label="เมนูหลัก">' + nav() + '</nav>' +
      '<div class="right">' +
        '<a class="bell" href="' + h('#decide') + '" title="เรื่องที่รอครูเลือก"><img src="' + icon('bell') + '" alt="เรื่องที่รอครูเลือก"><i id="bellN">' + BELL + '</i></a>' +
        '<a class="dash" href="' + base + '../" title="ระบบของครูปรัชญา"><img src="' + icon('key') + '" alt="">Dashboard</a>' +
      '</div>' +
    '</header>' +
    '<nav class="chips" aria-label="เมนู">' + nav() + '</nav>' + hero);
  b.classList.add('eco-shell');
  document.addEventListener('DOMContentLoaded', function () {
    [].forEach.call(document.querySelectorAll('.eco-foot'), function (f) { f.remove(); });
    b.insertAdjacentHTML('beforeend', '<footer class="eco-foot">' + homes + '<a href="' + base + 'todo.html">To-do</a> · <a href="' + base + '../">Dashboard ครูปรัชญา</a><br>นางสาวปรัชญา ทรงบรรพต · โรงเรียนวรราชาทินัดดามาตุวิทยา<a class="eco-ver" href="' + base + 'versions.html">' + VER + '</a></footer>');
  });
})();
