// 內容包：分式的運算（數B 第1冊 3-3）
// 加減：先通分（分母相乘），分子各乘上「對方的分母」再合併；化簡：分子分母先因式分解，再約掉相同的因式。
// 誘答卡來自「乘錯分母」「減號只變第一項」「因式分解正負號錯」「把 x² 直接約掉」。
(function () {
  const { buildStep, makeWith, rnd, pick, nz, num, lin } = SB.tools;
  const X = (p) => lin([[1, 'x'], [p, '']]);
  const P = (p) => `(${X(p)})`;
  const mul = (A, p) => (A === 1 ? P(p) : `${A}${P(p)}`);
  // 驗算時 x 會代 2、−3、7：分母不能在這些地方是 0
  const okDen = (p) => p && ![-2, 3, -7].includes(p);

  const pack = {
    id: 'frac-alg', grade: '數B 第1冊', title: '分式的運算', unit: '3-3 因式分解與分式',
    pitch: '加減先通分：分子乘上「對方的分母」；化簡先因式分解，只能約掉「因式」，不能約掉「項」。',
    kinds: { no_common: '沒有通分就相加減', wrong_mult: '分子乘錯分母', minus_dist: '減號只變第一項', fsign: '因式分解的正負號錯', cancel_term: '把項（不是因式）約掉' },
    stepLabels: { lcd: '通分', num: '合併分子', factor: '因式分解', cancel: '約分' },
    make: makeWith('frac-alg', (rng) => {
      const type = pick(rng, ['add', 'sub', 'simp']);
      if (type === 'simp') {
        const p = nz(rng, -6, 6), q = nz(rng, -6, 6), r = nz(rng, -6, 6);
        if (!okDen(p) || !okDen(r) || p === q || p === r || q === r || q === -p || r === -p) return null;
        const N = lin([[1, 'x²'], [p + q, 'x'], [p * q, '']]), D = lin([[1, 'x²'], [p + r, 'x'], [p * r, '']]);
        const orig = `[frac:${N}|${D}]`;
        const s1 = buildStep({
          key: 'factor', fallback: '上面放分子分解的結果，下面放分母分解的結果。', orderFb: '卡片都選對了，只是位置要換：上面放分子分解的結果，下面放分母分解的結果。',
        goal: '分子、分母分別因式分解',
          line: [`${orig} =`, { frac: [[{ slot: 'u' }], [{ slot: 'v' }]] }],
          cards: [
            { key: 'uu', text: P(p) + P(q) }, { key: 'vv', text: P(p) + P(r) },
            { key: 'us', text: P(-p) + P(-q), trap: 'fsign' },
          ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { u: 'us' }, kind: 'fsign', fb: `乘開檢查：常數項要是 ${num(p * q)}。` },
            { when: { v: 'us' }, kind: 'fsign', fb: '這是分子的錯誤分解，分母另外分解。' },
          ],
          hints: [`分子：相乘 ${num(p * q)}、相加 ${num(p + q)} 的兩個數。`, `分子 = ${P(p)}${P(q)}。`, `分母 = ${P(p)}${P(r)}。`],
        }, rng);
        const s2 = buildStep({
          key: 'cancel', fallback: '上面放分子約分後剩下的，下面放分母約分後剩下的。', orderFb: '卡片都選對了，只是位置要換：上面放分子約分後剩下的，下面放分母約分後剩下的。',
        goal: `分子分母都有因式 ${P(p)}，約掉`,
          line: [`${orig} =`, { frac: [[{ slot: 'u' }], [{ slot: 'v' }]] }],
          cards: [
            { key: 'uu', text: X(q) }, { key: 'vv', text: X(r) },
            { key: 'ut', text: lin([[p + q, 'x'], [p * q, '']]), trap: 'cancel_term' },
          ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { u: 'ut' }, kind: 'cancel_term', fb: 'x² 是「項」不是「因式」，不能直接約；要約的是乘在一起的因式。' },
            { when: { v: 'ut' }, kind: 'cancel_term', fb: 'x² 是「項」不是「因式」，不能直接約；要約的是乘在一起的因式。' },
          ],
          hints: ['只有相乘的因式才能約。', `分子分母都有 ${P(p)}。`, `剩下 [frac:${X(q)}|${X(r)}]。`],
        }, rng);
        return { stem: [orig], task: '化簡', params: { type }, answer: { identity: true }, answerText: `[frac:${X(q)}|${X(r)}]`, steps: [s1, s2] };
      }

      const A = rnd(rng, 1, 5), B = rnd(rng, 1, 5), p = nz(rng, -6, 6), q = nz(rng, -6, 6);
      if (!okDen(p) || !okDen(q) || p === q) return null;
      const minus = type === 'sub', sg = minus ? '−' : '+', s = minus ? -1 : 1;
      const orig = `[frac:${A}|${X(p)}] ${sg} [frac:${B}|${X(q)}]`, den = `${P(p)}${P(q)}`;
      const s1 = buildStep({
        key: 'lcd', fallback: '每個分子都要乘「對方的分母」，照原來的順序放。', orderFb: '卡片都選對了，只是位置要換：每個分子都要乘「對方的分母」，照原來的順序放。',
        goal: `通分：公分母是 ${den}，分子乘上「對方的分母」`,
        line: [`${orig} =`, { frac: [[{ slot: 'u' }, sg, { slot: 'v' }], [den]] }],
        cards: [
          { key: 'uu', text: mul(A, q) }, { key: 'vv', text: mul(B, p) },
          { key: 'uw', text: mul(A, p), trap: 'wrong_mult' }, mul(B, q) !== mul(A, p) && { key: 'vw', text: mul(B, q), trap: 'wrong_mult' },
        ],
        accept: [{ u: 'uu', v: 'vv' }],
        diagnose: [
          { when: { u: 'uw' }, kind: 'wrong_mult', fb: `[frac:${A}|${X(p)}] 缺的是 ${P(q)}，分子要乘 ${P(q)}。` },
          { when: { v: 'vw' }, kind: 'wrong_mult', fb: `[frac:${B}|${X(q)}] 缺的是 ${P(p)}，分子要乘 ${P(p)}。` },
        ],
        hints: ['分子分母同乘「對方的分母」。', `[frac:${A}|${X(p)}] 乘上 [frac:${X(q)}|${X(q)}]。`, `分子是 ${mul(A, q)} ${sg} ${mul(B, p)}。`],
      }, rng);
      const right = lin([[A + s * B, 'x'], [A * q + s * B * p, '']]);
      const bad = minus ? lin([[A - B, 'x'], [A * q + B * p, '']]) : lin([[A + B, 'x'], [A * p + B * q, '']]);
      const s2 = buildStep({
        key: 'num', goal: minus ? '乘開，減號要變括號裡每一項的號' : '乘開，同類項合併',
        line: [`${orig} =`, { frac: [[{ slot: 'n' }], [den]] }],
        cards: [![right, bad].includes(num(A + s * B)) && { key: 'n0', text: num(A + s * B), trap: 'no_common' }, { key: 'nn', text: right }, bad !== right && { key: 'nb', text: bad, trap: minus ? 'minus_dist' : 'wrong_mult' }],
        accept: [{ n: 'nn' }],
        diagnose: [{ when: { n: 'n0' }, kind: 'no_common', fb: '要先通分：分子要乘上對方的分母，不能直接相加減。' }, { when: { n: 'nb' }, kind: minus ? 'minus_dist' : 'wrong_mult', fb: minus ? `−${mul(B, p)} 的每一項都要變號：${num(-B)}x ${p * B > 0 ? '−' : '+'} ${Math.abs(B * p)}。` : `分子是 ${mul(A, q)} + ${mul(B, p)}，乘的是對方的分母。` }],
        hints: [`${mul(A, q)} = ${lin([[A, 'x'], [A * q, '']])}。`, `${mul(B, p)} = ${lin([[B, 'x'], [B * p, '']])}。`, `分子 = ${right}。`],
      }, rng);
      if (!s2 || s2.cards.length < 2) return null;
      return { stem: [orig], task: '計算', params: { type }, answer: { identity: true }, answerText: `[frac:${right}|${den}]`, steps: [s1, s2] };
    }),
  };

  SB.register(pack);
})();
