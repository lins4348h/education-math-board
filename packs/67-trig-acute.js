// 內容包：特別角的三角函數值、已知一個求其他（數B 第2冊 1-2）
// sin 30° = [frac:1|2]、sin 45° = [frac:√2|2]、sin 60° = [frac:√3|2]，cos 是反過來；tan = sin ÷ cos。
// 已知一個：畫直角三角形，用畢氏定理求第三邊，再照定義（對邊、鄰邊、斜邊）寫出其他的。
// 誘答卡來自「30° 和 60° 的值記反」「畢氏定理平方沒相減（相加）」「對邊、鄰邊弄反」。
(function () {
  const { buildStep, makeWith, pick, shuffle } = SB.tools;
  // 精確值：一項 q × √m（q 是分數、m 沒有平方因數），特別角的三角函數值都是這種形式
  const gcdN = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const fr = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcdN(n, d); return [n / g, d / g]; };
  const SQF = (m) => { let k = 1; for (let p = 2; p * p <= m; p++) while (m % (p * p) === 0) { m /= p * p; k *= p; } return [k, m]; };
  const T = (n, d = 1, m = 1) => { const [k, s] = SQF(m); return { q: fr(n * k, d), m: n ? s : 1 }; };
  const mul = (A, B) => { const [k, s] = SQF(A.m * B.m); return T(A.q[0] * B.q[0] * k, A.q[1] * B.q[1], s); };
  const inv = (A) => T(A.q[1], A.q[0] * A.m, A.m);
  const add = (A, B) => (!A.q[0] ? B : !B.q[0] ? A : A.m === B.m ? T(A.q[0] * B.q[1] + B.q[0] * A.q[1], A.q[1] * B.q[1], A.m) : null);
  const val = (A) => (A.q[0] / A.q[1]) * Math.sqrt(A.m);
  const txt = (A) => {
    const [n, d] = A.q; if (!n) return '0';
    const sg = n < 0 ? '−' : '', a = Math.abs(n), top = A.m === 1 ? String(a) : `${a === 1 ? '' : a}√${A.m}`;
    return d === 1 ? sg + top : `${sg}[frac:${top}|${d}]`;
  };
  // 0°～180° 的 sin、cos、tan（特別角）
  const SIN0 = { 0: T(0), 30: T(1, 2), 45: T(1, 2, 2), 60: T(1, 2, 3), 90: T(1) };
  const SIN = (d) => SIN0[d <= 90 ? d : 180 - d];
  const COS = (d) => (d <= 90 ? SIN0[90 - d] : mul(T(-1), SIN0[d - 90]));
  const TAN = (d) => mul(SIN(d), inv(COS(d)));
  const FN = { sin: SIN, cos: COS, tan: TAN };
  const SW = { 30: 60, 60: 30, 45: 45 };
  const CT = (c) => (c === 1 ? '' : String(c));

  const pack = {
    id: 'trig-acute', grade: '數B 第2冊', title: '特別角、已知一個求其他', unit: '1-2 銳角三角函數',
    pitch: 'sin 30°、45°、60° 是 1/2、√2/2、√3/2，cos 反過來；已知一個三角函數，畫直角三角形用畢氏定理求第三邊。',
    kinds: { hyp_mix: '斜邊用錯', swap: '30° 和 60° 的值記反', pyth_add: '畢氏定理用錯（該相減卻相加）', ratio_swap: '對邊、鄰邊弄反' },
    stepLabels: { sub: '代入特別角的值', side: '求第三邊', ratio: '照定義寫出來' },
    make: makeWith('trig-acute', (rng) => {
      const type = pick(rng, ['special', 'special', 'other']);
      if (type === 'special') {
        const form = pick(rng, ['sum', 'prod', 'sq']);
        const f1 = pick(rng, ['sin', 'cos', 'tan']), f2 = pick(rng, ['sin', 'cos', 'tan']), A = pick(rng, [30, 45, 60]), B = pick(rng, [30, 45, 60]);
        const c1 = form === 'sq' ? 1 : pick(rng, [1, 1, 2, 3, 4]), c2 = form === 'sum' ? pick(rng, [1, 1, 2]) : 1, sg = pick(rng, ['+', '−']);
        if (A === 45 && B === 45) return null;
        const V = (f, d, sw) => FN[f](sw ? SW[d] : d);
        const calc = (sw) => {
          const a = V(f1, A, sw), b = V(f2, B, sw);
          if (form === 'sum') return add(mul(T(c1), a), mul(T(sg === '+' ? c2 : -c2), b));
          if (form === 'prod') return mul(T(c1), mul(a, b));
          return add(mul(a, a), mul(b, b));
        };
        const num1 = (sw) => { const a = val(V(f1, A, sw)), b = val(V(f2, B, sw)); return form === 'sum' ? c1 * a + (sg === '+' ? c2 : -c2) * b : form === 'prod' ? c1 * a * b : a * a + b * b; };
        const R = calc(false);
        if (!R || Math.abs(num1(false) - num1(true)) < 1e-9) return null;
        const W = (f, d, sw) => txt(V(f, d, sw));
        const cm = (c) => (c > 1 ? `${c} × ` : '');
        const sub = (sw) => (form === 'sum' ? `${cm(c1)}${W(f1, A, sw)} ${sg} ${cm(c2)}${W(f2, B, sw)}`
          : form === 'prod' ? `${cm(c1)}${W(f1, A, sw)} × ${W(f2, B, sw)}` : `(${W(f1, A, sw)})² + (${W(f2, B, sw)})²`);
        const ex = form === 'sum' ? `${CT(c1)}${f1} ${A}° ${sg} ${CT(c2)}${f2} ${B}°` : form === 'prod' ? `${CT(c1)}${f1} ${A}° × ${f2} ${B}°` : `(${f1} ${A}°)² + (${f2} ${B}°)²`;
        const R2 = calc(true);
        const s1 = buildStep({
          key: 'sub', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: 'sin 30° = [frac:1|2]、sin 45° = [frac:√2|2]、sin 60° = [frac:√3|2]；cos 反過來；tan = sin ÷ cos',
          line: [`${ex} =`, { slot: 'u' }, '=', { slot: 'v' }],
          cards: [
            { key: 'uu', text: sub(false) }, { key: 'us', text: sub(true), trap: 'swap' },
            { key: 'vv', text: txt(R) }, R2 && txt(R2) !== txt(R) && { key: 'vs', text: txt(R2), trap: 'swap' },
          ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { u: 'us' }, kind: 'swap', fb: 'sin 30° = [frac:1|2]、sin 60° = [frac:√3|2]；cos 30° = [frac:√3|2]、cos 60° = [frac:1|2]，30° 和 60° 不要記反。' },
            { when: { v: 'vs' }, kind: 'swap', fb: '這是把 30° 和 60° 的值記反後算出來的。' },
          ],
          hints: ['先把每個三角函數換成數值。', `${sub(false)}。`, `= ${txt(R)}。`],
        }, rng);
        return { stem: [ex], task: '計算', params: { type }, answer: { identity: true }, answerText: txt(R), steps: [s1] };
      }

      // other：已知一個三角函數（銳角），求另一個
      let [o, a, h] = pick(rng, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]);
      if (rng() < 0.5) [o, a] = [a, o];
      const [f, g] = shuffle(rng, ['sin', 'cos', 'tan']).slice(0, 2);
      const R = { sin: [o, h], cos: [a, h], tan: [o, a] }, given = R[f], want = R[g];
      const wrong = { sin: [a, h], cos: [o, h], tan: [a, o] }[g];
      let s1;
      if (f === 'tan') {
        s1 = buildStep({
          key: 'side', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: `tan θ = [frac:${o}|${a}]：對邊 ${o}、鄰邊 ${a}，求斜邊`,
          line: ['斜邊 =', { slot: 'u' }, '=', { slot: 'v' }],
          cards: [{ key: 'uu', text: `√(${o}² + ${a}²)` }, { key: 'ux', text: `${o} + ${a}`, trap: 'pyth_add' }, { key: 'vv', text: String(h) }],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [{ when: { u: 'ux' }, kind: 'pyth_add', fb: '畢氏定理：斜邊² = 兩股的平方和，不是兩邊直接相加。' }],
          hints: ['斜邊² = 對邊² + 鄰邊²。', `√(${o}² + ${a}²)。`, `= ${h}。`],
        }, rng);
      } else {
        const k = f === 'sin' ? o : a, other = f === 'sin' ? a : o;
        s1 = buildStep({
          key: 'side', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: `${f} θ = [frac:${k}|${h}]：${f === 'sin' ? '對邊' : '鄰邊'} ${k}、斜邊 ${h}，求另一股`,
          line: ['另一股 =', { slot: 'u' }, '=', { slot: 'v' }],
          cards: [{ key: 'uu', text: `√(${h}² − ${k}²)` }, { key: 'ux', text: `√(${h}² + ${k}²)`, trap: 'pyth_add' }, { key: 'vv', text: String(other) }],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [{ when: { u: 'ux' }, kind: 'pyth_add', fb: '求股要用斜邊² 減掉另一股²。' }],
          hints: ['斜邊² = 兩股的平方和。', `√(${h}² − ${k}²)。`, `= ${other}。`],
        }, rng);
      }
      const DEF = { sin: '對邊 ÷ 斜邊', cos: '鄰邊 ÷ 斜邊', tan: '對邊 ÷ 鄰邊' };
      const s2 = buildStep({
        key: 'ratio', goal: `${g} θ = ${DEF[g]}`,
        line: [`${g} θ =`, { slot: 'v' }],
        cards: [{ key: 'vh', text: `[frac:${o}|${g === 'tan' ? h : a}]`.replace(/^.*$/, (t) => (g === 'cos' ? `[frac:${a}|${o}]` : t)), trap: 'hyp_mix' }, { key: 'vv', text: `[frac:${want[0]}|${want[1]}]` }, { key: 'vx', text: `[frac:${wrong[0]}|${wrong[1]}]`, trap: 'ratio_swap' }],
        accept: [{ v: 'vv' }],
        diagnose: [{ when: { v: 'vh' }, kind: 'hyp_mix', fb: `${g} θ = ${DEF[g]}，看清楚要不要用到斜邊 ${h}。` }, { when: { v: 'vx' }, kind: 'ratio_swap', fb: `${g} θ = ${DEF[g]}，對邊是 ${o}、鄰邊是 ${a}、斜邊是 ${h}。` }],
        hints: [`${g} θ = ${DEF[g]}。`, `對邊 ${o}、鄰邊 ${a}、斜邊 ${h}。`, `${g} θ = [frac:${want[0]}|${want[1]}]。`],
      }, rng);
      return {
        stem: [], story: `θ 是銳角，${f} θ = [frac:${given[0]}|${given[1]}]，求 ${g} θ。`,
        params: { type }, answer: { identity: true, names: { 'sin θ': o / h, 'cos θ': a / h, 'tan θ': o / a } }, answerText: `[frac:${want[0]}|${want[1]}]`, steps: [s1, s2],
      };
    }),
  };

  SB.register(pack);
})();
