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
    stepLabels: { base: '化成同底數', expo: '指數相等', solve: '解出 x' },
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
          key: 'base', goal: m === 1 ? `${N} 寫成 ${t} 的次方` : `${B} = ${t}^${m}、${N} 寫成 ${t} 的次方；次方的次方，指數相乘`,
          line: [{ slot: 'L' }, '=', { slot: 'R' }],
          cards: [
            { key: 'LL', text: `${t}^${P(lhsE)}` }, m > 1 && { key: 'La', text: `${t}^${P(wrongAdd)}`, trap: 'add_exp' },
            { key: 'RR', text: `${t}^${j}` },
            Number.isInteger(N / t) && N / t !== j && N / t > 1 && { key: 'Rd', text: `${t}^${N / t}`, trap: 'div' },
          ],
          accept: [{ L: 'LL', R: 'RR' }],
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
          key: 'base', goal: `[frac:1|${t}] = ${t}^−1：底數換成 ${t}，指數要乘上 −1`,
          line: [{ slot: 'L' }, `= ${t}^${j}`],
          cards: [c !== 0 && { key: 'Lf', text: `${t}^${P(lin([[a, 'x'], [-c, '']]))}`, trap: 'recip_sign' }, { key: 'LL', text: `${t}^${P(lhsE)}` }, { key: 'Ls', text: `${t}^${P(E)}`, trap: 'recip_sign' }],
          accept: [{ L: 'LL' }],
          diagnose: [{ when: { L: 'Lf' }, kind: 'recip_sign', fb: '指數乘上 −1，每一項都要變號，不是只有第一項。' }, { when: { L: 'Ls' }, kind: 'recip_sign', fb: `[frac:1|${t}] 是 ${t}^−1，指數要乘上 −1，每一項都變號。` }],
          hints: [`[frac:1|${t}] = ${t}^−1。`, `指數變成 −1 × ${P(E)}。`, `${t}^${P(lhsE)}。`],
        }, rng));
      }
      const x = (j - c) / a;
      steps.push(buildStep({
        key: 'expo', goal: '底數相同，指數相等',
        line: [{ slot: 'u' }, '=', { slot: 'v' }],
        cards: [
          { key: 'uu', text: lhsE }, { key: 'vv', text: String(j) },
          { key: 'vN', text: stem.split('= ')[1], trap: 'eq_N' },
        ],
        accept: [{ u: 'uu', v: 'vv' }, { u: 'vv', v: 'uu' }],
        diagnose: [
          { when: { v: 'vN' }, kind: 'eq_N', fb: `要先把 ${stem.split('= ')[1]} 寫成 ${t}^${j}，比的是指數。` },
          { when: { u: 'vN' }, kind: 'eq_N', fb: `要先把 ${stem.split('= ')[1]} 寫成 ${t}^${j}，比的是指數。` },
        ],
        hints: ['底數一樣，指數就要一樣。', `左邊的指數是 ${lhsE}。`, `${lhsE} = ${j}。`],
      }, rng));
      const wrong = (j + c) / a;
      steps.push(buildStep({
        key: 'solve', goal: '解一元一次方程式',
        line: ['x =', { slot: 'x' }],
        cards: [a !== 1 && j - c !== 0 && (j + c) / a !== j - c && { key: 'xd', text: num(j - c), trap: 'no_div' }, { key: 'xx', text: Q(j - c, a) }, wrong !== x && { key: 'xw', text: Q(j + c, a), trap: 'move_sign' }],
        accept: [{ x: 'xx' }],
        diagnose: [{ when: { x: 'xd' }, kind: 'no_div', fb: `${term(a, 'x')} = ${num(j - c)}，還要除以 ${num(a)}。` }, { when: { x: 'xw' }, kind: 'move_sign', fb: `${num(c)} 移到右邊要變號：${term(a, 'x')} = ${j} ${c > 0 ? '−' : '+'} ${Math.abs(c)}。` }],
        hints: ['常數移到右邊（變號），再除以 x 的係數。', `${term(a, 'x')} = ${num(j - c)}。`, `x = ${Q(j - c, a)}。`],
      }, rng));
      if (!c || steps.some((s) => !s) || steps[2].cards.length < 2) return null;
      return { stem: [stem], params: { type }, answer: { x }, answerText: `x = ${Q(j - c, a)}`, steps };
    }),
  };

  SB.register(pack);
})();
