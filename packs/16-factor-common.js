// 內容包：提公因式與乘法公式分解
// g·x² − g·b²  → g(x² − b²) → g(x + b)(x − b)
// g·x² ± 2gb·x + g·b² → g(x² ± 2bx + b²) → g(x ± b)²
// 誘答卡來自「只除了第一項」「括號裡正負號錯」「沒有開平方」「完全平方的正負號錯」「把中間項係數當成 b」。
(function () {
  const { buildStep, makeWith, rnd, pick, num, sg, op, term, lin } = SB.tools;

  const pack = {
    id: 'factor-common', grade: '八上', title: '提公因式與乘法公式', unit: '因式分解（提公因式、乘法公式）',
    pitch: '先提出公因數，括號裡每一項都要除以它；再看括號裡能不能用平方差或完全平方公式。',
    kinds: {
      divide_first_only: '提公因式時只除了第一項', inner_sign: '括號裡的正負號錯', not_sqrt: '沒有開平方',
      square_sign: '完全平方的正負號錯', middle_as_b: '把中間項的係數當成 b',
    },
    stepLabels: { common: '提出公因式', formula: '用乘法公式' },
    make: makeWith('factor-common', (rng) => {
      const type = pick(rng, ['diff', 'sq']);
      const g = rnd(rng, 2, 5), b = rnd(rng, 2, 9);
      const s = type === 'sq' ? pick(rng, [-1, 1]) : 0;
      // 括號裡的式子
      const inner = type === 'diff' ? lin([[1, 'x²'], [-b * b, '']]) : lin([[1, 'x²'], [2 * s * b, 'x'], [b * b, '']]);
      const stem = type === 'diff' ? lin([[g, 'x²'], [-g * b * b, '']]) : lin([[g, 'x²'], [2 * s * g * b, 'x'], [g * b * b, '']]);
      // 「只除了第一項」：x² 除了，其他項照抄
      const firstOnly = type === 'diff' ? lin([[1, 'x²'], [-g * b * b, '']]) : lin([[1, 'x²'], [2 * s * g * b, 'x'], [g * b * b, '']]);
      const badSign = type === 'diff' ? lin([[1, 'x²'], [b * b, '']]) : lin([[1, 'x²'], [-2 * s * b, 'x'], [b * b, '']]);

      const s1 = buildStep({
        key: 'common', fallback: '括號外面放公因式，括號裡面放除以公因式後剩下的式子。', orderFb: '卡片都選對了，只是位置要換：括號外面放公因式，括號裡面放除以公因式後剩下的式子。',
        goal: '先提出每一項都有的公因數，括號裡每一項都要除以它',
        line: [`${stem} =`, { slot: 'g' }, '(', { slot: 'i' }, ')'],
        cards: [
          { key: 'gg', text: String(g) },
          { key: 'ii', text: inner },
          { key: 'i1', text: firstOnly, trap: 'divide_first_only' },
          { key: 'i2', text: badSign, trap: 'inner_sign' },
        ],
        accept: [{ g: 'gg', i: 'ii' }],
        diagnose: [
          { when: { i: 'i1' }, kind: 'divide_first_only', fb: `每一項都要除以 ${g}：${num(g * b * b)} ÷ ${g} = ${b * b}。` },
          { when: { i: 'i2' }, kind: 'inner_sign', fb: `除以 ${g} 之後，每一項的正負號不變：括號裡是 ${inner}。` },
        ],
        hints: ['找出每一項都有的公因數。', `每一項都是 ${g} 的倍數，提出 ${g}。`, `括號裡是 ${inner}。`],
      }, rng);

      let s2;
      if (type === 'diff') {
        s2 = buildStep({
          key: 'formula', goal: '平方差公式：a² − b² = (a + b)(a − b)',
          line: [`${g}(${inner}) =`, String(g), { slot: 'p' }, { slot: 'q' }],
          cards: [
            { key: 'pp', text: `(x + ${b})` },
            { key: 'qq', text: `(x − ${b})` },
            { key: 'p9', text: `(x + ${b * b})`, trap: 'not_sqrt' },
            { key: 'q9', text: `(x − ${b * b})`, trap: 'not_sqrt' },
          ],
          accept: [{ p: 'pp', q: 'qq' }, { p: 'qq', q: 'pp' }],
          diagnose: [
            { when: { p: ['p9', 'q9'] }, kind: 'not_sqrt', fb: `${b * b} = ${b}²，所以 b 是 ${b}，不是 ${b * b}。` },
            { when: { q: ['q9', 'p9'] }, kind: 'not_sqrt', fb: `${b * b} = ${b}²，所以 b 是 ${b}，不是 ${b * b}。` },
          ],
          hints: [`x² − ${b * b} 是 x² − ${b}²。`, 'a² − b² = (a + b)(a − b)。', `一個括號是 (x + ${b})。`],
        }, rng);
      } else {
        const sq = `(x ${op(s * b)})`;
        s2 = buildStep({
          key: 'formula', goal: s > 0 ? '完全平方：a² + 2ab + b² = (a + b)²' : '完全平方：a² − 2ab + b² = (a − b)²',
          line: [`${g}(${inner}) =`, String(g), { slot: 'p' }, '²'],
          cards: [
            { key: 'pp', text: sq },
            { key: 'ps', text: `(x ${op(-s * b)})`, trap: 'square_sign' },
            { key: 'p9', text: `(x ${op(s * b * b)})`, trap: 'not_sqrt' },
            { key: 'pm', text: `(x ${op(2 * s * b)})`, trap: 'middle_as_b' },
          ],
          accept: [{ p: 'pp' }],
          diagnose: [
            { when: { p: 'ps' }, kind: 'square_sign', fb: `中間項是 ${term(2 * s * b, 'x')}，${s > 0 ? '正' : '負'}的，所以是 ${sq}²。` },
            { when: { p: 'p9' }, kind: 'not_sqrt', fb: `${b * b} = ${b}²，所以 b 是 ${b}，不是 ${b * b}。` },
            { when: { p: 'pm' }, kind: 'middle_as_b', fb: `中間項是 2ab：2 × ${b} = ${2 * b}，所以 b 是 ${b}，不是 ${2 * b}。` },
          ],
          hints: [`${b * b} = ${b}²，中間項 ${2 * b}x = 2 × x × ${b}。`, '看中間項的正負號決定是 (a + b)² 還是 (a − b)²。', `括號是 ${sq}。`],
        }, rng);
      }
      const ans = type === 'diff' ? `${g}(x + ${b})(x − ${b})` : `${g}(x ${op(s * b)})²`;
      return { stem: [stem], task: '因式分解', params: { type, g, b, s }, answer: { identity: true }, answerText: ans, steps: [s1, s2] };
    }),
  };

  SB.register(pack);
})();
