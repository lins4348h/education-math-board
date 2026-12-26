// 內容包：數線上兩點距離與中點（數B 第1冊 1-1）
// 兩點距離 = |後一點 − 前一點|；中點坐標 = (a + b) ÷ 2。
// 誘答卡來自「距離用相加」「減負數算錯」「距離寫成負的」「中點用相減」「中點忘了除以 2」。
(function () {
  const { buildStep, makeWith, rnd, pick, num, pn, gcd, fracText } = SB.tools;
  const Q = (n, d) => { const g = gcd(n, d) || 1; n /= g; d /= g; if (d < 0) { n = -n; d = -d; } return d === 1 ? num(n) : fracText(n, d); };

  const pack = {
    id: 'numline', grade: '數B 第1冊', title: '數線上兩點距離', unit: '1-1 數線與絕對值',
    pitch: '兩點距離 = |兩個坐標相減|，一定不會是負的；中點坐標 = 兩個坐標相加再除以 2。',
    kinds: {
      add_not_sub: '距離用相加', sub_neg: '減負數算錯', neg_dist: '距離寫成負的',
      mid_sub: '中點用相減', mid_no_half: '中點忘了除以 2',
    },
    stepLabels: { set: '列式', val: '取絕對值', mid: '算中點' },
    make: makeWith('numline', (rng) => {
      const type = pick(rng, ['dist', 'dist', 'mid']);
      const a = rnd(rng, -9, 9), b = rnd(rng, -9, 9);
      if (!a || !b || a === b || a === -b) return null;

      if (type === 'dist') {
        const d = b - a;
        const s1 = buildStep({
          key: 'set', fallback: '前一格放兩個坐標相減的算式，後一格放相減的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放兩個坐標相減的算式，後一格放相減的結果。',
        goal: 'AB = |B 的坐標 − A 的坐標|',
          line: ['AB = |', { slot: 'e' }, '| = |', { slot: 'v' }, '|'],
          cards: [
            { key: 'ee', text: `${num(b)} − ${pn(a)}` }, { key: 'ea', text: `${num(b)} + ${pn(a)}`, trap: 'add_not_sub' },
            { key: 'vv', text: num(d) }, { key: 'vs', text: num(b + a), trap: 'sub_neg' },
          ],
          accept: [{ e: 'ee', v: 'vv' }],
          diagnose: [
            { when: { e: 'ea' }, kind: 'add_not_sub', fb: '距離是兩個坐標「相減」再取絕對值，不是相加。' },
            { when: { v: 'vs' }, kind: 'sub_neg', fb: `${num(b)} − ${pn(a)}：減去一個負數等於加上它的相反數，重算一次。` },
          ],
          hints: ['兩點距離 = |兩個坐標相減|。', `${num(b)} − ${pn(a)} 先算出來。`, `${num(b)} − ${pn(a)} = ${num(d)}。`],
        }, rng);
        const s2 = buildStep({
          key: 'val', goal: '絕對值是到原點的距離，不會是負的',
          line: [`AB = |${num(d)}| =`, { slot: 'd' }],
          cards: [{ key: 'dd', text: num(Math.abs(d)) }, { key: 'dn', text: num(-Math.abs(d)), trap: 'neg_dist' }],
          accept: [{ d: 'dd' }],
          diagnose: [{ when: { d: 'dn' }, kind: 'neg_dist', fb: '距離不會是負的：絕對值一定 ≥ 0。' }],
          hints: ['絕對值是到原點的距離。', `|${num(d)}| 去掉負號。`, `|${num(d)}| = ${Math.abs(d)}。`],
        }, rng);
        return { stem: [], story: `數線上兩點 A(${num(a)})、B(${num(b)})，求 A、B 兩點的距離 AB。`, params: { type, a, b }, answer: { identity: true }, answerText: `AB = ${Math.abs(d)}`, steps: [s1, s2] };
      }

      const s = a + b;
      const s1 = buildStep({
        key: 'mid', fallback: '分子放兩個坐標的算式，後一格放算出來的答案。', orderFb: '卡片都選對了，只是位置要換：分子放兩個坐標的算式，後一格放算出來的答案。',
        goal: '中點坐標 = (兩個坐標相加) ÷ 2',
        line: ['M 的坐標 =', { frac: [[{ slot: 's' }], ['2']] }, '=', { slot: 'm' }],
        cards: [
          { key: 'ss', text: `${num(a)} + ${pn(b)}` }, { key: 'sd', text: `${num(b)} − ${pn(a)}`, trap: 'mid_sub' },
          { key: 'mm', text: Q(s, 2) }, { key: 'mn', text: num(s), trap: 'mid_no_half' },
        ],
        accept: [{ s: 'ss', m: 'mm' }],
        diagnose: [
          { when: { s: 'sd' }, kind: 'mid_sub', fb: '相減得到的是距離；中點是兩個坐標的平均，要相加再除以 2。' },
          { when: { m: 'mn' }, kind: 'mid_no_half', fb: `還要除以 2：${num(s)} ÷ 2。` },
        ],
        hints: ['中點是兩個坐標的平均。', `${num(a)} + ${pn(b)} = ${num(s)}，再除以 2。`, `M 的坐標是 ${Q(s, 2)}。`],
      }, rng);
      return { stem: [], story: `數線上兩點 A(${num(a)})、B(${num(b)})，求 AB 中點 M 的坐標。`, params: { type, a, b }, answer: { identity: true }, answerText: `M 的坐標是 ${Q(s, 2)}`, steps: [s1] };
    }),
  };

  SB.register(pack);
})();
