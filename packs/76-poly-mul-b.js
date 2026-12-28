// 內容包：多項式的乘法（數B 第1冊 3-1，格子法）
// 跟上課簡報同一種寫法：一個多項式寫上面、一個寫左邊 → 每一格是「左邊 × 上面」→ 把同次方的合併。
// 國中八上的 poly-mul 是分配律（橫式，跟國中簡報一樣），兩包分開。
// ⚠️ 數字的出法跟 poly-mul 完全相同（連重抽的條件也一樣），題路用種子重建的舊題才不會換數字，不要動。
(function () {
  const { buildStep, makeWith, rnd, pick, num, sg, pn, term, lin } = SB.tools;
  // 加減的順序不同也算對；往後放的卡片要自己帶正負號，才不會黏成相乘
  const anyOrder = (spec) => {
    const slots = Object.keys(spec.accept[0]), text = (k) => spec.cards.find((c) => c && c.key === k).text, out = [];
    const go = (left, got) => (left.length ? left.forEach((k) => { if (!got.length || /^[+−]/.test(text(k))) go(left.filter((v) => v !== k), [...got, k]); }) : out.push(Object.fromEntries(slots.map((s, i) => [s, got[i]]))));
    go(Object.values(spec.accept[0]), []);
    return { ...spec, accept: [...spec.accept, ...out.filter((a) => slots.some((s) => a[s] !== spec.accept[0][s]))] };
  };
  const T2 = (c, s) => term(c, 'x²', s), T1 = (c, s) => term(c, 'x', s);
  const sp = (t) => t.replace(/^([+−])/, '$1 '); // 「+6x」寫成「+ 6x」

  const pack = {
    id: 'poly-mul-b', grade: '數B 第1冊', title: '多項式的乘法', unit: '3-1 多項式的基本概念與四則運算',
    pitch: '畫成格子，每一格是「左邊 × 上面」，一格都不會漏。x × x = x²，最後把同次方的合併。',
    kinds: {
      x_times_x: 'x 乘 x 沒有變成 x²', dist_sign: '分配時正負號錯', dist_first_only: '只乘到第一項',
      combine_sign: '合併時正負號錯', unlike_terms: '不同次的項硬合併',
    },
    stepLabels: { first: '第一列', second: '第二列', combine: '合併同類項' },
    make: makeWith('poly-mul-b', (rng) => {
      const a = rnd(rng, 1, 4), c = rnd(rng, 1, 4);
      const b = pick(rng, [-1, 1]) * rnd(rng, 1, 9), d = pick(rng, [-1, 1]) * rnd(rng, 1, 9);
      const ac = a * c, ad = a * d, bc = b * c, bd = b * d, M = ad + bc;
      if (!M) return null;
      if ((!(ad - bc) || ad - bc === M) && !(ac + M)) return null; // 合併那一步至少要有一張誘答卡
      if (Math.abs(b) === 1) { // 只為了跟 poly-mul 重抽的時機、用掉的亂數一樣
        for (let i = 0; i < 5 + (ad - bc && ad - bc !== M ? 1 : 0) + (ac + M ? 1 : 0); i++) rng();
        return null;
      }
      const F1 = lin([[a, 'x'], [b, '']]), F2 = lin([[c, 'x'], [d, '']]);
      const stem = `(${F1})(${F2})`, ax = T1(a), cx = T1(c);
      const sgn = (u, w) => `${pn(u)} × ${pn(w)}：${(u < 0) === (w < 0) ? '同號得正' : '異號得負'}，等於 ${num(u * w)}。`;

      const s1 = buildStep({
        key: 'first', fallback: '每一格是左邊的 × 上面的：前一格是 x² 項，後一格是 x 項。', orderFb: '卡片都選對了，只是位置要換：每一格是「左邊 × 上面」。',
        goal: `第一列：${cx} 乘上面的每一項`,
        line: [`${cx} × (${F1}) =`, { slot: 'p' }, { slot: 'q' }],
        cards: [
          { key: 'pp', text: T2(ac) }, { key: 'qq', text: T1(bc, true) },
          { key: 'px', text: T1(ac), trap: 'x_times_x' }, { key: 'qw', text: T1(-bc, true), trap: 'dist_sign' },
        ],
        accept: [{ p: 'pp', q: 'qq' }],
        diagnose: [
          { when: { p: 'px' }, kind: 'x_times_x', fb: ac === 1 ? 'x × x 是 x²，不是 x。' : `${cx} × ${ax} = ${T2(ac)}，x 也要相乘變成 x²。` },
          { when: { q: 'qw' }, kind: 'dist_sign', fb: `${cx} × ${pn(b)} 要連同正負號算，等於 ${T1(bc)}。` },
        ],
        hints: ['每一格都是「左邊 × 上面」。', `兩格是 ${cx} × ${ax} 和 ${cx} × ${pn(b)}。`, `由左到右是 ${T2(ac)}、${T1(bc)}。`],
      }, rng);

      const s2 = buildStep({
        key: 'second', fallback: '每一格是左邊的 × 上面的：前一格是 x 項，後一格是常數。', orderFb: '卡片都選對了，只是位置要換：每一格是「左邊 × 上面」。',
        goal: `第二列：${num(d)} 乘上面的每一項`,
        line: [`${pn(d)} × (${F1}) =`, { slot: 'r' }, { slot: 's' }],
        cards: [
          { key: 'rr', text: T1(ad, true) }, { key: 'ss', text: sg(bd) },
          Math.abs(d) !== 1 && { key: 'sf', text: sg(b), trap: 'dist_first_only' }, { key: 'sw', text: sg(-bd), trap: 'dist_sign' },
        ],
        accept: [{ r: 'rr', s: 'ss' }],
        diagnose: [
          { when: { s: 'sf' }, kind: 'dist_first_only', fb: `${num(d)} 也要乘到 ${num(b)}：${pn(d)} × ${pn(b)} = ${num(bd)}。` },
          { when: { s: 'sw' }, kind: 'dist_sign', fb: sgn(d, b) },
        ],
        hints: ['跟第一列一樣，每一格都是「左邊 × 上面」。', `兩格是 ${pn(d)} × ${ax} 和 ${pn(d)} × ${pn(b)}。`, `由左到右是 ${T1(ad)}、${num(bd)}。`],
      }, rng);

      const full = `${T2(ac)} ${sp(T1(bc, true))} ${sp(T1(ad, true))} ${sp(sg(bd))}`;
      const s3 = buildStep(anyOrder({
        key: 'combine', fallback: '照 x² 項、x 項、常數的順序，各放一張。', orderFb: '卡片都選對了，只是位置要換：照 x² 項、x 項、常數的順序，各放一張。',
        goal: '四格全部加起來，把兩個 x 項合併',
        line: [`${full} =`, { slot: 'p' }, { slot: 'q' }, { slot: 'r' }],
        cards: [
          { key: 'pp', text: T2(ac) }, { key: 'qq', text: T1(M, true) }, { key: 'rr', text: sg(bd) },
          ad - bc && ad - bc !== M && { key: 'qw', text: T1(ad - bc, true), trap: 'combine_sign' },
          ac + M && { key: 'pm', text: T2(ac + M), trap: 'unlike_terms' },
        ],
        accept: [{ p: 'pp', q: 'qq', r: 'rr' }],
        diagnose: [
          { when: { p: 'pm' }, kind: 'unlike_terms', fb: `${T2(ac)} 和 ${T1(M)} 次數不同，不能合併。` },
          { when: { q: 'qw' }, kind: 'combine_sign', fb: `x 項連同正負號合併：${num(bc)} + ${pn(ad)} = ${num(M)}。` },
        ],
        hints: ['格子裡斜斜相對的那兩格是同類項，只有它們要合併。', `${T1(bc)} 和 ${T1(ad)}：${num(bc)} + ${pn(ad)}。`, `中間是 ${T1(M, true)}。`],
      }), rng);

      const e = (t) => ({ t, c: 'e' });
      const grid = {
        type: 'box', cols: 3,
        rows: [
          { r: 'top', c: ['', e(ax), e(num(b))] },
          { r: 'box', c: [e(cx), { slot: 'p', k: 0, c: 't l' }, { slot: 'q', k: 0, c: 't', done: 's' }] },
          { r: 'box', c: [e(num(d)), { slot: 'r', k: 1, c: 'l', done: 's' }, { slot: 's', k: 1 }] },
        ],
      };
      return { stem: [stem], task: '展開', params: { a, b, c, d }, answer: { identity: true }, answerText: lin([[ac, 'x²'], [M, 'x'], [bd, '']]), steps: [s1, s2, s3], grid };
    }),
  };

  SB.register(pack);
})();
