// 內容包：點斜式、兩點式、斜截式（數B 第1冊 2-2）
// 過 (x₁, y₁)、斜率 m：y − y₁ = m(x − x₁)；整理成斜截式 y = mx + b。
// 誘答卡來自「點代進去正負號錯」「斜率分子分母放反」「移項沒變號」「乘開只乘第一項」。
(function () {
  const { buildStep, makeWith, rnd, pick, nz, num, pn, lin } = SB.tools;
  const pt = (x, y) => `(${num(x)}, ${num(y)})`;
  const ys = (y0) => (y0 ? `y ${y0 > 0 ? '−' : '+'} ${Math.abs(y0)}` : 'y');
  const xs = (m, x0) => { const inner = x0 ? `(x ${x0 > 0 ? '−' : '+'} ${Math.abs(x0)})` : 'x'; return m === 1 ? inner : m === -1 ? `−${inner}` : `${num(m)}${inner}`; };

  const pack = {
    id: 'line-eq', grade: '數B 第1冊', title: '點斜式與斜截式', unit: '2-2 直線方程式',
    pitch: '過一點、知道斜率：先寫 y − y₁ = m(x − x₁)，再整理成 y = mx + b。',
    kinds: { flip: '斜率的分子分母放反', order: '相減的順序不一致', pt_sign: '點代進去正負號錯', move_sign: '移項沒變號', dist: '乘開只乘第一項' },
    stepLabels: { slope: '求斜率', ps: '點斜式', si: '整理成斜截式' },
    make: makeWith('line-eq', (rng) => {
      const type = pick(rng, ['ps', 'two']);
      const x1 = nz(rng, -5, 5), y1 = nz(rng, -6, 6), m = nz(rng, -4, 4);
      if (x1 === y1) return null;
      const b = y1 - m * x1;
      const points = [[0, b], [1, m + b], [2, 2 * m + b]];
      const steps = [];
      let story;
      if (type === 'two') {
        const dx = pick(rng, [1, 2, -1, -2]), x2 = x1 + dx, y2 = y1 + m * dx;
        if (Math.abs(m) === 1) return null; // 斜率 ±1 時分子分母對調還是一樣，誘答會變成對的
        steps.push(buildStep({
          key: 'slope', fallback: '分子放 y 坐標相減，分母放 x 坐標相減，最後一格放算出來的斜率。', orderFb: '卡片都選對了，只是位置要換：分子放 y 坐標相減，分母放 x 坐標相減，最後一格放算出來的斜率。',
        goal: '先用兩點求斜率',
          line: ['m =', { frac: [[{ slot: 'u' }], [{ slot: 'v' }]] }, '=', { slot: 'm' }],
          cards: [
            { key: 'uu', text: `${num(y2)} − ${pn(y1)}` }, { key: 'vv', text: `${num(x2)} − ${pn(x1)}` },
            { key: 'vo', text: `${num(x1)} − ${pn(x2)}`, trap: 'order' },
            { key: 'mm', text: num(m) }, m * dx * dx !== m && { key: 'mf', text: `[frac:${Math.abs(dx)}|${Math.abs(m * dx)}]`.replace(/^/, m < 0 ? '−' : ''), trap: 'flip' },
          ],
          accept: [{ u: 'uu', v: 'vv', m: 'mm' }],
          diagnose: [
            { when: { u: 'vv', v: 'uu' }, kind: 'flip', fb: '斜率是 y 的差除以 x 的差。' },
            { when: { m: 'mf' }, kind: 'flip', fb: '斜率是 y 的差除以 x 的差，不要倒過來。' },
            { when: { v: 'vo' }, kind: 'order', fb: '分子是 B 減 A，分母也要 B 減 A，順序要一致。' },
          ],
          hints: ['斜率 = y 的差 ÷ x 的差。', `${num(m * dx)} ÷ ${pn(dx)}。`, `m = ${num(m)}。`],
        }, rng));
        story = `求通過 A${pt(x1, y1)}、B${pt(x2, y2)} 兩點的直線方程式，並寫成 y = mx + b 的形式。`;
      } else {
        story = `求通過點 ${pt(x1, y1)}、斜率為 ${num(m)} 的直線方程式，並寫成 y = mx + b 的形式。`;
      }
      steps.push(buildStep({
        key: 'ps', fallback: '左邊放「y 減去點的 y 坐標」，右邊放「斜率乘（x 減去點的 x 坐標）」。', orderFb: '卡片都選對了，只是位置要換：左邊放「y 減去點的 y 坐標」，右邊放「斜率乘（x 減去點的 x 坐標）」。',
        goal: `點斜式：y − y₁ = m(x − x₁)，用點 ${pt(x1, y1)}`,
        line: [{ slot: 'L' }, '=', { slot: 'R' }],
        cards: [
          { key: 'LL', text: ys(y1) }, { key: 'RR', text: xs(m, x1) },
          { key: 'Ls', text: ys(-y1), trap: 'pt_sign' }, { key: 'Rs', text: xs(m, -x1), trap: 'pt_sign' },
        ],
        accept: [{ L: 'LL', R: 'RR' }, { L: 'RR', R: 'LL' }],
        diagnose: [
          { when: { L: 'Ls' }, kind: 'pt_sign', fb: `是 y − (${num(y1)})：減去 y 坐標，${y1 < 0 ? '減負數變成加' : '寫成減'}。` },
          { when: { R: 'Rs' }, kind: 'pt_sign', fb: `是 x − (${num(x1)})：減去 x 坐標，${x1 < 0 ? '減負數變成加' : '寫成減'}。` },
        ],
        hints: ['點斜式：y − y₁ = m(x − x₁)。', `y₁ = ${num(y1)}，x₁ = ${num(x1)}。`, `${ys(y1)} = ${xs(m, x1)}。`],
      }, rng));
      const wrongMove = lin([[m, 'x'], [-m * x1 - y1, '']]), wrongDist = lin([[m, 'x'], [-x1 + y1, '']]);
      steps.push(buildStep({
        key: 'si', goal: '乘開，再把常數移到右邊',
        line: ['y =', { slot: 's' }],
        cards: [
          { key: 'ok', text: lin([[m, 'x'], [b, '']]) },
          y1 && { key: 'mv', text: wrongMove, trap: 'move_sign' },
          Math.abs(m) !== 1 && { key: 'ds', text: wrongDist, trap: 'dist' },
        ],
        accept: [{ s: 'ok' }],
        diagnose: [
          { when: { s: 'mv' }, kind: 'move_sign', fb: `${ys(y1)} 的 ${num(-y1)} 移到右邊要變號。` },
          { when: { s: 'ds' }, kind: 'dist', fb: `${num(m)} 要乘括號裡的每一項：${num(m)} × ${pn(-x1)} = ${num(-m * x1)}。` },
        ],
        hints: [`先乘開：${xs(m, x1)} = ${lin([[m, 'x'], [-m * x1, '']])}。`, `再把 ${num(-y1)} 移到右邊（變號）。`, `y = ${lin([[m, 'x'], [b, '']])}。`],
      }, rng));
      return { stem: [], story, params: { type }, answer: { points }, answerText: `y = ${lin([[m, 'x'], [b, '']])}`, steps };
    }),
  };

  SB.register(pack);
})();
