/* Eco Hero Planet Rescue — โครงหน้าเว็บกลาง (kru.3) · ใช้ไฟล์เดียวทุกหน้า
   วาง <script src=".../assets/eco-shell.js"></script> ต่อจาก <body ...> ทันที

   1) หน้าเอกสาร/หน้าหลัก (โครงเต็ม): <body data-page="home|todo|doc" data-sub="ชื่อหน้า">
      ได้เมนูบน · แบนเนอร์ (หน้าหลักใหญ่ หน้าอื่นเล็กพร้อมปุ่มกลับ) · ส่วนท้าย
   2) หน้าแอป/สื่อ (สไลด์ เกม Lifeline แบบทดสอบ แบบสอบถาม): <body data-shell="mini" data-home-pos="bl|br|tl|tr">
      ได้ปุ่มกลับหน้าหลักปุ่มเดียว ไม่แตะหน้าตาของสื่อ · ซ่อนเมื่อ body มี class eco-nohome เต็มจอ หรือพิมพ์ */
(function () {
  var me = document.currentScript;
  var base = me.src.replace(/assets\/eco-shell\.js.*$/, '');
  var b = document.body;
  var icon = function (n) { return base + 'assets/icons/' + n + '.png'; };

  /* ---------- โหมดปุ่มเดียว ---------- */
  if (b.getAttribute('data-shell') === 'mini') {
    var pos = b.getAttribute('data-home-pos') || 'bl';
    var st = document.createElement('style');
    st.textContent = '.eco-home{position:fixed;z-index:90;' + (pos.charAt(0) === 't' ? 'top:10px;' : 'bottom:10px;') + (pos.charAt(1) === 'r' ? 'right:10px;' : 'left:10px;') +
      'display:flex;align-items:center;gap:6px;height:38px;padding:0 12px 0 7px;border-radius:999px;background:rgba(255,255,255,.9);border:1px solid #cfe6d4;' +
      'box-shadow:0 4px 12px rgba(30,90,50,.18);color:#1f6f3a;font:600 13px Kanit,Sarabun,sans-serif;text-decoration:none;opacity:.78;transition:opacity .2s}' +
      '.eco-home:hover,.eco-home:focus{opacity:1}.eco-home img{width:24px;height:24px}' +
      '@media(max-width:600px){.eco-home span{display:none}.eco-home{padding:0 7px}}' +
      'body.eco-nohome .eco-home,:fullscreen .eco-home{display:none}@media print{.eco-home{display:none}}';
    document.head.appendChild(st);
    b.insertAdjacentHTML('beforeend', '<a class="eco-home" href="' + base + '" title="กลับหน้าหลัก Eco Hero Planet Rescue"><img src="' + icon('house') + '" alt=""><span>หน้าหลัก</span></a>');
    // มาจากหน้าผลแบบทดสอบ (?from=test): แสดงปุ่มกลับไปสอบหลังเรียน · เปิดหน้าปกติจะไม่มีปุ่มนี้
    if (/[?&]from=test(&|$)/.test(location.search)) {
      st.textContent += 'body{padding-bottom:70px!important}.eco-post{position:fixed;z-index:90;bottom:10px;right:10px;display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:22px;background:#2f7d4f;color:#fff!important;font:600 15px Kanit,Sarabun,sans-serif;text-decoration:none;box-shadow:0 4px 14px rgba(20,60,35,.35)}:fullscreen .eco-post{display:none}@media print{.eco-post{display:none}}';
      b.insertAdjacentHTML('beforeend', '<a class="eco-post" href="' + base + 'test/?f=post&again=1">📝 แบบทดสอบหลังเรียน</a>');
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
    ['home', 'หน้าหลัก', 'house', home ? '#home' : ''],
    ['media', 'สื่อและเอกสาร', 'dice', '#media'],
    ['inst', 'เครื่องมือวัดผล', 'clipboard', '#inst'],
    ['dpa', 'ไฟล์ส่ง DPA', 'outbox', '#dpa'],
    ['docs', 'เอกสารยื่น', 'idcard', '#docs'],
    ['todo', 'To-do', 'check', 'todo.html']
  ];
  function nav() {
    return MENU.map(function (m) {
      return '<a class="' + (m[0] === page ? 'on' : '') + '" href="' + h(m[3]) + '" data-k="' + m[0] + '"><img src="' + icon(m[2]) + '" alt="">' + m[1] + '</a>';
    }).join('');
  }
  var hero = home
    ? '<div class="eco-hero big"><picture><source media="(max-width:700px)" srcset="' + base + 'assets/eco-banner-s.jpg"><img src="' + base + 'assets/eco-banner.jpg" alt="ภาพประกอบโลกสีเขียวและฮีโร่ผู้พิทักษ์โลก"></picture>' +
      '<div class="ttl"><div class="h1">Eco Hero<span>Planet Rescue</span></div>' +
      '<div class="ribbon">' + (sub || 'สื่อและผลงานประเมินครูชำนาญการพิเศษ') + '</div>' +
      '<div class="tag">Learn English · Think Green · Act for a Better Planet</div></div></div>'
    : '<div class="eco-hero slim"><img src="' + base + 'assets/eco-banner-s.jpg" alt="">' +
      '<div class="crumb"><a href="' + base + '"><img src="' + icon('house') + '" alt="">หน้าหลัก</a><b>' + sub + '</b></div></div>';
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
    b.insertAdjacentHTML('beforeend', '<footer class="eco-foot"><a href="' + base + '">หน้าหลัก</a> · <a href="' + base + 'todo.html">To-do</a> · <a href="' + base + '../">Dashboard ครูปรัชญา</a><br>นางสาวปรัชญา ทรงบรรพต · โรงเรียนวรราชาทินัดดามาตุวิทยา · ไอคอน Fluent Emoji (Microsoft, MIT)</footer>');
  });
})();
