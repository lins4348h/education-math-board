// 內容包：任意角的三角函數（數B 第2冊 1-3）
// 先減掉整圈化成 0°～360°；再看象限決定正負（第一象限全正、二 sin 正、三 tan 正、四 cos 正），用參考角求值。
// 誘答卡來自「參考角減錯」「正負號錯」「30° 和 60° 的值記反」「減的圈數不對」。
(function () {
  const { buildStep, makeWith, rnd, pick, num } = SB.tools;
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
  const SG = { 1: { sin: 1, cos: 1, tan: 1 }, 2: { sin: 1, cos: -1, tan: -1 }, 3: { sin: -1, cos: -1, tan: 1 }, 4: { sin: -1, cos: 1, tan: -1 } };
  const quad = (t) => (t < 90 ? 1 : t < 180 ? 2 : t < 270 ? 3 : 4);
  const refOf = (t) => [t, 180 - t, t - 180, 360 - t][quad(t) - 1];
  const sv = (f, t) => { const s = SG[quad(t)][f]; return s < 0 ? mul(T(-1), FN[f](refOf(t))) : FN[f](refOf(t)); };
  const SW = { 30: 60, 60: 30, 45: 45 };

  const pack = {
    id: 'trig-any', grade: '數B 第2冊', title: '任意角的三角函數', unit: '1-3 任意角的三角函數',
    pitch: '先化成 0°～360°，再看象限決定正負：一全、二 sin、三 tan、四 cos 是正的；數值用參考角（和 x 軸的夾角）。',
    kinds: { fn_swap: '函數名稱換錯', ref_wrong: '參考角算錯', sign: '正負號錯', swap: '30° 和 60° 的值記反', not_min: '減的圈數不對' },
    stepLabels: { ref: '參考角', sign: '決定正負', val: '求值', cot: '化成 0°～360°' },
    make: makeWith('trig-any', (rng) => {
      const type = pick(rng, ['ref', 'ref', 'cot']);
      const f = pick(rng, ['sin', 'cos', 'tan']);
      if (type === 'ref') {
        const q = pick(rng, [2, 3, 4]), r = pick(rng, [30, 45, 60]), t = [0, 0, 180 - r, 180 + r, 360 - r][q], s = SG[q][f];
        const E = { 2: [`180° − ${t}°`, `${t}° − 180°`], 3: [`${t}° − 180°`, `180° − ${t}°`], 4: [`360° − ${t}°`, `${t}° − 180°`] }[q];
        const s1 = buildStep({
          key: 'ref', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: `${t}° 在第${'一二三四'[q - 1]}象限；參考角是它和 x 軸的夾角`,
          line: [{ slot: 'e' }, '=', { slot: 'r' }],
          cards: [{ key: 'ee', text: E[0] }, { key: 'ex', text: E[1], trap: 'ref_wrong' }, { key: 'rr', text: `${r}°` }],
          accept: [{ e: 'ee', r: 'rr' }],
          diagnose: [{ when: { e: 'ex' }, kind: 'ref_wrong', fb: `參考角要是 0°～90° 的正角，第${'一二三四'[q - 1]}象限用 ${E[0]}。` }],
          hints: [`${t}° 在第${'一二三四'[q - 1]}象限。`, `和 x 軸的夾角：${E[0]}。`, `參考角 ${r}°。`],
        }, rng);
        const P = (sg) => `${sg < 0 ? '−' : ''}${f} ${r}°`;
        const s2 = buildStep({
          key: 'sign', goal: '一全、二 sin、三 tan、四 cos 是正的',
          line: [`${f} ${t}° =`, { slot: 'g' }],
          cards: [(r !== 45 || f === 'tan') && { key: 'gf', text: `${s < 0 ? '−' : ''}${f === 'sin' ? 'cos' : 'sin'} ${r}°`, trap: 'fn_swap' }, { key: 'gg', text: P(s) }, { key: 'gx', text: P(-s), trap: 'sign' }],
          accept: [{ g: 'gg' }],
          diagnose: [{ when: { g: 'gf' }, kind: 'fn_swap', fb: `換成參考角時，函數名稱不變，還是 ${f}。` }, { when: { g: 'gx' }, kind: 'sign', fb: `第${'一二三四'[q - 1]}象限的 ${f} 是${s > 0 ? '正' : '負'}的。` }],
          hints: ['一全、二 sin、三 tan、四 cos。', `第${'一二三四'[q - 1]}象限，${f} 是${s > 0 ? '正' : '負'}的。`, `${P(s)}。`],
        }, rng);
        const V = sv(f, t), Vx = r === 45 ? mul(T(-1), V) : (s < 0 ? mul(T(-1), FN[f](SW[r])) : FN[f](SW[r]));
        const s3 = buildStep({
          key: 'val', goal: '代入特別角的值',
          line: [`${P(s)} =`, { slot: 'v' }],
          cards: [{ key: 'vz', text: r === 45 ? txt(mul(T(s), f === 'tan' ? T(1, 2, 2) : T(1))) : txt(mul(T(-1), V)), trap: r === 45 ? 'swap' : 'sign' }, { key: 'vv', text: txt(V) }, { key: 'vx', text: txt(Vx), trap: r === 45 ? 'sign' : 'swap' }],
          accept: [{ v: 'vv' }],
          diagnose: [{ when: { v: 'vz' }, kind: r === 45 ? 'swap' : 'sign', fb: r === 45 ? '45° 的值記錯了：sin、cos 是 [frac:√2|2]，tan 是 1。' : '前面的正負號要保留。' }, { when: { v: 'vx' }, kind: r === 45 ? 'sign' : 'swap', fb: r === 45 ? '前面的正負號要保留。' : '30° 和 60° 的值不要記反。' }],
          hints: [`${f} ${r}° = ${txt(FN[f](r))}。`, `前面是${s > 0 ? '正' : '負'}號。`, `= ${txt(V)}。`],
        }, rng);
        return { stem: [`${f} ${t}°`], task: '計算', params: { type }, answer: { identity: true }, answerText: txt(V), steps: [s1, s2, s3] };
      }
      const base = pick(rng, [30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330]), k = rnd(rng, 1, 3), t = base + 360 * k;
      if (f === 'tan' && (base === 90 || base === 270)) return null;
      const kx = k >= 2 ? k - 1 : k + 1;
      const s1 = buildStep({
        key: 'cot', fallback: '前一格放圈數，後一格放算出來的角度。', orderFb: '卡片都選對了，只是位置要換：前一格放圈數，後一格放算出來的角度。',
        goal: '減掉整圈，化成 0°～360° 的同界角',
        line: [`${t}° − 360° ×`, { slot: 'k' }, '=', { slot: 'b' }],
        cards: [{ key: 'kk', text: String(k) }, { key: 'kx', text: String(kx), trap: 'not_min' }, { key: 'bb', text: `${base}°` }],
        accept: [{ k: 'kk', b: 'bb' }],
        diagnose: [{ when: { k: 'kx' }, kind: 'not_min', fb: `減 ${kx} 圈得到 ${num(t - 360 * kx)}°，不在 0°～360° 之間。` }],
        hints: [`${t} ÷ 360 大約是幾圈？`, `減 ${k} 圈。`, `${t}° − ${360 * k}° = ${base}°。`],
      }, rng);
      const V = sv(f, base), Vx = mul(T(-1), V);
      const s2 = buildStep({
        key: 'val', goal: `同界角的三角函數值一樣；${base}° 在第${'一二三四'[quad(base) - 1]}象限，參考角 ${refOf(base)}°`,
        line: [`${f} ${t}° = ${f} ${base}° =`, { slot: 'v' }],
        cards: [{ key: 'vz', text: txt(mul(T(val(V) > 0 ? 1 : -1), refOf(base) === 45 ? (f === 'tan' ? T(1, 2, 2) : T(1)) : FN[f](90 - refOf(base)))), trap: 'swap' }, { key: 'vv', text: txt(V) }, { key: 'vx', text: txt(Vx), trap: 'sign' }],
        accept: [{ v: 'vv' }],
        diagnose: [{ when: { v: 'vz' }, kind: 'swap', fb: `參考角是 ${refOf(base)}°，特別角的值記錯了。` }, { when: { v: 'vx' }, kind: 'sign', fb: `第${'一二三四'[quad(base) - 1]}象限的 ${f} 是${val(V) > 0 ? '正' : '負'}的。` }],
        hints: ['一全、二 sin、三 tan、四 cos。', `參考角 ${refOf(base)}°，${f} ${refOf(base)}° = ${txt(FN[f](refOf(base)))}。`, `= ${txt(V)}。`],
      }, rng);
      return { stem: [`${f} ${t}°`], task: '計算', params: { type }, answer: { identity: true }, answerText: txt(V), steps: [s1, s2] };
    }),
  };

  SB.register(pack);
})();
