// 內容包：距離、中點、分點、重心（數B 第1冊 1-2）
// 距離 = √((x₂ − x₁)² + (y₂ − y₁)²)；中點、重心是坐標的平均；分點 AP : PB = m : n → P = (n·A + m·B) ÷ (m + n)。
// 誘答卡來自「x、y 混著減」「相減變相加」「平方和變成和的平方」「根號直接拆開」「沒除」「x、y 對調」「分點的權重放反」。
(function () {
  const { buildStep, makeWith, rnd, pick, nz, num, pn } = SB.tools;
  const pt = (x, y) => `(${num(x)}, ${num(y)})`;
  // √s 化成最簡根式：回傳文字（整數、k√m 或 √m）
  function rootText(s) {
    let k = 1, m = s;
    for (let f = 2; f * f <= m; f++) while (m % (f * f) === 0) { m /= f * f; k *= f; }
    return m === 1 ? String(k) : `${k === 1 ? '' : k}√${m}`;
  }

  const pack = {
    id: 'plane-pt', grade: '數B 第1冊', title: '距離、中點、分點、重心', unit: '1-2 平面坐標系與線型函數',
    pitch: '距離：x 差的平方加 y 差的平方再開根號；中點、重心：坐標相加再平均；分點：靠近哪一點，哪一點的權重就大。',
    kinds: {
      mix_xy: 'x、y 混在一起減', add_not_sub: '坐標相減寫成相加', sq_sum: '先相加再平方', split_root: '根號直接拆開',
      no_avg: '忘了除', avg_wrong: '除錯數', swap: '答案的 x、y 對調', div_swap: '分點的權重放反',
    },
    stepLabels: { set: '列式', val: '算出距離', mid: '中點坐標', cen: '重心坐標', div: '分點坐標' },
    make: makeWith('plane-pt', (rng) => {
      const type = pick(rng, ['dist', 'dist', 'mid', 'cen', 'div']);
      const one = () => {
      const x1 = rnd(rng, -6, 6), y1 = rnd(rng, -6, 6);

      if (type === 'dist') {
        const [ux, uy] = pick(rng, [[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5], [1, 2], [2, 1], [2, 4], [1, 3], [3, 1], [2, 3]]);
        const dx = ux * pick(rng, [1, -1]), dy = uy * pick(rng, [1, -1]);
        const x2 = x1 + dx, y2 = y1 + dy;
        if (x1 === y1 || x2 === y2 || y2 - x1 === dx || x2 - y1 === dy) return null;
        const s = dx * dx + dy * dy, r = rootText(s), sq = (dx + dy) ** 2;
        const s1 = buildStep({
          key: 'set', goal: 'AB = √((x 的差)² + (y 的差)²)',
          line: ['AB = √(', { slot: 'u' }, '² +', { slot: 'v' }, '²)'],
          cards: [
            { key: 'uu', text: `(${num(x2)} − ${pn(x1)})` }, { key: 'vv', text: `(${num(y2)} − ${pn(y1)})` },
            { key: 'um', text: `(${num(x2)} − ${pn(y1)})`, trap: 'mix_xy' }, { key: 'va', text: `(${num(y2)} + ${pn(y1)})`, trap: 'add_not_sub' },
          ],
          accept: [{ u: 'uu', v: 'vv' }, { u: 'vv', v: 'uu' }],
          diagnose: [
            { when: { u: 'um' }, kind: 'mix_xy', fb: 'x 坐標和 x 坐標相減，y 坐標和 y 坐標相減，不要混在一起。' },
            { when: { v: 'um' }, kind: 'mix_xy', fb: 'x 坐標和 x 坐標相減，y 坐標和 y 坐標相減，不要混在一起。' },
            { when: { v: 'va' }, kind: 'add_not_sub', fb: '距離公式裡是坐標「相減」。' },
            { when: { u: 'va' }, kind: 'add_not_sub', fb: '距離公式裡是坐標「相減」。' },
          ],
          hints: ['兩點距離：x 坐標相減、y 坐標相減，各自平方。', `x 的差是 ${num(x2)} − ${pn(x1)}。`, `y 的差是 ${num(y2)} − ${pn(y1)}。`],
        }, rng);
        const twoSlots = r !== `√${s}`;
        const s2 = buildStep({
          key: 'val', fallback: '根號裡放平方相加的結果，最後一格放開根號後的答案。', orderFb: '卡片都選對了，只是位置要換：根號裡放平方相加的結果，最後一格放開根號後的答案。',
        goal: '先各自平方再相加，最後開根號',
          line: [`AB = √(${pn(dx)}² + ${pn(dy)}²) = √`, { slot: 's' }, ...(twoSlots ? ['=', { slot: 'r' }] : [])],
          cards: [!twoSlots && Math.abs(dx) + Math.abs(dy) !== s && Math.abs(dx) + Math.abs(dy) !== sq && { key: 'sa', text: String(Math.abs(dx) + Math.abs(dy)), trap: 'split_root' }, 
            { key: 'ss', text: String(s) }, sq !== s && { key: 'sq', text: String(sq), trap: 'sq_sum' },
            twoSlots && { key: 'rr', text: r }, twoSlots && { key: 'rs', text: String(Math.abs(dx) + Math.abs(dy)), trap: 'split_root' },
          ],
          accept: [twoSlots ? { s: 'ss', r: 'rr' } : { s: 'ss' }],
          diagnose: [{ when: { s: 'sa' }, kind: 'split_root', fb: `要先各自平方再相加：${pn(dx)}² + ${pn(dy)}² = ${s}。` }, 
            { when: { s: 'sq' }, kind: 'sq_sum', fb: `是 ${pn(dx)}² + ${pn(dy)}²，各自平方再相加，不是先加再平方。` },
            { when: { r: 'rs' }, kind: 'split_root', fb: `√(a² + b²) 不等於 a + b：先算出 ${s}，再開根號。` },
          ],
          hints: [`${pn(dx)}² = ${dx * dx}，${pn(dy)}² = ${dy * dy}。`, `相加得 ${s}。`, `AB = √${s}${twoSlots ? ` = ${r}` : ''}。`],
        }, rng);
        if (!s2 || s2.cards.length < (twoSlots ? 3 : 2)) return null;
        return { stem: [], story: `已知 A${pt(x1, y1)}、B${pt(x2, y2)}，求 AB 的長。`, params: { type }, answer: { identity: true }, answerText: `AB = ${r}`, steps: [s1, s2] };
      }

      if (type === 'mid' || type === 'cen') {
        const k = type === 'mid' ? 2 : 3;
        const P = [[x1, y1]];
        for (let i = 1; i < k; i++) P.push([rnd(rng, -7, 7), rnd(rng, -7, 7)]);
        const sx = P.reduce((t, p) => t + p[0], 0), sy = P.reduce((t, p) => t + p[1], 0);
        if (sx % k || sy % k) return null;
        const mx = sx / k, my = sy / k;
        if (mx === my || !sx || !sy || sx === sy) return null;
        if (k === 2 && P[0][0] === P[1][0] && P[0][1] === P[1][1]) return null; // 兩點重合就沒有線段
        if (k === 3 && (P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) === (P[1][1] - P[0][1]) * (P[2][0] - P[0][0])) return null; // 三點共線不成三角形
        const sum = (j) => P.map((p, i) => (i ? pn(p[j]) : num(p[j]))).join(' + ');
        const N = type === 'mid' ? 'M' : 'G';
        const s1 = buildStep({
          key: type, fallback: '前面的分子放 x 坐標的算式，後面的分子放 y 坐標的算式，最後一格放算好的坐標。', orderFb: '卡片都選對了，只是位置要換：前面的分子放 x 坐標的算式，後面的分子放 y 坐標的算式，最後一格放算好的坐標。',
        goal: type === 'mid' ? '中點 = (x 坐標的平均, y 坐標的平均)' : '重心 = (三個 x 坐標的平均, 三個 y 坐標的平均)',
          line: [`${N} = (`, { frac: [[{ slot: 'u' }], [String(k)]] }, ',', { frac: [[{ slot: 'v' }], [String(k)]] }, ') =', { slot: 'm' }],
          cards: [
            { key: 'uu', text: sum(0) }, { key: 'vv', text: sum(1) },
            { key: 'mm', text: pt(mx, my) }, { key: 'mn', text: pt(sx, sy), trap: 'no_avg' },
            { key: 'ms', text: pt(my, mx), trap: 'swap' },
            type === 'cen' && (sx % 2 === 0 && sy % 2 === 0) && { key: 'm2', text: pt(sx / 2, sy / 2), trap: 'avg_wrong' },
          ],
          accept: [{ u: 'uu', v: 'vv', m: 'mm' }],
          diagnose: [
            { when: { m: 'mn' }, kind: 'no_avg', fb: `相加之後還要除以 ${k}。` },
            { when: { m: 'ms' }, kind: 'swap', fb: '坐標是 (x, y)：x 坐標寫在前面。' },
            { when: { m: 'm2' }, kind: 'avg_wrong', fb: '重心是三個點的平均，要除以 3。' },
            { when: { u: 'vv', v: 'uu' }, kind: 'swap', fb: '第一格是 x 坐標相加，第二格是 y 坐標相加。' },
          ],
          hints: [type === 'mid' ? '中點是兩個端點的平均。' : '重心是三個頂點的平均。', `x 坐標：(${sum(0)}) ÷ ${k} = ${num(mx)}。`, `${N} = ${pt(mx, my)}。`],
        }, rng);
        const story = type === 'mid' ? `已知 A${pt(...P[0])}、B${pt(...P[1])}，求 AB 中點 M 的坐標。` : `△ABC 的頂點 A${pt(...P[0])}、B${pt(...P[1])}、C${pt(...P[2])}，求重心 G 的坐標。`;
        return { stem: [], story, params: { type }, answer: { identity: true }, answerText: `${N}${pt(mx, my)}`, steps: [s1] };
      }

      // div：AP : PB = m : n
      const [m, n] = pick(rng, [[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2]]);
      const tx = nz(rng, -2, 2), ty = nz(rng, -2, 2);
      const x2 = x1 + (m + n) * tx, y2 = y1 + (m + n) * ty;
      const px = x1 + m * tx, py = y1 + m * ty, wx = x1 + n * tx, wy = y1 + n * ty;
      if (px === py || Math.abs(x2) > 12 || Math.abs(y2) > 12) return null;
      const w = (c1, c2, a, b) => `${a} × ${pn(c1)} + ${b} × ${pn(c2)}`;
      const s1 = buildStep({
        key: 'div', fallback: '分子放 x 坐標的算式，最後一格放算好的坐標。', orderFb: '卡片都選對了，只是位置要換：分子放 x 坐標的算式，最後一格放算好的坐標。',
        goal: `AP : PB = ${m} : ${n}，P 比較靠近${m < n ? ' A' : ' B'}，想想 A、B 各要乘多少，再除以 ${m + n}`,
        line: ['P = (', { frac: [[{ slot: 'u' }], [String(m + n)]] }, ',', { frac: [[w(y1, y2, n, m)], [String(m + n)]] }, ') =', { slot: 'p' }],
        cards: [
          { key: 'uu', text: w(x1, x2, n, m) }, { key: 'uw', text: w(x1, x2, m, n), trap: 'div_swap' },
          { key: 'pp', text: pt(px, py) }, { key: 'pw', text: pt(wx, wy), trap: 'div_swap' },
        ],
        accept: [{ u: 'uu', p: 'pp' }],
        diagnose: [
          { when: { u: 'uw' }, kind: 'div_swap', fb: `權重要交叉：A 乘 PB 的 ${n}，B 乘 AP 的 ${m}。` },
          { when: { p: 'pw' }, kind: 'div_swap', fb: `P 要比較靠近${m < n ? ' A' : ' B'}，權重放反了。` },
        ],
        hints: [`AP : PB = ${m} : ${n}，P 離${m < n ? ' A' : ' B'} 比較近。`, `x 坐標 = (${n} × ${pn(x1)} + ${m} × ${pn(x2)}) ÷ ${m + n}。`, `P = ${pt(px, py)}。`],
      }, rng);
      return { stem: [], story: `已知 A${pt(x1, y1)}、B${pt(x2, y2)}，P 在線段 AB 上，且 AP : PB = ${m} : ${n}，求 P 的坐標。`, params: { type }, answer: { identity: true }, answerText: `P${pt(px, py)}`, steps: [s1] };
      };
      // 先決定題型，數字不合時只重抽數字，每種題型才都抽得到
      for (let i = 0; i < 3000; i++) { const p = one(); if (p && p.steps.every(Boolean)) return p; }
      return null;
    }),
  };

  SB.register(pack);
})();
