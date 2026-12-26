// 內容包：取捨原理（數B 第4冊 2-1）
// n(A ∪ B) = n(A) + n(B) − n(A ∩ B)；「同時是 a 和 b 的倍數」= 最小公倍數的倍數。
// 誘答卡來自「倍數個數沒有取整數部分」「公倍數用 a × b」「重複的部分沒有減掉」。
(function () {
  const { buildStep, makeWith, pick, gcd } = SB.tools;

  const pack = {
    id: 'incl', grade: '數B 第4冊', title: '取捨原理', unit: '2-1 集合與取捨原理',
    pitch: 'A 或 B 的個數 = n(A) + n(B) − n(A ∩ B)；同時是 a、b 的倍數，就是最小公倍數的倍數。',
    kinds: { floor: '倍數的個數沒有取整數部分', lcm_ab: '公倍數直接用 a × b', no_sub: '重複算的部分沒有減掉' },
    stepLabels: { cnt: '數倍數的個數', both: '同時是兩者的倍數', union: '用取捨原理' },
    make: makeWith('incl', (rng) => {
      const [a, b] = pick(rng, [[4, 6], [6, 8], [6, 9], [4, 10], [6, 10], [10, 15], [6, 15], [4, 14], [8, 12], [9, 12]]);
      const N = pick(rng, [50, 60, 80, 100, 120, 150, 200, 300]), L = a * b / gcd(a, b);
      const na = Math.floor(N / a), nb = Math.floor(N / b), nab = Math.floor(N / L), nx = Math.floor(N / (a * b));
      if (nab === nx || nab === 0) return null;
      const s1 = buildStep({
        key: 'cnt', fallback: '前一格放 A 有幾個，後一格放 B 有幾個。', orderFb: '卡片都選對了，只是位置要換：前一格放 A 有幾個，後一格放 B 有幾個。',
        goal: `1～${N} 裡，${a} 的倍數和 ${b} 的倍數各有幾個？`,
        line: ['n(A) =', { slot: 'a' }, '，n(B) =', { slot: 'b' }],
        cards: [
          { key: 'aa', text: String(na) }, { key: 'bb', text: String(nb) },
          N % a && { key: 'ax', text: String(na + 1), trap: 'floor' }, N % b && { key: 'bx', text: String(nb + 1), trap: 'floor' },
        ],
        accept: [{ a: 'aa', b: 'bb' }],
        diagnose: [
          { when: { a: 'ax' }, kind: 'floor', fb: `${a} × ${na + 1} = ${a * (na + 1)} 超過 ${N} 了，只有 ${na} 個。` },
          { when: { b: 'ax' }, kind: 'floor', fb: `${b} × ${na + 1} = ${b * (na + 1)} 超過 ${N} 了，只有 ${nb} 個。` },
          { when: { a: 'bx' }, kind: 'floor', fb: `n(A) 要數 ${a} 的倍數：${N} ÷ ${a} 取整數部分，是 ${na}。` },
          { when: { b: 'bx' }, kind: 'floor', fb: `${b} × ${nb + 1} = ${b * (nb + 1)} 超過 ${N} 了，只有 ${nb} 個。` },
        ],
        hints: [`用除的：${N} ÷ ${a}，只看整數部分；${b} 的倍數也一樣。`, `${N} ÷ ${a} 的商是 ${na}，${N} ÷ ${b} 的商是 ${nb}。`, `n(A) = ${na}，n(B) = ${nb}。`],
      }, rng);
      if (!s1 || s1.cards.length < 3) return null;
      const s2 = buildStep({
        key: 'both', fallback: '前一格放最小公倍數，後一格放它的倍數有幾個。', orderFb: '卡片都選對了，只是位置要換：前一格放最小公倍數，後一格放它的倍數有幾個。',
        goal: `同時是 ${a} 和 ${b} 的倍數 = 最小公倍數的倍數`,
        line: [`${a}、${b} 的最小公倍數是`, { slot: 'l' }, '，n(A ∩ B) =', { slot: 'c' }],
        cards: [
          { key: 'll', text: String(L) }, { key: 'lx', text: String(a * b), trap: 'lcm_ab' },
          { key: 'cc', text: String(nab) }, { key: 'cx', text: String(nx), trap: 'lcm_ab' },
        ],
        accept: [{ l: 'll', c: 'cc' }],
        diagnose: [
          { when: { l: 'lx' }, kind: 'lcm_ab', fb: `${a} 和 ${b} 有公因數 ${gcd(a, b)}，最小公倍數是 ${L}，不是 ${a * b}。` },
          { when: { c: 'cx' }, kind: 'lcm_ab', fb: `要數 ${L} 的倍數，不是 ${a * b} 的倍數。` },
        ],
        hints: [`${a} 和 ${b} 的最小公倍數是多少？`, `最小公倍數是 ${L}。`, `${N} ÷ ${L} 的整數部分 = ${nab}。`],
      }, rng);
      const s3 = buildStep({
        key: 'union', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: '兩邊都算到的部分要減掉一次',
        line: ['n(A ∪ B) =', { slot: 'u' }, '=', { slot: 'v' }],
        cards: [
          { key: 'uu', text: `${na} + ${nb} − ${nab}` }, { key: 'un', text: `${na} + ${nb}`, trap: 'no_sub' },
          { key: 'vv', text: String(na + nb - nab) }, { key: 'vn', text: String(na + nb), trap: 'no_sub' },
        ],
        accept: [{ u: 'uu', v: 'vv' }],
        diagnose: [
          { when: { u: 'un' }, kind: 'no_sub', fb: `${L} 的倍數在 A 和 B 裡都數過，要減掉一次。` },
          { when: { v: 'vn' }, kind: 'no_sub', fb: `還要減掉 n(A ∩ B) = ${nab}。` },
        ],
        hints: ['n(A ∪ B) = n(A) + n(B) − n(A ∩ B)。', `${na} + ${nb} − ${nab}。`, `= ${na + nb - nab}。`],
      }, rng);
      return {
        stem: [], story: `1 到 ${N} 的整數中，是 ${a} 的倍數或是 ${b} 的倍數的共有幾個？（設 A 是 ${a} 的倍數、B 是 ${b} 的倍數）`,
        params: { type: 'union' }, answer: { identity: true }, answerText: `${na + nb - nab} 個`, steps: [s1, s2, s3],
      };
    }),
  };

  SB.register(pack);
})();
