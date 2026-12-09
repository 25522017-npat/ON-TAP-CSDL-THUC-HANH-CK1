/* Luyện tập: sinh đề theo mã (cùng mã → cùng đề) từ kho assets/bank-gen.js.
   genLT(mã): đề lý thuyết 90 phút = 1 RBTV (1.5đ) + 6 câu SQL a→f (6đ) + 1 bài phụ thuộc hàm sinh ngẫu nhiên (2.5đ).
   genTH(mã): đề thực hành 75 phút = DDL (3đ) + 2–3 RBTV (có ít nhất 1 trigger) + 3–5 truy vấn, mỗi câu 1đ. */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const FD = node ? require('./fd.js') : root.FD;
  const { EXAMS_LT } = node ? require('./exams-lt.js') : root;
  const { EXAMS_TH } = node ? require('./exams-th.js') : root;
  const { GEN_LT, GEN_TH } = node ? require('./bank-gen.js') : root;

  // Độ khó của dạng câu thực hành: 1 dễ, 2 vừa, 3 khó (để xếp câu dễ trước)
  const LEVEL = { chon: 1, ket: 1, check: 1, gomnhom: 2, taphop: 2, trigger: 2, capnhat: 2, phepchia: 3, nhieunhat: 3, nhieunhat2: 3 };

  // { ref: 'mã đề/mã câu' } → bản sao câu trong đề thật (kèm nguồn); câu tự soạn giữ nguyên. Đề TH có thêm level.
  function resolveRef(x, loai) {
    let p = x;
    if (x.ref) {
      const [eid, pid] = x.ref.split('/');
      const e = (loai === 'lt' ? EXAMS_LT : EXAMS_TH).find(e => e.id === eid);
      const goc = e && e.parts.find(q => q.id === pid);
      if (!goc) return null;
      p = Object.assign({}, goc, { nguon: `${e.year} · ${e.ma}, câu ${pid}` });
    }
    return loai === 'th' ? Object.assign({}, p, { level: LEVEL[p.dang] }) : p;
  }

  const norm = code => String(code).trim().toUpperCase();
  const pick = (rand, a) => a[Math.floor(rand() * a.length)];
  function sample(rand, a, n) { // n phần tử khác nhau, giữ thứ tự bốc
    const pool = a.slice(), out = [];
    while (out.length < n && pool.length) out.push(pool.splice(Math.floor(rand() * pool.length), 1)[0]);
    return out;
  }

  function genLT(code) {
    const C = norm(code), rand = FD.rng(FD.seedFromCode(C));
    const schema = pick(rand, GEN_LT.schemas);
    const parts = [Object.assign({}, resolveRef(pick(rand, GEN_LT.rbtv[schema]), 'lt'), { id: '1.1', pts: 1.5 })];
    for (const L of 'abcdef')
      parts.push(Object.assign({}, resolveRef(pick(rand, GEN_LT.sql[schema][L]), 'lt'), { id: '1.2' + L, pts: 1 }));

    const { U, F } = FD.randomF(rand);
    const X = sample(rand, [...U], 2).sort().join(''), cl = FD.closure(X, F).set;
    const trong = [...cl].filter(c => !X.includes(c)), ngoai = [...U].filter(c => !cl.includes(c));
    const nguon = (rand() < 0.5 && trong.length) || !ngoai.length ? trong : ngoai; // 50/50 đúng – sai
    const Y = sample(rand, nguon, rand() < 0.5 ? 1 : 2).sort().join('');
    parts.push({ id: '2', kind: 'fd', U, F,
      q: `Cho lược đồ quan hệ Q(${U}) có tập phụ thuộc hàm:\nF = {${FD.fmt(F)}}`,
      asks: [
        { id: '2.1', type: 'member', X, Y, pts: 0.75, q: `Phụ thuộc hàm ${X} → ${Y} có thuộc F+ không? Giải thích.` },
        { id: '2.2', type: 'keys', pts: 1, q: 'Tìm tất cả các khóa của lược đồ quan hệ trên. Giải thích.' },
        { id: '2.3', type: 'nf', pts: 0.75, q: 'Xác định dạng chuẩn cao nhất của lược đồ quan hệ trên. Giải thích.' },
      ] });
    return { id: 'gen-lt-' + C, code: C, year: 'Đề tự sinh', ma: 'Mã ' + C, time: 90, schema, parts };
  }

  const isTrg = p => /CREATE TRIGGER/.test(p.sol);
  const uniq = ps => ps.filter((p, i) => ps.findIndex(q => q.sol === p.sol) === i);

  function genTH(code) {
    const C = norm(code), rand = FD.rng(FD.seedFromCode('TH:' + C));
    const schema = pick(rand, Object.keys(GEN_TH)), G = GEN_TH[schema];
    const nR = rand() < 0.5 ? 2 : 3, nQ = 7 - nR;
    const poolR = uniq(G.rbtv.map(x => resolveRef(x, 'th'))), poolQ = uniq(G.query.map(x => resolveRef(x, 'th')));
    const rb = sample(rand, poolR, nR);
    if (!rb.some(isTrg)) rb[nR - 1] = pick(rand, poolR.filter(isTrg));
    const qs = sample(rand, poolQ, nQ);
    const byLevel = (a, b) => a.level - b.level;
    const parts = [Object.assign({}, resolveRef(G.ddlTask, 'th'), { id: '1', pts: 3 })]
      .concat(rb.sort(byLevel).map((p, i) => Object.assign({}, p, { id: '2.' + (i + 1), pts: 1 })))
      .concat(qs.sort(byLevel).map((p, i) => Object.assign({}, p, { id: '3.' + (i + 1), pts: 1 })));
    return {
      id: 'gen-th-' + C, code: C, schema, year: 'Đề tự sinh', ma: 'Mã ' + C, time: 75,
      head: `Đề thực hành tự sinh · Mã ${C} · Thời gian làm bài: 75 phút`,
      luat: 'Đề ghép tự động từ đề thật các năm và câu tự soạn – chỉ để luyện tập',
      sub: 'Sinh viên thực hiện các yêu cầu sau bằng ngôn ngữ SQL:',
      c2: 'Hiện thực các ràng buộc toàn vẹn sau:', c3: 'Hiện thực các câu truy vấn sau:',
      ghiChu: [], schemaText: EXAMS_TH.find(e => e.schema === schema).schemaText, parts,
    };
  }

  const api = { genLT, genTH, resolveRef };
  if (node) module.exports = api;
  else Object.assign(root, api);
  if (!node && typeof document !== 'undefined' && document.body && document.body.dataset.page === 'luyentap') ui();

  /* ======================= Giao diện luyen-tap.html =======================
     Trạng thái: localStorage['csdlck.v1'] = { quiz: {id: {ok, n, t}}, fd: {key: {ok, t}},
       runs: [{ id, kind, code, score, max, t, answers, self, auto }], live: { examId, kind, code, answers, endsAt } | null } */
  function ui() {
    const { QUIZ, SCHEMAS, BAREM_SQL, SCHEMAS_TH, BAREM_TH, FDUI } = root;
    const KEY = 'csdlck.v1', $ = s => document.querySelector(s);
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const d = x => String(Math.round(x * 100) / 100);
    const QB = Object.fromEntries(QUIZ.map(q => [q.id, q]));
    const empty = () => ({ quiz: {}, fd: {}, runs: [], live: null });
    const load = () => { try { return Object.assign(empty(), JSON.parse(localStorage.getItem(KEY))); } catch (e) { return empty(); } };
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* hết chỗ / chế độ riêng tư */ } };
    let S = load(), ses = null;
    const view = $('#view'), tabsEl = $('#tabs');
    const decorate = () => root.CSDL && root.CSDL.decorate(view);

    /* ---------- đề: tìm lại từ mã, nhãn ---------- */
    const examOf = r => r.code ? (r.kind === 'lt' ? genLT(r.code) : genTH(r.code))
      : (r.kind === 'lt' ? EXAMS_LT : EXAMS_TH).find(e => e.id === (r.examId || r.id));
    const nam = y => y.replace(/^20(\d\d)-20(\d\d)$/, '20$1–$2');
    const label = (e, kind) => e.code ? `Đề ${kind === 'lt' ? 'lý thuyết' : 'thực hành'} tự sinh · mã ${e.code}`
      : kind === 'lt' ? `Lý thuyết ${nam(e.year)} · ${e.ma}` : e.id.startsWith('t10') ? `Thực hành Tuần 10 · ${e.ma}` : `Thực hành ${nam(e.year)} · ${e.ma}`;
    const tong = ps => ps.reduce((s, p) => s + (p.kind === 'fd' ? p.asks.reduce((t, a) => t + a.pts, 0) : p.pts), 0);
    const fdLabel = key => {
      const [id, ask] = key.split('/'), g = id.match(/^gen-(lt|th)-(.+)$/);
      const e = g ? examOf({ kind: g[1], code: g[2] }) : examOf({ kind: 'lt', id });
      return e ? `${label(e, 'lt')} – câu ${ask}` : key;
    };

    /* ---------- khung trang ---------- */
    const TABS = [['quiz', 'Trắc nghiệm'], ['thithu', 'Thi thử đề thật'], ['gen-lt', 'Gen đề lý thuyết'], ['gen-th', 'Gen đề thực hành'], ['sai', 'Câu sai'], ['thongke', 'Thống kê']];
    const head = (t, sub) => `<h2 class="exam-title">${t}</h2>${sub ? `<p class="muted">${sub}</p>` : ''}`;
    const left = () => { const s = Math.max(0, Math.ceil((S.live.endsAt - Date.now()) / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };

    function route() {
      S = load();
      if (S.live && S.live.endsAt <= Date.now()) return submit();
      const h = location.hash.slice(1) || 'quiz', [name, arg] = h.split('-k');
      tabsEl.innerHTML = TABS.map(([id, t]) => `<a href="#${id}"${id === name ? ' class="on" aria-current="true"' : ''}>${t}${id === 'sai' ? ` (${QUIZ.filter(q => S.quiz[q.id] && !S.quiz[q.id].ok).length})` : ''}</a>`).join('');
      view.onclick = view.oninput = view.onchange = null;
      const banner = S.live && name !== 'lam'
        ? `<div class="howto">Bạn đang làm dở <b>${esc(label(examOf(S.live), S.live.kind))}</b> – còn <b class="live-left">${left()}</b>. <a class="btn primary" href="#lam">Tiếp tục làm bài</a></div>` : '';
      ({ quiz: pageQuiz, thithu: pageThiThu, 'gen-lt': () => pageGen('lt'), 'gen-th': () => pageGen('th'), sai: pageSai, thongke: pageThongKe, lam: pageLam,
        ketqua: () => pageKetQua(arg === undefined ? S.runs.length - 1 : +arg) }[name] || pageQuiz)();
      if (banner) view.insertAdjacentHTML('afterbegin', banner);
      decorate();
    }
    addEventListener('hashchange', route);
    setInterval(() => {
      if (!S.live) return;
      if (S.live.endsAt <= Date.now()) return submit();
      document.querySelectorAll('.live-left, #clock').forEach(el => { el.textContent = left(); });
      const c = $('#clock'); if (c) c.classList.toggle('low', S.live.endsAt - Date.now() < 5 * 60000);
    }, 1000);

    /* ---------- 1. trắc nghiệm ---------- */
    function pickQuiz(ch, n) {
      const pool = QUIZ.filter(q => !ch || q.ch === ch).map(q => [Math.random(), q]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
      return pool.sort((a, b) => ((S.quiz[a.id] || {}).n || 0) - ((S.quiz[b.id] || {}).n || 0)).slice(0, n).map(q => q.id); // câu chưa làm trước
    }
    function pageQuiz() {
      const chs = [1, 2, 3, 4, 5, 6];
      view.innerHTML = head('Trắc nghiệm theo chương', 'Chọn chương và số câu. Bấm một phương án là biết đúng/sai ngay, kèm giải thích và nguồn slide. Câu làm sai tự vào mục “Câu sai”; câu chưa làm được ưu tiên ra trước.') +
        `<div class="card ctrl"><label>Chương <select id="q-ch"><option value="0">Tất cả các chương</option>${chs.map(c => `<option value="${c}">Chương ${c} (${QUIZ.filter(q => q.ch === c).length} câu)</option>`).join('')}</select></label>` +
        `<label>Số câu <select id="q-n"><option>10</option><option>20</option><option>30</option></select></label><button type="button" class="btn primary" id="q-go">Bắt đầu</button></div><div id="q-list"></div>`;
      $('#q-go').onclick = () => { ses = { ids: pickQuiz(+$('#q-ch').value, +$('#q-n').value), done: {} }; drawQuiz(); };
      if (ses) drawQuiz();
    }
    function drawQuiz() {
      const box = $('#q-list');
      box.innerHTML = `<p class="muted" id="q-prog" aria-live="polite"></p>` + ses.ids.map((id, k) => {
        const q = QB[id], ok = ses.done[id];
        return `<article class="q${ok === undefined ? '' : ' done'}" data-id="${id}"><div class="q-de"><span class="q-id">${k + 1}</span><div style="flex:1">` +
          `<span class="tag">Ch${q.ch} · ${esc(q.topic)}</span><p>${esc(q.q)}</p><div class="opts">` +
          q.opts.map((o, i) => `<button type="button" class="opt" data-i="${i}"${ok === undefined ? '' : ' disabled'}>${'ABCD'[i]}. ${esc(o)}</button>`).join('') +
          `</div><div class="q-ex"></div></div></div></article>`;
      }).join('');
      box.onclick = e => { const b = e.target.closest('.opt'); if (b && !b.disabled) answer(b); };
      prog();
    }
    function answer(b) {
      const art = b.closest('article'), id = art.dataset.id, q = QB[id], ok = +b.dataset.i === q.a;
      art.classList.add('done');
      art.querySelectorAll('.opt').forEach((x, j) => { x.disabled = true; if (j === q.a) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      art.querySelector('.q-ex').innerHTML = `<p class="verdict ${ok ? 'ok' : 'bad'}">${ok ? 'Đúng' : 'Sai – đáp án đúng là ' + 'ABCD'[q.a]}</p><p>${esc(q.ex)}</p><p class="muted">Nguồn: ${esc(q.src)}</p>`;
      S = load();
      S.quiz[id] = { ok, n: ((S.quiz[id] || {}).n || 0) + 1, t: Date.now() };
      ses.done[id] = ok;
      save(); prog();
    }
    function prog() {
      const n = Object.keys(ses.done).length, ok = Object.values(ses.done).filter(Boolean).length, p = $('#q-prog');
      p.innerHTML = n < ses.ids.length ? `Đã làm ${n}/${ses.ids.length} câu · đúng ${ok}`
        : `<b>Xong: đúng ${ok}/${ses.ids.length} câu.</b> <button type="button" class="btn" id="q-more">Làm tiếp bộ khác</button>`;
      const m = $('#q-more'); if (m) m.onclick = () => { ses = null; pageQuiz(); };
    }

    /* ---------- 2. câu sai ---------- */
    function pageSai() {
      const wrong = QUIZ.filter(q => S.quiz[q.id] && !S.quiz[q.id].ok), fdw = Object.keys(S.fd).filter(k => !S.fd[k].ok);
      let h = head('Câu sai', 'Câu trắc nghiệm làm sai ở lần gần nhất (làm lại đúng sẽ tự rời khỏi danh sách) và câu phụ thuộc hàm máy chấm sai trong các lần thi thử.');
      if (!wrong.length && !fdw.length) h += '<p class="card">Chưa có câu sai nào.</p>';
      if (wrong.length) h += `<p><button type="button" class="btn primary" id="s-redo">Làm lại ${wrong.length} câu sai</button></p>` +
        wrong.map(q => `<article class="q"><div class="q-de"><span class="q-id">Ch${q.ch}</span><div><p>${esc(q.q)}</p>` +
          `<p><b>Đáp án đúng:</b> ${'ABCD'[q.a]}. ${esc(q.opts[q.a])}</p><p class="muted">${esc(q.ex)}</p></div></div></article>`).join('');
      if (fdw.length) h += `<h3 class="sub">Câu phụ thuộc hàm làm sai</h3><ul>${fdw.map(k => `<li>${esc(fdLabel(k))}</li>`).join('')}</ul>`;
      view.innerHTML = h;
      const r = $('#s-redo');
      if (r) r.onclick = () => { ses = { ids: wrong.map(q => q.id), done: {} }; location.hash = '#quiz'; };
    }

    /* ---------- 3. thống kê ---------- */
    function pageThongKe() {
      const rows = [1, 2, 3, 4, 5, 6].map(c => {
        const all = QUIZ.filter(q => q.ch === c), tried = all.filter(q => S.quiz[q.id]), ok = tried.filter(q => S.quiz[q.id].ok).length;
        return `<tr><td>Chương ${c}</td><td>${ok}/${tried.length}</td><td>${tried.length ? Math.round(ok * 100 / tried.length) + '%' : '–'}</td><td>${tried.length}/${all.length}</td></tr>`;
      }).join('');
      const fk = Object.values(S.fd), fok = fk.filter(x => x.ok).length;
      let h = head('Thống kê', 'Lưu trên trình duyệt này (localStorage), không gửi đi đâu.') +
        `<div class="tbl-scroll"><table class="mini"><tr><th>Trắc nghiệm</th><th>Đúng / đã làm</th><th>Tỉ lệ</th><th>Đã làm / tổng</th></tr>${rows}</table></div>` +
        `<p>Phụ thuộc hàm (máy chấm trong thi thử): <b>${fok}/${fk.length}</b> câu đúng.</p><h3 class="sub">Lịch sử thi thử</h3>`;
      h += S.runs.length ? `<div class="tbl-scroll"><table class="mini"><tr><th>Lúc nộp</th><th>Đề</th><th>Điểm</th><th></th></tr>` +
        S.runs.map((r, i) => [r, i]).reverse().map(([r, i]) => { const e = examOf(r);
          return `<tr><td>${new Date(r.t).toLocaleString('vi-VN')}</td><td>${esc(e ? label(e, r.kind) : r.id)}</td><td><b>${d(r.score)}</b>/${d(r.max)}</td><td><a href="#ketqua-k${i}">Xem lại</a></td></tr>`; }).join('') + '</table></div>'
        : '<p class="muted">Chưa có lần thi thử nào.</p>';
      h += `<p style="margin-top:28px"><button type="button" class="btn" id="clear">Xóa tiến độ</button> <span class="muted">Xóa trắc nghiệm, thống kê, lịch sử và bài đang làm dở; giữ chế độ sáng/tối.</span></p>`;
      view.innerHTML = h;
      const b = $('#clear');
      b.onclick = () => {
        if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Bấm lần nữa để xóa hết (không khôi phục được)'; b.classList.add('primary'); return; }
        localStorage.removeItem(KEY); ses = null; route();
      };
    }

    /* ---------- 4. chọn đề thật / gen đề ---------- */
    function start(e, kind) {
      S = load();
      if (S.live) return route();
      S.live = { examId: e.id, kind, code: e.code || null, answers: {}, endsAt: Date.now() + e.time * 60000 };
      save();
      location.hash = '#lam';
    }
    function pageThiThu() {
      const btn = (e, kind) => `<button type="button" class="btn" data-kind="${kind}" data-id="${e.id}">${esc(label(e, kind).replace(/^(Lý thuyết|Thực hành) /, ''))} <small>· ${e.time}′</small></button>`;
      view.innerHTML = head('Thi thử với đề thật', 'Làm bài có đồng hồ đếm ngược ngay trên trang; bài làm được lưu liên tục (tải lại trang không mất). Hết giờ bài tự nộp. Sau khi nộp: câu phụ thuộc hàm được máy chấm, câu RBTV/SQL tự chấm theo gợi ý chia điểm.') +
        `<h3 class="sub">Đề lý thuyết (90 phút)</h3><div class="picks">${EXAMS_LT.slice().reverse().map(e => btn(e, 'lt')).join('')}</div>` +
        `<h3 class="sub">Đề thực hành</h3><p class="muted">Viết lời giải T-SQL vào ô trả lời (có thể chạy thử trong SSMS rồi dán vào).</p><div class="picks">${EXAMS_TH.map(e => btn(e, 'th')).join('')}</div>`;
      view.onclick = ev => { const b = ev.target.closest('button[data-id]'); if (b) start(examOf({ kind: b.dataset.kind, id: b.dataset.id }), b.dataset.kind); };
    }
    const randCode = () => Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
    function pageGen(kind) {
      const lt = kind === 'lt';
      view.innerHTML = head(lt ? 'Gen đề lý thuyết' : 'Gen đề thực hành', lt
        ? 'Đề 90 phút theo đúng khung đề thật: 1 câu RBTV + 6 câu SQL (a→f cùng dạng với đề thật, lấy từ đề các năm và câu tự soạn đã chạy thật) + 1 bài phụ thuộc hàm sinh ngẫu nhiên. Cùng mã đề luôn ra cùng đề – gửi mã cho bạn bè để làm chung một đề.'
        : 'Đề 75 phút: câu 1 tạo CSDL (3đ) + 2–3 ràng buộc (luôn có ít nhất 1 trigger) + 3–5 truy vấn, mỗi câu 1đ; câu lấy từ đề thật các năm và câu tự soạn đã chạy thật. Cùng mã đề luôn ra cùng đề.') +
        `<div class="card ctrl"><label>Mã đề <input type="text" id="g-code" value="${randCode()}" maxlength="20" autocomplete="off"></label>` +
        `<button type="button" class="btn" id="g-rand">Mã ngẫu nhiên</button><button type="button" class="btn primary" id="g-go">Tạo đề</button></div><div id="g-out"></div>`;
      $('#g-rand').onclick = () => { $('#g-code').value = randCode(); };
      $('#g-go').onclick = () => {
        const code = norm($('#g-code').value).replace(/[^A-Z0-9_-]/g, ''); // mã nằm trong khóa lưu "id/câu" nên bỏ ký tự lạ
        if (!code) return;
        const e = lt ? genLT(code) : genTH(code);
        $('#g-out').innerHTML = `<p><button type="button" class="btn primary" id="g-start">Bắt đầu làm bài (${e.time} phút)</button></p>` + render(e, kind, 'xem');
        $('#g-start').onclick = () => start(e, kind);
        decorate();
      };
    }

    /* ---------- 5. làm bài ---------- */
    function pageLam() {
      if (!S.live) { view.innerHTML = '<p class="card">Không có bài đang làm. Chọn đề ở mục <a href="#thithu">Thi thử</a> hoặc gen đề mới.</p>'; return; }
      const L = S.live, e = examOf(L);
      view.innerHTML = `<div class="timer-bar"><b>${esc(label(e, L.kind))}</b><span class="clock" id="clock">${left()}</span>` +
        `<button type="button" class="btn primary" id="nop">Nộp bài</button></div>` + render(e, L.kind, 'lam', L.answers);
      view.oninput = view.onchange = ev => {
        const el = ev.target.closest('[data-ans]');
        if (!el || !S.live) return;
        S.live.answers[el.dataset.ans] = el.value;
        save();
      };
      const nop = $('#nop');
      nop.onclick = () => {
        if (nop.dataset.sure !== '1') { nop.dataset.sure = '1'; nop.textContent = 'Bấm lần nữa để nộp'; return; }
        submit();
      };
    }

    function chamFD(fd, a, v) {
      if (!v) return false;
      if (a.type === 'member') return (v === 'co') === FD.isMember(fd.F, a.X, a.Y).ok;
      if (a.type === 'keys') return FD.parseKeys(v, fd.U).join(',') === FD.keys(fd.U, fd.F).keys.slice().sort().join(',');
      if (a.type === 'nf') return v === FD.normalForm(fd.U, fd.F).nf;
      return (v === 'co') === FD.normalForm(fd.U, fd.F).checks[2].ok; // '2nf'
    }
    function submit() {
      S = load();
      const L = S.live;
      if (!L) return route();
      const e = examOf(L), run = { id: e.id, kind: L.kind, code: L.code, score: 0, max: tong(e.parts), t: Date.now(), answers: L.answers, self: {}, auto: 0 };
      for (const fd of e.parts.filter(p => p.kind === 'fd'))
        for (const a of fd.asks) {
          const ok = chamFD(fd, a, L.answers[a.id]);
          if (ok) run.auto += a.pts;
          S.fd[`${e.id}/${a.id}`] = { ok, t: run.t };
        }
      run.score = run.auto;
      S.runs.push(run);
      S.live = null;
      save();
      if (location.hash === '#ketqua') route(); else location.hash = '#ketqua';
    }

    /* ---------- 6. kết quả + tự chấm ---------- */
    function pageKetQua(i) {
      const run = S.runs[i];
      if (!run) { view.innerHTML = '<p class="card">Chưa có bài nộp nào.</p>'; return; }
      const e = examOf(run), self = () => Object.values(run.self).flat().reduce((s, x) => s + x.p, 0);
      view.innerHTML = `<div class="card"><p>${esc(label(e, run.kind))} · nộp lúc ${new Date(run.t).toLocaleString('vi-VN')}</p>` +
        `<p><span class="score" id="diem">${d(run.score)}</span> / ${d(run.max)} điểm</p>` +
        `<p class="muted">Máy chấm (phụ thuộc hàm): ${d(run.auto)}đ · Tự chấm: <b id="tc">${d(self())}</b>đ – mở lời giải từng câu, đối chiếu bài làm rồi tick các ý đạt trong “Tự chấm”. Điểm tự chấm là ước lượng theo gợi ý chia điểm tự đề xuất, không phải barem chính thức.</p>` +
        `<p><a class="btn" href="#thongke">Lịch sử thi thử</a></p></div>` + render(e, run.kind, 'kq', run.answers, run.self);
      view.onchange = ev => {
        const c = ev.target.closest('input[data-self]');
        if (!c) return;
        S = load();
        const r = S.runs[i], pid = c.dataset.self;
        r.self[pid] = [...view.querySelectorAll(`input[data-self="${CSS.escape(pid)}"]:checked`)].map(x => ({ j: +x.dataset.j, p: +x.dataset.p }));
        r.score = r.auto + Object.values(r.self).flat().reduce((s, x) => s + x.p, 0);
        save();
        Object.assign(run, r);
        $('#diem').textContent = d(r.score); $('#tc').textContent = d(self());
      };
    }

    /* ---------- vẽ đề: mode 'xem' (chỉ đề) | 'lam' (ô trả lời) | 'kq' (bài làm + lời giải + tự chấm) ---------- */
    function render(e, kind, mode, A = {}, SELF = {}) {
      const code = s => `<pre class="code"><code class="sql">${esc(s)}</code></pre>`;
      const sol = inner => mode === 'kq' ? `<details class="sol"><summary>Xem lời giải + tự chấm</summary><div class="sol-in">${inner}</div></details>` : '';
      const box = (pid, ph) => mode === 'lam' ? `<div class="ans-wrap"><textarea class="ans" data-ans="${pid}" spellcheck="false" aria-label="Trả lời câu ${pid}" placeholder="${ph}">${esc(A[pid] || '')}</textarea></div>`
        : mode === 'kq' ? `<div class="ans-wrap"><div class="blk-h">Bài làm của bạn</div>${A[pid] ? `<pre class="code"><code>${esc(A[pid])}</code></pre>` : '<p class="muted">(bỏ trống)</p>'}</div>` : '';
      const tick = (pid, items) => `<div class="giai"><b>Tự chấm</b> (tick ý đạt):${items.map((x, j) => {
        const on = (SELF[pid] || []).some(s => s.j === j);
        return `<label class="chk"><input type="checkbox" data-self="${pid}" data-j="${j}" data-p="${x.p}"${on ? ' checked' : ''}><span>${esc(x.t)} <b>(${d(x.p)}đ)</b></span></label>`;
      }).join('')}</div>`;
      const nguon = p => mode === 'kq' ? `<p class="muted">Nguồn câu: ${esc(p.nguon || (e.code ? 'câu tự soạn' : label(e, kind)))}</p>` : '';
      const alts = p => (p.alt || []).map((a, i) => `<div class="blk-h">Cách viết khác${p.alt.length > 1 ? ' ' + (i + 1) : ''} (cùng kết quả trên dữ liệu mẫu)</div>${code(a)}`).join('');
      const de = (id, q, pts, extra = '') => `<div class="q-de"><span class="q-id">${id}</span><div>${esc(q)} <span class="muted">(${d(pts)} điểm)</span>${extra}</div></div>`;
      const title = `<h2 class="exam-title">${e.head ? esc(e.head) : `${esc(label(e, kind))} <small class="muted">· ${e.time} phút</small>`}</h2>`;
      return kind === 'lt' ? renderLT() : renderTH();

      function renderLT() {
        const Sc = SCHEMAS[e.schema] || GEN_LT.schemaDefs[e.schema];
        const rb = e.parts.find(p => p.kind === 'rbtv'), sqls = e.parts.filter(p => p.kind === 'sql'), fd = e.parts.find(p => p.kind === 'fd');
        let h = title + `<section class="part"><h2>Câu 1 <small class="muted">(${d(tong([rb, ...sqls]))} điểm)</small></h2><p>${esc(Sc.intro)}</p><div class="card rels">` +
          Sc.rels.map(r => `<p><b>${r.ten}</b> (${r.attrs.map(a => r.pk.includes(a) ? `<u>${a}</u>` : a).join(', ')})<br><i>Tân từ:</i> ${esc(r.tanTu)}</p>`).join('') +
          (Sc.note ? `<p class="muted">${esc(Sc.note)}</p>` : '') + '</div>';
        const [b1, b2, b3] = rb.pts === 2 ? [0.25, 0.75, 1] : [0.25, 0.5, 0.75];
        h += `<article class="q">${de('1.1', rb.q, rb.pts, `<p class="rb-stmt">${esc(rb.rb)}</p><p class="muted">${esc(rb.luuY)}</p>`)}${box('1.1', 'Bối cảnh: …\nNội dung: ∀ … \nBảng tầm ảnh hưởng: …')}` +
          sol(`<div class="blk-h">Bối cảnh</div><p>${esc(rb.sol.boiCanh)}</p><div class="blk-h">Nội dung</div><div class="trace">${esc(rb.sol.noiDung)}</div>` +
            `<div class="blk-h">Bảng tầm ảnh hưởng</div><table class="mini"><tr><th></th><th>Thêm</th><th>Xóa</th><th>Sửa</th></tr>` +
            rb.sol.bang.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${esc(r[3])}</td></tr>`).join('') + '</table>' +
            `<div class="giai"><b>Giải thích.</b><ul>${rb.sol.ghiChu.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` + nguon(rb) +
            tick('1.1', [{ t: 'Bối cảnh đủ các quan hệ', p: b1 }, { t: 'Nội dung đúng ký hiệu ∀/∃, đúng điều kiện nối và điều kiện ràng buộc', p: b2 }, { t: 'Bảng tầm ảnh hưởng đúng từng dòng', p: b3 }])) + '</article>';
        h += `<h3 class="sub">1.2. Thực hiện các câu truy vấn sau bằng ngôn ngữ SQL</h3>`;
        for (const p of sqls) {
          const items = BAREM_SQL[p.dang].y.map(s => { const m = s.match(/^(.*):\s*([\d.]+)đ$/); return { t: m[1], p: +m[2] * p.pts }; });
          h += `<article class="q">${de(p.id.slice(-1), p.q, p.pts)}${box(p.id, 'SELECT …')}` +
            sol(`<div class="blk-h">Lời giải</div>${code(p.sol)}${alts(p)}<div class="giai"><b>Giải thích.</b> ${esc(p.note)}</div>` +
              `<div class="tags"><span class="tag">Dạng: ${esc(BAREM_SQL[p.dang].ten)}</span></div>${nguon(p)}${tick(p.id, items)}`) + '</article>';
        }
        h += `</section><section class="part"><h2>Câu 2 <small class="muted">(${d(tong([fd]))} điểm)</small></h2><p>${esc(fd.q).replace(/\n/g, '<br>')}</p>` +
          (/f1:/.test(fd.q) ? '' : `<p class="muted">Lời giải đánh số ${FD.fmt(fd.F)}.</p>`);
        for (const a of fd.asks) {
          const v = A[a.id] || '', yn = (co, khong) => ['co', 'khong'].map((x, i) =>
            `<label><input type="radio" name="r${a.id}" data-ans="${a.id}" value="${x}"${v === x ? ' checked' : ''}> ${i ? khong : co}</label>`).join('');
          const input = a.type === 'member' ? yn(`Có, ${a.X} → ${a.Y} ∈ F⁺`, 'Không thuộc F⁺')
            : a.type === '2nf' ? yn('Đạt dạng chuẩn 2', 'Không đạt')
            : a.type === 'keys' ? `<label>Các khóa: <input type="text" data-ans="${a.id}" value="${esc(v)}" placeholder="các khóa, cách nhau dấu phẩy" autocomplete="off"></label>`
            : `<label>Dạng chuẩn cao nhất: <select data-ans="${a.id}"><option value="">– chọn –</option>${['BCNF', '3NF', '2NF', '1NF'].map(x => `<option${v === x ? ' selected' : ''}>${x}</option>`).join('')}</select></label>`;
          let body = '';
          if (mode === 'lam') body = `<div class="ans-wrap fd-in">${input}</div>`;
          if (mode === 'kq') {
            const ok = chamFD(fd, a, v), nf = FD.normalForm(fd.U, fd.F);
            const dung = a.type === 'member' ? (FD.isMember(fd.F, a.X, a.Y).ok ? 'Có' : 'Không') : a.type === 'keys' ? FD.keys(fd.U, fd.F).keys.join(', ')
              : a.type === 'nf' ? nf.nf : nf.checks[2].ok ? 'Đạt' : 'Không đạt';
            const ban = !v ? '(bỏ trống)' : v === 'co' ? (a.type === 'member' ? 'Có' : 'Đạt') : v === 'khong' ? (a.type === 'member' ? 'Không' : 'Không đạt') : v;
            body = `<div class="ans-wrap"><p class="verdict ${ok ? 'ok' : 'bad'}">Máy chấm: ${ok ? `đúng (+${d(a.pts)}đ)` : 'sai (0đ)'} – bạn trả lời: ${esc(ban)}; đáp án: ${esc(dung)}</p>` +
              `<p class="muted">Máy chỉ chấm kết luận; khi thi phải trình bày đủ các bước như lời giải.</p></div>` +
              sol(a.type === 'member' ? FDUI.member(fd.F, a.X, a.Y) : a.type === 'keys' ? FDUI.keys(fd.U, fd.F).html : FDUI.nf(fd.U, fd.F, a.type));
          }
          h += `<article class="q">${de(a.id, a.q, a.pts)}${body}</article>`;
        }
        return h + '</section>';
      }

      function renderTH() {
        const Sc = SCHEMAS_TH[e.schema];
        const ddl = e.parts.find(p => p.kind === 'ddl'), rbtv = e.parts.filter(p => p.kind === 'rbtv'), qs = e.parts.filter(p => p.kind === 'query');
        const sub = id => e.id === '2324-2' ? id.slice(1) : id;
        const bar = p => BAREM_TH[p.dang].y.map(([t, k]) => ({ t, p: k * p.pts }));
        const tag = p => `<div class="tags"><span class="tag">Dạng: ${esc(BAREM_TH[p.dang].ten)}</span></div>`;
        let h = title + (e.luat ? `<p class="muted">(${esc(e.luat)})</p>` : '') +
          `<section class="part"><h2>Lược đồ CSDL</h2><p>Cho lược đồ cơ sở dữ liệu “${esc(Sc.ten)}” như sau:</p>` +
          '<div style="overflow-x:auto"><table class="schema"><tr><th>Quan hệ</th><th>Thuộc tính</th><th>Kiểu dữ liệu</th><th>Diễn giải</th></tr>' +
          Sc.rels.map(r => r.attrs.map((a, i) => '<tr>' + (i ? '' : `<td class="rel" rowspan="${r.attrs.length}"><b>${r.ten}</b></td>`) +
            `<td${r.pk.includes(a[0]) ? ' class="pk"' : ''}>${a[0]}</td><td>${esc(a[1])}</td><td>${esc(a[2])}</td></tr>`).join('')).join('') +
          '</table></div>' + (e.sub ? `<p><b>${esc(e.sub)}</b></p>` : '') + '</section>';
        h += `<section class="part"><h2>Câu 1 <small class="muted">(${d(ddl.pts)} điểm)</small></h2><article class="q">${de('1', ddl.q, ddl.pts)}${box('1', 'CREATE DATABASE …')}` +
          sol(`<div class="blk-h">Lời giải</div>${code(ddl.sol)}<div class="giai"><b>Giải thích.</b> ${esc(ddl.note)}</div>${tag(ddl)}${tick('1', bar(ddl))}`) + '</article></section>';
        h += `<section class="part"><h2>Câu 2 <small class="muted">(${d(tong(rbtv))} điểm)</small></h2><p>${esc(e.c2)}</p>`;
        for (const p of rbtv) {
          const thu = p.tests.map((t, i) => `<p class="muted">Lệnh thử ${i + 1}: ${t.fail ? 'phải <b>bị chặn</b> (báo lỗi)' : 'phải <b>chạy được</b>' + (t.kq ? ' – ' + esc(t.kq) : '')}</p>${code(t.sql)}`).join('');
          h += `<article class="q">${de(sub(p.id), p.q, p.pts)}${box(p.id, 'ALTER TABLE … / CREATE TRIGGER …')}` +
            sol(`<div class="blk-h">Lời giải</div>${code(p.sol)}` +
              (p.bang ? `<div class="blk-h">Bảng tầm ảnh hưởng</div><table class="mini"><tr><th></th><th>Thêm</th><th>Xóa</th><th>Sửa</th></tr>` +
                p.bang.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${esc(r[3])}</td></tr>`).join('') + '</table>' : '') +
              `<div class="giai"><b>Giải thích.</b> ${esc(p.note)}</div><details class="out"><summary>Thử ràng buộc (mỗi lệnh bọc BEGIN TRAN … ROLLBACK)</summary>${thu}</details>` +
              tag(p) + nguon(p) + tick(p.id, bar(p))) + '</article>';
        }
        h += `</section><section class="part"><h2>Câu 3 <small class="muted">(${d(tong(qs))} điểm)</small></h2><p>${esc(e.c3)}</p>`;
        for (const p of qs)
          h += `<article class="q">${de(sub(p.id), p.q, p.pts)}${box(p.id, 'SELECT …')}` +
            sol(`<div class="blk-h">Lời giải</div>${code(p.sol)}${alts(p)}<div class="giai"><b>Giải thích.</b> ${esc(p.note)}</div>${tag(p)}${nguon(p)}${tick(p.id, bar(p))}`) + '</article>';
        return h + '</section>';
      }
    }

    route();
  }
})(typeof window !== 'undefined' ? window : globalThis);
