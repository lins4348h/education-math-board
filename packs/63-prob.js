// 內容包：古典機率、餘事件（數B 第4冊 2-2）
// P(A) = n(A) ÷ n(S)；取球不排順序用 C；「至少一次」用 1 − P(一次都沒有)。
// 誘答卡來自「樣本空間用加的」「(1, 2) 和 (2, 1) 當成同一種」「只算一顆球」「次方算成相乘」「忘了用 1 去減」。
(function () {
  const { buildStep, makeWith, rnd, pick, gcd, fracText } = SB.tools;
  const Q = (n, d) => { const g = gcd(n, d) || 1; return d / g === 1 ? String(n / g) : fracText(n / g, d / g); };
  const C2 = (n) => n * (n - 1) / 2;

  const pack = {
    id: 'prob', grade: '數B 第4冊', title: '古典機率、餘事件', unit: '2-2 機率',
    pitch: 'P(A) = n(A) ÷ n(S)；兩顆骰子 (1, 2) 和 (2, 1) 不一樣；「至少一次」先算「一次都沒有」再用 1 去減。',
    kinds: { put_back: '當成取後放回', only_one: '只算到剛好一次', add_half: '該連乘卻用加的', add_ss: '樣本空間用加的', order: '把 (1, 2) 和 (2, 1) 當成同一種', one_ball: '只算了一顆球', pow_mul: '次方算成相乘', no_comp: '忘了用 1 去減' },
    stepLabels: { ss: '樣本空間', cnt: '數有幾種情形', prob: '算機率', none: '一次都沒有', comp: '餘事件' },
    make: makeWith('prob', (rng) => {
      const type = pick(rng, ['dice', 'balls', 'comp']);
      if (type === 'dice') {
        const s = rnd(rng, 3, 11), c = 6 - Math.abs(s - 7), un = Math.ceil(c / 2);
        const s1 = buildStep({
          key: 'ss', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: '第一顆有 6 種、第二顆有 6 種，一共有幾種結果？',
          line: ['n(S) =', { slot: 'u' }, '=', { slot: 'v' }],
          cards: [{ key: 'uu', text: '6 × 6' }, { key: 'ua', text: '6 + 6', trap: 'add_ss' }, { key: 'vv', text: '36' }, { key: 'va', text: '12', trap: 'add_ss' }],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { u: 'ua' }, kind: 'add_ss', fb: '每一種第一顆的結果，第二顆都有 6 種 → 用乘的。' },
            { when: { v: 'va' }, kind: 'add_ss', fb: '兩顆骰子的結果共有 6 × 6 = 36 種。' },
          ],
          hints: ['第一顆是 1 時，第二顆有 6 種；第一顆是 2 時，也有 6 種……', '一共 6 個 6，用乘的：6 × 6。', 'n(S) = 36。'],
        }, rng);
        const pairs = []; for (let i = 1; i <= 6; i++) if (s - i >= 1 && s - i <= 6) pairs.push(`(${i}, ${s - i})`);
        if (un === c) return null;
        const sC = buildStep({
          key: 'cnt', fallback: '上面列出所有情形，下面放一共有幾種。', orderFb: '卡片都選對了，只是位置要換：上面列出所有情形，下面放一共有幾種。',
        goal: `把點數和是 ${s} 的情形全部列出來，再數有幾種`,
          line: ['有', { slot: 'l' }, { br: true }, 'n(A) =', { slot: 'n' }],
          cards: [
            { key: 'll', text: pairs.join('、') }, { key: 'lx', text: pairs.slice(0, un).join('、'), trap: 'order' },
            { key: 'nn', text: String(c) }, { key: 'nx', text: String(un), trap: 'order' },
          ],
          accept: [{ l: 'll', n: 'nn' }],
          diagnose: [
            { when: { l: 'lx' }, kind: 'order', fb: '兩顆骰子不一樣，前後對調是另一種情形，例如 (1, 2) 和 (2, 1)。' },
            { when: { n: 'nx' }, kind: 'order', fb: `前後對調的也要算，共有 ${c} 種。` },
          ],
          hints: ['第一顆從 1 開始，一個一個試到 6。', '兩個數前後對調，算另一種。', `共 ${c} 種。`],
        }, rng);
        const reduced = gcd(c, 36) > 1, vo = Q(un, 36), vs = `[frac:${c}|12]`;
        const s2 = buildStep({
          key: 'prob', fallback: '前一格放「符合的 ÷ 全部的」，後一格放約分後的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放「符合的 ÷ 全部的」，後一格放約分後的結果。',
        goal: `P(A) = n(A) ÷ n(S)${reduced ? '，再約分' : ''}`,
          line: reduced ? ['P(A) =', { slot: 'u' }, '=', { slot: 'v' }] : ['P(A) =', { slot: 'v' }],
          cards: [
            reduced && { key: 'uu', text: `[frac:${c}|36]` }, reduced && { key: 'uo', text: `[frac:${un}|36]`, trap: 'order' },
            { key: 'sx', text: vs, trap: 'add_ss' },
            { key: 'vv', text: Q(c, 36) }, !(reduced && vo === `[frac:${un}|36]`) && { key: 'vo', text: vo, trap: 'order' },
          ],
          accept: [reduced ? { u: 'uu', v: 'vv' } : { v: 'vv' }],
          diagnose: [
            { when: { u: 'uo' }, kind: 'order', fb: `上一步數出來是 ${c} 種，不是 ${un} 種。` },
            reduced && { when: { u: 'sx' }, kind: 'add_ss', fb: '樣本空間是 6 × 6 = 36 種，不是 12 種。' },
            !reduced && { when: { v: 'sx' }, kind: 'add_ss', fb: '樣本空間是 6 × 6 = 36 種，不是 12 種。' },
            { when: { v: 'vo' }, kind: 'order', fb: `n(A) = ${c}，不是 ${un}。` },
          ],
          hints: ['P(A) = n(A) ÷ n(S)。', `n(A) = ${c}，n(S) = 36。`, `P(A) = ${reduced ? `[frac:${c}|36] = ` : ''}${Q(c, 36)}。`],
        }, rng);
        if (!sC || !s2) return null;
        return { stem: [], story: `同時擲兩顆骰子，點數和是 ${s} 的機率是多少？`, params: { type }, answer: { identity: true }, answerText: Q(c, 36), steps: [s1, sC, s2] };
      }

      if (type === 'balls') {
        const r = rnd(rng, 3, 6), w = rnd(rng, 2, 5), n = r + w;
        const s1 = buildStep({
          key: 'ss', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: `${n} 顆球任取 2 顆，不排順序`,
          line: [`n(S) = C(${n}, 2) =`, { slot: 'v' }],
          cards: [{ key: 'vr', text: String(n * n), trap: 'put_back' }, { key: 'vv', text: String(C2(n)) }, { key: 'vp', text: String(n * (n - 1)), trap: 'order' }],
          accept: [{ v: 'vv' }],
          diagnose: [{ when: { v: 'vr' }, kind: 'put_back', fb: `一次取 2 顆，不會取到同一顆兩次：[frac:${n} × ${n - 1}|2]。` }, { when: { v: 'vp' }, kind: 'order', fb: `一次取 2 顆沒有先後，C(${n}, 2) = [frac:${n} × ${n - 1}|2]。` }],
          hints: ['C(n, 2) = [frac:n(n − 1)|2]。', `[frac:${n} × ${n - 1}|2]。`, `= ${C2(n)}。`],
        }, rng);
        const s2 = buildStep({
          key: 'prob', fallback: '前一格放「符合的 ÷ 全部的」，後一格放約分後的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放「符合的 ÷ 全部的」，後一格放約分後的結果。',
        goal: `兩顆都是紅球：從 ${r} 顆紅球取 2 顆`,
          line: ['P(A) =', { slot: 'u' }, '=', { slot: 'v' }],
          cards: [
            { key: 'uu', text: `[frac:C(${r}, 2)|C(${n}, 2)]` }, { key: 'ux', text: `[frac:${r}|${n}]`, trap: 'one_ball' },
            { key: 'vv', text: Q(C2(r), C2(n)) }, { key: 'vx', text: Q(r, n), trap: 'one_ball' },
          ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { u: 'ux' }, kind: 'one_ball', fb: `[frac:${r}|${n}] 是只取一顆是紅球的機率；取 2 顆要用 C(${r}, 2)。` },
            { when: { v: 'vx' }, kind: 'one_ball', fb: `n(A) = C(${r}, 2) = ${C2(r)}，n(S) = ${C2(n)}。` },
          ],
          hints: [`n(A) = C(${r}, 2)。`, `C(${r}, 2) = ${C2(r)}，n(S) = ${C2(n)}。`, `P(A) = ${Q(C2(r), C2(n))}。`],
        }, rng);
        return { stem: [], story: `袋中有 ${r} 顆紅球、${w} 顆白球，任取 2 顆，兩顆都是紅球的機率是多少？`, params: { type }, answer: { identity: true }, answerText: Q(C2(r), C2(n)), steps: [s1, s2] };
      }

      const k = rnd(rng, 2, 5), T = 2 ** k;
      const s1 = buildStep({
        key: 'none', goal: `每次反面的機率 [frac:1|2]，${k} 次都反面`,
        line: [`P(全部反面) = ([frac:1|2])^${k} =`, { slot: 'v' }],
        cards: [{ key: 'va', text: Q(k, 2), trap: 'add_half' }, { key: 'vv', text: `[frac:1|${T}]` }, { key: 'vm', text: `[frac:1|${2 * k}]`, trap: 'pow_mul' }],
        accept: [{ v: 'vv' }],
        diagnose: [{ when: { v: 'va' }, kind: 'add_half', fb: `要連乘 ${k} 次，不是相加。機率也不會超過 1。` }, { when: { v: 'vm' }, kind: 'pow_mul', fb: `${k} 次方是 ${k} 個 [frac:1|2] 相乘，分母是 2^${k} = ${T}。` }],
        hints: [`${k} 個 [frac:1|2] 相乘。`, `分母 2^${k} = ${T}。`, `[frac:1|${T}]。`],
      }, rng);
      const s2 = buildStep({
        key: 'comp', goal: '「至少一次正面」的相反是「全部反面」',
        line: [`P(至少一次正面) = 1 − [frac:1|${T}] =`, { slot: 'v' }],
        cards: [{ key: 'v1', text: Q(k, T), trap: 'only_one' }, { key: 'vv', text: `[frac:${T - 1}|${T}]` }, { key: 'vn', text: `[frac:1|${T}]`, trap: 'no_comp' }],
        accept: [{ v: 'vv' }],
        diagnose: [{ when: { v: 'v1' }, kind: 'only_one', fb: `這是「剛好一次正面」的機率；至少一次還包含 2 次以上。` }, { when: { v: 'vn' }, kind: 'no_comp', fb: '這是「全部反面」的機率，還要用 1 去減。' }],
        hints: ['P(A) = 1 − P(A 的相反)。', `1 − [frac:1|${T}]。`, `= [frac:${T - 1}|${T}]。`],
      }, rng);
      return { stem: [], story: `擲一枚硬幣 ${k} 次，至少出現一次正面的機率是多少？`, params: { type }, answer: { identity: true }, answerText: `[frac:${T - 1}|${T}]`, steps: [s1, s2] };
    }),
  };

  SB.register(pack);
})();
