// 內容包：圓與直線的關係（數B 第2冊 4-2）
// 圓心到直線的距離 d 和半徑 r 比：d < r 交兩點、d = r 相切、d > r 不相交；弦長 = 2√(r² − d²)；切線段長 = √(PO² − r²)。
// 誘答卡來自「常數項漏掉」「判斷錯」「弦長忘了乘 2」「切線段長用加的」「圓心坐標的正負號」。
(function () {
  const { buildStep, makeWith, rnd, pick, nz, num, pn, op, lin, fracText } = SB.tools;
  const P = (x, y) => `(${num(x)}, ${num(y)})`;
  const SG = (n) => `${n < 0 ? '−' : '+'} ${Math.abs(n)}`;
  const SQ = (v, h) => (h === 0 ? `${v}²` : `(${v} ${op(-h)})²`);
  const circ = (h, k, r) => `${SQ('x', h)} + ${SQ('y', k)} = ${r * r}`;

  const pack = {
    id: 'circle-line', grade: '數B 第2冊', title: '圓與直線的關係', unit: '4-2 圓與直線的關係',
    pitch: '先算圓心到直線的距離 d，再和半徑 r 比；弦長 = 2√(r² − d²)；圓外一點的切線段長 = √(PO² − r²)。',
    kinds: { no_c: '代入時漏了常數項', no_root: '分母忘了開根號', cmp: 'd 和 r 的大小比錯', judge: '圓與直線的關係判斷錯', half: '弦長忘了乘 2', add_r: '切線段長用加的', sign: '坐標相減的正負號錯' },
    stepLabels: { num: '距離公式的分子', d: '圓心到直線的距離', judge: '比較 d 與 r', chord: '弦長', po: '點到圓心', tan: '切線段長' },
    make: makeWith('circle-line', (rng) => {
      const type = pick(rng, ['rel', 'chord', 'tangent']);
      const h = rnd(rng, -5, 5), k = rnd(rng, -5, 5);
      if (type === 'tangent') {
        const dx = nz(rng, -8, 8), dy = nz(rng, -8, 8), PO = dx * dx + dy * dy, r = rnd(rng, 1, 9), t = Math.round(Math.sqrt(PO - r * r));
        if (r * r >= PO || t * t !== PO - r * r || !t) return null;
        const px = h + dx, py = k + dy, wrong = (px + h) ** 2 + (py + k) ** 2;
        const s1 = buildStep({
          key: 'po', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: `圓心 O${P(h, k)}，P${P(px, py)}，兩點距離的平方`,
          line: ['PO² =', { slot: 'u' }, '=', { slot: 'v' }],
          cards: [
            { key: 'uu', text: `(${num(px)} − ${pn(h)})² + (${num(py)} − ${pn(k)})²` },
            wrong !== PO && { key: 'ux', text: `(${num(px)} + ${pn(h)})² + (${num(py)} + ${pn(k)})²`, trap: 'sign' },
            { key: 'vv', text: String(PO) },
          ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [{ when: { u: 'ux' }, kind: 'sign', fb: '距離是坐標相減再平方。' }],
          hints: ['兩點距離² = x 差² + y 差²。', `${dx * dx} + ${dy * dy}。`, `= ${PO}。`],
        }, rng);
        if (!s1 || s1.cards.length < 3) return null;
        const s2 = buildStep({
          key: 'tan', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: '切線和半徑垂直：PO² = 切線段² + 半徑²',
          line: ['切線段長 =', { slot: 'u' }, '=', { slot: 'v' }],
          cards: [{ key: 'uu', text: `√(${PO} − ${r}²)` }, { key: 'ux', text: `√(${PO} + ${r}²)`, trap: 'add_r' }, { key: 'vv', text: String(t) }],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [{ when: { u: 'ux' }, kind: 'add_r', fb: 'PO 是斜邊，切線段是股：要用 PO² 減 r²。' }],
          hints: ['切點、圓心、P 是直角三角形，PO 是斜邊。', `√(${PO} − ${r * r})。`, `= ${t}。`],
        }, rng);
        return { stem: [], story: `從 P${P(px, py)} 對圓 ${circ(h, k, r)} 作切線，求切線段長。`, params: { type }, answer: { identity: true }, answerText: String(t), steps: [s1, s2] };
      }
      const [A0, B0, L] = pick(rng, [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13]]), A = A0 * (rng() < 0.5 ? -1 : 1), B = B0;
      let r, d, half;
      if (type === 'rel') { r = rnd(rng, 2, 6); d = r + pick(rng, [-1, 0, 1, 2]); }
      else [r, d, half] = pick(rng, [[5, 3, 4], [5, 4, 3], [13, 5, 12], [13, 12, 5], [10, 6, 8], [10, 8, 6]]);
      const s = pick(rng, [1, -1]), C = s * d * L - A * h - B * k;
      if (!C || Math.abs(C) > 99) return null;
      const noC = Math.abs(A * h + B * k), top = d * L;
      if (noC === top) return null;
      const s0 = buildStep({
        key: 'num', fallback: '絕對值裡放代入後的算式，後一格放算出來的數。', orderFb: '卡片都選對了，只是位置要換：絕對值裡放代入後的算式，後一格放算出來的數。',
        goal: `圓心 ${P(h, k)} 代進直線的式子，取絕對值（距離公式的分子）`,
        line: ['|', { slot: 'u' }, '| =', { slot: 'v' }],
        cards: [
          { key: 'uu', text: `${num(A)} × ${pn(h)} ${SG(B)} × ${pn(k)} ${SG(C)}` },
          { key: 'ux', text: `${num(A)} × ${pn(h)} ${SG(B)} × ${pn(k)}`, trap: 'no_c' },
          { key: 'vv', text: String(top) }, { key: 'vx', text: String(noC), trap: 'no_c' },
        ],
        accept: [{ u: 'uu', v: 'vv' }],
        diagnose: [
          { when: { u: 'ux' }, kind: 'no_c', fb: `常數項 ${num(C)} 也要放進絕對值裡。` },
          { when: { v: 'vx' }, kind: 'no_c', fb: `還要算常數項 ${num(C)}。` },
        ],
        hints: ['分子是 |ax₀ + by₀ + c|。', `x 代 ${num(h)}、y 代 ${num(k)}，常數項 ${num(C)} 也要。`, `|${num(A * h + B * k + C)}| = ${top}。`],
      }, rng);
      const s1 = buildStep({
        key: 'd', fallback: '分母放根號的式子，後一格放算出來的距離。', orderFb: '卡片都選對了，只是位置要換：分母放根號的式子，後一格放算出來的距離。',
        goal: '除以 √(a² + b²)，a、b 是 x、y 的係數',
        line: ['圓心到直線的距離 =', { frac: [[String(top)], [{ slot: 'q' }]] }, '=', { slot: 'v' }],
        cards: [
          { key: 'qq', text: `√(${pn(A)}² + ${B}²)` }, { key: 'qx', text: `${pn(A)}² + ${B}²`, trap: 'no_root' },
          { key: 'vv', text: String(d) }, { key: 'vx', text: d % L ? fracText(d, L) : String(d / L), trap: 'no_root' },
        ],
        accept: [{ q: 'qq', v: 'vv' }],
        diagnose: [
          { when: { q: 'qx' }, kind: 'no_root', fb: '分母是 √(a² + b²)，要開根號。' },
          { when: { v: 'vx' }, kind: 'no_root', fb: `分母是 √${L * L} = ${L}，不是 ${L * L}。` },
        ],
        hints: ['分母是 √(a² + b²)。', `√${L * L} = ${L}。`, `${top} ÷ ${L} = ${d}。`],
      }, rng);
      if (!s0 || !s1) return null;
      const story0 = `圓 ${circ(h, k, r)} 與直線 ${lin([[A, 'x'], [B, 'y'], [C, '']])} = 0`;
      if (type === 'rel') {
        const i = d < r ? 0 : d === r ? 1 : 2, CM = ['<', '=', '>'], RL = ['相交於兩點', '相切', '不相交'];
        const s2 = buildStep({
          key: 'judge', fallback: '前一格放 >、< 或 =，後一格放判斷的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放 >、< 或 =，後一格放判斷的結果。',
        goal: `距離 d = ${d}、半徑 r = ${r}：先比大小，再判斷關係`,
          line: [String(d), { slot: 's' }, `${r}，所以`, { slot: 'j' }],
          cards: [
            ...CM.map((t, j) => ({ key: 's' + j, text: t, trap: j === i ? undefined : 'cmp' })),
            ...RL.map((t, j) => ({ key: 'j' + j, text: t, trap: j === i ? undefined : 'judge' })),
          ],
          accept: [{ s: 's' + i, j: 'j' + i }],
          diagnose: [
            { when: { s: [0, 1, 2].filter((j) => j !== i).map((j) => 's' + j) }, kind: 'cmp', fb: `d = ${d}、r = ${r}，${d < r ? 'd 比 r 小' : d === r ? '兩個一樣大' : 'd 比 r 大'}。` },
            { when: { j: [0, 1, 2].filter((j) => j !== i).map((j) => 'j' + j) }, kind: 'judge', fb: ['圓心離直線比半徑近，直線會穿過圓。', '圓心離直線剛好是半徑，直線只碰到圓一點。', '圓心離直線比半徑遠，直線碰不到圓。'][i] },
          ],
          hints: ['想像直線離圓心多遠：比半徑近、剛好，還是比較遠？', 'd < r 相交於兩點，d = r 相切，d > r 不相交。', `${d} ${CM[i]} ${r}，${RL[i]}。`],
        }, rng);
        return { stem: [], story: `判斷${story0} 的關係。`, params: { type }, answer: { identity: true }, answerText: RL[i], steps: [s0, s1, s2] };
      }
      const s2 = buildStep({
        key: 'chord', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: '圓心到弦的垂線平分弦：半弦長 = √(r² − d²)',
        line: ['弦長 =', { slot: 'u' }, '=', { slot: 'v' }],
        cards: [
          { key: 'uu', text: `2√(${r}² − ${d}²)` }, { key: 'ux', text: `√(${r}² − ${d}²)`, trap: 'half' },
          { key: 'vv', text: String(2 * half) }, { key: 'vx', text: String(half), trap: 'half' },
        ],
        accept: [{ u: 'uu', v: 'vv' }],
        diagnose: [
          { when: { u: 'ux' }, kind: 'half', fb: '√(r² − d²) 只是半條弦，要乘 2。' },
          { when: { v: 'vx' }, kind: 'half', fb: `${half} 是半條弦。` },
        ],
        hints: ['半徑、d、半弦長是直角三角形。', `半弦長 = √(${r * r} − ${d * d}) = ${half}。`, `弦長 = ${2 * half}。`],
      }, rng);
      return { stem: [], story: `${story0} 相交，求弦長。`, params: { type }, answer: { identity: true }, answerText: String(2 * half), steps: [s0, s1, s2] };
    }),
  };

  SB.register(pack);
})();
