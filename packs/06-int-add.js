// 內容包：正負數的加減 (a) − (b) ± (c)
// 先去括號：相鄰兩個符號「同號得正、異號得負」，再由左往右計算。
// 誘答卡來自「同號沒有得正」「異號沒有得負」「異號卻把數字相加」「同號卻把數字相減」「正負號取錯」。
(function () {
  const { buildStep, makeWith, rnd, pick, num, sg, op } = SB.tools;
  // 加減的順序不同也算對；往後放的卡片要自己帶正負號，才不會黏成相乘
  const anyOrder = (spec) => {
    const slots = Object.keys(spec.accept[0]), text = (k) => spec.cards.find((c) => c && c.key === k).text, out = [];
    const go = (left, got) => (left.length ? left.forEach((k) => { if (!got.length || /^[+−]/.test(text(k))) go(left.filter((v) => v !== k), [...got, k]); }) : out.push(Object.fromEntries(slots.map((s, i) => [s, got[i]]))));
    go(Object.values(spec.accept[0]), []);
    return { ...spec, accept: [...spec.accept, ...out.filter((a) => slots.some((s) => a[s] !== spec.accept[0][s]))] };
  };

  const P = (n) => `(${n < 0 ? '−' : '+'}${Math.abs(n)})`; // 題目裡一律帶括號：(−8)、(+5)
  const sgn = (n) => (n < 0 ? -1 : 1);
  const W = (s) => (s < 0 ? '負' : '正');

  // 去括號的一格：運算符號 o（+1 或 −1）碰到數字 n
  function mergeCard(o, n, key) {
    const merged = o * n;
    const same = o === sgn(n);
    return {
      ok: { key, text: sg(merged) },
      trap: { key: `${key}w`, text: sg(-merged), trap: same ? 'same_pos' : 'diff_neg' },
      fb: `「${o < 0 ? '−' : '+'} ${P(n)}」是${W(o)}${W(n)}，${same ? '同號得正' : '異號得負'}，寫成 ${sg(merged)}。`,
      rule: `${W(o)}${W(n)}得${W(merged)}`,
    };
  }

  // x 與 y 相加（y 已經帶好正負號），算出結果的一步
  function addStep(key, goal, x, y, rest, rng) {
    const r = x + y, same = sgn(x) === sgn(y);
    const big = Math.max(Math.abs(x), Math.abs(y)), small = Math.min(Math.abs(x), Math.abs(y));
    const bigOne = Math.abs(x) > Math.abs(y) ? x : y;
    return buildStep({
      key, goal,
      line: [`${num(x)} ${op(y)}${rest ? ` ${rest}` : ''} =`, { slot: 'r' }, ...(rest ? [rest] : [])],
      cards: [
        { key: 'ok', text: num(r) },
        same ? { key: 'ss', text: num(sgn(x) * (big - small)), trap: 'same_sub' } : { key: 'aa', text: num(sgn(r) * (big + small)), trap: 'abs_add' },
        { key: 'sw', text: num(-r), trap: 'sign_wrong' },
      ],
      accept: [{ r: 'ok' }],
      diagnose: [
        same
          ? { when: { r: 'ss' }, kind: 'same_sub', fb: `${num(x)} 和 ${num(y)} 都是${W(x)}的，數字要相加：${Math.abs(x)} + ${Math.abs(y)} = ${Math.abs(r)}，得 ${num(r)}。` }
          : { when: { r: 'aa' }, kind: 'abs_add', fb: `${num(x)} 和 ${sg(y)} 一正一負，數字要相減：${big} − ${small} = ${Math.abs(r)}，再看誰的數字大，得 ${num(r)}。` },
        { when: { r: 'sw' }, kind: 'sign_wrong', fb: same ? `兩個都是${W(x)}的，答案也是${W(r)}的：${num(r)}。` : `${big} 比 ${small} 大，答案跟著 ${num(bigOne)} 是${W(r)}的：${num(r)}。` },
      ],
      hints: same
        ? ['先看兩個數是不是同號。', `都是${W(x)}的：數字相加 ${Math.abs(x)} + ${Math.abs(y)}，符號不變。`, `答案是 ${num(r)}。`]
        : ['先看兩個數是不是同號。', `一正一負：數字相減 ${big} − ${small}，符號跟著數字大的。`, `答案是 ${num(r)}。`],
    }, rng);
  }

  const pack = {
    id: 'int-add', grade: '七上', title: '正負數的加減', unit: '整數的運算（加法與減法）',
    pitch: '先去括號：兩個符號碰在一起，同號得正、異號得負。再由左往右算。',
    kinds: {
      same_pos: '同號沒有得正（例：負負得負）', diff_neg: '異號沒有得負（例：正負得正）',
      abs_add: '一正一負卻把數字相加', same_sub: '同號卻把數字相減', sign_wrong: '正負號取錯',
    },
    stepLabels: { merge: '去括號（符號化簡）', first: '算前兩項', last: '算出答案' },
    make: makeWith('int-add', (rng) => {
      const a = pick(rng, [-1, 1]) * rnd(rng, 2, 15);
      const b = pick(rng, [-1, 1]) * rnd(rng, 2, 15);
      const c = pick(rng, [-1, 1]) * rnd(rng, 2, 15);
      const o2 = pick(rng, [1, -1]);
      const y1 = -b, y2 = o2 * c; // 去括號後第二、三項
      const r1 = a + y1, r2 = r1 + y2;
      // 第 2 步要練「一正一負」，所以 a 和 y1 異號；兩步結果都不為 0、不要太大
      if (sgn(a) === sgn(y1) || !r1 || !r2 || Math.abs(r1) === Math.abs(y2) || Math.abs(r2) > 30) return null;
      const stem = `${P(a)} − ${P(b)} ${o2 < 0 ? '−' : '+'} ${P(c)}`;

      const m1 = mergeCard(-1, b, 'p'), m2 = mergeCard(o2, c, 'q');
      const s1 = buildStep(anyOrder({
        key: 'merge', fallback: '每個數去掉括號後，帶著自己的正負號，一格放一個。', orderFb: '卡片都選對了，只是位置要換：每個數去掉括號後，帶著自己的正負號，一格放一個。',
        goal: '去括號：兩個符號碰在一起，同號得正、異號得負',
        line: [`${stem} =`, num(a), { slot: 'p' }, { slot: 'q' }],
        cards: [m1.ok, m2.ok, m1.trap, { ...m2.trap, key: 'qw' }],
        accept: [{ p: 'p', q: 'q' }],
        diagnose: [
          { when: { p: 'pw' }, kind: m1.trap.trap, fb: m1.fb },
          { when: { q: 'qw' }, kind: m2.trap.trap, fb: m2.fb },
        ],
        hints: ['看括號外的符號和括號裡的符號：同號得正、異號得負。', `「− ${P(b)}」：${m1.rule}。`, `第一格是 ${m1.ok.text}。`],
      }), rng);
      const s2 = addStep('first', '由左往右，先算前兩項', a, y1, op(y2), rng);
      const s3 = addStep('last', '再算最後一項', r1, y2, '', rng);
      return { stem: [stem], task: '計算', params: { a, b, c, o2 }, answer: { identity: true }, answerText: num(r2), steps: [s1, s2, s3] };
    }),
  };

  SB.register(pack);
})();
