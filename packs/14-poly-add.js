// 內容包：多項式的加減 (a₁x² + b₁x + c₁) ± (a₂x² + b₂x + c₂)
// 去括號（同號得正、異號得負）→ 合併同類項。
// 誘答卡來自「括號前的減號沒有乘進去」「減號只乘到第一項」「括號前是加號卻變號」「合併時正負號錯」「不同次的項硬合併」。
(function () {
  const { buildStep, makeWith, rnd, pick, num, sg, term, lin } = SB.tools;
  // 加減的順序不同也算對；往後放的卡片要自己帶正負號，才不會黏成相乘
  const anyOrder = (spec) => {
    const slots = Object.keys(spec.accept[0]), text = (k) => spec.cards.find((c) => c && c.key === k).text, out = [];
    const go = (left, got) => (left.length ? left.forEach((k) => { if (!got.length || /^[+−]/.test(text(k))) go(left.filter((v) => v !== k), [...got, k]); }) : out.push(Object.fromEntries(slots.map((s, i) => [s, got[i]]))));
    go(Object.values(spec.accept[0]), []);
    return { ...spec, accept: [...spec.accept, ...out.filter((a) => slots.some((s) => a[s] !== spec.accept[0][s]))] };
  };

  const T2 = (c, signed) => term(c, 'x²', signed);
  const T1 = (c, signed) => term(c, 'x', signed);

  const pack = {
    id: 'poly-add', grade: '八上', title: '多項式的加減', unit: '乘法公式與多項式（多項式的加減）',
    pitch: '括號前是減號，括號裡每一項都要變號；再把同次的項合併：x² 和 x²、x 和 x、常數和常數。',
    kinds: {
      not_distributed: '括號前的減號沒有乘進去', minus_first_only: '減號只乘到第一項', over_flip: '括號前是加號卻變號',
      combine_sign: '合併時正負號錯', unlike_terms: '不同次的項硬合併',
    },
    stepLabels: { expand: '去括號', combine: '合併同類項' },
    make: makeWith('poly-add', (rng) => {
      const v = () => pick(rng, [-1, 1]) * rnd(rng, 1, 9);
      const a1 = pick(rng, [-1, 1]) * rnd(rng, 1, 6), b1 = v(), c1 = v();
      const a2 = pick(rng, [-1, 1]) * rnd(rng, 1, 6), b2 = v(), c2 = v();
      const minus = rng() < 0.7, o = minus ? -1 : 1;
      const A = a1 + o * a2, B = b1 + o * b2, C = c1 + o * c2;
      if (!A || !B || !C) return null;
      const P1 = lin([[a1, 'x²'], [b1, 'x'], [c1, '']]);
      const P2 = lin([[a2, 'x²'], [b2, 'x'], [c2, '']]);
      const stem = `(${P1}) ${minus ? '−' : '+'} (${P2})`;

      const t = minus ? 'minus_first_only' : 'over_flip';
      const s1 = buildStep(anyOrder({
        key: 'expand', fallback: '照括號裡原來的順序，一項一項放。', orderFb: '卡片都選對了，只是位置要換：照括號裡原來的順序，一項一項放。',
        goal: minus ? '去括號：括號前是減號，括號裡每一項都要變號' : '去括號：括號前是加號，括號裡照抄',
        line: [`${stem} =`, P1, { slot: 'p' }, { slot: 'q' }, { slot: 'r' }],
        cards: [
          { key: 'pp', text: T2(o * a2, true) },
          { key: 'qq', text: T1(o * b2, true) },
          { key: 'rr', text: sg(o * c2) },
          { key: 'pw', text: T2(-o * a2, true), trap: minus ? 'not_distributed' : 'over_flip' },
          { key: 'qw', text: T1(-o * b2, true), trap: t },
          { key: 'rw', text: sg(-o * c2), trap: t },
        ],
        accept: [{ p: 'pp', q: 'qq', r: 'rr' }],
        diagnose: [
          minus
            ? { when: { p: 'pw' }, kind: 'not_distributed', fb: `括號前的「−」要乘進去：−(${T2(a2)}) = ${T2(-a2)}。` }
            : { when: { p: 'pw' }, kind: 'over_flip', fb: '括號前是加號，括號裡每一項照抄，不用變號。' },
          minus
            ? { when: { q: 'qw' }, kind: 'minus_first_only', fb: `減號要乘到括號裡每一項：−(${T1(b2, true)}) 是${b2 < 0 ? '負負得正' : '負正得負'}，寫成 ${T1(-b2, true)}。` }
            : { when: { q: 'qw' }, kind: 'over_flip', fb: '括號前是加號，括號裡每一項照抄，不用變號。' },
          minus
            ? { when: { r: 'rw' }, kind: 'minus_first_only', fb: `減號要乘到括號裡每一項：−(${sg(c2)}) 是${c2 < 0 ? '負負得正' : '負正得負'}，寫成 ${sg(-c2)}。` }
            : { when: { r: 'rw' }, kind: 'over_flip', fb: '括號前是加號，括號裡每一項照抄，不用變號。' },
        ],
        hints: [minus ? '括號前是減號：括號裡每一項都要變號。' : '括號前是加號：括號裡照抄。', minus ? '同號得正、異號得負。' : '每一項的正負號都不變。', `第一格是 ${T2(o * a2, true)}。`],
      }), rng);

      const full = `${P1} ${lin([[o * a2, 'x²'], [o * b2, 'x'], [o * c2, '']]).replace(/^(?!−)/, '+ ').replace(/^−/, '− ')}`;
      const s2 = buildStep(anyOrder({
        key: 'combine', fallback: '照 x² 項、x 項、常數的順序，各放一張。', orderFb: '卡片都選對了，只是位置要換：照 x² 項、x 項、常數的順序，各放一張。',
        goal: '合併同類項：x² 和 x²、x 和 x、常數和常數',
        line: [`${full} =`, { slot: 'p' }, { slot: 'q' }, { slot: 'r' }],
        cards: [
          { key: 'pp', text: T2(A) },
          { key: 'qq', text: T1(B, true) },
          { key: 'rr', text: sg(C) },
          a1 - o * a2 !== A && { key: 'pw', text: T2(a1 - o * a2), trap: 'combine_sign' },
          b1 - o * b2 !== B && { key: 'qw', text: T1(b1 - o * b2, true), trap: 'combine_sign' },
          A + B && { key: 'pm', text: T2(A + B), trap: 'unlike_terms' },
        ],
        accept: [{ p: 'pp', q: 'qq', r: 'rr' }],
        diagnose: [
          { when: { p: 'pm' }, kind: 'unlike_terms', fb: `${T2(A)} 和 ${T1(B)} 次數不同，不是同類項，不能合併。` },
          { when: { p: 'pw' }, kind: 'combine_sign', fb: `x² 項連同正負號合併：${num(a1)} ${o * a2 < 0 ? '−' : '+'} ${Math.abs(a2)} = ${num(A)}，得 ${T2(A)}。` },
          { when: { q: 'qw' }, kind: 'combine_sign', fb: `x 項連同正負號合併：${num(b1)} ${o * b2 < 0 ? '−' : '+'} ${Math.abs(b2)} = ${num(B)}，得 ${T1(B)}。` },
        ],
        hints: ['只有同類項（次數相同）才能合併。', `x² 項：${num(a1)} 和 ${num(o * a2)}；x 項：${num(b1)} 和 ${num(o * b2)}。`, `第一格是 ${T2(A)}。`],
      }), rng);

      return { stem: [stem], task: '化簡', params: { a1, b1, c1, a2, b2, c2, minus }, answer: { identity: true }, answerText: lin([[A, 'x²'], [B, 'x'], [C, '']]), steps: [s1, s2] };
    }),
  };

  SB.register(pack);
})();
