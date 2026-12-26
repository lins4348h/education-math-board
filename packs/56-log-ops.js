// 內容包：對數的運算（數B 第3冊 4-3）
// log_a(aᵏ) = k；log_a M + log_a N = log_a(MN)、log_a M − log_a N = log_a(M ÷ N)；log_a Mᵖ = p·log_a M。
// 誘答卡來自「對數當成除法」「倒數的對數忘了負號」「真數相加（相減）」「算到真數就停」「次方搬到外面變成整個對數的次方」。
(function () {
  const { buildStep, makeWith, rnd, pick, num } = SB.tools;
  const SUB = (n) => String(n).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]);
  const LOG = (b) => (b === 10 ? 'log ' : `log${SUB(b)}`);

  const pack = {
    id: 'log-ops', grade: '數B 第3冊', title: '對數的運算', unit: '4-3 對數',
    pitch: 'log 問的是「幾次方」；對數相加 = 真數相乘、對數相減 = 真數相除；真數的次方可以搬到前面。',
    kinds: {
      div: '把對數當成除法', neg_sign: '倒數的對數忘了負號', log_add: '真數相加（減）而不是相乘（除）',
      no_log: '算到真數就停，忘了取對數', pow_out: '次方搬到外面變成整個對數的次方',
    },
    stepLabels: { def: '寫成底數的次方', law: '用運算公式', pow: '次方搬到前面' },
    make: makeWith('log-ops', (rng) => {
      const type = pick(rng, ['def', 'add', 'sub', 'pow']);
      if (type === 'def') {
        const b = pick(rng, [2, 3, 5]), k = pick(rng, [2, 3, 4, 5, -1, -2, -3]);
        if (b ** Math.abs(k) > 243) return null;
        const N = k > 0 ? String(b ** k) : `([frac:1|${b ** -k}])`; // 分數的真數加括號：log₃([frac:1|27])，不然 log₃1 會被看成分子
        const s1 = buildStep({
          key: 'def', fallback: '前一格放底數的次方，後一格放答案（就是那個次方）。', orderFb: '卡片都選對了，只是位置要換：前一格放底數的次方，後一格放答案（就是那個次方）。',
        goal: `${N.replace(/^\(|\)$/g, '')} 是 ${b} 的幾次方？`,
          line: [`${LOG(b)}${N} = ${LOG(b)}`, { slot: 'u' }, '=', { slot: 'v' }],
          cards: [
            { key: 'uu', text: `${b}^${num(k)}` },
            { key: 'vv', text: num(k) },
            k > 0 && { key: 'vd', text: num(b ** k / b), trap: 'div' },
            k < 0 && { key: 'vn', text: num(-k), trap: 'neg_sign' },
          ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { v: 'vd' }, kind: 'div', fb: `log 問的是次方：${b} 的幾次方是 ${N}？不是 ${N} ÷ ${b}。` },
            { when: { v: 'vn' }, kind: 'neg_sign', fb: `${N} = ${b}^${num(k)}：倒數是負的次方。` },
          ],
          hints: [`${LOG(b)}${N} 問的是：${b} 的幾次方是 ${N}？`, `${N} = ${b}^${num(k)}。`, `答案是 ${num(k)}。`],
        }, rng);
        if (!s1 || s1.cards.length < 3) return null;
        return { stem: [`${LOG(b)}${N}`], task: '計算', params: { type }, answer: { identity: true }, answerText: num(k), steps: [s1] };
      }

      if (type === 'add' || type === 'sub') {
        const b = pick(rng, [2, 3, 6, 10]), k = pick(rng, [2, 3, 4]), T = b ** k;
        if (T > 1000) return null;
        let M, N;
        if (type === 'add') {
          const divs = []; for (let d = 2; d < T; d++) if (T % d === 0) divs.push(d);
          M = pick(rng, divs); N = T / M;
          if (M === N) return null;
        } else {
          N = pick(rng, [2, 3, 4, 5, 6]); M = T * N;
          if (M > 2000 || b === N) return null;
        }
        const add = type === 'add', sg = add ? '+' : '−', o = add ? '×' : '÷';
        const lhs = `${LOG(b)}${M} ${sg} ${LOG(b)}${N}`;
        const s1 = buildStep({
          key: 'law', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: add ? '對數相加 → 真數相乘' : '對數相減 → 真數相除',
          line: [`${lhs} =`, { slot: 'u' }, '=', { slot: 'v' }],
          cards: [
            { key: 'uu', text: `${LOG(b).trim()}(${M} ${o} ${N})` }, { key: 'ua', text: `${LOG(b).trim()}(${M} ${sg} ${N})`, trap: 'log_add' },
            { key: 'vv', text: num(k) }, { key: 'vt', text: num(T), trap: 'no_log' },
          ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { u: 'ua' }, kind: 'log_add', fb: add ? '對數相加，真數是「相乘」。' : '對數相減，真數是「相除」。' },
            { when: { v: 'vt' }, kind: 'no_log', fb: `${M} ${o} ${N} = ${T}，還要再取對數：${T} 是 ${b} 的幾次方？` },
          ],
          hints: [add ? 'log M + log N = log(M × N)。' : 'log M − log N = log(M ÷ N)。', `${M} ${o} ${N} = ${T} = ${b}^${k}。`, `答案是 ${k}。`],
        }, rng);
        return { stem: [lhs], task: '計算', params: { type }, answer: { identity: true }, answerText: num(k), steps: [s1] };
      }

      // pow：log_b(N^p) = p·log_b N
      const b = pick(rng, [2, 3, 10]), j = pick(rng, [2, 3]), p = pick(rng, [2, 3, 4, 5]);
      const N = b ** j;
      if (N > 1000 || j ** p === j * p) return null;
      const s1 = buildStep({
        key: 'pow', fallback: '第一格放次方搬到前面的式子，第二格放 log 的值，最後一格放答案。', orderFb: '卡片都選對了，只是位置要換：第一格放次方搬到前面的式子，第二格放 log 的值，最後一格放答案。',
        goal: '真數的次方可以搬到 log 前面相乘',
        line: [`${LOG(b)}${N}^${p} =`, { slot: 'u' }, `= ${p} ×`, { slot: 'k' }, '=', { slot: 'v' }],
        cards: [
          { key: 'uu', text: `${p}${LOG(b).trim()}${b === 10 ? ' ' : ''}${N}` }, { key: 'uo', text: `(${LOG(b).trim()}${b === 10 ? ' ' : ''}${N})^${p}`, trap: 'pow_out' },
          { key: 'kk', text: String(j) }, { key: 'vv', text: String(p * j) }, { key: 'vo', text: String(j ** p), trap: 'pow_out' },
        ],
        accept: [{ u: 'uu', k: 'kk', v: 'vv' }],
        diagnose: [
          { when: { u: 'uo' }, kind: 'pow_out', fb: `次方搬到前面是「乘」：${p} × ${LOG(b).trim()} ${N}，不是整個對數的 ${p} 次方。` },
          { when: { v: 'vo' }, kind: 'pow_out', fb: `是 ${p} × ${j}，不是 ${j} 的 ${p} 次方。` },
        ],
        hints: ['log Mᵖ = p × log M。', `${LOG(b).trim()} ${N} = ${j}。`, `${p} × ${j} = ${p * j}。`],
      }, rng);
      return { stem: [`${LOG(b)}${N}^${p}`], task: '計算', params: { type }, answer: { identity: true }, answerText: String(p * j), steps: [s1] };
    }),
  };

  SB.register(pack);
})();
