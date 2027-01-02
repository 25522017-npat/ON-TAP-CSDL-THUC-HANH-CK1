/* Thi thử từng câu (thi-thu.html): chọn đề → mỗi màn hình 1 câu, khung bài làm, đồng hồ 90′ → nộp → văn bản bài làm để gửi Claude chấm.
   Không có lời giải nào trên trang này. Trạng thái: localStorage['csdlck.thithu.v1'] = { live: {id, answers, cur, batDau, endsAt} | null, nop: [{id, answers, batDau, nop, hetGio}] }.
   Hash: '' chọn đề · #lam đang làm · #nop-<i> bài đã nộp. */
(function () {
  'use strict';
  const KEY = 'csdlck.thithu.v1';
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const d2 = x => String(Math.round(x * 100) / 100);
  const view = $('#view');
  let S = load(), tick = null, moSchema = matchMedia('(min-width: 900px)').matches; // màn hẹp: lược đồ thu gọn để câu hỏi lên đầu

  function load() {
    try { return Object.assign({ live: null, nop: [] }, JSON.parse(localStorage.getItem(KEY))); } catch (e) { return { live: null, nop: [] }; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* hết chỗ / chế độ riêng tư: vẫn làm tiếp trong phiên này */ } }

  const nhan = id => id.startsWith('1.2') ? id.slice(-1) : id;          // nút câu: 1.1, a…f, 2.1…2.3
  const conLai = () => Math.max(0, S.live.endsAt - Date.now());
  const dongHo = ms => { const s = Math.ceil(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  const GOI_Y = { '1.1': 'Bối cảnh: …\nNội dung: ∀ … ∈ …: …\nBảng tầm ảnh hưởng:\n         Thêm   Xóa   Sửa\n…', '2.1': 'X⁺ = …\n…\nKết luận: …', '2.2': 'N = …, TG = …\n(N ∪ T)⁺ = …\nXi | N ∪ Xi | (N ∪ Xi)⁺\n…\nVậy R có … khóa: …', '2.3': 'Thuộc tính khóa: …; không khóa: …\nKiểm BCNF / 3NF / 2NF: …\nKết luận: …' };
  const KY_HIEU = ['∀', '∃', '∈', '∉', '∧', '∨', '⇒', '→', '⁺', '⊆', '⊄', '∪', '∩', '≠', '≥', '≤', 'Σ', '∅', '−'];

  function route() {
    clearInterval(tick);
    S = load();
    const h = location.hash;
    if (S.live && conLai() === 0) return nop(true);                      // hết giờ khi đang đóng trang: tự nộp
    if (h === '#lam' && S.live) return trangLam();
    const m = h.match(/^#nop-(\d+)$/);
    if (m && S.nop[+m[1]]) return trangNop(+m[1]);
    trangChon();
  }
  addEventListener('hashchange', route);

  /* ---------- chọn đề ---------- */
  function trangChon() {
    const daNop = id => S.nop.filter(n => n.id === id);
    let h = '<div class="exam-head"><p class="kicker">Lý thuyết · Thi thử 90 phút</p><h1>Thi thử từng câu</h1>' +
      '<p class="lede">4 đề: 2 đề thật gần nhất và 2 đề tự soạn. Mỗi màn hình một câu, có khung viết bài làm, <b>không hiện đáp án</b>. ' +
      'Nộp xong bấm <i>Sao chép bài làm</i> rồi dán vào khung chat để Claude chấm từng ý.</p>' +
      '<div class="howto"><b>Làm trên giấy?</b> Bấm <i>In đề</i> để mở bản A4 rồi in hoặc lưu PDF. Đã làm đề nào trên web thì in đề khác để không bị trùng.</div></div>';
    if (S.live) {
      const de = deThu(S.live.id);
      h += `<div class="card tt-live"><p>Bạn đang làm dở <b>${esc(de.ten)}</b>, còn <b>${dongHo(conLai())}</b>.</p><p><a class="btn primary" href="#lam">Làm tiếp</a></p></div>`;
    }
    h += '<div class="tt-grid">' + THI_THU.map(d => {
      const n = daNop(d.id), dang = S.live && S.live.id === d.id;
      return `<div class="card tt-de"><h3>${esc(d.ten)}</h3><p class="muted">${esc(d.nguon)} · 90 phút · 10 câu</p>` +
        (n.length ? `<p class="tt-done">Đã nộp ${n.length} lần, gần nhất ${new Date(n[n.length - 1].nop).toLocaleString('vi-VN')}</p>` : '') +
        `<p class="picks">${dang ? '<a class="btn primary" href="#lam">Làm tiếp</a>'
          : `<button type="button" class="btn primary" data-start="${d.id}"${S.live ? ' disabled title="Đang làm dở một đề khác"' : ''}>Bắt đầu làm (90′)</button>`}` +
        `<a class="btn" href="in-de.html#${d.id}" target="_blank" rel="noopener">In đề / lưu PDF</a></p></div>`;
    }).join('') + '</div>';
    if (S.nop.length) h += '<h3 class="sub">Bài đã nộp</h3><ul class="tt-list">' + S.nop.map((n, i) => ({ n, i })).reverse().map(({ n, i }) =>
      `<li><a href="#nop-${i}">${esc(deThu(n.id).ten)}</a> <span class="muted">· nộp ${new Date(n.nop).toLocaleString('vi-VN')}${n.hetGio ? ' (hết giờ)' : ''}</span></li>`).join('') + '</ul>';
    view.innerHTML = h;
    view.onclick = ev => {
      const b = ev.target.closest('button[data-start]');
      if (!b || S.live) return;
      S.live = { id: b.dataset.start, answers: {}, cur: 0, batDau: Date.now(), endsAt: Date.now() + 90 * 60000 };
      save();
      location.hash = '#lam';
    };
  }

  /* ---------- làm bài: 1 câu / màn hình ---------- */
  function trangLam() {
    const L = S.live, de = deThu(L.id), c = de.cau[L.cur], A = L.answers;
    const lamRoi = x => (A[x.id] || '').trim() !== '';
    const ngu = c.nhom === 1
      ? `<details class="card rels tt-ctx"${moSchema ? ' open' : ''}><summary><b>Lược đồ CSDL</b> <span class="muted">(bấm để thu gọn / mở)</span></summary><p>${esc(de.schema.intro)}</p>` +
        de.schema.rels.map(r => `<p><b>${r.ten}</b> (${r.attrs.map(a => r.pk.includes(a) ? `<u>${a}</u>` : a).join(', ')})<br><i>Tân từ:</i> ${esc(r.tanTu)}</p>`).join('') +
        (de.schema.note ? `<p class="muted">${esc(de.schema.note)}</p>` : '') + '</details>'
      : `<div class="card tt-ctx"><p><b>Câu 2.</b> ${esc(de.fdQ).replace(/\n/g, '<br>')}</p></div>`;
    const tieuDe = c.id === '1.1' ? 'Câu 1.1' : c.nhom === 1 ? `Câu 1.2${c.id.slice(-1)}` : `Câu ${c.id}`;
    view.innerHTML = `<div class="timer-bar"><b>${esc(de.ten)}</b><span class="clock" id="clock">${dongHo(conLai())}</span>` +
      `<button type="button" class="btn primary" id="nop">Nộp bài</button></div>` +
      `<nav class="tt-nav" aria-label="Chọn câu">${de.cau.map((x, i) => `<button type="button" data-go="${i}" class="${i === L.cur ? 'on' : ''}${lamRoi(x) ? ' done' : ''}"${i === L.cur ? ' aria-current="step"' : ''} title="Câu ${x.id}${lamRoi(x) ? ' (đã làm)' : ''}">${nhan(x.id)}</button>`).join('')}</nav>` +
      `<div class="tt-body">${ngu}` +
      `<article class="q"><div class="q-de"><span class="q-id">${esc(c.id)}</span><div>${c.nhom === 1 && c.id !== '1.1' ? `<span class="muted">${esc(SQLQ)}</span><br>` : ''}` +
      `${esc(c.q)} <span class="muted">(${d2(c.pts)} điểm)</span>${(c.extra || []).map((x, i) => `<p class="${i ? 'muted' : 'rb-stmt'}">${esc(x)}</p>`).join('')}</div></div>` +
      `<div class="ans-wrap"><div class="tt-kh" role="toolbar" aria-label="Chèn ký hiệu">${KY_HIEU.map(k => `<button type="button" data-kh="${k}" title="Chèn ${k}">${k}</button>`).join('')}</div>` +
      `<textarea class="ans tt-ans" id="ans" spellcheck="false" aria-label="Bài làm ${tieuDe}" placeholder="${esc(GOI_Y[c.id] || 'SELECT …\nFROM …\nWHERE …')}">${esc(A[c.id] || '')}</textarea>` +
      `<p class="muted tt-save" id="saved">Bài làm tự lưu trên trình duyệt này.</p></div></article></div>` +
      `<p class="tt-move"><button type="button" class="btn" data-go="${L.cur - 1}"${L.cur ? '' : ' disabled'}>← Câu trước</button>` +
      `<span class="muted">${L.cur + 1} / ${de.cau.length}</span>` +
      (L.cur < de.cau.length - 1 ? `<button type="button" class="btn primary" data-go="${L.cur + 1}">Câu tiếp →</button>` : '<button type="button" class="btn primary" id="nop2">Nộp bài</button>') + '</p>';

    const ta = $('#ans'), clock = $('#clock');
    ta.addEventListener('input', () => {
      S.live.answers[c.id] = ta.value;
      save();
      view.querySelector(`.tt-nav [data-go="${L.cur}"]`).classList.toggle('done', ta.value.trim() !== '');
    });
    const det = view.querySelector('details.tt-ctx');
    if (det) det.addEventListener('toggle', () => { moSchema = det.open; });
    view.onclick = ev => {
      const g = ev.target.closest('[data-go]'), k = ev.target.closest('[data-kh]'), n = ev.target.closest('#nop, #nop2');
      if (k) { ta.setRangeText(k.dataset.kh, ta.selectionStart, ta.selectionEnd, 'end'); ta.focus(); ta.dispatchEvent(new Event('input')); return; }
      if (g && !g.disabled) { S.live.cur = +g.dataset.go; save(); trangLam(); scrollTo(0, 0); return; }
      if (n) {
        if (n.dataset.sure !== '1') {
          const trong = de.cau.filter(x => !lamRoi(x)).length;
          n.dataset.sure = '1';
          n.textContent = trong ? `Còn ${trong} câu trống – bấm lần nữa để nộp` : 'Bấm lần nữa để nộp';
          return;
        }
        nop(false);
      }
    };
    clearInterval(tick);
    tick = setInterval(() => {
      const ms = conLai();
      clock.textContent = dongHo(ms);
      clock.classList.toggle('low', ms < 10 * 60000);
      if (!ms) nop(true);
    }, 1000);
  }

  function nop(hetGio) {
    clearInterval(tick);
    S = load();
    const L = S.live;
    if (!L) return route();
    S.nop.push({ id: L.id, answers: L.answers, batDau: L.batDau, nop: Math.min(Date.now(), L.endsAt), hetGio });
    S.live = null;
    save();
    const h = '#nop-' + (S.nop.length - 1);
    if (location.hash === h) route(); else location.hash = h;
  }

  /* ---------- bài đã nộp: văn bản để gửi Claude ---------- */
  function trangNop(i) {
    const n = S.nop[i], de = deThu(n.id), txt = baiLamText(de, n.answers, n);
    const lam = de.cau.filter(c => (n.answers[c.id] || '').trim()).length;
    view.innerHTML = `<div class="exam-head"><p class="kicker">Đã nộp bài</p><h1>${esc(de.ten)}</h1>` +
      `<p class="lede">Nộp lúc ${new Date(n.nop).toLocaleString('vi-VN')}${n.hetGio ? ' (hết giờ, tự nộp)' : ''} · làm ${Math.round((n.nop - n.batDau) / 60000)} phút · ${lam}/${de.cau.length} câu có bài làm.</p></div>` +
      '<div class="card"><p><b>Nhờ Claude chấm:</b> bấm <i>Sao chép bài làm</i>, quay lại khung chat với Claude, dán vào và nhắn “chấm bài giúp tôi”. ' +
      'Hoặc tải file .txt rồi đính kèm.</p><p class="picks"><button type="button" class="btn primary" id="copy">Sao chép bài làm</button>' +
      '<button type="button" class="btn" id="tai">Tải file .txt</button><a class="btn" href="#">Về trang chọn đề</a></p>' +
      '<p class="muted" id="msg" role="status"></p></div>' +
      `<textarea class="ans tt-out" id="out" readonly aria-label="Văn bản bài làm">${esc(txt)}</textarea>`;
    const out = $('#out'), msg = $('#msg');
    $('#copy').onclick = async () => {
      try { await navigator.clipboard.writeText(txt); } catch (e) { out.select(); document.execCommand('copy'); }
      msg.textContent = 'Đã sao chép. Dán vào khung chat với Claude.';
    };
    $('#tai').onclick = () => {
      const t = new Date(n.nop), p = x => String(x).padStart(2, '0');
      const a = Object.assign(document.createElement('a'), {
        href: URL.createObjectURL(new Blob([txt], { type: 'text/plain;charset=utf-8' })),
        download: `bai-lam-${de.id}-${t.getFullYear()}${p(t.getMonth() + 1)}${p(t.getDate())}-${p(t.getHours())}${p(t.getMinutes())}.txt`,
      });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000); // thu hồi ngay có thể làm hỏng lượt tải
      msg.textContent = `Đã tải ${a.download} (thường nằm trong thư mục Downloads).`;
    };
  }

  route();
})();
