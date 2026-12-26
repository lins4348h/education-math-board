// 內容包：比例線段（三角形內一線平行底邊，求長度）
// 題型一：AD : DB = AE : EC，求 EC；題型二：DE : BC = AD : AB，求 BC。
// 誘答卡來自「DE : BC 對應 AD : DB（應該是全長 AB）」「部分比全部」「對應線段放錯邊」「前後順序對調」「交叉相乘乘錯」。
(function () {
  const { buildStep, makeWith, rnd, gcd } = SB.tools;

  // 示意圖：A 在上、B 左下、C 右下，D 在 AB 上、E 在 AC 上，DE // BC
  function fig(t) {
    const A = [120, 18], B = [22, 168], C = [218, 168];
    const at = (P, Q) => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t];
    const D = at(A, B), E = at(A, C), f = (P) => P.map((v) => v.toFixed(1)).join(',');
    const lab = (P, s, dx, dy) => `<text x="${(P[0] + dx).toFixed(1)}" y="${(P[1] + dy).toFixed(1)}">${s}</text>`;
    return `<svg viewBox="0 0 240 190" role="img" aria-label="三角形 ABC，D 在 AB 上，E 在 AC 上，DE 平行 BC" font-size="15" font-family="inherit" fill="currentColor">`
      + `<polygon points="${f(A)} ${f(B)} ${f(C)}" fill="none" stroke="currentColor" stroke-width="2"/>`
      + `<line x1="${D[0].toFixed(1)}" y1="${D[1].toFixed(1)}" x2="${E[0].toFixed(1)}" y2="${E[1].toFixed(1)}" stroke="#2f55d4" stroke-width="2.5"/>`
      + lab(A, 'A', -5, -4) + lab(B, 'B', -16, 6) + lab(C, 'C', 5, 6) + lab(D, 'D', -17, 4) + lab(E, 'E', 6, 4) + '</svg>';
  }

  const pack = {
    id: 'prop-seg', grade: '九上', title: '比例線段', unit: '相似形（平行線截比例線段）',
    pitch: 'DE // BC 時，AD : DB = AE : EC；但 DE : BC 要對應 AD : AB（整條邊）。',
    kinds: {
      de_part: 'DE : BC 對應成 AD : DB（應該是整條 AB）', part_whole: '一段和整條邊混在一起比', wrong_pair: '對應線段找錯邊',
      order_swap: '前項、後項的順序沒有對應', cross_wrong: '交叉相乘乘錯',
    },
    stepLabels: { pair: '找對應的線段', cross: '交叉相乘求長度' },
    make: makeWith('prop-seg', (rng) => {
      const p = rnd(rng, 1, 5), q = rnd(rng, 1, 5), t = rnd(rng, 1, 3), s = rnd(rng, 1, 4);
      if (p === q || s === t || gcd(p, q) !== 1) return null; // s = t 時 AE = AD（或 DE = AD），比例太特殊
      const AD = p * t, DB = q * t, AB = AD + DB, F = fig(p / (p + q));

      if (rng() < 0.55) {
        const AE = p * s, EC = q * s, m = DB * AE, mw = AD * AE;
        const s1 = buildStep({
          key: 'pair', goal: 'DE // BC：AB 上的兩段，對應 AC 上的兩段',
          line: ['AD : DB =', { slot: 'a' }, ':', { slot: 'b' }],
          cards: [{ key: 'AE', text: 'AE' }, { key: 'EC', text: 'EC' }, { key: 'AC', text: 'AC' }, { key: 'DE', text: 'DE' }],
          accept: [{ a: 'AE', b: 'EC' }],
          diagnose: [
            { when: { a: 'DE' }, kind: 'de_part', fb: 'DE : BC 對應的是 AD : AB（整條），這裡要用 AC 上的兩段。' },
            { when: { b: 'DE' }, kind: 'de_part', fb: 'DE : BC 對應的是 AD : AB（整條），這裡要用 AC 上的兩段。' },
            { when: { b: 'AC' }, kind: 'part_whole', fb: 'DB 是一段，對應的也要是一段 EC，不是整條 AC。' },
            { when: { a: 'AC' }, kind: 'part_whole', fb: 'AD 是一段，對應的是 AE，不是整條 AC。' },
            { when: { a: 'EC', b: 'AE' }, kind: 'order_swap', fb: 'AD 在上面那段，對應的也是上面那段 AE。' },
          ],
          hints: ['D 把 AB 分成兩段，E 把 AC 分成兩段。', '上段對上段、下段對下段。', 'AD : DB = AE : EC。'],
        }, rng);
        const s2 = buildStep({
          key: 'cross', fallback: '前一格放內項相乘的結果，後一格放 x 的值。', orderFb: '卡片都選對了，只是位置要換：前一格放內項相乘的結果，後一格放 x 的值。',
        goal: '設 EC = x，外項乘積 = 內項乘積',
          line: [`${AD} : ${DB} = ${AE} : x，${AD}x =`, { slot: 'm' }, '，x =', { slot: 'x' }],
          cards: [
            { key: 'mm', text: String(m) }, { key: 'mw', text: String(mw), trap: 'cross_wrong' }, { key: 'xx', text: String(EC) },
            mw % DB === 0 && { key: 'xw', text: String(mw / DB), trap: 'cross_wrong' },
          ],
          accept: [{ m: 'mm', x: 'xx' }],
          diagnose: [
            { when: { m: 'mw' }, kind: 'cross_wrong', fb: `外項 ${AD} × x，內項 ${DB} × ${AE} = ${m}。` },
            { when: { x: 'xw' }, kind: 'cross_wrong', fb: `${AD}x = ${DB} × ${AE} = ${m}，x = ${m} ÷ ${AD}。` },
          ],
          hints: ['a : b = c : d 時，a × d = b × c。', `${AD} × x = ${DB} × ${AE}。`, `${AD}x = ${m}，x = ${EC}。`],
        }, rng);
        return { stem: [], fig: F, story: `如圖，△ABC 中，DE // BC，AD = ${AD}、DB = ${DB}、AE = ${AE}，求 EC。`, params: { AD, DB, AE }, answer: { x: EC }, answerText: `EC = ${EC}`, steps: [s1, s2] };
      }

      const DE = p * s, BC = (p + q) * s, m = DE * AB, mw = DE * DB;
      const s1 = buildStep({
        key: 'pair', goal: '△ADE 和 △ABC 相似：小三角形的邊，對應大三角形的邊',
        line: ['DE : BC = AD :', { slot: 'a' }],
        cards: [{ key: 'AB', text: 'AB' }, { key: 'DB', text: 'DB' }, { key: 'AE', text: 'AE' }],
        accept: [{ a: 'AB' }],
        diagnose: [
          { when: { a: 'DB' }, kind: 'de_part', fb: 'DE 是小三角形的邊、BC 是大三角形的邊：要用 AD（小）: AB（大），不是 DB。' },
          { when: { a: 'AE' }, kind: 'wrong_pair', fb: 'AD 和 AE 在不同邊。要比小三角形 ADE 和大三角形 ABC 的對應邊：AD 對應 AB。' },
        ],
        hints: ['△ADE 是小三角形，△ABC 是大三角形。', '小三角形的邊 : 大三角形的對應邊。', 'AD 對應 AB。'],
      }, rng);
      const s2 = buildStep({
        key: 'cross', fallback: '前一格放內項相乘的結果，後一格放 x 的值。', orderFb: '卡片都選對了，只是位置要換：前一格放內項相乘的結果，後一格放 x 的值。',
        goal: `設 BC = x，AB = ${AD} + ${DB}，外項乘積 = 內項乘積`,
        line: [`${DE} : x = ${AD} : (${AD} + ${DB})，${AD}x =`, { slot: 'm' }, '，x =', { slot: 'x' }],
        cards: [
          { key: 'mm', text: String(m) }, { key: 'mw', text: String(mw), trap: 'de_part' }, { key: 'xx', text: String(BC) },
          mw % AD === 0 && { key: 'xw', text: String(mw / AD), trap: 'de_part' },
        ],
        accept: [{ m: 'mm', x: 'xx' }],
        diagnose: [
          { when: { m: 'mw' }, kind: 'de_part', fb: `要乘整條 AB = ${AB}，不是 DB：${DE} × ${AB} = ${m}。` },
          { when: { x: 'xw' }, kind: 'de_part', fb: `要用整條 AB = ${AB}：${AD}x = ${DE} × ${AB}。` },
        ],
        hints: [`AB = ${AD} + ${DB} = ${AB}。`, `${AD} × x = ${DE} × ${AB}。`, `${AD}x = ${m}，x = ${BC}。`],
      }, rng);
      return { stem: [], fig: F, story: `如圖，△ABC 中，DE // BC，AD = ${AD}、DB = ${DB}、DE = ${DE}，求 BC。`, params: { AD, DB, DE }, answer: { x: BC }, answerText: `BC = ${BC}`, steps: [s1, s2] };
    }),
  };

  SB.register(pack);
})();
