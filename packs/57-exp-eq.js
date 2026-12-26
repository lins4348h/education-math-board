// 內容包：指數方程式（數B 第3冊 4-2）
// 兩邊化成同一個底數，指數就相等：2^(x + 1) = 32 → 2^(x + 1) = 2^5 → x + 1 = 5。底數是倒數時：([frac:1|2])^E = 2^(−E)。
// 誘答卡來自「把 N 除以底數當成次方」「次方的次方用加的」「指數直接等於 N」「倒數沒變號」「移項沒變號」。
(function () {
  const { buildStep, makeWith, rnd, pick, nz, num, gcd, fracText, lin, term } = SB.tools;
  const Q = (n, d) => { const g = gcd(n, d) || 1; n /= g; d /= g; if (d < 0) { n = -n; d = -d; } return d === 1 ? num(n) : fracText(n, d); };
  const P = (e) => (/^[\dx]+$/.test(e) ? e : `(${e})`); // 次方是算式時加括號

  const pack = {
    id: 'exp-eq', grade: '數B 第3冊', title: '指數方程式', unit: '4-2 指數函數及其圖形',
    pitch: '兩邊化成同一個底數，指數就相等；底數是倒數時，倒數等於負一次方。',
    kinds: { no_div: '忘了除以係數',
      div: '把 N 除以底數當成次方', add_exp: '次方的次方用加的', eq_N: '指數直接等於右邊的數',
      recip_sign: '倒數沒變號', move_sign: '移項沒變號',
    },
    stepLabels: { base: '化成同底數', solve: '指數相等，解出 x' },
    make: makeWith('exp-eq', (rng) => {
      const type = pick(rng, ['same', 'same', 'recip']);
      const t = pick(rng, [2, 3, 5]), p = pick(rng, [1, 1, 2, 3]), q = nz(rng, -4, 4);
      const E = lin([[p, 'x'], [q, '']]);
      const steps = [];
      let stem, lhsE, j, a, c; // 化成 t^(ax + c) = t^j
      if (type === 'same') {
        const m = t === 2 ? pick(rng, [1, 2, 3]) : pick(rng, [1, 2]), jj = rnd(rng, 1, 7);
        const B = t ** m, N = t ** jj;
        if (N > 3125 || B === N || m === jj) return null;
        a = m * p; c = m * q; lhsE = lin([[a, 'x'], [c, '']]); j = jj;
        stem = `${B}^${P(E)} = ${N}`;
        const wrongAdd = lin([[p, 'x'], [q + m, '']]);
        if (m > 1 && p * (j - c) / a + q + m === j) return null; // 誘答（指數用加的）剛好也對答案成立，換一題
        steps.push(buildStep({
          key: 'base', fallback: '兩邊都寫成同一個底數的次方：一邊含 x，一邊是數字。', orderFb: '卡片都選對了，只是位置要換：兩邊都寫成同一個底數的次方：一邊含 x，一邊是數字。',
        goal: `兩邊都寫成 ${t} 的次方${m === 1 ? '' : '；次方的次方，指數相乘'}`,
          line: [{ slot: 'L' }, '=', { slot: 'R' }],
          cards: [
            { key: 'LL', text: `${t}^${P(lhsE)}` }, m > 1 && { key: 'La', text: `${t}^${P(wrongAdd)}`, trap: 'add_exp' },
            { key: 'RR', text: `${t}^${j}` },
            Number.isInteger(N / t) && N / t !== j && N / t > 1 && { key: 'Rd', text: `${t}^${N / t}`, trap: 'div' },
          ],
          accept: [{ L: 'LL', R: 'RR' }, { L: 'RR', R: 'LL' }],
          diagnose: [
            { when: { L: 'La' }, kind: 'add_exp', fb: `(${t}^${m})^${P(E)}：次方的次方是指數「相乘」，${m} × ${P(E)}。` },
            { when: { R: 'Rd' }, kind: 'div', fb: `${N} 是 ${t} 的幾次方？${t}^${N / t} 太大了，是 ${t} 自乘幾次會得到 ${N}。` },
          ],
          hints: [`都寫成 ${t} 的次方。`, `${N} = ${t}^${j}${m > 1 ? `，${B} = ${t}^${m}` : ''}。`, `${t}^${P(lhsE)} = ${t}^${j}。`],
        }, rng));
        if (steps[0] && steps[0].cards.length < 3) return null;
      } else {
        const jj = rnd(rng, 1, 6), N = t ** jj;
        if (N > 625) return null;
        a = -p; c = -q; lhsE = lin([[a, 'x'], [c, '']]); j = jj;
        stem = `([frac:1|${t}])^${P(E)} = ${N}`;
        steps.push(buildStep({
          key: 'base', fallback: '兩邊都寫成同一個底數的次方：一邊含 x，一邊是數字。', orderFb: '卡片都選對了，只是位置要換：兩邊都寫成同一個底數的次方：一邊含 x，一邊是數字。',
        goal: `[frac:1|${t}] = ${t}^−1：底數換成 ${t}，指數要乘上 −1`,
          line: [{ slot: 'L' }, `= ${t}^${j}`],
          cards: [c !== 0 && { key: 'Lf', text: `${t}^${P(lin([[a, 'x'], [-c, '']]))}`, trap: 'recip_sign' }, { key: 'LL', text: `${t}^${P(lhsE)}` }, { key: 'Ls', text: `${t}^${P(E)}`, trap: 'recip_sign' }],
          accept: [{ L: 'LL' }],
          diagnose: [{ when: { L: 'Lf' }, kind: 'recip_sign', fb: '指數乘上 −1，每一項都要變號，不是只有第一項。' }, { when: { L: 'Ls' }, kind: 'recip_sign', fb: `[frac:1|${t}] 是 ${t}^−1，指數要乘上 −1，每一項都變號。` }],
          hints: [`[frac:1|${t}] = ${t}^−1。`, `指數變成 −1 × ${P(E)}。`, `${t}^${P(lhsE)}。`],
        }, rng));
      }
      const x = (j - c) / a;
      const rhs = stem.split('= ')[1], one = a === 1, Nc = Number(rhs) - c;
      if (!one && j === c) return null; // 移項後是 0，不用再除
      steps.push(buildStep({
        key: 'solve', fallback: '前一格放移項後的數，後一格放 x 的值。', orderFb: '卡片都選對了，只是位置要換：前一格放移項後的數，後一格放 x 的值。',
        goal: `底數相同，指數就相等；移項${one ? '' : '，再除以 x 的係數'}`,
        line: [`${lhsE} = ${j}`, { br: 1 }, ...(one ? [] : [`${term(a, 'x')} =`, { slot: 'm' }, '，']), 'x =', { slot: 'x' }],
        cards: [
          !one && { key: 'mm', text: num(j - c) }, !one && { key: 'mw', text: num(j + c), trap: 'move_sign' },
          { key: 'xx', text: Q(j - c, a) }, { key: 'xw', text: Q(j + c, a), trap: 'move_sign' },
          one && Nc !== j + c && { key: 'xN', text: num(Nc), trap: 'eq_N' }, !one && { key: 'mN', text: num(Nc), trap: 'eq_N' },
        ],
        accept: [one ? { x: 'xx' } : { m: 'mm', x: 'xx' }],
        diagnose: [
          { when: { m: 'mw' }, kind: 'move_sign', fb: `${num(c)} 移到右邊要變號：${j} ${c > 0 ? '−' : '+'} ${Math.abs(c)} = ${num(j - c)}。` },
          { when: { m: 'mN' }, kind: 'eq_N', fb: `比的是指數：右邊要用 ${t}^${j} 的指數 ${j}，不是 ${rhs}。` },
          { when: { x: 'xN' }, kind: 'eq_N', fb: `比的是指數：右邊要用 ${t}^${j} 的指數 ${j}，不是 ${rhs}。` },
          { when: { x: 'mm' }, kind: 'no_div', fb: `${term(a, 'x')} = ${num(j - c)}，還要除以 ${num(a)}。` },
          { when: { x: 'xw' }, kind: 'move_sign', fb: `${num(c)} 移到右邊要變號：${j} ${c > 0 ? '−' : '+'} ${Math.abs(c)} = ${num(j - c)}。` },
        ],
        hints: [`把 ${num(c)} 移到右邊，要變號。`, `右邊是 ${j} ${c > 0 ? '−' : '+'} ${Math.abs(c)} = ${num(j - c)}。`, `x = ${Q(j - c, a)}。`],
      }, rng));
      if (!c || steps.some((s) => !s) || steps[1].cards.length < 2) return null;
      return { stem: [stem], params: { type }, answer: { x }, answerText: `x = ${Q(j - c, a)}`, steps };
    }),
  };

  SB.register(pack);
})();
