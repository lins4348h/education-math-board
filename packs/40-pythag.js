// 內容包：畢氏定理求邊長（直角三角形，附示意圖）
// 找斜邊 → 畢氏定理（斜邊² = 兩股平方和）→ 開根號（必要時化簡根式）。
// 誘答卡來自「斜邊找錯」「求股卻相加」「求斜邊卻相減」「先加再平方」「先減再平方」「沒有開根號」「開根號當成除以 2」「平方數沒有開出來」。
(function () {
  const { buildStep, makeWith, rnd, pick, term } = SB.tools;
  const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25], [10, 24, 26], [20, 21, 29]];

  function fig(BC, AC, labBC, labAC, labAB) {
    const s = 130 / Math.max(BC, AC), C = [40, 165], B = [40 + BC * s, 165], A = [40, 165 - AC * s];
    const f = (P) => `${P[0].toFixed(1)},${P[1].toFixed(1)}`, t = (x, y, s2, anchor = 'middle') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}">${s2}</text>`;
    return `<svg viewBox="0 0 240 190" role="img" aria-label="直角三角形 ABC，直角在 C" font-size="15" font-family="inherit" fill="currentColor">`
      + `<polygon points="${f(A)} ${f(B)} ${f(C)}" fill="none" stroke="currentColor" stroke-width="2"/>`
      + `<polyline points="${C[0] + 10},${C[1]} ${C[0] + 10},${C[1] - 10} ${C[0]},${C[1] - 10}" fill="none" stroke="currentColor" stroke-width="1.5"/>`
      + t(A[0] - 10, A[1] + 4, 'A') + t(B[0] + 10, B[1] + 5, 'B') + t(C[0] - 10, C[1] + 5, 'C')
      + `<g fill="#2f55d4">${t((B[0] + C[0]) / 2, C[1] + 18, labBC)}${t(C[0] - 8, (A[1] + C[1]) / 2 + 5, labAC, 'end')}${t((A[0] + B[0]) / 2 + 10, (A[1] + B[1]) / 2 - 6, labAB, 'start')}</g></svg>`;
  }

  const pack = {
    id: 'pythag', grade: '八上', title: '畢氏定理', unit: '平方根與畢氏定理（畢氏定理）',
    pitch: '直角三角形：斜邊² = 兩股的平方和。求斜邊用加的，求股用減的，最後開根號。',
    kinds: {
      hyp_wrong: '斜邊找錯', pyth_add: '求股卻用相加', pyth_sub: '求斜邊卻用相減', sum_square: '先相加再平方',
      sub_square: '先相減再平方', no_sqrt: '沒有開根號', half_not_root: '開根號當成除以 2', not_sqrt_out: '平方數沒有開出來',
    },
    stepLabels: { hyp: '找斜邊', pyth: '畢氏定理', root: '開根號' },
    make: makeWith('pythag', (rng) => {
      const findHyp = rng() < 0.5, nice = rng() < 0.6;
      let a, b, c2;
      if (nice) { const [u, v, w] = pick(rng, TRIPLES); [a, b] = rng() < 0.5 ? [u, v] : [v, u]; c2 = w * w; }
      else { a = rnd(rng, 1, 9); b = rnd(rng, 1, 9); c2 = a * a + b * b; if (a === b || Number.isInteger(Math.sqrt(c2))) return null; }
      // a = BC（已知的股），b = AC，c = AB
      const c = Math.sqrt(c2);
      const S = findHyp ? c2 : b * b, ansN = findHyp ? c : b;
      if (!findHyp && !nice) return null; // 求股都用整數邊（三元數），避免題目給出根號
      let k = 1; for (let t = 2; t * t <= S; t++) if (S % (t * t) === 0) k = t;
      const p = S / (k * k), perfect = p === 1;
      const ansText = perfect ? String(ansN) : term(k, `√${p}`);
      const steps = [];
      steps.push(buildStep({
        key: 'hyp', goal: '直角在 C。斜邊是直角對面的那一條',
        line: ['斜邊是', { slot: 'h' }],
        cards: [{ key: 'AB', text: 'AB' }, { key: 'BC', text: 'BC', trap: 'hyp_wrong' }, { key: 'AC', text: 'AC', trap: 'hyp_wrong' }],
        accept: [{ h: 'AB' }],
        diagnose: [
          { when: { h: 'BC' }, kind: 'hyp_wrong', fb: 'BC 是直角旁邊的邊（股）。斜邊在直角 C 的對面：AB。' },
          { when: { h: 'AC' }, kind: 'hyp_wrong', fb: 'AC 是直角旁邊的邊（股）。斜邊在直角 C 的對面：AB。' },
        ],
        hints: ['直角在哪一個點？', '斜邊不會碰到直角。', '斜邊是 AB。'],
      }, rng));
      if (findHyp) {
        steps.push(buildStep({
          key: 'pyth', goal: '求斜邊：兩股的平方相加',
          line: [`AB² = ${a}² + ${b}² =`, { slot: 's' }],
          cards: [
            { key: 'ss', text: String(S) }, { key: 'sq', text: String((a + b) ** 2), trap: 'sum_square' },
            { key: 'sd', text: String(Math.abs(a * a - b * b)), trap: 'pyth_sub' },
          ],
          accept: [{ s: 'ss' }],
          diagnose: [
            { when: { s: 'sq' }, kind: 'sum_square', fb: `是先平方再相加：${a * a} + ${b * b}，不是 (${a} + ${b})²。` },
            { when: { s: 'sd' }, kind: 'pyth_sub', fb: '求的是斜邊（最長的邊），兩股的平方要相加。' },
          ],
          hints: ['斜邊² = 股² + 股²。', `${a}² = ${a * a}，${b}² = ${b * b}。`, `${a * a} + ${b * b} = ${S}。`],
        }, rng));
      } else {
        const C = Math.round(c);
        steps.push(buildStep({
          key: 'pyth', goal: '求股：斜邊的平方減掉另一股的平方',
          line: [`AC² = ${C}² − ${a}² =`, { slot: 's' }],
          cards: [
            { key: 'ss', text: String(S) }, { key: 'sa', text: String(C * C + a * a), trap: 'pyth_add' },
            { key: 'sq', text: String((C - a) ** 2), trap: 'sub_square' },
          ],
          accept: [{ s: 'ss' }],
          diagnose: [
            { when: { s: 'sa' }, kind: 'pyth_add', fb: `要求的是股，不是斜邊：用 ${C}² 減 ${a}²。` },
            { when: { s: 'sq' }, kind: 'sub_square', fb: `是先平方再相減：${C * C} − ${a * a}，不是 (${C} − ${a})²。` },
          ],
          hints: ['股² = 斜邊² − 另一股²。', `${C}² = ${C * C}，${a}² = ${a * a}。`, `${C * C} − ${a * a} = ${S}。`],
        }, rng));
      }
      const X = findHyp ? 'AB' : 'AC';
      steps.push(buildStep({
        key: 'root', goal: perfect ? `開根號：哪一個正數的平方是 ${S}？` : `開根號：${S} 不是平方數，化成最簡根式`,
        line: [`${X} = √${S} =`, { slot: 'r' }],
        cards: [
          { key: 'rr', text: ansText }, { key: 'rs', text: String(S), trap: 'no_sqrt' },
          S % 2 === 0 && (perfect ? S / 2 !== ansN : true) && { key: 'rh', text: String(S / 2), trap: 'half_not_root' },
          !perfect && k > 1 && { key: 'rk', text: `${k * k}√${p}`, trap: 'not_sqrt_out' },
        ],
        accept: [{ r: 'rr' }],
        diagnose: [
          { when: { r: 'rs' }, kind: 'no_sqrt', fb: `${S} 是 ${X}²，還要開根號。` },
          { when: { r: 'rh' }, kind: 'half_not_root', fb: '開根號不是除以 2：要找「自己乘自己」等於它的數。' },
          { when: { r: 'rk' }, kind: 'not_sqrt_out', fb: `${S} = ${k * k} × ${p}，√${k * k} = ${k}，拿到外面的是 ${k}。` },
        ],
        hints: perfect ? [`哪個數乘自己是 ${S}？`, `試試 ${ansN - 1}、${ansN}、${ansN + 1}。`, `${X} = ${ansN}。`]
          : [`${S} 裡面有沒有平方數因數？`, k > 1 ? `${S} = ${k * k} × ${p}。` : `${S} 沒有平方數因數，直接寫 √${S}。`, `${X} = ${ansText}。`],
      }, rng));
      const C = Math.round(c);
      const F = findHyp ? fig(a, b, String(a), String(b), '?') : fig(a, b, String(a), '?', String(C));
      const story = findHyp ? `如圖，直角三角形 ABC 中，∠C = 90°，BC = ${a}、AC = ${b}。求斜邊 AB 的長。` : `如圖，直角三角形 ABC 中，∠C = 90°，AB = ${C}、BC = ${a}。求 AC 的長。`;
      return { stem: [], fig: F, story, params: { a, b, findHyp }, answer: { identity: true }, answerText: `${X} = ${ansText}`, steps };
    }),
  };

  SB.register(pack);
})();
