// 內容包：解一元二次不等式（數B 第1冊 1-4）
// 先讓 x² 的係數是正的，因式分解找出兩根；「< 0」解在兩根之間，「> 0」解在兩根兩邊。
// 誘答卡來自「同乘負數沒變號」「因式分解正負號錯」「根的正負號錯」「解的範圍相反」「等號漏掉或多加」。
(function () {
  const { buildStep, makeWith, rnd, pick, num, lin } = SB.tools;
  const X = (r) => `(${lin([[1, 'x'], [-r, '']])})`;
  const FLIP = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };

  const pack = {
    id: 'quad-ineq', grade: '數B 第1冊', title: '解一元二次不等式', unit: '1-4 一元二次不等式',
    pitch: '因式分解找出兩根：小於 0 夾在兩根中間，大於 0 在兩根的兩邊。',
    kinds: { partial: '只有第一項變號',
      noflip: '同乘負數，不等號沒變向', fsign: '因式分解的正負號錯', root_sign: '根的正負號錯',
      region: '解的範圍相反（中間與兩邊）', incl: '等號漏掉或多加',
    },
    stepLabels: { pos: '讓 x² 的係數變正', factor: '因式分解', roots: '找兩根', sol: '寫出解' },
    make: makeWith('quad-ineq', (rng) => {
      const p = rnd(rng, -7, 6), q = rnd(rng, p + 1, 8);
      if (p === -q || !p || !q) return null;
      const op = pick(rng, ['<', '>', '≤', '≥']), neg = rng() < 0.35;
      const b = -(p + q), c = p * q;
      const poly = lin([[1, 'x²'], [b, 'x'], [c, '']]), npoly = lin([[-1, 'x²'], [-b, 'x'], [-c, '']]);
      const steps = [];
      if (neg) steps.push(buildStep({
        key: 'pos', goal: '兩邊同乘以 −1，讓 x² 的係數變正：不等號要變向',
        line: [{ slot: 'e' }],
        cards: [{ key: 'pt', text: `${lin([[1, 'x²'], [-b, 'x'], [-c, '']])} ${op} 0`, trap: 'partial' }, { key: 'ok', text: `${poly} ${op} 0` }, { key: 'nf', text: `${poly} ${FLIP[op]} 0`, trap: 'noflip' }],
        accept: [{ e: 'ok' }],
        diagnose: [{ when: { e: 'pt' }, kind: 'partial', fb: '乘以 −1，每一項都要變號，不是只有第一項。' }, { when: { e: 'nf' }, kind: 'noflip', fb: '同乘一個負數，不等號的方向要反過來。' }],
        hints: ['x² 的係數是負的，先同乘以 −1。', '乘以負數，不等號要變向。', `${FLIP[op]} 變成 ${op}。`],
      }, rng));
      steps.push(buildStep({
        key: 'factor', goal: `把 ${poly} 因式分解`,
        line: [{ slot: 'f' }, `${op} 0`],
        cards: [{ key: 'fm', text: X(p) + X(-q), trap: 'fsign' }, { key: 'ff', text: X(p) + X(q) }, { key: 'fs', text: X(-p) + X(-q), trap: 'fsign' }],
        accept: [{ f: 'ff' }],
        diagnose: [{ when: { f: 'fm' }, kind: 'fsign', fb: `乘開檢查：這組的常數項是 ${num(-c)}，題目是 ${num(c)}。` }, { when: { f: 'fs' }, kind: 'fsign', fb: `乘開檢查：常數項要是 ${num(c)}、x 的係數要是 ${num(b)}。` }],
        hints: [`找兩個數，相乘是 ${num(c)}、相加是 ${num(b)}。`, `${num(-p)} 和 ${num(-q)}。`, `${X(p)}${X(q)}。`],
      }, rng));
      steps.push(buildStep({
        key: 'roots', goal: '每個因式等於 0，得到兩根',
        line: ['兩根是 x =', { slot: 'a' }, '和 x =', { slot: 'b' }],
        cards: [{ key: 'aa', text: num(p) }, { key: 'bb', text: num(q) }, -p !== q && -q !== p && { key: 'as', text: num(-p), trap: 'root_sign' }],
        accept: [{ a: 'aa', b: 'bb' }, { a: 'bb', b: 'aa' }],
        diagnose: [
          { when: { a: 'as' }, kind: 'root_sign', fb: `${X(p)} = 0 → x = ${num(p)}，正負號跟括號裡相反。` },
          { when: { b: 'as' }, kind: 'root_sign', fb: `${X(p)} = 0 → x = ${num(p)}，正負號跟括號裡相反。` },
        ],
        hints: ['每個括號等於 0。', `${X(p)} = 0 → x = ${num(p)}。`, `另一根是 ${num(q)}。`],
      }, rng));
      const strict = op === '<' || op === '>', less = op === '<' || op === '≤';
      const L = strict ? '<' : '≤', G = strict ? '>' : '≥', L2 = strict ? '≤' : '<', G2 = strict ? '≥' : '>';
      const inside = (l) => `${num(p)} ${l} x ${l} ${num(q)}`, outside = (l, g) => `x ${l} ${num(p)} 或 x ${g} ${num(q)}`;
      steps.push(buildStep({
        key: 'sol', goal: less ? `${op} 0：拋物線在 x 軸下方，解在兩根之間` : `${op} 0：拋物線在 x 軸上方，解在兩根兩邊`,
        line: [{ slot: 's' }],
        cards: [
          { key: 'ok', text: less ? inside(L) : outside(L, G) },
          { key: 'rg', text: less ? outside(L, G) : inside(L), trap: 'region' },
          { key: 'ic', text: less ? inside(L2) : outside(L2, G2), trap: 'incl' },
        ],
        accept: [{ s: 'ok' }],
        diagnose: [
          { when: { s: 'rg' }, kind: 'region', fb: less ? '小於 0：開口向上的拋物線，在兩根之間才在 x 軸下方。' : '大於 0：開口向上的拋物線，在兩根兩邊才在 x 軸上方。' },
          { when: { s: 'ic' }, kind: 'incl', fb: strict ? '題目沒有等號，兩根本身不算。' : '題目有等號，兩根本身也算。' },
        ],
        hints: ['開口向上的拋物線，兩根之間在 x 軸下方。', less ? '小於 0 → 兩根之間。' : '大於 0 → 兩根兩邊。', `${less ? inside(L) : outside(L, G)}。`],
      }, rng));
      const iv = less ? [[p, q, !strict, !strict]] : [[-Infinity, p, false, !strict], [q, Infinity, !strict, false]];
      return {
        stem: [`${neg ? npoly : poly} ${neg ? FLIP[op] : op} 0`], task: '解不等式', params: { p, q, op, neg },
        answer: { ineq: { iv } }, answerText: less ? inside(L) : outside(L, G), steps,
      };
    }),
  };

  SB.register(pack);
})();
