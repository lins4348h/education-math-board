// 內容包：多邊形的內角與外角
// 題型：正 n 邊形每個內角（內角和 ÷ n）、由每個內角求邊數（外角和 360°）、三角形的外角 = 兩個不相鄰內角的和（附圖）。
// 誘答卡來自「內角和用 n × 180」「內角、外角搞混」「外角和當成 180°」「加了相鄰的內角」「外角當成內角」。
(function () {
  const { buildStep, makeWith, rnd, pick } = SB.tools;

  function triFig() {
    return '<svg viewBox="0 0 240 150" role="img" aria-label="三角形 ABC，BC 延長到 D" font-size="15" font-family="inherit" fill="currentColor">'
      + '<polygon points="80,22 20,120 150,120" fill="none" stroke="currentColor" stroke-width="2"/>'
      + '<line x1="150" y1="120" x2="225" y2="120" stroke="currentColor" stroke-width="2" stroke-dasharray="6 4"/>'
      + '<path d="M 172 120 A 22 22 0 0 0 137.6 101.8" fill="none" stroke="#2f55d4" stroke-width="2"/>'
      + '<text x="74" y="16">A</text><text x="6" y="136">B</text><text x="146" y="138">C</text><text x="218" y="138">D</text></svg>';
  }

  const pack = {
    id: 'polygon-angle', grade: '八下', title: '內角與外角', unit: '三角形與多邊形（內角與外角）',
    pitch: 'n 邊形內角和 = (n − 2) × 180°，外角和 = 360°；三角形的一個外角 = 兩個不相鄰內角的和。',
    kinds: { ext_same: '把外角當成和內角一樣大', div_tri: '除成三角形的個數',
      n_not_minus2: '內角和用 n × 180°', ext_confuse: '內角、外角搞混', ext_sum: '外角和當成 180°',
      ext_adjacent: '加了相鄰的內角', ext_vs_int: '外角當成內角',
    },
    stepLabels: { sum: '內角和', each: '每個內角', ext: '每個外角', n: '邊數', tri: '三角形的外角' },
    make: makeWith('polygon-angle', (rng) => {
      const type = pick(rng, ['each', 'sides', 'tri']);
      if (type === 'each') {
        const n = pick(rng, [5, 6, 8, 9, 10, 12]), S = (n - 2) * 180;
        const s1 = buildStep({
          key: 'sum', fallback: '括號裡放可以切成幾個三角形，後一格放算出來的度數。', orderFb: '卡片都選對了，只是位置要換：括號裡放可以切成幾個三角形，後一格放算出來的度數。',
        goal: `從一個頂點畫對角線，${n} 邊形可以切成幾個三角形？`,
          line: ['內角和 = (', { slot: 'k' }, ') × 180° =', { slot: 's' }],
          cards: [
            { key: 'kk', text: `${n} − 2` }, { key: 'kn', text: String(n), trap: 'n_not_minus2' },
            { key: 'ss', text: `${S}°` }, { key: 'sn', text: `${n * 180}°`, trap: 'n_not_minus2' },
          ],
          accept: [{ k: 'kk', s: 'ss' }],
          diagnose: [
            { when: { k: 'kn' }, kind: 'n_not_minus2', fb: `從一個頂點畫對角線，${n} 邊形只能切成 ${n - 2} 個三角形。` },
            { when: { s: 'sn' }, kind: 'n_not_minus2', fb: `內角和是 (${n} − 2) × 180° = ${S}°。` },
          ],
          hints: ['n 邊形可以切成幾個三角形？', `${n} − 2 = ${n - 2} 個。`, `${n - 2} × 180° = ${S}°。`],
        }, rng);
        const s2 = buildStep({
          key: 'each', goal: `正 ${n} 邊形的 ${n} 個內角都一樣大`,
          line: [`每個內角 = ${S}° ÷ ${n} =`, { slot: 'v' }],
          cards: [{ key: 'vt', text: '180°', trap: 'div_tri' }, { key: 'vv', text: `${S / n}°` }, { key: 've', text: `${360 / n}°`, trap: 'ext_confuse' }],
          accept: [{ v: 'vv' }],
          diagnose: [{ when: { v: 'vt' }, kind: 'div_tri', fb: `要平分給 ${n} 個內角，是除以 ${n}，不是除以 ${n - 2} 個三角形。` }, { when: { v: 've' }, kind: 'ext_confuse', fb: `${360 / n}° 是每個外角（360° ÷ ${n}）。內角是 ${S}° ÷ ${n}。` }],
          hints: [`${n} 個內角一樣大。`, `內角和 ÷ ${n}。`, `${S}° ÷ ${n} = ${S / n}°。`],
        }, rng);
        return { stem: [], story: `正 ${n} 邊形的每一個內角是幾度？`, params: { type, n }, answer: { identity: true }, answerText: `每個內角 ${S / n}°`, steps: [s1, s2] };
      }
      if (type === 'sides') {
        const n = pick(rng, [6, 8, 10, 12]), Ex = 360 / n, I = 180 - Ex;
        const s1 = buildStep({
          key: 'ext', goal: '內角和外角相鄰，加起來是 180°',
          line: [`每個外角 = 180° − ${I}° =`, { slot: 'v' }],
          cards: [{ key: 'vi', text: `${I}°`, trap: 'ext_same' }, { key: 'vv', text: `${Ex}°` }, { key: 'vw', text: `${360 - I}°`, trap: 'ext_sum' }],
          accept: [{ v: 'vv' }],
          diagnose: [{ when: { v: 'vi' }, kind: 'ext_same', fb: `${I}° 是內角；外角是它旁邊的角，180° − ${I}°。` }, { when: { v: 'vw' }, kind: 'ext_sum', fb: '一個內角和它的外角合起來是平角 180°，不是 360°。' }],
          hints: ['內角 + 外角 = 180°。', `180° − ${I}°。`, `每個外角 ${Ex}°。`],
        }, rng);
        const s2 = buildStep({
          key: 'n', goal: '正多邊形的外角都一樣大，外角和是 360°',
          line: [`邊數 = 360° ÷ ${Ex}° =`, { slot: 'v' }],
          cards: [{ key: 'vv', text: String(n) }, { key: 'vh', text: String(n / 2), trap: 'ext_sum' }, { key: 'vi', text: String(n + 2), trap: 'n_not_minus2' }],
          accept: [{ v: 'vv' }],
          diagnose: [
            { when: { v: 'vh' }, kind: 'ext_sum', fb: '任何多邊形的外角和都是 360°，不是 180°。' },
            { when: { v: 'vi' }, kind: 'n_not_minus2', fb: '用外角算比較簡單：外角和 360° ÷ 每個外角，就是邊數，不用再加減。' },
          ],
          hints: ['外角和是 360°。', `360° ÷ ${Ex}°。`, `是 ${n} 邊形。`],
        }, rng);
        return { stem: [], story: `一個正多邊形的每一個內角是 ${I}°，它是正幾邊形？`, params: { type, n }, answer: { identity: true }, answerText: `正 ${n} 邊形`, steps: [s1, s2] };
      }
      const A = rnd(rng, 40, 85), B = rnd(rng, 30, 70), C = 180 - A - B;
      if (C <= 20 || C === B || C === A + B) return null;
      const s = buildStep({
        key: 'tri', fallback: '前一格放另一個不相鄰的內角，後一格放相加的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放另一個不相鄰的內角，後一格放相加的結果。',
        goal: '三角形的外角 = 和它不相鄰的兩個內角的和',
        line: ['∠ACD = ∠A +', { slot: 'k' }, '=', { slot: 'v' }],
        cards: [
          { key: 'kk', text: '∠B' }, { key: 'kc', text: '∠ACB', trap: 'ext_adjacent' },
          { key: 'vv', text: `${A + B}°` }, { key: 'vc', text: `${C}°`, trap: 'ext_vs_int' },
        ],
        accept: [{ k: 'kk', v: 'vv' }],
        diagnose: [
          { when: { k: 'kc' }, kind: 'ext_adjacent', fb: `∠ACB = ${C}° 和 ∠ACD 相鄰（合起來是 180°），要加的是不相鄰的 ∠B。` },
          { when: { v: 'vc' }, kind: 'ext_vs_int', fb: `${C}° 是內角 ∠ACB。外角 ∠ACD = ∠A + ∠B。` },
        ],
        hints: ['∠ACD 是 ∠C 的外角。', '外角 = 不相鄰的兩個內角相加：∠A + ∠B。', `${A}° + ${B}° = ${A + B}°。`],
      }, rng);
      return { stem: [], fig: triFig(), story: `如圖，△ABC 中，BC 延長到 D，∠A = ${A}°、∠B = ${B}°。求外角 ∠ACD。`, params: { type, A, B }, answer: { identity: true, names: { '∠A': A, '∠B': B, '∠ACB': C, '∠ACD': A + B } }, answerText: `∠ACD = ${A + B}°`, steps: [s] };
    }),
  };

  SB.register(pack);
})();
