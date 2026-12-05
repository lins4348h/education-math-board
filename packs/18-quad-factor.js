// 內容包：因式分解法解一元二次方程式 x² + bx + c = 0（有時先移項）
// （移項成一般式）→ 因式分解 → 求出兩個解。
// 誘答卡來自「移項沒有變號」「因式的正負號錯」「解的正負號錯（x − 3 = 0 卻寫 x = −3）」。
(function () {
  const { buildStep, makeWith, rnd, pick, num, sg, op, lin } = SB.tools;

  const pack = {
    id: 'quad-factor', grade: '八上', title: '因式分解法解一元二次方程式', unit: '一元二次方程式（因式分解法）',
    pitch: '先整理成「＝ 0」，再因式分解。兩個因式相乘等於 0，其中一個一定是 0。',
    kinds: { move_sign: '移項沒有變號', pair_sign: '因式的正負號錯', root_sign: '解的正負號錯' },
    stepLabels: { move: '整理成 ＝ 0', factor: '因式分解', solve: '求出兩個解' },
    make: makeWith('quad-factor', (rng) => {
      const r1 = pick(rng, [-1, 1]) * rnd(rng, 1, 9), r2 = pick(rng, [-1, 1]) * rnd(rng, 1, 9);
      if (r1 === r2 || r1 === -r2) return null;
      const b = -(r1 + r2), c = r1 * r2;
      if (Math.abs(c) > 60) return null;
      const std = lin([[1, 'x²'], [b, 'x'], [c, '']]);
      const moved = rng() < 0.5; // 題目寫成 x² + bx = −c
      const stem = moved ? `${lin([[1, 'x²'], [b, 'x']])} = ${num(-c)}` : `${std} = 0`;
      const steps = [];
      if (moved) {
        steps.push(buildStep({
          key: 'move', goal: '把右邊的數移到左邊，整理成「＝ 0」',
          line: [lin([[1, 'x²'], [b, 'x']]), { slot: 'k' }, '= 0'],
          cards: [{ key: 'kk', text: sg(c) }, { key: 'kw', text: sg(-c), trap: 'move_sign' }],
          accept: [{ k: 'kk' }],
          diagnose: [{ when: { k: 'kw' }, kind: 'move_sign', fb: `右邊的 ${num(-c)} 移到左邊要變號，變成 ${sg(c)}。` }],
          hints: ['因式分解法要先讓右邊是 0。', '移項要變號。', `放 ${sg(c)}。`],
        }, rng));
      }
      steps.push(buildStep({
        key: 'factor', goal: `因式分解：找兩個數，相乘是 ${num(c)}、相加是 ${num(b)}`,
        line: ['(x', { slot: 'p' }, ')(x', { slot: 'q' }, ') = 0'],
        cards: [
          { key: 'pp', text: sg(-r1) },
          { key: 'qq', text: sg(-r2) },
          { key: 'pw', text: sg(r1), trap: 'pair_sign' },
          { key: 'qw', text: sg(r2), trap: 'pair_sign' },
        ],
        accept: [{ p: 'pp', q: 'qq' }, { p: 'qq', q: 'pp' }],
        diagnose: [
          { when: { p: ['pw', 'qw'] }, kind: 'pair_sign', fb: `兩個數相乘要是 ${num(c)}、相加要是 ${num(b)}：是 ${num(-r1)} 和 ${num(-r2)}。` },
          { when: { q: ['pw', 'qw'] }, kind: 'pair_sign', fb: `兩個數相乘要是 ${num(c)}、相加要是 ${num(b)}：是 ${num(-r1)} 和 ${num(-r2)}。` },
        ],
        hints: [`${num(c)} 是${c < 0 ? '負的：兩個數一正一負' : '正的：兩個數同號'}。`, `相加要是 ${num(b)}。`, `其中一個是 ${sg(-r1)}。`],
      }, rng));
      steps.push(buildStep({
        key: 'solve', goal: '兩個因式相乘是 0，其中一個是 0：分別解出 x',
        line: ['x =', { slot: 'p' }, '或 x =', { slot: 'q' }],
        cards: [
          { key: 'pp', text: num(r1) },
          { key: 'qq', text: num(r2) },
          { key: 'pw', text: num(-r1), trap: 'root_sign' },
          { key: 'qw', text: num(-r2), trap: 'root_sign' },
        ],
        accept: [{ p: 'pp', q: 'qq' }, { p: 'qq', q: 'pp' }],
        diagnose: [
          { when: { p: ['pw', 'qw'] }, kind: 'root_sign', fb: `x ${op(-r1)} = 0，x = ${num(r1)}：數字移過去要變號。` },
          { when: { q: ['pw', 'qw'] }, kind: 'root_sign', fb: `x ${op(-r2)} = 0，x = ${num(r2)}：數字移過去要變號。` },
        ],
        hints: [`x ${op(-r1)} = 0 或 x ${op(-r2)} = 0。`, '數字移到右邊要變號。', `其中一個解是 x = ${num(r1)}。`],
      }, rng));
      return { stem: [stem], task: '解方程式', params: { r1, r2, moved }, answer: { x: r1, roots: [r1, r2] }, answerText: `x = ${num(r1)} 或 x = ${num(r2)}`, steps };
    }),
  };

  SB.register(pack);
})();
