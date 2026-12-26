// 內容包：等差級數 和 = (首項 + 末項) × 項數 ÷ 2
// 題型一：1 + 4 + 7 + … + 58（先算項數）；題型二：已知首項、公差、項數（先算末項）。
// 誘答卡來自「項數少算 1」「加了 n 次公差」「忘了除以 2」。
(function () {
  const { buildStep, makeWith, rnd, pick, nz, num, pn } = SB.tools;

  const pack = {
    id: 'arith-sum', grade: '八下', title: '等差級數', unit: '數列與級數（等差級數）',
    pitch: '和 =（首項 + 末項）× 項數 ÷ 2。項數 =（末項 − 首項）÷ 公差 + 1，別忘了 + 1。',
    kinds: { order_ops: '沒有先乘後加', count_plus1: '項數少算 1（忘了 + 1）', n_not_minus1: '加了 n 次公差（應該是 n − 1 次）', no_half: '忘了除以 2' },
    stepLabels: { count: '算項數', last: '算末項', sum: '代入公式求和' },
    make: makeWith('arith-sum', (rng) => {
      const type = pick(rng, ['terms', 'given']);
      let a1, d, n, story, stem = [];
      const steps = [];
      if (type === 'terms') {
        a1 = rnd(rng, 1, 20); d = nz(rng, -9, 9); n = rnd(rng, 8, 30);
        const an0 = a1 + (n - 1) * d;
        if (an0 <= 0) return null;
        stem = [`${a1} + ${a1 + d} + ${a1 + 2 * d} + … + ${an0}`];
        steps.push(buildStep({
          key: 'count', goal: '項數 =（末項 − 首項）÷ 公差 + 1',
          line: [`項數 = (${an0} − ${a1}) ÷ ${pn(d)} + 1 =`, { slot: 'n' }],
          cards: [{ key: 'nm', text: String(n - 2), trap: 'count_plus1' }, { key: 'nn', text: String(n) }, { key: 'nw', text: String(n - 1), trap: 'count_plus1' }],
          accept: [{ n: 'nn' }],
          diagnose: [{ when: { n: 'nm' }, kind: 'count_plus1', fb: `間隔有 ${n - 1} 個，項數比間隔多 1，不是少 1。` }, { when: { n: 'nw' }, kind: 'count_plus1', fb: `(${an0} − ${a1}) ÷ ${pn(d)} = ${n - 1} 是「間隔」的個數，項數要再 + 1。` }],
          hints: [`公差是 ${a1 + d} − ${a1} = ${num(d)}。`, `(${an0} − ${a1}) ÷ ${pn(d)} = ${n - 1}。`, `再 + 1，項數是 ${n}。`],
        }, rng));
      } else {
        a1 = rnd(rng, -10, 10); d = nz(rng, -6, 6); n = rnd(rng, 8, 25);
        story = `一個等差級數的首項是 ${num(a1)}、公差是 ${num(d)}，求前 ${n} 項的和。`;
        const an0 = a1 + (n - 1) * d;
        steps.push(buildStep({
          key: 'last', goal: `先算末項（第 ${n} 項）= 首項 + (${n} − 1) × 公差`,
          line: [`第 ${n} 項 = ${num(a1)} + ${n - 1} × ${pn(d)} =`, { slot: 'v' }],
          cards: [(a1 + n - 1) * d !== an0 && (a1 + n - 1) * d !== a1 + n * d && { key: 'vo', text: num((a1 + n - 1) * d), trap: 'order_ops' }, { key: 'vv', text: num(an0) }, { key: 'vn', text: num(a1 + n * d), trap: 'n_not_minus1' }],
          accept: [{ v: 'vv' }],
          diagnose: [{ when: { v: 'vo' }, kind: 'order_ops', fb: `先乘後加：先算 ${n - 1} × ${pn(d)} = ${num((n - 1) * d)}，再加 ${num(a1)}。` }, { when: { v: 'vn' }, kind: 'n_not_minus1', fb: `第 ${n} 項是首項加 ${n - 1} 次公差，不是 ${n} 次。` }],
          hints: ['先乘再加。', `${n - 1} × ${pn(d)} = ${num((n - 1) * d)}。`, `末項是 ${num(an0)}。`],
        }, rng));
      }
      const an = a1 + (n - 1) * d, S = (a1 + an) * n / 2;
      steps.push(buildStep({
        key: 'sum', fallback: '分子的空格放項數，最後一格放算出來的和。', orderFb: '卡片都選對了，只是位置要換：分子的空格放項數，最後一格放算出來的和。',
        goal: '和 =（首項 + 末項）× 項數 ÷ 2',
        line: ['和 =', { frac: [[`(${num(a1)} + ${pn(an)}) ×`, { slot: 'n' }], ['2']] }, '=', { slot: 's' }],
        cards: [
          { key: 'nn', text: String(n) }, { key: 'nw', text: String(n - 1), trap: 'count_plus1' },
          { key: 'ss', text: num(S) }, { key: 'sw', text: num(2 * S), trap: 'no_half' },
        ],
        accept: [{ n: 'nn', s: 'ss' }],
        diagnose: [
          { when: { n: 'nw' }, kind: 'count_plus1', fb: `一共有 ${n} 項。` },
          { when: { s: 'sw' }, kind: 'no_half', fb: `(${num(a1)} + ${pn(an)}) × ${n} = ${num(2 * S)}，還要除以 2。` },
        ],
        hints: [`首項 + 末項 = ${num(a1 + an)}。`, `${num(a1 + an)} × ${n} = ${num(2 * S)}。`, `再除以 2，和是 ${num(S)}。`],
      }, rng));
      return { stem, task: '求和', story, params: { type, a1, d, n }, answer: { identity: true }, answerText: `和是 ${num(S)}`, steps };
    }),
  };

  SB.register(pack);
})();
