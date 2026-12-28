// 內容包：多項式的加減（數B 第1冊 3-1，直式）
// 跟上課簡報同一種寫法：只寫係數、同次方上下對齊 → 減法先把下面那一列整列變號 → 一欄一欄加 → 接回 x 的次方。
// 國中八上的 poly-add 是「去括號 → 合併同類項」（橫式，跟國中簡報一樣），兩包分開。
// ⚠️ 數字的出法跟 poly-add 完全相同（連重抽的條件也一樣），題路用種子重建的舊題才不會換數字，不要動。
(function () {
  const { buildStep, makeWith, rnd, pick, num, pn, lin } = SB.tools;

  const pack = {
    id: 'poly-add-b', grade: '數B 第1冊', title: '多項式的加減', unit: '3-1 多項式的基本概念與四則運算',
    pitch: '只寫係數，同次方的上下對齊。減法先把下面那一列「每一個」都變號，再一欄一欄加。',
    kinds: {
      not_distributed: '括號前的減號沒有乘進去', minus_first_only: '減號只乘到第一項', over_flip: '括號前是加號卻變號',
      combine_sign: '合併時正負號錯', unlike_terms: '不同次的項硬合併', back_deg: '次方接錯',
    },
    stepLabels: { expand: '對齊寫好', combine: '一欄一欄加', back: '接回 x 的次方' },
    make: makeWith('poly-add-b', (rng) => {
      const v = () => pick(rng, [-1, 1]) * rnd(rng, 1, 9);
      const a1 = pick(rng, [-1, 1]) * rnd(rng, 1, 6), b1 = v(), c1 = v();
      const a2 = pick(rng, [-1, 1]) * rnd(rng, 1, 6), b2 = v(), c2 = v();
      const minus = rng() < 0.7, o = minus ? -1 : 1;
      const A = a1 + o * a2, B = b1 + o * b2, C = c1 + o * c2;
      if (!A || !B || !C) return null;
      if (A + B && A + B === a1 - o * a2) { for (let i = 0; i < 5; i++) rng(); return null; } // 只為了跟 poly-add 重抽的時機、用掉的亂數一樣
      const P1 = lin([[a1, 'x²'], [b1, 'x'], [c1, '']]), P2 = lin([[a2, 'x²'], [b2, 'x'], [c2, '']]);
      const stem = `(${P1}) ${minus ? '−' : '+'} (${P2})`;
      const S = (n) => (minus ? `−1 × ${pn(n)}` : `+${pn(n)}`);

      const t = minus ? 'minus_first_only' : 'over_flip';
      const flip = (n) => `減號要乘到每一個係數：−${pn(n)} = ${num(-n)}。`, keep = (n) => `是加法，係數照抄 ${num(n)}，不用變號。`;
      const s1 = buildStep({
        key: 'expand', dup: true, fallback: '照 x²、x、常數的欄位，一格一格放。', orderFb: '卡片都選對了，只是位置要換：x²、x、常數要對齊上面那一列。',
        goal: minus ? '減一個多項式：第二個多項式的係數，每一個都要變號' : '加法：把第二個多項式的係數對齊抄下來',
        line: [`${S(a2)} =`, { slot: 'p' }, `，${S(b2)} =`, { slot: 'q' }, `，${S(c2)} =`, { slot: 'r' }],
        cards: [
          { key: 'pp', text: num(o * a2) }, { key: 'qq', text: num(o * b2) }, { key: 'rr', text: num(o * c2) },
          { key: 'pw', text: num(-o * a2), trap: minus ? 'not_distributed' : 'over_flip' },
          { key: 'qw', text: num(-o * b2), trap: t }, { key: 'rw', text: num(-o * c2), trap: t },
        ],
        accept: [{ p: 'pp', q: 'qq', r: 'rr' }],
        diagnose: [
          { when: { p: 'pw' }, kind: minus ? 'not_distributed' : 'over_flip', fb: (minus ? flip : keep)(a2) },
          { when: { q: 'qw' }, kind: t, fb: (minus ? flip : keep)(b2) },
          { when: { r: 'rw' }, kind: t, fb: (minus ? flip : keep)(c2) },
        ],
        hints: [minus ? '減號會讓後面整列都變號。' : '加法不用變號，照抄。', minus ? '正的變負的，負的變正的，三個都要變。' : '照 x²、x、常數的順序抄。', `三格由左到右：${num(o * a2)}、${num(o * b2)}、${num(o * c2)}。`],
      }, rng);

      const s2 = buildStep({
        key: 'combine', dup: true, fallback: '同一欄的兩個數相加，寫在那一欄的下面。', orderFb: '卡片都選對了，只是位置要換：每一欄的答案寫在自己那一欄下面。',
        goal: '一欄一欄加，寫在下面',
        line: [`${num(a1)} + ${pn(o * a2)} =`, { slot: 'p' }, `，${num(b1)} + ${pn(o * b2)} =`, { slot: 'q' }, `，${num(c1)} + ${pn(o * c2)} =`, { slot: 'r' }],
        cards: [
          { key: 'pp', text: num(A) }, { key: 'qq', text: num(B) }, { key: 'rr', text: num(C) },
          { key: 'pw', text: num(a1 - o * a2), trap: 'combine_sign' }, { key: 'qw', text: num(b1 - o * b2), trap: 'combine_sign' },
          A + B && { key: 'pm', text: num(A + B), trap: 'unlike_terms' },
        ],
        accept: [{ p: 'pp', q: 'qq', r: 'rr' }],
        diagnose: [
          { when: { p: 'pm' }, kind: 'unlike_terms', fb: `x² 和 x 次數不同，不能加在一起。x² 這一欄只算 ${num(a1)} + ${pn(o * a2)} = ${num(A)}。` },
          { when: { p: 'pw' }, kind: 'combine_sign', fb: `連同正負號一起加：${num(a1)} + ${pn(o * a2)} = ${num(A)}。` },
          { when: { q: 'qw' }, kind: 'combine_sign', fb: `連同正負號一起加：${num(b1)} + ${pn(o * b2)} = ${num(B)}。` },
        ],
        hints: ['只看同一欄，上下兩個數相加。', `三欄分別是 ${num(a1)} + ${pn(o * a2)}、${num(b1)} + ${pn(o * b2)}、${num(c1)} + ${pn(o * c2)}。`, `三格由左到右：${num(A)}、${num(B)}、${num(C)}。`],
      }, rng);

      const ans = lin([[A, 'x²'], [B, 'x'], [C, '']]), up = lin([[A, 'x³'], [B, 'x²'], [C, 'x']]), rev = lin([[C, 'x²'], [B, 'x'], [A, '']]);
      const s3 = buildStep({
        key: 'back', goal: '把最下面一列的係數接回 x 的次方',
        line: [`(${P1}) ${minus ? '−' : '+'}`, `(${P2}) =`, { slot: 'f' }], // 分兩段，手機才換得了行
        cards: [{ key: 'ff', text: ans }, { key: 'fu', text: up, trap: 'back_deg' }, A !== C && { key: 'fr', text: rev, trap: 'back_deg' }],
        accept: [{ f: 'ff' }],
        diagnose: [
          { when: { f: 'fu' }, kind: 'back_deg', fb: '看最上面標的次方：左邊那一欄是 x²，最右邊那一欄是常數，後面不接 x。' },
          { when: { f: 'fr' }, kind: 'back_deg', fb: '左右反了。最左邊那一欄是 x²，最右邊那一欄是常數。' },
        ],
        hints: ['看每一欄最上面標的是 x²、x 還是常數。', `${num(A)} 接 x²，${num(B)} 接 x，${num(C)} 是常數。`, `答案是 ${ans}。`],
      }, rng);

      const h = (x) => ({ t: x, c: 'h' }), n = (x) => ({ t: x, c: 'n' }), g = (x) => ({ t: num(x), c: 'm' });
      const grid = {
        type: 'sum', cols: 4, coef: true,
        rows: [
          { c: ['', h('x²'), h('x'), h('常數')] },
          { r: 'add', c: [n('第一個'), num(a1), num(b1), num(c1)] },
          ...(minus ? [{ c: [n('第二個'), g(a2), g(b2), g(c2)] }] : []),
          { r: 'add', c: [n(minus ? '變號' : '第二個'), { slot: 'p', k: 0 }, { slot: 'q', k: 0 }, { slot: 'r', k: 0 }] },
          { at: 1, rule: [2, 5] },
          { r: 'tot', at: 1, c: [n('相加'), { slot: 'p', k: 1, c: 'q' }, { slot: 'q', k: 1, c: 'q' }, { slot: 'r', k: 1, c: 'q' }] },
        ],
      };
      return { stem: [stem], task: '化簡', params: { a1, b1, c1, a2, b2, c2, minus }, answer: { identity: true }, answerText: ans, steps: [s1, s2, s3], grid };
    }),
  };

  SB.register(pack);
})();
