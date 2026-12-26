// 內容包：正負數的乘除與四則運算 a × b − c ÷ d
// 先乘除後加減；去括號（同號得正、異號得負）；最後由左往右算。
// 誘答卡來自「乘除的正負號判斷錯」「同號沒有得正」「異號沒有得負」「一正一負卻把數字相加」「同號卻把數字相減」「正負號取錯」。
(function () {
  const { buildStep, makeWith, rnd, pick, num, sg, pn, op } = SB.tools;

  const P = (n) => `(${n < 0 ? '−' : '+'}${Math.abs(n)})`; // 乘除算完先帶括號：(−3)、(+3)
  const sgn = (n) => (n < 0 ? -1 : 1);
  const W = (n) => (n < 0 ? '負' : '正');

  const pack = {
    id: 'int-mix', grade: '七上', title: '正負數的四則運算', unit: '整數的運算（乘法、除法與四則運算）',
    pitch: '先乘除、後加減。符號碰在一起：同號得正、異號得負。',
    kinds: {
      mul_sign: '乘除的正負號判斷錯', same_pos: '同號沒有得正（例：負負得負）', diff_neg: '異號沒有得負（例：負正得正）',
      abs_add: '一正一負卻把數字相加', same_sub: '同號卻把數字相減', sign_wrong: '正負號取錯',
    },
    stepLabels: { muldiv: '先算乘除', merge: '去括號（符號化簡）', sum: '算出答案' },
    make: makeWith('int-mix', (rng) => {
      const a = pick(rng, [-1, 1]) * rnd(rng, 2, 9);
      const b = pick(rng, [-1, 1]) * rnd(rng, 2, 9);
      const d = pick(rng, [-1, 1]) * rnd(rng, 2, 9);
      const q = pick(rng, [-1, 1]) * rnd(rng, 1, 9);
      const c = q * d;
      const p = a * b, r = p - q;
      if (a > 0 && b > 0) return null; // 至少有一個負數，才有正負號要判斷
      if (Math.abs(c) > 72 || !r || Math.abs(p) === Math.abs(q) || Math.abs(r) > 60) return null;
      const stem = `${pn(a)} × ${pn(b)} − ${pn(c)} ÷ ${pn(d)}`;

      const s1 = buildStep({
        key: 'muldiv', fallback: '前一格放第一組乘除的結果，後一格放第二組乘除的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放第一組乘除的結果，後一格放第二組乘除的結果。',
        goal: '先算乘除：同號得正、異號得負，再算數字',
        line: [`${stem} =`, { slot: 'p' }, '−', { slot: 'q' }],
        cards: [
          { key: 'pp', text: num(p) },
          { key: 'qq', text: P(q) },
          { key: 'pw', text: num(-p), trap: 'mul_sign' },
          { key: 'qw', text: P(-q), trap: 'mul_sign' },
        ],
        accept: [{ p: 'pp', q: 'qq' }],
        diagnose: [
          { when: { p: 'pw' }, kind: 'mul_sign', fb: `${pn(a)} × ${pn(b)}：${sgn(a) === sgn(b) ? '同號得正' : '異號得負'}，等於 ${num(p)}。` },
          { when: { q: 'qw' }, kind: 'mul_sign', fb: `${pn(c)} ÷ ${pn(d)}：${sgn(c) === sgn(d) ? '同號得正' : '異號得負'}，等於 ${num(q)}。` },
        ],
        hints: ['乘法和除法要比加減先算。', `${pn(a)} × ${pn(b)} 是${sgn(a) === sgn(b) ? '同號' : '異號'}，答案是${W(p)}的。`, `第一格放 ${num(p)}。`],
      }, rng);

      const sameQ = q < 0; // 「− (−3)」負負；「− (+3)」負正
      const s2 = buildStep({
        key: 'merge', goal: '去括號：兩個符號碰在一起，同號得正、異號得負',
        line: [`${num(p)} − ${P(q)} =`, num(p), { slot: 'f' }],
        cards: [
          { key: 'ff', text: sg(-q) },
          { key: 'fw', text: sg(q), trap: sameQ ? 'same_pos' : 'diff_neg' },
        ],
        accept: [{ f: 'ff' }],
        diagnose: [{ when: { f: 'fw' }, kind: sameQ ? 'same_pos' : 'diff_neg', fb: `「− ${P(q)}」是負${sameQ ? '負' : '正'}，${sameQ ? '同號得正' : '異號得負'}，寫成 ${sg(-q)}。` }],
        hints: ['看括號外的符號和括號裡的符號：同號得正、異號得負。', `「− ${P(q)}」：負${sameQ ? '負得正' : '正得負'}。`, `放 ${sg(-q)}。`],
      }, rng);

      const x = p, y = -q, same = sgn(x) === sgn(y);
      const big = Math.max(Math.abs(x), Math.abs(y)), small = Math.min(Math.abs(x), Math.abs(y));
      const bigOne = Math.abs(x) > Math.abs(y) ? num(x) : sg(y);
      const s3 = buildStep({
        key: 'sum', goal: '算出答案：先看同號還是一正一負',
        line: [`${num(x)} ${op(y)} =`, { slot: 'r' }],
        cards: [
          { key: 'ok', text: num(r) },
          same ? { key: 'ss', text: num(sgn(x) * (big - small)), trap: 'same_sub' } : { key: 'aa', text: num(sgn(r) * (big + small)), trap: 'abs_add' },
          { key: 'sw', text: num(-r), trap: 'sign_wrong' },
        ],
        accept: [{ r: 'ok' }],
        diagnose: [
          same
            ? { when: { r: 'ss' }, kind: 'same_sub', fb: `${num(x)} 和 ${sg(y)} 都是${W(x)}的，數字要相加：${Math.abs(x)} + ${Math.abs(y)} = ${Math.abs(r)}，得 ${num(r)}。` }
            : { when: { r: 'aa' }, kind: 'abs_add', fb: `${num(x)} 和 ${sg(y)} 一正一負，數字要相減：${big} − ${small} = ${Math.abs(r)}，得 ${num(r)}。` },
          { when: { r: 'sw' }, kind: 'sign_wrong', fb: same ? `兩個都是${W(x)}的，答案也是${W(r)}的：${num(r)}。` : `${big} 比 ${small} 大，答案跟著 ${bigOne} 是${W(r)}的：${num(r)}。` },
        ],
        hints: ['先看兩個數是同號還是一正一負。', same ? `都是${W(x)}的：數字相加 ${Math.abs(x)} + ${Math.abs(y)}，符號不變。` : `一正一負：數字相減 ${big} − ${small}，符號跟著數字大的。`, `答案是 ${num(r)}。`],
      }, rng);
      return { stem: [stem], task: '計算', params: { a, b, c, d }, answer: { identity: true }, answerText: num(r), steps: [s1, s2, s3] };
    }),
  };

  SB.register(pack);
})();
