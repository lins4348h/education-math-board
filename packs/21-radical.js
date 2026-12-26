// 內容包：根式的運算（化簡後加減、根號相乘、分母有理化）
// 三種題型：√12 + √27（化簡 → 合併同類方根）、√6 × √8（相乘 → 化簡）、6 / √3（同乘 √3 → 約分）。
// 誘答卡來自「平方數沒有開根號就拿出來」「根號裡的數也相加」「根號不見了」「相乘寫成相加」「沒有化到最簡」「√3 × √3 算成 9」「只乘分母」「根號裡的數和分母約分」。
(function () {
  const { buildStep, makeWith, rnd, pick, num, term } = SB.tools;
  const P = [2, 3, 5, 6, 7];
  const R = (k, p) => term(k, `√${p}`); // 2√3、√3、−√3

  const pack = {
    id: 'radical', grade: '八上', title: '根式的運算', unit: '平方根（根式的化簡與四則運算）',
    pitch: '把根號裡的平方數開出來，化成最簡根式；同類方根才能合併，分母有根號要有理化。',
    kinds: { swap_io: '根號內外放反', drop_root: '相乘後漏掉根號',
      not_sqrt_out: '平方數沒有開根號就拿到外面', add_radicand: '根號裡的數也相加了', sign_wrong: '相減的正負號錯',
      drop_radical: '根號不見了', add_not_mul: '根號相乘寫成相加', not_fully: '沒有化到最簡',
      sq_wrong: '√a × √a 算成 a²', only_den: '只乘了分母，分子沒乘', cancel_radical: '根號裡的數和分母約掉了',
    },
    stepLabels: { simp: '化簡根號', combine: '合併同類方根', mul: '根號相乘', times: '分子分母同乘', reduce: '約分' },
    make: makeWith('radical', (rng) => {
      const type = pick(rng, ['add', 'mul', 'rat']);
      const p = pick(rng, P);

      if (type === 'add') {
        const k1 = rnd(rng, 2, 4), k2 = rnd(rng, 2, 5), minus = rng() < 0.4;
        if (k1 === k2) return null;
        const N1 = k1 * k1 * p, N2 = k2 * k2 * p;
        if (N2 > 150) return null;
        const o = minus ? '−' : '+', c = minus ? k1 - k2 : k1 + k2;
        const s1 = buildStep({
          key: 'simp', fallback: '兩格照順序放：各自從根號裡拿出來的數。', orderFb: '卡片都選對了，只是位置要換：兩格照順序放：各自從根號裡拿出來的數。',
        goal: `把根號裡的數拆成「平方數 × ${p}」，平方數開根號後拿到外面`,
          line: [`√${N1} ${o} √${N2} =`, { slot: 'a' }, `√${p} ${o}`, { slot: 'b' }, `√${p}`],
          cards: [
            { key: 'aa', text: String(k1) }, { key: 'bb', text: String(k2) },
            { key: 'aw', text: String(k1 * k1), trap: 'not_sqrt_out' }, { key: 'bw', text: String(k2 * k2), trap: 'not_sqrt_out' },
          ],
          accept: [{ a: 'aa', b: 'bb' }],
          diagnose: [
            { when: { a: 'aw' }, kind: 'not_sqrt_out', fb: `${N1} = ${k1 * k1} × ${p}，√${k1 * k1} = ${k1}：拿到外面的是 ${k1}，不是 ${k1 * k1}。` },
            { when: { b: 'bw' }, kind: 'not_sqrt_out', fb: `${N2} = ${k2 * k2} × ${p}，√${k2 * k2} = ${k2}：拿到外面的是 ${k2}，不是 ${k2 * k2}。` },
          ],
          hints: [`找出 ${N1} 和 ${N2} 裡面的平方數。`, `${N1} = ${k1 * k1} × ${p}，${N2} = ${k2 * k2} × ${p}。`, `√${k1 * k1} = ${k1}，第一格是 ${k1}。`],
        }, rng);
        const s2 = buildStep({
          key: 'combine', goal: `同類方根：根號前面的數${minus ? '相減' : '相加'}，根號裡的 ${p} 不變`,
          line: [`${k1}√${p} ${o} ${k2}√${p} =`, { slot: 'r' }],
          cards: [
            { key: 'rr', text: R(c, p) },
            !minus && { key: 'ar', text: `${c}√${2 * p}`, trap: 'add_radicand' },
            minus && { key: 'sw', text: R(-c, p), trap: 'sign_wrong' },
            { key: 'dr', text: num(c), trap: 'drop_radical' },
          ],
          accept: [{ r: 'rr' }],
          diagnose: [
            { when: { r: 'ar' }, kind: 'add_radicand', fb: `像 2x + 3x = 5x 一樣，只有前面的數相加：√${p} 不變，不會變成 √${2 * p}。` },
            { when: { r: 'sw' }, kind: 'sign_wrong', fb: `${k1} − ${k2} = ${num(c)}，所以是 ${R(c, p)}。` },
            { when: { r: 'dr' }, kind: 'drop_radical', fb: `√${p} 要留著：${k1}√${p} ${o} ${k2}√${p} = (${k1} ${o} ${k2})√${p}。` },
          ],
          hints: [`把 √${p} 當成 x 來看：${k1}x ${o} ${k2}x。`, `${k1} ${o} ${k2} = ${num(c)}。`, `答案是 ${R(c, p)}。`],
        }, rng);
        return { stem: [`√${N1} ${o} √${N2}`], task: '化簡', params: { type, p, k1, k2, minus }, answer: { identity: true }, answerText: R(c, p), steps: [s1, s2] };
      }

      if (type === 'mul') {
        const k = rnd(rng, 2, 4), N = k * k * p;
        const sq = (n) => Number.isInteger(Math.sqrt(n));
        const pairs = [];
        for (let a = 2; a * a < N; a++) if (N % a === 0 && !sq(a) && !sq(N / a)) pairs.push([a, N / a]);
        if (!pairs.length) return null;
        let [a, b] = pick(rng, pairs);
        if (rng() < 0.5) [a, b] = [b, a];
        const s1 = buildStep({
          key: 'mul', goal: '根號相乘：根號裡的數相乘',
          line: [`√${a} × √${b} =`, { slot: 'm' }],
          cards: [{ key: 'mr', text: String(N), trap: 'drop_root' }, { key: 'mm', text: `√${N}` }, { key: 'ma', text: `√${a + b}`, trap: 'add_not_mul' }],
          accept: [{ m: 'mm' }],
          diagnose: [{ when: { m: 'mr' }, kind: 'drop_root', fb: `根號要留著：√${a} × √${b} = √${N}。` }, { when: { m: 'ma' }, kind: 'add_not_mul', fb: `√${a} × √${b} = √(${a} × ${b})，是相乘不是相加。` }],
          hints: ['√a × √b = √(a × b)。', `${a} × ${b} = ?`, `放 √${N}。`],
        }, rng);
        const s2 = buildStep({
          key: 'simp', fallback: '兩格照順序放：各自從根號裡拿出來的數。', orderFb: '卡片都選對了，只是位置要換：兩格照順序放：各自從根號裡拿出來的數。',
        goal: `化成最簡根式：${N} 裡面最大的平方數是多少？`,
          line: [`√${N} =`, { slot: 'r' }],
          cards: [k !== 4 && k !== p && { key: 'ri', text: `${p}√${k}`, trap: 'swap_io' }, 
            { key: 'rr', text: R(k, p) },
            { key: 'rs', text: `${k * k}√${p}`, trap: 'not_sqrt_out' },
            k === 4 && { key: 'rf', text: `2√${4 * p}`, trap: 'not_fully' },
          ],
          accept: [{ r: 'rr' }],
          diagnose: [{ when: { r: 'ri' }, kind: 'swap_io', fb: `√${k * k} = ${k} 拿到外面，${p} 不是平方數，留在根號裡。` }, 
            { when: { r: 'rs' }, kind: 'not_sqrt_out', fb: `${N} = ${k * k} × ${p}，√${k * k} = ${k}：拿到外面的是 ${k}。` },
            { when: { r: 'rf' }, kind: 'not_fully', fb: `√${4 * p} 裡面還有平方數 4，要再拿出來：最大的平方數是 ${k * k}。` },
          ],
          hints: [`把 ${N} 拆成「平方數 × 另一個數」，平方數要找最大的。`, `${N} = ${k * k} × ${p}。`, `√${k * k} = ${k}，答案是 ${R(k, p)}。`],
        }, rng);
        return { stem: [`√${a} × √${b}`], task: '計算並化簡', params: { type, a, b }, answer: { identity: true }, answerText: R(k, p), steps: [s1, s2] };
      }

      // rat：a / √p，a = m·p
      const m = rnd(rng, 2, 5), a = m * p;
      const s1 = buildStep({
        key: 'times', fallback: '分子放分子相乘的結果，分母放分母相乘的結果。', orderFb: '卡片都選對了，只是位置要換：分子放分子相乘的結果，分母放分母相乘的結果。',
        goal: `分母有理化：分子、分母同乘 √${p}`,
        line: [`[frac:${a}|√${p}] =`, { frac: [[`${a} × √${p}`], [`√${p} × √${p}`]] }, '=', { frac: [[{ slot: 'n' }], [{ slot: 'd' }]] }],
        cards: [
          { key: 'nn', text: `${a}√${p}` }, { key: 'dd', text: String(p) },
          { key: 'dw', text: String(p * p), trap: 'sq_wrong' }, { key: 'nw', text: String(a), trap: 'only_den' },
        ],
        accept: [{ n: 'nn', d: 'dd' }],
        diagnose: [
          { when: { d: 'dw' }, kind: 'sq_wrong', fb: `√${p} × √${p} = √${p * p} = ${p}，不是 ${p * p}。` },
          { when: { n: 'nw' }, kind: 'only_den', fb: `分子也要乘 √${p}：${a} × √${p} = ${a}√${p}。` },
        ],
        hints: ['分子、分母乘同一個數，值不變。', `√${p} × √${p} = ${p}，分母就沒有根號了。`, `分母放 ${p}。`],
      }, rng);
      const s2 = buildStep({
        key: 'reduce', goal: `約分：${a} 和 ${p} 約分，根號裡的 ${p} 不能約`,
        line: [{ frac: [[`${a}√${p}`], [String(p)]] }, '=', { slot: 'r' }],
        cards: [{ key: 'ra', text: String(a), trap: 'cancel_radical' }, { key: 'rr', text: R(m, p) }, { key: 'rc', text: String(m), trap: 'cancel_radical' }],
        accept: [{ r: 'rr' }],
        diagnose: [{ when: { r: 'ra' }, kind: 'cancel_radical', fb: `√${p} 和 ${p} 不一樣大，不能直接約掉。約的是外面的 ${a} 和 ${p}。` }, { when: { r: 'rc' }, kind: 'cancel_radical', fb: `能約分的是根號外面的 ${a}：${a} ÷ ${p} = ${m}；√${p} 要留著。` }],
        hints: ['根號外面的數才能和分母約分。', `${a} ÷ ${p} = ${m}。`, `答案是 ${R(m, p)}。`],
      }, rng);
      return { stem: [`[frac:${a}|√${p}]`], task: '分母有理化', params: { type, a, p }, answer: { identity: true }, answerText: R(m, p), steps: [s1, s2] };
    }),
  };

  SB.register(pack);
})();
