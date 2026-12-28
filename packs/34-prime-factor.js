// 內容包：質因數分解（短除法，再用指數記法表示）
// 從最小的質數開始，一輪一輪往下除 → 除到剩質數就停 → 左邊的除數和最下面的數全部乘起來，寫成標準分解式。
// 2026-12-28 改成短除法的直式，跟上課簡報（國中七上 2-1）一樣。
// 誘答卡來自「還能再除卻停了」「拿合數來除」「除不盡還在除」「次方漏掉」。
(function () {
  const { buildStep, makeWith, rnd } = SB.tools;
  const pw = (p, e) => (e === 1 ? `${p}` : `${p}^${e}`);
  const PR = [2, 3, 5, 7];
  const STOP = '是質數了，停', by = (d) => `再用 ${d} 除`;
  const isPrime = (n) => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return n > 1; };

  function divideStep(rng, x, d, q, nx) {
    // 拿來當誘答的合數：q 的因數裡最小的合數
    let comp = 0;
    if (nx) for (let k = 4; k <= q && !comp; k++) if (q % k === 0 && !isPrime(k)) comp = k;
    const no = PR.find((k) => q % k !== 0); // 已經是質數時：除不盡的除數
    return buildStep({
      key: 'divide', goal: `${x} 除以 ${d}：商寫在下面，左邊選下一步`,
      fallback: '商寫在下面，左邊放「下一步」的卡片。', orderFb: '卡片都選對了，只是位置要換：商寫在下面，左邊放「下一步」的卡片。',
      line: [`${x} ÷ ${d} =`, { slot: 'q' }, '　下一步：', { slot: 'n' }],
      cards: [
        { key: 'qq', text: String(q) }, { key: 'nn', text: nx ? by(nx) : STOP },
        nx && { key: 'st', text: STOP, trap: 'not_fully' },
        nx && { key: 'cp', text: by(comp), trap: 'not_prime' },
        !nx && { key: 'nf', text: by(no), trap: 'not_factor' },
      ],
      accept: [{ q: 'qq', n: 'nn' }],
      diagnose: [
        nx && { when: { n: 'st' }, kind: 'not_fully', fb: `${q} 不是質數，還能被 ${nx} 整除，還沒除完。` },
        nx && { when: { n: 'cp' }, kind: 'not_prime', fb: `${comp} 不是質數。短除法的左邊只能放質數，從最小的開始試。` },
        !nx && { when: { n: 'nf' }, kind: 'not_factor', fb: `${q} 不能被 ${no} 整除。${q} 只有 1 和自己兩個因數，是質數，可以停了。` },
      ],
      hints: [`先算 ${x} ÷ ${d}，再看商是不是質數。`, nx ? `商還不是質數：從 2、3、5、7 依序試，哪一個能整除？` : '商只有 1 和自己兩個因數時，就可以停。', `${x} ÷ ${d} = ${q}，左邊放「${nx ? by(nx) : STOP}」。`],
    }, rng);
  }

  const pack = {
    id: 'prime-factor', grade: '七上', title: '質因數分解', unit: '分數的運算（質因數分解）',
    pitch: '短除法：從最小的質數開始，能除就一直除，除到剩質數為止；左邊和最下面的數全部乘起來，再用指數寫。',
    kinds: { not_fully: '還能再除，卻停了', not_prime: '把合數當成質因數', not_factor: '除不盡還在除', lost_exp: '次方漏掉了' },
    stepLabels: { divide: '短除', write: '寫成標準分解式' },
    make: makeWith('prime-factor', (rng) => {
      const es = PR.map((p, i) => rnd(rng, 0, [3, 2, 1, 1][i]));
      const N = PR.reduce((v, p, i) => v * p ** es[i], 1), fs = PR.flatMap((p, i) => Array(es[i]).fill(p));
      const used = PR.map((p, i) => [p, es[i]]).filter(([, e]) => e);
      if (fs.length < 3 || fs.length > 5 || used.length < 2 || !es.some((e) => e > 1) || N > 400) return null;
      const full = used.map(([p, e]) => pw(p, e)).join(' × ');
      const rows = [];
      let x = N;
      for (const d of fs.slice(0, -1)) { rows.push([x, d, x / d]); x /= d; }
      const steps = rows.map(([u, d, q], i) => divideStep(rng, u, d, q, rows[i + 1] && rows[i + 1][1]));
      const [cp, ce] = used.find(([, e]) => e > 1);
      steps.push(buildStep({
        key: 'write', goal: '左邊的除數和最下面的數全部乘起來，相同的用指數寫',
        line: [`${N} =`, { slot: 'f' }],
        cards: [
          { key: 'ff', text: full }, { key: 'fl', text: used.map(([p]) => p).join(' × '), trap: 'lost_exp' },
          { key: 'fc', text: used.map(([p, e]) => (p === cp ? String(p ** e) : pw(p, e))).join(' × '), trap: 'not_prime' },
        ],
        accept: [{ f: 'ff' }],
        diagnose: [
          { when: { f: 'fl' }, kind: 'lost_exp', fb: `${cp} 有 ${ce} 個，要寫 ${pw(cp, ce)}，次方不能漏。` },
          { when: { f: 'fc' }, kind: 'not_prime', fb: `${cp ** ce} 不是質數，要寫成 ${pw(cp, ce)}。` },
        ],
        hints: ['數一數，左邊和最下面每個質數各有幾個。', `${cp} 有 ${ce} 個，寫成 ${pw(cp, ce)}。`, `${N} = ${full}。`],
      }, rng));
      const grid = {
        type: 'ladder', cols: 2,
        rows: [
          { r: 'lad', c: [{ t: String(fs[0]), c: 'q' }, { t: String(N), c: 'l b' }] },
          ...rows.map((r, i) => ({ r: 'lad', at: i, c: [{ slot: 'n', k: i, c: 'q z', as: rows[i + 1] ? String(rows[i + 1][1]) : '' }, { slot: 'q', k: i, done: rows[i + 1] ? 'l b' : 'q' }] })),
        ],
      };
      return { grid, stem: [String(N)], task: '用短除法做質因數分解', params: { N }, answer: { identity: true }, answerText: `${N} = ${full}`, steps };
    }),
  };

  SB.register(pack);
})();
