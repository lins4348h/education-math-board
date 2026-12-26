// 內容包：等差數列（求第 n 項、求公差、求第幾項）
// 第 n 項 = 首項 + (n − 1) × 公差。三種題型隨機出。
// 誘答卡來自「公差用前項減後項」「加了 n 次公差（應該是 n − 1 次）」「先加再乘」「移項沒有變號」。
(function () {
  const { buildStep, makeWith, rnd, pick, nz, num, pn } = SB.tools;

  const pack = {
    id: 'arith-seq', grade: '八下', title: '等差數列', unit: '數列與級數（等差數列）',
    pitch: '後一項減前一項是公差；從第 1 項走到第 n 項，只加了 n − 1 次公差。',
    kinds: { first_as_d: '把首項當成公差', diff_add: '相減算成相加',
      diff_order: '公差用前一項減後一項', n_not_minus1: '加了 n 次公差（應該是 n − 1 次）',
      order_ops: '先加再乘（沒有先乘除後加減）', move_sign: '移項沒有變號',
    },
    stepLabels: { diff: '求公差', times: '加幾次公差', value: '算出第 n 項', eq: '列式', solve: '解出答案', count: '解出 n' },
    make: makeWith('arith-seq', (rng) => {
      const type = pick(rng, ['nth', 'nth', 'd', 'which']);
      const a1 = rnd(rng, -10, 20), d = nz(rng, -9, 9);
      const terms = [0, 1, 2, 3].map((i) => num(a1 + i * d)).join(', ') + ', …';

      if (type === 'nth') {
        const n = rnd(rng, 10, 40), v = a1 + (n - 1) * d;
        const s1 = buildStep({
          key: 'diff', goal: '公差 = 後一項 − 前一項',
          line: [`公差 = ${num(a1 + d)} − ${pn(a1)} =`, { slot: 'd' }],
          cards: [a1 !== 0 && a1 !== -d && { key: 'da', text: num(2 * a1 + d), trap: 'diff_add' }, { key: 'dd', text: num(d) }, { key: 'dw', text: num(-d), trap: 'diff_order' }],
          accept: [{ d: 'dd' }],
          diagnose: [{ when: { d: 'da' }, kind: 'diff_add', fb: `公差是相減：${num(a1 + d)} − ${pn(a1)} = ${num(d)}，不是相加。` }, { when: { d: 'dw' }, kind: 'diff_order', fb: `公差是「後一項 − 前一項」：${num(a1 + d)} − ${pn(a1)} = ${num(d)}。數列${d > 0 ? '越來越大，公差是正的' : '越來越小，公差是負的'}。` }],
          hints: ['用第 2 項減第 1 項。', `${num(a1 + d)} − ${pn(a1)}。`, `公差是 ${num(d)}。`],
        }, rng);
        const s2 = buildStep({
          key: 'times', goal: `從第 1 項走到第 ${n} 項，要加幾次公差？`,
          line: [`從第 1 項到第 ${n} 項，加了`, { slot: 'k' }, '次公差'],
          cards: [{ key: 'kk', text: String(n - 1) }, { key: 'kn', text: String(n), trap: 'n_not_minus1' }, { key: 'kp', text: String(n + 1), trap: 'n_not_minus1' }],
          accept: [{ k: 'kk' }],
          diagnose: [{ when: { k: ['kn', 'kp'] }, kind: 'n_not_minus1', fb: `第 2 項加 1 次、第 3 項加 2 次……第 ${n} 項加 ${n - 1} 次。` }],
          hints: ['第 2 項是第 1 項加 1 次公差。', '第 3 項加了幾次？規律是什麼？', `第 ${n} 項加了 ${n - 1} 次。`],
        }, rng);
        const s3 = buildStep({
          key: 'value', goal: '第 n 項 = 首項 + (n − 1) × 公差：先乘再加',
          line: [`第 ${n} 項 = ${num(a1)} + ${n - 1} × ${pn(d)} =`, { slot: 'v' }],
          cards: [
            { key: 'vv', text: num(v) },
            { key: 'vn', text: num(a1 + n * d), trap: 'n_not_minus1' },
            (a1 + n - 1) * d !== v && { key: 'vo', text: num((a1 + n - 1) * d), trap: 'order_ops' },
          ],
          accept: [{ v: 'vv' }],
          diagnose: [
            { when: { v: 'vn' }, kind: 'n_not_minus1', fb: `這是加了 ${n} 次公差的結果，應該是 ${n - 1} 次。` },
            { when: { v: 'vo' }, kind: 'order_ops', fb: `先乘再加：${n - 1} × ${pn(d)} = ${num((n - 1) * d)}，再加 ${pn(a1)}。` },
          ],
          hints: ['先算乘法。', `${n - 1} × ${pn(d)} = ${num((n - 1) * d)}。`, `${num(a1)} + ${pn((n - 1) * d)} = ${num(v)}。`],
        }, rng);
        return { stem: [], story: `等差數列 ${terms} 的第 ${n} 項是多少？`, params: { type, a1, d, n }, answer: { identity: true }, answerText: `第 ${n} 項是 ${num(v)}`, steps: [s1, s2, s3] };
      }

      if (type === 'd') {
        const n = rnd(rng, 5, 15), an = a1 + (n - 1) * d, m = an - a1;
        const s1 = buildStep({
          key: 'eq', goal: `第 ${n} 項 = 首項 + (${n} − 1) × 公差，公差設為 d`,
          line: [`${num(a1)} +`, { slot: 'k' }, `d = ${num(an)}`],
          cards: [{ key: 'km', text: String(n - 2), trap: 'n_not_minus1' }, { key: 'kk', text: String(n - 1) }, { key: 'kn', text: String(n), trap: 'n_not_minus1' }],
          accept: [{ k: 'kk' }],
          diagnose: [{ when: { k: 'km' }, kind: 'n_not_minus1', fb: `中間隔著 ${n - 2} 個數，但從第 1 項走到第 ${n} 項要走 ${n - 1} 步。` }, { when: { k: 'kn' }, kind: 'n_not_minus1', fb: `第 ${n} 項是首項加 ${n - 1} 次公差，不是 ${n} 次。` }],
          hints: [`第 ${n} 項加了幾次公差？`, '第 2 項加 1 次、第 3 項加 2 次……', `是 ${n - 1}d。`],
        }, rng);
        const s2 = buildStep({
          key: 'solve', fallback: '前一格放移項後的數，後一格放相除的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放移項後的數，後一格放相除的結果。',
        goal: '首項移到右邊（要變號），再兩邊同除',
          line: [`${n - 1}d =`, { slot: 'm' }, '，d =', { slot: 'd' }],
          cards: [
            { key: 'mm', text: num(m) }, { key: 'mw', text: num(an + a1), trap: 'move_sign' }, { key: 'dd', text: num(d) },
            (an + a1) % (n - 1) === 0 && { key: 'dw', text: num((an + a1) / (n - 1)), trap: 'move_sign' },
          ],
          accept: [{ m: 'mm', d: 'dd' }],
          diagnose: [
            { when: { m: 'mw' }, kind: 'move_sign', fb: `${num(a1)} 移到右邊要變號：${num(an)} − ${pn(a1)} = ${num(m)}。` },
            { when: { d: 'dw' }, kind: 'move_sign', fb: `先移項（要變號）：${n - 1}d = ${num(m)}，再除以 ${n - 1}。` },
          ],
          hints: [`把 ${num(a1)} 移到右邊，要變號。`, `${n - 1}d = ${num(m)}。`, `d = ${num(m)} ÷ ${n - 1} = ${num(d)}。`],
        }, rng);
        return { stem: [], story: `一個等差數列的首項是 ${num(a1)}，第 ${n} 項是 ${num(an)}。公差是多少？`, params: { type, a1, d, n }, answer: { vars: { d } }, answerText: `公差是 ${num(d)}`, steps: [s1, s2] };
      }

      // which：數列的第幾項是 v
      const n = rnd(rng, 10, 40), v = a1 + (n - 1) * d, m = v - a1;
      const s1 = buildStep({
        key: 'eq', goal: '設是第 n 項：首項 + (n − 1) × 公差 = 這個數',
        line: [`${num(a1)} + (n − 1) ×`, { slot: 'd' }, `= ${num(v)}`],
        cards: [a1 !== d && a1 !== -d && { key: 'da', text: pn(a1), trap: 'first_as_d' }, { key: 'dd', text: pn(d) }, { key: 'dw', text: pn(-d), trap: 'diff_order' }],
        accept: [{ d: 'dd' }],
        diagnose: [{ when: { d: 'da' }, kind: 'first_as_d', fb: `${num(a1)} 是首項；公差是 ${num(a1 + d)} − ${pn(a1)} = ${num(d)}。` }, { when: { d: 'dw' }, kind: 'diff_order', fb: `公差是「後一項 − 前一項」：${num(a1 + d)} − ${pn(a1)} = ${num(d)}。` }],
        hints: ['先求公差。', `${num(a1 + d)} − ${pn(a1)}。`, `公差是 ${num(d)}。`],
      }, rng);
      const s2 = buildStep({
        key: 'solve', fallback: '前一格放移項後的數，後一格放相除的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放移項後的數，後一格放相除的結果。',
        goal: '首項移到右邊（要變號），再兩邊同除以公差',
        line: [`(n − 1) × ${pn(d)} =`, { slot: 'm' }, '，n − 1 =', { slot: 'k' }],
        cards: [
          { key: 'mm', text: num(m) }, { key: 'mw', text: num(v + a1), trap: 'move_sign' }, { key: 'kk', text: String(n - 1) },
        ],
        accept: [{ m: 'mm', k: 'kk' }],
        diagnose: [{ when: { m: 'mw' }, kind: 'move_sign', fb: `${num(a1)} 移到右邊要變號：${num(v)} − ${pn(a1)} = ${num(m)}。` }],
        hints: [`把 ${num(a1)} 移到右邊，要變號。`, `(n − 1) × ${pn(d)} = ${num(m)}。`, `n − 1 = ${num(m)} ÷ ${pn(d)} = ${n - 1}。`],
      }, rng);
      const s3 = buildStep({
        key: 'count', goal: 'n − 1 移項：−1 移到右邊要變號',
        line: ['n =', { slot: 'n' }],
        cards: [{ key: 'ns', text: String(n - 1), trap: 'move_sign' }, { key: 'nn', text: String(n) }, { key: 'nw', text: String(n - 2), trap: 'move_sign' }],
        accept: [{ n: 'nn' }],
        diagnose: [{ when: { n: 'ns' }, kind: 'move_sign', fb: `${n - 1} 是 n − 1 的值，還要再加 1 才是 n。` }, { when: { n: 'nw' }, kind: 'move_sign', fb: `n − 1 = ${n - 1}，−1 移到右邊變成 +1：n = ${n - 1} + 1。` }],
        hints: ['−1 移到右邊要變號。', `n = ${n - 1} + 1。`, `n = ${n}。`],
      }, rng);
      return { stem: [], story: `等差數列 ${terms} 的第幾項是 ${num(v)}？`, params: { type, a1, d, n }, answer: { vars: { n } }, answerText: `第 ${n} 項`, steps: [s1, s2, s3] };
    }),
  };

  SB.register(pack);
})();
