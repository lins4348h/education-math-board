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
      add_c: '兩個常數相加', half_c: '只把 x、y 的係數調整，常數沒跟著除',
    },
    stepLabels: { same: '係數調成一樣', dist: '代公式' },
    make: makeWith('pt-line', (rng) => {
      const type = pick(rng, ['pt', 'pt', 'par', 'par2']);
      const [ua, ub] = pick(rng, [[3, 4], [4, 3], [5, 12], [12, 5], [6, 8], [8, 6], [1, 1], [1, 2], [2, 1]]);
      const a = ua * pick(rng, [1, -1]), b = ub, H = a * a + b * b, h = Math.sqrt(H);
      const root = Number.isInteger(h) ? null : `√${H}`;
      const D = (n) => (root ? (n % 1 ? null : `[frac:${Math.abs(n)}|${root}]`) : Q(Math.abs(n), h));
      const steps = [];
      let story, N, ucards;
      if (type === 'pt') {
        const x0 = rnd(rng, -5, 5), y0 = rnd(rng, -5, 5), c = nz(rng, -12, 12);
        N = a * x0 + b * y0 + c;
        const sub = `${num(a)} × ${pn(x0)} + ${b} × ${pn(y0)}`;
        if (!N || a * x0 + b * y0 === 0 || Math.abs(a * x0 + b * y0) === Math.abs(N)) return null;
        ucards = [{ key: 'uu', text: `${sub} ${op(c)}` }, { key: 'un', text: sub, trap: 'no_c' }];
        story = `求點 P${pt(x0, y0)} 到直線 L：${L(a, b, c)} 的距離。`;
      } else {
        let c1 = nz(rng, -12, 12), c2 = nz(rng, -12, 12);
        if (c1 === c2 || c1 === -c2) return null;
        N = c1 - c2;
        ucards = [{ key: 'uu', text: `${num(c1)} − ${pn(c2)}` }, { key: 'un', text: `${num(c1)} + ${pn(c2)}`, trap: 'add_c' }];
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
      const noRoot = Q(Math.abs(N), H);
      steps.push(buildStep({
        key: 'dist', goal: type === 'pt' ? 'd = |ax₀ + by₀ + c| ÷ √(a² + b²)' : 'd = |c₁ − c₂| ÷ √(a² + b²)',
        line: [type === 'pt' ? 'd(P, L) =' : 'd(L₁, L₂) =', { frac: [['|', { slot: 'u' }, '|'], ['√(', { slot: 'v' }, ')']] }, '=', { slot: 'd' }],
        cards: [
          ...ucards,
          { key: 'vv', text: `${pn(a)}² + ${b}²` }, a + b !== H && { key: 'vn', text: `${num(a)} + ${b}`, trap: 'no_sq' },
          { key: 'dd', text: ans },
          N < 0 && { key: 'dn', text: `−${ans}`, trap: 'no_abs' },
          noRoot !== ans && { key: 'dr', text: noRoot, trap: 'no_root' },
        ],
        accept: [{ u: 'uu', v: 'vv', d: 'dd' }],
        diagnose: [
          { when: { u: 'un' }, kind: type === 'pt' ? 'no_c' : 'add_c', fb: type === 'pt' ? '分子要把點代進整個式子，常數項也要加。' : '分子是兩個常數相減。' },
          { when: { v: 'vn' }, kind: 'no_sq', fb: '分母是 √(a² + b²)：係數要先平方。' },
          { when: { d: 'dn' }, kind: 'no_abs', fb: '分子有絕對值，距離不會是負的。' },
          { when: { d: 'dr' }, kind: 'no_root', fb: `分母是 √${H}，要開根號。` },
        ],
        hints: [type === 'pt' ? '把點代進 ax + by + c，取絕對值。' : '兩個常數相減，取絕對值。', `分子 = |${num(N)}| = ${Math.abs(N)}，分母 = √${H}${root ? '' : ` = ${h}`}。`, `d = ${ans}。`],
      }, rng));
      return { stem: [], story, params: { type }, answer: { identity: true }, answerText: `距離是 ${ans}`, steps };
    }),
  };

  SB.register(pack);
})();
