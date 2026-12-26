// 內容包：期望值（數B 第4冊 2-3）
// E(X) = 每個值 × 它的機率，再全部加起來；彩券的期望值要扣掉成本，等於 0 才公平。
// 誘答卡來自「沒有乘機率，直接平均」「忘了扣成本」「判斷有利不利錯」。
(function () {
  const { buildStep, makeWith, rnd, pick, shuffle, gcd, num, fracText } = SB.tools;
  const Q = (n, d) => { const g = gcd(Math.abs(n), d) || 1; n /= g; d /= g; return d === 1 ? num(n) : n < 0 ? `−${fracText(-n, d)}` : fracText(n, d); };

  const pack = {
    id: 'expect', grade: '數B 第4冊', title: '期望值', unit: '2-3 期望值',
    pitch: '期望值 = 每個值乘上它的機率再相加；彩券要扣掉買的錢，期望值是 0 才公平。',
    kinds: { no_prize: '只算成本，漏了獎金', no_weight: '沒有乘機率，直接平均', no_cost: '忘了扣掉成本', cmp: '期望值和 0 的大小比錯', judge: '有利、不利判斷錯' },
    stepLabels: { sum: '值 × 機率再相加', net: '扣掉成本', judge: '判斷公平' },
    make: makeWith('expect', (rng) => {
      const type = pick(rng, ['table', 'lottery']);
      if (type === 'table') {
        const D = pick(rng, [4, 5, 6, 8, 10]), c1 = rnd(rng, 1, D - 2), c2 = rnd(rng, 1, D - c1 - 1), c3 = D - c1 - c2;
        const xs = shuffle(rng, [0, 5, 10, 20, 50, 100]).slice(0, 3).sort((p, q) => p - q), cs = [c1, c2, c3];
        const tot = xs.reduce((s, x, i) => s + x * cs[i], 0), sx = xs[0] + xs[1] + xs[2];
        if (tot * 3 === sx * D) return null;
        const terms = xs.map((x, i) => `${x} × ${Q(cs[i], D)}`).join(' + ');
        const s1 = buildStep({
          key: 'sum', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: '每個獎金乘上它的機率，再全部加起來',
          line: ['E(X) =', { slot: 'u' }, '=', { slot: 'v' }],
          cards: [
            { key: 'uu', text: terms }, { key: 'un', text: `[frac:${xs.join(' + ')}|3]`, trap: 'no_weight' },
            { key: 'vv', text: Q(tot, D) }, { key: 'vn', text: Q(sx, 3), trap: 'no_weight' },
          ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { u: 'un' }, kind: 'no_weight', fb: '三種獎金的機率不一樣，不能直接平均，要乘上各自的機率。' },
            { when: { v: 'vn' }, kind: 'no_weight', fb: `[frac:${sx}|3] 是直接平均；期望值要乘機率：${terms}。` },
          ],
          hints: ['E(X) = x₁p₁ + x₂p₂ + x₃p₃。', `${terms}。`, `= ${Q(tot, D)}。`],
        }, rng);
        const tbl = xs.map((x, i) => `${x} 元的機率 ${Q(cs[i], D)}`).join('、');
        return { stem: [], story: `抽獎可能得到的獎金 X：${tbl}。求期望值 E(X)。`, params: { type }, answer: { identity: true }, answerText: `${Q(tot, D)} 元`, steps: [s1] };
      }

      const c = pick(rng, [10, 20, 50]), D = pick(rng, [100, 200, 500, 1000]), dl = pick(rng, [-5, -3, -2, -1, 0]); // 發行的人不會倒賠：總獎金 ≤ 賣出的錢，期望值 ≤ 0
      if (c + dl <= 0) return null;
      const W = D * (c + dl);
      const s1 = buildStep({
        key: 'net', goal: `中獎的期望獎金，再扣掉買彩券的 ${c} 元`,
        line: [`E = ${W} × [frac:1|${D}] − ${c} =`, { slot: 'v' }],
        cards: [{ key: 'vc', text: num(-c), trap: 'no_prize' }, { key: 'vv', text: num(dl) }, { key: 'vx', text: String(c + dl), trap: 'no_cost' }],
        accept: [{ v: 'vv' }],
        diagnose: [{ when: { v: 'vc' }, kind: 'no_prize', fb: `還要加上中獎的期望獎金 ${W} × [frac:1|${D}] = ${c + dl}。` }, { when: { v: 'vx' }, kind: 'no_cost', fb: `${W} × [frac:1|${D}] = ${c + dl}，還要扣掉 ${c} 元成本。` }],
        hints: ['淨期望值 = 獎金 × 中獎機率 − 成本。', `${W} × [frac:1|${D}] = ${c + dl}。`, `${c + dl} − ${c} = ${num(dl)}。`],
      }, rng);
      const i = dl < 0 ? 0 : dl === 0 ? 1 : 2, CM = ['<', '=', '>'], SAY = ['對買的人不利', '公平', '對買的人有利'];
      const s2 = buildStep({
        key: 'judge', fallback: '前一格放 >、< 或 =，後一格放判斷的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放 >、< 或 =，後一格放判斷的結果。',
        goal: `期望值是 ${num(dl)}：先和 0 比，再判斷公不公平`,
        line: [num(dl), { slot: 's' }, '0，所以', { slot: 'j' }],
        cards: [
          ...CM.map((t, j) => ({ key: 's' + j, text: t, trap: j === i ? undefined : 'cmp' })),
          ...SAY.map((t, j) => ({ key: 'j' + j, text: t, trap: j === i ? undefined : 'judge' })),
        ],
        accept: [{ s: 's' + i, j: 'j' + i }],
        diagnose: [
          { when: { s: [0, 1, 2].filter((j) => j !== i).map((j) => 's' + j) }, kind: 'cmp', fb: `${num(dl)} ${dl < 0 ? '是負數，比 0 小' : '和 0 一樣大'}。` },
          { when: { j: [0, 1, 2].filter((j) => j !== i).map((j) => 'j' + j) }, kind: 'judge', fb: `期望值是 ${num(dl)}，${dl < 0 ? '平均每買一張會虧錢' : '平均不賺也不虧'}。` },
        ],
        hints: ['期望值是平均每買一張賺或虧多少。', '小於 0 對買的人不利，等於 0 公平，大於 0 對買的人有利。', `${num(dl)} ${CM[i]} 0，${SAY[i]}。`],
      }, rng);
      return {
        stem: [], story: `一種彩券每張 ${c} 元，共發行 ${D} 張，只有 1 張中獎，獎金 ${W} 元。買一張的期望值（扣掉成本）是多少？公平嗎？`,
        params: { type }, answer: { identity: true }, answerText: `${num(dl)} 元，${dl < 0 ? '對買的人不利' : dl > 0 ? '對買的人有利' : '公平'}`, steps: [s1, s2],
      };
    }),
  };

  SB.register(pack);
})();
