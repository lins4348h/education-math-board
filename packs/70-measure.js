// 內容包：三角測量（數B 第2冊 2-2）
// 仰角：高 = 水平距離 × tan θ；俯角：水平距離 = 高 ÷ tan θ。
// 誘答卡來自「用了 sin（該用 tan）」「乘、除弄反」。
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

  const pack = {
    id: 'measure', grade: '數B 第2冊', title: '三角測量', unit: '2-2 三角測量',
    pitch: '畫出直角三角形：高是對邊、水平距離是鄰邊，所以用 tan；仰角求高用乘的，俯角求距離用除的。',
    kinds: { wrong_fn: '三角函數選錯（高和水平距離要用 tan）', inverse: '乘、除弄反' },
    stepLabels: { rel: '選三角函數', calc: '列式計算' },
    make: makeWith('measure', (rng) => {
      const type = pick(rng, ['elev', 'dep']);
      const t = pick(rng, [30, 45, 60]);
      if (type === 'elev') {
        const d = rnd(rng, 2, 12) * 5 * (t === 30 ? 3 : 1), H = mul(T(d), TAN(t)), Hs = mul(T(d), SIN(t)), Hi = mul(T(d), inv(TAN(t)));
        const s1 = buildStep({
          key: 'calc', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: `由 [frac:高|水平距離] = tan ${t}° 求高：要乘還是要除？`,
          line: ['高 =', { slot: 'u' }, '=', { slot: 'v' }],
          cards: [
            { key: 'uu', text: `${d} × tan ${t}°` }, { key: 'us', text: `${d} × sin ${t}°`, trap: 'wrong_fn' },
            t !== 45 && { key: 'ui', text: `[frac:${d}|tan ${t}°]`, trap: 'inverse' },
            { key: 'vv', text: txt(H) }, t === 45 && { key: 'vs', text: txt(Hs), trap: 'wrong_fn' }, t !== 45 && { key: 'vi', text: txt(Hi), trap: 'inverse' },
          ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { u: 'us' }, kind: 'wrong_fn', fb: '高是對邊、水平距離是鄰邊，對邊 ÷ 鄰邊是 tan。' },
            { when: { u: 'ui' }, kind: 'inverse', fb: '高 = 水平距離 × tan θ，是乘不是除。' },
            { when: { v: 'vs' }, kind: 'wrong_fn', fb: `要用 tan ${t}° = ${txt(TAN(t))}。` },
            { when: { v: 'vi' }, kind: 'inverse', fb: `是 ${d} 乘 tan ${t}°。` },
          ],
          hints: ['兩邊同乘水平距離，左邊就剩下高。', `高 = ${d} × tan ${t}°，tan ${t}° = ${txt(TAN(t))}。`, `= ${txt(H)}。`],
        }, rng);
        return { stem: [], story: `站在離大樓底部 ${d} 公尺的地方，看大樓頂端的仰角是 ${t}°（不計身高），大樓高幾公尺？`, params: { type }, answer: { identity: true }, answerText: `${txt(H)} 公尺`, steps: [rel(rng, t, false), s1] };
      }
      const h = rnd(rng, 2, 12) * 5 * (t === 60 ? 3 : 1), D = mul(T(h), inv(TAN(t))), Dm = mul(T(h), TAN(t)), Ds = mul(T(h), inv(SIN(t)));
      const s1 = buildStep({
        key: 'calc', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: `由 [frac:高|水平距離] = tan ${t}° 求水平距離：要乘還是要除？`,
        line: ['水平距離 =', { slot: 'u' }, '=', { slot: 'v' }],
        cards: [
          { key: 'uu', text: `[frac:${h}|tan ${t}°]` }, t !== 45 && { key: 'um', text: `${h} × tan ${t}°`, trap: 'inverse' },
          { key: 'us', text: `[frac:${h}|sin ${t}°]`, trap: 'wrong_fn' },
          { key: 'vv', text: txt(D) }, t !== 45 && { key: 'vm', text: txt(Dm), trap: 'inverse' }, t === 45 && { key: 'vs', text: txt(Ds), trap: 'wrong_fn' },
        ],
        accept: [{ u: 'uu', v: 'vv' }],
        diagnose: [
          { when: { u: 'um' }, kind: 'inverse', fb: '要求的是鄰邊：鄰邊 = 對邊 ÷ tan θ。' },
          { when: { u: 'us' }, kind: 'wrong_fn', fb: '高和水平距離是對邊和鄰邊，用 tan。' },
          { when: { v: 'vm' }, kind: 'inverse', fb: `是 ${h} 除以 tan ${t}°。` },
          { when: { v: 'vs' }, kind: 'wrong_fn', fb: `要用 tan ${t}° = ${txt(TAN(t))}。` },
        ],
        hints: [`高 ÷ 水平距離 = tan ${t}°，所以 水平距離 = 高 ÷ tan ${t}°。`, `水平距離 = ${h} ÷ tan ${t}°，tan ${t}° = ${txt(TAN(t))}。`, `= ${txt(D)}。`],
      }, rng);
      return { stem: [], story: `從高 ${h} 公尺的塔頂，看地面上一輛車的俯角是 ${t}°，車子離塔底的水平距離是幾公尺？`, params: { type }, answer: { identity: true }, answerText: `${txt(D)} 公尺`, steps: [rel(rng, t, true), s1] };
    }),
  };

  // 第一步：高和水平距離相除，是哪一個三角函數
  function rel(rng, t, dep) {
    return buildStep({
      key: 'rel', goal: `${dep ? '俯角和地面那個角一樣大。' : ''}高是對邊、水平距離是鄰邊，相除是哪一個三角函數？`,
      line: ['[frac:高|水平距離] =', { slot: 'f' }],
      cards: ['tan', 'sin', 'cos'].map((n) => ({ key: n, text: `${n} ${t}°`, trap: n === 'tan' ? undefined : 'wrong_fn' })),
      accept: [{ f: 'tan' }],
      diagnose: [
        { when: { f: 'sin' }, kind: 'wrong_fn', fb: 'sin 是對邊 ÷ 斜邊；水平距離是鄰邊，不是斜邊。' },
        { when: { f: 'cos' }, kind: 'wrong_fn', fb: 'cos 是鄰邊 ÷ 斜邊；高是對邊，不是鄰邊。' },
      ],
      hints: ['畫出直角三角形，標出角、高、水平距離。', 'sin = 對邊 ÷ 斜邊，cos = 鄰邊 ÷ 斜邊，tan = 對邊 ÷ 鄰邊。', `是 tan ${t}°。`],
    }, rng);
  }

  SB.register(pack);
})();
