// 內容包：多項式的除法（二次式 ÷ 一次式，長除法）
// 長除法第一次相減 → 求商的第二項並乘回去 → 第二次相減得餘式 → 寫成「被除式 = 除式 × 商式 + 餘式」。
// 誘答卡來自「相減時沒有變號」「餘式的正負號錯」。
(function () {
  const { buildStep, makeWith, nz, rnd, num, pn, op, term, lin } = SB.tools;

  const pack = {
    id: 'poly-div', grade: '八上', title: '多項式的除法', unit: '乘法公式與多項式（多項式的除法）',
    pitch: '長除法：商的每一項乘回除式，再用減的；減的時候每一項都要變號。最後用「被除式 = 除式 × 商式 + 餘式」檢查。',
    kinds: { rev_sub: '相減的順序反了', sub_sign: '相減時沒有每一項都變號', rem_sign: '餘式的正負號錯', quot_sign: '商的正負號錯', back_sign: '乘回除式時正負號錯' },
    stepLabels: { q1: '第一次相減', quot: '商的第二項', q2: '第二次相減', result: '寫出商式與餘式' },
    make: makeWith('poly-div', (rng) => {
      const p = nz(rng, -6, 6), q = nz(rng, -7, 7), r = rnd(rng, -6, 6);
      const b = p + q, c = p * q + r;
      if (!b || !c) return null;
      const dividend = lin([[1, 'x²'], [b, 'x'], [c, '']]), divisor = `x ${op(p)}`;
      const s1 = buildStep({
        key: 'q1', goal: `商的第一項是 x，乘回去是 ${lin([[1, 'x²'], [p, 'x']])}，再用減的`,
        line: [`(${lin([[1, 'x²'], [b, 'x']])}) − (${lin([[1, 'x²'], [p, 'x']])}) =`, { slot: 'v' }],
        cards: [{ key: 'vr', text: term(-q, 'x'), trap: 'rev_sub' }, { key: 'vv', text: term(q, 'x') }, { key: 'vw', text: term(b + p, 'x'), trap: 'sub_sign' }],
        accept: [{ v: 'vv' }],
        diagnose: [{ when: { v: 'vr' }, kind: 'rev_sub', fb: `是前面減後面：${num(b)} − ${pn(p)} = ${num(q)}，順序不能反。` }, { when: { v: 'vw' }, kind: 'sub_sign', fb: `減掉 ${term(p, 'x')}，等於加上 ${term(-p, 'x')}：${num(b)} − ${pn(p)} = ${num(q)}。` }],
        hints: ['x² 會減掉，只剩 x 項。', `${term(b, 'x')} − (${term(p, 'x')})。`, `${num(b)} − ${pn(p)} = ${num(q)}，是 ${term(q, 'x')}。`],
      }, rng);
      const back = lin([[q, 'x'], [q * p, '']]);
      const s2 = buildStep({
        key: 'quot', fallback: '上面放商的第二項，下面放它乘回除式的結果。', orderFb: '卡片都選對了，只是位置要換：上面放商的第二項，下面放它乘回除式的結果。',
        goal: `商的第二項：用剩下的 ${term(q, 'x')} 除以 x，再乘回除式 ${divisor}`,
        line: [`${term(q, 'x')} ÷ x =`, { slot: 'k' }, { br: 1 }, `乘回 (${divisor})，得`, { slot: 'b' }],
        cards: [
          { key: 'kk', text: num(q) }, { key: 'kw', text: num(-q), trap: 'quot_sign' },
          { key: 'bb', text: back }, { key: 'bw', text: lin([[q, 'x'], [-q * p, '']]), trap: 'back_sign' },
        ],
        accept: [{ k: 'kk', b: 'bb' }],
        diagnose: [
          { when: { k: 'kw' }, kind: 'quot_sign', fb: `${term(q, 'x')} ÷ x 要連同正負號算，等於 ${num(q)}。` },
          { when: { b: 'bw' }, kind: 'back_sign', fb: `${num(q)} 要乘進每一項：${pn(q)} × ${pn(p)} = ${num(q * p)}。` },
        ],
        hints: [`${term(q, 'x')} 是幾個 x？`, `商的第二項是 ${num(q)}。`, `${pn(q)} × (${divisor}) = ${back}。`],
      }, rng);
      const s4 = buildStep({
        key: 'q2', goal: '用減的：每一項都要減，剩下的就是餘式',
        line: [`(${lin([[q, 'x'], [c, '']])}) − (${back}) =`, { slot: 'v' }],
        cards: [r !== 0 && { key: 'vr', text: num(-r), trap: 'rev_sub' }, { key: 'vv', text: num(r) }, { key: 'vw', text: num(c + q * p), trap: 'sub_sign' }],
        accept: [{ v: 'vv' }],
        diagnose: [{ when: { v: 'vr' }, kind: 'rev_sub', fb: `是前面減後面：${num(c)} − ${pn(q * p)} = ${num(r)}，順序不能反。` }, { when: { v: 'vw' }, kind: 'sub_sign', fb: `常數項也要變號：${num(c)} − ${pn(q * p)} = ${num(r)}。` }],
        hints: ['x 項會減掉，只剩常數。', `${num(c)} − ${pn(q * p)}。`, `餘式是 ${num(r)}。`],
      }, rng);
      const s3 = buildStep({
        key: 'result', fallback: '括號裡放商式，最後一格放餘式。', orderFb: '卡片都選對了，只是位置要換：括號裡放商式，最後一格放餘式。',
        goal: '被除式 = 除式 × 商式 + 餘式',
        line: [`${dividend} = (${divisor})(`, { slot: 'Q' }, ') +', { slot: 'R' }],
        cards: [
          { key: 'QQ', text: `x ${op(q)}` }, { key: 'RR', text: pn(r) },
          { key: 'Qw', text: `x ${op(b + p)}`, trap: 'sub_sign' },
          r !== 0 && { key: 'Rw', text: pn(-r), trap: 'rem_sign' },
        ],
        accept: [{ Q: 'QQ', R: 'RR' }],
        diagnose: [
          { when: { Q: 'Qw' }, kind: 'sub_sign', fb: `商式是長除法上面的 x 和 ${num(q)}：x ${op(q)}。` },
          { when: { R: 'Rw' }, kind: 'rem_sign', fb: `餘式是最後相減的結果 ${num(r)}，正負號照抄。` },
        ],
        hints: ['商式是長除法上面那一行。', `商式 x ${op(q)}，餘式 ${num(r)}。`, `乘回去檢查：(${divisor})(x ${op(q)}) ${op(r)} = ${dividend}。`],
      }, rng);
      return { stem: [`(${dividend}) ÷ (${divisor})`], task: '用長除法求商式和餘式', params: { p, q, r }, answer: { identity: true }, answerText: `商式 x ${op(q)}，餘式 ${num(r)}`, steps: [s1, s2, s4, s3] };
    }),
  };

  SB.register(pack);
})();
