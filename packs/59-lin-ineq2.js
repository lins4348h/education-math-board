// 內容包：二元一次不等式——判斷數對、兩點在直線的同側或異側（數B 第3冊 3-2）
// 把點代進 ax + by + c：判斷數對就看代入後成不成立；f(A) × f(B) > 0 同側、< 0 異側。
// 誘答卡來自「x、y 代反」「代入算錯正負號」「判斷錯」。
(function () {
  const { buildStep, makeWith, rnd, pick, nz, num, pn, op, lin } = SB.tools;
  const pt = (x, y) => `(${num(x)}, ${num(y)})`;
  const NEG = { '>': '≤', '<': '≥', '≥': '<', '≤': '>' };
  const sub = (a, b, c, x, y) => `${num(a)} × ${pn(x)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} × ${pn(y)} ${op(c)}`;

  const pack = {
    id: 'lin-ineq2', grade: '數B 第3冊', title: '判斷數對、同側與異側', unit: '3-2 二元一次不等式',
    pitch: '把點代進 ax + by + c 看正負：判斷數對看成不成立；兩點代入的值相乘，正的同側、負的異側。',
    kinds: { swap_xy: 'x、y 代反', calc: '代入計算的正負號錯', judge: '判斷錯' },
    stepLabels: { sub: '代入', judge: '判斷', subA: '代入 A', subB: '代入 B' },
    make: makeWith('lin-ineq2', (rng) => {
      const type = pick(rng, ['pair', 'side']);
      const a = nz(rng, -5, 5), b = nz(rng, -5, 5), c = rnd(rng, -9, 9);
      const f = (x, y) => a * x + b * y + c;
      const subStep = (key, name, x, y) => {
        const v = f(x, y);
        if (x === y || !v || f(y, x) === v) return null;
        return buildStep({
          key, goal: `把 ${name}${pt(x, y)} 代進 ${lin([[a, 'x'], [b, 'y'], [c, '']])}：x 代 ${num(x)}、y 代 ${num(y)}`,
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
        const yes = `${num(v)} ${opr} 0，P 是解`, no = `${num(v)} ${NEG[opr]} 0，P 不是解`;
        const s2 = buildStep({
          key: 'judge', goal: `代入的值 ${opr} 0 才是解`,
          line: [{ slot: 'j' }],
          cards: [{ key: 'ok', text: holds ? yes : no }, { key: 'w', text: holds ? no : yes, trap: 'judge' }],
          accept: [{ j: 'ok' }],
          diagnose: [{ when: { j: 'w' }, kind: 'judge', fb: `${num(v)} 和 0 比一比：${holds ? '成立' : '不成立'}。` }],
          hints: [`看 ${num(v)} ${opr} 0 成不成立。`, `${num(v)} ${holds ? opr : NEG[opr]} 0。`, holds ? '是解。' : '不是解。'],
        }, rng);
        return { stem: [], story: `設 f(x, y) = ${L}，判斷 P${pt(x, y)} 是不是 f(x, y) ${opr} 0 的解。`, params: { type }, answer: { identity: true, names: { 'f(P)': v } }, answerText: holds ? '是解' : '不是解', steps: [s1, s2] };
      }
      const xA = rnd(rng, -5, 5), yA = rnd(rng, -5, 5), xB = rnd(rng, -5, 5), yB = rnd(rng, -5, 5);
      const vA = f(xA, yA), vB = f(xB, yB);
      const s1 = subStep('subA', 'A', xA, yA), s2 = subStep('subB', 'B', xB, yB);
      if (!s1 || !s2 || (xA === xB && yA === yB)) return null;
      const same = vA * vB > 0;
      const sameT = 'f(A) × f(B) > 0，A、B 在同側', diffT = 'f(A) × f(B) < 0，A、B 在異側';
      const s3 = buildStep({
        key: 'judge', goal: '代入的值同號在同側、異號在異側',
        line: [{ slot: 'j' }],
        cards: [{ key: 'ok', text: same ? sameT : diffT }, { key: 'w', text: same ? diffT : sameT, trap: 'judge' }],
        accept: [{ j: 'ok' }],
        diagnose: [{ when: { j: 'w' }, kind: 'judge', fb: `${num(vA)} 和 ${num(vB)} ${same ? '同號，相乘是正的' : '異號，相乘是負的'}。` }],
        hints: ['f(A)、f(B) 同號 → 同側；異號 → 異側。', `f(A) = ${num(vA)}，f(B) = ${num(vB)}。`, same ? '同側。' : '異側。'],
      }, rng);
      return {
        stem: [], story: `設 f(x, y) = ${L}，判斷 A${pt(xA, yA)}、B${pt(xB, yB)} 在直線 ${L} = 0 的同側還是異側。`,
        params: { type }, answer: { identity: true, names: { 'f(A)': vA, 'f(B)': vB } }, answerText: same ? '同側' : '異側', steps: [s1, s2, s3],
      };
    }),
  };

  SB.register(pack);
})();
