/* Phụ thuộc hàm (Chương 6): bao đóng, bài toán thành viên, tìm khóa theo tập nguồn/trung gian,
   dạng chuẩn cao nhất, sinh bộ F ngẫu nhiên cho gen đề. Thuộc tính là 1 chữ cái in hoa; F = [['B','E'], ['BD','IG'], ...]. */
(function (root) {
  'use strict';
  const srt = s => [...new Set(s)].sort().join('');
  const sub = (S, X) => [...X].every(c => S.includes(c)); // X ⊆ S

  // Thuật toán slide Ch6: lặp tìm X→Y có X ⊆ bao đóng mà Y chưa nằm hết trong đó; mỗi lần thêm thì xét lại từ f1.
  function closure(X, F) {
    let set = srt(X);
    const steps = [];
    for (let found = true; found;) {
      found = false;
      for (let i = 0; i < F.length; i++) {
        const [l, r] = F[i];
        const add = [...new Set(r)].filter(c => !set.includes(c)).join('');
        if (add && sub(set, l)) { set = srt(set + add); steps.push({ fd: i, add, now: set }); found = true; break; }
      }
    }
    return { set, steps };
  }

  function isMember(F, X, Y) {
    const c = closure(X, F);
    return { ok: sub(c.set, Y), closure: c.set, steps: c.steps };
  }

  // Tập con khác rỗng của S, theo kích thước tăng dần rồi theo thứ tự chữ cái (đúng cách liệt kê CTG trên slide).
  function subsets(S) {
    const out = [];
    for (let m = 1; m < 1 << S.length; m++) out.push([...S].filter((_, i) => m >> i & 1).join(''));
    return out.sort((a, b) => a.length - b.length || (a < b ? -1 : 1));
  }

  function keys(U, F) {
    U = srt(U);
    const L = srt(F.map(f => f[0]).join('')), R = srt(F.map(f => f[1]).join(''));
    const N = [...U].filter(c => L.includes(c) && !R.includes(c)).join('');
    const T = [...U].filter(c => !L.includes(c) && !R.includes(c)).join('');
    const TG = [...U].filter(c => L.includes(c) && R.includes(c)).join('');
    const D = [...U].filter(c => !L.includes(c) && R.includes(c)).join('');
    const base = srt(N + T), baseClosure = closure(base, F).set;
    const res = { keys: [], N, T, TG, D, base, baseClosure, steps: [] };
    if (baseClosure === U) { res.keys.push(base); return res; }
    const found = [];
    for (const Xi of subsets(TG)) {
      const by = found.find(k => sub(Xi, k));
      if (by) { res.steps.push({ sub: Xi, skipped: by }); continue; }
      const c = closure(base + Xi, F).set, isKey = c === U;
      res.steps.push({ sub: Xi, closure: c, isKey });
      if (isKey) { found.push(Xi); res.keys.push(srt(base + Xi)); }
    }
    return res;
  }

  // Dạng chuẩn cao nhất theo thứ tự kiểm tra của slide: BCNF → 3NF → 2NF → 1NF (giả thiết lược đồ đạt 1NF).
  function normalForm(U, F) {
    U = srt(U);
    const k = keys(U, F), primes = srt(k.keys.join('')), sup = X => k.keys.some(K => sub(X, K));
    const singles = [];
    F.forEach(([l, r], i) => [...r].forEach(a => { if (!l.includes(a)) singles.push({ X: l, A: a, i }); }));
    const name = s => `f${s.i + 1}: ${s.X} → ${s.A}`;
    const bc = singles.filter(s => !sup(s.X)).map(s => ({ fd: name(s), why: `${s.X} không là siêu khóa` }));
    const n3 = singles.filter(s => !sup(s.X) && !primes.includes(s.A))
      .map(s => ({ fd: name(s), why: `${s.X} không là siêu khóa và ${s.A} không là thuộc tính khóa` }));
    const n2 = [];
    for (const K of k.keys) for (const S of subsets(K)) {
      if (S === K) continue;
      const c = closure(S, F).set, bad = [...c].filter(a => !primes.includes(a)).join('');
      if (bad) n2.push({ fd: `${S} → ${bad}`, why: `${S} ⊂ khóa ${K}, ${S}+ = ${c} chứa thuộc tính không khóa ${bad}` });
    }
    const checks = [{ nf: 'BCNF', ok: !bc.length, violations: bc }, { nf: '3NF', ok: !n3.length, violations: n3 }, { nf: '2NF', ok: !n2.length, violations: n2 }];
    const first = checks.find(c => c.ok), nf = first ? first.nf : '1NF';
    const above = { BCNF: [], '3NF': bc, '2NF': n3, '1NF': n2 }[nf];
    const reason = nf === 'BCNF' ? 'Mọi phụ thuộc hàm X → A trong F đều có X là siêu khóa.'
      : `Không đạt ${{ '3NF': 'BCNF', '2NF': '3NF', '1NF': '2NF' }[nf]} vì ${above[0].fd}: ${above[0].why}.`;
    return { nf, keys: k.keys, primes, nonPrimes: [...U].filter(c => !primes.includes(c)).join(''), reason, violations: above, checks };
  }

  // mulberry32: cùng seed → cùng dãy số, để "mã đề" tái tạo được đúng đề.
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = a + 0x6D2B79F5 >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function seedFromCode(code) {
    let h = 0x811c9dc5;
    for (const ch of String(code).trim().toUpperCase()) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193); }
    return h >>> 0;
  }

  // Sinh F theo khuôn đề thật: 5–8 thuộc tính, 4–5 PTH, vế trái ≤ 2; loại bộ "xấu" (khóa là cả U, > 3 khóa, khóa 1 thuộc tính, không có TG).
  function randomF(rand, opt = {}) {
    const ALL = 'ABCDEGHI', pickN = (U, n, avoid = '') => {
      let s = '';
      for (let guard = 0; s.length < n && guard < 50; guard++) { const c = U[Math.floor(rand() * U.length)]; if (!s.includes(c) && !avoid.includes(c)) s += c; }
      return srt(s);
    };
    for (let tries = 0; tries < 5000; tries++) {
      const U = ALL.slice(0, opt.nAttr || 5 + Math.floor(rand() * 4)), m = opt.nFd || 4 + Math.floor(rand() * 2), F = [];
      while (F.length < m) {
        const l = pickN(U, rand() < 0.55 ? 2 : 1), r = pickN(U, rand() < 0.45 ? 2 : 1, l);
        if (r && !F.some(f => f[0] === l && f[1] === r)) F.push([l, r]);
      }
      const k = keys(U, F);
      if (k.TG && k.keys.length >= 1 && k.keys.length <= 3 && k.keys.every(K => K.length >= 2 && K.length <= 3)) return { U, F };
    }
    throw new Error('randomF: không sinh được bộ F hợp lệ');
  }

  // Đáp án khóa gõ tự do: "BD, BG", "{b,d}; {b,g}", "db bg", "K = {ACK}". Mỗi từ là 1 khóa; từ có chữ ngoài U (như "khóa", "và") bị bỏ.
  // shortcut: khóa viết cách chữ ("B D") bị hiểu thành 2 khóa B và D – ô nhập ghi mẫu "BD, BG".
  function parseKeys(text, U) {
    const t = String(text || '').toUpperCase()
      .replace(/[^\s{}=:;,|/()]+\s*[=:]/g, ' ')
      .replace(/\{([^}]*)\}/g, (_, g) => ' ' + g.replace(/[\s,;]/g, '') + ' ');
    const ks = t.split(/[\s;,|/()]+/).filter(w => w && [...w].every(c => U.includes(c))).map(srt);
    return [...new Set(ks)].sort((a, b) => a < b ? -1 : 1);
  }

  // F gõ tự do cho máy tính PTH: "A→BC, BD -> E; G=>H", "F = {f1: AB → C}", cách nhau bằng , ; xuống dòng hoặc dấu cách.
  // Vế phải không nuốt chữ của PTH sau: chỉ nối thêm "từ" nếu từ đó không đứng ngay trước mũi tên.
  function parseF(text) {
    const t = String(text || '').toUpperCase().replace(/-+>|=>|⇒|→/g, '>');
    const side = s => [...new Set(s.replace(/\s+/g, ''))].join('');
    return [...t.matchAll(/([A-Z]+(?:[ \t]+[A-Z]+)*)[ \t]*>[ \t]*([A-Z]+(?:[ \t]+(?![A-Z]+[ \t]*>)[A-Z]+)*)/g)]
      .map(m => [side(m[1]), side(m[2])]);
  }

  const fmt = F => F.map(([l, r], i) => `f${i + 1}: ${l} → ${r}`).join(', ');

  const FD = { closure, isMember, keys, normalForm, rng, seedFromCode, randomF, parseKeys, parseF, fmt, subsets };
  if (typeof module !== 'undefined' && module.exports) module.exports = FD; else root.FD = FD;
})(this);
