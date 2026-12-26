// 內容包：判別式、根與係數的關係（數B 第3冊 2-2）
// ax² + bx + c = 0：D = b² − 4ac（> 0 兩相異實根、= 0 重根、< 0 沒有實根）；α + β = −b ÷ a、αβ = c ÷ a。
// 誘答卡來自「負數平方沒加括號」「−4ac 的正負號錯」「D 的正負判斷錯」「兩根和忘了負號」「兩根積多了負號」「α² + β² 用加 2αβ」。
(function () {
  const { buildStep, makeWith, rnd, pick, nz, num, pn, gcd, fracText, lin } = SB.tools;
  const Q = (n, d) => { const g = gcd(n, d) || 1; n /= g; d /= g; if (d < 0) { n = -n; d = -d; } return d === 1 ? num(n) : fracText(n, d); };
  const JUDGE = { pos: 'D > 0，有兩個相異實根', zero: 'D = 0，有兩個相等實根（重根）', neg: 'D < 0，沒有實根' };
  const ROOTS = { pos: '有兩個相異實根', zero: '有兩個相等實根（重根）', neg: '沒有實根' };

  const pack = {
    id: 'disc-vieta', grade: '數B 第3冊', title: '判別式、根與係數的關係', unit: '2-2 一元二次方程式',
    pitch: '判別式 D = b² − 4ac 看根的情形；兩根和 = −b ÷ a、兩根積 = c ÷ a，不必解出根。',
    kinds: {
      neg_sq: '負數的平方沒加括號', sign_4ac: '−4ac 的正負號錯', cmp: 'D 和 0 的大小比錯', judge: '根的情形判斷錯',
      sum_sign: '兩根和忘了負號', prod_sign: '兩根積多了負號', plus_2ab: 'α² + β² 寫成加 2αβ',
    },
    stepLabels: { D: '算判別式', judge: '判斷根的情形', vieta: '兩根和與兩根積', sq: '代入公式' },
    make: makeWith('disc-vieta', (rng) => {
      const type = pick(rng, ['disc', 'sum', 'sq']);
      if (type === 'disc') {
        const want = pick(rng, ['pos', 'zero', 'neg']);
        const a = rnd(rng, 1, 3), b = nz(rng, -8, 8), c = nz(rng, -6, 6);
        const D = b * b - 4 * a * c;
        if ((want === 'pos') !== (D > 0) || (want === 'zero') !== (D === 0) || (want === 'neg') !== (D < 0)) return null;
        const eq = `${lin([[a, 'x²'], [b, 'x'], [c, '']])} = 0`;
        const e = `${pn(b)}² − 4 × ${a} × ${pn(c)}`;
        const s1 = buildStep({
          key: 'D', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: `D = b² − 4ac，a = ${a}、b = ${num(b)}、c = ${num(c)}`,
          line: ['D =', { slot: 'e' }, '=', { slot: 'v' }],
          cards: [
            { key: 'ee', text: e }, { key: 'es', text: `${pn(b)}² + 4 × ${a} × ${pn(c)}`, trap: 'sign_4ac' },
            { key: 'vv', text: num(D) }, b < 0 && { key: 'vn', text: num(-b * b - 4 * a * c), trap: 'neg_sq' },
          ],
          accept: [{ e: 'ee', v: 'vv' }],
          diagnose: [
            { when: { e: 'es' }, kind: 'sign_4ac', fb: '判別式是 b² 「減」 4ac。' },
            { when: { v: 'vn' }, kind: 'neg_sq', fb: `${pn(b)}² = ${b * b}：負數的平方是正的。` },
          ],
          hints: ['D = b² − 4ac。', `${pn(b)}² = ${b * b}，4 × ${a} × ${pn(c)} = ${num(4 * a * c)}。`, `D = ${num(D)}。`],
        }, rng);
        if (!s1 || s1.cards.length < 3) return null;
        const KS = ['pos', 'zero', 'neg'], CM = { pos: '>', zero: '=', neg: '<' };
        const s2 = buildStep({
          key: 'judge', fallback: '前一格放 >、< 或 =，後一格放判斷的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放 >、< 或 =，後一格放判斷的結果。',
        goal: `D = ${num(D)}：先和 0 比大小，再判斷根的情形`,
          line: ['D', { slot: 's' }, '0，所以', { slot: 'j' }],
          cards: [
            ...KS.map((k) => ({ key: 's' + k, text: CM[k], trap: k === want ? undefined : 'cmp' })),
            ...KS.map((k) => ({ key: 'j' + k, text: ROOTS[k], trap: k === want ? undefined : 'judge' })),
          ],
          accept: [{ s: 's' + want, j: 'j' + want }],
          diagnose: [
            { when: { s: KS.filter((k) => k !== want).map((k) => 's' + k) }, kind: 'cmp', fb: `D = ${num(D)}，${D > 0 ? '比 0 大' : D < 0 ? '比 0 小' : '和 0 一樣大'}。` },
            { when: { j: KS.filter((k) => k !== want).map((k) => 'j' + k) }, kind: 'judge', fb: '公式解裡有 √D：D 是正的有兩個不同的值，是 0 只有一個值，是負的沒有實數。' },
          ],
          hints: ['公式解裡有 √D，想想 D 是正的、0、負的會怎樣。', 'D > 0 兩相異實根，D = 0 重根，D < 0 沒有實根。', `D ${CM[want]} 0，${ROOTS[want]}。`],
        }, rng);
        return { stem: [], story: `判斷方程式 ${eq} 的根的情形。`, params: { type }, answer: { identity: true, names: { D } }, answerText: JUDGE[want], steps: [s1, s2] };
      }

      const a = type === 'sq' ? 1 : rnd(rng, 1, 3), b = nz(rng, -9, 9), c = nz(rng, -9, 9);
      const D = b * b - 4 * a * c;
      if (D <= 0 || Q(-b, a) === Q(c, a) || Q(b, a) === Q(c, a) || Q(-b, a) === Q(-c, a)) return null;
      const r1 = (-b + Math.sqrt(D)) / (2 * a), r2 = (-b - Math.sqrt(D)) / (2 * a);
      const eq = `${lin([[a, 'x²'], [b, 'x'], [c, '']])} = 0`;
      const s1 = buildStep({
        key: 'vieta', fallback: '前一格放兩根的和，後一格放兩根的積。', orderFb: '卡片都選對了，只是位置要換：前一格放兩根的和，後一格放兩根的積。',
        goal: `α + β = −b ÷ a，αβ = c ÷ a（a = ${a}、b = ${num(b)}、c = ${num(c)}）`,
        line: ['α + β =', { slot: 's' }, '，αβ =', { slot: 'p' }],
        cards: [
          { key: 'ss', text: Q(-b, a) }, { key: 'pp', text: Q(c, a) },
          { key: 'sw', text: Q(b, a), trap: 'sum_sign' }, { key: 'pw', text: Q(-c, a), trap: 'prod_sign' },
        ],
        accept: [{ s: 'ss', p: 'pp' }],
        diagnose: [
          { when: { s: 'sw' }, kind: 'sum_sign', fb: `兩根和是 −b ÷ a，要加負號：${Q(-b, a)}。` },
          { when: { p: 'pw' }, kind: 'prod_sign', fb: '兩根積是 c ÷ a，不用加負號。' },
          { when: { s: 'pw' }, kind: 'prod_sign', fb: '兩根和是 −b ÷ a。' },
          { when: { p: 'sw' }, kind: 'sum_sign', fb: '兩根積是 c ÷ a。' },
        ],
        hints: ['兩根和 = −b ÷ a，兩根積 = c ÷ a。', `−b = ${num(-b)}，c = ${num(c)}，a = ${a}。`, `α + β = ${Q(-b, a)}，αβ = ${Q(c, a)}。`],
      }, rng);
      const names = { 'α': r1, 'β': r2 };
      if (type === 'sum') {
        return { stem: [], story: `方程式 ${eq} 的兩根是 α、β，求 α + β 與 αβ。`, params: { type }, answer: { identity: true, names }, answerText: `α + β = ${Q(-b, a)}，αβ = ${Q(c, a)}`, steps: [s1] };
      }
      const S = -b, P = c, V = S * S - 2 * P;
      const s2 = buildStep({
        key: 'sq', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: 'α² + β² = (α + β)² − 2αβ',
        line: ['α² + β² = (α + β)² − 2αβ =', { slot: 'e' }, '=', { slot: 'v' }],
        cards: [
          { key: 'ee', text: `${pn(S)}² − 2 × ${pn(P)}` }, { key: 'ew', text: `${pn(S)}² + 2 × ${pn(P)}`, trap: 'plus_2ab' },
          { key: 'vv', text: num(V) }, { key: 'vw', text: num(S * S + 2 * P), trap: 'plus_2ab' },
        ],
        accept: [{ e: 'ee', v: 'vv' }],
        diagnose: [
          { when: { e: 'ew' }, kind: 'plus_2ab', fb: '(α + β)² = α² + 2αβ + β²，所以 α² + β² 要「減」2αβ。' },
          { when: { v: 'vw' }, kind: 'plus_2ab', fb: `是減 2αβ：${S * S} − ${pn(2 * P)}。` },
        ],
        hints: ['(α + β)² 比 α² + β² 多了 2αβ。', `α + β = ${num(S)}，αβ = ${num(P)}。`, `${pn(S)}² − 2 × ${pn(P)} = ${num(V)}。`],
      }, rng);
      return { stem: [], story: `方程式 ${eq} 的兩根是 α、β，求 α² + β² 的值。`, params: { type }, answer: { identity: true, names }, answerText: `α² + β² = ${num(V)}`, steps: [s1, s2] };
    }),
  };

  SB.register(pack);
})();
