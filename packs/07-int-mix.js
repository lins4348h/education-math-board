// 內容包：正負數的乘除與四則運算 a × b − c ÷ d
// 先乘除後加減；減法變加法；最後異號／同號相加。誘答卡來自「乘除的正負號判斷錯」「減號後面沒變號」「異號卻相加」「同號卻相減」「正負號取錯」。
(function () {
  const { buildStep, makeWith, rnd, pick, num, pn } = SB.tools;

  const sgn = (n) => (n < 0 ? -1 : 1);
  const signWord = (n) => (n < 0 ? '負' : '正');

  const pack = {
    id: 'int-mix', grade: '七上', title: '正負數的四則運算', unit: '整數的運算（乘法、除法與四則運算）',
    pitch: '先乘除、後加減。乘除先決定正負號：同號得正、異號得負。',
    kinds: {
      mul_sign: '乘除的正負號判斷錯', sub_no_flip: '減號後面的數沒有變號',
      abs_add: '異號相加卻把絕對值相加', same_sub: '同號相加卻把絕對值相減', sign_wrong: '正負號取錯',
    },
    stepLabels: { muldiv: '先算乘除', flip: '減法變加法', sum: '算出答案' },
    make: makeWith('int-mix', (rng) => {
      const a = pick(rng, [-1, 1]) * rnd(rng, 2, 9);
      const b = pick(rng, [-1, 1]) * rnd(rng, 2, 9);
      const d = pick(rng, [-1, 1]) * rnd(rng, 2, 9);
      const q = pick(rng, [-1, 1]) * rnd(rng, 1, 9);
      const c = q * d;
      const p = a * b, r = p - q;
      if (a > 0 && b > 0) return null; // 至少有一個負數，才有正負號要判斷
      if (Math.abs(c) > 72 || !r || Math.abs(p) === Math.abs(q) || Math.abs(r) > 60) return null;
      const stem = `${pn(a)} × ${pn(b)} − ${pn(c)} ÷ ${pn(d)}`;

      const s1 = buildStep({
        key: 'muldiv', goal: '先算乘除：先決定正負號（同號得正、異號得負），再算數字',
        line: [`${stem} =`, { slot: 'p' }, '−', { slot: 'q' }],
        cards: [
          { key: 'pp', text: num(p) },
          { key: 'qq', text: pn(q) },
          { key: 'pw', text: num(-p), trap: 'mul_sign' },
          { key: 'qw', text: pn(-q), trap: 'mul_sign' },
        ],
        accept: [{ p: 'pp', q: 'qq' }],
        diagnose: [
          { when: { p: 'pw' }, kind: 'mul_sign', fb: `${pn(a)} × ${pn(b)}：${sgn(a) === sgn(b) ? '同號得正' : '異號得負'}，等於 ${num(p)}。` },
          { when: { q: 'qw' }, kind: 'mul_sign', fb: `${pn(c)} ÷ ${pn(d)}：${sgn(c) === sgn(d) ? '同號得正' : '異號得負'}，等於 ${num(q)}。` },
        ],
        hints: ['乘法和除法要比加減先算。', `${pn(a)} × ${pn(b)} 是${sgn(a) === sgn(b) ? '同號' : '異號'}，答案是${signWord(p)}數。`, `第一格放 ${num(p)}。`],
      }, rng);

      const s2 = buildStep({
        key: 'flip', goal: '減法變加法：減去一個數，等於加上它的相反數',
        line: [`${num(p)} − ${pn(q)} =`, `${num(p)} +`, { slot: 'f' }],
        cards: [
          { key: 'ff', text: pn(-q) },
          { key: 'fw', text: pn(q), trap: 'sub_no_flip' },
        ],
        accept: [{ f: 'ff' }],
        diagnose: [{ when: { f: 'fw' }, kind: 'sub_no_flip', fb: `「− ${pn(q)}」改成加法時，要加上它的相反數：+ ${pn(-q)}。` }],
        hints: ['減號改成加號，後面的數也要變號。', `${num(q)} 的相反數是 ${num(-q)}。`, `放 ${pn(-q)}。`],
      }, rng);

      const x = p, y = -q, same = sgn(x) === sgn(y);
      const big = Math.max(Math.abs(x), Math.abs(y)), small = Math.min(Math.abs(x), Math.abs(y));
      const s3 = buildStep({
        key: 'sum', goal: '相加：先看同號還是異號',
        line: [`${num(x)} + ${pn(y)} =`, { slot: 'r' }],
        cards: [
          { key: 'ok', text: num(r) },
          same ? { key: 'ss', text: num(sgn(x) * (big - small)), trap: 'same_sub' } : { key: 'aa', text: num(sgn(r) * (big + small)), trap: 'abs_add' },
          { key: 'sw', text: num(-r), trap: 'sign_wrong' },
        ],
        accept: [{ r: 'ok' }],
        diagnose: [
          same
            ? { when: { r: 'ss' }, kind: 'same_sub', fb: `${num(x)} 和 ${num(y)} 同號，絕對值要相加：${Math.abs(x)} + ${Math.abs(y)} = ${Math.abs(r)}，得 ${num(r)}。` }
            : { when: { r: 'aa' }, kind: 'abs_add', fb: `${num(x)} 和 ${num(y)} 一正一負，絕對值要相減：${big} − ${small} = ${Math.abs(r)}，得 ${num(r)}。` },
          { when: { r: 'sw' }, kind: 'sign_wrong', fb: same ? `兩個都是${signWord(x)}數，答案也是${signWord(r)}數：${num(r)}。` : `答案的符號跟著絕對值比較大的數（${Math.abs(x) > Math.abs(y) ? num(x) : num(y)}），是 ${num(r)}。` },
        ],
        hints: ['先看兩個數是同號還是異號。', same ? `同號：絕對值相加 ${Math.abs(x)} + ${Math.abs(y)}，符號不變。` : `異號：絕對值相減 ${big} − ${small}，取絕對值大的符號。`, `答案是 ${num(r)}。`],
      }, rng);
      return { stem: [stem], task: '計算', params: { a, b, c, d }, answer: { identity: true }, answerText: num(r), steps: [s1, s2, s3] };
    }),
  };

  SB.register(pack);
})();
