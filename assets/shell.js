/* Khung chung cho mọi trang: thanh menu 2 nhánh Lý thuyết / Thực hành, nút sáng/tối.
   Đặt <script src="assets/shell.js"></script> ngay sau <body data-page="..."> để menu hiện trước nội dung. */
(function () {
  const NAV = [
    { id: 'home', label: 'Trang chủ', href: 'index.html' },
    { label: 'Lý thuyết', items: [
      { id: 'lt', label: 'Học theo chương', href: 'ly-thuyet.html', note: 'Ch1–6, trọng tâm SQL, RBTV, dạng chuẩn' },
      { id: 'dangbai', label: 'Dạng bài cuối kỳ', href: 'dang-bai.html', note: 'Khung đề, từ khóa → cách giải' },
      { id: 'delt', label: 'Đề lý thuyết các năm', href: 'de-ly-thuyet.html', note: '8 mã đề 2020 → 2025 + lời giải' },
      { id: 'thithu', label: 'Thi thử từng câu', href: 'thi-thu.html', note: '4 đề, không hiện đáp án, in PDF' },
    ] },
    { label: 'Thực hành', items: [
      { id: 'th', label: 'Bài học SQL Server', href: 'thuc-hanh.html', note: '17 bài, 16 mô phỏng' },
      { id: 'dethi', label: 'Đề tổng hợp QLCF', href: 'de-thi.html', note: '66 câu đã chạy thật' },
      { id: 'deth', label: 'Đề thực hành các năm', href: 'de-thuc-hanh.html', note: 'Đề thật + lời giải T-SQL' },
    ] },
    { id: 'luyentap', label: 'Luyện tập', href: 'luyen-tap.html' },
  ];
  if (typeof module !== 'undefined') { module.exports = { NAV }; return; }

  const body = document.body, page = body.dataset.page, root = document.documentElement;
  const link = i => `<a href="${i.href}"${i.id === page ? ' class="on" aria-current="page"' : ''}>${i.label}</a>`;
  const desk = NAV.map(g => g.items
    ? `<div class="dd${g.items.some(i => i.id === page) ? ' on' : ''}"><button type="button" aria-expanded="false">${g.label} ▾</button>` +
      `<div class="dd-menu">${g.items.map(i => `<a href="${i.href}"${i.id === page ? ' class="on" aria-current="page"' : ''}><b>${i.label}</b><small>${i.note}</small></a>`).join('')}</div></div>`
    : link(g)).join('');
  const mob = NAV.map(g => g.items ? `<p>${g.label}</p>${g.items.map(link).join('')}` : link(g)).join('');

  body.insertAdjacentHTML('afterbegin',
    `<header class="topbar">` +
    (body.hasAttribute('data-toc') ? `<button class="menu-btn" type="button" aria-label="Mở mục lục" aria-expanded="false" aria-controls="toc">☰</button>` : '') +
    `<a class="hub-link" href="https://25522017-npat.github.io/on-thi/" aria-label="Tất cả môn ôn thi" title="Tất cả môn ôn thi">←<span> Tất cả môn</span></a>` +
    `<a class="brand" href="index.html">CSDL<span>ôn thi cuối kỳ</span></a>` +
    `<nav class="site-nav" aria-label="Trang">${desk}</nav>` +
    `<button class="site-btn" type="button" aria-expanded="false" aria-controls="site-menu">Menu</button>` +
    `<button class="theme-btn" type="button" aria-label="Đổi giao diện sáng/tối">◐</button>` +
    `</header>` +
    // menu điện thoại nằm ngoài header: backdrop-filter của header làm position:fixed bên trong bị kẹt trong header
    `<nav class="site-menu" id="site-menu" aria-label="Trang" hidden>${mob}</nav>`);

  const head = body.firstElementChild;
  const dds = [...head.querySelectorAll('.dd')];
  const closeAll = except => dds.forEach(d => { if (d !== except) { d.classList.remove('open'); d.firstElementChild.setAttribute('aria-expanded', 'false'); } });
  dds.forEach(d => d.firstElementChild.addEventListener('click', e => {
    e.stopPropagation();
    closeAll(d);
    d.firstElementChild.setAttribute('aria-expanded', d.classList.toggle('open'));
  }));
  const sb = head.querySelector('.site-btn'), sm = head.nextElementSibling;
  sb.addEventListener('click', e => { e.stopPropagation(); sm.hidden = !sm.hidden; sb.setAttribute('aria-expanded', !sm.hidden); });
  document.addEventListener('click', e => { if (!head.contains(e.target) && !sm.contains(e.target)) { closeAll(); sm.hidden = true; sb.setAttribute('aria-expanded', 'false'); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeAll(); sm.hidden = true; } });

  head.querySelector('.theme-btn').addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) { /* chế độ riêng tư */ }
  });
})();
