// 內容包：平行線的角度計算（同位角、內錯角、同側內角，附圖）
// 判斷兩個角的關係 → 相等或互補，算出角度。
// 誘答卡來自「角的關係認錯」「相等、互補搞混」。
(function () {
  const { buildStep, makeWith, rnd, pick } = SB.tools;
  // 角的編號：上面交點 P：1 左上、2 右上、3 左下、4 右下；下面交點 Q：5～8 同樣位置
  const QUAD = ['ul', 'ur', 'll', 'lr'];
  const PAIRS = [
    [1, 5, '同位角'], [2, 6, '同位角'], [3, 7, '同位角'], [4, 8, '同位角'],
    [3, 6, '內錯角'], [4, 5, '內錯角'], [3, 5, '同側內角'], [4, 6, '同側內角'],
  ];
  const acute = (i) => ['ur', 'll'].includes(QUAD[(i - 1) % 4]);

  function fig(th) {
    const r = (th * Math.PI) / 180, d = [Math.cos(r), -Math.sin(r)], off = 40 / Math.tan(r);
    const P = [120 + off, 55], Q = [120 - off, 135];
    const A = [Q[0] - d[0] * 45, Q[1] - d[1] * 45], B = [P[0] + d[0] * 45, P[1] + d[1] * 45];
    const dirs = { ur: -th / 2, ul: -(th + 180) / 2, ll: 180 - th / 2, lr: 90 - th / 2 };
    const lab = (X, i) => { const a = (dirs[QUAD[(i - 1) % 4]] * Math.PI) / 180; return `<text x="${(X[0] + 17 * Math.cos(a) - 4).toFixed(1)}" y="${(X[1] + 17 * Math.sin(a) + 5).toFixed(1)}">${i}</text>`; };
    let t = '';
    for (let i = 1; i <= 4; i++) t += lab(P, i);
    for (let i = 5; i <= 8; i++) t += lab(Q, i);
    return '<svg viewBox="0 0 240 190" role="img" aria-label="兩條平行線 L1、L2 被一條直線所截，形成 ∠1 到 ∠8" font-size="13" font-family="inherit" fill="currentColor">'
      + '<line x1="10" y1="55" x2="230" y2="55" stroke="currentColor" stroke-width="2"/><line x1="10" y1="135" x2="230" y2="135" stroke="currentColor" stroke-width="2"/>'
      + `<line x1="${A[0].toFixed(1)}" y1="${A[1].toFixed(1)}" x2="${B[0].toFixed(1)}" y2="${B[1].toFixed(1)}" stroke="#2f55d4" stroke-width="2"/>`
      + '<text x="12" y="48" font-size="14">L₁</text><text x="12" y="128" font-size="14">L₂</text>' + t + '</svg>';
  }

  const pack = {
    id: 'parallel-angle', grade: '八下', title: '平行線的角度', unit: '平行與四邊形（平行線的性質）',
    pitch: '兩條平行線被一條直線所截：同位角相等、內錯角相等、同側內角互補（相加 180°）。',
    kinds: { relation_wrong: '角的關係認錯', eq_supp_mix: '相等、互補搞混' },
    stepLabels: { relation: '判斷關係', value: '算出角度' },
    make: makeWith('parallel-angle', (rng) => {
      const th = rnd(rng, 40, 75);
      let [i, j, rel] = pick(rng, PAIRS);
      if (rng() < 0.5) [i, j] = [j, i];
      const vi = acute(i) ? th : 180 - th, vj = acute(j) ? th : 180 - th, eq = vi === vj;
      const names = ['同位角', '內錯角', '同側內角'];
      const s1 = buildStep({
        key: 'relation', goal: '看兩個角在截線的同一側還是兩側、在兩條平行線的內側還是外側',
        line: [`∠${i} 和 ∠${j} 是`, { slot: 'r' }],
        cards: names.map((n, k) => ({ key: `r${k}`, text: n, trap: n === rel ? undefined : 'relation_wrong' })),
        accept: [{ r: `r${names.indexOf(rel)}` }],
        diagnose: names.filter((n) => n !== rel).map((n) => ({
          when: { r: `r${names.indexOf(n)}` }, kind: 'relation_wrong',
          fb: rel === '同位角' ? '兩個角在各自交點的「同一個位置」（都在左上、右上……），是同位角。'
            : rel === '內錯角' ? '兩個角都在兩條平行線之間，而且在截線的兩側（交錯），是內錯角。'
              : '兩個角都在兩條平行線之間，而且在截線的同一側，是同側內角。',
        })),
        hints: ['先看：兩個角都在兩條平行線之間嗎？', '再看：在截線的同一側還是兩側？', `是${rel}。`],
      }, rng);
      const s2 = buildStep({
        key: 'value', fallback: '前一格放兩個角的關係，後一格放算出來的度數。', orderFb: '卡片都選對了，只是位置要換：前一格放兩個角的關係，後一格放算出來的度數。',
        goal: eq ? `${rel}相等` : '同側內角互補：相加是 180°',
        line: [`∠${j} =`, { slot: 'e' }, '=', { slot: 'v' }],
        cards: [
          { key: 'ee', text: `∠${i}`, trap: eq ? undefined : 'eq_supp_mix' }, { key: 'es', text: `180° − ∠${i}`, trap: eq ? 'eq_supp_mix' : undefined },
          { key: 'vv', text: `${vj}°` }, { key: 'vw', text: `${180 - vj}°`, trap: 'eq_supp_mix' },
        ],
        accept: [{ e: eq ? 'ee' : 'es', v: 'vv' }],
        diagnose: [
          { when: { e: eq ? 'es' : 'ee' }, kind: 'eq_supp_mix', fb: eq ? `${rel}相等，不是互補。` : '同側內角是互補（相加 180°），不是相等。' },
          { when: { v: 'vw' }, kind: 'eq_supp_mix', fb: eq ? `∠${j} = ∠${i} = ${vi}°。` : `∠${j} = 180° − ${vi}° = ${vj}°。` },
        ],
        hints: [eq ? `${rel}相等。` : '同側內角互補。', eq ? `∠${j} = ∠${i}。` : `∠${j} = 180° − ∠${i}。`, `∠${j} = ${vj}°。`],
      }, rng);
      return { stem: [], fig: fig(th), story: `如圖，L₁ // L₂，∠${i} = ${vi}°。求 ∠${j}。`, params: { th, i, j }, answer: { identity: true, names: { [`∠${i}`]: vi, [`∠${j}`]: vj } }, answerText: `∠${j} = ${vj}°（${rel}${eq ? '相等' : '互補'}）`, steps: [s1, s2] };
    }),
  };

  SB.register(pack);
})();
