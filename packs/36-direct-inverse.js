// 內容包：正比與反比
// 判斷關係式（y = kx 或 y = k/x）→ 代入求 k → 代入求 y。
// 誘答卡來自「正比、反比的式子搞混」「k 算成倒數」。
(function () {
  const { buildStep, makeWith, rnd, pick, gcd, num, fracText } = SB.tools;
  const FT = (n, d) => { const g = gcd(n, d); n /= g; d /= g; return d === 1 ? num(n) : fracText(n, d); };

  const pack = {
    id: 'direct-inverse', grade: '七下', title: '正比與反比', unit: '比例（正比與反比）',
    pitch: '正比：y = kx，y 和 x 的比值固定；反比：xy = k，也就是 y = [frac:k|x]，乘積固定。',
    kinds: { add_confuse: '把相加、相減固定當成正反比', type_confuse: '正比、反比的式子搞混', k_inverted: 'k 算成倒數（x ÷ y）' },
    stepLabels: { form: '寫出關係式', k: '求 k', value: '求 y' },
    make: makeWith('direct-inverse', (rng) => {
      const direct = rng() < 0.5;
      let k, x1, y1, x2, y2;
      if (direct) {
        k = rnd(rng, 2, 9); x1 = rnd(rng, 2, 9); x2 = rnd(rng, 2, 12); y1 = k * x1; y2 = k * x2;
      } else {
        k = pick(rng, [12, 18, 24, 30, 36, 48, 60, 72]);
        const ds = []; for (let d = 2; d < k; d++) if (k % d === 0) ds.push(d);
        x1 = pick(rng, ds); x2 = pick(rng, ds); y1 = k / x1; y2 = k / x2;
      }
      if (x1 === x2 || y1 === x1) return null;
      const s1 = buildStep({
        key: 'form', goal: direct ? '成正比：y 是 x 的固定倍數' : '成反比：x 和 y 的乘積固定',
        line: [`y 和 x 成${direct ? '正比' : '反比'}，所以 y =`, { slot: 'f' }],
        cards: [{ key: 'ka', text: direct ? 'x + k' : 'k − x', trap: 'add_confuse' }, 
          { key: 'kx', text: 'kx', trap: direct ? undefined : 'type_confuse' },
          { key: 'kf', text: '[frac:k|x]', trap: direct ? 'type_confuse' : undefined },
        ],
        accept: [{ f: direct ? 'kx' : 'kf' }],
        diagnose: [{ when: { f: 'ka' }, kind: 'add_confuse', fb: direct ? '正比是「倍數」固定，不是「相差」固定：y = kx。' : '反比是「相乘」固定，不是「相加」固定：y = [frac:k|x]。' }, 
          direct ? { when: { f: 'kf' }, kind: 'type_confuse', fb: 'y = [frac:k|x] 是反比（乘積固定）。正比是 y = kx。' }
            : { when: { f: 'kx' }, kind: 'type_confuse', fb: 'y = kx 是正比（比值固定）。反比是 xy = k，也就是 y = [frac:k|x]。' },
        ],
        hints: [direct ? '正比：x 變成 2 倍，y 也變成 2 倍。' : '反比：x 變成 2 倍，y 變成一半。', direct ? '正比是 y ÷ x 固定。' : '反比是 x × y 固定。', direct ? 'y = kx。' : 'y = [frac:k|x]。'],
      }, rng);
      const s2 = buildStep({
        key: 'k', goal: `代入 x = ${x1}、y = ${y1}，求 k`,
        line: [direct ? `${y1} = k × ${x1}，k =` : `${y1} = [frac:k|${x1}]，k =`, { slot: 'k' }],
        cards: direct
          ? [{ key: 'kk', text: String(k) }, { key: 'ki', text: FT(x1, y1), trap: 'k_inverted' }, { key: 'kt', text: String(x1 * y1), trap: 'type_confuse' }]
          : [{ key: 'kk', text: String(k) }, x1 + y1 !== k && { key: 'ks', text: String(x1 + y1), trap: 'add_confuse' }, { key: 'kt', text: FT(y1, x1), trap: 'type_confuse' }],
        accept: [{ k: 'kk' }],
        diagnose: [
          { when: { k: 'ks' }, kind: 'add_confuse', fb: `反比是相乘固定：k = ${x1} × ${y1}，不是相加。` },
          { when: { k: 'ki' }, kind: 'k_inverted', fb: `k = y ÷ x = ${y1} ÷ ${x1}，不是 x ÷ y。` },
          { when: { k: 'kt' }, kind: 'type_confuse', fb: direct ? `正比要用除的：k = ${y1} ÷ ${x1}。` : `反比要用乘的：k = ${x1} × ${y1}。` },
        ],
        hints: [direct ? 'k = y ÷ x。' : 'k = x × y。', direct ? `${y1} ÷ ${x1}。` : `${x1} × ${y1}。`, `k = ${k}。`],
      }, rng);
      const t = direct ? FT(k, x2) : String(k * x2);
      const s3 = buildStep({
        key: 'value', goal: `把 x = ${x2} 代入 y = ${direct ? `${k}x` : `[frac:${k}|x]`}`,
        line: [direct ? `y = ${k} × ${x2} =` : `y = [frac:${k}|${x2}] =`, { slot: 'y' }],
        cards: [{ key: 'yy', text: String(y2) }, t !== String(y2) && { key: 'yt', text: t, trap: 'type_confuse' }, { key: 'yo', text: String(y1), trap: 'type_confuse' }],
        accept: [{ y: 'yy' }],
        diagnose: [
          { when: { y: 'yt' }, kind: 'type_confuse', fb: direct ? `正比是 y = ${k}x，用乘的。` : `反比是 y = ${k} ÷ x，用除的。` },
          { when: { y: 'yo' }, kind: 'type_confuse', fb: `x 變了，y 也會變：${direct ? '正比，x 變大 y 也變大' : '反比，x 變大 y 反而變小'}。` },
        ],
        hints: [`x = ${x2}。`, direct ? `${k} × ${x2}。` : `${k} ÷ ${x2}。`, `y = ${y2}。`],
      }, rng);
      return {
        stem: [], story: `y 和 x 成${direct ? '正比' : '反比'}，當 x = ${x1} 時，y = ${y1}。求 x = ${x2} 時 y 的值。`,
        params: { direct, k, x1, x2 }, answer: { vars: { x: x2, y: y2, k } }, answerText: `y = ${y2}`, steps: [s1, s2, s3],
      };
    }),
  };

  SB.register(pack);
})();
