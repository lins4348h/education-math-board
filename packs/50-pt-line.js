// 內容包：點到直線的距離、兩平行線的距離（數B 第1冊 2-3）
// 點 (x₀, y₀) 到 ax + by + c = 0：d = |ax₀ + by₀ + c| ÷ √(a² + b²)；兩平行線 ax + by + c₁ = 0、ax + by + c₂ = 0：d = |c₁ − c₂| ÷ √(a² + b²)。
// 誘答卡來自「漏了常數 c」「分母沒有平方」「沒取絕對值」「忘了開根號」「常數相加」「沒先把係數調成一樣」。
(function () {
  const { buildStep, makeWith, rnd, pick, nz, num, pn, op, gcd, fracText, lin } = SB.tools;
  const Q = (n, d) => { const g = gcd(n, d) || 1; n /= g; d /= g; if (d < 0) { n = -n; d = -d; } return d === 1 ? num(n) : fracText(n, d); };
  const pt = (x, y) => `(${num(x)}, ${num(y)})`;
  const L = (a, b, c) => `${lin([[a, 'x'], [b, 'y'], [c, '']])} = 0`;

  const pack = {
    id: 'pt-line', grade: '數B 第1冊', title: '點到直線的距離', unit: '2-3 直線的一般式與點到直線的距離',
    pitch: '點代進直線的式子取絕對值，再除以 √(a² + b²)；兩平行線先把 x、y 的係數調成一樣。',
    kinds: {
      no_c: '漏了常數項', no_sq: '分母的係數沒有平方', no_abs: '沒取絕對值（距離變負的）', no_root: '分母忘了開根號',
      add_c: '兩個常數相加', flip: '分子、分母放反', half_c: '只把 x、y 的係數調整，常數沒跟著除',
    },
    stepLabels: { same: '係數調成一樣', num: '算分子', den: '算分母', dist: '相除求距離' },
    make: makeWith('pt-line', (rng) => {
      const type = pick(rng, ['pt', 'pt', 'par', 'par2']);
      const [ua, ub] = pick(rng, [[3, 4], [4, 3], [5, 12], [12, 5], [6, 8], [8, 6], [1, 1], [1, 2], [2, 1]]);
      const a = ua * pick(rng, [1, -1]), b = ub, H = a * a + b * b, h = Math.sqrt(H);
      const root = Number.isInteger(h) ? null : `√${H}`;
      const D = (n) => (root ? (n % 1 ? null : `[frac:${Math.abs(n)}|${root}]`) : Q(Math.abs(n), h));
      const steps = [];
      let story, N, ucards, wrongN;
      if (type === 'pt') {
        const x0 = rnd(rng, -5, 5), y0 = rnd(rng, -5, 5), c = nz(rng, -12, 12);
        N = a * x0 + b * y0 + c;
        const sub = `${num(a)} × ${pn(x0)} + ${b} × ${pn(y0)}`;
        if (!N || a * x0 + b * y0 === 0 || Math.abs(a * x0 + b * y0) === Math.abs(N)) return null;
        ucards = [{ key: 'uu', text: `${sub} ${op(c)}` }, { key: 'un', text: sub, trap: 'no_c' }];
        wrongN = Math.abs(a * x0 + b * y0);
        story = `求點 P${pt(x0, y0)} 到直線 L：${L(a, b, c)} 的距離。`;
      } else {
        let c1 = nz(rng, -12, 12), c2 = nz(rng, -12, 12);
        if (c1 === c2 || c1 === -c2) return null;
        N = c1 - c2;
        ucards = [{ key: 'uu', text: `${num(c1)} − ${pn(c2)}` }, { key: 'un', text: `${num(c1)} + ${pn(c2)}`, trap: 'add_c' }];
        wrongN = Math.abs(c1 + c2);
        if (type === 'par2') {
          const k = 2;
          steps.push(buildStep({
            key: 'same', goal: `L₂ 兩邊同除以 ${k}，讓 x、y 的係數和 L₁ 一樣`,
            line: [`L₂ 每一項同除以 ${k}，常數項 ${num(k * c2)} 變成`, { slot: 'e' }],
            cards: [{ key: 'ok', text: num(c2) }, { key: 'hc', text: num(k * c2), trap: 'half_c' }],
            accept: [{ e: 'ok' }],
            diagnose: [{ when: { e: 'hc' }, kind: 'half_c', fb: `每一項都要除以 ${k}，常數 ${num(k * c2)} 也要。` }],
            hints: ['兩條直線的 x、y 係數要一樣，才能用公式。', `L₂ 每一項都除以 ${k}。`, `${L(a, b, c2)}。`],
          }, rng));
          story = `求兩平行線 L₁：${L(a, b, c1)} 與 L₂：${L(k * a, k * b, k * c2)} 的距離。`;
        } else story = `求兩平行線 L₁：${L(a, b, c1)} 與 L₂：${L(a, b, c2)} 的距離。`;
      }
      const ans = D(N);
      if (!ans) return null;
      const top = Math.abs(N), H1 = root || String(h), isPt = type === 'pt', bad = isPt ? 'no_c' : 'add_c';
      if (String(top) === H1 || ans === H1) return null; // 卡片文字會重複
      if (root && gcd(top, H) > 1) return null; // 5/√5、4/√2 這種還要再化簡的不出
      steps.push(buildStep({
        key: 'num', goal: isPt ? '分子：把點代進直線的式子，取絕對值' : '分子：兩個常數相減，取絕對值',
        line: ['|', { slot: 'u' }, '| =', { slot: 'n' }],
        cards: [...ucards, { key: 'nn', text: String(top) }, { key: 'nw', text: String(wrongN), trap: bad }, N < 0 && { key: 'na', text: num(N), trap: 'no_abs' }],
        accept: [{ u: 'uu', n: 'nn' }],
        diagnose: [
          { when: { u: 'un' }, kind: bad, fb: isPt ? '要把點代進整個式子，常數項也要加。' : '分子是兩個常數相減。' },
          { when: { n: 'nw' }, kind: bad, fb: isPt ? '還要加上常數項。' : '是相減，不是相加。' },
          { when: { n: 'na' }, kind: 'no_abs', fb: '有絕對值，算出來不會是負的。' },
        ],
        hints: [isPt ? '分子是 |ax₀ + by₀ + c|。' : '分子是 |c₁ − c₂|。', `絕對值裡面算出來是 ${num(N)}。`, `|${num(N)}| = ${top}。`],
      }, rng));
      steps.push(buildStep({
        key: 'den', goal: '分母：√(a² + b²)，a、b 是 x、y 的係數',
        line: ['√(', { slot: 'v' }, ') =', { slot: 'h' }],
        cards: [
          { key: 'vv', text: `${pn(a)}² + ${b}²` }, a + b !== H && { key: 'vn', text: `${num(a)} + ${b}`, trap: 'no_sq' },
          { key: 'hh', text: H1 }, { key: 'hr', text: String(H), trap: 'no_root' },
        ],
        accept: [{ v: 'vv', h: 'hh' }],
        diagnose: [
          { when: { v: 'vn' }, kind: 'no_sq', fb: '係數要先平方再相加。' },
          { when: { h: 'hr' }, kind: 'no_root', fb: `${H} 還在根號裡，要開根號。` },
        ],
        hints: ['分母是 √(a² + b²)。', `${pn(a)}² + ${b}² = ${H}。`, `√${H}${root ? ' 不能再化簡' : ` = ${h}`}。`],
      }, rng));
      const simp = ans !== `[frac:${top}|${H1}]`;
      steps.push(buildStep({
        key: 'dist', goal: simp ? '距離 = 分子 ÷ 分母，再約分' : '距離 = 分子 ÷ 分母',
        line: [isPt ? 'd(P, L) =' : 'd(L₁, L₂) =', { frac: [[{ slot: 'p' }], [{ slot: 'q' }]] }, ...(simp ? ['=', { slot: 'd' }] : [])],
        cards: [
          { key: 'pp', text: String(top) }, { key: 'qq', text: H1 }, H !== top && String(H) !== ans && { key: 'qr', text: String(H), trap: 'no_root' },
          simp && { key: 'dd', text: ans }, simp && Q(h, top) !== H1 && Q(h, top) !== String(top) && { key: 'df', text: Q(h, top), trap: 'flip' },
        ],
        accept: [simp ? { p: 'pp', q: 'qq', d: 'dd' } : { p: 'pp', q: 'qq' }],
        diagnose: [
          { when: { p: 'qq', q: 'pp' }, kind: 'flip', fb: `上面放絕對值算出來的 ${top}，下面放 ${H1}。` },
          { when: { q: 'qr' }, kind: 'no_root', fb: `分母是開根號之後的 ${H1}。` },
          { when: { d: 'df' }, kind: 'flip', fb: `是 ${top} ÷ ${H1}，不是倒過來。` },
        ],
        hints: ['用前兩步算出來的數。', `分子 ${top}，分母 ${H1}。`, `距離是 ${ans}。`],
      }, rng));
      return { stem: [], story, params: { type }, answer: { identity: true }, answerText: `距離是 ${ans}`, steps };
    }),
  };

  SB.register(pack);
})();
