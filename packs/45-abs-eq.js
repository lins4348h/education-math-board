// 內容包：絕對值方程式與不等式（數B 第1冊 1-1）
// |E| = c → E = c 或 E = −c；|E| < c → −c < E < c；|E| > c → E < −c 或 E > c。
// 誘答卡來自「把絕對值裡的式子變號」「只拆出一種情形」「< 與 > 的拆法相反」「移項沒變號」。
(function () {
  const { buildStep, makeWith, rnd, pick, nz, num, lin } = SB.tools;

  const pack = {
    id: 'abs-eq', grade: '數B 第1冊', title: '絕對值方程式與不等式', unit: '1-1 數線與絕對值',
    pitch: '|E| = c 拆成 E = c 或 E = −c；小於拆成夾在中間，大於拆成兩邊分開。',
    kinds: {
      flip_inside: '把絕對值裡的式子變號', one_case: '只拆出一種情形', dir: '< 和 > 的拆法相反',
      move_sign: '移項沒變號', half: '只拆一邊',
    },
    stepLabels: { split: '去掉絕對值', solve: '解出 x' },
    make: makeWith('abs-eq', (rng) => {
      const type = pick(rng, ['eq', 'eq', 'lt', 'gt']);
      if (type === 'eq') {
        const p = pick(rng, [1, 1, 2]);
        const r1 = rnd(rng, -8, 8), r2 = rnd(rng, -8, 8);
        if (r1 === r2 || (p * (r1 + r2)) % 2) return null;
        const a = (p * (r1 + r2)) / 2, c = Math.abs(p * (r1 - r2)) / 2;
        if (!a || !c) return null;
        const big = (a + c) / p, small = (a - c) / p;
        const E = lin([[p, 'x'], [-a, '']]), F = lin([[p, 'x'], [a, '']]);
        const s1 = buildStep({
          key: 'split', fallback: '先看清楚是「等於」「小於」還是「大於」，再決定怎麼拆。', orderFb: '卡片都選對了，只是位置要換：先看清楚是「等於」「小於」還是「大於」，再決定怎麼拆。',
        goal: `絕對值是 ${c} 的數有兩個，所以分成兩種情形`,
          line: [{ slot: 'L' }, `= ${c} 或`, { slot: 'R' }],
          cards: [
            { key: 'LL', text: E }, { key: 'RR', text: `${E} = ${num(-c)}` },
            { key: 'RF', text: `${F} = ${c}`, trap: 'flip_inside' }, { key: 'RO', text: `${E} = ${c}`, trap: 'one_case' },
          ],
          accept: [{ L: 'LL', R: 'RR' }],
          diagnose: [
            { when: { R: 'RF' }, kind: 'flip_inside', fb: `去掉絕對值時，是「${E}」等於 ${c} 或 ${num(-c)}，不是把裡面的式子變號。` },
            { when: { R: 'RO' }, kind: 'one_case', fb: `兩種情形要不一樣：${E} = ${c} 或 ${E} = ${num(-c)}。` },
          ],
          hints: ['絕對值是到原點的距離，左右兩邊各有一個。', `${c} 和 ${num(-c)} 的絕對值都是 ${c}。`, `另一種是 ${E} = ${num(-c)}。`],
        }, rng);
        const wrong = (-c - a) / p;
        const s2 = buildStep({
          key: 'solve', fallback: '每一邊都做一樣的運算，照原來的位置放。', orderFb: '卡片都選對了，只是位置要換：每一邊都做一樣的運算，照原來的位置放。',
        goal: '兩種情形各自解出 x',
          line: ['x =', { slot: 'a' }, '或 x =', { slot: 'b' }],
          cards: [
            { key: 'aa', text: num(big) }, { key: 'bb', text: num(small) },
            Number.isInteger(wrong) && { key: 'bw', text: num(wrong), trap: 'move_sign' },
            Number.isInteger((c - a) / p) && { key: 'bz', text: num((c - a) / p), trap: 'move_sign' },
          ],
          accept: [{ a: 'aa', b: 'bb' }, { a: 'bb', b: 'aa' }],
          diagnose: [
            ...['bw', 'bz'].map((k) => ({ when: { b: k }, kind: 'move_sign', fb: `${E} = ${num(-c)}：把 ${num(-a)} 移到右邊要變號，${num(-c)} ${a > 0 ? '+' : '−'} ${Math.abs(a)}${p > 1 ? `，再除以 ${p}` : ''}。` })),
            ...['bw', 'bz'].map((k) => ({ when: { a: k }, kind: 'move_sign', fb: '移項要變號，兩種情形都再算一次。' })),
          ],
          hints: [`先解 ${E} = ${c}。`, `再解 ${E} = ${num(-c)}。`, `x = ${num(big)} 或 x = ${num(small)}。`],
        }, rng);
        return { stem: [`|${E}| = ${c}`], params: { type, p, a, c }, answer: { x: big, roots: [big, small] }, answerText: `x = ${num(big)} 或 x = ${num(small)}`, steps: [s1, s2] };
      }

      // lt／gt：|x − a| < c、|x − a| ≥ c ……
      const a = nz(rng, -6, 6), c = rnd(rng, 2, 7);
      const incl = rng() < 0.4;
      const E = lin([[1, 'x'], [-a, '']]);
      const LT = incl ? '≤' : '<', GT = incl ? '≥' : '>';
      const lo = a - c, hi = a + c, wrong = -c - a;
      if (wrong === lo || wrong === hi) return null;
      const inside = `${num(-c)} ${LT} ${E} ${LT} ${c}`, outside = `${E} ${LT} ${num(-c)} 或 ${E} ${GT} ${c}`;
      const lt = type === 'lt';
      const s1 = buildStep({
        key: 'split', fallback: '先看清楚是「等於」「小於」還是「大於」，再決定怎麼拆。', orderFb: '卡片都選對了，只是位置要換：先看清楚是「等於」「小於」還是「大於」，再決定怎麼拆。',
        goal: `${E} 到原點的距離${lt ? (incl ? '不超過' : '小於') : (incl ? '至少' : '大於')} ${c}：在數線上想想看是哪一段`,
        line: [{ slot: 's' }],
        cards: [
          { key: 'ok', text: lt ? inside : outside },
          { key: 'dir', text: lt ? outside : inside, trap: 'dir' },
          { key: 'half', text: lt ? `${E} ${LT} ${c}` : `${E} ${GT} ${c}`, trap: 'half' },
        ],
        accept: [{ s: 'ok' }],
        diagnose: [
          { when: { s: 'dir' }, kind: 'dir', fb: lt ? '絕對值「小於」：離原點近，夾在中間。' : '絕對值「大於」：離原點遠，在兩邊。' },
          { when: { s: 'half' }, kind: 'half', fb: `只寫了一邊，還有 ${num(-c)} 那一邊。` },
        ],
        hints: ['絕對值是到原點的距離。', lt ? `距離${incl ? '不超過' : '小於'} ${c}：在 ${num(-c)} 和 ${c} 之間。` : `距離${incl ? '至少' : '大於'} ${c}：在 ${num(-c)} 左邊或 ${c} 右邊。`, `是 ${lt ? inside : outside}。`],
      }, rng);
      const s2 = buildStep({
        key: 'solve', fallback: '每一邊都做一樣的運算，照原來的位置放。', orderFb: '卡片都選對了，只是位置要換：每一邊都做一樣的運算，照原來的位置放。',
        goal: `每一段都${a > 0 ? '加上' : '減去'} ${Math.abs(a)}`,
        line: lt ? [{ slot: 'L' }, `${LT} x ${LT}`, { slot: 'R' }] : ['x', LT, { slot: 'L' }, `或 x ${GT}`, { slot: 'R' }],
        cards: [{ key: 'lo', text: num(lo) }, { key: 'hi', text: num(hi) }, { key: 'w', text: num(wrong), trap: 'move_sign' }],
        accept: [{ L: 'lo', R: 'hi' }],
        diagnose: [{ when: { L: 'w' }, kind: 'move_sign', fb: `${num(-a)} 移過去要變號：${num(-c)} ${a > 0 ? '+' : '−'} ${Math.abs(a)} = ${num(lo)}。` }],
        hints: [`把 ${E} 裡的 ${num(-a)} 移走。`, `每一段都${a > 0 ? '加' : '減'} ${Math.abs(a)}。`, `${num(-c)} ${a > 0 ? '+' : '−'} ${Math.abs(a)} = ${num(lo)}。`],
      }, rng);
      const iv = lt ? [[lo, hi, incl, incl]] : [[-Infinity, lo, false, incl], [hi, Infinity, incl, false]];
      return {
        stem: [`|${E}| ${lt ? LT : GT} ${c}`], task: '解不等式', params: { type, a, c, incl },
        answer: { ineq: { iv } }, answerText: lt ? `${num(lo)} ${LT} x ${LT} ${num(hi)}` : `x ${LT} ${num(lo)} 或 x ${GT} ${num(hi)}`, steps: [s1, s2],
      };
    }),
  };

  SB.register(pack);
})();
