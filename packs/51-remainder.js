// 內容包：餘式定理與因式定理（數B 第1冊 3-2）
// f(x) 除以 x − a 的餘式 = f(a)；x − a 是因式 ⇔ f(a) = 0。
// 誘答卡來自「代入的數正負號錯」「負數的偶次方算成負的」「移項沒變號」。
(function () {
  const { buildStep, makeWith, rnd, pick, nz, num, pn, op, lin } = SB.tools;
  const SUP = { 2: '²', 3: '³' };
  // 把 r 代進 Σ c·x^p，寫成「2 × (−2)³ − 3 × (−2)² + 4」
  function subText(terms, r) {
    let out = '';
    for (const [c, p] of terms) {
      if (!c) continue;
      const a = Math.abs(c);
      const body = p === 0 ? String(a) : `${a === 1 ? '' : `${a} × `}${pn(r)}${SUP[p] || ''}`;
      out += out ? ` ${c < 0 ? '−' : '+'} ${body}` : (c < 0 ? '−' : '') + body;
    }
    return out;
  }
  const valOf = (terms, r, badNeg) => terms.reduce((t, [c, p]) => t + c * (badNeg && r < 0 && p % 2 === 0 && p > 0 ? -(Math.abs(r) ** p) : r ** p), 0);
  const divisor = (r) => lin([[1, 'x'], [-r, '']]);
  const kt = (r) => `${r < 0 ? '−' : '+'} ${Math.abs(r) === 1 ? '' : Math.abs(r)}k`;

  const pack = {
    id: 'remainder', grade: '數B 第1冊', title: '餘式定理與因式定理', unit: '3-2 除法原理與餘式定理',
    pitch: 'f(x) 除以 x − a，餘式就是 f(a)；x − a 是因式，就是 f(a) = 0。',
    kinds: { zero_in: '代 0 進去', sign: '代入的數正負號錯', neg_pow: '負數的偶次方算成負的', move_sign: '移項沒變號' },
    stepLabels: { which: '要代哪個數', sub: '代入計算', solve: '解出 k' },
    make: makeWith('remainder', (rng) => {
      const type = pick(rng, ['rem', 'rem', 'coef', 'fac']);
      const r = nz(rng, -3, 3);
      const which = buildStep({
        key: 'which', goal: `除式 ${divisor(r)} = 0 時 x = ?，就代這個數`,
        line: ['餘式 = f(', { slot: 'r' }, ')'],
        cards: [{ key: 'r0', text: '0', trap: 'zero_in' }, { key: 'rr', text: num(r) }, { key: 'rs', text: num(-r), trap: 'sign' }],
        accept: [{ r: 'rr' }],
        diagnose: [{ when: { r: 'r0' }, kind: 'zero_in', fb: `代 0 只會得到常數項；要代讓除式 ${divisor(r)} = 0 的數。` }, { when: { r: 'rs' }, kind: 'sign', fb: `${divisor(r)} = 0 → x = ${num(r)}，正負號跟除式裡相反。` }],
        hints: ['餘式定理：f(x) 除以 x − a 的餘式是 f(a)。', `${divisor(r)} = 0 時 x 是多少？`, `代 x = ${num(r)}。`],
      }, rng);
      const F = `f(${num(r)})`;

      if (type === 'rem') {
        const terms = [[nz(rng, -3, 3), 3], [rnd(rng, -4, 4), 2], [rnd(rng, -5, 5), 1], [nz(rng, -9, 9), 0]];
        const R = valOf(terms, r), bad = valOf(terms, r, true), flip = valOf(terms, -r);
        const s2 = buildStep({
          key: 'sub', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: `把 x = ${num(r)} 代進 f(x)，負數要加括號`,
          line: [`${F} =`, { slot: 'e' }, '=', { slot: 'v' }],
          cards: [
            { key: 'ee', text: subText(terms, r) }, flip !== R && { key: 'es', text: subText(terms, -r), trap: 'sign' },
            { key: 'vv', text: num(R) }, bad !== R && { key: 'vb', text: num(bad), trap: 'neg_pow' },
            flip !== R && flip !== bad && { key: 'vf', text: num(flip), trap: 'sign' },
          ],
          accept: [{ e: 'ee', v: 'vv' }],
          diagnose: [
            { when: { e: 'es' }, kind: 'sign', fb: `要代的是 ${num(r)}。` },
            { when: { v: 'vb' }, kind: 'neg_pow', fb: `${pn(r)}² = ${r * r}：負數的偶次方是正的。` },
            { when: { v: 'vf' }, kind: 'sign', fb: `算的是 f(${num(-r)})，要代 ${num(r)}。` },
          ],
          hints: ['每個 x 都換成這個數。', `${pn(r)}² = ${r * r}，${pn(r)}³ = ${num(r ** 3)}。`, `${F} = ${num(R)}。`],
        }, rng);
        if (!s2 || s2.cards.length < 3) return null;
        const fx = lin(terms.map(([c, p]) => [c, p === 0 ? '' : p === 1 ? 'x' : `x${SUP[p]}`]));
        return {
          stem: [], story: `求 f(x) = ${fx} 除以 ${divisor(r)} 的餘式。`, params: { type },
          answer: { identity: true, names: { [F]: R } }, answerText: `餘式是 ${num(R)}`, steps: [which, s2],
        };
      }

      // coef／fac：f(x) = x³ + a x² + kx + c，已知 f(r) = R，求 k
      const a = rnd(rng, -3, 3), k = nz(rng, -6, 6), R = type === 'fac' ? 0 : nz(rng, -8, 8);
      const c = R - (r ** 3 + a * r * r + k * r);
      if (!c || Math.abs(c) > 30) return null;
      const C = r ** 3 + a * r * r + c - R; // r·k + C = 0
      const known = [[1, 3], [a, 2]];
      const subK = `${subText(known, r)} ${kt(r)} ${op(c)}`;
      const fx = lin([[1, 'x³'], [a, 'x²'], [1, 'kx'], [c, '']]);
      if ((-r) ** 3 + a * r * r - k * r + c === R) return null; // 代錯成 −r 剛好也等於餘式時，誘答會變成對的
      const s2 = buildStep({
        key: 'sub', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: type === 'fac' ? `${divisor(r)} 是因式 → ${F} = 0` : `餘式是 ${num(R)} → ${F} = ${num(R)}`,
        line: [`${F} =`, { slot: 'e' }, `= ${num(R)}`],
        cards: [k !== 0 && { key: 'ek', text: `${subText(known, r)} ${kt(-r)} ${op(c)}`, trap: 'sign' }, { key: 'ee', text: subK }, { key: 'es', text: `${subText(known, -r)} ${kt(-r)} ${op(c)}`, trap: 'sign' }],
        accept: [{ e: 'ee' }],
        diagnose: [{ when: { e: 'ek' }, kind: 'sign', fb: `kx 的 x 也要代 ${num(r)}。` }, { when: { e: 'es' }, kind: 'sign', fb: `要代的是 ${num(r)}。` }],
        hints: ['每個 x 都換成這個數，k 先留著。', `${pn(r)}³ = ${num(r ** 3)}。`, `${F} = ${subK}。`],
      }, rng);
      const kLine = `${r === 1 ? '' : r === -1 ? '−' : num(r)}k`;
      const s3 = buildStep({
        key: 'solve', fallback: '前一格放移項後的數，後一格放相除的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放移項後的數，後一格放相除的結果。',
        goal: '整理成 □k = □，再除以 k 的係數',
        line: [`${kLine} =`, { slot: 'm' }, '，k =', { slot: 'k' }],
        cards: [
          { key: 'mm', text: num(-C) }, { key: 'mw', text: num(C), trap: 'move_sign' },
          { key: 'kk', text: num(k) }, { key: 'kw', text: num(-k), trap: 'move_sign' },
        ],
        accept: [{ m: 'mm', k: 'kk' }],
        diagnose: [
          { when: { m: 'mw' }, kind: 'move_sign', fb: `常數移到等號另一邊要變號。` },
          { when: { k: 'kw' }, kind: 'move_sign', fb: `${kLine} = ${num(-C)}，兩邊同除以 ${num(r)}。` },
        ],
        hints: [`把常數合併：${num(C + R)}，移到右邊。`, `${kLine} = ${num(-C)}。`, `k = ${num(-C)} ÷ ${pn(r)} = ${num(k)}。`],
      }, rng);
      const story = type === 'fac'
        ? `已知 ${divisor(r)} 是 f(x) = ${fx} 的因式，求 k。`
        : `已知 f(x) = ${fx} 除以 ${divisor(r)} 的餘式是 ${num(R)}，求 k。`;
      if (C === 0 || C === -C) return null;
      return { stem: [], story, params: { type }, answer: { vars: { k }, names: { [F]: R } }, answerText: `k = ${num(k)}`, steps: [which, s2, s3] };
    }),
  };

  SB.register(pack);
})();
