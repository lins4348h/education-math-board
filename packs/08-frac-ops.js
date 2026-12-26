// 內容包：分數的四則運算 A ÷ B + C（A、B、C 都是分數，B 可能是負數）
// 除法變乘倒數 → 相乘並約分 → 通分 → 相加。誘答卡來自「沒取倒數」「倒數和相反數搞混」「正負號錯」「通分時分子沒跟著乘」「分母也相加」。
(function () {
  const { buildStep, makeWith, rnd, pick, num, gcd, fracText } = SB.tools;

  // 約分，分母一律為正
  function red(n, d) {
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d) || 1;
    return [n / g, d / g];
  }
  // 分數文字（已約分）；分母為 1 時寫成整數
  const FT = (n, d) => { const [a, b] = red(n, d); return b === 1 ? num(a) : fracText(a, b); };
  const lcm = (a, b) => (a / gcd(a, b)) * b;

  const pack = {
    id: 'frac-ops', grade: '七上', title: '分數的四則運算', unit: '分數的運算（乘除與加減）',
    pitch: '除以一個數，等於乘以它的倒數；異分母相加要先通分，分母不相加。',
    kinds: {
      no_reciprocal: '沒有取倒數', recip_opposite: '倒數和相反數搞混', mul_sign: '乘除的正負號錯',
      numer_not_scaled: '通分時分子沒跟著乘', denom_added: '分母也相加', sign_wrong: '答案正負號錯',
    },
    stepLabels: { recip: '除法變乘倒數', times: '相乘並約分', lcd: '通分', add: '相加' },
    make: makeWith('frac-ops', (rng) => {
      const [a1, a2] = red(rnd(rng, 1, 9), rnd(rng, 2, 9));
      const [b1, b2] = red(pick(rng, [-1, 1]) * rnd(rng, 2, 9), rnd(rng, 2, 9));
      const [c1, c2] = red(rnd(rng, 1, 8), rnd(rng, 2, 9));
      if (a2 === 1 || b2 === 1 || Math.abs(b1) === 1 || c2 === 1) return null;
      const [p1, p2] = red(a1 * b2, a2 * b1); // A ÷ B = A × (b2/b1)
      if (p2 === 1 || Math.abs(p1) > 12 || p2 > 12 || p2 === c2) return null;
      const L = lcm(p2, c2);
      if (L > 36) return null;
      const n1 = p1 * (L / p2), n2 = c1 * (L / c2), sum = n1 + n2;
      if (!sum) return null;

      const A = fracText(a1, a2), B = fracText(b1, b2), C = fracText(c1, c2);
      const R = fracText(b2, b1), P = fracText(p1, p2);
      const Bp = b1 < 0 ? `(${B})` : B, Rp = b1 < 0 ? `(${R})` : R; // 負數才加括號
      const stem = `${A} ÷ ${Bp} + ${C}`;

      const s1 = buildStep({
        key: 'recip', goal: '除以一個數，等於乘以它的倒數（分子分母對調，正負號不變）',
        line: [`${stem} =`, `${A} × (`, { slot: 'r' }, `) + ${C}`],
        cards: [
          { key: 'rr', text: R },
          { key: 'nb', text: B, trap: 'no_reciprocal' },
          { key: 'ro', text: fracText(-b2, b1), trap: 'recip_opposite' },
        ],
        accept: [{ r: 'rr' }],
        diagnose: [
          { when: { r: 'nb' }, kind: 'no_reciprocal', fb: `除號改成乘號時，${B} 要換成它的倒數 ${R}。` },
          { when: { r: 'ro' }, kind: 'recip_opposite', fb: `倒數只把分子分母對調，正負號不變：${B} 的倒數是 ${R}。` },
        ],
        hints: ['除以一個數，等於乘以它的倒數。', '倒數：分子和分母對調，正負號不變。', `放 ${R}。`],
      }, rng);

      const [w1, w2] = red(a1 * b1, a2 * b2); // 沒取倒數直接乘
      const s2 = buildStep({
        key: 'times', goal: '分子乘分子、分母乘分母，再約分到最簡',
        line: [`${A} × ${Rp} + ${C} =`, { slot: 'm' }, `+ ${C}`],
        cards: [
          { key: 'mm', text: P },
          { key: 'ms', text: fracText(-p1, p2), trap: 'mul_sign' },
          !(w1 === p1 && w2 === p2) && !(w1 === -p1 && w2 === p2) && { key: 'mn', text: FT(w1, w2), trap: 'no_reciprocal' },
        ],
        accept: [{ m: 'mm' }],
        diagnose: [
          { when: { m: 'ms' }, kind: 'mul_sign', fb: `${p1 < 0 ? '一正一負相乘得負' : '同號相乘得正'}：${A} × ${Rp} = ${P}。` },
          { when: { m: 'mn' }, kind: 'no_reciprocal', fb: `要乘的是倒數 ${R}，不是原本的 ${B}：${A} × ${Rp} = ${P}。` },
        ],
        hints: ['分子乘分子、分母乘分母，可以先約分再乘。', `${A} × ${Rp}：先決定正負號，這題答案是${p1 < 0 ? '負' : '正'}的。`, `約分到最簡是 ${P}。`],
      }, rng);

      const s3 = buildStep({
        key: 'lcd', fallback: '兩格都放分子：前面是第一個分數擴分後的，後面是第二個分數擴分後的。', orderFb: '卡片都選對了，只是位置要換：兩格都放分子：前面是第一個分數擴分後的，後面是第二個分數擴分後的。',
        goal: `通分：分母都變成 ${L}，分子也要乘上同一個數`,
        line: [`${P} + ${C} =`, { frac: [[{ slot: 'u' }], [String(L)]] }, '+', { frac: [[{ slot: 'v' }], [String(L)]] }],
        cards: [
          { key: 'uu', text: num(n1) },
          { key: 'vv', text: num(n2) },
          L / p2 > 1 && { key: 'u0', text: num(p1), trap: 'numer_not_scaled' },
          L / c2 > 1 && { key: 'v0', text: num(c1), trap: 'numer_not_scaled' },
        ],
        accept: [{ u: 'uu', v: 'vv' }],
        diagnose: [
          { when: { u: 'u0' }, kind: 'numer_not_scaled', fb: `分母 ${p2} 乘 ${L / p2} 變成 ${L}，分子也要乘 ${L / p2}：${num(p1)} × ${L / p2} = ${num(n1)}。` },
          { when: { v: 'v0' }, kind: 'numer_not_scaled', fb: `分母 ${c2} 乘 ${L / c2} 變成 ${L}，分子也要乘 ${L / c2}：${c1} × ${L / c2} = ${n2}。` },
        ],
        hints: [`${p2} 和 ${c2} 的最小公倍數是 ${L}。`, `分母乘多少，分子就乘多少：${p2} × ${L / p2} = ${L}。`, `第一個分子是 ${num(p1)} × ${L / p2} = ${num(n1)}。`],
      }, rng);

      const ans = FT(sum, L);
      const s4 = buildStep({
        key: 'add', goal: '同分母相加：分母不變，分子相加，再約分',
        line: [{ frac: [[num(n1)], [String(L)]] }, '+', { frac: [[num(n2)], [String(L)]] }, '=', { slot: 's' }],
        cards: [
          { key: 'ss', text: ans },
          { key: 'sd', text: FT(sum, 2 * L), trap: 'denom_added' },
          { key: 'sw', text: FT(-sum, L), trap: 'sign_wrong' },
        ],
        accept: [{ s: 'ss' }],
        diagnose: [
          { when: { s: 'sd' }, kind: 'denom_added', fb: `分母一樣時，分母不變、只有分子相加：(${num(n1)} + ${n2}) ÷ ${L}，得 ${ans}。` },
          { when: { s: 'sw' }, kind: 'sign_wrong', fb: `分子 ${num(n1)} + ${n2} = ${num(sum)}，是${sum < 0 ? '負' : '正'}數，所以答案是 ${ans}。` },
        ],
        hints: ['分母相同時，分母不變。', `分子相加：${num(n1)} + ${n2} = ${num(sum)}。`, `約分後是 ${ans}。`],
      }, rng);

      return { stem: [stem], task: '計算', params: { a1, a2, b1, b2, c1, c2 }, answer: { identity: true }, answerText: ans, steps: [s1, s2, s3, s4] };
    }),
  };

  SB.register(pack);
})();
