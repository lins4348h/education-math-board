// 內容包：配方法解一元二次方程式 x² + 2hx + c = 0（解是 −h ± s，都是整數）
// 常數移到右邊 → 兩邊加上（一次項係數的一半）² → 寫成完全平方 → 開平方 → 求出兩個解。
// 誘答卡來自「移項沒有變號」「沒有除以 2」「一半沒有平方」「只有一邊加」「完全平方的正負號錯」「沒有開平方」。
(function () {
  const { buildStep, makeWith, rnd, pick, num, sg, op, lin } = SB.tools;

  const pack = {
    id: 'quad-complete', grade: '八上', title: '配方法', unit: '一元二次方程式（配方法）',
    pitch: '常數移到右邊，兩邊同加「x 的係數一半的平方」，左邊就變成完全平方，再開平方。',
    kinds: { half_not_root: '開根號當成除以 2',
      move_sign: '移項沒有變號', not_half: '沒有除以 2', not_squared: '一半沒有平方', one_side: '只有一邊加',
      square_sign: '完全平方的正負號錯', no_sqrt: '沒有開平方',
    },
    stepLabels: { move: '常數移到右邊', add: '兩邊加上一半的平方', square: '寫成完全平方', root: '開平方', solve: '求出兩個解' },
    make: makeWith('quad-complete', (rng) => {
      const h = pick(rng, [-1, 1]) * rnd(rng, 1, 6), s = rnd(rng, 1, 8);
      if (s === Math.abs(h)) return null;
      const b = 2 * h, c = h * h - s * s, H = h * h, S = s * s;
      const r1 = -h + s, r2 = -h - s;
      const lhs = lin([[1, 'x²'], [b, 'x']]);
      const stem = `${lin([[1, 'x²'], [b, 'x'], [c, '']])} = 0`;

      const s1 = buildStep({
        key: 'move', goal: '常數移到右邊，移過去要變號',
        line: [`${lhs} =`, { slot: 'k' }],
        cards: [{ key: 'kk', text: num(-c) }, { key: 'kw', text: num(c), trap: 'move_sign' }],
        accept: [{ k: 'kk' }],
        diagnose: [{ when: { k: 'kw' }, kind: 'move_sign', fb: `左邊的 ${sg(c)} 移到右邊要變號，變成 ${num(-c)}。` }],
        hints: ['把常數項移到等號右邊。', '移過去要變號。', `放 ${num(-c)}。`],
      }, rng);

      const s2 = buildStep({
        key: 'add', fallback: '左邊放要補的數，右邊放加完之後的結果。', orderFb: '卡片都選對了，只是位置要換：左邊放要補的數，右邊放加完之後的結果。',
        goal: `兩邊同加上（${Math.abs(b)} 的一半）²`,
        line: [`${lhs} +`, { slot: 'u' }, '=', { slot: 'v' }],
        cards: [
          { key: 'uu', text: String(H) },
          { key: 'vv', text: num(S) },
          { key: 'ub', text: String(b * b), trap: 'not_half' },
          Math.abs(h) !== H && { key: 'uh', text: String(Math.abs(h)), trap: 'not_squared' },
          { key: 'vo', text: num(-c), trap: 'one_side' },
        ],
        accept: [{ u: 'uu', v: 'vv' }],
        diagnose: [
          { when: { u: 'ub' }, kind: 'not_half', fb: `要先取 ${Math.abs(b)} 的一半：${Math.abs(b)} ÷ 2 = ${Math.abs(h)}，再平方是 ${H}。` },
          { when: { u: 'uh' }, kind: 'not_squared', fb: `一半是 ${Math.abs(h)}，還要平方：${Math.abs(h)}² = ${H}。` },
          { when: { v: 'vo' }, kind: 'one_side', fb: `等號兩邊要同時加 ${H}：${num(-c)} + ${H} = ${S}。` },
        ],
        hints: [`x 的係數是 ${num(b)}，取一半再平方。`, `${Math.abs(b)} ÷ 2 = ${Math.abs(h)}，${Math.abs(h)}² = ${H}；兩邊都要加。`, `左邊加 ${H}。`],
      }, rng);

      const s3 = buildStep({
        key: 'square', goal: '左邊寫成完全平方',
        line: ['(x', { slot: 'p' }, `)² = ${S}`],
        cards: [
          { key: 'pp', text: sg(h) },
          { key: 'pw', text: sg(-h), trap: 'square_sign' },
          { key: 'pb', text: sg(b), trap: 'not_half' },
        ],
        accept: [{ p: 'pp' }],
        diagnose: [
          { when: { p: 'pw' }, kind: 'square_sign', fb: `x 的係數是 ${num(b)}，${h < 0 ? '負' : '正'}的，所以是 (x ${op(h)})²。` },
          { when: { p: 'pb' }, kind: 'not_half', fb: `括號裡是係數的一半：${num(b)} ÷ 2 = ${num(h)}。` },
        ],
        hints: [`${lhs} + ${H} 是完全平方。`, `括號裡放 x 的係數的一半：${num(b)} ÷ 2。`, `是 (x ${op(h)})²。`],
      }, rng);

      const s4 = buildStep({
        key: 'root', goal: `開平方：平方是 ${S} 的數有兩個，一正一負`,
        line: [`x ${op(h)} = ±`, { slot: 'r' }],
        cards: [S % 2 === 0 && S / 2 !== s && { key: 'rh', text: String(S / 2), trap: 'half_not_root' }, { key: 'rr', text: String(s) }, { key: 'rw', text: String(S), trap: 'no_sqrt' }],
        accept: [{ r: 'rr' }],
        diagnose: [{ when: { r: 'rh' }, kind: 'half_not_root', fb: `開平方不是除以 2：要找自己乘自己等於 ${S} 的數。` }, { when: { r: 'rw' }, kind: 'no_sqrt', fb: `要開平方：${s}² = ${S}，所以是 ±${s}。` }],
        hints: [`哪個數的平方是 ${S}？`, `${s} × ${s} = ${S}。`, `放 ${s}。`],
      }, rng);

      const s5 = buildStep({
        key: 'solve', goal: `分成兩個式子：x ${op(h)} = ${s} 或 x ${op(h)} = −${s}`,
        line: ['x =', { slot: 'p' }, '或 x =', { slot: 'q' }],
        cards: [
          { key: 'pp', text: num(r1) },
          { key: 'qq', text: num(r2) },
          { key: 'pw', text: num(h + s), trap: 'move_sign' },
          { key: 'qw', text: num(h - s), trap: 'move_sign' },
        ],
        accept: [{ p: 'pp', q: 'qq' }, { p: 'qq', q: 'pp' }],
        diagnose: [
          { when: { p: ['pw', 'qw'] }, kind: 'move_sign', fb: `x ${op(h)} = ±${s}，${sg(h)} 移到右邊要變號：x = ${num(-h)} ± ${s}。` },
          { when: { q: ['pw', 'qw'] }, kind: 'move_sign', fb: `x ${op(h)} = ±${s}，${sg(h)} 移到右邊要變號：x = ${num(-h)} ± ${s}。` },
        ],
        hints: [`x = ${num(-h)} + ${s} 或 x = ${num(-h)} − ${s}。`, `${sg(h)} 移到右邊變成 ${sg(-h)}。`, `其中一個解是 x = ${num(r1)}。`],
      }, rng);

      return { stem: [stem], task: '用配方法解', params: { h, s }, answer: { x: r1, roots: [r1, r2] }, answerText: `x = ${num(r1)} 或 x = ${num(r2)}`, steps: [s1, s2, s3, s4, s5] };
    }),
  };

  SB.register(pack);
})();
