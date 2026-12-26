// 內容包：一元一次不等式應用題
// 列不等式（選對不等號）→ 解不等式 → 依題意取整數答案（最多取小、至少取大）。
// 誘答卡來自「不等號方向寫反」「有沒有等號搞錯」「移項沒有變號」「整數答案取錯」。
(function () {
  const { buildStep, makeWith, rnd, pick, gcd, num, fracText } = SB.tools;
  const FT = (n, d) => { const g = gcd(n, d); n /= g; d /= g; return d === 1 ? num(n) : fracText(n, d); };
  const OPS = ['≤', '<', '≥', '>'];
  const dirOf = (o) => (o === '≤' || o === '<' ? 'lt' : 'gt');

  const pack = {
    id: 'ineq-word', grade: '七下', title: '不等式應用題', unit: '一元一次不等式（應用問題）',
    pitch: '「不超過、最多」用 ≤；「超過」用 >；「至少、不少於」用 ≥。解出來以後，再依題意取整數。',
    kinds: { ineq_dir: '不等號的方向寫反', strict_wrong: '有沒有「等於」搞錯', move_sign: '移項沒有變號', round_wrong: '整數答案取錯' },
    stepLabels: { ineq: '列不等式', solve: '解不等式', answer: '依題意取整數' },
    make: makeWith('ineq-word', (rng) => {
      const type = pick(rng, ['budget', 'save', 'reach']);
      let a, b, c, op, story, ask, unitW;
      if (type === 'budget') {
        b = pick(rng, [12, 15, 18, 25, 35]); a = rnd(rng, 2, 9) * 10; c = a + b * rnd(rng, 4, 12) + pick(rng, [0, 0, rnd(rng, 1, b - 1)]);
        op = '≤'; unitW = '枝';
        story = `小明帶了 ${c} 元，先買了一本 ${a} 元的筆記本，剩下的錢要買每枝 ${b} 元的筆，錢不能超過 ${c} 元。最多可以買幾枝筆？（設買 x 枝）`;
        ask = '最多可以買';
      } else if (type === 'save') {
        b = pick(rng, [20, 30, 40, 50]); a = rnd(rng, 1, 9) * 10; c = a + b * rnd(rng, 5, 15) + pick(rng, [0, 0, rnd(rng, 1, b - 1)]);
        op = '>'; unitW = '天';
        story = `小華的存錢筒裡有 ${a} 元，之後每天存 ${b} 元，要「超過」${c} 元。至少要再存幾天？（設存 x 天）`;
        ask = '至少要存';
      } else {
        b = rnd(rng, 3, 8); a = rnd(rng, 2, 15); c = a + b * rnd(rng, 4, 12) + pick(rng, [0, 0, rnd(rng, 1, b - 1)]);
        op = '≥'; unitW = '天';
        story = `阿美已經跑了 ${a} 公里，之後每天跑 ${b} 公里，總共「至少」要跑 ${c} 公里。至少還要跑幾天？（設跑 x 天）`;
        ask = '至少要跑';
      }
      const m = c - a, bound = m / b, exact = m % b === 0;
      const ans = op === '≤' ? Math.floor(bound) : op === '>' ? Math.floor(bound) + 1 : Math.ceil(bound);
      if (ans < 2) return null;
      const strict = { '≤': '<', '<': '≤', '≥': '>', '>': '≥' };
      const s1 = buildStep({
        key: 'ineq', goal: '先寫出總共的量，再看題目是「不超過」「超過」還是「至少」',
        line: [`${a} + ${b}x`, { slot: 'o' }, String(c)],
        cards: OPS.map((o) => ({ key: `o${OPS.indexOf(o)}`, text: o, trap: o === op ? undefined : dirOf(o) !== dirOf(op) ? 'ineq_dir' : 'strict_wrong' })),
        accept: [{ o: `o${OPS.indexOf(op)}` }],
        diagnose: OPS.filter((o) => o !== op).map((o) => ({
          when: { o: `o${OPS.indexOf(o)}` }, kind: o === strict[op] ? 'strict_wrong' : 'ineq_dir',
          fb: o === strict[op]
            ? (op === '≤' ? '「不超過」可以剛好等於，要用 ≤。' : op === '>' ? '「超過」不包含剛好等於，要用 >。' : '「至少」可以剛好等於，要用 ≥。')
            : (dirOf(op) === 'lt' ? `總共的錢要比 ${c} 小（或相等），不等號開口朝右。` : `總共要比 ${c} 大，不等號開口朝左。`),
        })),
        hints: [`總共是 ${a} + ${b}x。`, `題目說「${op === '≤' ? '不能超過' : op === '>' ? '超過' : '至少'}」。`, `用 ${op}。`],
      }, rng);
      const s2 = buildStep({
        key: 'solve', fallback: '前一格放移項後的數，後一格放相除的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放移項後的數，後一格放相除的結果。',
        goal: `${a} 移到右邊（要變號），再兩邊同除以 ${b}（正數，不等號不變）`,
        line: [`${b}x ${op}`, { slot: 'm' }, `，x ${op}`, { slot: 'q' }],
        cards: [
          { key: 'mm', text: String(m) }, { key: 'mw', text: String(c + a), trap: 'move_sign' },
          { key: 'qq', text: FT(m, b) }, { key: 'qw', text: FT(c + a, b), trap: 'move_sign' },
        ],
        accept: [{ m: 'mm', q: 'qq' }],
        diagnose: [
          { when: { m: 'mw' }, kind: 'move_sign', fb: `${a} 移到右邊要變號：${c} − ${a} = ${m}。` },
          { when: { q: 'qw' }, kind: 'move_sign', fb: `先移項：${b}x ${op} ${m}，再除以 ${b}。` },
        ],
        hints: [`${a} 移到右邊，變成 − ${a}。`, `${b}x ${op} ${m}。`, `x ${op} ${m} ÷ ${b}。`],
      }, rng);
      const other = op === '≤' ? ans + 1 : ans - 1;
      const s3 = buildStep({
        key: 'answer', goal: exact
          ? `x ${op} ${num(bound)}：${op === '>' ? '剛好等於不算「超過」' : '剛好等於也可以'}`
          : `x ${op} ${FT(m, b)}，x 要是整數：${op === '≤' ? '取不超過它的最大整數' : '取比它大的最小整數'}`,
        line: [`${ask}`, { slot: 'n' }, unitW],
        cards: [(op !== '≤' || ans > 1) && { key: 'nf', text: String(op === '≤' ? ans - 1 : ans + 1), trap: 'round_wrong' }, { key: 'nn', text: String(ans) }, { key: 'nw', text: String(other), trap: 'round_wrong' }],
        accept: [{ n: 'nn' }],
        diagnose: [{ when: { n: 'nf' }, kind: 'round_wrong', fb: op === '≤' ? `${ans - 1} 可以，但不是最多：${ans} 也可以。` : `${ans + 1} 可以，但不是最少：${ans} 就夠了。` }, { when: { n: 'nw' }, kind: 'round_wrong', fb: `把 x = ${other} 代回去看看：${a} + ${b} × ${other} = ${a + b * other}，${op === '≤' ? `超過 ${c} 了` : op === '>' ? `沒有超過 ${c}` : `還不到 ${c}`}。` }],
        hints: [`x ${op} ${FT(m, b)}。`, op === '≤' ? '最多：取符合條件裡最大的整數。' : '至少：取符合條件裡最小的整數。', `是 ${ans}。`],
      }, rng);
      return { stem: [], story, params: { type, a, b, c }, answer: { ineq: { op, x: bound } }, answerText: `${ask} ${ans} ${unitW}`, steps: [s1, s2, s3] };
    }),
  };

  SB.register(pack);
})();
