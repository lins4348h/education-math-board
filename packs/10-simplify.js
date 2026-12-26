// 內容包：化簡代數式 a(bx + c) − d(ex + f)
// 去第一個括號 → 去第二個括號（前面是減號）→ 合併同類項。
// 誘答卡來自「只乘到第一項」「分配時正負號錯」「減號只乘到第一項」「合併時正負號錯」「x 項和常數硬合併」。
(function () {
  const { buildStep, makeWith, rnd, pick, num, sg, pn, op, term, lin } = SB.tools;
  // 加減的順序不同也算對；往後放的卡片要自己帶正負號，才不會黏成相乘
  const anyOrder = (spec) => {
    const slots = Object.keys(spec.accept[0]), text = (k) => spec.cards.find((c) => c && c.key === k).text, out = [];
    const go = (left, got) => (left.length ? left.forEach((k) => { if (!got.length || /^[+−]/.test(text(k))) go(left.filter((v) => v !== k), [...got, k]); }) : out.push(Object.fromEntries(slots.map((s, i) => [s, got[i]]))));
    go(Object.values(spec.accept[0]), []);
    return { ...spec, accept: [...spec.accept, ...out.filter((a) => slots.some((s) => a[s] !== spec.accept[0][s]))] };
  };

  const pack = {
    id: 'simplify', grade: '七上', title: '化簡代數式', unit: '一元一次方程式（式子的運算）',
    pitch: '括號外的數要乘進每一項，括號前是減號時每一項都要變號；最後把 x 項和常數分開合併。',
    kinds: {
      dist_first_only: '分配律只乘到第一項', dist_sign: '分配時正負號錯', minus_first_only: '減號只乘到第一項',
      combine_sign: '合併時正負號錯', unlike_terms: 'x 項和常數硬合併',
    },
    stepLabels: { first: '去第一個括號', second: '去第二個括號', combine: '合併同類項' },
    make: makeWith('simplify', (rng) => {
      const a = rnd(rng, 2, 5), d = rnd(rng, 2, 5);
      const b = rnd(rng, 1, 5), e = rnd(rng, 1, 5);
      const c = pick(rng, [-1, 1]) * rnd(rng, 1, 9), f = pick(rng, [-1, 1]) * rnd(rng, 1, 9);
      const ab = a * b, ac = a * c, de = d * e, df = d * f;
      const T = ab - de, U = ac - df;
      if (!T || !U || Math.abs(T) > 20 || Math.abs(U) > 40) return null;
      const second = `${d}(${lin([[e, 'x'], [f, '']])})`;
      const stem = `${a}(${lin([[b, 'x'], [c, '']])}) − ${second}`;
      const X1 = term(ab, 'x'), C1 = sg(ac);

      const s1 = buildStep({
        key: 'first', fallback: '前一格放乘開的 x 項，後一格放乘開的常數。', orderFb: '卡片都選對了，只是位置要換：前一格放乘開的 x 項，後一格放乘開的常數。',
        goal: `去第一個括號：${a} 要乘進括號裡的每一項`,
        line: [`${stem} =`, { slot: 'p' }, { slot: 'q' }, `− ${second}`],
        cards: [
          { key: 'px', text: X1 },
          { key: 'qc', text: C1 },
          { key: 'q1', text: sg(c), trap: 'dist_first_only' },
          { key: 'q2', text: sg(-ac), trap: 'dist_sign' },
        ],
        accept: [{ p: 'px', q: 'qc' }],
        diagnose: [
          { when: { q: 'q1' }, kind: 'dist_first_only', fb: `${a} 要乘進每一項：${a} × ${pn(c)} = ${num(ac)}，不能只乘 x。` },
          { when: { q: 'q2' }, kind: 'dist_sign', fb: `${a} × ${pn(c)} 要連同正負號算，等於 ${num(ac)}。` },
        ],
        hints: ['括號外的數要乘進括號裡的「每一項」。', `${a} × ${term(b, 'x')} 和 ${a} × ${pn(c)}。`, `第一格是 ${X1}。`],
      }, rng);

      const X2 = term(-de, 'x', true), C2 = sg(-df);
      const s2 = buildStep(anyOrder({
        key: 'second', fallback: '前一格放乘開的 x 項，後一格放乘開的常數。', orderFb: '卡片都選對了，只是位置要換：前一格放乘開的 x 項，後一格放乘開的常數。',
        goal: `去第二個括號：前面是「− ${d}」，乘進去每一項都要變號`,
        line: [`${X1} ${op(ac)} − ${second} =`, `${X1} ${op(ac)}`, { slot: 'r' }, { slot: 's' }],
        cards: [
          { key: 'rx', text: X2 },
          { key: 'sc', text: C2 },
          { key: 'rw', text: term(de, 'x', true), trap: 'dist_sign' },
          { key: 's1', text: sg(df), trap: 'minus_first_only' },
          { key: 's2', text: sg(f), trap: 'dist_first_only' },
        ],
        accept: [{ r: 'rx', s: 'sc' }],
        diagnose: [
          { when: { s: 's1' }, kind: 'minus_first_only', fb: `− ${d} 要乘進每一項：(−${d}) × ${pn(f)} = ${num(-df)}，第二項也要變號。` },
          { when: { s: 's2' }, kind: 'dist_first_only', fb: `${d} 也要乘到 ${num(f)}：(−${d}) × ${pn(f)} = ${num(-df)}。` },
          { when: { r: 'rw' }, kind: 'dist_sign', fb: `(−${d}) × ${term(e, 'x')} = ${term(-de, 'x')}，前面的減號要一起乘進去。` },
        ],
        hints: [`把「− ${d}」當成一個數，乘進括號裡的每一項。`, `(−${d}) × ${term(e, 'x')} 和 (−${d}) × ${pn(f)}。`, `第一格是 ${X2}。`],
      }), rng);

      const XT = term(T, 'x'), CU = sg(U);
      const full = `${X1} ${op(ac)} − ${de === 1 ? '' : de}x ${op(-df)}`;
      const s3 = buildStep(anyOrder({
        key: 'combine', fallback: '前一格放合併後的 x 項，後一格放合併後的常數。', orderFb: '卡片都選對了，只是位置要換：前一格放合併後的 x 項，後一格放合併後的常數。',
        goal: 'x 項和 x 項合併、常數和常數合併',
        line: [`${full} =`, { slot: 't' }, { slot: 'u' }],
        cards: [
          { key: 'tt', text: XT },
          { key: 'uu', text: CU },
          ab + de !== T && { key: 'tw', text: term(ab + de, 'x'), trap: 'combine_sign' },
          ac + df !== U && { key: 'uw', text: sg(ac + df), trap: 'combine_sign' },
          T + U && { key: 'mx', text: term(T + U, 'x'), trap: 'unlike_terms' },
        ],
        accept: [{ t: 'tt', u: 'uu' }],
        diagnose: [
          { when: { t: 'mx' }, kind: 'unlike_terms', fb: `${XT} 和 ${num(U)} 不是同類項，不能合併，要分開寫：${XT} ${op(U)}。` },
          { when: { t: 'tw' }, kind: 'combine_sign', fb: `x 項要連同正負號合併：${num(ab)} − ${de} = ${num(T)}，得 ${XT}。` },
          { when: { u: 'uw' }, kind: 'combine_sign', fb: `常數要連同正負號合併：${num(ac)} ${op(-df)} = ${num(U)}。` },
        ],
        hints: ['只有同類項才能合併：x 項和 x 項、常數和常數。', `x 項：${num(ab)} − ${de}；常數：${num(ac)} ${op(-df)}。`, `x 項合併後是 ${XT}。`],
      }), rng);

      return { stem: [stem], task: '化簡', params: { a, b, c, d, e, f }, answer: { identity: true }, answerText: `${XT} ${op(U)}`, steps: [s1, s2, s3] };
    }),
  };

  SB.register(pack);
})();
