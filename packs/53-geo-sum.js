// 內容包：等比級數求和（數B 第3冊 1-2）
// Sₙ = a₁(rⁿ − 1) ÷ (r − 1)（也可以寫 a₁(1 − rⁿ) ÷ (1 − r)，分子分母要配成同一種）。
// 誘答卡來自「公比用相減」「次方寫成 n − 1」「分子分母的寫法混用（正負號錯）」「先乘再次方」。
(function () {
  const { buildStep, makeWith, rnd, pick, nz, num, pn } = SB.tools;
  const SUB = (n) => String(n).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]);
  const lead = (a) => (a === 1 ? '' : a === -1 ? '−' : num(a));

  const pack = {
    id: 'geo-sum', grade: '數B 第3冊', title: '等比級數求和', unit: '1-2 等比數列與等比級數',
    pitch: 'Sₙ = a₁(rⁿ − 1) ÷ (r − 1)：分子是 rⁿ（n 次方，不是 n − 1 次方）。',
    kinds: { ratio_rev: '公比除反了', used_diff: '公比用相減', n_minus1: '次方寫成 n − 1', sign_mix: '分子分母的寫法混用', pow_mul: '次方算成相乘', pow_sign: '負數次方的正負號錯', no_minus1: '忘了減 1', power_first: '先把首項和公比相乘再次方' },
    stepLabels: { ratio: '求公比', pow: '算次方', sum: '代公式', calc: '算出總和' },
    make: makeWith('geo-sum', (rng) => {
      const type = pick(rng, ['seq', 'given']);
      const a1 = nz(rng, -4, 4), r = pick(rng, [2, 3, -2, -3, 2, 3]), n = rnd(rng, 4, 7);
      const S = (a1 * (r ** n - 1)) / (r - 1);
      if (Math.abs(S) > 3000) return null;
      const steps = [];
      let story;
      if (type === 'seq') {
        const t = [0, 1, 2, 3].map((i) => a1 * r ** i);
        story = `求等比級數 ${t.map((v, i) => (i ? pn(v) : num(v))).join(' + ')} + … 前 ${n} 項的和。`;
        steps.push(buildStep({
          key: 'ratio', goal: '公比 = 後一項 ÷ 前一項',
          line: [`公比 r = ${num(t[1])} ÷ ${pn(t[0])} =`, { slot: 'r' }],
          cards: [{ key: 'rv', text: `${r < 0 ? '−' : ''}[frac:1|${Math.abs(r)}]`, trap: 'ratio_rev' }, { key: 'rr', text: num(r) }, { key: 'rd', text: num(t[1] - t[0]), trap: 'used_diff' }],
          accept: [{ r: 'rr' }],
          diagnose: [{ when: { r: 'rv' }, kind: 'ratio_rev', fb: `除反了：是後一項 ÷ 前一項，${num(t[1])} ÷ ${pn(t[0])}。` }, { when: { r: 'rd' }, kind: 'used_diff', fb: '相減得到的是公差；等比要用「後一項 ÷ 前一項」。' }],
          hints: ['用第 2 項除以第 1 項。', `${num(t[1])} ÷ ${pn(t[0])}。`, `r = ${num(r)}。`],
        }, rng));
      } else story = `等比數列的首項 a₁ = ${num(a1)}、公比 r = ${num(r)}，求前 ${n} 項的和 S${SUB(n)}。`;
      const L = lead(a1);
      const u1 = `${L}(${pn(r)}^${n} − 1)`, v1 = `${num(r)} − 1`, u2 = `${L}(1 − ${pn(r)}^${n})`, v2 = `1 − ${pn(r)}`;
      const un = `${L}(${pn(r)}^${n - 1} − 1)`, pf = ((a1 * r) ** n - 1) / (r - 1), R = r ** n;
      steps.push(buildStep({
        key: 'pow', goal: `先算公比的 ${n} 次方（n 是項數）`,
        line: [`${pn(r)}^${n} =`, { slot: 'p' }],
        cards: [r > 0 && r ** (n - 1) !== r * n && { key: 'p1', text: num(r ** (n - 1)), trap: 'n_minus1' }, { key: 'pp', text: num(R) }, { key: 'pm', text: num(r * n), trap: 'pow_mul' }, r < 0 && { key: 'ps', text: num(-R), trap: 'pow_sign' }],
        accept: [{ p: 'pp' }],
        diagnose: [{ when: { p: 'p1' }, kind: 'n_minus1', fb: `這是 ${r}^${n - 1}，要再乘一次 ${r}。` }, 
          { when: { p: 'pm' }, kind: 'pow_mul', fb: `${n} 次方是 ${n} 個 ${pn(r)} 相乘，不是乘以 ${n}。` },
          { when: { p: 'ps' }, kind: 'pow_sign', fb: `${n} 個負數相乘，${n} 是${n % 2 ? '奇數，結果是負的' : '偶數，結果是正的'}。` },
        ],
        hints: [`${n} 個 ${pn(r)} 連乘。`, `${pn(r)}^${n - 1} = ${num(r ** (n - 1))}，再乘一次 ${pn(r)}。`, `= ${num(R)}。`],
      }, rng));
      steps.push(buildStep({
        key: 'sum', fallback: '分子放首項 ×（公比的次方 − 1），分母放公比 − 1。', orderFb: '卡片都選對了，只是位置要換：分子放首項 ×（公比的次方 − 1），分母放公比 − 1。',
        goal: `代公式：Sₙ = a₁(rⁿ − 1) ÷ (r − 1)，n = ${n}`,
        line: [`S${SUB(n)} =`, { frac: [[{ slot: 'u' }], [{ slot: 'v' }]] }],
        cards: [{ key: 'u1', text: u1 }, { key: 'v1', text: v1 }, { key: 'u2', text: u2 }, { key: 'v2', text: v2 }, { key: 'un', text: un, trap: 'n_minus1' }],
        accept: [{ u: 'u1', v: 'v1' }, { u: 'u2', v: 'v2' }],
        diagnose: [
          { when: { u: 'un' }, kind: 'n_minus1', fb: `求和公式裡是 r 的 ${n} 次方（項數），不是 ${n - 1} 次方。` },
          { when: { u: 'u1', v: 'v2' }, kind: 'sign_mix', fb: '分子寫 rⁿ − 1，分母就要寫 r − 1；兩種寫法不能混用。' },
          { when: { u: 'u2', v: 'v1' }, kind: 'sign_mix', fb: '分子寫 1 − rⁿ，分母就要寫 1 − r；兩種寫法不能混用。' },
        ],
        hints: ['Sₙ = a₁(rⁿ − 1) ÷ (r − 1)。', `a₁ = ${num(a1)}、r = ${num(r)}、n = ${n}。`, `分子 ${u1}，分母 ${v1}。`],
      }, rng));
      // 算出 S：首項 × (rⁿ − 1) ÷ (r − 1)。答案剛好等於 rⁿ − 1 時，括號裡的數先寫好（不然兩張卡會一樣）
      const same = S === R - 1, pre = a1 === 1 ? '' : `${num(a1)} ×`;
      steps.push(buildStep({
        key: 'calc', fallback: '分子的空格放「次方 − 1」的結果，最後一格放算出來的總和。', orderFb: '卡片都選對了，只是位置要換：分子的空格放「次方 − 1」的結果，最後一格放算出來的總和。',
        goal: `把 ${pn(r)}^${n} = ${num(R)} 代進去，算出 S${SUB(n)}`,
        line: [`S${SUB(n)} =`, { frac: [same ? [pre ? `${pre} ${pn(R - 1)}` : num(R - 1)] : [...(pre ? [pre] : []), { slot: 'p' }], [num(r - 1)]] }, '=', { slot: 's' }],
        cards: [
          !same && { key: 'pp', text: pre ? pn(R - 1) : num(R - 1) }, { key: 'pn', text: pre && !same ? pn(R) : num(R), trap: 'no_minus1' },
          { key: 'ss', text: num(S) },
          Number.isInteger(pf) && pf !== S && Math.abs(pf) < 1e6 && a1 !== 1 && { key: 'sp', text: num(pf), trap: 'power_first' },
        ],
        accept: [same ? { s: 'ss' } : { p: 'pp', s: 'ss' }],
        diagnose: [
          { when: same ? { s: 'pn' } : { p: 'pn' }, kind: 'no_minus1', fb: `${num(R)} 還要減 1，是 ${num(R - 1)}。` },
          { when: { s: 'sp' }, kind: 'power_first', fb: `次方只算在公比上：先算 ${pn(r)}^${n} = ${num(R)}，再乘首項。` },
        ],
        hints: [`括號裡是 ${num(R)} − 1。`, `分子 ${pre ? `${pre} ${pn(R - 1)}` : num(R - 1)}，分母 ${num(r - 1)}。`, `S${SUB(n)} = ${num(S)}。`],
      }, rng));
      return { stem: [], story, params: { type, a1, r, n }, answer: { identity: true }, answerText: `S${SUB(n)} = ${num(S)}`, steps };
    }),
  };

  SB.register(pack);
})();
