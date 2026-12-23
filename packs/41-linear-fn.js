// 內容包：求線型函數的式子（已知圖形通過兩點）
// 兩點代入 y = ax + b 得聯立方程式 → 相減求 a → 代回求 b → 寫出 y = ax + b。
// 誘答卡來自「x、y 代反」「a 算成倒數」「相減的順序不一致」「移項沒有變號」「a、b 放反」。
(function () {
  const { buildStep, makeWith, rnd, nz, gcd, num, pn, term, lin, fracText } = SB.tools;
  const FT = (n, d) => { const g = gcd(n, d); n /= g; d /= g; if (d < 0) { n = -n; d = -d; } return d === 1 ? num(n) : fracText(n, d); };
  const E = (x, y) => (x === 0 ? `${num(y)} = b` : `${num(y)} = ${term(x, 'a')} + b`);

  const pack = {
    id: 'linear-fn', grade: '八下', title: '求線型函數', unit: '線型函數（求函數的式子）',
    pitch: '把兩個點的 x、y 代入 y = ax + b，得到 a、b 的聯立方程式；兩式相減先求 a，再代回求 b。',
    kinds: { xy_swap: 'x、y 代反了', a_inverted: 'a 算成倒數', sub_order: '相減的順序不一致（正負號錯）', move_sign: '移項沒有變號', ab_swap: 'a、b 放反了' },
    stepLabels: { sub: '兩點代入', a: '相減求 a', b: '代回求 b', write: '寫出函數' },
    make: makeWith('linear-fn', (rng) => {
      const a = nz(rng, -4, 4), b = rnd(rng, -9, 9), x1 = rnd(rng, -5, 5), x2 = rnd(rng, -5, 6);
      if (x1 === x2 || x1 === 0) return null; // 第一個點的 x 不是 0，代回求 b 才有意義
      if (a === -1) return null; // a = −1 時把點的 x、y 對調後還在同一條線上，「x、y 代反了」的誘答就不算錯
      const y1 = a * x1 + b, y2 = a * x2 + b;
      if (Math.abs(y1) > 30 || Math.abs(y2) > 30 || x1 === y1 || x2 === y2) return null;
      const dx = x2 - x1, dy = y2 - y1;
      const s1 = buildStep({
        key: 'sub', goal: '點 (x, y) 代入 y = ax + b：x 換成點的第一個數，y 換成第二個數',
        line: [{ slot: 'e' }, '，', { slot: 'f' }],
        cards: [
          { key: 'e1', text: E(x1, y1) }, { key: 'e2', text: E(x2, y2) },
          { key: 's1', text: E(y1, x1), trap: 'xy_swap' }, { key: 's2', text: E(y2, x2), trap: 'xy_swap' },
        ],
        accept: [{ e: 'e1', f: 'e2' }, { e: 'e2', f: 'e1' }],
        diagnose: [
          { when: { e: ['s1', 's2'] }, kind: 'xy_swap', fb: '點 (x, y) 的第一個數是 x、第二個數是 y：y 寫在等號左邊。' },
          { when: { f: ['s1', 's2'] }, kind: 'xy_swap', fb: '點 (x, y) 的第一個數是 x、第二個數是 y：y 寫在等號左邊。' },
        ],
        hints: ['y = ax + b，把 x、y 換成點的坐標。', `(${num(x1)}, ${num(y1)})：x = ${num(x1)}、y = ${num(y1)}。`, `${E(x1, y1)}。`],
      }, rng);
      const s2 = buildStep({
        key: 'a', goal: '兩式相減，b 就消掉了（兩邊都用「第二式 − 第一式」）',
        line: [`${num(y2)} − ${pn(y1)} = (${num(x2)} − ${pn(x1)})a，a =`, { slot: 'a' }],
        cards: [
          { key: 'aa', text: num(a) }, { key: 'as', text: num(-a), trap: 'sub_order' },
          Math.abs(a) !== 1 && { key: 'ai', text: FT(dx, dy), trap: 'a_inverted' },
        ],
        accept: [{ a: 'aa' }],
        diagnose: [
          { when: { a: 'as' }, kind: 'sub_order', fb: `兩邊都要用同一個順序相減：${num(dy)} = ${term(dx, 'a')}。` },
          { when: { a: 'ai' }, kind: 'a_inverted', fb: `${num(dy)} = ${term(dx, 'a')}，a = ${num(dy)} ÷ ${pn(dx)}，不是倒過來。` },
        ],
        hints: [`左邊：${num(y2)} − ${pn(y1)} = ${num(dy)}。`, `右邊：(${num(x2)} − ${pn(x1)})a = ${term(dx, 'a')}。`, `a = ${num(dy)} ÷ ${pn(dx)} = ${num(a)}。`],
      }, rng);
      const s3 = buildStep({
        key: 'b', goal: `把 a = ${num(a)} 代回第一式，求 b`,
        line: [`${num(y1)} = ${num(x1)} × ${pn(a)} + b，b =`, { slot: 'b' }],
        cards: [b !== 0 && y1 !== 0 && { key: 'bn', text: num(-b), trap: 'move_sign' }, { key: 'bb', text: num(b) }, y1 + x1 * a !== b && { key: 'bw', text: num(y1 + x1 * a), trap: 'move_sign' }],
        accept: [{ b: 'bb' }],
        diagnose: [{ when: { b: 'bn' }, kind: 'move_sign', fb: `b = ${num(y1)} − ${pn(x1 * a)} = ${num(b)}，順序不能反。` }, { when: { b: 'bw' }, kind: 'move_sign', fb: `${num(x1 * a)} 移到左邊要變號：b = ${num(y1)} − ${pn(x1 * a)} = ${num(b)}。` }],
        hints: [`${num(x1)} × ${pn(a)} = ${num(x1 * a)}。`, `${num(y1)} = ${num(x1 * a)} + b。`, `b = ${num(b)}。`],
      }, rng);
      const ans = lin([[a, 'x'], [b, '']]), sw = lin([[b, 'x'], [a, '']]);
      const s4 = buildStep({
        key: 'write', goal: `a = ${num(a)}、b = ${num(b)} 代回 y = ax + b`,
        line: ['y =', { slot: 'y' }],
        cards: [{ key: 'yy', text: ans }, sw !== ans && { key: 'yw', text: sw, trap: 'ab_swap' }, { key: 'yz', text: lin([[-a, 'x'], [b, '']]), trap: 'sub_order' }],
        accept: [{ y: 'yy' }],
        diagnose: [
          { when: { y: 'yw' }, kind: 'ab_swap', fb: 'a 是 x 的係數，b 是常數項。' },
          { when: { y: 'yz' }, kind: 'sub_order', fb: `a = ${num(a)}，正負號照抄。` },
        ],
        hints: ['y = ax + b。', `a 放在 x 前面，b 是常數。`, `y = ${ans}。`],
      }, rng);
      if (!s1 || !s4) return null;
      return {
        stem: [], story: `線型函數 y = ax + b 的圖形通過 (${num(x1)}, ${num(y1)}) 和 (${num(x2)}, ${num(y2)})。求這個函數。`,
        params: { a, b, x1, x2 }, answer: { points: [[x1, y1], [x2, y2]], vars: { a, b } }, answerText: `y = ${ans}`, steps: [s1, s2, s3, s4],
      };
    }),
  };

  SB.register(pack);
})();
