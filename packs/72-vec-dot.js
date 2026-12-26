// 內容包：向量的內積（數B 第2冊 3-3）
// a⃗ · b⃗ = x₁x₂ + y₁y₂（是一個數）；cos θ = [frac:a⃗ · b⃗|(|a⃗||b⃗|)]；垂直 ⇔ a⃗ · b⃗ = 0。
// 誘答卡來自「x 乘 y 交叉乘」「cos 的正負號」「移項沒變號」。
(function () {
  const { buildStep, makeWith, rnd, pick, nz, num, pn } = SB.tools;
  const P = (x, y) => `(${num(x)}, ${num(y)})`;
  const SQF = (m) => { let k = 1; for (let p = 2; p * p <= m; p++) while (m % (p * p) === 0) { m /= p * p; k *= p; } return [k, m]; };
  const RT = (N) => { const [k, m] = SQF(N); return m === 1 ? String(k) : `${k === 1 ? '' : k}√${m}`; };
  const SG = (n) => `${n < 0 ? '−' : '+'} ${Math.abs(n)}`;
  const dotT = (a, b) => `${num(a[0])} × ${pn(b[0])} ${SG(a[1])} × ${pn(b[1])}`;
  const crossT = (a, b) => `${num(a[0])} × ${pn(b[1])} ${SG(a[1])} × ${pn(b[0])}`;
  const rot = (v, r) => [[v[0], v[1]], [-v[1], v[0]], [-v[0], -v[1]], [v[1], -v[0]]][r];

  const pack = {
    id: 'vec-dot', grade: '數B 第2冊', title: '向量的內積', unit: '3-3 向量的內積',
    pitch: '內積 = x 乘 x 加 y 乘 y，算出來是一個數；cos θ = 內積 ÷ 兩個長度相乘；垂直時內積是 0。',
    kinds: { angle_mix: '特別角的值記錯', cross: 'x 和 y 交叉相乘', sign: 'cos 的正負號（銳角、鈍角）錯', no_root: '長度忘了開根號', move_sign: '移項沒變號' },
    stepLabels: { dot: '算內積', len: '算長度', cos: '求 cos θ', ang: '求夾角', perp: '內積 = 0' },
    make: makeWith('vec-dot', (rng) => {
      const type = pick(rng, ['dot', 'angle', 'perp']);
      if (type === 'dot') {
        const a = [nz(rng, -6, 6), nz(rng, -6, 6)], b = [nz(rng, -6, 6), nz(rng, -6, 6)];
        const d = a[0] * b[0] + a[1] * b[1], dx = a[0] * b[1] + a[1] * b[0];
        if (d === dx) return null;
        const s1 = buildStep({
          key: 'dot', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: 'x 分量乘 x 分量、y 分量乘 y 分量，再相加',
          line: ['a⃗ · b⃗ =', { slot: 'u' }, '=', { slot: 'v' }],
          cards: [{ key: 'uu', text: dotT(a, b) }, { key: 'ux', text: crossT(a, b), trap: 'cross' }, { key: 'vv', text: num(d) }, { key: 'vx', text: num(dx), trap: 'cross' }],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { u: 'ux' }, kind: 'cross', fb: 'x 配 x、y 配 y，不是交叉乘。' },
            { when: { v: 'vx' }, kind: 'cross', fb: `${dotT(a, b)} = ${num(d)}。` },
          ],
          hints: ['a⃗ · b⃗ = x₁x₂ + y₁y₂。', `${dotT(a, b)}。`, `= ${num(d)}。`],
        }, rng);
        return { stem: [], story: `a⃗ = ${P(...a)}、b⃗ = ${P(...b)}，求 a⃗ · b⃗。`, params: { type }, answer: { identity: true }, answerText: num(d), steps: [s1] };
      }
      if (type === 'angle') {
        const [u, v, th] = pick(rng, [[[1, 0], [1, 1], 45], [[2, 1], [3, -1], 45], [[1, 2], [3, 1], 45], [[1, 3], [2, 1], 45], [[1, 0], [-1, 1], 135], [[3, 1], [1, 2], 45], [[1, 2], [-3, -1], 135], [[2, 1], [-3, 1], 135]]);
        const r = rnd(rng, 0, 3), m = rnd(rng, 1, 2), n = rnd(rng, 1, 2), a = rot(u, r).map((t) => t * m), b = rot(v, r).map((t) => t * n);
        const d = a[0] * b[0] + a[1] * b[1], dx = a[0] * b[1] + a[1] * b[0], A2 = a[0] ** 2 + a[1] ** 2, B2 = b[0] ** 2 + b[1] ** 2;
        if (d === dx) return null;
        const s1 = buildStep({
          key: 'dot', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: '先算內積',
          line: ['a⃗ · b⃗ =', { slot: 'u' }, '=', { slot: 'v' }],
          cards: [{ key: 'uu', text: dotT(a, b) }, { key: 'ux', text: crossT(a, b), trap: 'cross' }, { key: 'vv', text: num(d) }],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [{ when: { u: 'ux' }, kind: 'cross', fb: 'x 配 x、y 配 y。' }],
          hints: ['x₁x₂ + y₁y₂。', `${dotT(a, b)}。`, `= ${num(d)}。`],
        }, rng);
        const cv = th === 45 ? '[frac:√2|2]' : '−[frac:√2|2]', cx = th === 45 ? '−[frac:√2|2]' : '[frac:√2|2]';
        const La = RT(A2), Lb = RT(B2), SS = (w) => `√(${pn(w[0])}² + ${pn(w[1])}²)`;
        const ta = ![La, Lb].includes(String(A2)), tb = ![La, Lb].includes(String(B2)) && A2 !== B2;
        const sL = buildStep({
          key: 'len', fallback: '上面放 a⃗ 的長度，下面放 b⃗ 的長度。', orderFb: '卡片都選對了，只是位置要換：上面放 a⃗ 的長度，下面放 b⃗ 的長度。',
        goal: '算兩個向量的長度，根號要化簡',
          line: [`|a⃗| = ${SS(a)} =`, { slot: 'a' }, { br: true }, `|b⃗| = ${SS(b)} =`, { slot: 'b' }],
          cards: [{ key: 'aa', text: La }, { key: 'bb', text: Lb }, ta && { key: 'ax', text: String(A2), trap: 'no_root' }, tb && { key: 'bx', text: String(B2), trap: 'no_root' }],
          accept: [{ a: 'aa', b: 'bb' }],
          diagnose: [
            { when: { a: 'ax' }, kind: 'no_root', fb: `${A2} 是長度的平方，還要開根號。` },
            { when: { b: 'bx' }, kind: 'no_root', fb: `${B2} 是長度的平方，還要開根號。` },
          ],
          hints: ['長度 = √(x² + y²)。', `平方相加：a⃗ 是 ${A2}，b⃗ 是 ${B2}，再各自開根號。`, `|a⃗| = ${La}，|b⃗| = ${Lb}。`],
        }, rng);
        if (!sL) return null;
        const s2 = buildStep({
          key: 'cos', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: 'cos θ = 內積 ÷ 兩個長度相乘',
          line: ['cos θ =', { slot: 'u' }, '=', { slot: 'v' }],
          cards: [{ key: 'uu', text: `[frac:${num(d)}|${La} × ${Lb}]` }, { key: 'ux', text: `[frac:${num(d)}|${A2} × ${B2}]`, trap: 'no_root' }, { key: 'vv', text: cv }, { key: 'vx', text: cx, trap: 'sign' }],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [{ when: { u: 'ux' }, kind: 'no_root', fb: '分母是兩個長度相乘，長度要開根號。' }, { when: { v: 'vx' }, kind: 'sign', fb: `內積是${d > 0 ? '正' : '負'}的，cos θ 也是${d > 0 ? '正' : '負'}的。` }],
          hints: ['cos θ = [frac:a⃗ · b⃗|(|a⃗||b⃗|)]。', `[frac:${num(d)}|${RT(A2)} × ${RT(B2)}]。`, `= ${cv}。`],
        }, rng);
        const s3 = buildStep({
          key: 'ang', goal: 'cos θ 是正的是銳角、負的是鈍角',
          line: ['所以夾角 θ =', { slot: 'v' }],
          cards: [{ key: 'vm', text: `${th === 45 ? 60 : 120}°`, trap: 'angle_mix' }, { key: 'vv', text: `${th}°` }, { key: 'vx', text: `${180 - th}°`, trap: 'sign' }],
          accept: [{ v: 'vv' }],
          diagnose: [{ when: { v: 'vm' }, kind: 'angle_mix', fb: `cos 60° = [frac:1|2]；[frac:√2|2] 是 45° 的值。` }, { when: { v: 'vx' }, kind: 'sign', fb: `cos ${180 - th}° = ${cx}，正負號不對。` }],
          hints: ['cos 45° = [frac:√2|2]、cos 135° = −[frac:√2|2]。', `cos θ = ${cv}。`, `θ = ${th}°。`],
        }, rng);
        return { stem: [], story: `a⃗ = ${P(...a)}、b⃗ = ${P(...b)}，求 a⃗ 與 b⃗ 的夾角 θ。`, params: { type }, answer: { identity: true }, answerText: `θ = ${th}°`, steps: [s1, sL, s2, s3] };
      }
      // perp：a⃗ = (a1, a2) ⊥ b⃗ = (k, b2)
      const a1 = nz(rng, -5, 5), b2 = nz(rng, -6, 6), t = nz(rng, -4, 4), a2 = a1 * t, k = -a2 * b2 / a1;
      if (Math.abs(a2) > 9 || Math.abs(t) === 1 || k === a2 * b2 / a1) return null;
      const kt = a1 === 1 ? 'k' : a1 === -1 ? '−k' : `${num(a1)}k`;
      const s1 = buildStep({
        key: 'perp', fallback: '前一格放內積的算式，後一格放 k 的值。', orderFb: '卡片都選對了，只是位置要換：前一格放內積的算式，後一格放 k 的值。',
        goal: '垂直：內積 = 0',
        line: [{ slot: 'u' }, '= 0，k =', { slot: 'v' }],
        cards: [
          { key: 'uu', text: `${kt} ${SG(a2)} × ${pn(b2)}` }, { key: 'ux', text: `${num(a1)} × ${pn(b2)} ${a2 === 1 ? '+ k' : a2 === -1 ? '− k' : SG(a2) + 'k'}`, trap: 'cross' },
          { key: 'vv', text: num(k) }, { key: 'vx', text: num(-k), trap: 'move_sign' },
        ],
        accept: [{ u: 'uu', v: 'vv' }],
        diagnose: [
          { when: { u: 'ux' }, kind: 'cross', fb: 'x 配 x：k 要乘 a⃗ 的 x 分量。' },
          { when: { v: 'vx' }, kind: 'move_sign', fb: `${num(a2 * b2)} 移到右邊要變號。` },
        ],
        hints: ['a⃗ ⊥ b⃗ ⇔ a⃗ · b⃗ = 0。', `${kt} ${SG(a2 * b2)} = 0。`, `k = ${num(k)}。`],
      }, rng);
      return { stem: [], story: `a⃗ = ${P(a1, a2)}、b⃗ = (k, ${num(b2)})，a⃗ ⊥ b⃗，求 k。`, params: { type }, answer: { vars: { k } }, answerText: `k = ${num(k)}`, steps: [s1] };
    }),
  };

  SB.register(pack);
})();
