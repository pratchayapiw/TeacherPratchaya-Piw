/* Eco Hero Planet Rescue — โครงหน้าเว็บกลางของงาน PA (kru.3)
   ใส่ <script src=".../assets/eco-shell.js"></script> ต่อจาก <body ...> ทันที
   body data-page = home | todo | docs | rules | refs  ·  data-sub = ข้อความบนริบบิ้นแบนเนอร์  ·  data-hero = big | mid */
(function () {
  var me = document.currentScript;
  var base = me.src.replace(/assets\/eco-shell\.js.*$/, '');
  var b = document.body;
  var page = b.getAttribute('data-page') || '';
  var sub = b.getAttribute('data-sub') || 'งานประเมินครูชำนาญการพิเศษ · ส่ง 19 พ.ค. 2570';
  var size = b.getAttribute('data-hero') || (page === 'home' ? 'big' : 'mid');
  var BELL = 6; /* เรื่องที่รอครูเลือก (หน้าหลักอัปเดตตัวเลขเองจากรายการจริง) */
  var home = page === 'home';
  function h(k) { return home && k.charAt(0) === '#' ? k : base + k; }
  var MENU = [
    ['home', 'หน้าแรก', 'house', home ? '#home' : ''],
    ['dpa', 'ไฟล์ส่ง DPA', 'outbox', '#dpa'],
    ['plan', 'งาน', 'calendar', '#plan'],
    ['docs', 'เอกสารยื่น', 'idcard', '#docs'],
    ['inst', 'เครื่องมือ', 'clipboard', '#inst'],
    ['media', 'สื่อ', 'dice', '#media'],
    ['rules', 'กติกาเกม', 'puzzle', 'docs/planet-rescue-rules-m4.html'],
    ['todo', 'To-do', 'check', 'todo.html']
  ];
  function link(m, cls) {
    var on = (m[0] === page) || (page === 'home' && m[0] === 'home');
    return '<a class="' + (cls || '') + (on ? ' on' : '') + '" href="' + h(m[3]) + '" data-k="' + m[0] + '"><img src="' + base + 'assets/icons/' + m[2] + '.png" alt="">' + m[1] + '</a>';
  }
  var html =
    '<header class="eco-top">' +
      '<a class="brand" href="' + base + '"><img src="' + base + 'assets/icons/seedling.png" alt=""><span><b>Eco Hero</b><small>Planet Rescue</small></span></a>' +
      '<nav class="pills" aria-label="เมนูหลัก">' + MENU.map(function (m) { return link(m); }).join('') + '</nav>' +
      '<div class="right">' +
        '<a class="bell" href="' + h('#decide') + '" title="เรื่องที่รอครูเลือก"><img src="' + base + 'assets/icons/bell.png" alt="เรื่องที่รอครูเลือก"><i id="bellN">' + BELL + '</i></a>' +
        '<a class="dash" href="' + base + '../"><img src="' + base + 'assets/icons/key.png" alt="">Dashboard</a>' +
      '</div>' +
    '</header>' +
    '<nav class="chips" aria-label="เมนู">' + MENU.map(function (m) { return link(m); }).join('') + '</nav>' +
    '<div class="eco-hero ' + size + '">' +
      '<picture><source media="(max-width:700px)" srcset="' + base + 'assets/eco-banner-s.jpg"><img src="' + base + 'assets/eco-banner.jpg" alt="ภาพประกอบโลกสีเขียว ฮีโร่ผู้พิทักษ์โลก ลูกโลกในลูกแก้ว และต้นกล้า"></picture>' +
      '<div class="ttl"><div class="h1">Eco Hero<span>Planet Rescue</span></div>' +
      '<div class="ribbon">' + sub + '</div>' +
      '<div class="tag">Learn English · Think Green · Act for a Better Planet</div></div>' +
    '</div>';
  b.insertAdjacentHTML('afterbegin', html);
  b.classList.add('eco-shell');
  document.addEventListener('DOMContentLoaded', function () {
    if (!document.querySelector('.eco-foot')) {
      b.insertAdjacentHTML('beforeend', '<footer class="eco-foot"><a href="' + base + '">Eco Hero Planet Rescue · หน้าหลัก</a> · ภาพประกอบโดยครูปรัชญา · ไอคอน Fluent Emoji (Microsoft, MIT License)</footer>');
    }
  });
})();
