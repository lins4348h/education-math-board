// 內容包：對數方程式（數B 第3冊 4-4）
// 由定義：log_b E = k → E = bᵏ；兩個對數相加：先合併成 log_b(真數相乘)，解完要檢查真數都大於 0。
// 誘答卡來自「底數和次方對調」「log 相加變成真數相加」「根的正負號錯」「沒有檢查真數」「移項沒變號」。
(function () {
  const { buildStep, makeWith, rnd, pick, nz, num, gcd, fracText, lin, term } = SB.tools;
  const Q = (n, d) => { const g = gcd(n, d) || 1; n /= g; d /= g; if (d < 0) { n = -n; d = -d; } return d === 1 ? num(n) : fracText(n, d); };
  const SUB = (n) => String(n).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]);
  const LOG = (b) => (b === 10 ? 'log ' : `log${SUB(b)}`);
  const X = (c) => lin([[1, 'x'], [c, '']]);

  const pack = {
    id: 'log-eq', grade: '數B 第3冊', title: '對數方程式', unit: '4-4 對數函數及其圖形',
    pitch: 'log_b E = k 就是 E = bᵏ；兩個 log 相加先合併成真數相乘，解完一定要檢查真數大於 0。',
    kinds: { pow_mul: '次方寫成相乘', mult_first: '只乘到第一項', no_div: '忘了除以係數', def_swap: '底數和次方對調', log_add: 'log 相加變成真數相加', fac_sign: '因式分解的正負號錯', root_sign: '根的正負號錯', no_check: '沒有檢查真數要大於 0', move_sign: '移項沒變號' },
    stepLabels: { def: '用定義改寫', merge: '合併成一個 log', fac: '因式分解', roots: '求出兩根', check: '檢查真數', solve: '解出 x' },
    make: makeWith('log-eq', (rng) => {
      const type = pick(rng, ['def', 'merge']);
      if (type === 'def') {
        const b = pick(rng, [2, 3, 5, 10]), k = b === 10 ? 2 : rnd(rng, 1, b === 5 ? 3 : 4), T = b ** k;
        const p = pick(rng, [1, 1, 2, 3]), q = nz(rng, -6, 6), E = lin([[p, 'x'], [q, '']]);
        if (k ** b === T) return null;
        const x = (T - q) / p, wrong = (T + q) / p;
        const s1 = buildStep({
          key: 'def', fallback: '前一格放底數的次方，後一格放算出來的數。', orderFb: '卡片都選對了，只是位置要換：前一格放底數的次方，後一格放算出來的數。',
        goal: `對數的定義：真數 = ${b} 的幾次方？`,
          line: [`${E} =`, { slot: 'u' }, '=', { slot: 'v' }],
          cards: [
            { key: 'uu', text: `${b}^${k}` }, k ** b < 1e6 && { key: 'us', text: `${k}^${b}`, trap: 'def_swap' },
            { key: 'vv', text: String(T) }, k ** b < 1e6 && { key: 'vs', text: String(k ** b), trap: 'def_swap' },
          ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { u: 'us' }, kind: 'def_swap', fb: `${LOG(b)} 的底數是 ${b}：真數 = ${b} 的 ${k} 次方。` },
            { when: { v: 'vs' }, kind: 'def_swap', fb: `是 ${b}^${k}，不是 ${k}^${b}。` },
          ],
          hints: [`log 問的是「${b} 的幾次方」。`, `${LOG(b).trim()}(${E}) = ${k} → ${E} = ${b}^${k}。`, `${b}^${k} = ${T}。`],
        }, rng);
        const s2 = buildStep({
          key: 'solve', goal: '解一元一次方程式',
          line: ['x =', { slot: 'x' }],
          cards: [p !== 1 && T - q !== 0 && (T + q) / p !== T - q && { key: 'xd', text: num(T - q), trap: 'no_div' }, { key: 'xx', text: Q(T - q, p) }, { key: 'xw', text: Q(T + q, p), trap: 'move_sign' }],
          accept: [{ x: 'xx' }],
          diagnose: [{ when: { x: 'xd' }, kind: 'no_div', fb: `${term(p, 'x')} = ${num(T - q)}，還要除以 ${p}。` }, { when: { x: 'xw' }, kind: 'move_sign', fb: `${num(q)} 移到右邊要變號：${term(p, 'x')} = ${T} ${q > 0 ? '−' : '+'} ${Math.abs(q)}。` }],
          hints: ['常數移到右邊（變號）。', `${term(p, 'x')} = ${T} ${q > 0 ? '−' : '+'} ${Math.abs(q)}。`, `x = ${Q(T - q, p)}。`],
        }, rng);
        if (!s1 || s1.cards.length < 3) return null;
        return { stem: [`${LOG(b).trim()}(${E}) = ${k}`], params: { type }, answer: { x }, answerText: `x = ${Q(T - q, p)}`, steps: [s1, s2] };
      }

      // merge：log_b x + log_b(x + c) = k
      const b = pick(rng, [2, 2, 3, 10]), k = b === 10 ? 1 : b === 3 ? pick(rng, [1, 2, 3]) : rnd(rng, 2, 5), T = b ** k;
      const divs = []; for (let d = 1; d <= T; d++) if (T % d === 0 && d * d !== T) divs.push(d);
      const r = pick(rng, divs), r2 = -T / r, c = T / r - r;
      if (!c || r === -r2 || -r === r2 || k ** b === T || k ** b > 1e5) return null;
      const lhs = `${LOG(b)}x + ${LOG(b).trim()}(${X(c)})`;
      const s1 = buildStep({
        key: 'merge', goal: 'log 相加 → 真數相乘',
        line: [`${lhs} = ${LOG(b)}`, { slot: 'm' }, `= ${k}`],
        cards: [r !== 1 && { key: 'mf', text: `(${lin([[1, 'x²'], [c, '']])})`, trap: 'mult_first' }, { key: 'mm', text: `(x(${X(c)}))` }, { key: 'ma', text: `(${lin([[2, 'x'], [c, '']])})`, trap: 'log_add' }],
        accept: [{ m: 'mm' }],
        diagnose: [{ when: { m: 'mf' }, kind: 'mult_first', fb: `x 要乘 (${X(c)}) 的每一項，寫成 x(${X(c)})。` }, { when: { m: 'ma' }, kind: 'log_add', fb: 'log 相加，真數是「相乘」，不是相加。' }],
        hints: ['log M + log N = log(M × N)。', `真數是 x 乘 (${X(c)})。`, `${LOG(b).trim()}(x(${X(c)}))。`],
      }, rng);
      const s2 = buildStep({
        key: 'def', fallback: '前一格放底數的次方，後一格放算出來的數。', orderFb: '卡片都選對了，只是位置要換：前一格放底數的次方，後一格放算出來的數。',
        goal: `對數的定義：真數 = ${b} 的幾次方？`,
        line: [`x(${X(c)}) =`, { slot: 'u' }],
        cards: [b * k !== T && { key: 'um', text: `${b} × ${k}`, trap: 'pow_mul' }, { key: 'uu', text: `${b}^${k}` }, { key: 'us', text: `${k}^${b}`, trap: 'def_swap' }],
        accept: [{ u: 'uu' }],
        diagnose: [{ when: { u: 'um' }, kind: 'pow_mul', fb: `log 問的是「幾次方」：${b}^${k}，不是相乘。` }, { when: { u: 'us' }, kind: 'def_swap', fb: `底數是 ${b}：真數 = ${b} 的 ${k} 次方。` }],
        hints: [`log 問的是「${b} 的幾次方」。`, `真數 = ${b}^${k}。`, `x(${X(c)}) = ${b}^${k} = ${T}。`],
      }, rng);
      const quad = lin([[1, 'x²'], [c, 'x'], [-T, '']]);
      const sF = buildStep({
        key: 'fac', goal: `乘開並移項成 ${quad} = 0，再因式分解`,
        line: [`${quad} =`, { slot: 'f' }, '= 0'],
        cards: [
          { key: 'ff', text: `(x ${op2(r)})(x ${op2(r2)})` },
          { key: 'fx', text: `(x ${op2(-r)})(x ${op2(-r2)})`, trap: 'fac_sign' },
          { key: 'fp', text: `(x + ${r})(x + ${-r2})`, trap: 'fac_sign' },
        ],
        accept: [{ f: 'ff' }],
        diagnose: [
          { when: { f: 'fx' }, kind: 'fac_sign', fb: `正負號反了：兩個數相加要是 ${num(c)}，這組相加是 ${num(-c)}。` },
          { when: { f: 'fp' }, kind: 'fac_sign', fb: `常數項是 ${num(-T)}，兩個數要一正一負。` },
        ],
        hints: [`找兩個數，相乘 ${num(-T)}、相加 ${num(c)}。`, `兩個數是 ${num(-r)} 和 ${num(-r2)}。`, `(x ${op2(r)})(x ${op2(r2)}) = 0。`],
      }, rng);
      if (!sF) return null;
      const s3 = buildStep({
        key: 'roots', goal: '兩個括號分別等於 0，求出兩根',
        line: [`(x ${op2(r)})(x ${op2(r2)}) = 0，兩根是`, { slot: 'a' }, '和', { slot: 'b' }],
        cards: [{ key: 'aa', text: num(r) }, { key: 'bb', text: num(r2) }, -r !== r2 && { key: 'as', text: num(-r), trap: 'root_sign' }],
        accept: [{ a: 'aa', b: 'bb' }, { a: 'bb', b: 'aa' }],
        diagnose: [
          { when: { a: 'as' }, kind: 'root_sign', fb: `(x ${r > 0 ? '−' : '+'} ${Math.abs(r)}) = 0 → x = ${num(r)}。` },
          { when: { b: 'as' }, kind: 'root_sign', fb: `(x ${r > 0 ? '−' : '+'} ${Math.abs(r)}) = 0 → x = ${num(r)}。` },
        ],
        hints: ['相乘是 0，其中一個括號就是 0。', `x ${op2(r)} = 0 或 x ${op2(r2)} = 0。`, `x = ${num(r)} 或 ${num(r2)}。`],
      }, rng);
      const s4 = buildStep({
        key: 'check', goal: '真數 x 和 x ' + (c > 0 ? '+ ' : '− ') + Math.abs(c) + ' 都要大於 0',
        line: ['真數都要大於 0，所以 x =', { slot: 'x' }],
        cards: [{ key: 'xb', text: `${num(r)} 或 ${num(r2)}`, trap: 'no_check' }, { key: 'xx', text: num(r) }, { key: 'xn', text: num(r2), trap: 'no_check' }],
        accept: [{ x: 'xx' }],
        diagnose: [{ when: { x: 'xb' }, kind: 'no_check', fb: `兩根都要檢查：x = ${num(r2)} 時 log x 的真數是負的，不合。` }, { when: { x: 'xn' }, kind: 'no_check', fb: `x = ${num(r2)} 時 log x 的真數是負的，不合。` }],
        hints: ['log 的真數一定要大於 0。', `x = ${num(r2)} 時，x 是負的。`, `只剩 x = ${num(r)}。`],
      }, rng);
      return { stem: [`${lhs} = ${k}`], params: { type }, answer: { x: r }, answerText: `x = ${num(r)}`, steps: [s1, s2, sF, s3, s4] };
    }),
  };
  function op2(r) { return r > 0 ? `− ${r}` : `+ ${-r}`; }

  SB.register(pack);
})();
