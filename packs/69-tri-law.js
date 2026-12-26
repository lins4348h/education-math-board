// 內容包：正弦定理、餘弦定理、三角形面積（數B 第2冊 2-1）
// 面積 = [frac:1|2]ab sin C；[frac:a|sin A] = [frac:b|sin B]；c² = a² + b² − 2ab cos C；cos C = [frac:a² + b² − c²|2ab]。
// 誘答卡來自「面積忘了乘 1/2」「用 cos 算面積」「正弦定理的角放錯」「餘弦定理漏了 − 2ab cos C」「忘了開根號」「cos 的正負號錯」。
(function () {
  const { buildStep, makeWith, rnd, pick } = SB.tools;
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
  const RT = (N) => txt(T(1, 1, N)); // √N 化簡

  const pack = {
    id: 'tri-law', grade: '數B 第2冊', title: '正弦定理、餘弦定理、面積', unit: '2-1 正弦定理與餘弦定理',
    pitch: '兩邊夾一角：面積 = 1/2 × a × b × sin C、第三邊用餘弦定理；兩角一邊用正弦定理；三邊求角用 cos C = (a² + b² − c²) ÷ 2ab。',
    kinds: { angle_mix: '特別角的值記錯', no_half: '面積忘了乘 1/2', use_cos: '面積用了 cos', angle_swap: '正弦定理的角放錯', no_cos: '餘弦定理漏了 − 2ab cos C', no_root: '忘了開根號', side_swap: '餘弦定理的對邊放錯', sign: 'cos 的正負號錯' },
    stepLabels: { area: '面積公式', sine: '正弦定理', cos2: '餘弦定理', root: '開根號', cosC: '求 cos C', ang: '求角' },
    make: makeWith('tri-law', (rng) => {
      const type = pick(rng, ['area', 'sine', 'cos3', 'cosA']);
      const one = () => {
      if (type === 'area') {
        const a = rnd(rng, 2, 12), b = rnd(rng, 2, 12), C = pick(rng, [30, 45, 60, 90, 120, 135, 150]);
        const A = mul(T(a * b, 2), SIN(C)), A2 = mul(T(a * b), SIN(C));
        const s1 = buildStep({
          key: 'area', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: '兩邊夾一角：面積 = [frac:1|2] × 兩邊 × 夾角的 sin',
          line: ['面積 =', { slot: 'u' }, '=', { slot: 'v' }],
          cards: [
            { key: 'uu', text: `[frac:1|2] × ${a} × ${b} × sin ${C}°` }, { key: 'un', text: `${a} × ${b} × sin ${C}°`, trap: 'no_half' },
            C !== 45 && C !== 135 && C !== 90 && { key: 'uc', text: `[frac:1|2] × ${a} × ${b} × cos ${C}°`, trap: 'use_cos' },
            { key: 'vv', text: txt(A) }, { key: 'vn', text: txt(A2), trap: 'no_half' },
          ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { u: 'un' }, kind: 'no_half', fb: '三角形面積要乘 [frac:1|2]。' },
            { when: { u: 'uc' }, kind: 'use_cos', fb: '面積公式用的是 sin（高 = 邊 × sin C）。' },
            { when: { v: 'vn' }, kind: 'no_half', fb: '還要乘 [frac:1|2]。' },
          ],
          hints: ['面積 = [frac:1|2]ab sin C。', `sin ${C}° = ${txt(SIN(C))}。`, `= ${txt(A)}。`],
        }, rng);
        return { stem: [], story: `△ABC 中，BC = ${a}、AC = ${b}、∠C = ${C}°，求面積。`, params: { type }, answer: { identity: true }, answerText: txt(A), steps: [s1] };
      }
      if (type === 'sine') {
        const A = pick(rng, [30, 45, 60, 90, 120, 135]), B = pick(rng, [30, 45, 60, 90, 120, 135]), a = rnd(rng, 2, 12);
        if (A === B || A + B >= 180) return null;
        const b = mul(T(a), mul(SIN(B), inv(SIN(A)))), bx = mul(T(a), mul(SIN(A), inv(SIN(B))));
        const s1 = buildStep({
          key: 'sine', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: '正弦定理：邊 ÷ 對角的 sin 都一樣；BC 對 ∠A、AC 對 ∠B',
          line: ['AC =', { slot: 'u' }, '=', { slot: 'v' }],
          cards: [
            { key: 'uu', text: `[frac:${a} × sin ${B}°|sin ${A}°]` }, { key: 'ux', text: `[frac:${a} × sin ${A}°|sin ${B}°]`, trap: 'angle_swap' },
            { key: 'vv', text: txt(b) }, { key: 'vx', text: txt(bx), trap: 'angle_swap' },
          ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { u: 'ux' }, kind: 'angle_swap', fb: `[frac:BC|sin A] = [frac:AC|sin B]，所以 AC = [frac:BC × sin B|sin A]。` },
            { when: { v: 'vx' }, kind: 'angle_swap', fb: 'sin A 在分母、sin B 在分子。' },
          ],
          hints: ['[frac:BC|sin A] = [frac:AC|sin B]。', `AC = [frac:${a} × sin ${B}°|sin ${A}°]。`, `= ${txt(b)}。`],
        }, rng);
        return { stem: [], story: `△ABC 中，∠A = ${A}°、∠B = ${B}°、BC = ${a}，求 AC。`, params: { type }, answer: { identity: true }, answerText: `AC = ${txt(b)}`, steps: [s1] };
      }
      if (type === 'cos3') {
        const a = rnd(rng, 2, 9), b = rnd(rng, 2, 9), C = pick(rng, [60, 120, 90]);
        const N = a * a + b * b + (C === 60 ? -a * b : C === 120 ? a * b : 0), M = a * a + b * b;
        const s1 = buildStep({
          key: 'cos2', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: `餘弦定理：AB² = BC² + AC² − 2 × BC × AC × cos C；cos ${C}° = ${txt(COS(C))}`,
          line: ['AB² =', { slot: 'u' }, '=', { slot: 'v' }],
          cards: [
            { key: 'uu', text: `${a}² + ${b}² − 2 × ${a} × ${b} × cos ${C}°` },
            C !== 90 && { key: 'un', text: `${a}² + ${b}²`, trap: 'no_cos' },
            { key: 'vv', text: String(N) }, C !== 90 && { key: 'vn', text: String(M), trap: 'no_cos' },
            C === 120 && { key: 'vs', text: String(M - a * b), trap: 'sign' },
          ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { u: 'un' }, kind: 'no_cos', fb: '不是直角三角形，還要減 2ab cos C。' },
            { when: { v: 'vn' }, kind: 'no_cos', fb: `還要減 2 × ${a} × ${b} × cos ${C}°。` },
            { when: { v: 'vs' }, kind: 'sign', fb: 'cos 120° = −[frac:1|2]，減一個負的變成加。' },
          ],
          hints: ['c² = a² + b² − 2ab cos C。', `cos ${C}° = ${txt(COS(C))}。`, `= ${N}。`],
        }, rng);
        if (!s1 || s1.cards.length < 3) return null;
        // 開根號：能化簡就化簡；不能化簡也要做到 AB = √N（題目問的是 AB，不是 AB²）
        const r = T(1, 1, N), simp = txt(r) !== `√${N}`, [ro, ri] = SQF(N);
        const s2 = buildStep({
          key: 'root', goal: simp ? '開根號，化成最簡根式' : '題目求的是 AB，還要開根號',
          line: simp ? [`AB = √${N} =`, { slot: 'v' }] : ['AB =', { slot: 'v' }],
          cards: [
            { key: 'vv', text: txt(r) }, { key: 'vn', text: String(N), trap: 'no_root' },
            simp && ri > 1 && { key: 'vk', text: `${ro * ro}√${ri}`, trap: 'no_root' },
            !simp && C !== 90 && { key: 'vm', text: `√${M}`, trap: 'no_cos' },
          ],
          accept: [{ v: 'vv' }],
          diagnose: [
            { when: { v: 'vn' }, kind: 'no_root', fb: `${N} 是 AB²，還要開根號。` },
            { when: { v: 'vk' }, kind: 'no_root', fb: `√${ro * ro} = ${ro}，拿到根號外面是 ${ro}，不是 ${ro * ro}。` },
            { when: { v: 'vm' }, kind: 'no_cos', fb: `上一步算出 AB² = ${N}，不是 ${M}。` },
          ],
          hints: ['AB = √AB²。', `AB² = ${N}。`, `AB = ${txt(r)}。`],
        }, rng);
        if (!s2) return null;
        const steps = [s1, s2];
        return { stem: [], story: `△ABC 中，BC = ${a}、AC = ${b}、∠C = ${C}°，求 AB。`, params: { type }, answer: { identity: true, names: { AB: Math.sqrt(N) } }, answerText: `AB = ${RT(N)}`, steps };
      }
      // cosA：已知三邊求角
      const C = pick(rng, [60, 120]), a = rnd(rng, 2, 16), b = rnd(rng, 2, 16), N = a * a + b * b + (C === 60 ? -a * b : a * b), c = Math.round(Math.sqrt(N));
      if (c * c !== N || a === b || c === a || c === b) return null;
      const cx = (a * a + c * c - b * b) / (2 * a * c);
      const s1 = buildStep({
        key: 'cosC', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: '三邊求角：cos C = [frac:a² + b² − c²|2ab]，c 是 ∠C 的對邊',
        line: ['cos C =', { slot: 'u' }, '=', { slot: 'v' }],
        cards: [
          { key: 'uu', text: `[frac:${a}² + ${b}² − ${c}²|2 × ${a} × ${b}]` },
          Math.abs(cx - (C === 60 ? 0.5 : -0.5)) > 1e-9 && { key: 'ux', text: `[frac:${a}² + ${c}² − ${b}²|2 × ${a} × ${c}]`, trap: 'side_swap' },
          { key: 'vv', text: C === 60 ? '[frac:1|2]' : '−[frac:1|2]' }, { key: 'vs', text: C === 60 ? '−[frac:1|2]' : '[frac:1|2]', trap: 'sign' },
        ],
        accept: [{ u: 'uu', v: 'vv' }],
        diagnose: [
          { when: { u: 'ux' }, kind: 'side_swap', fb: `∠C 的對邊是 AB = ${c}，分子要減的是 ${c}²。` },
          { when: { v: 'vs' }, kind: 'sign', fb: '分子算出來的正負號要保留。' },
        ],
        hints: ['cos C = [frac:a² + b² − c²|2ab]。', `[frac:${a * a} + ${b * b} − ${c * c}|${2 * a * b}]。`, `= ${C === 60 ? '[frac:1|2]' : '−[frac:1|2]'}。`],
      }, rng);
      const s2 = buildStep({
        key: 'ang', goal: 'cos 是正的是銳角、負的是鈍角',
        line: ['所以 ∠C =', { slot: 'v' }],
        cards: [{ key: 'vm', text: `${C === 60 ? 30 : 150}°`, trap: 'angle_mix' }, { key: 'vv', text: `${C}°` }, { key: 'vx', text: `${180 - C}°`, trap: 'sign' }],
        accept: [{ v: 'vv' }],
        diagnose: [{ when: { v: 'vm' }, kind: 'angle_mix', fb: 'cos 30° = [frac:√3|2]；[frac:1|2] 是 60° 的值。' }, { when: { v: 'vx' }, kind: 'sign', fb: `cos ${180 - C}° = ${C === 60 ? '−' : ''}[frac:1|2]，跟算出來的不一樣。` }],
        hints: ['cos 60° = [frac:1|2]、cos 120° = −[frac:1|2]。', `cos C = ${C === 60 ? '' : '−'}[frac:1|2]。`, `∠C = ${C}°。`],
      }, rng);
      return { stem: [], story: `△ABC 中，BC = ${a}、AC = ${b}、AB = ${c}，求 ∠C。`, params: { type }, answer: { identity: true }, answerText: `∠C = ${C}°`, steps: [s1, s2] };
      };
      // 先決定題型，數字不合時只重抽數字，每種題型才都抽得到
      for (let i = 0; i < 3000; i++) { const p = one(); if (p && p.steps.every(Boolean)) return p; }
      return null;
    }),
  };

  SB.register(pack);
})();
