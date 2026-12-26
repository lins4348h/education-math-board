// 內容包：多項式的乘法 (ax + b)(cx + d)
// 第一項乘進去 → 第二項乘進去 → 合併同類項。
// 誘答卡來自「x 乘 x 沒有變成 x²」「分配時正負號錯」「只乘到第一項」「合併時正負號錯」「不同次的項硬合併」。
(function () {
  const { buildStep, makeWith, rnd, pick, num, sg, pn, term, lin } = SB.tools;
  // 加減的順序不同也算對；往後放的卡片要自己帶正負號，才不會黏成相乘
  const anyOrder = (spec) => {
    const slots = Object.keys(spec.accept[0]), text = (k) => spec.cards.find((c) => c && c.key === k).text, out = [];
    const go = (left, got) => (left.length ? left.forEach((k) => { if (!got.length || /^[+−]/.test(text(k))) go(left.filter((v) => v !== k), [...got, k]); }) : out.push(Object.fromEntries(slots.map((s, i) => [s, got[i]]))));
    go(Object.values(spec.accept[0]), []);
    return { ...spec, accept: [...spec.accept, ...out.filter((a) => slots.some((s) => a[s] !== spec.accept[0][s]))] };
  };

  const T2 = (c, s) => term(c, 'x²', s);
  const T1 = (c, s) => term(c, 'x', s);
  const sp = (t) => t.replace(/^([+−])/, '$1 '); // 「+6x」寫成「+ 6x」

  const pack = {
    id: 'poly-mul', grade: '八上', title: '多項式的乘法', unit: '乘法公式與多項式（多項式的乘法）',
    pitch: '前面括號的每一項，都要乘以後面括號的每一項；x × x = x²。最後合併同類項。',
    kinds: {
      x_times_x: 'x 乘 x 沒有變成 x²', dist_sign: '分配時正負號錯', dist_first_only: '只乘到第一項',
      combine_sign: '合併時正負號錯', unlike_terms: '不同次的項硬合併',
    },
    stepLabels: { first: '第一項乘進去', second: '第二項乘進去', combine: '合併同類項' },
    make: makeWith('poly-mul', (rng) => {
      const a = rnd(rng, 1, 4), c = rnd(rng, 1, 4);
      const b = pick(rng, [-1, 1]) * rnd(rng, 1, 9), d = pick(rng, [-1, 1]) * rnd(rng, 1, 9);
      const ac = a * c, ad = a * d, bc = b * c, bd = b * d, M = ad + bc;
      if (!M) return null;
      if ((!(ad - bc) || ad - bc === M) && !(ac + M)) return null; // 合併那一步至少要有一張誘答卡
      const F1 = lin([[a, 'x'], [b, '']]), F2 = lin([[c, 'x'], [d, '']]);
      const stem = `(${F1})(${F2})`;
      const ax = T1(a);
      const rest = `${b < 0 ? '−' : '+'} ${Math.abs(b)}(${F2})`;

      const s1 = buildStep({
        key: 'first', fallback: '前一格放 x² 項，後一格放 x 項。', orderFb: '卡片都選對了，只是位置要換：前一格放 x² 項，後一格放 x 項。',
        goal: `第一項 ${ax} 乘以後面括號的每一項`,
        line: [`${stem} =`, { slot: 'p' }, { slot: 'q' }, rest],
        cards: [
          { key: 'pp', text: T2(ac) },
          { key: 'qq', text: T1(ad, true) },
          { key: 'px', text: T1(ac), trap: 'x_times_x' },
          { key: 'qw', text: T1(-ad, true), trap: 'dist_sign' },
        ],
        accept: [{ p: 'pp', q: 'qq' }],
        diagnose: [
          { when: { p: 'px' }, kind: 'x_times_x', fb: ac === 1 && a === 1 ? 'x × x 是 x²，不是 x。' : `${ax} × ${T1(c)} = ${T2(ac)}，x 也要相乘變成 x²。` },
          { when: { q: 'qw' }, kind: 'dist_sign', fb: `${ax} × ${pn(d)} 要連同正負號算，等於 ${T1(ad)}。` },
        ],
        hints: [`把 ${ax} 乘進 (${F2}) 的每一項。`, `${ax} × ${T1(c)} 和 ${ax} × ${pn(d)}。`, `第一格是 ${T2(ac)}。`],
      }, rng);

      const s2 = buildStep(anyOrder({
        key: 'second', fallback: '前一格放 x 項，後一格放常數。', orderFb: '卡片都選對了，只是位置要換：前一格放 x 項，後一格放常數。',
        goal: `第二項 ${num(b)} 乘以後面括號的每一項`,
        line: [`${T2(ac)} ${sp(T1(ad, true))} ${rest} =`, `${T2(ac)} ${sp(T1(ad, true))}`, { slot: 'r' }, { slot: 's' }],
        cards: [
          { key: 'rr', text: T1(bc, true) },
          { key: 'ss', text: sg(bd) },
          { key: 'sf', text: sg(d), trap: 'dist_first_only' },
          { key: 'sw', text: sg(-bd), trap: 'dist_sign' },
        ],
        accept: [{ r: 'rr', s: 'ss' }],
        diagnose: [
          { when: { s: 'sf' }, kind: 'dist_first_only', fb: `${num(b)} 也要乘到 ${num(d)}：${pn(b)} × ${pn(d)} = ${num(bd)}。` },
          { when: { s: 'sw' }, kind: 'dist_sign', fb: `${pn(b)} × ${pn(d)}：${(b < 0) === (d < 0) ? '同號得正' : '異號得負'}，等於 ${num(bd)}。` },
        ],
        hints: [`把 ${num(b)} 乘進 (${F2}) 的每一項。`, `${pn(b)} × ${T1(c)} 和 ${pn(b)} × ${pn(d)}。`, `第一格是 ${T1(bc, true)}。`],
      }), rng);

      const full = `${T2(ac)} ${sp(T1(ad, true))} ${sp(T1(bc, true))} ${sp(sg(bd))}`;
      const s3 = buildStep(anyOrder({
        key: 'combine', fallback: '照 x² 項、x 項、常數的順序，各放一張。', orderFb: '卡片都選對了，只是位置要換：照 x² 項、x 項、常數的順序，各放一張。',
        goal: '合併同類項：兩個 x 項合併',
        line: [`${full} =`, { slot: 'p' }, { slot: 'q' }, { slot: 'r' }],
        cards: [
          { key: 'pp', text: T2(ac) },
          { key: 'qq', text: T1(M, true) },
          { key: 'rr', text: sg(bd) },
          ad - bc && ad - bc !== M && { key: 'qw', text: T1(ad - bc, true), trap: 'combine_sign' },
          ac + M && { key: 'pm', text: T2(ac + M), trap: 'unlike_terms' },
        ],
        accept: [{ p: 'pp', q: 'qq', r: 'rr' }],
        diagnose: [
          { when: { p: 'pm' }, kind: 'unlike_terms', fb: `${T2(ac)} 和 ${T1(M)} 次數不同，不能合併。` },
          { when: { q: 'qw' }, kind: 'combine_sign', fb: `x 項連同正負號合併：${num(ad)} ${bc < 0 ? '−' : '+'} ${Math.abs(bc)} = ${num(M)}。` },
        ],
        hints: ['只有同類項才能合併：這題只有兩個 x 項要合併。', `${T1(ad)} 和 ${T1(bc, true)}：${num(ad)} ${bc < 0 ? '−' : '+'} ${Math.abs(bc)}。`, `中間是 ${T1(M, true)}。`],
      }), rng);

      return { stem: [stem], task: '展開', params: { a, b, c, d }, answer: { identity: true }, answerText: lin([[ac, 'x²'], [M, 'x'], [bd, '']]), steps: [s1, s2, s3] };
    }),
  };

  SB.register(pack);
})();
