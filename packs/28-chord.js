// 內容包：弦心距與切線長（圓 + 畢氏定理求長度）
// 題型一：半徑、弦長 → 弦心距；題型二：半徑、弦心距 → 弦長；題型三：圓外一點到圓心的距離、半徑 → 切線長。
// 誘答卡來自「斜邊找錯」「弦長沒有除以 2」「平方相加（應該相減）」「先減再平方」「沒有開根號」「開根號當成除以 2」「半弦忘了乘 2」。
(function () {
  const { buildStep, makeWith, pick } = SB.tools;
  const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [15, 20, 25], [7, 24, 25], [10, 24, 26], [20, 21, 29]];
  const svg = (label, body) => `<svg viewBox="0 0 240 190" role="img" aria-label="${label}" font-size="15" font-family="inherit" fill="currentColor">${body}</svg>`;
  const P = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`;
  const txt = (x, y, s) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}">${s}</text>`;
  const seg = (a, b, extra = '') => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="currentColor" stroke-width="2" ${extra}/>`;

  function chordFig(r, d) {
    const O = [120, 88], R = 74, dy = (R * d) / r, hx = Math.sqrt(R * R - dy * dy);
    const A = [O[0] - hx, O[1] + dy], B = [O[0] + hx, O[1] + dy], M = [O[0], O[1] + dy];
    return svg('圓 O，弦 AB，M 是 AB 的中點，OM 垂直 AB',
      `<circle cx="${O[0]}" cy="${O[1]}" r="${R}" fill="none" stroke="currentColor" stroke-width="2"/>`
      + seg(A, B) + seg(O, A, 'stroke="#2f55d4"') + seg(O, M, 'stroke-dasharray="5 4"')
      + `<polyline points="${P(M[0] + 9, M[1])} ${P(M[0] + 9, M[1] - 9)} ${P(M[0], M[1] - 9)}" fill="none" stroke="currentColor" stroke-width="1.5"/>`
      + `<circle cx="${O[0]}" cy="${O[1]}" r="3"/>` + txt(O[0] + 5, O[1] - 5, 'O') + txt(A[0] - 16, A[1] + 6, 'A') + txt(B[0] + 4, B[1] + 6, 'B') + txt(M[0] - 5, M[1] + 18, 'M'));
  }
  function tangentFig(r, c) {
    const O = [62, 100], L = 150, R = (L * r) / c, th = Math.acos(r / c);
    const Pp = [O[0] + L, O[1]], T = [O[0] + R * Math.cos(th), O[1] - R * Math.sin(th)];
    return svg('圓 O，圓外一點 P，PT 切圓於 T',
      `<circle cx="${O[0]}" cy="${O[1]}" r="${R.toFixed(1)}" fill="none" stroke="currentColor" stroke-width="2"/>`
      + seg(O, Pp) + seg(O, T, 'stroke="#2f55d4"') + seg(T, Pp)
      + `<circle cx="${O[0]}" cy="${O[1]}" r="3"/>` + txt(O[0] - 6, O[1] + 18, 'O') + txt(Pp[0] + 4, Pp[1] + 5, 'P') + txt(T[0] - 4, T[1] - 7, 'T'));
  }

  const pack = {
    id: 'chord', grade: '九上', title: '弦心距與切線長', unit: '圓（點、直線與圓）',
    pitch: '弦心距垂直平分弦、切線垂直半徑，都會出現直角三角形：先找斜邊，再用畢氏定理。',
    kinds: { double_sq: '兩倍算成平方',
      hyp_wrong: '直角三角形的斜邊找錯', no_half: '弦長沒有除以 2', pyth_add: '平方相加（應該是斜邊² − 股²）',
      sub_square: '先相減再平方', no_sqrt: '沒有開根號', half_not_root: '開根號當成除以 2', no_double: '半弦忘了乘 2',
    },
    stepLabels: { hyp: '找斜邊', half: '弦長的一半', pyth: '畢氏定理', root: '開根號', double: '算出弦長' },
    make: makeWith('chord', (rng) => {
      const [u, v, c] = pick(rng, TRIPLES);
      const [a, b] = rng() < 0.5 ? [u, v] : [v, u]; // a：已知的股，b：要求的股
      const type = pick(rng, ['dist', 'len', 'tan']);
      const pyth = (label, H, L) => buildStep({
        key: 'pyth', goal: '畢氏定理：股² = 斜邊² − 另一股²',
        line: [`${label} = ${H}² − ${L}² =`, { slot: 's' }],
        cards: [
          { key: 'ss', text: String(H * H - L * L) }, { key: 'sa', text: String(H * H + L * L), trap: 'pyth_add' },
          (H - L) ** 2 !== H * H - L * L && { key: 'sq', text: String((H - L) ** 2), trap: 'sub_square' },
        ],
        accept: [{ s: 'ss' }],
        diagnose: [
          { when: { s: 'sa' }, kind: 'pyth_add', fb: `要求的是股，不是斜邊：用斜邊² 減另一股²，${H * H} − ${L * L}。` },
          { when: { s: 'sq' }, kind: 'sub_square', fb: `是先平方再相減：${H}² − ${L}² = ${H * H} − ${L * L}，不是 (${H} − ${L})²。` },
        ],
        hints: [`斜邊是 ${H}。`, `${H}² = ${H * H}，${L}² = ${L * L}。`, `${H * H} − ${L * L} = ${H * H - L * L}。`],
      }, rng);
      const root = (label, S, ans) => buildStep({
        key: 'root', goal: `哪一個正數的平方是 ${S}？`,
        line: [`${label} = √${S} =`, { slot: 'r' }],
        cards: [
          { key: 'rr', text: String(ans) }, { key: 'rs', text: String(S), trap: 'no_sqrt' },
          S % 2 === 0 && S / 2 !== ans && { key: 'rh', text: String(S / 2), trap: 'half_not_root' },
        ],
        accept: [{ r: 'rr' }],
        diagnose: [
          { when: { r: 'rs' }, kind: 'no_sqrt', fb: `${S} 是平方，還要開根號：${ans}² = ${S}。` },
          { when: { r: 'rh' }, kind: 'half_not_root', fb: `開根號不是除以 2：要找「自己乘自己 = ${S}」的數。` },
        ],
        hints: [`哪個數乘自己會是 ${S}？`, `試試看 ${ans - 1}、${ans}、${ans + 1}。`, `${ans} × ${ans} = ${S}。`],
      }, rng);
      const hyp = (cards, ok, fbs, why) => buildStep({
        key: 'hyp', goal: `${why}，所以是直角三角形。斜邊是哪一條？`,
        line: ['斜邊是', { slot: 'h' }],
        cards: cards.map((t, i) => ({ key: `h${i}`, text: t, trap: i === ok ? undefined : 'hyp_wrong' })),
        accept: [{ h: `h${ok}` }],
        diagnose: cards.map((t, i) => i !== ok && { when: { h: `h${i}` }, kind: 'hyp_wrong', fb: fbs }).filter(Boolean),
        hints: ['斜邊是直角對面的那一條。', '直角在哪個點？', `斜邊是 ${cards[ok]}。`],
      }, rng);

      if (type === 'dist') {
        const steps = [
          hyp(['OA（半徑）', 'OM（弦心距）', 'AM（弦長的一半）'], 0, '直角在 M，斜邊是直角對面的 OA，也就是半徑。', 'OM 垂直 AB'),
          buildStep({
            key: 'half', goal: '弦心距垂直平分弦：AM 是弦長的一半',
            line: [`AM = ${2 * a} ÷ 2 =`, { slot: 'h' }],
            cards: [{ key: 'h4', text: String(4 * a), trap: 'no_half' }, { key: 'hh', text: String(a) }, { key: 'hw', text: String(2 * a), trap: 'no_half' }],
            accept: [{ h: 'hh' }],
            diagnose: [{ when: { h: 'h4' }, kind: 'no_half', fb: `一半是除以 2，不是乘 2：${2 * a} ÷ 2 = ${a}。` }, { when: { h: 'hw' }, kind: 'no_half', fb: `M 是 AB 的中點，AM 只有弦長的一半：${2 * a} ÷ 2 = ${a}。` }],
            hints: ['OM 垂直平分 AB。', 'AM 是 AB 的一半。', `AM = ${a}。`],
          }, rng),
          pyth('OM²', c, a), root('OM', b * b, b),
        ];
        return { stem: [], fig: chordFig(c, b), story: `如圖，圓 O 的半徑是 ${c}，弦 AB 長 ${2 * a}，OM ⊥ AB。求弦心距 OM。`, params: { a, b, c, type }, answer: { identity: true }, answerText: `OM = ${b}`, steps };
      }
      if (type === 'len') {
        const steps = [
          hyp(['OA（半徑）', 'OM（弦心距）', 'AM（弦長的一半）'], 0, '直角在 M，斜邊是直角對面的 OA，也就是半徑。', 'OM 垂直 AB'),
          pyth('AM²', c, a), root('AM', b * b, b),
          buildStep({
            key: 'double', goal: 'M 是 AB 的中點，AB = AM × 2',
            line: [`AB = ${b} × 2 =`, { slot: 'l' }],
            cards: [b !== 2 && { key: 'l2', text: String(b * b), trap: 'double_sq' }, { key: 'll', text: String(2 * b) }, { key: 'lw', text: String(b), trap: 'no_double' }],
            accept: [{ l: 'll' }],
            diagnose: [{ when: { l: 'l2' }, kind: 'double_sq', fb: `${b} × 2 是兩倍，不是 ${b} 的平方。` }, { when: { l: 'lw' }, kind: 'no_double', fb: `算出來的 ${b} 是 AM，只有半條弦：AB = ${b} × 2。` }],
            hints: ['剛剛算的是 AM。', 'AB 是 AM 的幾倍？', `AB = ${2 * b}。`],
          }, rng),
        ];
        return { stem: [], fig: chordFig(c, a), story: `如圖，圓 O 的半徑是 ${c}，弦心距 OM = ${a}。求弦 AB 的長。`, params: { a, b, c, type }, answer: { identity: true }, answerText: `AB = ${2 * b}`, steps };
      }
      const steps = [
        hyp(['OP', 'OT（半徑）', 'PT（切線段）'], 0, '直角在 T（切線垂直半徑），斜邊是對面的 OP。', '切線 PT 垂直半徑 OT'),
        pyth('PT²', c, a), root('PT', b * b, b),
      ];
      return { stem: [], fig: tangentFig(a, c), story: `如圖，PT 切圓 O 於 T，圓 O 的半徑是 ${a}，OP = ${c}。求切線段 PT 的長。`, params: { a, b, c, type }, answer: { identity: true }, answerText: `PT = ${b}`, steps };
    }),
  };

  SB.register(pack);
})();
