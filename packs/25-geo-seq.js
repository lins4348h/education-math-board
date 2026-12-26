// 內容包：等比數列（求第 n 項、求公比）
// 第 n 項 = 首項 × 公比^(n − 1)。
// 誘答卡來自「公比用相減」「公比用前項除以後項」「次方寫成 n」「先乘再次方」「次方當成乘法」「用相減求 r^k」「沒有開次方」「開次方的正負號錯」。
(function () {
  const { buildStep, makeWith, rnd, pick, nz, num, pn, fracText } = SB.tools;

  const pack = {
    id: 'geo-seq', grade: '八下', title: '等比數列', unit: '數列與級數（等比數列）',
    pitch: '後一項除以前一項是公比；第 n 項 = 首項 × 公比的 (n − 1) 次方，先算次方再乘。',
    kinds: { div_sign: '相除的正負號錯', div_mul: '該除卻用乘的', pow_mul: '次方寫成相乘',
      used_diff: '公比用相減（和公差搞混）', ratio_order: '公比用前一項除以後一項', n_not_minus1: '次方寫成 n（應該是 n − 1）',
      power_first: '先把首項和公比相乘再次方', mul_not_pow: '次方當成乘法', move_sub: '用相減求 r 的次方',
      no_root: '沒有開次方', root_sign: '開次方的正負號錯',
    },
    stepLabels: { ratio: '求公比', value: '算出第 n 項', eq: '列式', divide: '兩邊同除以首項', root: '開次方' },
    make: makeWith('geo-seq', (rng) => {
      const type = pick(rng, ['nth', 'nth', 'r']);
      const a1 = nz(rng, -5, 5), r = pick(rng, [-3, -2, 2, 3]);

      if (type === 'nth') {
        const n = rnd(rng, 4, 7), k = n - 1, v = a1 * r ** k;
        if (Math.abs(v) > 3000) return null;
        const a2 = a1 * r, terms = [0, 1, 2, 3].map((i) => num(a1 * r ** i)).join(', ') + ', …';
        const s1 = buildStep({
          key: 'ratio', goal: '公比 = 後一項 ÷ 前一項',
          line: [`公比 = ${num(a2)} ÷ ${pn(a1)} =`, { slot: 'r' }],
          cards: [
            { key: 'rr', text: num(r) },
            { key: 'rd', text: num(a2 - a1), trap: 'used_diff' },
            { key: 'ro', text: fracText(1, r), trap: 'ratio_order' },
          ],
          accept: [{ r: 'rr' }],
          diagnose: [
            { when: { r: 'rd' }, kind: 'used_diff', fb: '相減得到的是公差；等比數列要用「後一項 ÷ 前一項」。' },
            { when: { r: 'ro' }, kind: 'ratio_order', fb: `是後一項除以前一項：${num(a2)} ÷ ${pn(a1)} = ${num(r)}。` },
          ],
          hints: ['用第 2 項除以第 1 項。', `${num(a2)} ÷ ${pn(a1)}。`, `公比是 ${num(r)}。`],
        }, rng);
        const pf = (a1 * r) ** k, mm = a1 * r * k;
        const s2 = buildStep({
          key: 'value', fallback: '前一格放公比的次方，後一格放算出來的值。', orderFb: '卡片都選對了，只是位置要換：前一格放公比的次方，後一格放算出來的值。',
        goal: `第 ${n} 項 = 首項 × 公比^(${n} − 1)：先算次方再乘`,
          line: [`第 ${n} 項 = ${num(a1)} ×`, { slot: 'p' }, '=', { slot: 'v' }],
          cards: [
            { key: 'pp', text: `${pn(r)}^${k}` }, { key: 'pn', text: `${pn(r)}^${n}`, trap: 'n_not_minus1' },
            { key: 'vv', text: num(v) },
            pf !== v && Math.abs(pf) < 1e6 && { key: 'vf', text: num(pf), trap: 'power_first' },
            mm !== v && { key: 'vm', text: num(mm), trap: 'mul_not_pow' },
          ],
          accept: [{ p: 'pp', v: 'vv' }],
          diagnose: [
            { when: { p: 'pn' }, kind: 'n_not_minus1', fb: `第 2 項乘 1 次公比、第 3 項乘 2 次……第 ${n} 項乘 ${k} 次：${pn(r)}^${k}。` },
            { when: { v: 'vf' }, kind: 'power_first', fb: `先算次方再乘：${pn(r)}^${k} = ${num(r ** k)}，再乘 ${pn(a1)}。` },
            { when: { v: 'vm' }, kind: 'mul_not_pow', fb: `${pn(r)}^${k} 是 ${k} 個 ${pn(r)} 相乘，不是 ${pn(r)} × ${k}。` },
          ],
          hints: [`從第 1 項到第 ${n} 項，乘了 ${k} 次公比。`, `${pn(r)}^${k} = ${num(r ** k)}。`, `${num(a1)} × ${pn(r ** k)} = ${num(v)}。`],
        }, rng);
        return { stem: [], story: `等比數列 ${terms} 的第 ${n} 項是多少？`, params: { type, a1, r, n }, answer: { identity: true }, answerText: `第 ${n} 項是 ${num(v)}`, steps: [s1, s2] };
      }

      // r：已知首項與第 n 項，求公比（次方是奇數，公比只有一個）
      const k = Math.abs(r) === 2 ? pick(rng, [3, 5]) : 3, n = k + 1, q = r ** k, an = a1 * q;
      const s1 = buildStep({
        key: 'eq', goal: `第 ${n} 項 = 首項 × 公比^(${n} − 1)，公比設為 r`,
        line: [`${num(a1)} ×`, { slot: 'p' }, `= ${num(an)}`],
        cards: [{ key: 'pk', text: `${k}r`, trap: 'pow_mul' }, { key: 'pp', text: `r^${k}` }, { key: 'pn', text: `r^${n}`, trap: 'n_not_minus1' }],
        accept: [{ p: 'pp' }],
        diagnose: [{ when: { p: 'pk' }, kind: 'pow_mul', fb: `公比是一次一次「乘」上去，乘 ${k} 次是 r^${k}，不是 ${k}r。` }, { when: { p: 'pn' }, kind: 'n_not_minus1', fb: `第 ${n} 項是首項乘 ${k} 次公比：r^${k}。` }],
        hints: [`第 ${n} 項乘了幾次公比？`, '第 2 項乘 1 次、第 3 項乘 2 次……', `是 r^${k}。`],
      }, rng);
      const s2 = buildStep({
        key: 'divide', goal: `兩邊同除以首項 ${num(a1)}`,
        line: [`r^${k} =`, { slot: 'q' }],
        cards: [a1 < 0 && -q !== an - a1 && { key: 'qn', text: num(-q), trap: 'div_sign' }, a1 > 1 && an * a1 !== an - a1 && { key: 'qm', text: num(an * a1), trap: 'div_mul' }, { key: 'qq', text: num(q) }, { key: 'qs', text: num(an - a1), trap: 'move_sub' }],
        accept: [{ q: 'qq' }],
        diagnose: [{ when: { q: 'qm' }, kind: 'div_mul', fb: `要用除的把 ${num(a1)} 消掉，不是再乘一次。` }, { when: { q: 'qn' }, kind: 'div_sign', fb: `同除以 ${num(a1)}：${num(an)} ÷ ${pn(a1)} = ${num(q)}，正負號要看清楚。` }, { when: { q: 'qs' }, kind: 'move_sub', fb: `${num(a1)} 和 r^${k} 是相乘，要用除的：${num(an)} ÷ ${pn(a1)} = ${num(q)}。` }],
        hints: ['首項和 r 的次方是相乘。', '兩邊同除以首項。', `${num(an)} ÷ ${pn(a1)} = ${num(q)}。`],
      }, rng);
      const s3 = buildStep({
        key: 'root', goal: `哪一個數的 ${k} 次方是 ${num(q)}？`,
        line: ['r =', { slot: 'r' }],
        cards: [{ key: 'rr', text: num(r) }, { key: 'rq', text: num(q), trap: 'no_root' }, { key: 'rs', text: num(-r), trap: 'root_sign' }],
        accept: [{ r: 'rr' }],
        diagnose: [
          { when: { r: 'rq' }, kind: 'no_root', fb: `r^${k} = ${num(q)}，要找「${k} 次方是 ${num(q)}」的數。` },
          { when: { r: 'rs' }, kind: 'root_sign', fb: `${pn(-r)}^${k} = ${num(-q)}：奇數次方，正負號不變。` },
        ],
        hints: [`試試看 2^${k}、3^${k}。`, `${num(q)} 是${q < 0 ? '負的：奇數次方是負的，r 也是負的' : '正的'}。`, `r = ${num(r)}。`],
      }, rng);
      return { stem: [], story: `一個等比數列的首項是 ${num(a1)}，第 ${n} 項是 ${num(an)}。公比是多少？`, params: { type, a1, r, n }, answer: { vars: { r } }, answerText: `公比是 ${num(r)}`, steps: [s1, s2, s3] };
    }),
  };

  SB.register(pack);
})();
