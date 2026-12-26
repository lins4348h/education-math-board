// 內容包：二元一次不等式——判斷數對、兩點在直線的同側或異側（數B 第3冊 3-2）
// 把點代進 ax + by + c：判斷數對就看代入後成不成立；f(A) × f(B) > 0 同側、< 0 異側。
// 誘答卡來自「x、y 代反」「代入算錯正負號」「判斷錯」。
(function () {
  const { buildStep, makeWith, rnd, pick, nz, num, pn, op, lin } = SB.tools;
  const pt = (x, y) => `(${num(x)}, ${num(y)})`;
  const sub = (a, b, c, x, y) => `${num(a)} × ${pn(x)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} × ${pn(y)} ${op(c)}`;

  const pack = {
    id: 'lin-ineq2', grade: '數B 第3冊', title: '判斷數對、同側與異側', unit: '3-2 二元一次不等式',
    pitch: '把點代進 ax + by + c 看正負：判斷數對看成不成立；兩點代入的值相乘，正的同側、負的異側。',
    kinds: { swap_xy: 'x、y 代反', calc: '代入計算的正負號錯', cmp: '正負判斷錯', judge: '結論判斷錯' },
    stepLabels: { sub: '代入', judge: '判斷', subA: '代入 A', subB: '代入 B' },
    make: makeWith('lin-ineq2', (rng) => {
      const type = pick(rng, ['pair', 'side']);
      const a = nz(rng, -5, 5), b = nz(rng, -5, 5), c = rnd(rng, -9, 9);
      const f = (x, y) => a * x + b * y + c;
      const subStep = (key, name, x, y) => {
        const v = f(x, y);
        if (x === y || !v || f(y, x) === v) return null;
        return buildStep({
          key, fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: `把 ${name}${pt(x, y)} 代進 ${lin([[a, 'x'], [b, 'y'], [c, '']])}：x 代 ${num(x)}、y 代 ${num(y)}`,
          line: [`f(${name}) =`, { slot: 'e' }, '=', { slot: 'v' }],
          cards: [
            { key: 'ee', text: sub(a, b, c, x, y) }, { key: 'es', text: sub(a, b, c, y, x), trap: 'swap_xy' },
            { key: 'vv', text: num(v) }, { key: 'vn', text: num(-v), trap: 'calc' },
          ],
          accept: [{ e: 'ee', v: 'vv' }],
          diagnose: [
            { when: { e: 'es' }, kind: 'swap_xy', fb: `坐標是 (x, y)：x 代 ${num(x)}、y 代 ${num(y)}。` },
            { when: { v: 'vn' }, kind: 'calc', fb: '正負號算錯了，負數相乘要小心。' },
          ],
          hints: ['坐標是 (x, y)。', `${sub(a, b, c, x, y)}。`, `= ${num(v)}。`],
        }, rng);
      };
      const L = lin([[a, 'x'], [b, 'y'], [c, '']]);
      if (type === 'pair') {
        const opr = pick(rng, ['>', '<', '≥', '≤']), x = rnd(rng, -5, 5), y = rnd(rng, -5, 5), v = f(x, y);
        const holds = { '>': v > 0, '<': v < 0, '≥': v >= 0, '≤': v <= 0 }[opr];
        const s1 = subStep('sub', 'P', x, y);
        if (!s1) return null;
        const s2 = buildStep({
          key: 'judge', fallback: '前一格放 >、< 或 =，後一格放判斷的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放 >、< 或 =，後一格放判斷的結果。',
        goal: `先看 ${num(v)} 是正還是負，再對照題目的 f(x, y) ${opr} 0`,
          line: [num(v), { slot: 's' }, '0，所以 P', { slot: 'j' }],
          cards: [
            { key: 'gt', text: '>', trap: v > 0 ? undefined : 'cmp' }, { key: 'lt', text: '<', trap: v > 0 ? 'cmp' : undefined },
            { key: 'yes', text: '是解', trap: holds ? undefined : 'judge' }, { key: 'no', text: '不是解', trap: holds ? 'judge' : undefined },
          ],
          accept: [{ s: v > 0 ? 'gt' : 'lt', j: holds ? 'yes' : 'no' }],
          diagnose: [
            { when: { s: v > 0 ? 'lt' : 'gt' }, kind: 'cmp', fb: `${num(v)} 是${v > 0 ? '正' : '負'}數，比 0 ${v > 0 ? '大' : '小'}。` },
            { when: { j: holds ? 'no' : 'yes' }, kind: 'judge', fb: `題目要的是 f(x, y) ${opr} 0，${num(v)} ${holds ? '符合' : '不符合'}。` },
          ],
          hints: ['正數比 0 大，負數比 0 小。', `題目的條件是 f(x, y) ${opr} 0。`, `${num(v)} ${v > 0 ? '>' : '<'} 0，${holds ? '是解' : '不是解'}。`],
        }, rng);
        return { stem: [], story: `設 f(x, y) = ${L}，判斷 P${pt(x, y)} 是不是 f(x, y) ${opr} 0 的解。`, params: { type }, answer: { identity: true, names: { 'f(P)': v } }, answerText: holds ? '是解' : '不是解', steps: [s1, s2] };
      }
      const xA = rnd(rng, -5, 5), yA = rnd(rng, -5, 5), xB = rnd(rng, -5, 5), yB = rnd(rng, -5, 5);
      const vA = f(xA, yA), vB = f(xB, yB);
      const s1 = subStep('subA', 'A', xA, yA), s2 = subStep('subB', 'B', xB, yB);
      if (!s1 || !s2 || (xA === xB && yA === yB)) return null;
      const same = vA * vB > 0;
      const s3 = buildStep({
        key: 'judge', fallback: '前一格放 >、< 或 =，後一格放判斷的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放 >、< 或 =，後一格放判斷的結果。',
        goal: '看 f(A)、f(B) 相乘的正負：同號在同側、異號在異側',
        line: ['f(A) × f(B)', { slot: 's' }, '0，所以 A、B 在', { slot: 'j' }],
        cards: [
          { key: 'gt', text: '>', trap: same ? undefined : 'cmp' }, { key: 'lt', text: '<', trap: same ? 'cmp' : undefined },
          { key: 'sm', text: '同側', trap: same ? undefined : 'judge' }, { key: 'df', text: '異側', trap: same ? 'judge' : undefined },
        ],
        accept: [{ s: same ? 'gt' : 'lt', j: same ? 'sm' : 'df' }],
        diagnose: [
          { when: { s: same ? 'lt' : 'gt' }, kind: 'cmp', fb: `f(A) = ${num(vA)}、f(B) = ${num(vB)}，${same ? '同號，相乘是正的' : '異號，相乘是負的'}。` },
          { when: { j: same ? 'df' : 'sm' }, kind: 'judge', fb: same ? '相乘大於 0 表示同號，兩點在直線的同一側。' : '相乘小於 0 表示異號，兩點在直線的不同側。' },
        ],
        hints: ['f(A)、f(B) 同號 → 同側；異號 → 異側。', `f(A) = ${num(vA)}，f(B) = ${num(vB)}。`, same ? '相乘 > 0，同側。' : '相乘 < 0，異側。'],
      }, rng);
      return {
        stem: [], story: `設 f(x, y) = ${L}，判斷 A${pt(xA, yA)}、B${pt(xB, yB)} 在直線 ${L} = 0 的同側還是異側。`,
        params: { type }, answer: { identity: true, names: { 'f(A)': vA, 'f(B)': vB } }, answerText: same ? '同側' : '異側', steps: [s1, s2, s3],
      };
    }),
  };

  SB.register(pack);
})();
