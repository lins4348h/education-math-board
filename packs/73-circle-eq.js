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
    kinds: { sign: '圓心的正負號錯', not_half: '配方補的數沒有先取一半', sq_sign: '完全平方的正負號錯', move_sign: '常數移項沒變號', no_add: '配方補的數沒加到右邊', no_sq: '右邊忘了平方', no_root: '半徑忘了開根號' },
    stepLabels: { sq: '寫成標準式', cx: 'x 配方', cy: 'y 配方', rhs: '整理右邊', cr: '圓心與半徑' },
    make: makeWith('circle-eq', (rng) => {
      const type = pick(rng, ['gen', 'gen', 'std']);
      const h = nz(rng, -6, 6), k = nz(rng, -6, 6), r = rnd(rng, 2, 7), F = h * h + k * k - r * r;
      const pts = [[h + r, k], [h - r, k], [h, k + r], [h, k - r]];
      const std = `${SQ('x', h)} + ${SQ('y', k)}`, bad = `${SQ('x', -h)} + ${SQ('y', -k)}`;
      if (type === 'std') {
        const s1 = buildStep({
          key: 'sq', fallback: '左邊放含 x、y 的平方式，右邊放半徑的平方。', orderFb: '卡片都選對了，只是位置要換：左邊放含 x、y 的平方式，右邊放半徑的平方。',
        goal: '標準式：(x − 圓心的 x)² + (y − 圓心的 y)² = 半徑²',
          line: [{ slot: 'u' }, '=', { slot: 'v' }],
          cards: [{ key: 'uu', text: std }, { key: 'ux', text: bad, trap: 'sign' }, { key: 'vv', text: String(r * r) }, { key: 'vr', text: String(r), trap: 'no_sq' }],
          accept: [{ u: 'uu', v: 'vv' }, { u: 'vv', v: 'uu' }],
          diagnose: [
            { when: { u: 'ux' }, kind: 'sign', fb: `圓心 ${P(h, k)}，括號裡是減掉它：${SQ('x', h)}。` },
            { when: { v: 'vr' }, kind: 'no_sq', fb: `右邊是半徑的平方：${r}² = ${r * r}。` },
          ],
          hints: ['(x − h)² + (y − k)² = r²。', `h = ${num(h)}、k = ${num(k)}、r² = ${r * r}。`, `${std} = ${r * r}。`],
        }, rng);
        return { stem: [], story: `寫出圓心 ${P(h, k)}、半徑 ${r} 的圓方程式（標準式）。`, params: { type }, answer: { points: pts }, answerText: `${std} = ${r * r}`, steps: [s1] };
      }
      if (!F) return null; // 沒有常數項就沒有「移項」可練
      // 一般式：x 配方 → y 配方 → 整理右邊 → 圓心與半徑
      const half = (key, v, t) => buildStep({
        key, fallback: '前一格放要補的數，後一格放括號裡的數（帶正負號）。', orderFb: '卡片都選對了，只是位置要換：前一格放要補的數，後一格放括號裡的數（帶正負號）。',
        goal: `${v} 的部分配方：補上「${v} 的係數一半」的平方`,
        line: [`${lin([[1, v + '²'], [-2 * t, v]])} +`, { slot: 'n' }, `= (${v}`, { slot: 's' }, ')²'],
        cards: [
          { key: 'nn', text: String(t * t) }, { key: 'nx', text: String(4 * t * t), trap: 'not_half' },
          { key: 'ss', text: op(-t) }, { key: 'sx', text: op(t), trap: 'sq_sign' },
        ],
        accept: [{ n: 'nn', s: 'ss' }],
        diagnose: [
          { when: { n: 'nx' }, kind: 'not_half', fb: `${v} 的係數是 ${num(-2 * t)}，要先取一半（${num(-t)}）再平方，得 ${t * t}。` },
          { when: { s: 'sx' }, kind: 'sq_sign', fb: `括號裡的正負號和 ${num(-2 * t)}${v} 一樣。` },
        ],
        hints: [`${v} 的係數是 ${num(-2 * t)}，取一半。`, `一半是 ${num(-t)}，平方是 ${t * t}。`, `${lin([[1, v + '²'], [-2 * t, v]])} + ${t * t} = ${SQ(v, t)}。`],
      }, rng);
      const s1 = half('cx', 'x', h), sY = half('cy', 'y', k);
      const sR = buildStep({
        key: 'rhs', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: `常數 ${num(F)} 移到右邊；左邊補了 ${h * h} 和 ${k * k}，右邊也要加`,
        line: [`${std} =`, { slot: 'u' }, '=', { slot: 'v' }],
        cards: [
          { key: 'uu', text: `${num(-F)} + ${h * h} + ${k * k}` }, { key: 'un', text: `${num(-F)} + ${h * h}`, trap: 'no_add' },
          { key: 'um', text: `${num(F)} + ${h * h} + ${k * k}`, trap: 'move_sign' },
          { key: 'vv', text: String(r * r) }, { key: 'vn', text: num(-F), trap: 'no_add' },
        ],
        accept: [{ u: 'uu', v: 'vv' }],
        diagnose: [
          { when: { u: 'un' }, kind: 'no_add', fb: `y 配方補的 ${k * k}，右邊也要加。` },
          { when: { u: 'um' }, kind: 'move_sign', fb: `${num(F)} 移到右邊要變號，變成 ${num(-F)}。` },
          { when: { v: 'vn' }, kind: 'no_add', fb: `左邊補了 ${h * h} 和 ${k * k}，右邊也要加。` },
        ],
        hints: ['左邊加多少，右邊就要加多少。', `${num(-F)} + ${h * h} + ${k * k}。`, `= ${r * r}。`],
      }, rng);
      const s2 = buildStep({
        key: 'cr', fallback: '前一格放圓心坐標，後一格放半徑。', orderFb: '卡片都選對了，只是位置要換：前一格放圓心坐標，後一格放半徑。',
        goal: '從標準式讀出圓心和半徑',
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
      return { stem: [], story: `圓 ${eq} = 0，求圓心和半徑。`, params: { type }, answer: { points: pts }, answerText: `圓心 ${P(h, k)}，半徑 ${r}`, steps: [s1, sY, sR, s2] };
    }),
  };

  SB.register(pack);
})();
