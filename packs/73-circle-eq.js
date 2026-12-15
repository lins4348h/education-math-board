// 內容包：圓方程式（數B 第2冊 4-1）
// 標準式 (x − h)² + (y − k)² = r²：圓心 (h, k)、半徑 r。一般式 x² + y² + Dx + Ey + F = 0 配方化成標準式。
// 誘答卡來自「圓心的正負號」「配方補的數沒加到右邊」「右邊忘了平方（或忘了開根號）」。
(function () {
  const { buildStep, makeWith, rnd, pick, nz, num, op, lin } = SB.tools;
  const P = (x, y) => `(${num(x)}, ${num(y)})`;
  const SQ = (v, h) => (h === 0 ? `${v}²` : `(${v} ${op(-h)})²`);

  const pack = {
    id: 'circle-eq', grade: '數B 第2冊', title: '圓方程式', unit: '4-1 圓方程式',
    pitch: '(x − h)² + (y − k)² = r²：圓心是 (h, k)（正負號相反）、右邊是半徑的平方；一般式先配方。',
    kinds: { sign: '圓心的正負號錯', no_add: '配方補的數沒加到右邊', no_sq: '右邊忘了平方', no_root: '半徑忘了開根號' },
    stepLabels: { sq: '配方（標準式）', cr: '圓心與半徑' },
    make: makeWith('circle-eq', (rng) => {
      const type = pick(rng, ['gen', 'gen', 'std']);
      const h = nz(rng, -6, 6), k = nz(rng, -6, 6), r = rnd(rng, 2, 7), F = h * h + k * k - r * r;
      const pts = [[h + r, k], [h - r, k], [h, k + r], [h, k - r]];
      const std = `${SQ('x', h)} + ${SQ('y', k)}`, bad = `${SQ('x', -h)} + ${SQ('y', -k)}`;
      const s1 = buildStep({
        key: 'sq', goal: type === 'gen' ? `x 配方：x² ${op(-2 * h)}x 補上 ${h * h}；y 配方：y² ${op(-2 * k)}y 補上 ${k * k}；兩邊都要加` : '標準式：(x − 圓心的 x)² + (y − 圓心的 y)² = 半徑²',
        line: [{ slot: 'u' }, '=', { slot: 'v' }],
        cards: [
          { key: 'uu', text: std }, { key: 'ux', text: bad, trap: 'sign' }, { key: 'vv', text: String(r * r) },
          type === 'gen' ? { key: 'vn', text: num(-F), trap: 'no_add' } : { key: 'vr', text: String(r), trap: 'no_sq' },
        ],
        accept: [{ u: 'uu', v: 'vv' }],
        diagnose: [
          { when: { u: 'ux' }, kind: 'sign', fb: `圓心 ${P(h, k)}，括號裡是減掉它：${SQ('x', h)}。` },
          { when: { v: 'vn' }, kind: 'no_add', fb: `左邊補了 ${h * h} 和 ${k * k}，右邊也要加：${num(-F)} + ${h * h} + ${k * k} = ${r * r}。` },
          { when: { v: 'vr' }, kind: 'no_sq', fb: `右邊是半徑的平方：${r}² = ${r * r}。` },
        ],
        hints: type === 'gen'
          ? ['把 x 的項、y 的項分別配方。', `${SQ('x', h)} = x² ${op(-2 * h)}x + ${h * h}。`, `${std} = ${r * r}。`]
          : ['(x − h)² + (y − k)² = r²。', `h = ${num(h)}、k = ${num(k)}、r² = ${r * r}。`, `${std} = ${r * r}。`],
      }, rng);
      if (type === 'std') return { stem: [], story: `寫出圓心 ${P(h, k)}、半徑 ${r} 的圓方程式（標準式）。`, params: { type }, answer: { points: pts }, answerText: `${std} = ${r * r}`, steps: [s1] };
      const s2 = buildStep({
        key: 'cr', goal: '從標準式讀出圓心和半徑',
        line: ['圓心', { slot: 'c' }, '，半徑', { slot: 'r' }],
        cards: [{ key: 'cc', text: P(h, k) }, { key: 'cx', text: P(-h, -k), trap: 'sign' }, { key: 'rr', text: String(r) }, { key: 'rx', text: String(r * r), trap: 'no_root' }],
        accept: [{ c: 'cc', r: 'rr' }],
        diagnose: [
          { when: { c: 'cx' }, kind: 'sign', fb: `${SQ('x', h)}：圓心的 x 是 ${num(h)}，正負號跟括號裡相反。` },
          { when: { r: 'rx' }, kind: 'no_root', fb: `${r * r} 是半徑的平方，半徑是 √${r * r} = ${r}。` },
        ],
        hints: ['(x − h)² + (y − k)² = r²。', `圓心 ${P(h, k)}。`, `半徑 √${r * r} = ${r}。`],
      }, rng);
      const eq = lin([[1, 'x²'], [1, 'y²'], [-2 * h, 'x'], [-2 * k, 'y'], [F, '']]);
      return { stem: [], story: `圓 ${eq} = 0，求圓心和半徑。`, params: { type }, answer: { points: pts }, answerText: `圓心 ${P(h, k)}，半徑 ${r}`, steps: [s1, s2] };
    }),
  };

  SB.register(pack);
})();
