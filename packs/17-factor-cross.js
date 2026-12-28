// 內容包：十字交乘法 ax² + bx + c = (ax + m)(x + n)，a = 1、2、3、5
// 拆常數項、排成十字（找兩個數）→ 橫著讀，寫成兩個因式相乘。2026-12-28 改成十字的畫法，跟上課簡報一樣。
// ⚠️ 數字的出法不要動：題路的紀錄用種子重建題目，動了舊題會換數字。
// 誘答卡來自「兩個數的正負號錯」「相乘對了但加起來不對」「交叉的位置放反」。
(function () {
  const { buildStep, makeWith, rnd, pick, num, sg, pn, lin, term } = SB.tools;

  const pack = {
    id: 'factor-cross', grade: '八上', title: '十字交乘法', unit: '因式分解（十字交乘法）',
    pitch: '把常數項拆成兩個數相乘，交叉相乘後加起來要等於中間項；正負號由常數項和中間項決定。',
    kinds: { pair_sign: '兩個數的正負號錯', pair_sum: '相乘對了，但交叉相乘加起來不對', cross_swap: '交叉的位置放反' },
    stepLabels: { split: '拆常數項', write: '寫成因式' },
    make: makeWith('factor-cross', (rng) => {
      const a = pick(rng, [1, 1, 1, 2, 3, 5]);
      const m = pick(rng, [-1, 1]) * rnd(rng, 1, 9), n = pick(rng, [-1, 1]) * rnd(rng, 1, 9);
      const b = a * n + m, c = m * n;
      if (!b || Math.abs(m) === Math.abs(n) || Math.abs(c) > 60) return null;
      if (a > 1 && a * m + n === b) return null; // 放反也成立就沒有診斷意義
      const stem = lin([[a, 'x²'], [b, 'x'], [c, '']]);
      // 另一組相乘也是 c、但不是正解的數對
      const others = [];
      for (let u = 1; u <= Math.abs(c); u++) {
        if (Math.abs(c) % u) continue;
        const v = c / u;
        for (const [p, q] of [[u, v], [-u, -v]]) {
          const same = (x, y) => (x === m && y === n) || (x === n && y === m) || (x === -m && y === -n) || (x === -n && y === -m);
          if (!same(p, q)) others.push([p, q]);
        }
      }
      const other = others.length ? pick(rng, others) : null;

      const goal = a === 1
        ? `找兩個數：相乘是 ${num(c)}，相加是 ${num(b)}`
        : `把 ${num(c)} 拆成兩個數，放在十字的右邊：交叉相乘再相加，要等於 ${term(b, 'x')}`;
      const s1 = buildStep({
        key: 'split', goal,
        line: [`${num(c)} =`, { slot: 'p' }, '×', { slot: 'q' }],
        cards: [
          { key: 'mm', text: num(m) },
          { key: 'nn', text: num(n) },
          { key: 'mw', text: num(-m), trap: 'pair_sign' },
          { key: 'nw', text: num(-n), trap: 'pair_sign' },
          other && { key: 'u', text: num(other[0]), trap: 'pair_sum' },
          other && { key: 'v', text: num(other[1]), trap: 'pair_sum' },
        ],
        accept: a === 1 ? [{ p: 'mm', q: 'nn' }, { p: 'nn', q: 'mm' }] : [{ p: 'mm', q: 'nn' }],
        fallback: '右邊兩個數相乘要等於常數項，交叉相乘再相加要等於中間項。',
        diagnose: [
          a > 1 && { when: { p: 'nn', q: 'mm' }, kind: 'cross_swap', form: true, fb: `兩個數找對了，上下要對調：現在交叉相乘是 ${a} × ${pn(m)} + ${pn(n)} = ${num(a * m + n)}，不是 ${num(b)}。` },
          { when: { p: ['mw', 'nw'] }, kind: 'pair_sign', fb: `${num(c)} 是${c < 0 ? '負的，兩個數一正一負' : '正的，兩個數同號'}；中間項是 ${num(b)}，再決定哪個是正的。` },
          { when: { q: ['mw', 'nw'] }, kind: 'pair_sign', fb: `${num(c)} 是${c < 0 ? '負的，兩個數一正一負' : '正的，兩個數同號'}；中間項是 ${num(b)}，再決定哪個是正的。` },
          other && { when: { p: ['u', 'v'] }, kind: 'pair_sum', fb: a === 1 ? `${num(other[0])} × ${pn(other[1])} 也是 ${num(c)}，但加起來是 ${num(other[0] + other[1])}，不是 ${num(b)}。` : `這組相乘是 ${num(c)}，但交叉相乘加起來不是 ${num(b)}。` },
          other && { when: { q: ['u', 'v'] }, kind: 'pair_sum', fb: a === 1 ? `${num(other[0])} × ${pn(other[1])} 也是 ${num(c)}，但加起來是 ${num(other[0] + other[1])}，不是 ${num(b)}。` : `這組相乘是 ${num(c)}，但交叉相乘加起來不是 ${num(b)}。` },
        ],
        hints: [`${num(c)} 是${c < 0 ? '負的：兩個數一正一負' : '正的：兩個數同號'}。`, a === 1 ? `兩個數相加要是 ${num(b)}。` : `交叉相乘：${a} × (下面的數) + (上面的數) = ${num(b)}。`, a === 1 ? `其中一個是 ${num(m)}。` : `上面的數是 ${num(m)}。`],
      }, rng);

      const s2 = buildStep({
        key: 'write', goal: '十字的每一列橫著讀，就是一個括號',
        line: [`${stem} =`, `(${a === 1 ? 'x' : `${a}x`}`, { slot: 'r' }, ')(x', { slot: 's' }, ')'],
        cards: [
          { key: 'mm', text: sg(m) },
          { key: 'nn', text: sg(n) },
          { key: 'mw', text: sg(-m), trap: 'pair_sign' },
          { key: 'nw', text: sg(-n), trap: 'pair_sign' },
        ],
        accept: a === 1 ? [{ r: 'mm', s: 'nn' }, { r: 'nn', s: 'mm' }] : [{ r: 'mm', s: 'nn' }],
        diagnose: [
          { when: { r: ['mw', 'nw'] }, kind: 'pair_sign', fb: '正負號要和上一步拆出來的數一樣。' },
          { when: { s: ['mw', 'nw'] }, kind: 'pair_sign', fb: '正負號要和上一步拆出來的數一樣。' },
          a > 1 && { when: { r: 'nn', s: 'mm' }, kind: 'cross_swap', fb: `放反了：(${a}x ${op2(n)})(x ${op2(m)}) 展開的中間項是 ${a * m + n ? term(a * m + n, 'x') : '0（沒有 x 項）'}，不是 ${term(b, 'x')}。` },
        ],
        hints: ['上面那一列是一個括號，下面那一列是另一個括號。', a === 1 ? `(x ${op2(m)})(x ${op2(n)})。` : `${a} × ${pn(n)} + ${pn(m)} = ${num(b)}。`, `第一格是 ${sg(m)}。`],
      }, rng);
      const ans = `(${a === 1 ? 'x' : `${a}x`} ${op2(m)})(x ${op2(n)})`;
      const ax = a === 1 ? 'x' : `${a}x`, bx = term(b, 'x');
      const grid = {
        type: 'cross', cols: 3,
        rows: [
          { r: 'cross', c: [{ t: ax, c: 'e' }, { x: 1 }, { slot: 'p', k: 0 }] },
          { r: 'cross', c: [{ t: 'x', c: 'e' }, { slot: 'q', k: 0 }] },
          { c: [{ t: `交叉相乘再相加，要等於 ${bx}`, c: 'n w', span: 3 }] },
          { r: 'mid', at: 1, c: [{ t: `${ax} × ${pn(n)} + x × ${pn(m)} = ${bx}`, c: 'q w', span: 3, w: '' }] },
        ],
      };
      return { grid, stem: [stem], task: '因式分解', params: { a, m, n }, answer: { identity: true }, answerText: ans, steps: [s1, s2] };
    }),
  };
  function op2(k) { return k < 0 ? `− ${-k}` : `+ ${k}`; }

  SB.register(pack);
})();
