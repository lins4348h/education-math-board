// 內容包：綜合除法（數B 第1冊 3-1）、用綜合除法求函數值（3-2）
// 跟上課簡報同一種寫法：左邊寫讓除式 = 0 的數 → 第一個係數抄下來 → 乘、往下加，一格一格做到底 → 最後一格是餘式，也就是 f(k)。
// 誘答卡來自「左邊的數沒變號」「乘的時候正負號錯」「往下加算成減」「商的次數沒有少 1」「看錯格子」。
(function () {
  const { buildStep, makeWith, rnd, pick, nz, num, pn, lin } = SB.tools;
  const P3 = ['x³', 'x²', 'x', ''], P2 = ['x²', 'x', ''];
  const poly = (cs, ps) => lin(cs.map((c, i) => [c, ps[i]]));

  const pack = (id, val) => ({
    id, grade: '數B 第1冊',
    title: val ? '用綜合除法求函數值' : '綜合除法',
    unit: val ? '3-2 除法原理與餘式定理' : '3-1 多項式的基本概念與四則運算',
    pitch: val
      ? 'f(k) 就是 f(x) 除以 x − k 的餘式，所以綜合除法的最後一格就是答案，不用算大次方。'
      : '除以 x − k：左邊寫 k，第一個係數抄下來，之後都是「乘 k、往下加」。缺項要補 0。',
    kinds: {
      k_sign: '左邊的數正負號錯', zero_in: '左邊寫成 0', mul_sign: '乘的時候正負號錯', add_sub: '往下加算成減',
      ...(val ? { rem_const: '寫成原來的常數項' } : { deg_up: '商的次數沒有少 1' }), rem_pos: '餘式看錯格子',
    },
    stepLabels: { left: '左邊的數', r1: '第一次乘、加', r2: '第二次乘、加', r3: '第三次乘、加', result: val ? '讀出函數值' : '寫出商式與餘式' },
    make: makeWith(id, (rng) => {
      const k = val ? pick(rng, [-1, 1]) * rnd(rng, 2, 5) : nz(rng, -4, 4);
      const a = pick(rng, [1, 1, 2, 3]), b1 = nz(rng, -7, 7), b2 = nz(rng, -9, 9), r = rnd(rng, -20, 20);
      const b = [a, b1, b2, r], cs = [a, b1 - a * k, b2 - b1 * k, r - b2 * k];
      if (!cs[3] || (!cs[1] && !cs[2]) || cs.some((c) => Math.abs(c) > 30) || b2 === r) return null;
      const f = poly(cs, P3), div = lin([[1, 'x'], [-k, '']]), F = `f(${num(k)})`;
      const miss = !cs[1] ? 'x²' : !cs[2] ? 'x' : '';

      const s1 = buildStep({
        key: 'left',
        goal: val ? `${F} 就是 f(x) 除以 ${div} 的餘式。左邊要寫哪個數？` : `除式 ${div} = 0 時 x 是多少？寫在最左邊`,
        scaffold: miss ? `f(x) 缺 ${miss} 項，上面那一格要補 0。`.replace('f(x)', val ? 'f(x)' : '被除式') : '',
        line: [`${div} = x − (`, { slot: 'k' }, ')'],
        cards: [{ key: 'kk', text: num(k) }, { key: 'ks', text: num(-k), trap: 'k_sign' }, { key: 'k0', text: '0', trap: 'zero_in' }],
        accept: [{ k: 'kk' }],
        diagnose: [
          { when: { k: 'ks' }, kind: 'k_sign', fb: `${div} = 0 → x = ${num(k)}，正負號跟除式裡的相反。` },
          { when: { k: 'k0' }, kind: 'zero_in', fb: `要寫的是「讓 ${div} 變成 0 的 x」，也就是 x = ${num(k)}。` },
        ],
        hints: ['左邊寫的是讓除式等於 0 的數。', `解 ${div} = 0。`, `x = ${num(k)}，左邊寫 ${num(k)}。`],
      }, rng);

      const N = ['一', '二', '三'];
      const round = (i) => {
        const p = b[i - 1], u = p * k, c = cs[i], v = b[i];
        return buildStep({
          key: `r${i}`, dup: true,
          fallback: '上面那一格放「乘」出來的數，下面那一格放「往下加」的結果。', orderFb: '卡片都選對了，只是位置要換：上面那一格放「乘」出來的數，下面那一格放「往下加」的結果。',
          goal: i === 1 ? '第一個係數直接抄下來。拿它乘左邊的數，寫在下一欄，再往下加' : '再做一次：剛才加出來的數乘左邊的數，寫在下一欄，再往下加',
          line: [`${num(p)} × ${pn(k)} =`, { slot: 'u' }, `，${num(c)} + ${pn(u)} =`, { slot: 'v' }],
          cards: [
            { key: 'uu', text: num(u) }, { key: 'vv', text: num(v) },
            { key: 'us', text: num(-u), trap: 'mul_sign' }, { key: 'vw', text: num(c - u), trap: 'add_sub' },
          ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { u: 'us' }, kind: 'mul_sign', fb: `連同正負號一起乘：${num(p)} × ${pn(k)} = ${num(u)}。` },
            { when: { v: 'vw' }, kind: 'add_sub', fb: `綜合除法是往下「加」：${num(c)} + ${pn(u)} = ${num(v)}。` },
          ],
          hints: ['先乘左邊的數，再跟同一欄上面的係數相加。', `乘：${num(p)} × ${pn(k)}。加：${num(c)} 加上乘出來的數。`, `第${N[i - 1]}次：乘出來是 ${num(u)}，加起來是 ${num(v)}。`],
        }, rng);
      };

      const Q = b.slice(0, 3), q = poly(Q, P2);
      const last = val
        ? buildStep({
          key: 'result', goal: `${F} 是最下面一列的哪一格？`,
          line: [`${F} =`, { slot: 'R' }],
          cards: [{ key: 'RR', text: num(r) }, { key: 'Rb', text: num(b2), trap: 'rem_pos' }, cs[3] !== b2 && { key: 'Rc', text: num(cs[3]), trap: 'rem_const' }],
          accept: [{ R: 'RR' }],
          diagnose: [
            { when: { R: 'Rb' }, kind: 'rem_pos', fb: `${num(b2)} 是商的最後一個係數。最右邊那一格 ${num(r)} 才是餘式，也就是 ${F}。` },
            { when: { R: 'Rc' }, kind: 'rem_const', fb: `${num(cs[3])} 是原來的常數項，要看加完以後的最下面一列：${num(r)}。` },
          ],
          hints: ['餘式定理：除以 x − k 的餘式就是 f(k)。', '餘式在最下面一列的最右邊。', `${F} = ${num(r)}。`],
        }, rng)
        : buildStep({
          key: 'result', fallback: '括號裡放商式，最後一格放餘式。', orderFb: '卡片都選對了，只是位置要換：括號裡放商式，最後一格放餘式。',
          goal: '最下面一列：最後一格是餘式，前面是商的係數（次數少 1）',
          line: [`${f} =`, `(${div})(`, { slot: 'Q' }, ') +', { slot: 'R' }],
          cards: [
            { key: 'QQ', text: q }, { key: 'RR', text: pn(r) },
            { key: 'Qd', text: poly(Q, P3), trap: 'deg_up' }, { key: 'Rb', text: pn(b2), trap: 'rem_pos' },
          ],
          accept: [{ Q: 'QQ', R: 'RR' }],
          diagnose: [
            { when: { Q: 'Qd' }, kind: 'deg_up', fb: `三次式除以一次式，商是二次式，從 x² 開始寫：${q}。` },
            { when: { R: 'Rb' }, kind: 'rem_pos', fb: `${num(b2)} 是商的最後一個係數，最右邊那一格 ${num(r)} 才是餘式。` },
          ],
          hints: ['最右邊一格是餘式，其他三格是商的係數。', `商的係數是 ${Q.map(num).join('、')}，從 x² 開始接。`, `商式 ${q}，餘式 ${num(r)}。`],
        }, rng);

      const n = (t) => ({ t, c: 'n' });
      const grid = {
        type: 'syn', cols: 5, coef: true,
        rows: [
          { r: 'top', c: [{ slot: 'k', k: 0, c: 'q' }, ...cs.map((c, i) => ({ t: num(c), c: i ? '' : 'l' }))] },
          { r: 'mul', c: [n('乘'), { t: '', c: 'l' }, ...[1, 2, 3].map((i) => ({ slot: 'u', k: i }))] },
          { rule: [2, 6] },
          { r: 'sum', c: [n('往下加'), { t: num(a), at: 1, w: '', c: 'q' }, ...[1, 2, 3].map((i) => ({ slot: 'v', k: i, c: 'q', done: i === 3 ? 'r' : '' }))] },
        ],
      };
      return {
        stem: val ? [] : [`(${f}) ÷ (${div})`],
        ...(val ? { story: `已知 f(x) = ${f}，用綜合除法求 ${F} 的值。` } : { task: '用綜合除法求商式和餘式' }),
        params: { a, b1, b2, r, k }, answer: val ? { identity: true, names: { [F]: r } } : { identity: true },
        answerText: val ? `${F} = ${num(r)}` : `商式 ${q}，餘式 ${num(r)}`, steps: [s1, round(1), round(2), round(3), last], grid,
      };
    }),
  });

  SB.register(pack('synth-div', false));
  SB.register(pack('synth-val', true));
})();
