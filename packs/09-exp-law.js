// 內容包：指數律 (a^m)^n × a^p ÷ a^q
// 乘方的乘方（指數相乘）→ 同底數相乘（指數相加）→ 同底數相除（指數相減）→ 求值。
// 誘答卡來自「該乘卻加」「該加卻乘」「底數也相乘／相除」「除法卻相加」「把次方當乘法」「底數指數顛倒」。
(function () {
  const { buildStep, makeWith, rnd, pick, num } = SB.tools;

  const pw = (a, e) => `${a}^${e}`; // 畫面上顯示成上標
  const LIMIT = { 2: [3, 9], 3: [2, 6], 5: [2, 4] }; // 最後的值不超過三位數；2 的平方 = 2 × 2，避開

  const pack = {
    id: 'exp-law', grade: '七上', title: '指數律', unit: '分數的運算（指數律）',
    pitch: '同底數相乘，指數相加；相除，指數相減；乘方的乘方，指數相乘。底數不變。',
    kinds: {
      power_add: '乘方的乘方，指數卻相加', power_pow: '把外面的指數當成指數的次方', mul_times: '同底數相乘，指數卻相乘', base_mult: '底數也相乘',
      div_add: '同底數相除，指數卻相加', base_div: '底數也相除', pow_as_mult: '把次方當成乘法', swap: '底數和指數顛倒',
    },
    stepLabels: { power: '乘方的乘方', mult: '同底數相乘', div: '同底數相除', value: '求值' },
    make: makeWith('exp-law', (rng) => {
      const a = pick(rng, [2, 3, 5]);
      const m = rnd(rng, 2, 4), n = rnd(rng, 2, 3), p = rnd(rng, 2, 6);
      if (m === 2 && n === 2) return null; // 2 + 2 = 2 × 2，誘答卡會和正解一樣
      const [kLo, kHi] = LIMIT[a];
      const k = rnd(rng, kLo, kHi);
      const e1 = m * n, e2 = e1 + p, q = e2 - k;
      if (q < 2) return null;
      const stem = `(${pw(a, m)})^${n} × ${pw(a, p)} ÷ ${pw(a, q)}`;
      const v = a ** k;

      const s1 = buildStep({
        key: 'power', goal: '乘方的乘方：底數不變，指數相乘',
        line: [`${stem} =`, { slot: 's' }, `× ${pw(a, p)} ÷ ${pw(a, q)}`],
        cards: [
          { key: 'ok', text: pw(a, e1) },
          { key: 'pa', text: pw(a, m + n), trap: 'power_add' },
          { key: 'pp', text: pw(a, m ** n), trap: 'power_pow' },
        ],
        accept: [{ s: 'ok' }],
        diagnose: [
          { when: { s: 'pa' }, kind: 'power_add', fb: `(${pw(a, m)})^${n} 是 ${n} 個 ${pw(a, m)} 相乘，指數要相乘：${m} × ${n} = ${e1}，得 ${pw(a, e1)}。` },
          { when: { s: 'pp' }, kind: 'power_pow', fb: `(${pw(a, m)})^${n} 是 ${n} 個 ${pw(a, m)} 相乘，指數是 ${m} × ${n} = ${e1}，不是 ${m} 的 ${n} 次方。` },
        ],
        hints: ['乘方的乘方：底數不變。', `(${pw(a, m)})^${n} 是 ${n} 個 ${pw(a, m)} 相乘，指數是 ${m} × ${n}。`, `放 ${pw(a, e1)}。`],
      }, rng);

      const s2 = buildStep({
        key: 'mult', goal: '同底數相乘：底數不變，指數相加',
        line: [`${pw(a, e1)} × ${pw(a, p)} ÷ ${pw(a, q)} =`, { slot: 's' }, `÷ ${pw(a, q)}`],
        cards: [
          { key: 'ok', text: pw(a, e2) },
          { key: 'mt', text: pw(a, e1 * p), trap: 'mul_times' },
          { key: 'bm', text: pw(a * a, e2), trap: 'base_mult' },
        ],
        accept: [{ s: 'ok' }],
        diagnose: [
          { when: { s: 'mt' }, kind: 'mul_times', fb: `同底數相乘，指數要相加：${e1} + ${p} = ${e2}，得 ${pw(a, e2)}。` },
          { when: { s: 'bm' }, kind: 'base_mult', fb: `底數 ${a} 不變，只有指數相加：${pw(a, e2)}，不是 ${pw(a * a, e2)}。` },
        ],
        hints: ['同底數相乘：底數不變。', `指數相加：${e1} + ${p}。`, `放 ${pw(a, e2)}。`],
      }, rng);

      const s3 = buildStep({
        key: 'div', goal: '同底數相除：底數不變，指數相減',
        line: [`${pw(a, e2)} ÷ ${pw(a, q)} =`, { slot: 's' }],
        cards: [
          { key: 'ok', text: pw(a, k) },
          { key: 'da', text: pw(a, e2 + q), trap: 'div_add' },
          { key: 'bd', text: pw(1, k), trap: 'base_div' },
        ],
        accept: [{ s: 'ok' }],
        diagnose: [
          { when: { s: 'da' }, kind: 'div_add', fb: `同底數相除，指數要相減：${e2} − ${q} = ${k}，得 ${pw(a, k)}。` },
          { when: { s: 'bd' }, kind: 'base_div', fb: `底數 ${a} 不變，只有指數相減：${pw(a, k)}。` },
        ],
        hints: ['同底數相除：底數不變。', `指數相減：${e2} − ${q}。`, `放 ${pw(a, k)}。`],
      }, rng);

      const s4 = buildStep({
        key: 'value', goal: `求值：${pw(a, k)} 是 ${k} 個 ${a} 相乘`,
        line: [`${pw(a, k)} =`, { slot: 's' }],
        cards: [
          { key: 'ok', text: num(v) },
          a * k !== v && { key: 'pm', text: num(a * k), trap: 'pow_as_mult' },
          k ** a !== v && { key: 'sw', text: num(k ** a), trap: 'swap' },
        ],
        accept: [{ s: 'ok' }],
        diagnose: [
          { when: { s: 'pm' }, kind: 'pow_as_mult', fb: `${pw(a, k)} 是 ${k} 個 ${a} 相乘，不是 ${a} × ${k}：${Array(k).fill(a).join(' × ')} = ${v}。` },
          { when: { s: 'sw' }, kind: 'swap', fb: `${pw(a, k)} 是 ${k} 個 ${a} 相乘，不是 ${a} 個 ${k} 相乘：${Array(k).fill(a).join(' × ')} = ${v}。` },
        ],
        hints: [`${pw(a, k)} 是 ${k} 個 ${a} 相乘。`, `${Array(k).fill(a).join(' × ')}。`, `等於 ${v}。`],
      }, rng);

      return { stem: [stem], task: '計算', params: { a, m, n, p, q }, answer: { identity: true }, answerText: num(v), steps: [s1, s2, s3, s4] };
    }),
  };

  SB.register(pack);
})();
