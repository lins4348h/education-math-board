// 內容包：用質因數分解求最大公因數與最小公倍數
// 最大公因數：共同的質因數，次方取小的；最小公倍數：所有的質因數，次方取大的。
// 誘答卡來自「最大公因數和最小公倍數搞反」「最大公因數取了次方大的」「最小公倍數取了次方小的」「最小公倍數直接相乘」。
(function () {
  const { buildStep, makeWith, rnd, gcd } = SB.tools;
  const PR = [2, 3, 5, 7];
  const form = (es) => PR.map((p, i) => [p, es[i]]).filter(([, e]) => e > 0).map(([p, e]) => (e === 1 ? `${p}` : `${p}^${e}`)).join(' × ');
  const val = (es) => PR.reduce((v, p, i) => v * p ** es[i], 1);

  const pack = {
    id: 'gcd-lcm', grade: '七上', title: '最大公因數與最小公倍數', unit: '分數的運算（最大公因數與最小公倍數）',
    pitch: '先質因數分解。最大公因數：共同的質因數、次方取小的；最小公倍數：所有的質因數、次方取大的。',
    kinds: {
      swap_gcd_lcm: '最大公因數和最小公倍數搞反', gcd_max_exp: '最大公因數取了次方大的',
      lcm_min_exp: '最小公倍數取了次方小的', lcm_product: '最小公倍數直接把兩數相乘',
    },
    stepLabels: { gcd: '最大公因數', lcm: '最小公倍數' },
    make: makeWith('gcd-lcm', (rng) => {
      const ea = PR.map(() => rnd(rng, 0, 3)), eb = PR.map(() => rnd(rng, 0, 2));
      ea[3] = Math.min(ea[3], 1); eb[3] = Math.min(eb[3], 1);
      const A = val(ea), B = val(eb);
      if (A === B || A > 600 || B > 600 || A < 6 || B < 6 || gcd(A, B) === 1) return null;
      const gE = PR.map((_, i) => Math.min(ea[i], eb[i])), lE = PR.map((_, i) => Math.max(ea[i], eb[i]));
      const gMax = PR.map((_, i) => (ea[i] && eb[i] ? Math.max(ea[i], eb[i]) : 0));
      const lMin = PR.map((_, i) => (ea[i] && eb[i] ? Math.min(ea[i], eb[i]) : ea[i] || eb[i]));
      const G = val(gE), L = val(lE);
      if (form(gMax) === form(gE) || form(lMin) === form(lE)) return null;
      const s1 = buildStep({
        key: 'gcd', fallback: '前一格放質因數相乘的式子，後一格放算出來的數。', orderFb: '卡片都選對了，只是位置要換：前一格放質因數相乘的式子，後一格放算出來的數。',
        goal: '最大公因數：兩個數都有的質因數，次方取小的',
        line: [`(${A}, ${B}) =`, { slot: 'f' }, '=', { slot: 'v' }],
        cards: [
          { key: 'ff', text: form(gE) }, { key: 'vv', text: String(G) },
          { key: 'fm', text: form(gMax), trap: 'gcd_max_exp' }, { key: 'fl', text: form(lE), trap: 'swap_gcd_lcm' },
        ],
        accept: [{ f: 'ff', v: 'vv' }],
        diagnose: [
          { when: { f: 'fm' }, kind: 'gcd_max_exp', fb: '最大公因數要「兩個數都整除得了」，所以次方取小的。' },
          { when: { f: 'fl' }, kind: 'swap_gcd_lcm', fb: '這是最小公倍數。最大公因數只取共同的質因數，次方取小的。' },
        ],
        hints: ['找兩個數都有的質因數。', '每個共同的質因數，次方取比較小的。', `(${A}, ${B}) = ${form(gE)} = ${G}。`],
      }, rng);
      const s2 = buildStep({
        key: 'lcm', fallback: '前一格放質因數相乘的式子，後一格放算出來的數。', orderFb: '卡片都選對了，只是位置要換：前一格放質因數相乘的式子，後一格放算出來的數。',
        goal: '最小公倍數：所有出現過的質因數，次方取大的',
        line: [`[${A}, ${B}] =`, { slot: 'f' }, '=', { slot: 'v' }],
        cards: [
          { key: 'ff', text: form(lE) }, { key: 'vv', text: String(L) },
          { key: 'fm', text: form(lMin), trap: 'lcm_min_exp' }, { key: 'fp', text: `${A} × ${B}`, trap: 'lcm_product' },
          { key: 'fg', text: form(gE), trap: 'swap_gcd_lcm' },
        ],
        accept: [{ f: 'ff', v: 'vv' }],
        diagnose: [
          { when: { f: 'fm' }, kind: 'lcm_min_exp', fb: '最小公倍數要被兩個數都整除，所以每個質因數的次方取大的。' },
          { when: { f: 'fp' }, kind: 'lcm_product', fb: `${A} × ${B} 是公倍數，但不是最小的：兩數有公因數 ${G}。` },
          { when: { f: 'fg' }, kind: 'swap_gcd_lcm', fb: '這是最大公因數。最小公倍數要取所有的質因數，次方取大的。' },
        ],
        hints: ['兩個數出現過的質因數全部都要。', '每個質因數，次方取比較大的。', `[${A}, ${B}] = ${form(lE)} = ${L}。`],
      }, rng);
      return {
        stem: [], story: `已知 ${A} = ${form(ea)}，${B} = ${form(eb)}。求最大公因數 (${A}, ${B}) 和最小公倍數 [${A}, ${B}]。`,
        params: { A, B }, answer: { identity: true }, answerText: `(${A}, ${B}) = ${G}，[${A}, ${B}] = ${L}`, steps: [s1, s2],
      };
    }),
  };

  SB.register(pack);
})();
