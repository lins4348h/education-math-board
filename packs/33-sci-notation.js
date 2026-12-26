// 內容包：指數記法與科學記號
// 題型：大數寫成科學記號、小數寫成科學記號（負指數）、科學記號相乘（係數相乘、指數相加，再調整係數）。
// 誘答卡來自「係數不在 1 到 10 之間」「指數數成位數」「小數的指數沒有變負」「指數相乘」「係數相加」「調整係數時指數加減反了」。
(function () {
  const { buildStep, makeWith, rnd, pick } = SB.tools;
  const P10 = (e) => `10^${e < 0 ? '−' + -e : e}`;
  const dec = (m, k) => String(m / 10 ** k); // 345, 2 → "3.45"

  const pack = {
    id: 'sci-notation', grade: '七上', title: '科學記號', unit: '整數的運算（指數記法與科學記號）',
    pitch: '科學記號寫成 a × 10ⁿ，1 ≤ a < 10。大數的 n 是正的，小於 1 的數 n 是負的。',
    kinds: {
      not_1_10: '係數不在 1 到 10 之間', count_digits: '指數數成「位數」（多 1）', neg_exp_sign: '小於 1 的數，指數沒有變負的',
      count_zeros: '小數點移動的位數數錯', exp_mul: '指數相乘（應該相加）', coef_add: '係數相加（應該相乘）', adjust_dir: '調整係數時，指數加減反了',
    },
    stepLabels: { write: '寫成科學記號', mul: '係數相乘、指數相加', adjust: '把係數調到 1～10' },
    make: makeWith('sci-notation', (rng) => {
      const type = pick(rng, ['big', 'small', 'mul']);
      if (type !== 'mul') {
        const len = pick(rng, [2, 3]), m = len === 2 ? rnd(rng, 11, 99) : rnd(rng, 101, 999);
        if (m % 10 === 0) return null;
        const c = dec(m, len - 1), c10 = dec(m, len - 2);
        if (type === 'big') {
          const e = rnd(rng, len, 9), N = String(m) + '0'.repeat(e - (len - 1));
          const s = buildStep({
            key: 'write', fallback: '前一格放係數（1 以上、不到 10），後一格放 10 的次方。', orderFb: '卡片都選對了，只是位置要換：前一格放係數（1 以上、不到 10），後一格放 10 的次方。',
        goal: '係數放在 1 到 10 之間；數一數，小數點往左移了幾位',
            line: [`${N} =`, { slot: 'c' }, '×', { slot: 'p' }],
            cards: [
              { key: 'cc', text: c }, { key: 'pp', text: P10(e) },
              { key: 'cw', text: c10, trap: 'not_1_10' }, { key: 'pw', text: P10(e + 1), trap: 'count_digits' },
            ],
            accept: [{ c: 'cc', p: 'pp' }],
            diagnose: [
              { when: { c: 'cw' }, kind: 'not_1_10', fb: `${c10} 比 10 大。科學記號的係數要在 1 到 10 之間：${c}。` },
              { when: { p: 'pw' }, kind: 'count_digits', fb: `${N} 是 ${N.length} 位數，但小數點只要往左移 ${e} 位（位數 − 1）：${P10(e)}。` },
            ],
            hints: ['係數只留一位整數。', `小數點從 ${N} 的最後面，往左移到 ${c[0]} 的後面，數一數移了幾位。`, `小數點移了 ${e} 位：${P10(e)}。`],
          }, rng);
          return { stem: [N], task: '寫成科學記號', params: { m, e }, answer: { identity: true }, answerText: `${c} × ${P10(e)}`, steps: [s] };
        }
        const e = rnd(rng, 2, 6), N = '0.' + '0'.repeat(e - 1) + String(m);
        const s = buildStep({
          key: 'write', fallback: '前一格放係數（1 以上、不到 10），後一格放 10 的次方。', orderFb: '卡片都選對了，只是位置要換：前一格放係數（1 以上、不到 10），後一格放 10 的次方。',
        goal: `${N} 小於 1：小數點往右移到第一個不是 0 的數字後面，移了幾位，指數就是負幾`,
          line: [`${N} =`, { slot: 'c' }, '×', { slot: 'p' }],
          cards: [
            { key: 'cc', text: c }, { key: 'pp', text: P10(-e) },
            { key: 'pn', text: P10(e), trap: 'neg_exp_sign' }, { key: 'pz', text: P10(-(e - 1)), trap: 'count_zeros' },
            { key: 'cw', text: dec(m, len), trap: 'not_1_10' },
          ],
          accept: [{ c: 'cc', p: 'pp' }],
          diagnose: [
            { when: { p: 'pn' }, kind: 'neg_exp_sign', fb: `${N} 比 1 小，要乘 10 的負次方：${P10(-e)}。` },
            { when: { p: 'pz' }, kind: 'count_zeros', fb: `小數點要移到 ${c[0]} 的後面，一共移 ${e} 位（不是只數 0 的個數）。` },
            { when: { c: 'cw' }, kind: 'not_1_10', fb: `${dec(m, len)} 比 1 小。係數要在 1 到 10 之間：${c}。` },
          ],
          hints: [`係數是 ${c}。`, `小數點從 ${N} 往右移到 ${c[0]} 後面，數一數移了幾位。`, `移了 ${e} 位：${P10(-e)}。`],
        }, rng);
        return { stem: [N], task: '寫成科學記號', params: { m, e }, answer: { identity: true }, answerText: `${c} × ${P10(-e)}`, steps: [s] };
      }

      const a = rnd(rng, 2, 9), b = rnd(rng, 2, 9), m = rnd(rng, 2, 8), n = rnd(rng, 2, 8), ab = a * b;
      if (m * n === m + n) return null;
      const stem = `(${a} × ${P10(m)}) × (${b} × ${P10(n)})`;
      const steps = [buildStep({
        key: 'mul', fallback: '前一格放係數相乘的結果，後一格放 10 的次方。', orderFb: '卡片都選對了，只是位置要換：前一格放係數相乘的結果，後一格放 10 的次方。',
        goal: '係數和係數相乘、10 的次方和 10 的次方相乘（指數相加）',
        line: [`${stem} =`, { slot: 'c' }, '×', { slot: 'p' }],
        cards: [
          { key: 'cc', text: String(ab) }, { key: 'pp', text: P10(m + n) },
          { key: 'pm', text: P10(m * n), trap: 'exp_mul' }, a + b !== ab && { key: 'ca', text: String(a + b), trap: 'coef_add' },
        ],
        accept: [{ c: 'cc', p: 'pp' }],
        diagnose: [
          { when: { p: 'pm' }, kind: 'exp_mul', fb: `同底數相乘，指數相加：${P10(m)} × ${P10(n)} = ${P10(m + n)}。` },
          { when: { c: 'ca' }, kind: 'coef_add', fb: `係數是相乘：${a} × ${b} = ${ab}。` },
        ],
        hints: ['用乘法交換律，把係數放一起、10 的次方放一起。', `${a} × ${b} = ${ab}。`, `${P10(m)} × ${P10(n)} = ${P10(m + n)}。`],
      }, rng)];
      let ans = `${ab} × ${P10(m + n)}`;
      if (ab >= 10) {
        const c = dec(ab, 1);
        steps.push(buildStep({
          key: 'adjust', fallback: '前一格放係數（1 以上、不到 10），後一格放 10 的次方。', orderFb: '卡片都選對了，只是位置要換：前一格放係數（1 以上、不到 10），後一格放 10 的次方。',
        goal: `${ab} 不在 1 到 10 之間：拆成「小數 × 10」，多出來的 10 併進 10 的次方`,
          line: [`${ab} × ${P10(m + n)} =`, { slot: 'c' }, '×', { slot: 'p' }],
          cards: [
            { key: 'cc', text: c }, { key: 'pp', text: P10(m + n + 1) },
            { key: 'pw', text: P10(m + n - 1), trap: 'adjust_dir' }, { key: 'pk', text: P10(m + n), trap: 'not_1_10' },
          ],
          accept: [{ c: 'cc', p: 'pp' }],
          diagnose: [
            { when: { p: 'pw' }, kind: 'adjust_dir', fb: `係數變小了（÷ 10），10 的次方要變大（× 10）：指數 + 1。` },
            { when: { p: 'pk' }, kind: 'not_1_10', fb: `係數除以 10，10 的次方就要乘 10，指數要 + 1。` },
          ],
          hints: [`${ab} = ${c} × 10。`, `10 × ${P10(m + n)} = ${P10(m + n + 1)}。`, `答案是 ${c} × ${P10(m + n + 1)}。`],
        }, rng));
        ans = `${c} × ${P10(m + n + 1)}`;
      }
      return { stem: [stem], task: '計算，用科學記號表示', params: { a, b, m, n }, answer: { identity: true }, answerText: ans, steps };
    }),
  };

  SB.register(pack);
})();
