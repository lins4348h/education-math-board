// 內容包：向量的坐標表示（數B 第2冊 3-2）
// AB⃗ = 終點 − 起點；ma⃗ + nb⃗ 每個分量分開算；|a⃗| = √(x² + y²)；平行：分量成比例；單位向量 = a⃗ ÷ |a⃗|。
// 誘答卡來自「起點減終點」「減法的正負號」「長度直接相加」「比例式的分量放錯」。
(function () {
  const { buildStep, makeWith, rnd, pick, nz, num, pn, gcd, fracText } = SB.tools;
  const P = (x, y) => `(${num(x)}, ${num(y)})`;
  const Q = (n, d) => { const g = gcd(Math.abs(n), Math.abs(d)) || 1; n /= g; d /= g; if (d < 0) { n = -n; d = -d; } return d === 1 ? num(n) : n < 0 ? `−${fracText(-n, d)}` : fracText(n, d); };
  const SQF = (m) => { let k = 1; for (let p = 2; p * p <= m; p++) while (m % (p * p) === 0) { m /= p * p; k *= p; } return [k, m]; };
  const RT = (N) => { const [k, m] = SQF(N); return m === 1 ? String(k) : `${k === 1 ? '' : k}√${m}`; };
  const term = (c, v) => (c === 1 ? v : c === -1 ? `−${v}` : `${num(c)}${v}`);

  const pack = {
    id: 'vec-coord', grade: '數B 第2冊', title: '向量的坐標運算', unit: '3-2 向量的坐標表示',
    pitch: 'AB⃗ = 終點 − 起點；向量的加減、倍數每個分量分開算；長度 = √(x² + y²)；平行就是分量成比例。',
    kinds: { swap_xy: 'x、y 分量對調', start_end: '起點減終點（減反了）', sub_sign: '減法的正負號錯', len_add: '長度直接把分量相加', ratio_swap: '比例式的分量放錯' },
    stepLabels: { ab: '終點 − 起點', lin: '分量分開算', len: '求長度', unit: '除以長度', par: '分量成比例' },
    make: makeWith('vec-coord', (rng) => {
      const type = pick(rng, ['ab', 'lin', 'len', 'par', 'unit']);
      if (type === 'ab') {
        const x1 = rnd(rng, -6, 6), y1 = rnd(rng, -6, 6), x2 = rnd(rng, -6, 6), y2 = rnd(rng, -6, 6);
        if (x1 === x2 || y1 === y2) return null;
        const s1 = buildStep({
          key: 'ab', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: 'AB⃗ = B 的坐標 − A 的坐標（終點減起點）',
          line: ['AB⃗ =', { slot: 'u' }, '=', { slot: 'v' }],
          cards: [
            { key: 'uu', text: `(${num(x2)} − ${pn(x1)}, ${num(y2)} − ${pn(y1)})` }, { key: 'ux', text: `(${num(x1)} − ${pn(x2)}, ${num(y1)} − ${pn(y2)})`, trap: 'start_end' },
            { key: 'vv', text: P(x2 - x1, y2 - y1) }, { key: 'vx', text: P(x1 - x2, y1 - y2), trap: 'start_end' },
          ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { u: 'ux' }, kind: 'start_end', fb: 'AB⃗ 從 A 走到 B：終點 B 減起點 A。' },
            { when: { v: 'vx' }, kind: 'start_end', fb: '方向反了，這是 BA⃗。' },
          ],
          hints: ['終點減起點。', `(${num(x2)} − ${pn(x1)}, ${num(y2)} − ${pn(y1)})。`, `= ${P(x2 - x1, y2 - y1)}。`],
        }, rng);
        return { stem: [], story: `A${P(x1, y1)}、B${P(x2, y2)}，求 AB⃗。`, params: { type }, answer: { identity: true }, answerText: `AB⃗ = ${P(x2 - x1, y2 - y1)}`, steps: [s1] };
      }
      if (type === 'lin') {
        const a1 = nz(rng, -5, 5), a2 = nz(rng, -5, 5), b1 = nz(rng, -5, 5), b2 = nz(rng, -5, 5), m = rnd(rng, 2, 4), n = rnd(rng, 2, 4);
        const r = [m * a1 - n * b1, m * a2 - n * b2], w = [m * a1 + n * b1, m * a2 + n * b2];
        const nm = `${m}a⃗ − ${n}b⃗`;
        const s1 = buildStep({
          key: 'lin', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: `每個分量分開算：x 分量 ${m} × ${pn(a1)} − ${n} × ${pn(b1)}`,
          line: [`${nm} =`, { slot: 'u' }, '=', { slot: 'v' }],
          cards: [
            { key: 'uu', text: `(${m} × ${pn(a1)} − ${n} × ${pn(b1)}, ${m} × ${pn(a2)} − ${n} × ${pn(b2)})` },
            { key: 'ux', text: `(${m} × ${pn(a1)} + ${n} × ${pn(b1)}, ${m} × ${pn(a2)} + ${n} × ${pn(b2)})`, trap: 'sub_sign' },
            { key: 'vv', text: P(...r) }, { key: 'vx', text: P(...w), trap: 'sub_sign' },
          ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { u: 'ux' }, kind: 'sub_sign', fb: `是 ${m}a⃗ 減 ${n}b⃗，兩個分量都要減。` },
            { when: { v: 'vx' }, kind: 'sub_sign', fb: '這是相加的結果，題目是相減。' },
          ],
          hints: [`${m}a⃗ = ${P(m * a1, m * a2)}，${n}b⃗ = ${P(n * b1, n * b2)}。`, '分量分開相減。', `= ${P(...r)}。`],
        }, rng);
        return { stem: [], story: `a⃗ = ${P(a1, a2)}、b⃗ = ${P(b1, b2)}，求 ${nm}。`, params: { type }, answer: { identity: true }, answerText: P(...r), steps: [s1] };
      }
      if (type === 'len' || type === 'unit') {
        const [p, q, L0] = pick(rng, type === 'unit' ? [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10]] : [[3, 4, 5], [5, 12, 13], [8, 15, 17], [1, 2, 0], [2, 3, 0], [1, 3, 0], [2, 4, 0], [3, 6, 0]]);
        let x = rng() < 0.5 ? p : q, y = x === p ? q : p;
        if (rng() < 0.5) x = -x; if (rng() < 0.5) y = -y;
        const N = x * x + y * y, Lt = RT(N), L = Math.sqrt(N);
        const s1 = buildStep({
          key: 'len', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: '|a⃗| = √(x 分量² + y 分量²)',
          line: ['|a⃗| =', { slot: 'u' }, '=', { slot: 'v' }],
          cards: [
            { key: 'uu', text: `√(${pn(x)}² + ${pn(y)}²)` }, { key: 'ux', text: `|${num(x)}| + |${num(y)}|`, trap: 'len_add' },
            { key: 'vv', text: Lt }, { key: 'vx', text: String(Math.abs(x) + Math.abs(y)), trap: 'len_add' },
          ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { u: 'ux' }, kind: 'len_add', fb: '長度是斜邊，要用畢氏定理：平方相加再開根號。' },
            { when: { v: 'vx' }, kind: 'len_add', fb: `√(${x * x} + ${y * y}) = ${Lt}。` },
          ],
          hints: ['畢氏定理。', `√(${x * x} + ${y * y})。`, `= ${Lt}。`],
        }, rng);
        if (type === 'len') return { stem: [], story: `a⃗ = ${P(x, y)}，求 |a⃗|。`, params: { type }, answer: { identity: true }, answerText: `|a⃗| = ${Lt}`, steps: [s1] };
        const S = Math.abs(x) + Math.abs(y);
        const s2 = buildStep({
          key: 'unit', goal: `和 a⃗ 同方向的單位向量 = a⃗ ÷ |a⃗|`,
          line: [`(${num(x)} ÷ ${L}, ${num(y)} ÷ ${L}) =`, { slot: 'v' }],
          cards: [x !== y && { key: 'vs', text: `(${Q(y, L)}, ${Q(x, L)})`, trap: 'swap_xy' }, { key: 'vv', text: `(${Q(x, L)}, ${Q(y, L)})` }, { key: 'vx', text: `(${Q(x, S)}, ${Q(y, S)})`, trap: 'len_add' }],
          accept: [{ v: 'vv' }],
          diagnose: [{ when: { v: 'vs' }, kind: 'swap_xy', fb: 'x 分量放前面、y 分量放後面，不要對調。' }, { when: { v: 'vx' }, kind: 'len_add', fb: `要除以長度 ${L}，不是分量相加的 ${S}。` }],
          hints: ['單位向量長度是 1。', `每個分量除以 ${L}。`, `(${Q(x, L)}, ${Q(y, L)})。`],
        }, rng);
        return { stem: [], story: `a⃗ = ${P(x, y)}，求和 a⃗ 同方向的單位向量。`, params: { type }, answer: { identity: true }, answerText: `(${Q(x, L)}, ${Q(y, L)})`, steps: [s1, s2] };
      }
      // par：a⃗ = (a1, a2) ∥ b⃗ = (k, b2) → [frac:k|a1] = [frac:b2|a2]
      const a1 = nz(rng, -6, 6), a2 = nz(rng, -6, 6), t = nz(rng, -3, 3), b2 = a2 * t, k = a1 * t;
      if (Math.abs(a1) === Math.abs(a2) || t === 1) return null;
      const s1 = buildStep({
        key: 'par', fallback: '前一格放兩個向量的比例式，後一格放 k 的值。', orderFb: '卡片都選對了，只是位置要換：前一格放兩個向量的比例式，後一格放 k 的值。',
        goal: '平行：分量成比例，x 對 x、y 對 y',
        line: [{ slot: 'u' }, '，k =', { slot: 'v' }],
        cards: [
          { key: 'uu', text: `[frac:k|${num(a1)}] = [frac:${num(b2)}|${num(a2)}]` }, { key: 'ux', text: `[frac:k|${num(a2)}] = [frac:${num(b2)}|${num(a1)}]`, trap: 'ratio_swap' },
          { key: 'vv', text: num(k) }, { key: 'vx', text: Q(a2 * b2, a1), trap: 'ratio_swap' },
        ],
        accept: [{ u: 'uu', v: 'vv' }],
        diagnose: [
          { when: { u: 'ux' }, kind: 'ratio_swap', fb: 'k 是 x 分量，要跟 a⃗ 的 x 分量配對。' },
          { when: { v: 'vx' }, kind: 'ratio_swap', fb: `[frac:k|${num(a1)}] = [frac:${num(b2)}|${num(a2)}]，交叉相乘。` },
        ],
        hints: ['平行就是 b⃗ = ta⃗：分量成比例。', `[frac:k|${num(a1)}] = [frac:${num(b2)}|${num(a2)}]。`, `k = ${num(k)}。`],
      }, rng);
      return { stem: [], story: `a⃗ = ${P(a1, a2)}、b⃗ = (k, ${num(b2)})，a⃗ ∥ b⃗，求 k。`, params: { type }, answer: { vars: { k } }, answerText: `k = ${num(k)}`, steps: [s1] };
    }),
  };

  SB.register(pack);
})();
