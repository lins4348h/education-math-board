// 內容包：四分位數與四分位距（資料已由小到大排好，筆數是 8、10、12）
// 求 Q₂（中位數）→ 前半部求 Q₁ → 後半部求 Q₃ → 四分位距 Q₃ − Q₁。
// 誘答卡來自「位置數錯」「用最大最小的平均當中位數」「奇數筆也取平均」「四分位距和全距搞混」。
(function () {
  const { buildStep, makeWith, rnd, pick } = SB.tools;
  const fmt = (v) => String(v);

  const pack = {
    id: 'quartile', grade: '九下', title: '四分位數', unit: '統計（四分位數與四分位距）',
    pitch: '先找中位數 Q₂，把資料分成前半部和後半部；前半部的中位數是 Q₁，後半部的中位數是 Q₃。',
    kinds: {
      median_confused: '和中位數搞混',
      position_wrong: '中間的位置數錯', mid_range: '用最大值和最小值的平均當中位數', odd_average: '奇數筆也取平均（中間只有一個）',
      range_confused: '四分位距和全距搞混',
    },
    stepLabels: { q2: '中位數 Q₂', q1: '第一四分位數 Q₁', q3: '第三四分位數 Q₃', iqr: '四分位距' },
    make: makeWith('quartile', (rng) => {
      const n = pick(rng, [8, 10, 12]);
      const set = new Set();
      while (set.size < n) set.add(rnd(rng, 30, 99));
      const v = [...set].sort((a, b) => a - b);
      const med = (arr, label, name, extraTrap) => {
        const m = arr.length, word = `${name}（${m} 筆）`;
        if (m % 2 === 0) {
          const i = m / 2 - 1, A = arr[i], B = arr[i + 1], Q = (A + B) / 2, nb = arr[i - 1];
          return { Q, step: buildStep({
            key: label, fallback: '括號裡放排在正中間的兩個數，最後一格放它們的平均。', orderFb: '卡片都選對了，只是位置要換：括號裡放排在正中間的兩個數，最後一格放它們的平均。',
        goal: `${word}的中位數：${m} 筆是偶數，取中間兩筆（第 ${i + 1}、${i + 2} 筆）的平均`,
            line: [`${label === 'q2' ? 'Q₂' : label === 'q1' ? 'Q₁' : 'Q₃'} = (`, { slot: 'a' }, '+', { slot: 'b' }, ') ÷ 2 =', { slot: 'v' }],
            cards: [
              { key: 'aa', text: fmt(A) }, { key: 'bb', text: fmt(B) }, { key: 'vv', text: fmt(Q) },
              { key: 'nb', text: fmt(nb), trap: 'position_wrong' },
              extraTrap && extraTrap !== Q && { key: 'mr', text: fmt(extraTrap), trap: 'mid_range' },
            ],
            accept: [{ a: 'aa', b: 'bb', v: 'vv' }, { a: 'bb', b: 'aa', v: 'vv' }],
            diagnose: [
              { when: { a: 'nb' }, kind: 'position_wrong', fb: `${m} 筆的正中間是第 ${i + 1} 筆和第 ${i + 2} 筆：${A} 和 ${B}。` },
              { when: { b: 'nb' }, kind: 'position_wrong', fb: `${m} 筆的正中間是第 ${i + 1} 筆和第 ${i + 2} 筆：${A} 和 ${B}。` },
              { when: { v: 'mr' }, kind: 'mid_range', fb: '這是最大值和最小值的平均，不是中位數。中位數要看「排在正中間」的資料。' },
            ],
            hints: [`${m} 筆，正中間是第 ${i + 1} 和第 ${i + 2} 筆。`, `是 ${A} 和 ${B}。`, `(${A} + ${B}) ÷ 2 = ${Q}。`],
          }, rng) };
        }
        const i = (m - 1) / 2, Q = arr[i], av = (arr[i - 1] + arr[i]) / 2;
        return { Q, step: buildStep({
          key: label, goal: `${word}的中位數：${m} 筆是奇數，正中間只有一筆（第 ${i + 1} 筆）`,
          line: [`${label === 'q1' ? 'Q₁' : 'Q₃'} = ${name}的中位數 =`, { slot: 'v' }],
          cards: [
            { key: 'vv', text: fmt(Q) }, { key: 'va', text: fmt(av), trap: 'odd_average' },
            { key: 'vn', text: fmt(arr[i - 1]), trap: 'position_wrong' },
          ],
          accept: [{ v: 'vv' }],
          diagnose: [
            { when: { v: 'va' }, kind: 'odd_average', fb: `${m} 筆是奇數，正中間只有第 ${i + 1} 筆，不用取平均。` },
            { when: { v: 'vn' }, kind: 'position_wrong', fb: `${m} 筆的正中間是第 ${i + 1} 筆。` },
          ],
          hints: [`${m} 筆是奇數。`, `正中間是第 ${i + 1} 筆。`, `是 ${Q}。`],
        }, rng) };
      };
      const h = n / 2, lo = v.slice(0, h), hi = v.slice(h);
      const r2 = med(v, 'q2', '全部資料', (v[0] + v[n - 1]) / 2);
      const r1 = med(lo, 'q1', '前半部');
      const r3 = med(hi, 'q3', '後半部');
      const iqr = r3.Q - r1.Q, range = v[n - 1] - v[0];
      const s4 = buildStep({
        key: 'iqr', goal: '四分位距 = Q₃ − Q₁',
        line: [`四分位距 = ${r3.Q} − ${r1.Q} =`, { slot: 'v' }],
        cards: [{ key: 'vv', text: fmt(iqr) }, r2.Q !== iqr && r2.Q !== range && { key: 'v2', text: fmt(r2.Q), trap: 'median_confused' }, { key: 'vr', text: fmt(range), trap: 'range_confused' }],
        accept: [{ v: 'vv' }],
        diagnose: [{ when: { v: 'v2' }, kind: 'median_confused', fb: `${fmt(r2.Q)} 是 Q₂（中位數）。四分位距是 Q₃ − Q₁。` }, { when: { v: 'vr' }, kind: 'range_confused', fb: `${range} 是全距（最大值 − 最小值）。四分位距是 Q₃ − Q₁。` }],
        hints: ['四分位距只看中間一半的資料。', `Q₃ = ${r3.Q}，Q₁ = ${r1.Q}。`, `${r3.Q} − ${r1.Q} = ${iqr}。`],
      }, rng);
      return {
        stem: [], story: `下面是 ${n} 位同學的小考成績（已經由小到大排好）：${v.join('、')}。求 Q₁、Q₂、Q₃ 和四分位距。`,
        params: { v }, answer: { identity: true }, answerText: `Q₁ = ${r1.Q}，Q₂ = ${r2.Q}，Q₃ = ${r3.Q}，四分位距 = ${iqr}`,
        steps: [r2.step, r1.step, r3.step, s4],
      };
    }),
  };

  SB.register(pack);
})();
