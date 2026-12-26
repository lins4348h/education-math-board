// 內容包：指數律的化簡與求值（數B 第3冊 4-1）
// 同底數相乘指數相加、相除指數相減；a⁰ = 1、a^(−n) = 1 ÷ aⁿ；a^(p/q)：先把底數寫成某數的 q 次方。
// 誘答卡來自「相乘時指數相乘」「相除時指數相加」「負指數當成負數」「零次方當成 0」「次方的次方用加的」「次方當成乘法」。
(function () {
  const { buildStep, makeWith, rnd, pick, num } = SB.tools;
  const pw = (a, e) => `${a}^${num(e)}`;
  const val = (a, e) => (e >= 0 ? num(a ** e) : `[frac:1|${a ** -e}]`);

  const mulTxt = (a, n) => (n === 1 ? String(a) : Array(n).fill(a).join(' × ')); // 2, 3 → 2 × 2 × 2

  const pack = {
    id: 'exp-b', grade: '數B 第3冊', title: '指數律的化簡與求值', unit: '4-1 指數',
    pitch: '同底數相乘指數相加、相除指數相減；負指數是倒數，零次方是 1；分數指數先把底數寫成次方。',
    kinds: { swap_be: '底數和次方對調', base_keep: '底數沒有換掉',
      mul_exp: '同底數相乘時指數相乘', div_add: '相除時指數相加', neg_exp: '負指數當成負數', zero_pow: '零次方當成 0',
      add_exp: '次方的次方用加的', times: '次方當成乘法',
    },
    stepLabels: { law: '用指數律', val: '求值', base: '底數寫成次方' },
    make: makeWith('exp-b', (rng) => {
      const type = pick(rng, ['int', 'neg', 'rat']);
      if (type !== 'rat') {
        const a = pick(rng, [2, 3, 5]), m = rnd(rng, -3, 5), n = rnd(rng, -4, 4), k = rnd(rng, -3, 4);
        const e = m + n - k;
        if (!m || !n || !k || m === 1 || n === 1 || k === 1) return null;
        if (type === 'int' ? !(e >= 2 && a ** e <= 625) : !(e <= 0 && a ** -e <= 125)) return null;
        const stem = `${pw(a, m)} × ${pw(a, n)} ÷ ${pw(a, k)}`;
        const wm = m * n - k, wd = m + n + k;
        const s1 = buildStep({
          key: 'law', goal: '同底數：相乘指數相加，相除指數相減',
          line: [`${stem} =`, { slot: 'p' }],
          cards: [
            { key: 'pp', text: pw(a, e) },
            wm !== e && { key: 'pm', text: pw(a, wm), trap: 'mul_exp' },
            wd !== e && wd !== wm && { key: 'pd', text: pw(a, wd), trap: 'div_add' },
          ],
          accept: [{ p: 'pp' }],
          diagnose: [
            { when: { p: 'pm' }, kind: 'mul_exp', fb: '同底數相乘，指數是「相加」，不是相乘。' },
            { when: { p: 'pd' }, kind: 'div_add', fb: '除以 a 的次方，指數要「減」掉。' },
          ],
          hints: ['相乘指數相加，相除指數相減。', `${num(m)} + ${num(n)} − ${num(k)}`.replace(/\+ −(\d)/g, '+ (−$1)').replace(/− −(\d)/g, '− (−$1)') + '。', `= ${pw(a, e)}。`],
        }, rng);
        const s2 = buildStep({
          key: 'val', goal: e < 0 ? '負指數是倒數' : e === 0 ? '想一想：0 次方是多少？' : '算出次方',
          line: [`${pw(a, e)} =`, { slot: 'v' }],
          cards: [e < 0 && { key: 'vm', text: `−${val(a, e)}`, trap: 'neg_exp' }, e === 0 && { key: 'vb', text: String(a), trap: 'zero_pow' }, e > 1 && e ** a !== a ** e && e ** a !== a * e && e ** a < 1e5 && { key: 'vs', text: num(e ** a), trap: 'swap_be' }, 
            { key: 'vv', text: val(a, e) },
            e < 0 && { key: 'vn', text: num(-(a ** -e)), trap: 'neg_exp' },
            e === 0 && { key: 'vz', text: '0', trap: 'zero_pow' },
            e > 1 && a * e !== a ** e && { key: 'vt', text: num(a * e), trap: 'times' },
          ],
          accept: [{ v: 'vv' }],
          diagnose: [{ when: { v: 'vb' }, kind: 'zero_pow', fb: '不是 0 的數，0 次方都是 1，不是它自己。' }, { when: { v: 'vs' }, kind: 'swap_be', fb: `底數是 ${a}、次方是 ${e}，不要對調。` }, { when: { v: 'vm' }, kind: 'neg_exp', fb: '負指數是倒數，正負號不變。' }, 
            { when: { v: 'vn' }, kind: 'neg_exp', fb: `負指數不是負數：${pw(a, e)} = 1 ÷ ${a}^${-e}。` },
            { when: { v: 'vz' }, kind: 'zero_pow', fb: '不是 0 的數，0 次方是 1。' },
            { when: { v: 'vt' }, kind: 'times', fb: `${a}^${e} 是 ${e} 個 ${a} 相乘，不是 ${a} × ${e}。` },
          ],
          hints: [e < 0 ? `${pw(a, e)} = [frac:1|${a}^${-e}]。` : e === 0 ? `${a} ÷ ${a} 的指數相減，剛好是 0。` : `${e} 個 ${a} 相乘。`, e === 0 ? `${a} ÷ ${a} 等於多少？` : `${a}^${Math.abs(e)} = ${mulTxt(a, Math.abs(e))}。`, `= ${val(a, e)}。`],
        }, rng);
        if (!s1 || !s2 || s1.cards.length < 2 || s2.cards.length < 2) return null;
        return { stem: [stem], task: '計算', params: { type }, answer: { identity: true }, answerText: val(a, e), steps: [s1, s2] };
      }

      // rat：b^(p/q)，b = t^q
      const t = pick(rng, [2, 3, 4, 5]), q = pick(rng, [2, 3]), p = pick(rng, [2, 3, -1, -2]);
      if (Math.abs(p) === q || (q === 2 && p % 2 === 0) || t ** q > 125 || t ** Math.abs(p) > 125) return null;
      const b = t ** q, E = `[frac:${num(p)}|${q}]`;
      const stem = `${b}^${E}`;
      const s1 = buildStep({
        key: 'base', goal: `把 ${b} 寫成 ${t} 的次方；次方的次方，指數相乘`,
        line: [`${stem} = (${t}^${q})^${E} =`, { slot: 'w' }],
        cards: [{ key: 'wb', text: pw(b, p), trap: 'base_keep' }, { key: 'ww', text: pw(t, p) }, { key: 'wa', text: `${t}^[frac:${num(q * q + p)}|${q}]`, trap: 'add_exp' }],
        accept: [{ w: 'ww' }],
        diagnose: [{ when: { w: 'wb' }, kind: 'base_keep', fb: `底數要換成 ${t}：${b} = ${t}^${q}。` }, { when: { w: 'wa' }, kind: 'add_exp', fb: `次方的次方是指數「相乘」：${q} × ${E} = ${num(p)}。` }],
        hints: [`${b} 是 ${t} 的幾次方？`, `${q} × ${E} = ${num(p)}。`, `= ${pw(t, p)}。`],
      }, rng);
      const s2 = buildStep({
        key: 'val', goal: p < 0 ? '負指數是倒數' : '算出次方',
        line: [`${pw(t, p)} =`, { slot: 'v' }],
        cards: [p < 0 && { key: 'vm', text: `−${val(t, p)}`, trap: 'neg_exp' }, p > 1 && p ** t !== t ** p && p ** t !== t * p && p ** t < 1e5 && { key: 'vs', text: num(p ** t), trap: 'swap_be' }, 
          { key: 'vv', text: val(t, p) },
          p < 0 && { key: 'vn', text: num(-(t ** -p)), trap: 'neg_exp' },
          p > 1 && t * p !== t ** p && { key: 'vt', text: num(t * p), trap: 'times' },
        ],
        accept: [{ v: 'vv' }],
        diagnose: [{ when: { v: 'vs' }, kind: 'swap_be', fb: `底數是 ${t}、次方是 ${p}，不要對調。` }, { when: { v: 'vm' }, kind: 'neg_exp', fb: '負指數是倒數，正負號不變。' }, 
          { when: { v: 'vn' }, kind: 'neg_exp', fb: `負指數不是負數：${pw(t, p)} = 1 ÷ ${t}^${-p}。` },
          { when: { v: 'vt' }, kind: 'times', fb: `${t}^${p} 是 ${p} 個 ${t} 相乘。` },
        ],
        hints: [p < 0 ? '負指數是倒數。' : `${p} 個 ${t} 相乘。`, `${t}^${Math.abs(p)} = ${mulTxt(t, Math.abs(p))}。`, `= ${val(t, p)}。`],
      }, rng);
      if (!s2 || s2.cards.length < 2) return null;
      return { stem: [stem], task: '計算', params: { type }, answer: { identity: true }, answerText: val(t, p), steps: [s1, s2] };
    }),
  };

  SB.register(pack);
})();
