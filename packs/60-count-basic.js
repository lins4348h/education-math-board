// 內容包：階乘與正因數的個數（數B 第4冊 1-1）
// n! ÷ m! 消去後只剩 n × (n − 1) × … × (m + 1)；N = pᵃ × qᵇ 的正因數有 (a + 1)(b + 1) 個。
// 誘答卡來自「階乘相除變成相減的階乘」「質因數的次方寫反」「忘了加 1」。
(function () {
  const { buildStep, makeWith, rnd, pick, shuffle } = SB.tools;
  const fact = (n) => { let v = 1; for (let i = 2; i <= n; i++) v *= i; return v; };
  const PW = (p, e) => (e === 1 ? String(p) : `${p}^${e}`);

  const pack = {
    id: 'count-basic', grade: '數B 第4冊', title: '階乘與正因數的個數', unit: '1-1 乘法原理',
    pitch: 'n! ÷ m! 只剩上面多出來的幾項相乘；正因數個數 = 每個次方加 1 再相乘。',
    kinds: { not_prime: '沒有分解到質數', fact_sub: '階乘相除當成相減的階乘', fac_swap: '質因數的次方寫反', no_plus1: '次方忘了加 1' },
    stepLabels: { cancel: '消去相同的部分', fac: '質因數分解', count: '次方加 1 相乘' },
    make: makeWith('count-basic', (rng) => {
      const type = pick(rng, ['fact', 'div']);
      if (type === 'fact') {
        const d = rnd(rng, 2, 3), n = rnd(rng, 6, 10), m = n - d;
        const fs = []; for (let i = n; i > m; i--) fs.push(i);
        const V = fact(n) / fact(m), F = `[frac:${n}!|${m}!]`;
        const s1 = buildStep({
          key: 'cancel', fallback: '前一格放約掉之後剩下的乘法，後一格放算出來的數。', orderFb: '卡片都選對了，只是位置要換：前一格放約掉之後剩下的乘法，後一格放算出來的數。',
        goal: `${n}! 和 ${m}! 相同的部分 1 × 2 × … × ${m} 消掉`,
          line: [`${F} =`, { slot: 'u' }, '=', { slot: 'v' }],
          cards: [
            { key: 'uu', text: fs.join(' × ') }, { key: 'us', text: `${d}!`, trap: 'fact_sub' },
            { key: 'vv', text: String(V) }, { key: 'vs', text: String(fact(d)), trap: 'fact_sub' },
          ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { u: 'us' }, kind: 'fact_sub', fb: `${n}! ÷ ${m}! 不是 (${n} − ${m})!：要把 ${m}! 約掉，剩下 ${fs.join(' × ')}。` },
            { when: { v: 'vs' }, kind: 'fact_sub', fb: `${d}! = ${fact(d)}，可是 ${F} 是 ${fs.join(' × ')}。` },
          ],
          hints: [`${n}! = ${n} × ${n - 1} × … × 1。`, `分子分母都有 ${m}!，約掉剩 ${fs.join(' × ')}。`, `= ${V}。`],
        }, rng);
        return { stem: [F], task: '計算', params: { type }, answer: { identity: true }, answerText: String(V), steps: [s1] };
      }

      const [p, q] = shuffle(rng, [2, 3, 5, 7]).slice(0, 2).sort((x, y) => x - y);
      const a = rnd(rng, 1, 4), b = rnd(rng, 1, 4), N = p ** a * q ** b;
      if (a === b || N > 2000 || N < 20) return null;
      const s1 = buildStep({
        key: 'fac', goal: '質因數分解',
        line: [`${N} =`, { slot: 'f' }],
        cards: [{ key: 'fc', text: `${p ** a} × ${q ** b}`, trap: 'not_prime' }, { key: 'ff', text: `${PW(p, a)} × ${PW(q, b)}` }, { key: 'fs', text: `${PW(p, b)} × ${PW(q, a)}`, trap: 'fac_swap' }],
        accept: [{ f: 'ff' }],
        diagnose: [{ when: { f: 'fc' }, kind: 'not_prime', form: true, fb: `${a > 1 ? p ** a : q ** b} 不是質數，還要再分解。` }, { when: { f: 'fs' }, kind: 'fac_swap', fb: `${N} 一直除以 ${p}，可以除 ${a} 次。` }],
        hints: [`先一直除以 ${p}。`, `${p} 可以除 ${a} 次，剩下 ${q ** b}。`, `${N} = ${PW(p, a)} × ${PW(q, b)}。`],
      }, rng);
      const s2 = buildStep({
        key: 'count', fallback: '前一格放「次方 + 1」相乘的式子，後一格放算出來的個數。', orderFb: '卡片都選對了，只是位置要換：前一格放「次方 + 1」相乘的式子，後一格放算出來的個數。',
        goal: `${p} 的次方可以取 0～${a}，有幾種取法？${q} 的次方呢？再相乘`,
        line: ['正因數個數 =', { slot: 'u' }, '=', { slot: 'v' }],
        cards: [
          { key: 'uu', text: `(${a} + 1)(${b} + 1)` }, { key: 'un', text: `${a} × ${b}`, trap: 'no_plus1' },
          { key: 'vv', text: String((a + 1) * (b + 1)) }, { key: 'vn', text: String(a * b), trap: 'no_plus1' },
        ],
        accept: [{ u: 'uu', v: 'vv' }],
        diagnose: [
          { when: { u: 'un' }, kind: 'no_plus1', fb: `次方可以取 0，所以 ${p} 有 ${a} + 1 種取法。` },
          { when: { v: 'vn' }, kind: 'no_plus1', fb: '每個次方都要先加 1 再相乘。' },
        ],
        hints: ['N = pᵃ × qᵇ 的正因數有 (a + 1)(b + 1) 個。', `次方是 ${a} 和 ${b}。`, `(${a} + 1)(${b} + 1) = ${(a + 1) * (b + 1)}。`],
      }, rng);
      return { stem: [], story: `${N} 有幾個正因數？`, params: { type }, answer: { identity: true }, answerText: `${(a + 1) * (b + 1)} 個`, steps: [s1, s2] };
    }),
  };

  SB.register(pack);
})();
