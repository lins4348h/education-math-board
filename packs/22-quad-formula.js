// 內容包：公式解 ax² + bx + c = 0，x = (−b ± √(b² − 4ac)) / 2a（解含根號）
// 寫出 a、b、c → 算判別式 → 代入公式 →（化簡根號）→（約分）。
// 誘答卡來自「b、c 的正負號沒帶」「(−3)² 算成 −9」「−4ac 的正負號錯」「分子寫成 b」「分母只寫 a」「平方數沒有開根號」「只約了一項」。
(function () {
  const { buildStep, makeWith, rnd, pick, nz, gcd, num, pn, term, lin } = SB.tools;
  const R = (k, p) => term(k, `√${p}`);

  const pack = {
    id: 'quad-formula', grade: '八上', title: '公式解', unit: '一元二次方程式（公式解）',
    pitch: '先寫出 a、b、c，算判別式 b² − 4ac，再代入 x = [frac:−b ± √(b² − 4ac)|2a]，最後把根號化簡、約分。',
    kinds: { sq_double: '平方算成乘以 2', swap_io: '根號內外放反',
      sign_drop: 'b 或 c 的正負號沒帶', neg_square: '負數的平方算成負的', four_ac_sign: '−4ac 的正負號錯',
      neg_b: '分子寫成 b，忘了 −b', den_a: '分母只寫 a，忘了 2a', not_sqrt_out: '平方數沒有開根號就拿到外面',
      not_fully: '沒有化到最簡', partial_reduce: '約分時只除了其中一項',
    },
    stepLabels: { abc: '寫出 a、b、c', disc: '算判別式', formula: '代入公式', sqrt: '化簡根號', reduce: '約分' },
    make: makeWith('quad-formula', (rng) => {
      const a = pick(rng, [1, 1, 2, 3]), b = nz(rng, -8, 8), c = nz(rng, -9, 9);
      const D = b * b - 4 * a * c;
      if (D <= 0 || D > 120 || Number.isInteger(Math.sqrt(D))) return null;
      let k = 1;
      for (let t = 2; t * t <= D; t++) if (D % (t * t) === 0) k = t;
      const p = D / (k * k), A2 = 2 * a;
      const g = k > 1 ? gcd(gcd(b, k), A2) : 1;
      const N = -b / g, K = k / g, Dn = A2 / g;
      const r1 = (-b + Math.sqrt(D)) / A2, r2 = (-b - Math.sqrt(D)) / A2;
      const stem = `${lin([[a, 'x²'], [b, 'x'], [c, '']])} = 0`;
      const sq = (n) => (n < 0 ? `(${num(n)})²` : `${n}²`);
      const steps = [];

      steps.push(buildStep({
        key: 'abc', fallback: 'a 是 x² 的係數，b 是 x 的係數，c 是常數。', orderFb: '卡片都選對了，只是位置要換：a 是 x² 的係數，b 是 x 的係數，c 是常數。',
        goal: '對照 ax² + bx + c = 0，寫出 a、b、c（正負號要一起帶）',
        line: ['a =', { slot: 'a' }, '，b =', { slot: 'b' }, '，c =', { slot: 'c' }],
        cards: [
          { key: 'aa', text: num(a) }, { key: 'bb', text: num(b) }, { key: 'cc', text: num(c) },
          { key: 'bw', text: num(-b), trap: 'sign_drop' }, { key: 'cw', text: num(-c), trap: 'sign_drop' },
        ],
        accept: [{ a: 'aa', b: 'bb', c: 'cc' }],
        diagnose: [
          { when: { b: 'bw' }, kind: 'sign_drop', fb: `x 前面是 ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x，所以 b = ${num(b)}：正負號要一起帶。` },
          { when: { c: 'cw' }, kind: 'sign_drop', fb: `常數項是 ${c < 0 ? '−' : '+'} ${Math.abs(c)}，所以 c = ${num(c)}：正負號要一起帶。` },
        ],
        hints: ['a 是 x² 的係數、b 是 x 的係數、c 是常數項。', '正負號要一起帶。', `b = ${num(b)}。`],
      }, rng));

      steps.push(buildStep({
        key: 'disc', goal: '算判別式 b² − 4ac（大於 0，有兩個解）',
        line: [`${sq(b)} − 4 × ${pn(a)} × ${pn(c)} =`, { slot: 'd' }],
        cards: [b > 2 && 2 * b - 4 * a * c !== b * b + 4 * a * c && { key: 'dt', text: num(2 * b - 4 * a * c), trap: 'sq_double' }, 
          { key: 'dd', text: num(D) },
          b < 0 && { key: 'dn', text: num(-b * b - 4 * a * c), trap: 'neg_square' },
          { key: 'ds', text: num(b * b + 4 * a * c), trap: 'four_ac_sign' },
        ],
        accept: [{ d: 'dd' }],
        diagnose: [{ when: { d: 'dt' }, kind: 'sq_double', fb: `${b}² 是 ${b} × ${b} = ${b * b}，不是 ${b} × 2。` }, 
          { when: { d: 'dn' }, kind: 'neg_square', fb: `${sq(b)} = ${pn(b)} × ${pn(b)} = ${b * b}，負負得正。` },
          { when: { d: 'ds' }, kind: 'four_ac_sign', fb: `4 × ${pn(a)} × ${pn(c)} = ${num(4 * a * c)}，再用 ${b * b} 減掉它：${b * b} − ${pn(4 * a * c)} = ${D}。` },
        ],
        hints: [`先算 ${sq(b)} = ${b * b}。`, `4 × ${pn(a)} × ${pn(c)} = ${num(4 * a * c)}。`, `${b * b} − ${pn(4 * a * c)} = ${D}。`],
      }, rng));

      steps.push(buildStep({
        key: 'formula', fallback: '分子的空格放 −b，分母的空格放 2a。', orderFb: '卡片都選對了，只是位置要換：分子的空格放 −b，分母的空格放 2a。',
        goal: '代入公式 x = [frac:−b ± √(b² − 4ac)|2a]',
        line: ['x =', { frac: [[{ slot: 'n' }, `± √${D}`], [{ slot: 'd' }]] }],
        cards: [
          { key: 'nn', text: num(-b) }, { key: 'dd', text: num(A2) },
          { key: 'nw', text: num(b), trap: 'neg_b' }, { key: 'dw', text: num(a), trap: 'den_a' },
        ],
        accept: [{ n: 'nn', d: 'dd' }],
        diagnose: [
          { when: { n: 'nw' }, kind: 'neg_b', fb: `分子是 −b：b = ${num(b)}，−b = ${num(-b)}。` },
          { when: { d: 'dw' }, kind: 'den_a', fb: `分母是 2a = 2 × ${a} = ${A2}。` },
        ],
        hints: ['分子是 −b ± √(判別式)，分母是 2a。', `b = ${num(b)}，所以 −b = ${num(-b)}。`, `分母 2a = ${A2}。`],
      }, rng));

      if (k > 1) {
        steps.push(buildStep({
          key: 'sqrt', goal: `化簡 √${D}：${D} 裡面最大的平方數是多少？`,
          line: ['x =', { frac: [[`${num(-b)} ±`, { slot: 's' }], [String(A2)]] }],
          cards: [k !== 4 && k !== p && { key: 'si', text: `${p}√${k}`, trap: 'swap_io' }, 
            { key: 'ss', text: R(k, p) },
            { key: 'sw', text: `${k * k}√${p}`, trap: 'not_sqrt_out' },
            k === 4 && { key: 'sf', text: `2√${4 * p}`, trap: 'not_fully' },
          ],
          accept: [{ s: 'ss' }],
          diagnose: [{ when: { s: 'si' }, kind: 'swap_io', fb: `√${k * k} = ${k} 拿到外面，${p} 不是平方數，留在根號裡。` }, 
            { when: { s: 'sw' }, kind: 'not_sqrt_out', fb: `${D} = ${k * k} × ${p}，√${k * k} = ${k}：拿到外面的是 ${k}。` },
            { when: { s: 'sf' }, kind: 'not_fully', form: true, fb: `√${4 * p} 裡面還有平方數 4：最大的平方數是 ${k * k}。` },
          ],
          hints: [`把 ${D} 拆成「平方數 × 另一個數」。`, `${D} = ${k * k} × ${p}。`, `√${D} = ${R(k, p)}。`],
        }, rng));
      }

      if (g > 1) {
        const body = [{ slot: 'n' }, '±', { slot: 'r' }];
        steps.push(buildStep({
          key: 'reduce', fallback: '分子、分母的每一個數都除以同一個數，照原來的位置放。', orderFb: '卡片都選對了，只是位置要換：分子、分母的每一個數都除以同一個數，照原來的位置放。',
        goal: `約分：分子的每一項和分母都除以 ${g}`,
          line: Dn === 1 ? ['x =', ...body] : ['x =', { frac: [body, [{ slot: 'd' }]] }],
          cards: [
            { key: 'nn', text: num(N) }, { key: 'rr', text: R(K, p) },
            Dn > 1 && { key: 'dd', text: num(Dn) },
            { key: 'rw', text: R(k, p), trap: 'partial_reduce' },
            { key: 'nw', text: num(-b), trap: 'partial_reduce' },
          ],
          accept: [Dn === 1 ? { n: 'nn', r: 'rr' } : { n: 'nn', r: 'rr', d: 'dd' }],
          diagnose: [
            { when: { r: 'rw' }, kind: 'partial_reduce', fb: `${R(k, p)} 也要除以 ${g}：變成 ${R(K, p)}。` },
            { when: { n: 'nw' }, kind: 'partial_reduce', fb: `${num(-b)} 也要除以 ${g}：變成 ${num(N)}。` },
          ],
          hints: [`${num(-b)}、${k}、${A2} 都能被 ${g} 整除。`, `每一項都除以 ${g}。`, `第一格是 ${num(N)}。`],
        }, rng));
      }

      const ans = Dn === 1 ? `x = ${num(N)} ± ${R(K, p)}` : `x = [frac:${num(N)} ± ${R(K, p)}|${Dn}]`;
      return { stem: [stem], task: '用公式解', params: { a, b, c }, answer: { x: r1, roots: [r1, r2] }, answerText: ans, steps };
    }),
  };

  SB.register(pack);
})();
