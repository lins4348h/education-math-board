// 內容包：圓心角與圓周角（角度計算）
// 題型一：圓心角 ↔ 圓周角（一半／兩倍），再用圓內接四邊形對角互補；題型二：直徑所對的圓周角是 90°，再求第三個角。
// 誘答卡來自「圓周角等於圓心角」「乘 2、除以 2 搞反」「對角和當成 360°」「以為另一邊的圓周角一樣大」「直徑所對的角當成 180°」「忘了減直角」。
(function () {
  const { buildStep, makeWith, rnd } = SB.tools;
  const O = [120, 95], R = 72;
  const pt = (deg) => [O[0] + R * Math.cos((deg * Math.PI) / 180), O[1] + R * Math.sin((deg * Math.PI) / 180)];
  const seg = (a, b, extra = '') => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="currentColor" stroke-width="2" ${extra}/>`;
  const lab = (deg, s, out = 14) => { const [x, y] = [O[0] + (R + out) * Math.cos((deg * Math.PI) / 180), O[1] + (R + out) * Math.sin((deg * Math.PI) / 180)]; return `<text x="${(x - 5).toFixed(1)}" y="${(y + 5).toFixed(1)}">${s}</text>`; };
  const svg = (label, body) => `<svg viewBox="0 0 240 195" role="img" aria-label="${label}" font-size="15" font-family="inherit" fill="currentColor"><circle cx="${O[0]}" cy="${O[1]}" r="${R}" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="${O[0]}" cy="${O[1]}" r="3"/>${body}</svg>`;

  const pack = {
    id: 'circle-angle', grade: '九上', title: '圓心角與圓周角', unit: '圓（圓心角、圓周角）',
    pitch: '同一段弧：圓周角是圓心角的一半；圓內接四邊形對角互補；直徑所對的圓周角是 90°。',
    kinds: {
      equal_central: '圓周角當成和圓心角一樣大', half_double_mix: '乘 2、除以 2 搞反', sum_360: '對角和當成 360°',
      same_arc_wrong: '以為另一邊的圓周角一樣大', diam_180: '直徑所對的圓周角當成 180°', forgot_right: '忘了減直角',
    },
    stepLabels: { arc: '圓心角與圓周角', opposite: '對角互補', right: '直徑所對的圓周角', third: '三角形內角和' },
    make: makeWith('circle-angle', (rng) => {
      if (rng() < 0.6) {
        const al = rnd(rng, 25, 80), reverse = rng() < 0.4;
        const A = pt(90 + al), B = pt(90 - al), C = pt(265), D = pt(90);
        const fig = svg('圓 O 上有 A、B、C、D 四點，C 在優弧上，D 在劣弧上',
          seg(O, A, 'stroke="#2f55d4"') + seg(O, B, 'stroke="#2f55d4"') + seg(C, A) + seg(C, B) + seg(D, A) + seg(D, B)
          + lab(90 + al, 'A') + lab(90 - al, 'B') + lab(265, 'C') + lab(90, 'D', 16) + `<text x="${O[0] + 6}" y="${O[1] - 4}">O</text>`);
        const s1 = reverse
          ? buildStep({
            key: 'arc', goal: '同一段弧 AB：圓心角是圓周角的兩倍',
            line: [`∠AOB = ${al}° × 2 =`, { slot: 'v' }],
            cards: [
              { key: 'vv', text: `${2 * al}°` }, { key: 've', text: `${al}°`, trap: 'equal_central' },
              al % 2 === 0 && { key: 'vh', text: `${al / 2}°`, trap: 'half_double_mix' },
            ],
            accept: [{ v: 'vv' }],
            diagnose: [
              { when: { v: 've' }, kind: 'equal_central', fb: `圓心角比圓周角大：∠AOB 是 ∠ACB 的兩倍。` },
              { when: { v: 'vh' }, kind: 'half_double_mix', fb: `圓心角是圓周角的兩倍，要乘 2：${al} × 2 = ${2 * al}。` },
            ],
            hints: ['∠AOB 和 ∠ACB 對同一段弧 AB。', '圓心角是圓周角的兩倍。', `${al} × 2 = ${2 * al}。`],
          }, rng)
          : buildStep({
            key: 'arc', goal: '同一段弧 AB：圓周角是圓心角的一半',
            line: [`∠ACB = ${2 * al}° ÷ 2 =`, { slot: 'v' }],
            cards: [
              { key: 'vv', text: `${al}°` }, { key: 've', text: `${2 * al}°`, trap: 'equal_central' },
              4 * al < 360 && { key: 'vd', text: `${4 * al}°`, trap: 'half_double_mix' },
            ],
            accept: [{ v: 'vv' }],
            diagnose: [
              { when: { v: 've' }, kind: 'equal_central', fb: '圓周角不等於圓心角，是圓心角的一半。' },
              { when: { v: 'vd' }, kind: 'half_double_mix', fb: `圓周角是圓心角的一半，要除以 2：${2 * al} ÷ 2 = ${al}。` },
            ],
            hints: ['∠ACB 和 ∠AOB 對同一段弧 AB。', '圓周角是圓心角的一半。', `${2 * al} ÷ 2 = ${al}。`],
          }, rng);
        const s2 = buildStep({
          key: 'opposite', fallback: '前一格放一組對角的總和，後一格放相減的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放一組對角的總和，後一格放相減的結果。',
        goal: 'ACBD 是圓內接四邊形：一組對角相加是多少度？',
          line: ['∠ADB =', { slot: 's' }, `− ${al}° =`, { slot: 'v' }],
          cards: [
            { key: 'ss', text: '180°' }, { key: 's3', text: '360°', trap: 'sum_360' },
            { key: 'vv', text: `${180 - al}°` }, { key: 'va', text: `${al}°`, trap: 'same_arc_wrong' },
          ],
          accept: [{ s: 'ss', v: 'vv' }],
          diagnose: [
            { when: { s: 's3' }, kind: 'sum_360', fb: '四個角加起來是 360°，但「一組對角」加起來是 180°。' },
            { when: { v: 'va' }, kind: 'same_arc_wrong', fb: 'D 和 C 在弦 AB 的兩側，∠ADB 和 ∠ACB 不一樣大，是互補。' },
          ],
          hints: ['∠ACB 和 ∠ADB 是四邊形 ACBD 的一組對角。', '圓內接四邊形對角相加是 180°。', `180° − ${al}° = ${180 - al}°。`],
        }, rng);
        const story = reverse
          ? `如圖，A、B、C、D 在圓 O 上，∠ACB = ${al}°。求 ∠AOB 和 ∠ADB。`
          : `如圖，A、B、C、D 在圓 O 上，∠AOB = ${2 * al}°。求 ∠ACB 和 ∠ADB。`;
        return { stem: [], fig, story, params: { al, reverse }, answer: { identity: true }, answerText: `${reverse ? `∠AOB = ${2 * al}°` : `∠ACB = ${al}°`}，∠ADB = ${180 - al}°`, steps: [s1, s2] };
      }

      const be = rnd(rng, 20, 70);
      if (be === 45) return null;
      const A = pt(180), B = pt(0), C = pt(-2 * be);
      const fig = svg('圓 O，AB 是直徑，C 在圓上', seg(A, B, 'stroke="#2f55d4"') + seg(C, A) + seg(C, B) + lab(180, 'A') + lab(0, 'B') + lab(-2 * be, 'C') + `<text x="${O[0] - 5}" y="${O[1] + 18}">O</text>`);
      const s1 = buildStep({
        key: 'right', goal: 'AB 是直徑：直徑所對的圓周角是多少度？',
        line: ['∠ACB =', { slot: 'v' }],
        cards: [{ key: 'vv', text: '90°' }, { key: 'v1', text: '180°', trap: 'diam_180' }, { key: 'vb', text: `${be}°`, trap: 'equal_central' }],
        accept: [{ v: 'vv' }],
        diagnose: [
          { when: { v: 'v1' }, kind: 'diam_180', fb: '直徑對的圓心角是 180°，圓周角是它的一半：90°。' },
          { when: { v: 'vb' }, kind: 'equal_central', fb: `${be}° 是 ∠CAB。∠ACB 對的是直徑 AB。` },
        ],
        hints: ['直徑 AB 所對的圓心角是平角 180°。', '圓周角是圓心角的一半。', '∠ACB = 90°。'],
      }, rng);
      const s2 = buildStep({
        key: 'third', goal: '△ABC 的內角和是 180°',
        line: [`∠ABC = 180° − 90° − ${be}° =`, { slot: 'v' }],
        cards: [{ key: 'vv', text: `${90 - be}°` }, { key: 'vf', text: `${180 - be}°`, trap: 'forgot_right' }, { key: 'vs', text: `${90 + be}°`, trap: 'forgot_right' }],
        accept: [{ v: 'vv' }],
        diagnose: [
          { when: { v: 'vf' }, kind: 'forgot_right', fb: `還要減掉直角 ∠ACB = 90°：180° − 90° − ${be}°。` },
          { when: { v: 'vs' }, kind: 'forgot_right', fb: `兩個角都要減：180° − 90° − ${be}° = ${90 - be}°。` },
        ],
        hints: ['三個內角相加是 180°。', `∠ACB = 90°，∠CAB = ${be}°。`, `180° − 90° − ${be}° = ${90 - be}°。`],
      }, rng);
      return { stem: [], fig, story: `如圖，AB 是圓 O 的直徑，C 在圓上，∠CAB = ${be}°。求 ∠ACB 和 ∠ABC。`, params: { be }, answer: { identity: true }, answerText: `∠ACB = 90°，∠ABC = ${90 - be}°`, steps: [s1, s2] };
    }),
  };

  SB.register(pack);
})();
