// 內容包：乘法公式 (a + b)²、(a − b)²、(a + b)(a − b)，a = px、b = q
// 套公式 → 化簡。誘答卡來自「係數沒有平方」「中間項沒有乘 2」「把平方當成乘以 2」「中間項正負號錯」「最後一項變負」「平方差多了中間項」「平方差變成平方和」。
(function () {
  const { buildStep, makeWith, rnd, pick, num, sg, term } = SB.tools;
  // 加減的順序不同也算對；往後放的卡片要自己帶正負號，才不會黏成相乘
  const anyOrder = (spec) => {
    const slots = Object.keys(spec.accept[0]), text = (k) => spec.cards.find((c) => c && c.key === k).text, out = [];
    const go = (left, got) => (left.length ? left.forEach((k) => { if (!got.length || /^[+−]/.test(text(k))) go(left.filter((v) => v !== k), [...got, k]); }) : out.push(Object.fromEntries(slots.map((s, i) => [s, got[i]]))));
    go(Object.values(spec.accept[0]), []);
    return { ...spec, accept: [...spec.accept, ...out.filter((a) => slots.some((s) => a[s] !== spec.accept[0][s]))] };
  };

  const pack = {
    id: 'mult-formula', grade: '八上', title: '乘法公式', unit: '乘法公式與多項式（乘法公式）',
    pitch: '和的平方、差的平方、平方差：先套公式，再化簡。中間項別忘了乘 2，最後一項的平方一定是正的。',
    kinds: {
      coef_not_squared: '係數沒有平方', missing_double: '中間項沒有乘 2', square_as_double: '把平方當成乘以 2',
      middle_sign: '中間項正負號錯', last_sign: '最後一項的平方變成負的', extra_middle: '平方差多了中間項', diff_as_sum: '平方差變成平方和',
    },
    stepLabels: { formula: '套公式', simplify: '化簡' },
    make: makeWith('mult-formula', (rng) => {
      const type = pick(rng, ['sum', 'diff', 'prod']);
      const p = rnd(rng, 1, 5), q = rnd(rng, 1, 9);
      if (p === 1 && q === 1) return null;
      const A = p === 1 ? 'x' : `${p}x`;
      const A2 = p === 1 ? 'x²' : `(${p}x)²`;
      const B2 = `${q}²`;
      const mid = `2 × ${A} × ${q}`;
      const P2 = term(p * p, 'x²'), Q2 = q * q, M = 2 * p * q;

      if (type === 'prod') {
        const stem = `(${A} + ${q})(${A} − ${q})`;
        const s1 = buildStep({
          key: 'formula', fallback: '先認出誰是 a、誰是 b，再照公式的順序放。', orderFb: '卡片都選對了，只是位置要換：先認出誰是 a、誰是 b，再照公式的順序放。',
        goal: '平方差公式：(a + b)(a − b) = a² − b²',
          line: [`${stem} =`, { slot: 'u' }, '−', { slot: 'v' }],
          cards: [
            { key: 'uu', text: A2 },
            { key: 'vv', text: B2 },
            p > 1 && { key: 'uc', text: `${p}x²`, trap: 'coef_not_squared' },
            { key: 'vm', text: mid, trap: 'extra_middle' },
          ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { u: 'uc' }, kind: 'coef_not_squared', fb: `a 是 ${A}，a² 要把係數一起平方：(${A})²。` },
            { when: { u: 'vm' }, kind: 'extra_middle', fb: '平方差公式沒有中間項，只有 a² − b²。' },
            { when: { v: 'vm' }, kind: 'extra_middle', fb: '平方差公式沒有中間項，只有 a² − b²。' },
          ],
          hints: ['(a + b)(a − b) = a² − b²。', `這題 a = ${A}、b = ${q}。`, `第一格是 ${A2}。`],
        }, rng);
        const s2 = buildStep(anyOrder({
          key: 'simplify', fallback: '每一項各自算出來，再照原來的順序放。', orderFb: '卡片都選對了，只是位置要換：每一項各自算出來，再照原來的順序放。',
        goal: '算出平方：係數也要平方',
          line: [`${A2} − ${B2} =`, { slot: 'u' }, { slot: 'v' }],
          cards: [
            { key: 'uu', text: P2 },
            { key: 'vv', text: sg(-Q2) },
            { key: 'ud', text: term(2 * p, 'x'), trap: 'square_as_double' },
            { key: 'vs', text: sg(Q2), trap: 'diff_as_sum' },
          ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { u: 'ud' }, kind: 'square_as_double', fb: `${A2} 是 ${A} × ${A} = ${P2}，不是乘以 2。` },
            { when: { v: 'vs' }, kind: 'diff_as_sum', fb: `平方差是「相減」：a² − b²，所以是 ${sg(-Q2)}。` },
          ],
          hints: ['把每個平方算出來。', `${A2} = ${P2}，${B2} = ${Q2}。`, `第一格是 ${P2}。`],
        }), rng);
        return { stem: [stem], task: '展開', params: { type, p, q }, answer: { identity: true }, answerText: `${P2} − ${Q2}`, steps: [s1, s2] };
      }

      const neg = type === 'diff';
      const s = neg ? '−' : '+';
      const stem = `(${A} ${s} ${q})²`;
      const s1 = buildStep({
        key: 'formula', fallback: '先認出誰是 a、誰是 b，再照公式的順序放。', orderFb: '卡片都選對了，只是位置要換：先認出誰是 a、誰是 b，再照公式的順序放。',
        goal: neg ? '差的平方：(a − b)² = a² − 2ab + b²' : '和的平方：(a + b)² = a² + 2ab + b²',
        line: [`${stem} =`, { slot: 'u' }, s, { slot: 'm' }, '+', { slot: 'v' }],
        cards: [
          { key: 'uu', text: A2 },
          { key: 'mm', text: mid },
          { key: 'vv', text: B2 },
          p > 1 && { key: 'uc', text: `${p}x²`, trap: 'coef_not_squared' },
          { key: 'm1', text: `${A} × ${q}`, trap: 'missing_double' },
        ],
        accept: [{ u: 'uu', m: 'mm', v: 'vv' }, { u: 'vv', m: 'mm', v: 'uu' },
          ...(s === '+' ? [{ u: 'uu', m: 'vv', v: 'mm' }, { u: 'vv', m: 'uu', v: 'mm' }, { u: 'mm', m: 'uu', v: 'vv' }, { u: 'mm', m: 'vv', v: 'uu' }] : [])],
        diagnose: [
          { when: { u: 'uc' }, kind: 'coef_not_squared', fb: `a 是 ${A}，a² 要把係數一起平方：(${A})²。` },
          { when: { m: 'm1' }, kind: 'missing_double', fb: `中間項是 2ab，要乘 2：2 × ${A} × ${q}。` },
        ],
        hints: [neg ? '(a − b)² = a² − 2ab + b²。' : '(a + b)² = a² + 2ab + b²。', `這題 a = ${A}、b = ${q}。`, `中間項是 ${mid}。`],
      }, rng);
      const s2 = buildStep(anyOrder({
        key: 'simplify', fallback: '每一項各自算出來，再照原來的順序放。', orderFb: '卡片都選對了，只是位置要換：每一項各自算出來，再照原來的順序放。',
        goal: '算出每一項：平方一定是正的',
        line: [`${A2} ${s} ${mid} + ${B2} =`, { slot: 'u' }, { slot: 'm' }, { slot: 'v' }],
        cards: [
          { key: 'uu', text: P2 },
          { key: 'mm', text: term(neg ? -M : M, 'x', true) },
          { key: 'vv', text: sg(Q2) },
          { key: 'ud', text: term(2 * p, 'x'), trap: 'square_as_double' },
          neg ? { key: 'ms', text: term(M, 'x', true), trap: 'middle_sign' } : { key: 'm1', text: term(p * q, 'x', true), trap: 'missing_double' },
          neg ? { key: 'vn', text: sg(-Q2), trap: 'last_sign' } : q !== 2 && { key: 'vd', text: sg(2 * q), trap: 'square_as_double' },
        ],
        accept: [{ u: 'uu', m: 'mm', v: 'vv' }],
        diagnose: [
          { when: { u: 'ud' }, kind: 'square_as_double', fb: `${A2} 是 ${A} × ${A} = ${P2}，不是乘以 2。` },
          { when: { m: 'ms' }, kind: 'middle_sign', fb: `差的平方，中間項是負的：−2ab = ${term(-M, 'x')}。` },
          { when: { m: 'm1' }, kind: 'missing_double', fb: `中間項 2 × ${A} × ${q} = ${term(M, 'x')}，要乘 2。` },
          { when: { v: 'vn' }, kind: 'last_sign', fb: `最後一項是 b² = ${q}² = ${Q2}，平方一定是正的。` },
          { when: { v: 'vd' }, kind: 'square_as_double', fb: `${q}² 是 ${q} × ${q} = ${Q2}，不是 2 × ${q}。` },
        ],
        hints: ['把每一項算出來。', `${A2} = ${P2}，${mid} = ${term(M, 'x')}，${B2} = ${Q2}。`, `第一格是 ${P2}。`],
      }), rng);
      return { stem: [stem], task: '展開', params: { type, p, q }, answer: { identity: true }, answerText: `${P2} ${s} ${term(M, 'x')} + ${Q2}`, steps: [s1, s2] };
    }),
  };

  SB.register(pack);
})();
