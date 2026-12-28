// 內容包：多項式的除法（二次式 ÷ 一次式，長除法，直式）
// 2026-12-28 改成直式：整題只有一個長除法，照「相除 → 乘回去 → 相減」做兩輪，最後寫出商式與餘式。跟上課簡報同一種寫法。
//   國中（poly-div）：每一項都寫 x，跟國中八上簡報一樣
//   數B（poly-div-b）：只寫係數（分離係數），上面標 x²、x、常數，跟數B第一冊簡報一樣
// ⚠️ p、q、r 的出法不要動：題路的紀錄用種子重建題目，動了舊題會換數字。
(function () {
  const { buildStep, makeWith, nz, rnd, num, sg, pn, op, term, lin } = SB.tools;

  function pack(id, coef) {
    const kinds = {
      ...(coef ? { lead_wrong: '沒有用最前面的數相除' } : { lead_pow: '相除時次方算錯' }),
      back_sign: '乘回除式時正負號錯',
      ...(coef ? { back_add: '乘回去算成用加的' } : { back_miss: '乘回去時漏乘' }),
      rev_sub: '相減的順序反了', sub_sign: '相減時沒有每一項都變號', quot_sign: '商的正負號錯', rem_sign: '餘式的正負號錯',
    };
    return {
      id, grade: coef ? '數B 第1冊' : '八上', title: coef ? '長除法' : '多項式的除法',
      unit: coef ? '3-1 多項式的基本概念與四則運算' : '乘法公式與多項式（多項式的除法）',
      pitch: `長除法：相除 → 乘回去 → 相減，一輪一輪做。${coef ? '只寫係數，位置對齊就代表 x 的次方；' : ''}減的時候每一項都要變號。`,
      kinds,
      stepLabels: { lead: '商的第一項', back1: '第一次乘回去', q1: '第一次相減', quot: '商的第二項', back2: '第二次乘回去', q2: '第二次相減', result: '寫出商式與餘式' },
      make: makeWith(id, (rng) => {
        const p = nz(rng, -6, 6), q = nz(rng, -7, 7), r = rnd(rng, -6, 6);
        const b = p + q, c = p * q + r;
        if (!b || !c) return null;
        const dividend = lin([[1, 'x²'], [b, 'x'], [c, '']]), divisor = `x ${op(p)}`;
        const X = (n, s) => (coef ? num(n) : term(n, 'x', s)), K = (n) => (coef ? num(n) : sg(n)); // x 項、常數項在直式裡的寫法

        const s1 = buildStep({
          key: 'lead', dup: coef,
          goal: coef ? '商的第一項：被除式最前面的數 ÷ 除式最前面的數' : '商的第一項：被除式的最高次項 ÷ 除式的最高次項',
          line: coef ? ['1 ÷ 1 =', { slot: 'k' }] : ['x² ÷ x =', { slot: 'k' }],
          cards: coef
            ? [{ key: 'kk', text: '1' }, b !== 1 && { key: 'kb', text: num(b), trap: 'lead_wrong' }, p !== 1 && p !== b && { key: 'kp', text: num(p), trap: 'lead_wrong' }]
            : [{ key: 'kk', text: 'x' }, { key: 'k2', text: 'x²', trap: 'lead_pow' }, { key: 'k1', text: '1', trap: 'lead_pow' }],
          accept: [{ k: 'kk' }],
          diagnose: coef
            ? [{ when: { k: 'kb' }, kind: 'lead_wrong', fb: `${num(b)} 是第二個數。只看最前面的數：1 ÷ 1 = 1。` }, { when: { k: 'kp' }, kind: 'lead_wrong', fb: `${num(p)} 是除式的第二個數。只看最前面的數：1 ÷ 1 = 1。` }]
            : [{ when: { k: 'k2' }, kind: 'lead_pow', fb: '相除時次方要相減：x² ÷ x = x。' }, { when: { k: 'k1' }, kind: 'lead_pow', fb: 'x² 是 x × x，除掉一個 x 還剩一個：x² ÷ x = x。' }],
          hints: ['每一輪都只看最前面的那一項。', coef ? '被除式最前面是 1，除式最前面也是 1。' : 'x² 是 x × x，除以 x 剩下什麼？', coef ? '1 ÷ 1 = 1，寫在上面。' : 'x² ÷ x = x，寫在上面。'],
        }, rng);

        const back = (key, m, first) => buildStep({
          key, dup: coef, fallback: coef ? '前一格放乘回除式第一個數的結果，後一格放乘回第二個數的結果。' : '前一格放乘回 x 的結果，後一格放乘回常數的結果。',
          orderFb: '卡片都選對了，只是位置要換：同一次方的要上下對齊。',
          goal: `把商的${first ? '第一' : '第二'}項乘回除式 ${divisor}，對齊寫在下面`,
          line: coef
            ? [`${num(m)} × 1 =`, { slot: 'u' }, `，${num(m)} × ${pn(p)} =`, { slot: 'v' }]
            : [`${first ? 'x' : pn(m)} × (${divisor}) =`, { slot: 'u' }, { slot: 'v' }],
          cards: coef
            ? [{ key: 'uu', text: num(m) }, { key: 'vv', text: num(m * p) }, { key: 'vs', text: num(-m * p), trap: 'back_sign' }, ![m * p, -m * p].includes(m + p) && { key: 'va', text: num(m + p), trap: 'back_add' }]
            : [
              { key: 'uu', text: first ? 'x²' : term(m, 'x') }, { key: 'vv', text: first ? term(p, 'x', true) : sg(m * p) },
              { key: 'vs', text: first ? term(-p, 'x', true) : sg(-m * p), trap: 'back_sign' },
              (first || Math.abs(m) !== 1) && { key: 'vm', text: sg(p), trap: 'back_miss' },
            ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { v: 'vs' }, kind: 'back_sign', fb: `連同正負號一起乘：${first && !coef ? `x × ${pn(p)} = ${term(p, 'x')}` : `${num(m)} × ${pn(p)} = ${num(m * p)}`}。` },
            coef && { when: { v: 'va' }, kind: 'back_add', fb: `是「乘」回去，不是相加：${num(m)} × ${pn(p)} = ${num(m * p)}。` },
            !coef && { when: { v: 'vm' }, kind: 'back_miss', fb: `除式的 ${num(p)} 也要乘：${first ? `x × ${pn(p)} = ${term(p, 'x')}` : `${num(m)} × ${pn(p)} = ${num(m * p)}`}。` },
          ],
          hints: [
            '商的這一項，要乘除式裡的每一項。',
            coef ? `第一格是 ${num(m)} × 1，第二格是 ${num(m)} × ${pn(p)}。` : `第一格是 ${first ? 'x' : num(m)} × x，第二格是 ${first ? 'x' : num(m)} × ${pn(p)}。`,
            coef ? `第一格是 ${num(m)}，第二格是 ${num(m * p)}。` : `第一格是 ${first ? 'x²' : term(m, 'x')}，第二格是 ${first ? term(p, 'x') : num(m * p)}。`,
          ],
        }, rng);
        const s2 = back('back1', 1, true);

        const s3 = buildStep({
          key: 'q1', dup: coef,
          goal: coef ? '上面減下面：x² 那一欄會消掉，算 x 那一欄' : '上面減下面：x² 會消掉，算 x 項',
          line: coef ? [`${num(b)} − ${pn(p)} =`, { slot: 'v' }] : [`(${lin([[1, 'x²'], [b, 'x']])}) − (${lin([[1, 'x²'], [p, 'x']])}) =`, { slot: 'v' }],
          cards: [{ key: 'vr', text: X(-q), trap: 'rev_sub' }, { key: 'vv', text: X(q) }, { key: 'vw', text: X(b + p), trap: 'sub_sign' }],
          accept: [{ v: 'vv' }],
          diagnose: [
            { when: { v: 'vr' }, kind: 'rev_sub', fb: `是上面減下面：${num(b)} − ${pn(p)} = ${num(q)}，順序不能反。` },
            { when: { v: 'vw' }, kind: 'sub_sign', fb: `減掉 ${X(p)}，等於加上 ${X(-p)}：${num(b)} − ${pn(p)} = ${num(q)}。` },
          ],
          hints: ['最前面那一欄一定會消掉，只要算下一欄。', `${X(b)} 減掉 ${X(p)}。`, `${num(b)} − ${pn(p)} = ${num(q)}，寫 ${X(q)}。`],
        }, rng);

        const alt = [c, b].find((v) => Math.abs(v) !== Math.abs(q));
        const s4 = buildStep({
          key: 'quot', dup: coef,
          goal: coef ? '把下一個數帶下來。商的第二項：剩下最前面的數 ÷ 除式最前面的數' : '把常數帶下來。商的第二項：剩下的最高次項 ÷ 除式的最高次項',
          line: coef ? [`${num(q)} ÷ 1 =`, { slot: 'k' }] : [`${term(q, 'x')} ÷ x =`, { slot: 'k' }],
          cards: [
            { key: 'kk', text: K(q) }, { key: 'kw', text: K(-q), trap: 'quot_sign' },
            coef ? alt !== undefined && { key: 'kl', text: num(alt), trap: 'lead_wrong' } : { key: 'kx', text: term(q, 'x', true), trap: 'lead_pow' },
          ],
          accept: [{ k: 'kk' }],
          diagnose: [
            { when: { k: 'kw' }, kind: 'quot_sign', fb: `要連同正負號一起除：${coef ? `${num(q)} ÷ 1` : `${term(q, 'x')} ÷ x`} = ${num(q)}。` },
            coef ? { when: { k: 'kl' }, kind: 'lead_wrong', fb: `用剩下那一列最前面的數來除：${num(q)} ÷ 1 = ${num(q)}。` } : { when: { k: 'kx' }, kind: 'lead_pow', fb: `除以 x，x 就約掉了：${term(q, 'x')} ÷ x = ${num(q)}。` },
          ],
          hints: ['跟第一輪一樣，只看最前面的那一項。', coef ? `剩下那一列最前面是 ${num(q)}。` : `${term(q, 'x')} 是幾個 x？`, `商的第二項是 ${num(q)}。`],
        }, rng);

        const s5 = back('back2', q, false);

        const s6 = buildStep({
          key: 'q2', dup: coef,
          goal: '再減一次：上面減下面，剩下的就是餘式',
          line: coef ? [`${num(c)} − ${pn(q * p)} =`, { slot: 'v' }] : [`(${lin([[q, 'x'], [c, '']])}) − (${lin([[q, 'x'], [q * p, '']])}) =`, { slot: 'v' }],
          cards: [r !== 0 && { key: 'vr', text: num(-r), trap: 'rev_sub' }, { key: 'vv', text: num(r) }, { key: 'vw', text: num(c + q * p), trap: 'sub_sign' }],
          accept: [{ v: 'vv' }],
          diagnose: [
            { when: { v: 'vr' }, kind: 'rev_sub', fb: `是上面減下面：${num(c)} − ${pn(q * p)} = ${num(r)}，順序不能反。` },
            { when: { v: 'vw' }, kind: 'sub_sign', fb: `減的時候要變號：${num(c)} − ${pn(q * p)} = ${num(r)}。` },
          ],
          hints: ['前面那一欄會消掉，只剩最後一欄。', `${num(c)} 減掉 ${num(q * p)}。`, `${num(c)} − ${pn(q * p)} = ${num(r)}，餘式是 ${num(r)}。`],
        }, rng);

        const s7 = buildStep({
          key: 'result', fallback: '括號裡放商式，最後一格放餘式。', orderFb: '卡片都選對了，只是位置要換：括號裡放商式，最後一格放餘式。',
          goal: '看直式寫出來：被除式 = 除式 × 商式 + 餘式',
          line: [`${dividend} = (${divisor})(`, { slot: 'Q' }, ') +', { slot: 'R' }],
          cards: [
            { key: 'QQ', text: `x ${op(q)}` }, { key: 'RR', text: pn(r) },
            { key: 'Qw', text: `x ${op(b + p)}`, trap: 'sub_sign' },
            r !== 0 && { key: 'Rw', text: pn(-r), trap: 'rem_sign' },
          ],
          accept: [{ Q: 'QQ', R: 'RR' }],
          diagnose: [
            { when: { Q: 'Qw' }, kind: 'sub_sign', fb: `商式看直式最上面那一列：${coef ? `1 和 ${num(q)}，就是 ` : ''}x ${op(q)}。` },
            { when: { R: 'Rw' }, kind: 'rem_sign', fb: `餘式是最後相減的結果 ${num(r)}，正負號照抄。` },
          ],
          hints: ['商式在直式的最上面，餘式在最下面。', `商式 x ${op(q)}，餘式 ${num(r)}。`, `乘回去檢查：(${divisor})(x ${op(q)}) ${op(r)} = ${dividend}。`],
        }, rng);

        const back0 = '乘回去', lab = (t, w) => (w ? { t, w, c: 'n' } : { t, c: 'n' });
        const grid = {
          type: 'div', cols: 4, coef,
          rows: [
            ...(coef ? [{ c: ['', { t: 'x²', c: 'h' }, { t: 'x', c: 'h' }, { t: '常數', c: 'h' }] }] : []),
            { r: 'quo', c: ['', '', { slot: 'k', k: 0, c: 'q' }, { slot: 'k', k: 3, c: 'q' }] },
            { r: 'num', c: [{ t: coef ? `1　${num(p)}` : divisor, c: 'd' }, { t: coef ? '1' : 'x²', c: 't l' }, { t: X(b, true), c: 't' }, { t: K(c), c: 't' }] },
            { r: 'back', at: 1, c: [lab(back0), { slot: 'u', k: 1 }, { slot: 'v', k: 1 }, ''] },
            { at: 2, rule: [2, 5] },
            { r: 'rem', at: 2, c: [lab('相減'), '', { slot: 'v', k: 2 }, { t: K(c), at: 3, w: '' }] },
            { r: 'back', at: 4, c: [lab(back0), '', { slot: 'u', k: 4 }, { slot: 'v', k: 4 }] },
            { at: 5, rule: [3, 5] },
            { r: 'rem', at: 5, c: [lab('相減'), '', '', { slot: 'v', k: 5, c: 'o' }] },
          ],
        };
        return {
          stem: [`(${dividend}) ÷ (${divisor})`], task: '用長除法求商式和餘式', params: { p, q, r }, answer: { identity: true },
          answerText: `商式 x ${op(q)}，餘式 ${num(r)}`, steps: [s1, s2, s3, s4, s5, s6, s7], grid,
        };
      }),
    };
  }

  SB.register(pack('poly-div', false));
  SB.register(pack('poly-div-b', true));
})();
