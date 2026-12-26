// 內容包：解一元一次不等式 ax + b ＞ cx + d（＞、＜、≥、≤）
// 移項 → 合併 → 兩邊同除以 x 的係數（除以負數，不等號要變向）。
// 誘答卡來自「移項沒有變號」「合併算錯」「除以負數卻沒變向」「除以正數卻變向」「沒有除以係數」「答案正負號錯」。
(function () {
  const { buildStep, makeWith, rnd, pick, num, sg, pn, op, term, lin } = SB.tools;

  const FLIP = { '>': '<', '<': '>', '≥': '≤', '≤': '≥' };

  const pack = {
    id: 'ineq', grade: '七下', title: '解一元一次不等式', unit: '一元一次不等式',
    pitch: '跟解方程式一樣移項、合併；最後兩邊同除以負數時，不等號要變向。',
    kinds: { op_confuse: '移項時把加減變成除法',
      sign_not_flipped: '移項沒有變號', combine_error: '合併同類項算錯',
      no_flip: '除以負數，不等號沒有變向', wrong_flip: '除以正數，不等號卻變向',
      no_divide: '沒有除以 x 的係數', sign_error: '答案正負號錯',
    },
    stepLabels: { move: '移項', combine: '合併同類項', divide: '兩邊同除以係數' },
    make: makeWith('ineq', (rng) => {
      const o = pick(rng, ['>', '<', '≥', '≤']);
      const a = pick(rng, [-1, 1]) * rnd(rng, 1, 7);
      const c = rng() < 0.4 ? 0 : pick(rng, [-1, 1]) * rnd(rng, 1, 7);
      const A = a - c;
      if (!A || Math.abs(A) === 1 || Math.abs(A) > 9) return null;
      const r = pick(rng, [-1, 1]) * rnd(rng, 1, 8);
      const b = pick(rng, [-1, 1]) * rnd(rng, 1, 12);
      const K = A * r, d = K + b;
      if (!d || Math.abs(d) > 40) return null;
      const fo = A < 0 ? FLIP[o] : o; // 最後的不等號
      const rhs = c ? lin([[c, 'x'], [d, '']]) : num(d);
      const stem = `${lin([[a, 'x'], [b, '']])} ${o} ${rhs}`;

      const s1 = c
        ? buildStep({
          key: 'move', fallback: '放「從另一邊移過來」的那一項：x 項放左邊，常數放右邊。', orderFb: '卡片都選對了，只是位置要換：放「從另一邊移過來」的那一項：x 項放左邊，常數放右邊。',
        goal: '移項：x 項移到左邊、常數移到右邊，移過去要變號（不等號不變）',
          line: [term(a, 'x'), { slot: 'm' }, o, num(d), { slot: 'n' }],
          cards: [
            { key: 'mx', text: term(-c, 'x', true) },
            { key: 'px', text: term(c, 'x', true), trap: 'sign_not_flipped' },
            { key: 'mn', text: sg(-b) },
            { key: 'pk', text: sg(b), trap: 'sign_not_flipped' },
          ],
          accept: [{ m: 'mx', n: 'mn' }],
          diagnose: [
            { when: { m: 'px' }, kind: 'sign_not_flipped', fb: `右邊的 ${term(c, 'x')} 移到左邊要變號，變成 ${term(-c, 'x', true)}。` },
            { when: { n: 'pk' }, kind: 'sign_not_flipped', fb: `左邊的 ${sg(b)} 移到右邊要變號，變成 ${sg(-b)}。` },
          ],
          hints: ['含 x 的項都到左邊，常數都到右邊。', '移過去要變號；移項時不等號的方向不變。', `右邊的 ${term(c, 'x')} 搬到左邊會變成 ${term(-c, 'x', true)}。`],
        }, rng)
        : buildStep({
          key: 'move', fallback: '放「從另一邊移過來」的那一項：x 項放左邊，常數放右邊。', orderFb: '卡片都選對了，只是位置要換：放「從另一邊移過來」的那一項：x 項放左邊，常數放右邊。',
        goal: '移項：常數移到右邊，移過去要變號（不等號不變）',
          line: [term(a, 'x'), o, num(d), { slot: 'n' }],
          cards: [d / b !== d - b && { key: 'pd', text: `÷ ${pn(b)}`, trap: 'op_confuse' }, 
            { key: 'mn', text: sg(-b) },
            { key: 'pk', text: sg(b), trap: 'sign_not_flipped' },
          ],
          accept: [{ n: 'mn' }],
          diagnose: [{ when: { n: 'pd' }, kind: 'op_confuse', fb: `${sg(b)} 是加減，移過去是變號成 ${sg(-b)}，不是變成除法。` }, { when: { n: 'pk' }, kind: 'sign_not_flipped', fb: `左邊的 ${sg(b)} 移到右邊要變號，變成 ${sg(-b)}。` }],
          hints: ['把常數移到右邊。', '移過去要變號；不等號方向不變。', `放 ${sg(-b)}。`],
        }, rng);

      const s2 = buildStep({
        key: 'combine', fallback: '不等號左邊放合併後的 x 項，右邊放合併後的常數。', orderFb: '卡片都選對了，只是位置要換：不等號左邊放合併後的 x 項，右邊放合併後的常數。',
        goal: '合併同類項：左邊合成一個 x 項，右邊合成一個數',
        line: [{ slot: 'l' }, o, { slot: 'r' }],
        cards: [
          { key: 'cl', text: term(A, 'x') },
          { key: 'kr', text: num(K) },
          c && a + c !== A && { key: 'tw', text: term(a + c, 'x'), trap: 'combine_error' },
          { key: 'kw', text: num(d + b), trap: 'combine_error' },
        ],
        accept: [{ l: 'cl', r: 'kr' }],
        diagnose: [
          { when: { l: 'tw' }, kind: 'combine_error', fb: `x 的係數要連同正負號算：${num(a)} ${op(-c)} = ${num(A)}。` },
          { when: { r: 'kw' }, kind: 'combine_error', fb: `常數要連同正負號算：${num(d)} ${op(-b)} = ${num(K)}。` },
        ],
        hints: ['左邊的 x 項合併，右邊的數合併。', `常數：${num(d)} ${op(-b)}。`, `左邊合併後是 ${term(A, 'x')}。`],
      }, rng);

      const s3 = buildStep({
        key: 'divide', fallback: '前一格放不等號，後一格放相除的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放不等號，後一格放相除的結果。',
        goal: `兩邊同除以 ${num(A)}：${A < 0 ? 'x 的係數是負的，想一想不等號的方向' : 'x 的係數是正的，想一想不等號的方向'}`,
        line: ['x', { slot: 'o' }, { slot: 'v' }],
        cards: [
          { key: 'oo', text: fo },
          { key: 'ow', text: FLIP[fo], trap: A < 0 ? 'no_flip' : 'wrong_flip' },
          { key: 'vv', text: num(r) },
          { key: 'vn', text: num(-r), trap: 'sign_error' },
          K !== r && K !== -r && { key: 'vk', text: num(K), trap: 'no_divide' },
        ],
        accept: [{ o: 'oo', v: 'vv' }],
        diagnose: [
          A < 0
            ? { when: { o: 'ow' }, kind: 'no_flip', fb: `兩邊同除以負數 ${num(A)}，不等號要變向：${o} 變成 ${fo}。` }
            : { when: { o: 'ow' }, kind: 'wrong_flip', fb: `除以正數 ${A}，不等號方向不變，還是 ${fo}。` },
          { when: { v: 'vk' }, kind: 'no_divide', fb: `${term(A, 'x')} ${o} ${num(K)}，兩邊還要同除以 ${num(A)}：${num(K)} ÷ ${pn(A)} = ${num(r)}。` },
          { when: { v: 'vn' }, kind: 'sign_error', fb: `${num(K)} ÷ ${pn(A)} 是${r < 0 ? '負' : '正'}數，等於 ${num(r)}。` },
        ],
        hints: [`兩邊同除以 x 的係數 ${num(A)}。`, A < 0 ? '除以負數時，不等號要變向。' : '除以正數時，不等號方向不變。', `x ${fo} ……，右邊是 ${num(K)} ÷ ${pn(A)}。`],
      }, rng);

      return { stem: [stem], task: '解不等式', params: { a, b, c, d, o }, answer: { ineq: { op: fo, x: r } }, answerText: `x ${fo} ${num(r)}`, steps: [s1, s2, s3] };
    }),
  };

  SB.register(pack);
})();
