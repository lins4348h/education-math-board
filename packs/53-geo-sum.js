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
    kinds: { used_diff: '公比用相減', n_minus1: '次方寫成 n − 1', sign_mix: '分子分母的寫法混用', power_first: '先把首項和公比相乘再次方' },
    stepLabels: { ratio: '求公比', sum: '代公式' },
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
          cards: [{ key: 'rr', text: num(r) }, { key: 'rd', text: num(t[1] - t[0]), trap: 'used_diff' }],
          accept: [{ r: 'rr' }],
          diagnose: [{ when: { r: 'rd' }, kind: 'used_diff', fb: '相減得到的是公差；等比要用「後一項 ÷ 前一項」。' }],
          hints: ['用第 2 項除以第 1 項。', `${num(t[1])} ÷ ${pn(t[0])}。`, `r = ${num(r)}。`],
        }, rng));
      } else story = `等比數列的首項 a₁ = ${num(a1)}、公比 r = ${num(r)}，求前 ${n} 項的和 S${SUB(n)}。`;
      const L = lead(a1);
      const u1 = `${L}(${pn(r)}^${n} − 1)`, v1 = `${num(r)} − 1`, u2 = `${L}(1 − ${pn(r)}^${n})`, v2 = `1 − ${pn(r)}`;
      const un = `${L}(${pn(r)}^${n - 1} − 1)`, pf = ((a1 * r) ** n - 1) / (r - 1);
      steps.push(buildStep({
        key: 'sum', goal: `Sₙ = a₁(rⁿ − 1) ÷ (r − 1)，n = ${n}`,
        line: [`S${SUB(n)} =`, { frac: [[{ slot: 'u' }], [{ slot: 'v' }]] }, '=', { slot: 's' }],
        cards: [
          { key: 'u1', text: u1 }, { key: 'v1', text: v1 }, { key: 'u2', text: u2 }, { key: 'v2', text: v2 },
          { key: 'un', text: un, trap: 'n_minus1' },
          { key: 'ss', text: num(S) },
          Number.isInteger(pf) && pf !== S && Math.abs(pf) < 1e6 && a1 !== 1 && { key: 'sp', text: num(pf), trap: 'power_first' },
        ],
        accept: [{ u: 'u1', v: 'v1', s: 'ss' }, { u: 'u2', v: 'v2', s: 'ss' }],
        diagnose: [
          { when: { u: 'un' }, kind: 'n_minus1', fb: `求和公式裡是 r 的 ${n} 次方（項數），不是 ${n - 1} 次方。` },
          { when: { u: 'u1', v: 'v2' }, kind: 'sign_mix', fb: '分子寫 rⁿ − 1，分母就要寫 r − 1；兩種寫法不能混用。' },
          { when: { u: 'u2', v: 'v1' }, kind: 'sign_mix', fb: '分子寫 1 − rⁿ，分母就要寫 1 − r；兩種寫法不能混用。' },
          { when: { s: 'sp' }, kind: 'power_first', fb: `先算 ${pn(r)}^${n} = ${num(r ** n)}，再乘首項。` },
        ],
        hints: ['Sₙ = a₁(rⁿ − 1) ÷ (r − 1)。', `${pn(r)}^${n} = ${num(r ** n)}，分母 ${num(r)} − 1 = ${num(r - 1)}。`, `S${SUB(n)} = ${num(S)}。`],
      }, rng));
      return { stem: [], story, params: { type, a1, r, n }, answer: { identity: true }, answerText: `S${SUB(n)} = ${num(S)}`, steps };
    }),
  };

  SB.register(pack);
})();
