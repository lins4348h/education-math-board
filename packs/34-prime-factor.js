// 內容包：質因數分解（用指數記法表示）
// 先用最小的質數一直除 → 剩下的數再分解 → 寫成標準分解式。
// 誘答卡來自「還能再除卻停了」「把合數當成質因數」「次方漏掉」。
(function () {
  const { buildStep, makeWith, rnd, pick } = SB.tools;
  const pw = (p, e) => (e === 1 ? `${p}` : `${p}^${e}`);
  const PR = [2, 3, 5, 7];

  const pack = {
    id: 'prime-factor', grade: '七上', title: '質因數分解', unit: '分數的運算（質因數分解）',
    pitch: '從最小的質數開始，能除就一直除；分解到每一個因數都是質數，再用指數寫在一起。',
    kinds: { not_fully: '還能再除，卻停了', not_prime: '把合數當成質因數', lost_exp: '次方漏掉了' },
    stepLabels: { first: '先除最小的質數', rest: '剩下的數再分解', write: '寫成標準分解式' },
    make: makeWith('prime-factor', (rng) => {
      const skip = rnd(rng, 0, 3);
      const bases = PR.filter((_, i) => i !== skip).slice(0, 3);
      if (bases.length < 3) return null;
      const [p1, p2, p3] = bases, e1 = rnd(rng, 2, 4), e2 = rnd(rng, 1, 3), e3 = rnd(rng, 1, 2);
      const A = p1 ** e1, b = p2 ** e2 * p3 ** e3, N = A * b;
      if (N > 1500) return null;
      const full = `${pw(p1, e1)} × ${pw(p2, e2)} × ${pw(p3, e3)}`;
      const s1 = buildStep({
        key: 'first', fallback: '前一格放最小的質數（除了幾次就是幾次方），後一格放剩下的數。', orderFb: '卡片都選對了，只是位置要換：前一格放最小的質數（除了幾次就是幾次方），後一格放剩下的數。',
        goal: `${N} 一直除以 ${p1}，除到不能再除為止`,
        line: [`${N} =`, { slot: 'a' }, '×', { slot: 'b' }],
        cards: [
          { key: 'aa', text: pw(p1, e1) }, { key: 'bb', text: String(b) },
          { key: 'aw', text: pw(p1, e1 - 1), trap: 'not_fully' }, { key: 'bw', text: String(b * p1), trap: 'not_fully' },
        ],
        accept: [{ a: 'aa', b: 'bb' }, { a: 'bb', b: 'aa' }],
        diagnose: [
          { when: { a: 'aw' }, kind: 'not_fully', fb: `${b * p1} 還能再除以 ${p1}，要除到不能除為止。` },
          { when: { b: 'bw' }, kind: 'not_fully', fb: `${b * p1} 還能再除以 ${p1}，要除到不能除為止。` },
        ],
        hints: [`${N} ÷ ${p1} = ${N / p1}，還能再除以 ${p1} 嗎？`, `一共可以除 ${e1} 次 ${p1}。`, `${N} = ${pw(p1, e1)} × ${b}。`],
      }, rng);
      const comp = p2 * p3;
      const s2 = buildStep({
        key: 'rest', goal: `把 ${b} 分解成質因數（${p2}、${p3}……）`,
        line: [`${b} =`, { slot: 'c' }, '×', { slot: 'd' }],
        cards: [
          { key: 'cc', text: pw(p2, e2) }, { key: 'dd', text: pw(p3, e3) },
          { key: 'cm', text: String(comp), trap: 'not_prime' },
          e2 >= 2 && { key: 'cs', text: String(p2 ** e2), trap: 'not_prime' },
        ],
        accept: [{ c: 'cc', d: 'dd' }, { c: 'dd', d: 'cc' }],
        diagnose: [
          { when: { c: 'cm' }, kind: 'not_prime', fb: `${comp} = ${p2} × ${p3}，不是質數，還要再分解。` },
          { when: { d: 'cm' }, kind: 'not_prime', fb: `${comp} = ${p2} × ${p3}，不是質數，還要再分解。` },
          { when: { c: 'cs' }, kind: 'not_prime', fb: `${p2 ** e2} 不是質數：${p2 ** e2} = ${pw(p2, e2)}。` },
          { when: { d: 'cs' }, kind: 'not_prime', fb: `${p2 ** e2} 不是質數：${p2 ** e2} = ${pw(p2, e2)}。` },
        ],
        hints: [`${b} 能被 ${p2} 整除幾次？`, `${b} = ${p2 ** e2} × ${p3 ** e3}。`, `${p2 ** e2} = ${pw(p2, e2)}。`],
      }, rng);
      const s3 = buildStep({
        key: 'write', goal: '由小到大，用指數寫在一起',
        line: [`${N} =`, { slot: 'f' }],
        cards: [
          { key: 'ff', text: full }, { key: 'fl', text: `${p1} × ${p2} × ${p3}`, trap: 'lost_exp' },
          { key: 'fc', text: `${pw(p1, e1)} × ${e2 >= 2 ? `${p2 ** e2} × ${pw(p3, e3)}` : comp === b ? comp : `${comp} × ${pw(p3, e3 - 1)}`}`, trap: 'not_prime' },
        ],
        accept: [{ f: 'ff' }],
        diagnose: [
          { when: { f: 'fl' }, kind: 'lost_exp', fb: `${p1} 有 ${e1} 個，要寫 ${pw(p1, e1)}，次方不能漏。` },
          { when: { f: 'fc' }, kind: 'not_prime', fb: '裡面還有合數，每個因數都要是質數。' },
        ],
        hints: ['把前兩步的結果接起來。', '每一個底數都要是質數。', `${N} = ${full}。`],
      }, rng);
      return { stem: [String(N)], task: '質因數分解（用指數記法）', params: { N }, answer: { identity: true }, answerText: `${N} = ${full}`, steps: [s1, s2, s3] };
    }),
  };

  SB.register(pack);
})();
