// 內容包：連比與連比例式
// 題型一：a : b = 2 : 3、b : c = 4 : 5，求 a : b : c（把 b 化成一樣）。
// 題型二：a : b : c = 2 : 3 : 5、a + b + c = 40，求 a、b、c（設 a = 2k……）。
// 誘答卡來自「直接把兩個比接起來」「前項、後項用加的擴大」「最小公倍數用加的」「k 用減的求」「平均分成三份」。
(function () {
  const { buildStep, makeWith, rnd, pick, gcd, term } = SB.tools;
  const lcm = (a, b) => (a * b) / gcd(a, b);

  const pack = {
    id: 'cont-ratio', grade: '九上', title: '連比與連比例式', unit: '相似形（連比）',
    pitch: '兩個比的共同項要先化成一樣（取最小公倍數）；連比例式設成 2k、3k、5k 再代入。',
    kinds: { coef_miss: '漏加一項',
      not_unify: '共同項沒有化成一樣就接起來', add_scale: '擴大時用加的（應該前後項同乘）', lcm_wrong: '最小公倍數算錯',
      sub_not_div: '求 k 用減的', equal_split: '平均分成三份（沒有照比例）',
      coef_mul: 'k 的係數用相乘（應該相加）', k_add: '2k 當成 2 + k',
    },
    stepLabels: { lcm: '共同項化成一樣', ab: '擴大第一個比', bc: '擴大第二個比', join: '寫成連比', setk: '設 k 代入', k: '求 k', value: '求出各數' },
    make: makeWith('cont-ratio', (rng) => {
      if (rng() < 0.55) {
        const a1 = rnd(rng, 1, 7), b1 = rnd(rng, 2, 9), b2 = rnd(rng, 2, 9), c2 = rnd(rng, 1, 9);
        if (gcd(a1, b1) !== 1 || gcd(b2, c2) !== 1 || b1 === b2) return null;
        const L = lcm(b1, b2), m1 = L / b1, m2 = L / b2, A = a1 * m1, C = c2 * m2;
        if (L > 40 || gcd(gcd(A, L), C) !== 1) return null;
        const s1 = buildStep({
          key: 'lcm', goal: `兩個比都有 b，b 一個是 ${b1}、一個是 ${b2}：先化成一樣`,
          line: [`${b1} 和 ${b2} 的最小公倍數是`, { slot: 'L' }],
          cards: [{ key: 'Lg', text: String(gcd(b1, b2)), trap: 'lcm_wrong' }, 
            { key: 'LL', text: String(L) }, { key: 'Ls', text: String(b1 + b2), trap: 'lcm_wrong' },
            b1 * b2 !== L && { key: 'Lp', text: String(b1 * b2), trap: 'lcm_wrong' },
          ],
          accept: [{ L: 'LL' }],
          diagnose: [{ when: { L: 'Lg' }, kind: 'lcm_wrong', fb: `${gcd(b1, b2)} 是最大公因數；這裡要的是兩個數都能整除的最小公倍數。` }, 
            { when: { L: 'Ls' }, kind: 'lcm_wrong', fb: `公倍數要能被 ${b1} 和 ${b2} 整除，不是相加。` },
            { when: { L: 'Lp' }, kind: 'lcm_wrong', fb: `${b1 * b2} 是公倍數，但不是最小的：${L} 就可以被 ${b1} 和 ${b2} 整除。` },
          ],
          hints: [`找同時是 ${b1} 和 ${b2} 倍數的數。`, '要找最小的那一個。', `是 ${L}。`],
        }, rng);
        const s2 = buildStep({
          key: 'ab', goal: `a : b 的前項、後項同乘 ${m1}，讓 b 變成 ${L}`,
          line: [`${a1} : ${b1} =`, { slot: 'a' }, `: ${L}`],
          cards: [
            { key: 'aa', text: String(A) }, { key: 'aw', text: String(a1 + L - b1), trap: 'add_scale' },
            m1 > 1 && { key: 'ao', text: String(a1), trap: 'not_unify' },
          ],
          accept: [{ a: 'aa' }],
          diagnose: [
            { when: { a: 'aw' }, kind: 'add_scale', fb: `比要同乘，不是同加：${b1} × ${m1} = ${L}，所以 ${a1} × ${m1} = ${A}。` },
            { when: { a: 'ao' }, kind: 'not_unify', fb: `後項變成 ${L} 了，前項也要乘 ${m1}。` },
          ],
          hints: [`${b1} 乘多少會變成 ${L}？`, `乘 ${m1}。`, `${a1} × ${m1} = ${A}。`],
        }, rng);
        const s3 = buildStep({
          key: 'bc', goal: `b : c 的前項、後項同乘 ${m2}，讓 b 變成 ${L}`,
          line: [`${b2} : ${c2} = ${L} :`, { slot: 'c' }],
          cards: [
            { key: 'cc', text: String(C) }, { key: 'cw', text: String(c2 + L - b2), trap: 'add_scale' },
            m2 > 1 && { key: 'co', text: String(c2), trap: 'not_unify' },
          ],
          accept: [{ c: 'cc' }],
          diagnose: [
            { when: { c: 'cw' }, kind: 'add_scale', fb: `比要同乘，不是同加：${b2} × ${m2} = ${L}，所以 ${c2} × ${m2} = ${C}。` },
            { when: { c: 'co' }, kind: 'not_unify', fb: `前項變成 ${L} 了，後項也要乘 ${m2}。` },
          ],
          hints: [`${b2} 乘多少會變成 ${L}？`, `乘 ${m2}。`, `${c2} × ${m2} = ${C}。`],
        }, rng);
        const s4 = buildStep({
          key: 'join', goal: `b 都是 ${L} 了，接成連比`,
          line: ['a : b : c =', { slot: 'a' }, ':', { slot: 'b' }, ':', { slot: 'c' }],
          cards: [
            { key: 'aa', text: String(A) }, { key: 'bb', text: String(L) }, { key: 'cc', text: String(C) },
            { key: 'ao', text: String(a1), trap: 'not_unify' }, { key: 'bo', text: String(b1), trap: 'not_unify' },
          ],
          accept: [{ a: 'aa', b: 'bb', c: 'cc' }],
          diagnose: [
            { when: { a: 'ao' }, kind: 'not_unify', fb: `要用擴大以後的比：a : b = ${A} : ${L}。` },
            { when: { b: 'bo' }, kind: 'not_unify', fb: `b 已經化成 ${L} 了。` },
          ],
          hints: ['用上面兩行擴大以後的數。', `a : b = ${A} : ${L}，b : c = ${L} : ${C}。`, `a : b : c = ${A} : ${L} : ${C}。`],
        }, rng);
        return { stem: [], story: `已知 a : b = ${a1} : ${b1}，b : c = ${b2} : ${c2}，求 a : b : c。`, params: { a1, b1, b2, c2 }, answer: { identity: true }, answerText: `a : b : c = ${A} : ${L} : ${C}`, steps: [s1, s2, s3, s4] };
      }

      // 題型二：a : b : c = p : q : r，a + b + c = T
      const p = rnd(rng, 1, 6), q = rnd(rng, 1, 7), r = rnd(rng, 2, 9), k = rnd(rng, 2, 9);
      if (new Set([p, q, r]).size < 3 || gcd(gcd(p, q), r) !== 1) return null;
      const P = p + q + r, T = P * k;
      const s1 = buildStep({
        key: 'setk', goal: `設 a = ${term(p, 'k')}、b = ${term(q, 'k')}、c = ${term(r, 'k')}，代入 a + b + c = ${T}`,
        line: [`${term(p, 'k')} + ${term(q, 'k')} + ${term(r, 'k')} =`, { slot: 's' }, `k = ${T}`],
        cards: [p + q !== p * q * r && { key: 's2', text: String(p + q), trap: 'coef_miss' }, { key: 'ss', text: String(P) }, { key: 'sm', text: String(p * q * r), trap: 'coef_mul' }],
        accept: [{ s: 'ss' }],
        diagnose: [{ when: { s: 's2' }, kind: 'coef_miss', fb: `三項都要加，還少了 ${term(r, 'k')}。` }, { when: { s: 'sm' }, kind: 'coef_mul', fb: `同類項相加：${p} + ${q} + ${r} = ${P}，所以是 ${P}k。` }],
        hints: ['把三個 k 的係數加起來。', `${p} + ${q} + ${r}。`, `是 ${P}k。`],
      }, rng);
      const s2 = buildStep({
        key: 'k', goal: `${P}k = ${T}，兩邊同除以 ${P}`,
        line: ['k =', { slot: 'k' }],
        cards: [T % 3 === 0 && T / 3 !== k && T / 3 !== T - P && { key: 'k3', text: String(T / 3), trap: 'equal_split' }, T % 3 !== 0 && { key: 'km', text: String(T * P), trap: 'sub_not_div' }, { key: 'kk', text: String(k) }, { key: 'kw', text: String(T - P), trap: 'sub_not_div' }],
        accept: [{ k: 'kk' }],
        diagnose: [{ when: { k: 'km' }, kind: 'sub_not_div', fb: `要用除的把 ${P} 消掉，不是再乘 ${P}。` }, { when: { k: 'k3' }, kind: 'equal_split', fb: `三個數不一樣大，不能平分成 3 份；全部是 ${P} 份，要除以 ${P}。` }, { when: { k: 'kw' }, kind: 'sub_not_div', fb: `${P}k 是 ${P} 乘 k，要用除的：${T} ÷ ${P} = ${k}。` }],
        hints: [`${P}k = ${T}。`, `${T} ÷ ${P}。`, `k = ${k}。`],
      }, rng);
      const eq = T % 3 === 0 ? T / 3 : null;
      const s3 = buildStep({
        key: 'value', goal: `a = ${term(p, 'k')}、b = ${term(q, 'k')}、c = ${term(r, 'k')}，代入 k = ${k}`,
        line: [`a = ${p} × ${k} =`, { slot: 'a' }, `，b = ${q} × ${k} =`, { slot: 'b' }, `，c = ${r} × ${k} =`, { slot: 'c' }],
        cards: [
          { key: 'aa', text: String(p * k) }, { key: 'bb', text: String(q * k) }, { key: 'cc', text: String(r * k) },
          eq && { key: 'ee', text: String(eq), trap: 'equal_split' },
          { key: 'ad', text: String(p + k), trap: 'k_add' },
        ],
        accept: [{ a: 'aa', b: 'bb', c: 'cc' }],
        diagnose: [
          { when: { a: 'ee' }, kind: 'equal_split', fb: `不是平均分：要照 ${p} : ${q} : ${r} 分，a = ${term(p, 'k')}。` },
          { when: { b: 'ee' }, kind: 'equal_split', fb: `不是平均分：要照 ${p} : ${q} : ${r} 分，b = ${term(q, 'k')}。` },
          { when: { c: 'ee' }, kind: 'equal_split', fb: `不是平均分：要照 ${p} : ${q} : ${r} 分，c = ${term(r, 'k')}。` },
          { when: { a: 'ad' }, kind: 'k_add', fb: `a = ${term(p, 'k')} 是 ${p} × k，不是 ${p} + k。` },
        ],
        hints: [`a = ${term(p, 'k')}，k = ${k}。`, '每個數都乘 k。', `a = ${p * k}。`],
      }, rng);
      return { stem: [], story: `已知 a : b : c = ${p} : ${q} : ${r}，且 a + b + c = ${T}，求 a、b、c。`, params: { p, q, r, k }, answer: { vars: { k, a: p * k, b: q * k }, names: { c: r * k } }, answerText: `a = ${p * k}，b = ${q * k}，c = ${r * k}`, steps: [s1, s2, s3] };
    }),
  };

  SB.register(pack);
})();
