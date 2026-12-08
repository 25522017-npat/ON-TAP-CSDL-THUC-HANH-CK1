/* In lời giải phụ thuộc hàm từng bước (HTML) theo cách trình bày slide Chương 6. Dùng chung cho trang đề, trang lý thuyết, luyện tập.
   Cần assets/fd.js nạp trước. */
(function (root) {
  'use strict';
  const FD = root.FD || require('./fd.js');
  const srt = s => [...new Set(s)].sort().join('');
  const set = s => s ? '{' + [...s].join(', ') + '}' : '∅';
  const fn = (F, i) => `f${i + 1}: ${F[i][0]} → ${F[i][1]}`;
  const trace = lines => `<div class="trace">${lines.join('\n')}</div>`;

  function closureLines(X, F) {
    const c = FD.closure(X, F), L = [`Khởi tạo: ${X}⁺ = ${srt(X)}`];
    let prev = srt(X);
    for (const s of c.steps) {
      L.push(`Xét ${fn(F, s.fd)}: ${F[s.fd][0]} ⊆ ${prev} ⇒ thêm ${s.add} ⇒ ${X}⁺ = ${s.now}`);
      prev = s.now;
    }
    L.push(`Không còn phụ thuộc hàm nào thêm được thuộc tính mới ⇒ <b>${X}⁺ = ${c.set}</b>`);
    return { set: c.set, lines: L };
  }

  function member(F, X, Y) {
    const c = closureLines(X, F), miss = [...Y].filter(a => !c.set.includes(a)).join('');
    const kl = miss
      ? `Vì ${miss} ∉ ${X}⁺ nên <b>${X} → ${Y} ∉ F⁺</b> (không là phụ thuộc hàm thành viên).`
      : `Vì ${Y} ⊆ ${X}⁺ = ${c.set} nên <b>${X} → ${Y} ∈ F⁺</b> (là phụ thuộc hàm thành viên).`;
    return `<p>Tính bao đóng ${X}⁺ đối với F:</p>${trace(c.lines)}<p><b>Kết luận:</b> ${kl}</p>`;
  }

  function keys(U, F) {
    const k = FD.keys(U, F), U2 = srt(U);
    const base = k.base, head = [
      `Bước 1: N = ${set(k.N)} (chỉ ở vế trái), T = ${set(k.T)} (không xuất hiện), Đ = ${set(k.D)} (chỉ ở vế phải).`,
      `        (N ∪ T)⁺ = ${base}⁺ = ${k.baseClosure} ${k.baseClosure === U2 ? '= Q⁺' : '≠ Q⁺'}`,
    ];
    if (!k.steps.length) {
      head.push(`⇒ N ∪ T = ${base} là <b>khóa duy nhất</b> của Q (mọi khóa đều phải chứa N ∪ T).`);
      return { keys: k.keys, html: trace(head) + `<p><b>Kết luận:</b> Q có khóa duy nhất K = ${base}.</p>` };
    }
    head.push(`Bước 2: TG = ${set(k.TG)}, tập các tập con trung gian CTG = {${FD.subsets(k.TG).join(', ')}}`, 'Bước 3: xét lần lượt Xi ∈ CTG (từ nhỏ đến lớn):');
    const rows = k.steps.map(s => s.skipped
      ? `<tr class="muted"><td>${s.sub}</td><td>${srt(base + s.sub)}</td><td>–</td><td>bỏ (chứa ${s.skipped} đã cho khóa)</td></tr>`
      : `<tr><td>${s.sub}</td><td>${srt(base + s.sub)}</td><td>${s.closure}</td><td>${s.isKey
        ? `= Q⁺ ⇒ <b>khóa ${srt(base + s.sub)}</b>; loại các Xi chứa ${s.sub}` : '≠ Q⁺'}</td></tr>`).join('');
    const table = `<div class="tbl-scroll"><table class="mini"><tr><th>Xi</th><th>N ∪ Xi</th><th>(N ∪ Xi)⁺</th><th>Nhận xét</th></tr>${rows}</table></div>`;
    const n = k.keys.length;
    return { keys: k.keys, html: trace(head) + table + `<p><b>Kết luận:</b> Q có ${n} khóa: ${k.keys.join(', ')}.</p>` };
  }

  // mode 'nf': dạng chuẩn cao nhất (kiểm BCNF → 3NF → 2NF); mode '2nf': chỉ trả lời có đạt 2NF không.
  function nf(U, F, mode) {
    const r = FD.normalForm(U, F), kk = keys(U, F);
    const intro = `<details class="out"><summary>Bước phụ: tìm khóa (cần để biết thuộc tính khóa)</summary>${kk.html}</details>` +
      `<p>Khóa: ${r.keys.join(', ')}. Thuộc tính khóa: ${set(r.primes)}. Thuộc tính không khóa: ${set(r.nonPrimes)}.</p>`;
    const line = c => {
      const ten = { BCNF: 'dạng chuẩn BC', '3NF': 'dạng chuẩn 3', '2NF': 'dạng chuẩn 2' }[c.nf];
      const dk = { BCNF: 'mọi X → A ∈ F (A ∉ X) có X là siêu khóa', '3NF': 'mọi X → A ∈ F (A ∉ X) có X là siêu khóa hoặc A là thuộc tính khóa',
        '2NF': 'mọi thuộc tính không khóa phụ thuộc đầy đủ vào khóa (không phụ thuộc vào tập con thực sự của khóa)' }[c.nf];
      return c.ok ? `Kiểm ${c.nf}: ${dk} ⇒ <b>đạt ${ten}</b>.`
        : `Kiểm ${c.nf}: xét ${c.violations[0].fd}: ${c.violations[0].why} ⇒ <b>không đạt ${ten}</b>.`;
    };
    if (mode === '2nf') {
      const c = r.checks[2];
      return intro + trace([line(c)]) + `<p><b>Kết luận:</b> Q ${c.ok ? '<b>đạt dạng chuẩn 2</b>' : '<b>không đạt dạng chuẩn 2</b>'}${
        c.ok ? '' : ` (chỉ đạt dạng chuẩn 1)`}.</p>`;
    }
    const shown = [];
    for (const c of r.checks) { shown.push(line(c)); if (c.ok) break; }
    return intro + trace(shown) + `<p><b>Kết luận:</b> dạng chuẩn cao nhất là ${r.nf}. ${r.reason}</p>`;
  }

  const UI = { member, keys, nf };
  if (typeof module !== 'undefined' && module.exports) module.exports = UI; else root.FDUI = UI;
})(this);
