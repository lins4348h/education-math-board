// 內容包：比例式 a : b = E : c 或 a : b = c : E（E 是 x 或 x ± k）
// 外項乘積＝內項乘積 →（有括號時）去括號 → 移項 → 求出 x。
// 誘答卡來自「外項內項配錯」「式子沒加括號」「只乘到第一項」「分配時正負號錯」「移項沒有變號」「除錯數」「分子分母顛倒」「答案正負號錯」。
(function () {
  const { buildStep, makeWith, divideStep, rnd, pick, gcd, num, sg, pn, op, term } = SB.tools;
  const divideFb = (st) => st && { ...st, fallback: '分子放右邊的常數，分母放 x 的係數，最後一格放相除的結果。', orderFb: '卡片都選對了，只是位置要換：分子放右邊的常數，分母放 x 的係數，最後一格放相除的結果。' };

  const pack = {
    id: 'ratio', grade: '七下', title: '比例式', unit: '比例（比例式）',
    pitch: '比例式裡，外項相乘等於內項相乘。x 在算式裡時，整個式子要加括號再乘。',
    kinds: {
      wrong_pair: '外項內項配錯', no_paren: '式子沒加括號', dist_first_only: '分配律只乘到第一項', dist_sign: '分配時正負號錯',
      sign_not_flipped: '移項沒有變號', divide_wrong_object: '除以錯的數', frac_inverted: '分子分母顛倒', sign_error: '答案正負號錯',
    },
    stepLabels: { cross: '外項乘積＝內項乘積', expand: '去括號', move: '移項', divide: '求出 x' },
    make: makeWith('ratio', (rng) => {
      // 先決定 a : b（最簡）與倍數 g，再決定 x 放在內項還是外項
      const a = rnd(rng, 1, 9), b = rnd(rng, 2, 9), g = rnd(rng, 2, 6);
      if (a === b || gcd(a, b) !== 1) return null;
      const inner = rng() < 0.5; // true：a : b = E : c；false：a : b = c : E
      const k = rng() < 0.4 ? 0 : pick(rng, [-1, 1]) * rnd(rng, 1, 6);
      // 內項：E 的值 = a·g、c = b·g；外項：c = a·g、E 的值 = b·g
      const c = inner ? b * g : a * g;
      const t = inner ? a * g : b * g;
      const x = t - k;
      if (!x || c > 60) return null;
      const E = k ? `(x ${op(k)})` : 'x';
      const Ebare = k ? `x ${op(k)}` : '';
      const stem = inner ? `${a} : ${b} = ${E} : ${c}` : `${a} : ${b} = ${c} : ${E}`;
      // 外項：a 和 第四項；內項：b 和 第三項
      const outer2 = inner ? String(c) : E, in2 = inner ? E : String(c);
      const s1 = buildStep({
        key: 'cross', goal: '外項乘積＝內項乘積：頭尾兩個相乘，等於中間兩個相乘',
        line: [`${a} ×`, { slot: 'o' }, '=', { slot: 'i1' }, '×', { slot: 'i2' }],
        cards: [
          { key: 'O', text: outer2 },
          { key: 'B', text: String(b) },
          { key: 'I', text: in2 },
          { key: 'A', text: String(a), trap: 'wrong_pair' },
          k && { key: 'N', text: Ebare, trap: 'no_paren' },
        ],
        accept: [{ o: 'O', i1: 'B', i2: 'I' }, { o: 'O', i1: 'I', i2: 'B' }],
        diagnose: [
          { when: { o: ['B', 'I'] }, kind: 'wrong_pair', fb: `比例式 ${stem}：外項是頭尾的 ${a} 和 ${outer2}，所以 ${a} 要乘 ${outer2}。` },
          { when: { i1: 'A' }, kind: 'wrong_pair', fb: `${a} 是外項，已經放在左邊了；右邊是內項 ${b} 和 ${in2} 相乘。` },
          { when: { i2: 'A' }, kind: 'wrong_pair', fb: `${a} 是外項，已經放在左邊了；右邊是內項 ${b} 和 ${in2} 相乘。` },
          { when: { o: 'A' }, kind: 'wrong_pair', fb: `${a} 已經在左邊了，要乘的是另一個外項 ${outer2}。` },
          { when: { o: 'N' }, kind: 'no_paren', fb: `x ${op(k)} 是一整個量，相乘時要加括號：${E}。` },
          { when: { i1: 'N' }, kind: 'no_paren', fb: `x ${op(k)} 是一整個量，相乘時要加括號：${E}。` },
          { when: { i2: 'N' }, kind: 'no_paren', fb: `x ${op(k)} 是一整個量，相乘時要加括號：${E}。` },
        ],
        hints: ['比例式「頭尾」是外項，「中間」是內項。', `外項：${a} 和 ${outer2}；內項：${b} 和 ${in2}。`, `${a} 要乘 ${outer2}。`],
      }, rng);

      // 把 x 那一邊整理成 m·E = N
      const m = inner ? b : a, N = inner ? a * c : b * c;
      const steps = [s1];
      if (k) {
        steps.push(buildStep({
          key: 'expand', fallback: '前一格放乘開的 x 項，後一格放乘開的常數。', orderFb: '卡片都選對了，只是位置要換：前一格放乘開的 x 項，後一格放乘開的常數。',
        goal: `去括號：${m} 要乘進括號裡的每一項`,
          line: [{ slot: 'p' }, { slot: 'q' }, '=', num(N)],
          cards: [
            { key: 'px', text: term(m, 'x') },
            { key: 'qk', text: sg(m * k) },
            { key: 't1', text: sg(k), trap: 'dist_first_only' },
            { key: 't2', text: sg(-m * k), trap: 'dist_sign' },
          ],
          accept: [{ p: 'px', q: 'qk' }],
          diagnose: [
            { when: { q: 't1' }, kind: 'dist_first_only', fb: `${m} 要乘進每一項：${m} × ${pn(k)} = ${num(m * k)}。` },
            { when: { q: 't2' }, kind: 'dist_sign', fb: `${m} × ${pn(k)} 要連同正負號算，等於 ${num(m * k)}。` },
          ],
          hints: [`把 ${m}${E} = ${N} 的括號拿掉。`, `${m} × x 和 ${m} × ${pn(k)}。`, `第一格是 ${term(m, 'x')}。`],
        }, rng));
        const K = N - m * k;
        steps.push(buildStep({
          key: 'move', fallback: '前一格放移過來、變號後的數，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放移過來、變號後的數，後一格放算出來的結果。',
        goal: '移項：常數移到右邊要變號',
          line: [term(m, 'x'), '=', num(N), { slot: 'n' }, '=', { slot: 'r' }],
          cards: [
            { key: 'mn', text: sg(-m * k) },
            { key: 'pk', text: sg(m * k), trap: 'sign_not_flipped' },
            { key: 'rk', text: num(K) },
            { key: 'rw', text: num(N + m * k), trap: 'sign_not_flipped' },
          ],
          accept: [{ n: 'mn', r: 'rk' }],
          diagnose: [
            { when: { n: 'pk' }, kind: 'sign_not_flipped', fb: `左邊的 ${sg(m * k)} 移到右邊要變號，變成 ${sg(-m * k)}。` },
            { when: { r: 'rw' }, kind: 'sign_not_flipped', fb: `${num(N)} ${op(-m * k)} = ${num(K)}。` },
          ],
          hints: ['把常數移到等號右邊。', '移過去要變號。', `右邊是 ${num(N)} ${op(-m * k)}。`],
        }, rng));
        steps.push(divideFb(divideStep(rng, { A: m, K, x, wrongCoef: inner ? a : b, label: `不是另一個數 ${inner ? a : b}` })));
      } else {
        steps.push(divideFb(divideStep(rng, { A: m, K: N, x, wrongCoef: inner ? a : b, label: `不是另一個數 ${inner ? a : b}` })));
      }
      return { stem: [stem], task: '解比例式', params: { a, b, c, k, inner }, answer: { x }, answerText: `x = ${num(x)}`, steps };
    }),
  };

  SB.register(pack);
})();
