/* Ôn thi thực hành CSDL – tô màu SQL + các mô phỏng trực quan. Không dùng thư viện, chạy offline. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------------- giao diện sáng / tối ---------------- */
  const root = document.documentElement;
  $$('.theme-btn').forEach(b => b.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) { /* chế độ riêng tư */ }
  }));

  /* ---------------- tô màu cú pháp T-SQL ---------------- */
  const KW = new Set(('SELECT FROM WHERE AND OR NOT IN IS NULL LIKE BETWEEN EXISTS ALL ANY SOME AS ON JOIN INNER LEFT RIGHT FULL OUTER CROSS ' +
    'GROUP BY HAVING ORDER ASC DESC DISTINCT TOP WITH TIES PERCENT UNION INTERSECT EXCEPT INSERT INTO VALUES UPDATE SET DELETE CREATE ALTER ' +
    'DROP TABLE DATABASE USE PRIMARY KEY FOREIGN REFERENCES CONSTRAINT CHECK UNIQUE DEFAULT FOR ADD COLUMN IDENTITY CASCADE TRIGGER AFTER ' +
    'INSTEAD OF BEGIN END IF ELSE WHILE DECLARE RETURN RETURNS PROCEDURE PROC FUNCTION EXEC EXECUTE VIEW GO CASE WHEN THEN TRY CATCH ' +
    'TRANSACTION TRAN ROLLBACK COMMIT PRINT RAISERROR THROW NOCHECK ENABLE DISABLE TRUNCATE NOCOUNT DATEFORMAT DMY BREAK CONTINUE').split(' '));
  const TY = new Set('char varchar nchar nvarchar int tinyint smallint bigint money smallmoney float real numeric decimal date datetime smalldatetime datetime2 time bit max'.split(' '));
  const FN = new Set(('COUNT SUM AVG MIN MAX YEAR MONTH DAY GETDATE DATEDIFF DATEADD DATEPART DATENAME EOMONTH CONVERT CAST FORMAT ISNULL COALESCE ' +
    'NULLIF IIF UPPER LOWER LEN LEFT RIGHT SUBSTRING CHARINDEX REVERSE REPLACE LTRIM RTRIM TRIM CONCAT ROUND FLOOR CEILING ABS ' +
    'ERROR_MESSAGE ERROR_NUMBER ERROR_LINE UPDATE DB_ID').split(' '));
  function hl(src) {
    const re = /(--[^\n]*|\/\*[\s\S]*?\*\/)|(N?'(?:[^']|'')*')|(@@?\w+)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)(?=(\s*\())?/g;
    let out = '', last = 0, m;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index)); last = re.lastIndex;
      const [tok, cmt, str, v, num, word, paren] = m;
      let cls = '';
      if (cmt) cls = 'c'; else if (str) cls = 's'; else if (v) cls = 'v'; else if (num) cls = 'n';
      else if (word) {
        const U = word.toUpperCase();
        if (paren !== undefined && FN.has(U)) cls = 'f';
        else if (KW.has(U)) cls = 'k';
        else if (TY.has(word.toLowerCase())) cls = 't';
        else if (/^sp_/i.test(word)) cls = 'f';
      }
      out += cls ? `<span class="${cls}">${esc(tok)}</span>` : esc(tok);
    }
    return out + esc(src.slice(last));
  }
  $$('code.sql').forEach(c => { c.innerHTML = hl(c.textContent); });
  $$('pre.code').forEach(p => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'copy'; b.textContent = 'Copy';
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText($('code', p).textContent); b.textContent = 'Đã copy'; }
      catch (e) { b.textContent = 'Không copy được'; }
      setTimeout(() => { b.textContent = 'Copy'; }, 1400);
    });
    p.appendChild(b);
  });

  /* ---------------- trang đề: mở/đóng tất cả lời giải ---------------- */
  const ta = $('.toggle-all');
  if (ta) ta.addEventListener('click', () => {
    const open = ta.dataset.open !== '1';
    $$('details.sol').forEach(d => { d.open = open; });
    ta.dataset.open = open ? '1' : '';
    ta.textContent = open ? 'Đóng tất cả lời giải' : 'Mở tất cả lời giải';
  });

  /* ---------------- mục lục: đánh dấu mục đang đọc + menu mobile ---------------- */
  const toc = $('.toc');
  if (toc) {
    const links = $$('a[href^="#"]', toc);
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
    }), { rootMargin: '-40% 0px -55% 0px' });
    links.forEach(a => { const s = document.getElementById(a.getAttribute('href').slice(1)); if (s) io.observe(s); });
    const mb = $('.menu-btn');
    if (mb) mb.addEventListener('click', () => { const o = toc.classList.toggle('open'); mb.setAttribute('aria-expanded', o); });
    links.forEach(a => a.addEventListener('click', () => toc.classList.remove('open')));
  }

  /* ======================================================================
     MÔ PHỎNG – dùng dữ liệu QLCF trong data.js (lấy thật từ SQL Server)
     ====================================================================== */
  const DB = window.DB;
  if (!DB) return;
  const tbl = t => DB[t].rows.map(r => Object.fromEntries(DB[t].cols.map((c, i) => [c, r[i]])));
  const NV = tbl('NHANVIEN'), KH = tbl('KHACHHANG'), MON = tbl('MON'), HD = tbl('HOADON'), CT = tbl('CTHD');
  const yr = d => +String(d).slice(0, 4);
  const byId = (arr, k, v) => arr.find(o => o[k] === v);
  const cmp = (a, b) => (a === null) - (b === null) || (a < b ? -1 : a > b ? 1 : 0);

  const fmt = v => {
    if (v === null || v === undefined) return '<span class="nul">NULL</span>';
    if (typeof v === 'number') return v.toLocaleString('en-US', { maximumFractionDigits: 4 });
    return esc(v);
  };
  function grid(cols, data, o = {}) {
    let h = `<div class="tw">${o.cap ? `<div class="tcap">${o.cap}</div>` : ''}<table class="res"><thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>`;
    if (!data.length) h += `<tr><td class="empty" colspan="${cols.length}">(0 dòng)</td></tr>`;
    data.forEach((r, i) => {
      h += `<tr class="${o.rc ? o.rc(r, i) : ''}"${o.attr ? o.attr(r, i) : ''}>${r.map(v => `<td>${o.raw ? v : fmt(v)}</td>`).join('')}</tr>`;
    });
    return h + `</tbody></table>${o.foot !== false ? `<div class="res-count">${o.foot || data.length + ' dòng'}</div>` : ''}</div>`;
  }
  const pick = (objs, cols) => objs.map(o => cols.map(c => o[c]));
  function frame(el, title, badge = 'Mô phỏng') {
    el.innerHTML = `<div class="sim-h"><span class="badge">${badge}</span><b>${title}</b></div><div class="sim-b"></div>`;
    return $('.sim-b', el);
  }
  const segBtns = (opts, cur, name = 'v') => `<div class="seg" role="group">${opts.map(([v, t]) =>
    `<button type="button" data-${name}="${esc(v)}" class="${String(v) === String(cur) ? 'on' : ''}" aria-pressed="${String(v) === String(cur)}">${t}</button>`).join('')}</div>`;
  const tv = x => `<span class="tv ${x}">${{ T: 'TRUE', F: 'FALSE', U: 'UNKNOWN' }[x]}</span>`;
  const sel = (name, opts, cur) => `<select data-k="${name}">${opts.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(cur) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
  const SIMS = {};

  /* ---------- 1. Sơ đồ CSDL + xem dữ liệu ---------- */
  SIMS.schema = el => {
    const body = frame(el, 'Lược đồ QLCF – bấm vào một bảng để xem dữ liệu của nó', 'Sơ đồ');
    const W = 170, RH = 19, HH = 28;
    const pos = { KHACHHANG: [10, 10], HOADON: [235, 10], CTHD: [460, 10], MON: [685, 10], NHANVIEN: [235, 212] };
    const PK = { NHANVIEN: ['MaNV'], KHACHHANG: ['MaKH'], MON: ['MaMon'], HOADON: ['SoHD'], CTHD: ['SoHD', 'MaMon'] };
    const FK = { HOADON: ['MaKH', 'MaNV'], CTHD: ['SoHD', 'MaMon'], NHANVIEN: ['MaQL'] };
    const ly = (t, c) => pos[t][1] + HH + DB[t].cols.indexOf(c) * RH + 11;
    const rel = d => `<path class="rel" d="${d}" marker-end="url(#arr)"/>`;
    let svg = `<defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="relmark" d="M0,0 L10,5 L0,10 z"/></marker></defs>`;
    svg += rel(`M235,${ly('HOADON', 'MaKH')} C207,${ly('HOADON', 'MaKH')} 208,${ly('KHACHHANG', 'MaKH')} 180,${ly('KHACHHANG', 'MaKH')}`);
    svg += rel(`M460,${ly('CTHD', 'SoHD')} C432,${ly('CTHD', 'SoHD')} 433,${ly('HOADON', 'SoHD')} 405,${ly('HOADON', 'SoHD')}`);
    svg += rel(`M630,${ly('CTHD', 'MaMon')} C658,${ly('CTHD', 'MaMon')} 657,${ly('MON', 'MaMon')} 685,${ly('MON', 'MaMon')}`);
    svg += rel(`M235,${ly('HOADON', 'MaNV')} C196,${ly('HOADON', 'MaNV')} 196,${ly('NHANVIEN', 'MaNV')} 235,${ly('NHANVIEN', 'MaNV')}`);
    svg += rel(`M405,${ly('NHANVIEN', 'MaQL')} C452,${ly('NHANVIEN', 'MaQL')} 452,${ly('NHANVIEN', 'MaNV')} 405,${ly('NHANVIEN', 'MaNV')}`);
    for (const t in pos) {
      const [x, y0] = pos[t], cols = DB[t].cols, h = HH + cols.length * RH + 8;
      svg += `<g class="box" data-t="${t}" tabindex="0" role="button" aria-label="Xem dữ liệu bảng ${t}">` +
        `<rect class="bd" x="${x}" y="${y0}" width="${W}" height="${h}" rx="8"/><rect class="hd" x="${x}" y="${y0}" width="${W}" height="${HH}" rx="8"/>` +
        `<rect class="hd" x="${x}" y="${y0 + HH - 8}" width="${W}" height="8"/><text class="ttl" x="${x + 10}" y="${y0 + 19}">${t}</text>`;
      cols.forEach((c, i) => {
        const pk = PK[t].includes(c), fk = (FK[t] || []).includes(c);
        svg += `<text class="${pk ? 'pk' : fk ? 'fk' : ''}" x="${x + 10}" y="${y0 + HH + i * RH + 15}">${c}${pk && fk ? '  PK,FK' : pk ? '  PK' : fk ? '  FK' : ''}</text>`;
      });
      svg += '</g>';
    }
    body.innerHTML = `<svg class="schema-svg" viewBox="0 0 865 406" role="img" aria-label="Sơ đồ quan hệ giữa 5 bảng của CSDL QLCF">${svg}</svg>
      <p class="legend"><span>Gạch chân = khóa chính (PK)</span><span>Màu cam = khóa ngoại (FK), mũi tên chỉ tới khóa chính được tham chiếu</span></p><div class="dbview"></div>`;
    const show = t => {
      $$('.box', body).forEach(g => g.classList.toggle('on', g.dataset.t === t));
      $('.dbview', body).innerHTML = grid(DB[t].cols, DB[t].rows, { cap: `Bảng ${t} – ${DB[t].rows.length} dòng` });
    };
    $$('.box', body).forEach(g => {
      g.addEventListener('click', () => show(g.dataset.t));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(g.dataset.t); } });
    });
    show('HOADON');
  };

  /* ---------- 2. Thứ tự thực thi SELECT ---------- */
  SIMS.pipeline = el => {
    const body = frame(el, 'Thứ tự SQL Server thực thi một câu SELECT – bấm “Bước sau”', 'Từng bước');
    const lines = [['SELECT', 'SELECT MaNV, COUNT(*) AS SoHD,\n       SUM(TongTien) AS DoanhThu', 5], ['FROM', 'FROM HOADON', 1],
      ['WHERE', 'WHERE YEAR(NgayHD) = 2024', 2], ['GROUP', 'GROUP BY MaNV', 3], ['HAVING', 'HAVING COUNT(*) >= 3', 4], ['ORDER', 'ORDER BY DoanhThu DESC;', 6]];
    const cols = ['SoHD', 'NgayHD', 'MaNV', 'TongTien'];
    const all = HD.map(h => [h.SoHD, h.NgayHD, h.MaNV, h.TongTien]);
    const kept = all.filter(r => yr(r[1]) === 2024);
    const keys = [...new Set(kept.map(r => r[2]))].sort();
    const sorted = [...kept].sort((a, b) => cmp(a[2], b[2]));
    const groups = keys.map(k => { const g = kept.filter(r => r[2] === k); return [k, g.length, g.reduce((s, r) => s + r[3], 0)]; });
    const sel3 = groups.filter(g => g[1] >= 3), ord = [...sel3].sort((a, b) => b[2] - a[2]);
    const steps = [
      ['FROM', '① FROM – lấy nguyên bảng', `SQL Server bắt đầu từ <code>FROM</code>: lấy cả ${all.length} dòng của HOADON (nếu có JOIN thì ghép bảng ở bước này).`, () => grid(cols, all)],
      ['WHERE', '② WHERE – lọc từng dòng', `Giữ dòng có <code>YEAR(NgayHD) = 2024</code> (${kept.length} dòng xanh), bỏ ${all.length - kept.length} dòng năm 2025. WHERE chạy <b>trước</b> GROUP BY nên không được dùng hàm gộp (COUNT, SUM…) trong WHERE.`, () => grid(cols, all, { rc: r => yr(r[1]) === 2024 ? 'keep' : 'drop' })],
      ['GROUP', '③ GROUP BY – chia nhóm', `Các dòng còn lại được gom theo MaNV thành ${keys.length} nhóm (mỗi màu một nhóm). Từ đây mỗi nhóm chỉ còn <b>1 dòng</b> kết quả.`, () => grid(cols, sorted, { rc: (r, i) => 'g' + keys.indexOf(r[2]) % 6 + (i && sorted[i - 1][2] !== r[2] ? ' gsep' : '') })],
      ['HAVING', '④ HAVING – lọc nhóm', 'Tính COUNT(*), SUM(TongTien) cho từng nhóm rồi chỉ giữ nhóm có <code>COUNT(*) &gt;= 3</code>. <b>WHERE lọc dòng, HAVING lọc nhóm.</b>', () => grid(['MaNV', 'COUNT(*)', 'SUM(TongTien)'], groups, { rc: r => r[1] >= 3 ? 'keep' : 'drop' })],
      ['SELECT', '⑤ SELECT – chọn cột, đặt bí danh', 'Đến lúc này SELECT mới chạy: lấy cột cần hiện và đặt bí danh <code>SoHD</code>, <code>DoanhThu</code>. Vì SELECT chạy sau nên bí danh <b>không</b> dùng được trong WHERE / GROUP BY / HAVING.', () => grid(['MaNV', 'SoHD', 'DoanhThu'], sel3)],
      ['ORDER', '⑥ ORDER BY – sắp xếp', 'Sắp xếp là bước cuối, nên ORDER BY <b>được</b> dùng bí danh <code>DoanhThu</code>. Nếu có <code>TOP n</code> thì TOP cắt sau khi sắp xếp.', () => grid(['MaNV', 'SoHD', 'DoanhThu'], ord, { rc: () => 'keep' })],
    ];
    let i = 0;
    const render = () => {
      const [k, t, ex, tb] = steps[i];
      body.innerHTML = `<div class="stepper"><div class="clauses" aria-label="Câu lệnh">${lines.map(([kk, txt, o]) => `<div class="${kk === k ? 'on' : ''}"><span class="ord">thứ ${o}</span>${hl(txt)}</div>`).join('')}</div>
        <div><div class="step-nav"><button class="btn" type="button" data-d="-1"${i ? '' : ' disabled'}>◀ Bước trước</button>
        <button class="btn primary" type="button" data-d="1"${i < steps.length - 1 ? '' : ' disabled'}>Bước sau ▶</button>
        <div class="dots" aria-hidden="true">${steps.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</div></div>
        <p class="step-title" aria-live="polite">${t}</p><div class="explain">${ex}</div>${tb()}</div></div>`;
      $$('[data-d]', body).forEach(b => b.addEventListener('click', () => { i = Math.max(0, Math.min(steps.length - 1, i + +b.dataset.d)); render(); }));
    };
    render();
  };

  /* ---------- 3. Thử điều kiện WHERE ---------- */
  SIMS.where = el => {
    const body = frame(el, 'Chọn một điều kiện WHERE – dòng xanh được chọn, dòng mờ bị loại', 'Thử trực tiếp');
    const M = ['MaMon', 'TenMon', 'LoaiMon', 'DonGia'], K = ['MaKH', 'HoTen', 'SoDT', 'NgayDK', 'LoaiKH'];
    const C = [
      ['MON', 'DonGia > 40000', r => r.DonGia > 40000, 'Toán tử so sánh: <code>=  &lt;&gt;  &gt;  &gt;=  &lt;  &lt;=</code> (khác nhau viết <code>&lt;&gt;</code> hoặc <code>!=</code>).'],
      ['MON', 'DonGia BETWEEN 30000 AND 40000', r => r.DonGia >= 30000 && r.DonGia <= 40000, 'BETWEEN lấy <b>cả hai đầu mút</b>: món 40,000 vẫn được chọn.'],
      ['MON', "LoaiMon IN (N'Trà', N'Bánh')", r => ['Trà', 'Bánh'].includes(r.LoaiMon), "IN = bằng một trong các giá trị; tương đương <code>LoaiMon = N'Trà' OR LoaiMon = N'Bánh'</code>."],
      ['MON', "TenMon LIKE N'%sữa%'", r => /sữa/i.test(r.TenMon), '<code>%</code> = chuỗi bất kỳ, kể cả rỗng → tìm tên <b>chứa</b> “sữa”.'],
      ['MON', "TenMon LIKE N'Trà%'", r => /^trà/i.test(r.TenMon), 'Tên <b>bắt đầu</b> bằng “Trà”. (Kết thúc bằng: <code>LIKE N\'%Trà\'</code>.)'],
      ['MON', "MaMon LIKE '__0[1-2]'", r => /^..0[12]$/i.test(r.MaMon), '<code>_</code> = đúng 1 ký tự bất kỳ; <code>[1-2]</code> = 1 ký tự trong khoảng 1..2.'],
      ['MON', "MaMon LIKE '[CT]%'", r => /^[CT]/i.test(r.MaMon), '<code>[CT]</code> = một ký tự là C hoặc T. (<code>[^CT]</code> = không phải C, T.)'],
      ['MON', "MaMon NOT LIKE 'CF%'", r => !/^CF/i.test(r.MaMon), 'NOT đảo điều kiện: các món không phải cà phê.'],
      ['MON', "LoaiMon = N'Trà' AND DonGia < 40000", r => r.LoaiMon === 'Trà' && r.DonGia < 40000, 'AND: phải thỏa <b>cả hai</b> điều kiện.'],
      ['MON', "LoaiMon = N'Bánh' OR DonGia >= 45000", r => r.LoaiMon === 'Bánh' || r.DonGia >= 45000, 'OR: thỏa <b>ít nhất một</b>. Khi trộn AND và OR nhớ dùng ngoặc – AND được ưu tiên trước OR.'],
      ['KHACHHANG', 'SoDT IS NULL', r => r.SoDT === null, 'Kiểm tra giá trị rỗng phải dùng <code>IS NULL</code>.'],
      ['KHACHHANG', 'SoDT = NULL', () => false, '<b>SAI!</b> Mọi phép so sánh với NULL đều cho UNKNOWN (không phải TRUE) → 0 dòng, kể cả KH07 có SoDT rỗng.'],
      ['KHACHHANG', 'YEAR(NgayDK) = 2024', r => yr(r.NgayDK) === 2024, 'Hàm <code>YEAR()</code> lấy năm. Tương tự <code>MONTH()</code>, <code>DAY()</code>.'],
      ['KHACHHANG', "NgayDK >= '20240101' AND NgayDK < '20250101'", r => r.NgayDK >= '2024-01-01' && r.NgayDK < '2025-01-01', "Cùng kết quả với YEAR(NgayDK) = 2024. Chuỗi <code>'yyyymmdd'</code> là định dạng ngày an toàn, không phụ thuộc SET DATEFORMAT."],
      ['KHACHHANG', "LoaiKH <> N'Thường'", r => r.LoaiKH !== 'Thường', 'Khác: <code>&lt;&gt;</code>.'],
    ];
    let cur = 1;
    const render = () => {
      const [t, w, f, note] = C[cur], src = t === 'MON' ? MON : KH, cols = t === 'MON' ? M : K;
      const n = src.filter(f).length;
      body.innerHTML = `<div class="ctrl"><label>Điều kiện: ${sel('c', C.map((c, i) => [i, `${c[0]}  ·  WHERE ${c[1]}`]), cur)}</label></div>
        <div class="sqlline">${hl(`SELECT * FROM ${t}\nWHERE ${w};`)}</div><div class="explain">${note}</div>
        ${grid(cols, pick(src, cols), { rc: (r, i) => f(src[i]) ? 'keep' : 'drop', foot: `→ ${n} / ${src.length} dòng được chọn` })}`;
      $('select', body).addEventListener('change', e => { cur = +e.target.value; render(); });
    };
    render();
  };

  /* ---------- 4. TOP n / WITH TIES ---------- */
  SIMS.top = el => {
    const body = frame(el, 'TOP n và TOP n WITH TIES trên bảng MON (ORDER BY DonGia DESC)', 'Thử trực tiếp');
    const sorted = [...MON].sort((a, b) => b.DonGia - a.DonGia || cmp(a.MaMon, b.MaMon));
    let n = 1, ties = true;
    const render = () => {
      const lastPrice = sorted[n - 1].DonGia;
      const take = sorted.map((r, i) => i < n ? 'keep' : (ties && r.DonGia === lastPrice ? 'warn' : 'drop'));
      const cnt = take.filter(x => x !== 'drop').length;
      body.innerHTML = `<div class="ctrl"><label>n = ${sel('n', [1, 2, 3, 4, 5].map(v => [v, v]), n)}</label>
        <label><input type="checkbox" data-k="ties"${ties ? ' checked' : ''}> WITH TIES</label></div>
        <div class="sqlline">${hl(`SELECT TOP ${n}${ties ? ' WITH TIES' : ''} MaMon, TenMon, DonGia\nFROM MON\nORDER BY DonGia DESC;`)}</div>
        <p class="legend"><span class="lk">n dòng đầu</span><span class="lw">lấy thêm vì “hòa” giá với dòng thứ n</span><span class="ld">không lấy</span></p>
        ${grid(['MaMon', 'TenMon', 'DonGia'], pick(sorted, ['MaMon', 'TenMon', 'DonGia']), { rc: (r, i) => take[i], foot: `→ trả về ${cnt} dòng` })}
        <div class="explain">${ties ? 'WITH TIES giữ lại mọi dòng có cùng giá trị ORDER BY với dòng thứ n → không bỏ sót các món “đồng hạng”. Đây là cách viết nhanh cho dạng câu “… nhiều nhất / cao nhất”.' :
          'Không có WITH TIES: lấy đúng n dòng. Nếu dòng thứ n “hòa” với dòng sau thì SQL Server chọn ngẫu nhiên một trong số đó → có thể sai với câu “cao nhất”.'}</div>`;
      $('select', body).addEventListener('change', e => { n = +e.target.value; render(); });
      $('[data-k=ties]', body).addEventListener('change', e => { ties = e.target.checked; render(); });
    };
    render();
  };

  /* ---------- 5. Hàm ngày tháng ---------- */
  SIMS.datefn = el => {
    const body = frame(el, 'Hàm ngày tháng – đổi ngày và xem kết quả từng hàm', 'Thử trực tiếp');
    const D = s => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
    const iso = d => d.toISOString().slice(0, 10), p2 = n => String(n).padStart(2, '0');
    const dmy = d => `${p2(d.getUTCDate())}/${p2(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
    const add = (u, n, d0) => {
      const d = new Date(d0);
      if (u === 'DAY') { d.setUTCDate(d.getUTCDate() + n); return d; }
      const day = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + (u === 'YEAR' ? 12 * n : n));
      d.setUTCDate(Math.min(day, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate())); return d;
    };
    const diff = (u, a, b) => u === 'YEAR' ? b.getUTCFullYear() - a.getUTCFullYear() :
      u === 'MONTH' ? (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth() : Math.round((b - a) / 864e5);
    const now = new Date(), today = `${now.getFullYear()}-${p2(now.getMonth() + 1)}-${p2(now.getDate())}`;
    const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    let s1 = '2024-12-24', s2 = today, n = 30;
    const render = () => {
      const a = D(s1), b = D(s2), A = `'${s1.replace(/-/g, '')}'`, B = `'${s2.replace(/-/g, '')}'`;
      const R = [
        [`YEAR(${A})`, a.getUTCFullYear(), 'Năm'], [`MONTH(${A})`, a.getUTCMonth() + 1, 'Tháng'], [`DAY(${A})`, a.getUTCDate(), 'Ngày'],
        [`DATEPART(QUARTER, ${A})`, Math.ceil((a.getUTCMonth() + 1) / 3), 'Quý (1–4)'],
        [`DATEPART(WEEKDAY, ${A})`, a.getUTCDay() + 1, 'Thứ trong tuần, mặc định Chủ nhật = 1, Thứ hai = 2 …'],
        [`DATENAME(WEEKDAY, ${A})`, `'${WD[a.getUTCDay()]}'`, 'Tên thứ (theo ngôn ngữ server, mặc định tiếng Anh)'],
        [`DATEDIFF(DAY, ${A}, ${B})`, diff('DAY', a, b), 'Số ngày từ ngày 1 đến ngày 2 (âm nếu ngày 2 trước ngày 1)'],
        [`DATEDIFF(MONTH, ${A}, ${B})`, diff('MONTH', a, b), 'Số lần “qua mốc tháng mới”'],
        [`DATEDIFF(YEAR, ${A}, ${B})`, diff('YEAR', a, b), 'Chỉ lấy năm trừ năm – <b>không</b> xét đã qua ngày sinh nhật chưa'],
        [`DATEADD(DAY, ${n}, ${A})`, `'${iso(add('DAY', n, a))}'`, 'Cộng thêm n ngày (n âm = trừ)'],
        [`DATEADD(MONTH, ${n}, ${A})`, `'${iso(add('MONTH', n, a))}'`, 'Cộng n tháng; nếu tháng đích ít ngày hơn thì lấy ngày cuối tháng'],
        [`DATEADD(YEAR, 18, ${A})`, `'${iso(add('YEAR', 18, a))}'`, 'Ngày tròn 18 năm sau – dùng kiểm tra “đủ 18 tuổi”'],
        [`EOMONTH(${A})`, `'${iso(new Date(Date.UTC(a.getUTCFullYear(), a.getUTCMonth() + 1, 0)))}'`, 'Ngày cuối tháng'],
        [`CONVERT(varchar(10), ${A}, 103)`, `'${dmy(a)}'`, 'Style 103 = dd/mm/yyyy'],
        [`CONVERT(varchar(10), ${A}, 101)`, `'${p2(a.getUTCMonth() + 1)}/${p2(a.getUTCDate())}/${a.getUTCFullYear()}'`, 'Style 101 = mm/dd/yyyy'],
        [`CONVERT(varchar(8), ${A}, 112)`, `'${s1.replace(/-/g, '')}'`, 'Style 112 = yyyymmdd'],
        ['GETDATE()', `'${today} hh:mm:ss.mmm'`, 'Ngày giờ hiện tại của server (mỗi lần chạy một khác)'],
      ];
      body.innerHTML = `<div class="ctrl"><label>Ngày 1 <input type="date" data-k="a" value="${s1}"></label>
        <label>Ngày 2 <input type="date" data-k="b" value="${s2}"></label><label>n <input type="number" data-k="n" value="${n}"></label></div>
        ${grid(['Biểu thức', 'Kết quả', 'Ý nghĩa'], R.map(r => [hl(r[0]), fmt(r[1]), r[2]]), { raw: true, foot: false })}
        <div class="explain">Ví dụ bẫy: <code>DATEDIFF(YEAR, '20241231', '20250101')</code> = 1 dù chỉ cách nhau 1 ngày. Tính tuổi chính xác nên dùng <code>DATEADD(YEAR, 18, NgaySinh) &lt;= NgayVL</code> hoặc <code>DATEDIFF(MONTH, …)/12</code>.</div>`;
      $$('input', body).forEach(i => i.addEventListener('change', () => {
        if (i.dataset.k === 'a' && i.value) s1 = i.value; else if (i.dataset.k === 'b' && i.value) s2 = i.value; else if (i.dataset.k === 'n') n = parseInt(i.value, 10) || 0;
        render();
      }));
    };
    render();
  };

  /* ---------- 6. Hàm chuỗi ---------- */
  SIMS.strfn = el => {
    const body = frame(el, 'Hàm xử lý chuỗi – sửa chuỗi và tham số để xem kết quả', 'Thử trực tiếp');
    const st = { s: '  Nguyễn Minh Khang  ', n: 3, p: 3, l: 6, find: 'minh', a: 'Minh', b: 'M.' };
    const show = v => v === null ? '<span class="nul">NULL</span>' : typeof v === 'number' ? v : "N'" + esc(v).replace(/ /g, '<span class="sp">·</span>') + "'";
    const ci = (s, f) => s.toLowerCase().indexOf(f.toLowerCase());
    const reCI = f => new RegExp(f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    const render = () => {
      const s = st.s, tr = s.trim(), q = `N'${s.replace(/'/g, "''")}'`;
      const sp = tr.indexOf(' '), rsp = tr.split('').reverse().join('').indexOf(' ');
      const R = [
        [`LEN(${q})`, s.replace(/ +$/, '').length, 'Độ dài – <b>không</b> đếm khoảng trắng ở cuối'],
        [`LEFT(${q}, ${st.n})`, s.slice(0, Math.max(0, st.n)), 'n ký tự bên trái'],
        [`RIGHT(${q}, ${st.n})`, st.n > 0 ? s.slice(-st.n) : '', 'n ký tự bên phải'],
        [`SUBSTRING(${q}, ${st.p}, ${st.l})`, s.slice(Math.max(st.p - 1, 0), Math.max(st.p - 1 + st.l, 0)), 'Cắt từ vị trí p (đếm từ <b>1</b>), lấy l ký tự'],
        [`CHARINDEX(N'${st.find}', ${q})`, ci(s, st.find) + 1, 'Vị trí xuất hiện đầu tiên (0 = không thấy; không phân biệt hoa thường)'],
        [`UPPER(${q})`, s.toUpperCase(), 'Chữ HOA'], [`LOWER(${q})`, s.toLowerCase(), 'chữ thường'],
        [`LTRIM(${q})`, s.replace(/^ +/, ''), 'Bỏ khoảng trắng bên trái'], [`RTRIM(${q})`, s.replace(/ +$/, ''), 'Bỏ khoảng trắng bên phải'],
        [`TRIM(${q})`, tr, 'Bỏ cả hai bên (SQL Server 2017+); bản cũ dùng LTRIM(RTRIM(…))'],
        [`REVERSE(${q})`, s.split('').reverse().join(''), 'Đảo ngược chuỗi'],
        [`REPLACE(${q}, N'${st.a}', N'${st.b}')`, st.a ? s.replace(reCI(st.a), st.b) : s, 'Thay mọi chỗ xuất hiện'],
        [`LEFT(s, CHARINDEX(' ', s) - 1)  -- s = TRIM(...)`, sp > 0 ? tr.slice(0, sp) : 'Lỗi: Invalid length parameter…', 'Lấy <b>họ</b> (từ đầu tiên)'],
        [`RIGHT(s, CHARINDEX(' ', REVERSE(s)) - 1)`, rsp > 0 ? tr.slice(tr.length - rsp) : 'Lỗi: Invalid length parameter…', 'Lấy <b>tên</b> (từ cuối cùng)'],
        [`${q} + N'!'`, s + '!', 'Nối chuỗi bằng +'],
        [`${q} + NULL`, null, 'Nối với NULL ⇒ cả chuỗi thành NULL'],
        [`CONCAT(${q}, NULL, N'!')`, s + '!', 'CONCAT coi NULL là chuỗi rỗng'],
      ];
      body.innerHTML = `<div class="ctrl"><label>Chuỗi s <input type="text" data-k="s" value="${esc(st.s)}" size="26"></label>
        <label>n <input type="number" data-k="n" value="${st.n}"></label><label>p <input type="number" data-k="p" value="${st.p}"></label>
        <label>l <input type="number" data-k="l" value="${st.l}"></label><label>tìm <input type="text" data-k="find" value="${esc(st.find)}" size="7"></label>
        <label>thay <input type="text" data-k="a" value="${esc(st.a)}" size="6"> → <input type="text" data-k="b" value="${esc(st.b)}" size="6"></label></div>
        <p class="legend"><span>Dấu <span class="sp">·</span> là một khoảng trắng</span></p>
        ${grid(['Biểu thức', 'Kết quả', 'Ý nghĩa'], R.map(r => [hl(r[0]), show(r[1]), r[2]]), { raw: true, foot: false })}`;
      $$('input', body).forEach(i => i.addEventListener('input', () => {
        st[i.dataset.k] = i.type === 'number' ? (parseInt(i.value, 10) || 0) : i.value;
        const k = i.dataset.k, pos = i.selectionStart; render();
        const again = $(`[data-k="${k}"]`, body); again.focus(); try { if (again.type === 'text') again.setSelectionRange(pos, pos); } catch (e) { /* number input */ }
      }));
    };
    render();
  };

  /* ---------- 7. CASE WHEN ---------- */
  SIMS.casefn = el => {
    const body = frame(el, 'CASE WHEN – kéo thanh trượt DiemTL để xem nhánh nào được chọn', 'Thử trực tiếp');
    let d = 27;
    const render = () => {
      const hit = d >= 30 ? 1 : d >= 15 ? 2 : 3, res = ['VIP', 'Thân thiết', 'Thường'][hit - 1];
      const L = ['CASE', "    WHEN DiemTL >= 30 THEN N'VIP'", "    WHEN DiemTL >= 15 THEN N'Thân thiết'", "    ELSE N'Thường'", 'END'];
      body.innerHTML = `<div class="ctrl"><label>DiemTL = <b>${d}</b> <input type="range" min="0" max="60" value="${d}" data-k="d" aria-label="Điểm tích lũy"></label></div>
        <div class="clauses">${L.map((l, i) => `<div class="${i === hit ? 'on' : ''}"${i && i < hit && i < 3 ? ' style="opacity:.45;text-decoration:line-through"' : ''}>${hl(l)}${i === hit ? '<span class="ord">← chọn nhánh này</span>' : i && i < hit && i < 3 ? '<span class="ord">sai → xét tiếp</span>' : ''}</div>`).join('')}</div>
        <div class="verdict ok">Kết quả: N'${res}'</div>
        <div class="explain">CASE xét các WHEN <b>từ trên xuống</b> và dừng ở điều kiện đúng đầu tiên. Vì vậy WHEN thứ hai chỉ cần <code>&gt;= 15</code> – nếu tới được đó thì chắc chắn DiemTL &lt; 30. Thiếu ELSE thì giá trị không khớp nhánh nào sẽ là NULL.</div>
        ${grid(['MaKH', 'HoTen', 'DiemTL', 'LoaiKH'], pick(KH, ['MaKH', 'HoTen', 'DiemTL', 'LoaiKH']), { rc: r => r[3] === res ? 'keep' : '', cap: 'Dữ liệu thật sau câu 3.5 (dòng xanh = cùng loại với giá trị đang thử)' })}`;
      $('input', body).addEventListener('input', e => { d = +e.target.value; render(); $('input', body).focus(); });
    };
    render();
  };

  /* ---------- 8. Các loại JOIN ---------- */
  SIMS.join = el => {
    const body = frame(el, 'INNER / LEFT / RIGHT / FULL / CROSS JOIN giữa KHACHHANG và HOADON', 'Thử trực tiếp');
    const L = KH.filter(k => ['KH04', 'KH05', 'KH06', 'KH07'].includes(k.MaKH));
    const R = HD.filter(h => ['HD005', 'HD007', 'HD009', 'HD011', 'HD012', 'HD015'].includes(h.SoHD));
    const N = { INNER: 'INNER JOIN', LEFT: 'LEFT JOIN', RIGHT: 'RIGHT JOIN', FULL: 'FULL OUTER JOIN', CROSS: 'CROSS JOIN' };
    const EX = {
      INNER: 'Chỉ giữ các cặp <b>ghép được</b> (k.MaKH = h.MaKH). KH07 (chưa mua) và 2 hóa đơn vãng lai (MaKH NULL) bị loại – vì NULL không bằng bất cứ thứ gì.',
      LEFT: 'Giữ <b>mọi dòng bảng bên trái</b> (KHACHHANG). KH07 không ghép được nên phần HOADON nhận NULL → dùng để tìm “khách chưa mua”: thêm <code>WHERE h.SoHD IS NULL</code>.',
      RIGHT: 'Giữ <b>mọi dòng bảng bên phải</b> (HOADON). Hai hóa đơn vãng lai giữ lại với phần khách hàng là NULL. RIGHT JOIN = LEFT JOIN đảo vị trí 2 bảng.',
      FULL: 'Giữ dòng không ghép được ở <b>cả hai</b> phía = LEFT ∪ RIGHT.',
      CROSS: `Không có điều kiện ON: ghép <b>mọi</b> dòng trái với <b>mọi</b> dòng phải = ${L.length} × ${R.length} = ${L.length * R.length} dòng (tích Descartes). Quên điều kiện kết khi viết <code>FROM A, B</code> cũng ra kết quả này!`,
    };
    let t = 'LEFT';
    const venn = () => {
      const A = t === 'LEFT' || t === 'FULL', B = t === 'RIGHT' || t === 'FULL', I = t !== 'CROSS';
      return `<svg class="venn" viewBox="0 0 300 140" role="img" aria-label="Biểu đồ Venn của ${N[t]}"><defs><clipPath id="vjA"><circle cx="118" cy="70" r="58"/></clipPath></defs>
        <circle cx="118" cy="70" r="58" style="fill:var(--accent);fill-opacity:${A ? .35 : 0}"/><circle cx="182" cy="70" r="58" style="fill:var(--accent);fill-opacity:${B ? .35 : 0}"/>
        ${I ? '<circle cx="182" cy="70" r="58" clip-path="url(#vjA)" style="fill:var(--accent);fill-opacity:.7"/>' : ''}
        <circle cx="118" cy="70" r="58" fill="none"/><circle cx="182" cy="70" r="58" fill="none"/>
        <text class="lbl" x="70" y="74">KH</text><text class="lbl" x="205" y="74">HĐ</text>${t === 'CROSS' ? '<text class="lbl" x="150" y="134" text-anchor="middle">mọi cặp (không cần khớp)</text>' : ''}</svg>`;
    };
    const render = () => {
      const match = (l, r) => l.MaKH !== null && l.MaKH === r.MaKH;
      let out = [];
      if (t === 'CROSS') L.forEach(l => R.forEach(r => out.push([l.MaKH, l.HoTen, r.SoHD, r.MaKH, r.TongTien, ''])));
      else {
        L.forEach(l => R.filter(r => match(l, r)).forEach(r => out.push([l.MaKH, l.HoTen, r.SoHD, r.MaKH, r.TongTien, ''])));
        if (t === 'LEFT' || t === 'FULL') L.filter(l => !R.some(r => match(l, r))).forEach(l => out.push([l.MaKH, l.HoTen, null, null, null, 'warn']));
        if (t === 'RIGHT' || t === 'FULL') R.filter(r => !L.some(l => match(l, r))).forEach(r => out.push([null, null, r.SoHD, r.MaKH, r.TongTien, 'warn']));
      }
      const keepL = l => t === 'CROSS' || R.some(r => match(l, r)) ? 'keep' : (t === 'LEFT' || t === 'FULL') ? 'warn' : 'drop';
      const keepR = r => t === 'CROSS' || L.some(l => match(l, r)) ? 'keep' : (t === 'RIGHT' || t === 'FULL') ? 'warn' : 'drop';
      body.innerHTML = `<div class="ctrl">${segBtns(Object.keys(N).map(k => [k, N[k]]), t)}</div>
        <div class="sqlline">${hl(`SELECT k.MaKH, k.HoTen, h.SoHD, h.MaKH, h.TongTien\nFROM KHACHHANG k ${N[t]} HOADON h${t === 'CROSS' ? '' : ' ON k.MaKH = h.MaKH'};`)}</div>
        ${venn()}<div class="explain">${EX[t]}</div>
        <p class="legend"><span class="lk">ghép được</span><span class="lw">không ghép được nhưng vẫn giữ (bù NULL)</span><span class="ld">bị loại</span></p>
        <div class="cols2">${grid(['MaKH', 'HoTen'], pick(L, ['MaKH', 'HoTen']), { cap: 'KHACHHANG k (4 dòng mẫu)', rc: (r, i) => keepL(L[i]) })}
        ${grid(['SoHD', 'MaKH', 'TongTien'], pick(R, ['SoHD', 'MaKH', 'TongTien']), { cap: 'HOADON h (6 dòng mẫu)', rc: (r, i) => keepR(R[i]) })}</div>
        ${grid(['k.MaKH', 'k.HoTen', 'h.SoHD', 'h.MaKH', 'h.TongTien'], out.map(r => r.slice(0, 5)), { cap: 'Kết quả', rc: (r, i) => out[i][5] })}`;
      $$('[data-v]', body).forEach(b => b.addEventListener('click', () => { t = b.dataset.v; render(); }));
    };
    render();
  };

  /* ---------- 9. Self join ---------- */
  SIMS.selfjoin = el => {
    const body = frame(el, 'Self join: NHANVIEN kết với chính nó qua MaQL', 'Thử trực tiếp');
    let t = 'LEFT';
    const tree = mq => { const kids = NV.filter(n => n.MaQL === mq); return kids.length ? `<ul>${kids.map(n => `<li><span><b>${n.MaNV}</b>${esc(n.HoTen)} · <small>${esc(n.ChucVu)}</small></span>${tree(n.MaNV)}</li>`).join('')}</ul>` : ''; };
    const render = () => {
      const rows = NV.map(n => { const q = n.MaQL ? byId(NV, 'MaNV', n.MaQL) : null; return [n.MaNV, n.HoTen, n.MaQL, q ? q.MaNV : null, q ? q.HoTen : null]; });
      body.innerHTML = `<div class="ctrl">${segBtns([['LEFT', 'LEFT JOIN'], ['INNER', 'INNER JOIN']], t)}</div>
        <div class="sqlline">${hl(`SELECT nv.MaNV, nv.HoTen, nv.MaQL, ql.MaNV, ql.HoTen AS NguoiQuanLy\nFROM NHANVIEN nv\n${t} JOIN NHANVIEN ql ON nv.MaQL = ql.MaNV;`)}</div>
        <div class="cols2"><div><div class="tcap">Sơ đồ quản lý (vẽ từ cột MaQL)</div><div class="tree">${tree(null)}</div></div>
        <div>${grid(['nv.MaNV', 'nv.HoTen', 'nv.MaQL', 'ql.MaNV', 'NguoiQuanLy'], rows, { rc: r => r[2] === null ? (t === 'LEFT' ? 'warn' : 'drop') : 'keep', cap: 'Kết quả', foot: `${t === 'LEFT' ? rows.length : rows.length - 1} dòng` })}</div></div>
        <div class="explain">Cùng một bảng đóng 2 “vai”: <code>nv</code> là nhân viên, <code>ql</code> là người quản lý – bắt buộc đặt 2 bí danh khác nhau. ${t === 'INNER' ? 'INNER JOIN làm <b>mất NV01</b> (không có quản lý, MaQL = NULL).' : 'LEFT JOIN giữ NV01 với NguoiQuanLy = NULL.'}</div>`;
      $$('[data-v]', body).forEach(b => b.addEventListener('click', () => { t = b.dataset.v; render(); }));
    };
    render();
  };

  /* ---------- 10. GROUP BY + hàm gộp ---------- */
  SIMS.groupby = el => {
    const body = frame(el, 'GROUP BY trên HOADON – chọn cột gom nhóm và điều kiện HAVING', 'Thử trực tiếp');
    const G = { none: ['(không GROUP BY)', () => '*'], MaNV: ['MaNV', h => h.MaNV], MaKH: ['MaKH', h => h.MaKH], PTTT: ['PTTT', h => h.PTTT], TrangThai: ['TrangThai', h => h.TrangThai], NAM: ['YEAR(NgayHD)', h => yr(h.NgayHD)] };
    const HV = { none: ['(không HAVING)', () => true], c3: ['HAVING COUNT(*) >= 3', a => a[1] >= 3], s3: ['HAVING SUM(TongTien) > 300000', a => a[4] > 300000] };
    let g = 'MaNV', hv = 'none';
    const render = () => {
      const f = G[g][1], keys = [...new Set(HD.map(f))].sort(cmp);
      const src = [...HD].sort((a, b) => cmp(f(a), f(b)) || cmp(a.SoHD, b.SoHD));
      const agg = keys.map(k => {
        const r = HD.filter(h => f(h) === k), s = r.reduce((x, h) => x + h.TongTien, 0), mk = r.map(h => h.MaKH).filter(v => v !== null);
        return [g === 'none' ? '' : k, r.length, mk.length, new Set(mk).size, s, Math.round(s / r.length * 1e4) / 1e4, Math.max(...r.map(h => h.TongTien)), Math.min(...r.map(h => h.TongTien))];
      });
      const ok = agg.map(HV[hv][1]);
      const head = [...(g === 'none' ? [] : [G[g][0]]), 'COUNT(*)', 'COUNT(MaKH)', 'COUNT(DISTINCT MaKH)', 'SUM(TongTien)', 'AVG(TongTien)', 'MAX(TongTien)', 'MIN(TongTien)'];
      const sql = `SELECT ${g === 'none' ? '' : G[g][0] + ', '}COUNT(*), COUNT(MaKH), COUNT(DISTINCT MaKH),\n       SUM(TongTien), AVG(TongTien), MAX(TongTien), MIN(TongTien)\nFROM HOADON${g === 'none' ? '' : '\nGROUP BY ' + G[g][0]}${hv === 'none' ? '' : '\n' + HV[hv][0]};`;
      body.innerHTML = `<div class="ctrl"><label>Gom nhóm theo ${sel('g', Object.keys(G).map(k => [k, G[k][0]]), g)}</label><label>${sel('h', Object.keys(HV).map(k => [k, HV[k][0]]), hv)}</label></div>
        <div class="sqlline">${hl(sql)}</div>
        ${grid(['SoHD', 'NgayHD', 'MaKH', 'MaNV', 'PTTT', 'TrangThai', 'TongTien'], pick(src, ['SoHD', 'NgayHD', 'MaKH', 'MaNV', 'PTTT', 'TrangThai', 'TongTien']),
          { cap: `HOADON – tô màu theo nhóm (${keys.length} nhóm)`, rc: (r, i) => 'g' + keys.indexOf(f(src[i])) % 6 + (i && f(src[i - 1]) !== f(src[i]) ? ' gsep' : '') })}
        ${grid(head, agg.map(a => g === 'none' ? a.slice(1) : a), { cap: 'Kết quả – mỗi nhóm 1 dòng', rc: (r, i) => ok[i] ? 'keep' : 'drop', foot: `→ ${ok.filter(Boolean).length} dòng` })}
        <div class="explain">${g === 'MaKH' ? '<b>Chú ý:</b> 2 hóa đơn vãng lai (MaKH = NULL) bị gom thành <b>1 nhóm NULL</b>. ' : ''}So sánh 3 kiểu đếm: <code>COUNT(*)</code> đếm mọi dòng; <code>COUNT(MaKH)</code> <b>bỏ qua NULL</b>; <code>COUNT(DISTINCT MaKH)</code> đếm số giá trị khác nhau. SUM/AVG/MAX/MIN cũng bỏ qua NULL.
        ${g === 'none' ? ' Không có GROUP BY ⇒ cả bảng là một nhóm ⇒ kết quả đúng 1 dòng.' : ''}</div>`;
      $$('select', body).forEach(s => s.addEventListener('change', () => { if (s.dataset.k === 'g') g = s.value; else hv = s.value; render(); }));
    };
    render();
  };

  /* ---------- 11. IN / NOT IN / NOT EXISTS và logic 3 giá trị ---------- */
  SIMS.nullin = el => {
    const body = frame(el, 'IN, NOT IN, NOT EXISTS khi truy vấn con có NULL – bấm 1 dòng để xem truy vấn con tương quan', 'Thử trực tiếp');
    const S = HD.map(h => h.MaKH), set = new Set(S.filter(v => v !== null)), hasNull = S.includes(null);
    let pickK = 'KH07';
    const render = () => {
      const rows = KH.map(k => {
        const IN = set.has(k.MaKH) ? 'T' : hasNull ? 'U' : 'F';
        return [k.MaKH, k.HoTen, tv(IN), tv(IN === 'T' ? 'F' : IN === 'F' ? 'T' : 'U'), tv(set.has(k.MaKH) ? 'F' : 'T'), tv(set.has(k.MaKH) ? 'F' : 'T')];
      });
      const inner = HD.filter(h => h.MaKH === pickK);
      body.innerHTML = `<div class="sqlline">${hl("-- Truy vấn con: SELECT MaKH FROM HOADON  →  tập giá trị:")}</div>
        <div class="chips">${[...set].sort().map(v => `<span class="chip">'${v}'</span>`).join('')}<span class="chip" style="background:var(--warn);color:var(--warnb)">NULL (2 hóa đơn vãng lai)</span></div>
        ${grid(['MaKH', 'HoTen', 'MaKH IN (…)', 'MaKH NOT IN (…)', 'NOT IN (… WHERE MaKH IS NOT NULL)', 'NOT EXISTS (… h.MaKH = k.MaKH)'], rows,
          { raw: true, cap: 'WHERE chỉ giữ dòng có kết quả TRUE', rc: r => 'click' + (r[0] === pickK ? ' sel' : ''), attr: r => ` data-k="${r[0]}" tabindex="0"`, foot: false })}
        <div class="explain"><b>Vì sao cột NOT IN toàn FALSE/UNKNOWN?</b> <code>'KH07' NOT IN ('KH01', …, NULL)</code> ⇔ <code>'KH07' &lt;&gt; 'KH01' AND … AND 'KH07' &lt;&gt; NULL</code>. Vế cuối so sánh với NULL nên là UNKNOWN ⇒ cả biểu thức không bao giờ TRUE ⇒ <b>0 dòng</b>. Sửa: lọc <code>IS NOT NULL</code> trong truy vấn con, hoặc dùng NOT EXISTS.</div>
        <div class="tcap">Truy vấn con tương quan cho dòng đang chọn</div>
        <div class="sqlline">${hl(`SELECT * FROM HOADON h WHERE h.MaKH = '${pickK}'`)}</div>
        ${grid(['SoHD', 'NgayHD', 'MaKH', 'TongTien'], pick(inner, ['SoHD', 'NgayHD', 'MaKH', 'TongTien']))}
        <div class="verdict ${inner.length ? 'bad' : 'ok'}">EXISTS = ${inner.length ? 'TRUE' : 'FALSE'} ⇒ NOT EXISTS = ${inner.length ? 'FALSE (loại)' : 'TRUE (giữ)'}</div>`;
      $$('tr[data-k]', body).forEach(tr => {
        const go = () => { pickK = tr.dataset.k; render(); };
        tr.addEventListener('click', go); tr.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
      });
    };
    render();
  };

  /* ---------- 12. Phép toán tập hợp ---------- */
  SIMS.setops = el => {
    const body = frame(el, 'UNION / UNION ALL / INTERSECT / EXCEPT – khách mua năm 2024 (A) và năm 2025 (B)', 'Thử trực tiếp');
    const listY = y => HD.filter(h => yr(h.NgayHD) === y && h.MaKH !== null).map(h => h.MaKH);
    const LA = listY(2024), LB = listY(2025), A = [...new Set(LA)].sort(), B = [...new Set(LB)].sort();
    const onlyA = A.filter(x => !B.includes(x)), both = A.filter(x => B.includes(x)), onlyB = B.filter(x => !A.includes(x));
    const OPS = { UNION: 'UNION', ALL: 'UNION ALL', INTERSECT: 'INTERSECT', AB: 'A EXCEPT B', BA: 'B EXCEPT A' };
    let op = 'INTERSECT';
    const render = () => {
      const fA = op === 'UNION' || op === 'ALL' || op === 'AB', fB = op === 'UNION' || op === 'ALL' || op === 'BA', fI = op === 'UNION' || op === 'ALL' || op === 'INTERSECT';
      const res = op === 'UNION' ? [...onlyA, ...both, ...onlyB].sort() : op === 'ALL' ? [...LA, ...LB] : op === 'INTERSECT' ? both : op === 'AB' ? onlyA : onlyB;
      const txt = (arr, x) => arr.map((v, i) => `<text x="${x}" y="${58 + i * 18}" text-anchor="middle">${v}</text>`).join('');
      const q1 = 'SELECT MaKH FROM HOADON WHERE YEAR(NgayHD) = 2024 AND MaKH IS NOT NULL', q2 = q1.replace('2024', '2025');
      const sql = op === 'BA' ? `${q2}\nEXCEPT\n${q1};` : `${q1}\n${op === 'AB' ? 'EXCEPT' : OPS[op]}\n${q2};`;
      body.innerHTML = `<div class="ctrl">${segBtns(Object.keys(OPS).map(k => [k, OPS[k]]), op)}</div><div class="sqlline">${hl(sql)}</div>
        <svg class="venn" viewBox="0 0 320 170" role="img" aria-label="Biểu đồ Venn ${OPS[op]}"><defs><clipPath id="vsA"><circle cx="125" cy="85" r="72"/></clipPath></defs>
          <circle cx="125" cy="85" r="72" style="fill:var(--accent);fill-opacity:${fA ? .35 : 0}"/><circle cx="195" cy="85" r="72" style="fill:var(--accent);fill-opacity:${fB ? .35 : 0}"/>
          <circle cx="195" cy="85" r="72" clip-path="url(#vsA)" style="fill:${fI ? 'var(--accent)' : 'var(--panel)'};fill-opacity:${fI ? .7 : 1}"/>
          <circle cx="125" cy="85" r="72" fill="none"/><circle cx="195" cy="85" r="72" fill="none"/>
          <text class="lbl" x="70" y="24">A: mua 2024</text><text class="lbl" x="250" y="24" text-anchor="middle">B: mua 2025</text>
          ${txt(onlyA, 90)}${txt(both, 160)}${txt(onlyB, 230)}</svg>
        <div class="tcap">Kết quả (${res.length} dòng)</div><div class="chips">${res.map(v => `<span class="chip">${v}</span>`).join('') || '<span class="muted">(rỗng)</span>'}</div>
        <div class="explain">${{
          UNION: 'Hợp, <b>bỏ trùng</b>: khách mua ở ít nhất một trong hai năm.',
          ALL: `UNION ALL <b>giữ trùng</b>: nối thẳng ${LA.length} dòng của năm 2024 với ${LB.length} dòng của năm 2025 (mỗi hóa đơn 1 dòng) – nhanh hơn UNION vì không phải lọc trùng.`,
          INTERSECT: 'Giao: khách mua trong <b>cả</b> hai năm ⇒ dạng đề “… cả … và …”.',
          AB: 'Hiệu A − B: mua năm 2024 <b>nhưng không</b> mua năm 2025 ⇒ dạng đề “… nhưng không / chưa …”. Thứ tự hai vế quan trọng!',
          BA: 'Hiệu B − A: mua năm 2025 nhưng không mua năm 2024 (khách mới).' }[op]}
          Hai truy vấn phải có <b>cùng số cột</b>, kiểu tương thích; ORDER BY (nếu có) đặt ở cuối cùng. Phép toán tập hợp coi NULL = NULL nên phải lọc <code>MaKH IS NOT NULL</code>.</div>`;
      $$('[data-v]', body).forEach(b => b.addEventListener('click', () => { op = b.dataset.v; render(); }));
    };
    render();
  };

  /* ---------- 13. Phép chia ---------- */
  SIMS.division = el => {
    const body = frame(el, 'Phép chia: ai đã gọi TẤT CẢ các món của một loại?', 'Thử trực tiếp');
    let loai = 'Trà', by = 'KH';
    const hdOf = so => byId(HD, 'SoHD', so);
    const render = () => {
      const mons = MON.filter(m => m.LoaiMon === loai);
      const ents = by === 'KH' ? KH.map(k => [k.MaKH, k.HoTen]) : HD.map(h => [h.SoHD, h.NgayHD]);
      const has = (id, mm) => CT.some(c => c.MaMon === mm && (by === 'KH' ? (hdOf(c.SoHD) || {}).MaKH === id : c.SoHD === id));
      const rows = ents.map(([id, nm]) => { const ck = mons.map(m => has(id, m.MaMon)); const miss = ck.filter(x => !x).length; return [id, nm, ...ck.map(x => x ? '✓' : '✗'), miss, miss ? '' : 'ĐƯỢC CHỌN']; });
      const res = rows.filter(r => r[r.length - 2] === 0).map(r => r[0]);
      const who = by === 'KH' ? 'k' : 'h';
      const sql = by === 'KH'
        ? `SELECT k.MaKH, k.HoTen FROM KHACHHANG k\nWHERE NOT EXISTS (SELECT 1 FROM MON m\n                  WHERE m.LoaiMon = N'${loai}'\n                    AND NOT EXISTS (SELECT 1 FROM HOADON h JOIN CTHD c ON h.SoHD = c.SoHD\n                                    WHERE h.MaKH = k.MaKH AND c.MaMon = m.MaMon));`
        : `SELECT h.SoHD FROM HOADON h\nWHERE NOT EXISTS (SELECT 1 FROM MON m\n                  WHERE m.LoaiMon = N'${loai}'\n                    AND NOT EXISTS (SELECT 1 FROM CTHD c\n                                    WHERE c.SoHD = h.SoHD AND c.MaMon = m.MaMon));`;
      body.innerHTML = `<div class="ctrl"><label>Loại món ${sel('l', [...new Set(MON.map(m => m.LoaiMon))].map(v => [v, v]), loai)}</label>
        <label>Đối tượng ${segBtns([['KH', 'Khách hàng'], ['HD', 'Hóa đơn']], by)}</label></div>
        <div class="tbl-scroll">${grid([by === 'KH' ? 'MaKH' : 'SoHD', by === 'KH' ? 'HoTen' : 'NgayHD', ...mons.map(m => m.MaMon), 'Số món thiếu', ''], rows,
          { rc: r => r[r.length - 2] === 0 ? 'keep' : '', cap: `Bảng đánh dấu: ✓ = đã gọi món đó ít nhất 1 lần`, foot: `→ Kết quả phép chia: ${res.join(', ') || '(không có)'}` })}</div>
        <div class="sqlline">${hl(sql)}</div>
        <div class="explain">Đọc câu SQL như tiếng Việt: chọn ${who === 'k' ? 'khách hàng' : 'hóa đơn'} mà <b>không tồn tại</b> món ${esc(loai)} nào <b>không tồn tại</b> trong lịch sử gọi món của ${who === 'k' ? 'khách' : 'hóa đơn'} đó – tức là dòng <b>không có dấu ✗ nào</b>. Cột “Số món thiếu” chính là phần <code>EXCEPT</code> trong cách 2; cách 3 so sánh số ✓ với tổng số món (${mons.length}).</div>`;
      $('select', body).addEventListener('change', e => { loai = e.target.value; render(); });
      $$('[data-v]', body).forEach(b => b.addEventListener('click', () => { by = b.dataset.v; render(); }));
    };
    render();
  };

  /* ---------- 14. Kiểm tra ràng buộc khi INSERT ---------- */
  SIMS.constraint = el => {
    const body = frame(el, 'Thử INSERT và xem SQL Server báo lỗi ràng buộc nào', 'Thử trực tiếp');
    const st = { tab: 'MON', MaMon: 'NS01', TenMon: 'Nước suối', LoaiMon: 'Khác', DonGia: '5000', SoHD: 'HD013', MaMon2: 'BN01', SoLuong: '2', ThanhTien: '1000' };
    const isnull = v => v === '' || v === null;
    const render = () => {
      let sql = '', errs = [], okmsg = '';
      if (st.tab === 'MON') {
        const g = isnull(st.DonGia) ? null : Number(st.DonGia);
        sql = `INSERT INTO MON VALUES (${isnull(st.MaMon) ? 'NULL' : `'${st.MaMon}'`}, ${isnull(st.TenMon) ? 'NULL' : `N'${st.TenMon}'`}, ${isnull(st.LoaiMon) ? 'NULL' : `N'${st.LoaiMon}'`}, ${g === null ? 'NULL' : g});`;
        if (isnull(st.MaMon)) errs.push(["NOT NULL (khóa chính)", "Msg 515: Cannot insert the value NULL into column 'MaMon'…"]);
        else if (st.MaMon.length > 5) errs.push(['Độ dài kiểu char(5)', "Msg 2628: String or binary data would be truncated in table 'MON', column 'MaMon'."]);
        else if (byId(MON, 'MaMon', st.MaMon.toUpperCase())) errs.push(['PRIMARY KEY', `Msg 2627: Violation of PRIMARY KEY constraint … The duplicate key value is (${st.MaMon}).`]);
        if (isnull(st.TenMon)) errs.push(['NOT NULL', "Msg 515: Cannot insert the value NULL into column 'TenMon'… column does not allow nulls."]);
        if (g !== null && (isNaN(g) || g < 10000 || g > 200000)) errs.push(['CHECK CK_MON_DonGia', 'Msg 547: The INSERT statement conflicted with the CHECK constraint "CK_MON_DonGia".']);
        if (!errs.length) okmsg = g === null ? '(1 row affected) – Lưu ý: DonGia = NULL vẫn qua được CHECK vì CHECK chỉ chặn khi điều kiện là FALSE (NULL BETWEEN … cho UNKNOWN).' : '(1 row affected) – Thêm thành công.';
      } else {
        const hd = byId(HD, 'SoHD', st.SoHD), mon = byId(MON, 'MaMon', st.MaMon2), sl = Number(st.SoLuong), tt = isnull(st.ThanhTien) ? null : Number(st.ThanhTien);
        sql = `INSERT INTO CTHD VALUES ('${st.SoHD}', '${st.MaMon2}', ${st.SoLuong || 'NULL'}, ${tt === null ? 'NULL' : tt});`;
        if (CT.some(c => c.SoHD === st.SoHD && c.MaMon === st.MaMon2)) errs.push(['PRIMARY KEY PK_CTHD', `Msg 2627: Violation of PRIMARY KEY constraint 'PK_CTHD'. The duplicate key value is (${st.SoHD}, ${st.MaMon2}).`]);
        if (!hd) errs.push(['FOREIGN KEY FK_CTHD_HD', 'Msg 547: The INSERT statement conflicted with the FOREIGN KEY constraint "FK_CTHD_HD".']);
        if (!mon) errs.push(['FOREIGN KEY FK_CTHD_MON', 'Msg 547: The INSERT statement conflicted with the FOREIGN KEY constraint "FK_CTHD_MON".']);
        if (!(sl > 0)) errs.push(['CHECK CK_CTHD_SoLuong', 'Msg 547: The INSERT statement conflicted with the CHECK constraint "CK_CTHD_SoLuong".']);
        if (!errs.length) {
          const right = sl * mon.DonGia;
          if (tt === null || tt !== right) errs.push(['TRIGGER trg_CTHD_KiemTraThanhTien', `Msg 50000: Lỗi: ThanhTien phải bằng SoLuong * DonGia của món!  (đúng phải là ${sl} × ${mon.DonGia.toLocaleString('en-US')} = ${right.toLocaleString('en-US')}) → ROLLBACK`]);
          else okmsg = `(1 row affected) – Trigger 2.5 cho qua; trigger 2.6 cập nhật HOADON ${st.SoHD}: TongTien ${hd.TongTien.toLocaleString('en-US')} → ${(hd.TongTien + tt).toLocaleString('en-US')}.`;
        }
      }
      const inp = (k, label, w = 9) => `<label>${label} <input type="text" data-k="${k}" value="${esc(st[k])}" size="${w}"></label>`;
      body.innerHTML = `<div class="ctrl">${segBtns([['MON', 'INSERT vào MON'], ['CTHD', 'INSERT vào CTHD']], st.tab)}</div>
        <div class="ctrl">${st.tab === 'MON' ? inp('MaMon', 'MaMon', 6) + inp('TenMon', 'TenMon', 14) + inp('LoaiMon', 'LoaiMon', 8) + inp('DonGia', 'DonGia', 8)
          : `<label>SoHD ${sel('SoHD', [...HD.map(h => [h.SoHD, h.SoHD]), ['HD099', 'HD099 (chưa có)']], st.SoHD)}</label><label>MaMon ${sel('MaMon2', [...MON.map(m => [m.MaMon, `${m.MaMon} – ${m.DonGia.toLocaleString('en-US')}`]), ['XX99', 'XX99 (chưa có)']], st.MaMon2)}</label>`
            + inp('SoLuong', 'SoLuong', 4) + inp('ThanhTien', 'ThanhTien', 8) + '<button class="btn" type="button" data-fix>Điền ThanhTien đúng</button>'}</div>
        <p class="muted" style="font-size:13.5px;margin:-4px 0 8px">Để trống ô = NULL. Ràng buộc dùng đúng như đề tổng hợp (câu 1.2 – 2.6).</p>
        <div class="sqlline">${hl(sql)}</div>
        ${errs.length ? `<div class="verdict bad">Thất bại – vi phạm ${errs.length} ràng buộc</div>${grid(['Ràng buộc', 'Thông báo của SQL Server'], errs, { foot: errs.length > 1 ? 'SQL Server dừng ở lỗi gặp đầu tiên, ở đây liệt kê hết để bạn thấy.' : false })}` : `<div class="verdict ok">${okmsg}</div>`}
        <div class="explain">Thứ tự kiểm tra: kiểu dữ liệu / NOT NULL → PRIMARY KEY, UNIQUE, FOREIGN KEY, CHECK → cuối cùng mới tới <b>trigger AFTER</b> (chạy khi mọi constraint đã qua, và có thể ROLLBACK cả câu lệnh).</div>`;
      $$('[data-v]', body).forEach(b => b.addEventListener('click', () => { st.tab = b.dataset.v; render(); }));
      $$('input[data-k], select[data-k]', body).forEach(i => i.addEventListener('change', () => { st[i.dataset.k] = i.value.trim(); render(); }));
      const fx = $('[data-fix]', body);
      if (fx) fx.addEventListener('click', () => { const m = byId(MON, 'MaMon', st.MaMon2); if (m) { st.ThanhTien = String((Number(st.SoLuong) || 0) * m.DonGia); render(); } });
    };
    render();
  };

  /* ---------- 15. Trigger: inserted / deleted ---------- */
  SIMS.trigger = el => {
    const body = frame(el, 'Bảng ảo inserted / deleted và trigger trên HOADON', 'Thử trực tiếp');
    const st = { op: 'INSERT', SoHD: 'HD099', NgayHD: '2024-12-01', MaKH: 'KH06', MaNV: 'NV02', multi: false, uSo: 'HD012', uCol: 'NgayHD', uDate: '2025-01-01', uKH: 'KH01', uTT: 'Chưa thanh toán', dSo: 'HD016' };
    const C = ['SoHD', 'NgayHD', 'MaKH', 'MaNV', 'TrangThai'];
    const render = () => {
      let sql, ins = [], del = [], pre = [], trace = '', ok = true, msg = '';
      if (st.op === 'INSERT') {
        ins.push({ SoHD: st.SoHD, NgayHD: st.NgayHD, MaKH: st.MaKH || null, MaNV: st.MaNV, TrangThai: 'Chưa thanh toán' });
        if (st.multi) ins.push({ SoHD: 'HD100', NgayHD: '2025-06-01', MaKH: 'KH01', MaNV: 'NV02', TrangThai: 'Chưa thanh toán' });
        sql = `INSERT INTO HOADON (SoHD, NgayHD, MaKH, MaNV) VALUES\n` + ins.map(r => `  ('${r.SoHD}', '${r.NgayHD.replace(/-/g, '')}', ${r.MaKH ? `'${r.MaKH}'` : 'NULL'}, '${r.MaNV}')`).join(',\n') + ';';
        if (ins.some(r => byId(HD, 'SoHD', r.SoHD))) pre.push('Msg 2627: Violation of PRIMARY KEY constraint – SoHD đã tồn tại. (Lỗi constraint → trigger không chạy.)');
      } else if (st.op === 'UPDATE') {
        const old = byId(HD, 'SoHD', st.uSo), nw = { ...old };
        const v = st.uCol === 'NgayHD' ? st.uDate : st.uCol === 'MaKH' ? (st.uKH || null) : st.uTT; nw[st.uCol] = v;
        del.push(old); ins.push(nw);
        sql = `UPDATE HOADON SET ${st.uCol} = ${v === null ? 'NULL' : st.uCol === 'NgayHD' ? `'${v.replace(/-/g, '')}'` : st.uCol === 'MaKH' ? `'${v}'` : `N'${v}'`}\nWHERE SoHD = '${st.uSo}';`;
      } else {
        const old = byId(HD, 'SoHD', st.dSo); del.push(old);
        sql = `DELETE FROM HOADON WHERE SoHD = '${st.dSo}';`;
      }
      if (pre.length) { ok = false; msg = pre[0]; }
      else if (st.op === 'DELETE') {
        const cas = CT.filter(c => c.SoHD === st.dSo);
        trace = `<b>ON DELETE CASCADE</b>: tự xóa ${cas.length} dòng CTHD của ${st.dSo} (${cas.map(c => c.MaMon).join(', ')}).\n` +
          `<b>trg_CTHD_CapNhatTongTien</b> (AFTER DELETE trên CTHD) chạy nhưng hóa đơn đã bị xóa → không cập nhật gì.\n` +
          `<b>trg_HOADON_GhiNhatKyXoa</b> (AFTER DELETE trên HOADON) đọc bảng deleted và chèn vào NHATKY:\n   N'Đã xóa hóa đơn ${st.dSo} (tổng tiền ${del[0].TongTien.toLocaleString('en-US')})'`;
        msg = '(1 row affected) – COMMIT';
      } else {
        const upd = st.op === 'INSERT' || st.uCol === 'NgayHD' || st.uCol === 'MaKH';
        trace = `<b>trg_HOADON_NgayHD</b> (AFTER INSERT, UPDATE):\n  IF UPDATE(NgayHD) OR UPDATE(MaKH)  →  ${upd ? 'TRUE' : 'FALSE (chỉ sửa TrangThai) → bỏ qua kiểm tra'}\n`;
        if (upd) {
          trace += '  IF EXISTS (SELECT 1 FROM inserted i JOIN KHACHHANG k ON i.MaKH = k.MaKH WHERE i.NgayHD < k.NgayDK)\n';
          ins.forEach(r => {
            const k = r.MaKH ? byId(KH, 'MaKH', r.MaKH) : null;
            const bad = k && r.NgayHD < k.NgayDK; if (bad) ok = false;
            trace += `   • ${r.SoHD}: ${k ? `NgayHD ${r.NgayHD} ${bad ? '<' : '>='} NgayDK ${k.NgayDK} của ${k.MaKH} → ${bad ? '<span class="err">VI PHẠM</span>' : 'hợp lệ'}` : 'MaKH = NULL → không JOIN được → không xét (khách vãng lai)'}\n`;
          });
          trace += ok ? '  → EXISTS = FALSE: không làm gì, giao dịch được COMMIT.' : '  → EXISTS = TRUE: ROLLBACK TRANSACTION + RAISERROR(…)';
        }
        msg = ok ? `(${ins.length} row(s) affected) – COMMIT` : `Msg 50000: Lỗi: Ngày hóa đơn phải >= ngày đăng ký thành viên của khách hàng!${ins.length > 1 ? '  (Cả ' + ins.length + ' dòng đều bị hủy, kể cả dòng hợp lệ – trigger chạy 1 lần cho cả câu lệnh.)' : ''}`;
      }
      const kh = [['', '(NULL – vãng lai)'], ...KH.map(k => [k.MaKH, `${k.MaKH} – ĐK ${k.NgayDK}`])];
      const ctrls = st.op === 'INSERT'
        ? `<label>SoHD <input type="text" data-k="SoHD" value="${esc(st.SoHD)}" size="6"></label><label>NgayHD <input type="date" data-k="NgayHD" value="${st.NgayHD}"></label>
           <label>MaKH ${sel('MaKH', kh, st.MaKH)}</label><label><input type="checkbox" data-k="multi"${st.multi ? ' checked' : ''}> chèn thêm 1 dòng hợp lệ (HD100) trong cùng lệnh</label>`
        : st.op === 'UPDATE'
          ? `<label>SoHD ${sel('uSo', HD.map(h => [h.SoHD, `${h.SoHD} – ${h.NgayHD} – ${h.MaKH || 'NULL'}`]), st.uSo)}</label><label>Sửa cột ${sel('uCol', [['NgayHD', 'NgayHD'], ['MaKH', 'MaKH'], ['TrangThai', 'TrangThai']], st.uCol)}</label>
             <label>Giá trị mới ${st.uCol === 'NgayHD' ? `<input type="date" data-k="uDate" value="${st.uDate}">` : st.uCol === 'MaKH' ? sel('uKH', kh, st.uKH) : sel('uTT', [['Chưa thanh toán', 'Chưa thanh toán'], ['Đã thanh toán', 'Đã thanh toán']], st.uTT)}</label>`
          : `<label>SoHD ${sel('dSo', HD.map(h => [h.SoHD, h.SoHD]), st.dSo)}</label>`;
      const T = rs => rs.map(r => C.map(c => r[c]));
      body.innerHTML = `<div class="ctrl">${segBtns([['INSERT', 'INSERT'], ['UPDATE', 'UPDATE'], ['DELETE', 'DELETE']], st.op)}</div><div class="ctrl">${ctrls}</div>
        <div class="sqlline">${hl(sql)}</div>
        <div class="cols2">${grid(C, T(ins), { cap: 'inserted (dữ liệu MỚI)', rc: () => 'warn' })}${grid(C, T(del), { cap: 'deleted (dữ liệu CŨ)', rc: () => 'bad' })}</div>
        ${trace ? `<div class="trace">${trace}</div>` : ''}<div class="verdict ${ok ? 'ok' : 'bad'}">${esc(msg)}</div>
        <div class="explain">INSERT ⇒ chỉ <code>inserted</code> có dữ liệu; DELETE ⇒ chỉ <code>deleted</code>; UPDATE ⇒ <code>deleted</code> giữ bản cũ, <code>inserted</code> giữ bản mới. Hai bảng ảo này chỉ tồn tại trong lúc trigger chạy và có thể chứa <b>nhiều dòng</b>.</div>`;
      $$('[data-v]', body).forEach(b => b.addEventListener('click', () => { st.op = b.dataset.v; render(); }));
      $$('[data-k]', body).forEach(i => i.addEventListener('change', () => { st[i.dataset.k] = i.type === 'checkbox' ? i.checked : i.value; render(); }));
    };
    render();
  };

  /* ---------- 16. Chương 6: bao đóng, khóa, dạng chuẩn ---------- */
  SIMS.fd = el => {
    const body = frame(el, 'Máy tính Chương 6 – bao đóng, tìm khóa, xét dạng chuẩn (thuộc tính là 1 chữ cái)', 'Công cụ');
    const P = [
      ['Bao đóng – ví dụ 2 (slide 28)', 'ABCDEGH', 'B->A; DA->CE; D->H; GH->C; AC->D', 'AC'],
      ['Bao đóng – bài tập 1', 'ABCDE', 'AE->B; AB->CE; CD->A; B->D', 'BC'],
      ['Tìm khóa – ví dụ Q(ABC)', 'ABC', 'AB->C; C->A', 'B'],
      ['Tìm khóa – bài tập 3', 'ABCD', 'A->BCD; CD->AB', 'A'],
      ['Tìm khóa – bài tập 4', 'ABCDEG', 'AE->C; CG->A; BD->G; GA->E', 'BD'],
      ['2NF – ví dụ không đạt (slide 58)', 'ABCD', 'AB->D; C->D', 'C'],
      ['3NF – đạt 2NF, không đạt 3NF', 'ABCD', 'AB->C; C->D', 'C'],
      ['BCNF – đạt 3NF, không đạt BCNF', 'ABC', 'AB->C; C->A', 'C'],
    ];
    const st = { p: 0, Q: P[0][1], F: P[0][2], X: P[0][3], out: '' };
    const norm = s => [...new Set(s.toUpperCase().replace(/[^A-Z]/g, ''))].sort().join('');
    const parseF = s => s.split(/[;\n,]+/).map(x => x.split(/->|→|=>/)).filter(p => p.length === 2 && norm(p[0]) && norm(p[1])).map(p => [norm(p[0]), norm(p[1])]);
    const uni = (a, b) => norm(a + b), sub = (a, b) => [...a].every(c => b.includes(c)), minus = (a, b) => [...a].filter(c => !b.includes(c)).join('');
    const clo = (X, F, log) => {
      let C = norm(X), ch = true; if (log) log.push(`${X}⁺ = ${C}`);
      while (ch) { ch = false; for (const [l, r] of F) if (sub(l, C) && !sub(r, C)) { C = uni(C, r); ch = true; if (log) log.push(`${X}⁺ = ${C}   (vì ${l} → ${r})`); } }
      return C;
    };
    const subsets = s => { const out = []; for (let m = 1; m < 1 << s.length; m++) out.push([...s].filter((_, i) => m >> i & 1).join('')); return out.sort((a, b) => a.length - b.length || (a < b ? -1 : 1)); };
    const findKeys = (Q, F, log) => {
      const L = F.map(f => f[0]).join(''), R = F.map(f => f[1]).join('');
      const N = [...Q].filter(a => L.includes(a) && !R.includes(a)).join(''), T = [...Q].filter(a => !L.includes(a) && !R.includes(a)).join('');
      const TG = [...Q].filter(a => L.includes(a) && R.includes(a)).join(''), NT = uni(N, T), c0 = clo(NT, F);
      if (log) log.push(`<b>Bước 1:</b> N (chỉ ở vế trái) = {${N}}, T (treo) = {${T}}, TG (trung gian) = {${TG}}, Đ (chỉ ở vế phải) = {${minus(Q, uni(L, T))}}`, `   (N ∪ T)⁺ = (${NT || '∅'})⁺ = ${c0 || '∅'}`);
      if (c0 === Q) { if (log) log.push(`   = Q⁺ ⇒ Q có <b>một khóa duy nhất</b>: ${NT}`); return [NT]; }
      const keys = [], C = subsets(TG);
      if (log) log.push(`   ≠ Q⁺ ⇒ xét các tập con của TG: ${C.join(', ')}`, '<b>Bước 2–3:</b>  Xi | N∪T∪Xi | (N∪T∪Xi)⁺');
      for (const X of C) {
        const K = uni(NT, X);
        if (keys.some(k => sub(k, K))) { if (log) log.push(`   ${X.padEnd(5)} | ${K.padEnd(7)} | bỏ qua (chứa khóa đã tìm)`); continue; }
        const c = clo(K, F); const isK = c === Q; if (isK) keys.push(K);
        if (log) log.push(`   ${X.padEnd(5)} | ${K.padEnd(7)} | ${c}${isK ? `  = Q⁺ ⇒ <b>khóa ${K}</b>` : ''}`);
      }
      if (log) log.push(`⇒ Tập khóa: {${keys.join(', ')}}`);
      return keys;
    };
    const nf = (Q, F, log) => {
      const keys = findKeys(Q, F), prime = norm(keys.join('')), np = minus(Q, prime);
      log.push(`Khóa: ${keys.join(', ')} · Thuộc tính khóa: {${prime}} · Không khóa: {${np || '∅'}}`, '(Giả sử lược đồ đã đạt 1NF – giá trị nguyên tố.)');
      let v2 = [];
      keys.filter(k => k.length > 1).forEach(k => subsets(k).filter(s => s.length < k.length).forEach(s => { const bad = [...minus(clo(s, F), s)].filter(a => np.includes(a)); if (bad.length) v2.push(`${s} → ${bad.join('')} (${s} ⊂ khóa ${k}, ${bad.join('')} không khóa ⇒ phụ thuộc riêng phần)`); }));
      log.push(`<b>2NF:</b> ${v2.length ? 'KHÔNG đạt – ' + v2.join('; ') : 'đạt – mọi thuộc tính không khóa phụ thuộc đầy đủ vào khóa'}`);
      const v3 = [], vb = [];
      F.forEach(([l, r]) => { const sk = clo(l, F) === Q; [...minus(r, l)].forEach(a => { if (!sk && !prime.includes(a)) v3.push(`${l} → ${a}`); if (!sk) vb.push(`${l} → ${a}`); }); });
      log.push(`<b>3NF:</b> ${v3.length ? 'KHÔNG đạt – vế trái không là siêu khóa và vế phải không là thuộc tính khóa: ' + v3.join(', ') : 'đạt – mọi PTH X → A có X là siêu khóa hoặc A là thuộc tính khóa'}`);
      log.push(`<b>BCNF:</b> ${vb.length ? 'KHÔNG đạt – vế trái không là siêu khóa: ' + vb.join(', ') : 'đạt – vế trái mọi PTH đều là siêu khóa'}`);
      log.push(`⇒ Dạng chuẩn cao nhất: <b>${v2.length ? '1NF' : v3.length ? '2NF' : vb.length ? '3NF' : 'BCNF'}</b>`);
    };
    const render = () => {
      body.innerHTML = `<div class="ctrl"><label>Ví dụ ${sel('p', P.map((p, i) => [i, p[0]]), st.p)}</label></div>
        <div class="ctrl"><label>Q⁺ = <input type="text" data-k="Q" value="${esc(st.Q)}" size="10"></label><label>X = <input type="text" data-k="X" value="${esc(st.X)}" size="5"></label></div>
        <label class="muted" style="font-size:13.5px">F (ngăn cách bằng dấu ; – mũi tên viết -&gt;)<textarea data-k="F" rows="2">${esc(st.F)}</textarea></label>
        <div class="ctrl" style="margin-top:8px"><button class="btn primary" type="button" data-a="clo">Tính X⁺</button><button class="btn" type="button" data-a="key">Tìm mọi khóa</button><button class="btn" type="button" data-a="nf">Xét dạng chuẩn</button></div>
        <div class="trace" aria-live="polite">${st.out || 'Chọn ví dụ hoặc nhập Q, F rồi bấm một nút.'}</div>`;
      $('select', body).addEventListener('change', e => { const p = P[st.p = +e.target.value]; st.Q = p[1]; st.F = p[2]; st.X = p[3]; st.out = ''; render(); });
      $$('input[data-k], textarea', body).forEach(i => i.addEventListener('change', () => { st[i.dataset.k] = i.value; }));
      $$('[data-a]', body).forEach(b => b.addEventListener('click', () => {
        $$('input[data-k], textarea', body).forEach(i => { st[i.dataset.k] = i.value; });
        const Q = norm(st.Q), F = parseF(st.F), log = [];
        if (!Q || !F.length) { st.out = '<span class="err">Cần nhập Q⁺ và ít nhất 1 phụ thuộc hàm, ví dụ: AB->C; C->A</span>'; render(); return; }
        if (Q.length > 12) { st.out = '<span class="err">Tối đa 12 thuộc tính.</span>'; render(); return; }
        log.push(`Q⁺ = ${Q},  F = { ${F.map(f => f[0] + ' → ' + f[1]).join(', ')} }`, '');
        if (b.dataset.a === 'clo') { const X = norm(st.X); const c = clo(X, F, log); log.push(`⇒ ${X}⁺ = ${c}${c === Q ? '  = Q⁺ ⇒ ' + X + ' là siêu khóa' : ''}`); }
        else if (b.dataset.a === 'key') findKeys(Q, F, log);
        else nf(Q, F, log);
        st.out = log.join('\n'); render();
      }));
    };
    render();
  };

  /* ---------- gắn mô phỏng vào trang ---------- */
  $$('[data-sim]').forEach(el => {
    const f = SIMS[el.dataset.sim];
    if (!f) return;
    try { f(el); } catch (e) { el.innerHTML = `<p class="err" style="padding:12px">Lỗi mô phỏng: ${esc(e.message)}</p>`; console.error(e); }
  });
})();
