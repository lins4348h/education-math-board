// 內容包：一元二次方程式應用題（長方形面積、連續正整數／連續正偶數的乘積）
// 列式 → 展開並整理成 ＝ 0 → 因式分解 → 求解並檢驗（負的不合）。
// 誘答卡來自「關係寫反」「把『多 k』寫成『k 倍』」「連續整數差錯」「只乘到第一項」「移項沒有變號」「因式的正負號錯」「負的解沒有捨去」「解的正負號錯」。
(function () {
  const { buildStep, makeWith, rnd, pick, num, sg, op, term, lin } = SB.tools;
  // 加減的順序不同也算對；往後放的卡片要自己帶正負號，才不會黏成相乘
  const anyOrder = (spec) => {
    const slots = Object.keys(spec.accept[0]), text = (k) => spec.cards.find((c) => c && c.key === k).text, out = [];
    const go = (left, got) => (left.length ? left.forEach((k) => { if (!got.length || /^[+−]/.test(text(k))) go(left.filter((v) => v !== k), [...got, k]); }) : out.push(Object.fromEntries(slots.map((s, i) => [s, got[i]]))));
    go(Object.values(spec.accept[0]), []);
    return { ...spec, accept: [...spec.accept, ...out.filter((a) => slots.some((s) => a[s] !== spec.accept[0][s]))] };
  };

  const pack = {
    id: 'quad-word', grade: '八上', title: '一元二次應用題', unit: '一元二次方程式（應用問題）',
    pitch: '設未知數、列出方程式、整理成 ＝ 0 再因式分解；最後要檢查答案合不合理，長度和正整數不能是負的。',
    kinds: {
      wrong_relation: '關係寫反（多寫成少）', times_vs_more: '把「多 k」寫成「k 倍」', consec_step: '連續數相差錯',
      dist_first_only: '只乘到第一項', move_sign: '移項沒有變號', pair_sign: '因式的正負號錯',
      negative_root: '負的解沒有捨去', root_sign: '解的正負號錯',
    },
    stepLabels: { equation: '列式', expand: '整理成 ＝ 0', factor: '因式分解', solve: '求解並檢驗' },
    make: makeWith('quad-word', (rng) => {
      const type = pick(rng, ['rect', 'rect', 'int', 'even']);
      let w, k, story, unit, ask, eqTraps;
      if (type === 'rect') {
        w = rnd(rng, 2, 12); k = rnd(rng, 2, 8);
        story = `一個長方形的長比寬多 ${k} 公分，面積是 ${w * (w + k)} 平方公分。這個長方形的寬是多少公分？（設寬是 x 公分）`;
        unit = '公分'; ask = '寬';
        eqTraps = [
          { key: 't1', text: `x − ${k}`, trap: 'wrong_relation', fb: `長比寬「多」${k} 公分，所以長是 x + ${k}。` },
          { key: 't2', text: `${k}x`, trap: 'times_vs_more', fb: `「多 ${k}」是加 ${k}，不是 ${k} 倍：長是 x + ${k}。` },
        ];
      } else {
        k = type === 'int' ? 1 : 2;
        w = type === 'int' ? rnd(rng, 3, 15) : 2 * rnd(rng, 2, 8);
        story = type === 'int'
          ? `兩個連續正整數的乘積是 ${w * (w + 1)}。較小的數是多少？（設較小的數是 x）`
          : `兩個連續正偶數的乘積是 ${w * (w + 2)}。較小的數是多少？（設較小的數是 x）`;
        unit = ''; ask = '較小的數';
        eqTraps = [
          { key: 't1', text: `x − ${k}`, trap: 'wrong_relation', fb: `較大的數比 x 多 ${k}，是 x + ${k}。` },
          { key: 't2', text: `x + ${3 - k}`, trap: 'consec_step', fb: type === 'int' ? '連續整數相差 1：較大的數是 x + 1。' : '連續偶數相差 2：較大的數是 x + 2。' },
        ];
      }
      const A = w * (w + k), big = w + k;

      const s1 = buildStep({
        key: 'equation', goal: type === 'rect' ? '列式：長 × 寬 = 面積' : '列式：較小的數 × 較大的數 = 乘積',
        line: ['x(', { slot: 'e' }, `) = ${A}`],
        cards: [{ key: 'ok', text: `x + ${k}` }, ...eqTraps.map(({ fb, ...c }) => c)],
        accept: [{ e: 'ok' }],
        diagnose: eqTraps.map((t) => ({ when: { e: t.key }, kind: t.trap, fb: t.fb })),
        hints: [type === 'rect' ? '先把「長」用 x 表示。' : '先把「較大的數」用 x 表示。', type === 'rect' ? `長比寬多 ${k}。` : `相差 ${k}。`, `是 x + ${k}。`],
      }, rng);

      const s2 = buildStep(anyOrder({
        key: 'expand', fallback: '照 x² 項、x 項、常數的順序，各放一張。', orderFb: '卡片都選對了，只是位置要換：照 x² 項、x 項、常數的順序，各放一張。',
        goal: '去括號，再把右邊的數移到左邊，整理成 ＝ 0',
        line: [{ slot: 'p' }, { slot: 'q' }, { slot: 'r' }, '= 0'],
        cards: [
          { key: 'pp', text: 'x²' },
          { key: 'qq', text: term(k, 'x', true) },
          { key: 'rr', text: sg(-A) },
          { key: 'qf', text: sg(k), trap: 'dist_first_only' },
          { key: 'rw', text: sg(A), trap: 'move_sign' },
        ],
        accept: [{ p: 'pp', q: 'qq', r: 'rr' }],
        diagnose: [
          { when: { q: 'qf' }, kind: 'dist_first_only', fb: `x 要乘進括號裡每一項：x × ${k} = ${term(k, 'x')}。` },
          { when: { r: 'rw' }, kind: 'move_sign', fb: `右邊的 ${A} 移到左邊要變號，變成 ${sg(-A)}。` },
        ],
        hints: [`x(x + ${k}) = x² + ${term(k, 'x')}。`, `再把 ${A} 移到左邊，要變號。`, `最後一格是 ${sg(-A)}。`],
      }), rng);

      const s3 = buildStep({
        key: 'factor', goal: `因式分解：找兩個數，相乘是 ${num(-A)}、相加是 ${k}`,
        line: ['(x', { slot: 'p' }, ')(x', { slot: 'q' }, ') = 0'],
        cards: [
          { key: 'pp', text: sg(-w) },
          { key: 'qq', text: sg(big) },
          { key: 'pw', text: sg(w), trap: 'pair_sign' },
          { key: 'qw', text: sg(-big), trap: 'pair_sign' },
        ],
        accept: [{ p: 'pp', q: 'qq' }, { p: 'qq', q: 'pp' }],
        diagnose: [
          { when: { p: ['pw', 'qw'] }, kind: 'pair_sign', fb: `相乘要是 ${num(-A)}（一正一負）、相加要是 ${k}：是 ${num(-w)} 和 ${sg(big)}。` },
          { when: { q: ['pw', 'qw'] }, kind: 'pair_sign', fb: `相乘要是 ${num(-A)}（一正一負）、相加要是 ${k}：是 ${num(-w)} 和 ${sg(big)}。` },
        ],
        hints: [`${num(-A)} 是負的：兩個數一正一負。`, `相加是 ${k}：正的那個比較大。`, `其中一個是 ${sg(big)}。`],
      }, rng);

      const s4 = buildStep({
        key: 'solve', goal: `解出 x，再檢查：${type === 'rect' ? '長度不能是負的' : '題目要的是正數，負的要捨去'}`,
        line: ['x =', { slot: 'x' }, '，負的不合'],
        cards: [
          { key: 'ok', text: num(w) },
          { key: 'ng', text: num(-big), trap: 'negative_root' },
          { key: 'sg', text: num(-w), trap: 'root_sign' },
        ],
        accept: [{ x: 'ok' }],
        diagnose: [
          { when: { x: 'ng' }, kind: 'negative_root', fb: `x = ${num(-big)} 是方程式的解，但${type === 'rect' ? '寬不能是負的' : '題目要的是正數'}，要捨去。` },
          { when: { x: 'sg' }, kind: 'root_sign', fb: `x − ${w} = 0，x = ${w}：數字移過去要變號。` },
        ],
        hints: [`x − ${w} = 0 或 x + ${big} = 0。`, `兩個解是 ${w} 和 ${num(-big)}，哪一個合理？`, `x = ${w}。`],
      }, rng);

      return {
        stem: [], story, params: { type, w, k }, answer: { x: w, roots: [w, -big] },
        answerText: `${ask}是 ${w}${unit ? ` ${unit}` : ''}`, steps: [s1, s2, s3, s4],
      };
    }),
  };

  SB.register(pack);
})();
