// 內容包：正負數的加減 a − (b) ± (c)
// 先把減法變成加上相反數，再由左往右兩兩相加。誘答卡來自「減號後面沒變號」「不該變的也變號」「異號卻相加」「同號卻相減」「正負號取錯」。
(function () {
  const { buildStep, makeWith, rnd, pick, num } = SB.tools;

  const P = (n) => `(${n < 0 ? '−' : '+'}${Math.abs(n)})`; // 一律帶括號：(−8)、(+5)
  const sgn = (n) => (n < 0 ? -1 : 1);
  // x + y 的兩種常見算錯：異號卻把絕對值相加、同號卻把絕對值相減；再加上正負號取錯
  function addTraps(x, y) {
    const r = x + y;
    const traps = [];
    if (sgn(x) !== sgn(y)) traps.push({ key: 'aa', text: num(sgn(r) * (Math.abs(x) + Math.abs(y))), trap: 'abs_add' });
    else traps.push({ key: 'ss', text: num(sgn(x) * Math.abs(Math.abs(x) - Math.abs(y))), trap: 'same_sub' });
    traps.push({ key: 'sw', text: num(-r), trap: 'sign_wrong' });
    return traps;
  }
  function addFb(x, y) {
    const r = x + y;
    const same = sgn(x) === sgn(y);
    return {
      abs_add: `${num(x)} 和 ${num(y)} 一正一負，要把絕對值「相減」：${Math.max(Math.abs(x), Math.abs(y))} − ${Math.min(Math.abs(x), Math.abs(y))} = ${Math.abs(r)}，再取絕對值大的符號，得 ${num(r)}。`,
      same_sub: `${num(x)} 和 ${num(y)} 同號，要把絕對值「相加」：${Math.abs(x)} + ${Math.abs(y)} = ${Math.abs(r)}，符號不變，得 ${num(r)}。`,
      sign_wrong: same
        ? `兩個數都是${x < 0 ? '負' : '正'}數，加起來也是${r < 0 ? '負' : '正'}數，等於 ${num(r)}。`
        : `一正一負時，答案的符號跟著絕對值比較大的數：${Math.abs(x) > Math.abs(y) ? num(x) : num(y)} 比較大，所以是 ${num(r)}。`,
    };
  }
  function addHints(x, y) {
    const r = x + y;
    return sgn(x) === sgn(y)
      ? ['先看兩個數是不是同號。', `同號相加：絕對值相加 ${Math.abs(x)} + ${Math.abs(y)}，符號不變。`, `答案是 ${num(r)}。`]
      : ['先看兩個數是不是同號。', `一正一負：絕對值相減 ${Math.max(Math.abs(x), Math.abs(y))} − ${Math.min(Math.abs(x), Math.abs(y))}，取絕對值大的符號。`, `答案是 ${num(r)}。`];
  }
  function addStep(key, goal, left, x, y, rest, rng) {
    const r = x + y;
    const fb = addFb(x, y);
    const traps = addTraps(x, y);
    return buildStep({
      key, goal,
      line: [`${left} =`, { slot: 'r' }, ...(rest ? [rest] : [])],
      cards: [{ key: 'ok', text: num(r) }, ...traps],
      accept: [{ r: 'ok' }],
      diagnose: traps.map((t) => ({ when: { r: t.key }, kind: t.trap, fb: fb[t.trap] })),
      hints: addHints(x, y),
    }, rng);
  }

  const pack = {
    id: 'int-add', grade: '七上', title: '正負數的加減', unit: '整數的運算（加法與減法）',
    pitch: '減去一個數，等於加上它的相反數。先把減法變加法，再兩兩相加。',
    kinds: {
      sub_no_flip: '減號後面的數沒有變號', over_flip: '不該變號的數也變號了',
      abs_add: '異號相加卻把絕對值相加', same_sub: '同號相加卻把絕對值相減', sign_wrong: '正負號取錯',
    },
    stepLabels: { flip: '減法變加法', first: '算前兩項', last: '算出答案' },
    make: makeWith('int-add', (rng) => {
      const a = pick(rng, [-1, 1]) * rnd(rng, 2, 15);
      const b = pick(rng, [-1, 1]) * rnd(rng, 2, 15);
      const c = pick(rng, [-1, 1]) * rnd(rng, 2, 15);
      const op2 = pick(rng, ['+', '−']);
      const c2 = op2 === '+' ? c : -c; // 第三項變成加法後的數
      const r1 = a - b, r2 = r1 + c2;
      // 第 2 步要練「異號相加」，所以 a 和 −b 異號；兩步的結果都不為 0、不要太大
      if (sgn(a) === sgn(-b) || !r1 || !r2 || Math.abs(r1) === Math.abs(c2) || Math.abs(r2) > 30) return null;
      const stem = `${P(a)} − ${P(b)} ${op2} ${P(c)}`;

      const s1 = buildStep({
        key: 'flip', goal: '減法變加法：減去一個數，等於加上它的相反數',
        line: [`${stem} =`, `${P(a)} +`, { slot: 'p' }, '+', { slot: 'q' }],
        cards: [
          { key: 'pb', text: P(-b) },
          { key: 'qc', text: P(c2) },
          { key: 'nb', text: P(b), trap: 'sub_no_flip' },
          { key: 'tc', text: P(-c2), trap: op2 === '−' ? 'sub_no_flip' : 'over_flip' },
        ],
        accept: [{ p: 'pb', q: 'qc' }],
        diagnose: [
          { when: { p: 'nb' }, kind: 'sub_no_flip', fb: `「− ${P(b)}」改成加法時，後面的數要變成相反數：+ ${P(-b)}。` },
          op2 === '−'
            ? { when: { q: 'tc' }, kind: 'sub_no_flip', fb: `「− ${P(c)}」也是減法，改成加法時要變成相反數：+ ${P(-c)}。` }
            : { when: { q: 'tc' }, kind: 'over_flip', fb: `「+ ${P(c)}」本來就是加法，不用變號，照抄 ${P(c)}。` },
        ],
        hints: ['只有「減號後面」的數要變號，加號後面的數照抄。', `− ${P(b)} 變成 + ${P(-b)}。`, `第一格放 ${P(-b)}。`],
      }, rng);
      const s2 = addStep('first', '由左往右，先算前兩項', `${P(a)} + ${P(-b)} + ${P(c2)}`, a, -b, `+ ${P(c2)}`, rng);
      const s3 = addStep('last', '再加上最後一項', `${num(r1)} + ${P(c2)}`, r1, c2, '', rng);
      return { stem: [stem], task: '計算', params: { a, b, c, op2 }, answer: { identity: true }, answerText: num(r2), steps: [s1, s2, s3] };
    }),
  };

  SB.register(pack);
})();
