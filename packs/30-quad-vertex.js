// 內容包：二次函數配方求頂點、最大值與最小值
// （提出 a）→ 配方寫成 y = a(x − h)² + k → 頂點 (h, k) → 看 a 的正負判斷開口與最大／最小值。
// 誘答卡來自「提出 a 時 x 項沒有除以 a」「提出 a 的正負號錯」「完全平方的正負號錯」「減掉的平方數沒有乘 a」「加的數沒有減回來」「頂點的正負號錯」「開口方向判斷錯」「最大、最小值搞反」。
(function () {
  const { buildStep, makeWith, rnd, pick, nz, num, pn, lin, term } = SB.tools;
  const sgn = (v) => `${v < 0 ? '−' : '+'} ${Math.abs(v)}`; // 「− 3」「+ 5」
  const tx = (v) => `${v < 0 ? '−' : '+'} ${Math.abs(v) === 1 ? '' : Math.abs(v)}x`; // 「− 6x」

  const pack = {
    id: 'quad-vertex', grade: '九下', title: '配方求頂點與最大最小值', unit: '二次函數（配方法）',
    pitch: '把 y = ax² + bx + c 配方成 y = a(x − h)² + k，頂點是 (h, k)；a > 0 開口向上有最小值，a < 0 開口向下有最大值。',
    kinds: {
      not_divided: '提出 a 時 x 項沒有除以 a', pull_sign: '提出 a 時正負號錯', not_half: '配方補的數沒有先取一半', square_sign: '完全平方的正負號錯',
      not_times_a: '減掉的平方數沒有乘 a', add_not_sub: '配方加的數沒有減回來', vertex_sign: '頂點坐標的正負號錯',
      open_dir: '開口方向判斷錯', max_min: '最大值、最小值搞反',
    },
    stepLabels: { pull: '提出 a', fill: '補平方項', square: '寫成完全平方', vertex: '頂點', extreme: '開口與最大最小值' },
    make: makeWith('quad-vertex', (rng) => {
      const a = pick(rng, [1, 1, -1, 2, -2, 3]), h = nz(rng, -5, 5), k = nz(rng, -9, 9);
      const b = -2 * a * h, c = a * h * h + k;
      if (Math.abs(c) > 60) return null;
      const A = a === 1 ? '' : a === -1 ? '−' : num(a);
      const f = (x) => a * x * x + b * x + c;
      const steps = [], aX = a === 1 ? '' : `${pn(a)} × `; // a = 1 時不用寫「1 ×」
      if (a !== 1) {
        steps.push(buildStep({
          key: 'pull', goal: `先把 x² 和 x 兩項提出 ${num(a)}（x 項要除以 ${num(a)}）`,
          line: [`y = ${A}(x²`, { slot: 'p' }, c ? `) ${sgn(c)}` : ')'], // 常數項是 0 就不寫「+ 0」
          cards: [
            { key: 'pp', text: tx(b / a) },
            { key: 'pw', text: tx(-b / a), trap: 'pull_sign' },
            Math.abs(a) > 1 && { key: 'pn', text: tx(b), trap: 'not_divided' },
          ],
          accept: [{ p: 'pp' }],
          diagnose: [
            { when: { p: 'pw' }, kind: 'pull_sign', fb: `${num(b)}x ÷ (${num(a)}) = ${num(b / a)}x：${a < 0 ? '提出負數，括號裡要變號' : '正負號不變'}。` },
            { when: { p: 'pn' }, kind: 'not_divided', fb: `x 項也要除以 ${num(a)}：${num(b)}x ÷ (${num(a)}) = ${num(b / a)}x。` },
          ],
          hints: [`${num(a)}x² 提出 ${num(a)} 剩 x²。`, `${term(b, 'x')} ÷ ${pn(a)} = ?`, `括號裡是 x² ${tx(b / a)}。`],
        }, rng));
      }
      steps.push(buildStep({
        key: 'fill', goal: `${a === 1 ? '' : '括號裡'}加上「x 係數一半的平方」，再減掉同一個數，式子才不會變`,
        line: [`y = ${a === 1 ? '' : `${A}(`}x² ${tx(-2 * h)}`, { slot: 'm' }, { slot: 'n' }, ...[`${a === 1 ? '' : ') '}${c ? sgn(c) : ''}`.trim()].filter(Boolean)],
        cards: [{ key: 'mm', text: `+ ${h * h}` }, { key: 'nn', text: `− ${h * h}` }, { key: 'mx', text: `+ ${4 * h * h}`, trap: 'not_half' }],
        accept: [{ m: 'mm', n: 'nn' }, { m: 'nn', n: 'mm' }],
        diagnose: [
          { when: { m: 'mx' }, kind: 'not_half', fb: `x 的係數是 ${num(-2 * h)}，要先取一半（${num(-h)}）再平方，得 ${h * h}。` },
          { when: { n: 'mx' }, kind: 'not_half', fb: `加上多少就要減掉多少；補的數是 ${num(-h)} 的平方，${h * h}。` },
        ],
        hints: [`x 的係數 ${num(-2 * h)} 取一半是 ${num(-h)}。`, `${num(-h)} 的平方是 ${h * h}。`, `加 ${h * h}，再減 ${h * h}。`],
      }, rng));
      steps.push(buildStep({
        key: 'square', fallback: '括號裡放配方後的數，括號外面放剩下的常數。', orderFb: '卡片都選對了，只是位置要換：括號裡放配方後的數，括號外面放剩下的常數。',
        goal: `前三項寫成完全平方，剩下的常數合併${a === 1 ? '' : `（− ${h * h} 拿到括號外要乘 ${num(a)}）`}`,
        line: [`y = ${A}(x`, { slot: 'p' }, ')²', { slot: 'q' }],
        cards: [
          { key: 'pp', text: sgn(-h) }, { key: 'pw', text: sgn(h), trap: 'square_sign' },
          { key: 'qq', text: sgn(k) },
          a !== 1 && { key: 'qa', text: sgn(c - h * h), trap: 'not_times_a' },
          { key: 'qs', text: sgn(c + a * h * h), trap: 'add_not_sub' },
        ],
        accept: [{ p: 'pp', q: 'qq' }],
        diagnose: [
          { when: { p: 'pw' }, kind: 'square_sign', fb: `(x ${sgn(-h)})² 展開是 x² ${tx(-2 * h)} + ${h * h}，和括號裡的 x 項一樣。` },
          { when: { q: 'qa' }, kind: 'not_times_a', fb: `減掉的 ${h * h} 在括號裡，拿出來要乘 ${num(a)}：${num(c)} − ${aX}${h * h} = ${num(k)}。` },
          { when: { q: 'qs' }, kind: 'add_not_sub', fb: `加上 ${h * h} 是為了配方，所以要再減掉：${num(c)} − ${aX}${h * h} = ${num(k)}。` },
        ],
        hints: [`x 的係數 ${num(-2 * h)} 取一半是 ${num(-h)}。`, `(x ${sgn(-h)})² = x² ${tx(-2 * h)} + ${h * h}，多加的 ${h * h} 要減回來${a === 1 ? '' : `（乘 ${num(a)}）`}。`, `常數項：${num(c)} − ${aX}${h * h} = ${num(k)}。`],
      }, rng));
      steps.push(buildStep({
        key: 'vertex', fallback: '前一格放 x 坐標，後一格放 y 坐標。', orderFb: '卡片都選對了，只是位置要換：前一格放 x 坐標，後一格放 y 坐標。',
        goal: 'y = a(x − h)² + k 的頂點是 (h, k)',
        line: ['頂點 (', { slot: 'h' }, ',', { slot: 'k' }, ')'],
        cards: [
          { key: 'hh', text: num(h) }, { key: 'kk', text: num(k) },
          { key: 'hw', text: num(-h), trap: 'vertex_sign' }, { key: 'kw', text: num(-k), trap: 'vertex_sign' },
        ],
        accept: [{ h: 'hh', k: 'kk' }],
        diagnose: [
          { when: { h: 'hw' }, kind: 'vertex_sign', fb: `(x ${sgn(-h)})²：x = ${num(h)} 時括號是 0，頂點的 x 坐標是 ${num(h)}。` },
          { when: { k: 'kw' }, kind: 'vertex_sign', fb: `後面的常數 ${sgn(k)} 直接就是 y 坐標：${num(k)}。` },
        ],
        hints: ['括號是 0 的時候是頂點。', `x ${sgn(-h)} = 0，x = ${num(h)}。`, `頂點 (${num(h)}, ${num(k)})。`],
      }, rng));
      const up = a > 0;
      steps.push(buildStep({
        key: 'extreme', fallback: '前一格放開口方向，後一格放最大值或最小值。', orderFb: '卡片都選對了，只是位置要換：前一格放開口方向，後一格放最大值或最小值。',
        goal: `a = ${num(a)}，${up ? '大於' : '小於'} 0：判斷開口方向和最大（小）值`,
        line: ['開口向', { slot: 'o' }, `，當 x = ${num(h)} 時，y 有`, { slot: 'm' }],
        cards: [
          { key: 'up', text: '上', trap: up ? undefined : 'open_dir' }, { key: 'dn', text: '下', trap: up ? 'open_dir' : undefined },
          { key: 'mn', text: `最小值 ${num(k)}`, trap: up ? undefined : 'max_min' }, { key: 'mx', text: `最大值 ${num(k)}`, trap: up ? 'max_min' : undefined },
        ],
        accept: [up ? { o: 'up', m: 'mn' } : { o: 'dn', m: 'mx' }],
        diagnose: [
          { when: { o: up ? 'dn' : 'up' }, kind: 'open_dir', fb: `a = ${num(a)} ${up ? '> 0，開口向上' : '< 0，開口向下'}。` },
          { when: { m: up ? 'mx' : 'mn' }, kind: 'max_min', fb: up ? '開口向上，頂點是最低點：有最小值。' : '開口向下，頂點是最高點：有最大值。' },
        ],
        hints: ['看 x² 的係數 a 是正還是負。', 'a > 0 開口向上，a < 0 開口向下。', up ? '開口向上，頂點最低：最小值。' : '開口向下，頂點最高：最大值。'],
      }, rng));
      return {
        stem: [`y = ${lin([[a, 'x²'], [b, 'x'], [c, '']])}`], task: '配方，求頂點與最大（小）值', params: { a, h, k },
        answer: { points: [0, 1, 2].map((x) => [x, f(x)]) }, answerText: `y = ${A}(x ${sgn(-h)})² ${sgn(k)}，頂點 (${num(h)}, ${num(k)})，${up ? '最小值' : '最大值'} ${num(k)}`, steps,
      };
    }),
  };

  SB.register(pack);
})();
