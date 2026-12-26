// 內容包：排列、重複排列、組合（數B 第4冊 1-2～1-4）
// 選了要排順序 → P(n, k)；只選不排 → C(n, k) = P(n, k) ÷ k!；每一個都有 n 種選擇、可以重複 → nᵏ。
// 誘答卡來自「該用 P 用了 C（或反過來）」「底數和次方對調」「多乘一項」「次方算成相乘」。
(function () {
  const { buildStep, makeWith, rnd, pick } = SB.tools;
  const fact = (n) => { let v = 1; for (let i = 2; i <= n; i++) v *= i; return v; };
  const Pv = (n, k) => fact(n) / fact(n - k), Cv = (n, k) => Pv(n, k) / fact(k);
  const prod = (n, k) => { const a = []; for (let i = 0; i < k; i++) a.push(n - i); return a.join(' × '); };

  const pack = {
    id: 'perm-comb', grade: '數B 第4冊', title: '排列、重複排列、組合', unit: '1-2 排列、1-3 重複排列、1-4 組合',
    pitch: '要排順序用 P(n, k)，只選不排用 C(n, k) = P(n, k) ÷ k!；每次都有 n 種、可以重複就是 nᵏ。',
    kinds: { perm_comb: '排列和組合用反', base_exp: '底數和次方對調', extra: '多乘了一項', no_div: '組合忘了除以 k!', pow_mul: '次方算成相乘' },
    stepLabels: { choose: '選公式', calc: '計算' },
    make: makeWith('perm-comb', (rng) => {
      const type = pick(rng, ['perm', 'rep', 'comb']);
      if (type === 'perm') {
        const n = rnd(rng, 5, 9), k = rnd(rng, 2, 4);
        if (k + 1 > n) return null;
        const who = pick(rng, [['位同學', '排成一列', '種排法'], ['本不同的書', '排在書架上', '種排法'], ['位候選人', '分別擔任不同的幹部', '種選法']]);
        const s1 = buildStep({
          key: 'choose', goal: '先想：順序不同算不同嗎？同一個可以重複嗎？',
          line: ['方法數 =', { slot: 'f' }],
          cards: [{ key: 'ff', text: `P(${n}, ${k})` }, { key: 'fc', text: `C(${n}, ${k})`, trap: 'perm_comb' }, { key: 'fr', text: `${n}^${k}`, trap: 'base_exp' }],
          accept: [{ f: 'ff' }],
          diagnose: [
            { when: { f: 'fc' }, kind: 'perm_comb', fb: '選出來的人位置不同就算不同，有順序 → 用 P。' },
            { when: { f: 'fr' }, kind: 'base_exp', fb: `同一個不能重複出現，第二個只剩 ${n - 1} 種，不是每次都 ${n} 種。` },
          ],
          hints: ['有沒有順序？', '位置（順序）不同算不同 → 排列 P。', `P(${n}, ${k})。`],
        }, rng);
        const s2 = buildStep({
          key: 'calc', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: `P(${n}, ${k}) 從 ${n} 往下乘 ${k} 個數`,
          line: [`P(${n}, ${k}) =`, { slot: 'u' }, '=', { slot: 'v' }],
          cards: [
            { key: 'uu', text: prod(n, k) }, { key: 'ux', text: prod(n, k + 1), trap: 'extra' },
            { key: 'vv', text: String(Pv(n, k)) }, { key: 'vx', text: String(Pv(n, k + 1)), trap: 'extra' },
          ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { u: 'ux' }, kind: 'extra', fb: `只選 ${k} 個，乘 ${k} 項就好。` },
            { when: { v: 'vx' }, kind: 'extra', fb: `${prod(n, k)}，乘 ${k} 項。` },
          ],
          hints: [`P(n, k) 從 n 開始往下乘 k 個數。`, `${prod(n, k)}。`, `= ${Pv(n, k)}。`],
        }, rng);
        return { stem: [], story: `從 ${n} ${who[0]}中選出 ${k} ${who[0].slice(0, 1)}${who[1]}，共有幾${who[2]}？`, params: { type }, answer: { identity: true }, answerText: `${Pv(n, k)} ${who[2]}`, steps: [s1, s2] };
      }

      if (type === 'rep') {
        const n = rnd(rng, 3, 6), k = rnd(rng, 2, 4);
        if (n === k || n ** k > 2000) return null;
        const ctx = pick(rng, [
          [`${k} 封不同的信投入 ${n} 個郵筒`, '封信', '種投法'],
          [`${k} 位同學各自從 ${n} 家餐廳選一家吃午餐`, '位同學', '種選法'],
          [`擲一顆 ${n} 面骰子 ${k} 次`, '次', '種結果'],
        ]);
        const s1 = buildStep({
          key: 'choose', goal: '先想：順序不同算不同嗎？同一個可以重複嗎？',
          line: ['方法數 =', { slot: 'f' }],
          cards: [k > n && n * k !== n ** k && { key: 'fm', text: `${n} × ${k}`, trap: 'pow_mul' }, { key: 'ff', text: `${n}^${k}` }, { key: 'fs', text: `${k}^${n}`, trap: 'base_exp' }, k <= n && { key: 'fp', text: `P(${n}, ${k})`, trap: 'perm_comb' }],
          accept: [{ f: 'ff' }],
          diagnose: [{ when: { f: 'fm' }, kind: 'pow_mul', fb: `每一${ctx[1].slice(0, 1)}都有 ${n} 種，要連乘 ${k} 次：${n}^${k}。` }, 
            { when: { f: 'fs' }, kind: 'base_exp', fb: `看「誰在選」：${k} ${ctx[1]}，每一${ctx[1].slice(0, 1)}有 ${n} 種 → ${n} × ${n} × …（${k} 個）。` },
            { when: { f: 'fp' }, kind: 'perm_comb', fb: '可以重複選同一個，每次都有 ' + n + ' 種，不是越選越少。' },
          ],
          hints: [`每一${ctx[1].slice(0, 1)}有幾種選擇？`, `每一${ctx[1].slice(0, 1)}都有 ${n} 種，共 ${k} ${ctx[1]}。`, `${n}^${k}。`],
        }, rng);
        const s2 = buildStep({
          key: 'calc', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: `算出 ${n}^${k}`,
          line: [`${n}^${k} =`, { slot: 'v' }],
          cards: [k ** n !== n ** k && k ** n !== n * k && k ** n < 1e6 && { key: 'vs', text: String(k ** n), trap: 'base_exp' }, { key: 'vv', text: String(n ** k) }, n * k !== n ** k && { key: 'vm', text: String(n * k), trap: 'pow_mul' }],
          accept: [{ v: 'vv' }],
          diagnose: [{ when: { v: 'vs' }, kind: 'base_exp', fb: `是 ${n} 的 ${k} 次方，不是 ${k} 的 ${n} 次方。` }, { when: { v: 'vm' }, kind: 'pow_mul', fb: `${n}^${k} 是 ${k} 個 ${n} 相乘，不是 ${n} × ${k}。` }],
          hints: [`${n}^${k} 是 ${k} 個 ${n} 相乘。`, `${Array(k).fill(n).join(' × ')}。`, `= ${n ** k}。`],
        }, rng);
        return { stem: [], story: `${ctx[0]}，共有幾${ctx[2]}？`, params: { type }, answer: { identity: true }, answerText: `${n ** k} ${ctx[2]}`, steps: [s1, s2] };
      }

      const n = rnd(rng, 5, 10), k = rnd(rng, 2, 4);
      if (k >= n - 1) return null;
      const who = pick(rng, [['位同學', '當代表'], ['種配料', '加在披薩上'], ['題', '作答（題目不分先後）']]);
      const s1 = buildStep({
        key: 'choose', goal: '先想：順序不同算不同嗎？同一個可以重複嗎？',
        line: ['方法數 =', { slot: 'f' }],
        cards: [{ key: 'fr', text: `${n}^${k}`, trap: 'base_exp' }, { key: 'ff', text: `C(${n}, ${k})` }, { key: 'fp', text: `P(${n}, ${k})`, trap: 'perm_comb' }],
        accept: [{ f: 'ff' }],
        diagnose: [{ when: { f: 'fr' }, kind: 'base_exp', fb: '同一個不能重複選，也不排順序。' }, { when: { f: 'fp' }, kind: 'perm_comb', fb: '選到同一組，順序不同也是同一種 → 不排順序，用 C。' }],
        hints: ['有沒有順序？', '選到同一組就算同一種 → 組合 C。', `C(${n}, ${k})。`],
      }, rng);
      const s2 = buildStep({
        key: 'calc', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: `C(${n}, ${k}) = P(${n}, ${k}) ÷ ${k}!`,
        line: [`C(${n}, ${k}) =`, { slot: 'u' }, '=', { slot: 'v' }],
        cards: [
          { key: 'uu', text: `[frac:${prod(n, k)}|${k}!]` }, { key: 'un', text: prod(n, k), trap: 'no_div' },
          { key: 'vv', text: String(Cv(n, k)) }, { key: 'vn', text: String(Pv(n, k)), trap: 'no_div' },
        ],
        accept: [{ u: 'uu', v: 'vv' }],
        diagnose: [
          { when: { u: 'un' }, kind: 'no_div', fb: `這是排列數，同一組被算了 ${k}! 次，要再除以 ${k}!。` },
          { when: { v: 'vn' }, kind: 'no_div', fb: `${Pv(n, k)} 是 P(${n}, ${k})，還要除以 ${k}! = ${fact(k)}。` },
        ],
        hints: ['C(n, k) = P(n, k) ÷ k!。', `[frac:${prod(n, k)}|${k}!]。`, `= ${Cv(n, k)}。`],
      }, rng);
      return { stem: [], story: `從 ${n} ${who[0]}中選出 ${k} ${who[0].slice(0, 1)}${who[1]}，共有幾種選法？`, params: { type }, answer: { identity: true }, answerText: `${Cv(n, k)} 種`, steps: [s1, s2] };
    }),
  };

  SB.register(pack);
})();
