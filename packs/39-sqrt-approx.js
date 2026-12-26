// 內容包：平方根的範圍與近似值（十分逼近法）
// 找出夾住 N 的兩個連續平方數 → √N 在哪兩個整數之間 →（找小數第一位）→（看百分位，四捨五入）。
// 誘答卡來自「不是相鄰的整數」「忘了開根號，寫成平方數」「小數第一位找錯」「四捨五入取錯」。
(function () {
  const { buildStep, makeWith, rnd, pick } = SB.tools;
  const t1 = (T) => (T / 10).toFixed(1);

  const pack = {
    id: 'sqrt-approx', grade: '八上', title: '平方根與近似值', unit: '平方根與畢氏定理（平方根的近似值）',
    pitch: '先找夾住它的兩個平方數，√N 就在兩個整數之間；再用十分逼近法，一位一位夾出來。',
    kinds: { not_consecutive: '不是相鄰的兩個平方數', forgot_root: '忘了開根號，寫成平方數', tenth_wrong: '小數第一位找錯', round_wrong: '四捨五入取錯' },
    stepLabels: { int: '找相鄰的平方數', root: '√N 的整數範圍', tenth: '小數第一位', round: '四捨五入' },
    make: makeWith('sqrt-approx', (rng) => {
      const N = rnd(rng, 5, 150), a = Math.floor(Math.sqrt(N));
      if (a * a === N || a < 2) return null;
      const steps = [];
      steps.push(buildStep({
        key: 'int', fallback: '前一格放比較小的平方數，後一格放比較大的平方數。', orderFb: '卡片都選對了，只是位置要換：前一格放比較小的平方數，後一格放比較大的平方數。',
        goal: `平方數是 1、4、9、16……：找出最靠近 ${N} 的兩個，一個比它小、一個比它大`,
        line: [{ slot: 'p' }, `< ${N} <`, { slot: 'q' }],
        cards: [
          { key: 'pp', text: String(a * a) }, { key: 'qq', text: String((a + 1) ** 2) },
          { key: 'pw', text: String((a - 1) ** 2), trap: 'not_consecutive' }, { key: 'qw', text: String((a + 2) ** 2), trap: 'not_consecutive' },
        ],
        accept: [{ p: 'pp', q: 'qq' }],
        diagnose: [
          { when: { p: 'pw' }, kind: 'not_consecutive', fb: `${a * a} 也比 ${N} 小，而且更接近。` },
          { when: { q: 'qw' }, kind: 'not_consecutive', fb: `${(a + 1) ** 2} 就比 ${N} 大了，而且更接近。` },
        ],
        hints: ['把 1、2、3……一個一個平方，寫成一列。', `${a}² = ${a * a}，${a + 1}² = ${(a + 1) ** 2}。`, `${a * a} < ${N} < ${(a + 1) ** 2}。`],
      }, rng));
      steps.push(buildStep({
        key: 'root', fallback: '兩格都放開根號以後的整數，小的在前、大的在後。', orderFb: '卡片都選對了，只是位置要換：兩格都放開根號以後的整數，小的在前、大的在後。',
        goal: '三個數都開根號，看夾在哪兩個整數之間',
        line: [{ slot: 'p' }, `< √${N} <`, { slot: 'q' }],
        cards: [
          { key: 'pp', text: String(a) }, { key: 'qq', text: String(a + 1) },
          { key: 'pw', text: String(a * a), trap: 'forgot_root' }, { key: 'qw', text: String((a + 1) ** 2), trap: 'forgot_root' },
        ],
        accept: [{ p: 'pp', q: 'qq' }],
        diagnose: [
          { when: { p: 'pw' }, kind: 'forgot_root', fb: `${a * a} 是平方數，開根號是 ${a}。` },
          { when: { q: 'qw' }, kind: 'forgot_root', fb: `${(a + 1) ** 2} 是平方數，開根號是 ${a + 1}。` },
        ],
        hints: ['上一行的每一個數都開根號。', `√${a * a} = ${a}。`, `${a} < √${N} < ${a + 1}。`],
      }, rng));
      let ans = `${a} < √${N} < ${a + 1}`;
      if (rng() < 0.6) {
        let T = Math.floor(Math.sqrt(100 * N));
        while ((T + 1) ** 2 <= 100 * N) T++;
        while (T * T > 100 * N) T--;
        if (T % 10 === 0) return null;
        steps.push(buildStep({
          key: 'tenth', fallback: '前一格放平方後比較小的，後一格放平方後比較大的。', orderFb: '卡片都選對了，只是位置要換：前一格放平方後比較小的，後一格放平方後比較大的。',
        goal: `十分逼近：試 ${a}.1、${a}.2……的平方，看 ${N} 夾在哪兩個之間`,
          line: [{ slot: 'p' }, `² < ${N} <`, { slot: 'q' }, '²'],
          cards: [
            { key: 'pp', text: t1(T) }, { key: 'qq', text: t1(T + 1) },
            { key: 'pw', text: t1(T - 1), trap: 'tenth_wrong' }, { key: 'qw', text: t1(T + 2), trap: 'tenth_wrong' },
          ],
          accept: [{ p: 'pp', q: 'qq' }],
          diagnose: [
            { when: { p: 'pw' }, kind: 'tenth_wrong', fb: `${t1(T)}² = ${((T * T) / 100).toFixed(2)} 也比 ${N} 小，要找最接近的。` },
            { when: { q: 'qw' }, kind: 'tenth_wrong', fb: `${t1(T + 1)}² = ${(((T + 1) ** 2) / 100).toFixed(2)} 就比 ${N} 大了。` },
          ],
          hints: [`從 ${a}.1 開始算平方。`, `${t1(T)}² = ${((T * T) / 100).toFixed(2)}，${t1(T + 1)}² = ${(((T + 1) ** 2) / 100).toFixed(2)}。`, `${t1(T)}² < ${N} < ${t1(T + 1)}²。`],
        }, rng));
        const h = 10 * T + 5, sq = (h * h) / 10000, up = h * h < 10000 * N;
        const R = up ? t1(T + 1) : t1(T), W = up ? t1(T) : t1(T + 1);
        steps.push(buildStep({
          key: 'round', goal: `四捨五入到小數第一位：看 √${N} 比 ${(h / 100).toFixed(2)} 大還是小`,
          line: [`${(h / 100).toFixed(2)}² = ${sq.toFixed(4)} ${up ? '<' : '>'} ${N}，所以 √${N} ≈`, { slot: 'r' }],
          cards: [{ key: 'r2', text: (h / 100).toFixed(2), trap: 'round_wrong' }, { key: 'rr', text: R }, { key: 'rw', text: W, trap: 'round_wrong' }],
          accept: [{ r: 'rr' }],
          diagnose: [{ when: { r: 'r2' }, kind: 'round_wrong', fb: `${(h / 100).toFixed(2)} 是拿來比大小的數；題目要小數第一位，看要進位還是捨去。` }, { when: { r: 'rw' }, kind: 'round_wrong', fb: up ? `${(h / 100).toFixed(2)}² 比 ${N} 小，所以 √${N} 比 ${(h / 100).toFixed(2)} 大，要進位。` : `${(h / 100).toFixed(2)}² 比 ${N} 大，所以 √${N} 比 ${(h / 100).toFixed(2)} 小，要捨去。` }],
          hints: [`${(h / 100).toFixed(2)} 是 ${t1(T)} 和 ${t1(T + 1)} 的正中間。`, `√${N} 比它${up ? '大' : '小'}。`, `√${N} ≈ ${R}。`],
        }, rng));
        ans = `√${N} ≈ ${R}`;
      }
      return { stem: [], story: steps.length > 2 ? `求 √${N} 的近似值（四捨五入到小數第一位）。` : `√${N} 介於哪兩個相鄰的整數之間？`, params: { N }, answer: { identity: true }, answerText: ans, steps };
    }),
  };

  SB.register(pack);
})();
