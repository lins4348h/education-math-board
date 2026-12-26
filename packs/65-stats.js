// 內容包：平均數、中位數、標準差、線性變換（數B 第4冊 3-3）
// 平均數 = 總和 ÷ 個數；中位數先排序，偶數個取中間兩個的平均；σ = √(離差平方的平均)；
// y = ax + b：平均數跟著變 a·x̄ + b，標準差只乘 |a|，不受 + b 影響。
// 誘答卡來自「個數算錯」「沒排序」「偶數個只取一個」「離差沒有平方」「除以 n − 1」「忘了開根號」「標準差也加 b」「標準差變負的」。
(function () {
  const { buildStep, makeWith, rnd, pick, gcd, num, fracText, lin } = SB.tools;
  const Q = (n, d) => { const g = gcd(Math.abs(n), d) || 1; n /= g; d /= g; return d === 1 ? num(n) : n < 0 ? `−${fracText(-n, d)}` : fracText(n, d); };
  const SQ = (d) => (d < 0 ? `(−${-d})²` : `${d}²`);
  const PN = (d) => (d < 0 ? `(−${-d})` : `${d}`);

  const pack = {
    id: 'stats', grade: '數B 第4冊', title: '平均數、中位數、標準差', unit: '3-3 數據分析',
    pitch: '中位數要先排序；標準差 = √(離差平方的平均)；y = ax + b 時，平均數變成 a·x̄ + b，標準差只乘 |a|。',
    kinds: { dev_sign: '離差的正負號錯', mid_off: '中間的位置數錯',
      count_n: '個數算錯', no_sort: '沒有先排序', even_one: '偶數個只取了一個', no_square: '離差沒有平方',
      n_minus1: '除以 n − 1', no_root: '忘了開根號', root_wrong: '開根號算錯（除以 2 或再平方）', mean_no_b: '平均數忘了加 b', sd_shift: '標準差也加了 b', sd_abs: '標準差變成負的',
    },
    stepLabels: { mean: '總和 ÷ 個數', sort: '由小排到大', mid: '取中間', dev: '算離差', var: '變異數', root: '開根號', ymean: '新的平均數', ysd: '新的標準差' },
    make: makeWith('stats', (rng) => {
      const type = pick(rng, ['mean', 'median', 'sd', 'lin']);
      const one = () => {
      if (type === 'mean') {
        const n = pick(rng, [4, 5, 6]), xs = Array.from({ length: n }, () => rnd(rng, 1, 20)), S = xs.reduce((s, x) => s + x, 0);
        if (S % n) return null;
        const sum = xs.join(' + ');
        const s1 = buildStep({
          key: 'mean', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: `${n} 個數加起來，除以 ${n}`,
          line: ['平均數 =', { slot: 'u' }, '=', { slot: 'v' }],
          cards: [
            { key: 'uu', text: `[frac:${sum}|${n}]` }, { key: 'un', text: `[frac:${sum}|${n - 1}]`, trap: 'count_n' },
            { key: 'vv', text: String(S / n) }, { key: 'vn', text: Q(S, n - 1), trap: 'count_n' },
          ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { u: 'un' }, kind: 'count_n', fb: `資料有 ${n} 個，要除以 ${n}。` },
            { when: { v: 'vn' }, kind: 'count_n', fb: `總和 ${S}，除以個數 ${n}。` },
          ],
          hints: ['平均數 = 總和 ÷ 個數。', `總和 ${S}，個數 ${n}。`, `${S} ÷ ${n} = ${S / n}。`],
        }, rng);
        return { stem: [], story: `求資料 ${xs.join(', ')} 的平均數。`, params: { type }, answer: { identity: true }, answerText: String(S / n), steps: [s1] };
      }

      if (type === 'median') {
        const n = rnd(rng, 5, 8), xs = Array.from({ length: n }, () => rnd(rng, 1, 30)), ys = [...xs].sort((p, q) => p - q);
        if (xs.join() === ys.join() || new Set(xs).size < n) return null;
        const s1 = buildStep({
          key: 'sort', goal: '中位數要先由小排到大',
          line: [{ slot: 's' }],
          cards: [(() => { const zs = [...ys], m = Math.floor(n / 2); [zs[m - 1], zs[m]] = [zs[m], zs[m - 1]]; return zs.join() !== xs.join() && { key: 'sz', text: zs.join(' < '), trap: 'no_sort' }; })(), { key: 'ss', text: ys.join(' < ') }, { key: 'sx', text: xs.join(' < '), trap: 'no_sort' }],
          accept: [{ s: 'ss' }],
          diagnose: [{ when: { s: 'sz' }, kind: 'no_sort', fb: '中間有兩個數的順序反了，再檢查一次。' }, { when: { s: 'sx' }, kind: 'no_sort', fb: '這是原來的順序，還沒有排。' }],
          hints: ['先找最小的。', `最小是 ${ys[0]}，最大是 ${ys[n - 1]}。`, ys.join(' < ') + '。'],
        }, rng);
        let s2;
        if (n % 2) {
          const md = ys[(n - 1) / 2], ox = xs[(n - 1) / 2];
          if (md === ox) return null;
          s2 = buildStep({
            key: 'mid', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: `${n} 個數，中間是第 ${(n + 1) / 2} 個`,
            line: ['中位數 =', { slot: 'v' }],
            cards: [ys[(n - 3) / 2] !== ox && { key: 'vp', text: String(ys[(n - 3) / 2]), trap: 'mid_off' }, { key: 'vv', text: String(md) }, { key: 'vx', text: String(ox), trap: 'no_sort' }],
            accept: [{ v: 'vv' }],
            diagnose: [{ when: { v: 'vp' }, kind: 'mid_off', fb: `這是第 ${(n - 1) / 2} 個；${n} 個數，中間是第 ${(n + 1) / 2} 個。` }, { when: { v: 'vx' }, kind: 'no_sort', fb: '要在排好的資料裡找中間那一個。' }],
            hints: [`奇數個，取正中間第 ${(n + 1) / 2} 個。`, `排好後第 ${(n + 1) / 2} 個。`, `中位數 = ${md}。`],
          }, rng);
        } else {
          const a = ys[n / 2 - 1], b = ys[n / 2], oa = xs[n / 2 - 1], ob = xs[n / 2];
          if (a === b || a + b === oa + ob) return null;
          s2 = buildStep({
            key: 'mid', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: `${n} 個數，中間有兩個：第 ${n / 2} 和第 ${n / 2 + 1} 個`,
            line: ['中位數 =', { slot: 'u' }, '=', { slot: 'v' }],
            cards: [
              { key: 'uu', text: `[frac:${a} + ${b}|2]` }, { key: 'ux', text: `[frac:${oa} + ${ob}|2]`, trap: 'no_sort' },
              { key: 'vv', text: Q(a + b, 2) }, { key: 've', text: String(a), trap: 'even_one' },
            ],
            accept: [{ u: 'uu', v: 'vv' }],
            diagnose: [
              { when: { u: 'ux' }, kind: 'no_sort', fb: '要在排好的資料裡取中間兩個。' },
              { when: { v: 've' }, kind: 'even_one', fb: `偶數個，要取 ${a} 和 ${b} 的平均。` },
            ],
            hints: ['偶數個：中間兩個相加除以 2。', `中間兩個是 ${a} 和 ${b}。`, `[frac:${a} + ${b}|2] = ${Q(a + b, 2)}。`],
          }, rng);
        }
        return { stem: [], story: `求資料 ${xs.join(', ')} 的中位數。`, params: { type }, answer: { identity: true }, answerText: `中位數 ${n % 2 ? ys[(n - 1) / 2] : Q(ys[n / 2 - 1] + ys[n / 2], 2)}`, steps: [s1, s2] };
      }

      if (type === 'sd') {
        const n = pick(rng, [4, 5]), m = rnd(rng, 5, 15);
        const ds = Array.from({ length: n - 1 }, () => rnd(rng, -5, 5)); ds.push(-ds.reduce((s, d) => s + d, 0));
        const S = ds.reduce((s, d) => s + d * d, 0), V = S / n, r = Math.round(Math.sqrt(V));
        if (Math.abs(ds[n - 1]) > 6 || ds.some((d) => m + d < 1) || ![4, 9, 16].includes(V) || ds.every((d) => d === ds[0])) return null;
        const xs = ds.map((d) => m + d), sq = ds.map(SQ).join(' + ');
        const dT = (f) => ds.map((d) => num(f(d))).join(', ');
        const s0 = buildStep({
          key: 'dev', goal: `每個數都減掉平均數 ${m}，得到離差`,
          line: [`${xs.join(', ')} 的離差是`, { slot: 'd' }],
          cards: [{ key: 'dd', text: dT((d) => d) }, { key: 'da', text: dT(Math.abs), trap: 'dev_sign' }, { key: 'dr', text: dT((d) => -d || 0), trap: 'dev_sign' }],
          accept: [{ d: 'dd' }],
          diagnose: [
            { when: { d: 'da' }, kind: 'dev_sign', fb: `比平均數 ${m} 小的數，離差是負的。` },
            { when: { d: 'dr' }, kind: 'dev_sign', fb: `是「資料 − 平均數」，不是平均數減資料：${xs[0]} − ${m} = ${num(ds[0])}。` },
          ],
          hints: ['離差 = 資料 − 平均數。', `第一個：${xs[0]} − ${m} = ${num(ds[0])}。`, `${dT((d) => d)}。`],
        }, rng);
        const s1 = buildStep({
          key: 'var', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: '每個離差先平方，再取平均',
          line: ['σ² =', { slot: 'u' }, '=', { slot: 'v' }],
          cards: [
            { key: 'uu', text: `[frac:${sq}|${n}]` }, { key: 'us', text: `[frac:${ds.map(PN).join(' + ')}|${n}]`, trap: 'no_square' },
            { key: 'u1', text: `[frac:${sq}|${n - 1}]`, trap: 'n_minus1' },
            { key: 'vv', text: String(V) }, { key: 'v1', text: Q(S, n - 1), trap: 'n_minus1' },
          ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { u: 'us' }, kind: 'no_square', fb: '離差加起來一定是 0，要先平方再相加。' },
            { when: { u: 'u1' }, kind: 'n_minus1', fb: `這裡的標準差除以資料個數 ${n}。` },
            { when: { v: 'v1' }, kind: 'n_minus1', fb: `平方和 ${S}，除以 ${n}。` },
          ],
          hints: ['σ² = 離差平方的平均。', `${sq} = ${S}。`, `${S} ÷ ${n} = ${V}。`],
        }, rng);
        const s2 = buildStep({
          key: 'root', goal: '標準差是變異數開根號',
          line: [`σ = √${V} =`, { slot: 'v' }],
          cards: [{ key: 'vv', text: String(r) }, { key: 'vx', text: String(V), trap: 'no_root' }, V === 4 ? { key: 'vs', text: '16', trap: 'root_wrong' } : { key: 'vs', text: Q(V, 2), trap: 'root_wrong' }],
          accept: [{ v: 'vv' }],
          diagnose: [{ when: { v: 'vx' }, kind: 'no_root', fb: `${V} 是變異數，標準差還要開根號。` }, { when: { v: 'vs' }, kind: 'root_wrong', fb: `開根號${V === 4 ? '不是再平方一次' : '不是除以 2'}：要找自己乘自己等於 ${V} 的數。` }],
          hints: ['σ = √σ²。', `哪個數平方是 ${V}？`, `√${V} = ${r}。`],
        }, rng);
        return { stem: [], story: `資料 ${xs.join(', ')} 的平均數是 ${m}，求標準差 σ。`, params: { type }, answer: { identity: true }, answerText: `σ = ${r}`, steps: [s0, s1, s2] };
      }

      const m = rnd(rng, 5, 20), s = rnd(rng, 2, 6), a = pick(rng, [-3, -2, 2, 3, 4]), b = rnd(rng, -10, 10), A = Math.abs(a);
      if (!b) return null;
      const s1 = buildStep({
        key: 'ymean', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: '平均數跟著一起變：a × 平均數 + b',
        line: ['y 的平均數 =', { slot: 'u' }, '=', { slot: 'v' }],
        cards: [
          { key: 'uu', text: `${num(a)} × ${m} ${b < 0 ? '−' : '+'} ${Math.abs(b)}` }, { key: 'un', text: `${num(a)} × ${m}`, trap: 'mean_no_b' },
          { key: 'vv', text: num(a * m + b) }, { key: 'vn', text: num(a * m), trap: 'mean_no_b' },
        ],
        accept: [{ u: 'uu', v: 'vv' }],
        diagnose: [
          { when: { u: 'un' }, kind: 'mean_no_b', fb: `每個數都 ${b < 0 ? '−' : '+'} ${Math.abs(b)}，平均數也要跟著${b < 0 ? '減' : '加'} ${Math.abs(b)}。` },
          { when: { v: 'vn' }, kind: 'mean_no_b', fb: `還要 ${b < 0 ? '−' : '+'} ${Math.abs(b)}。` },
        ],
        hints: ['ȳ = a·x̄ + b。', `${num(a)} × ${m} ${b < 0 ? '−' : '+'} ${Math.abs(b)}。`, `= ${num(a * m + b)}。`],
      }, rng);
      const s2 = buildStep({
        key: 'ysd', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: '標準差只乘 |a|，加減常數不改變分散程度',
        line: ['y 的標準差 =', { slot: 'u' }, '=', { slot: 'v' }],
        cards: [
          { key: 'uu', text: `|${num(a)}| × ${s}` }, { key: 'ub', text: `|${num(a)}| × ${s} ${b < 0 ? '−' : '+'} ${Math.abs(b)}`, trap: 'sd_shift' },
          { key: 'vv', text: String(A * s) }, { key: 'vb', text: num(A * s + b), trap: 'sd_shift' },
          a < 0 && { key: 'vs', text: num(a * s), trap: 'sd_abs' },
        ],
        accept: [{ u: 'uu', v: 'vv' }],
        diagnose: [
          { when: { u: 'ub' }, kind: 'sd_shift', fb: '每個數都加減同一個數，分散程度不變，標準差不用加減。' },
          { when: { v: 'vb' }, kind: 'sd_shift', fb: `標準差不受 ${b < 0 ? '−' : '+'} ${Math.abs(b)} 影響。` },
          { when: { v: 'vs' }, kind: 'sd_abs', fb: '標準差不會是負的，要乘 |a|。' },
        ],
        hints: ['σ_y = |a| × σ_x。', `|${num(a)}| × ${s}。`, `= ${A * s}。`],
      }, rng);
      return {
        stem: [], story: `x 的平均數是 ${m}、標準差是 ${s}。若 y = ${lin([[a, 'x'], [b, '']])}，求 y 的平均數和標準差。`,
        params: { type }, answer: { identity: true }, answerText: `平均數 ${num(a * m + b)}，標準差 ${A * s}`, steps: [s1, s2],
      };
      };
      // 先決定題型，數字不合時只重抽數字，每種題型才都抽得到
      for (let i = 0; i < 3000; i++) { const p = one(); if (p && p.steps.every(Boolean)) return p; }
      return null;
    }),
  };

  SB.register(pack);
})();
