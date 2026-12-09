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
})(typeof window !== 'undefined' ? window : globalThis);
