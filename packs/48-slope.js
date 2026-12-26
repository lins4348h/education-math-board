// 內容包：兩點求斜率、平行與垂直（數B 第1冊 2-1）
// 斜率 m = (y₂ − y₁) ÷ (x₂ − x₁)；平行：斜率相等；垂直：斜率相乘 = −1（負倒數）。
// 誘答卡來自「分子分母放反」「相減順序不一致」「平行和垂直搞混」「只取倒數沒變號」「只變號沒取倒數」。
(function () {
  const { buildStep, makeWith, rnd, pick, nz, num, pn, gcd, fracText } = SB.tools;
  const Q = (n, d) => { const g = gcd(n, d) || 1; n /= g; d /= g; if (d < 0) { n = -n; d = -d; } return d === 1 ? num(n) : fracText(n, d); };
  const pt = (x, y) => `(${num(x)}, ${num(y)})`;

  const pack = {
    id: 'slope', grade: '數B 第1冊', title: '斜率、平行與垂直', unit: '2-1 斜率',
    pitch: '斜率 = y 的變化 ÷ x 的變化；平行斜率相等，垂直斜率相乘等於 −1。',
    kinds: {
      flip: '分子分母放反（x 的差除以 y 的差）', order: '相減的順序不一致', par_perp: '平行和垂直搞混',
      recip_only: '只取倒數沒變號', neg_only: '只變號沒取倒數',
    },
    stepLabels: { slope: '求斜率', rel: '平行或垂直' },
    make: makeWith('slope', (rng) => {
      const type = pick(rng, ['two', 'two', 'par', 'perp']);
      const x1 = rnd(rng, -6, 6), y1 = rnd(rng, -6, 6), dx = nz(rng, -6, 6), dy = nz(rng, -6, 6);
      if (Math.abs(dx) === Math.abs(dy)) return null;
      const x2 = x1 + dx, y2 = y1 + dy;
      const name = type === 'two' ? 'm' : 'm₁';
      const m1 = dy / dx, m = Q(dy, dx);
      const s1 = buildStep({
        key: 'slope', fallback: '分子放 y 坐標相減，分母放 x 坐標相減，最後一格放算出來的斜率。', orderFb: '卡片都選對了，只是位置要換：分子放 y 坐標相減，分母放 x 坐標相減，最後一格放算出來的斜率。',
        goal: `${name} = (y₂ − y₁) ÷ (x₂ − x₁)：上下都用 B 減 A`,
        line: [`${name} =`, { frac: [[{ slot: 'u' }], [{ slot: 'v' }]] }, '=', { slot: 'm' }],
        cards: [
          { key: 'uu', text: `${num(y2)} − ${pn(y1)}` }, { key: 'vv', text: `${num(x2)} − ${pn(x1)}` },
          { key: 'vo', text: `${num(x1)} − ${pn(x2)}`, trap: 'order' },
          { key: 'mm', text: m }, { key: 'mf', text: Q(dx, dy), trap: 'flip' },
        ],
        accept: [{ u: 'uu', v: 'vv', m: 'mm' }],
        diagnose: [
          { when: { u: 'vv', v: 'uu' }, kind: 'flip', fb: '斜率是 y 的變化除以 x 的變化：y 在上、x 在下。' },
          { when: { v: 'vo' }, kind: 'order', fb: '分子是 B 減 A，分母也要 B 減 A，順序要一致。' },
          { when: { m: 'mf' }, kind: 'flip', fb: '斜率是 y 的差除以 x 的差，不要倒過來。' },
        ],
        hints: ['斜率 = y 的差 ÷ x 的差。', `y 的差：${num(y2)} − ${pn(y1)} = ${num(dy)}；x 的差：${num(x2)} − ${pn(x1)} = ${num(dx)}。`, `${name} = ${m}。`],
      }, rng);
      if (type === 'two') {
        return { stem: [], story: `求通過 A${pt(x1, y1)}、B${pt(x2, y2)} 兩點的直線斜率。`, params: { type }, answer: { identity: true }, answerText: `斜率 = ${m}`, steps: [s1] };
      }
      const perp = type === 'perp', m2 = perp ? -dx / dy : m1;
      const cards = perp
        ? [{ key: 'ok', text: Q(-dx, dy) }, { key: 'ro', text: Q(dx, dy), trap: 'recip_only' }, { key: 'no', text: Q(-dy, dx), trap: 'neg_only' }, { key: 'pp', text: m, trap: 'par_perp' }]
        : [{ key: 'ok', text: m }, { key: 'pp', text: Q(-dx, dy), trap: 'par_perp' }, Math.abs(dx) !== Math.abs(dy) && { key: 'no', text: Q(-dy, dx), trap: 'neg_only' }];
      const s2 = buildStep({
        key: 'rel', goal: perp ? '垂直：m₁ × m₂ = −1，m₂ 是 m₁ 的負倒數' : '平行：斜率相等',
        line: perp ? ['m₁ × m₂ = −1，m₂ =', { slot: 's' }] : ['m₂ = m₁ =', { slot: 's' }],
        cards,
        accept: [{ s: 'ok' }],
        diagnose: [
          { when: { s: 'pp' }, kind: 'par_perp', fb: perp ? '垂直不是斜率相等；斜率相乘要等於 −1。' : '平行的兩條線斜率相等；負倒數是垂直。' },
          { when: { s: 'ro' }, kind: 'recip_only', fb: '倒數之後還要變號：相乘才會是 −1。' },
          { when: { s: 'no' }, kind: 'neg_only', fb: !perp ? '平行的兩條線斜率一樣，不用變號。' : '變號之後還要取倒數：相乘才會是 −1。' },
        ],
        hints: [perp ? '垂直：斜率相乘 = −1。' : '平行：斜率相同。', perp ? `m₂ = −1 ÷ (${m})。` : '不用變號，也不用取倒數。', `m₂ = ${perp ? Q(-dx, dy) : m}。`],
      }, rng);
      return {
        stem: [], story: `直線 L₁ 通過 A${pt(x1, y1)}、B${pt(x2, y2)}，直線 L₂ 與 L₁ ${perp ? '垂直' : '平行'}，求 L₂ 的斜率 m₂。`,
        params: { type }, answer: { identity: true, names: { 'm₁': m1, 'm₂': m2 } }, answerText: `m₂ = ${perp ? Q(-dx, dy) : m}`, steps: [s1, s2],
      };
    }),
  };

  SB.register(pack);
})();
