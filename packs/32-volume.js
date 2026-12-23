// 內容包：柱體與錐體的體積、圓柱的表面積（答案用 π 表示）
// 題型：圓柱體積、圓錐體積、正四角錐體積、圓柱表面積。
// 誘答卡來自「直徑當半徑」「底面積用了周長」「錐體忘了 × 1/3」「1/3 寫成 1/2」「只算一個底面」「側面積算錯」「π 不見了」。
(function () {
  const { buildStep, makeWith, rnd, pick } = SB.tools;
  const P = (v) => (v === 1 ? 'π' : `${v}π`);

  const pack = {
    id: 'volume', grade: '九下', title: '表面積與體積', unit: '立體圖形（柱體與錐體）',
    pitch: '柱體體積 = 底面積 × 高；錐體體積 = 底面積 × 高 × 1/3；圓柱表面積 = 兩個底面積 + 側面積（底面周長 × 高）。',
    kinds: { pi_sq: '相加時把 π 寫成 π²', half_third: '錐體體積乘成 1/2',
      use_diameter: '直徑當成半徑', circ_area: '底面積用了周長（2πr）', no_third: '錐體忘了乘 1/3', half_not_third: '1/3 寫成 1/2',
      perimeter_area: '正方形面積用了周長', one_base: '只算了一個底面', side_wrong: '側面積的底面周長算錯', drop_pi: 'π 不見了',
    },
    stepLabels: { radius: '求半徑', base: '底面積', third: '錐體的係數', vol: '體積', base2: '兩個底面積', side: '側面積', total: '表面積' },
    make: makeWith('volume', (rng) => {
      const type = pick(rng, ['cyl', 'cone', 'pyr', 'area']);
      const steps = [];
      if (type === 'pyr') {
        const a = rnd(rng, 2, 9), h = 3 * rnd(rng, 1, 5), B = a * a, V = (B * h) / 3;
        steps.push(buildStep({
          key: 'base', goal: '底面是正方形：底面積 = 邊長 × 邊長',
          line: [`底面積 = ${a} × ${a} =`, { slot: 'b' }],
          cards: [{ key: 'bb', text: String(B) }, 4 * a !== B && { key: 'bp', text: String(4 * a), trap: 'perimeter_area' }, { key: 'b2', text: String(2 * a), trap: 'perimeter_area' }],
          accept: [{ b: 'bb' }],
          diagnose: [
            { when: { b: 'bp' }, kind: 'perimeter_area', fb: `${4 * a} 是周長。面積是 ${a} × ${a}。` },
            { when: { b: 'b2' }, kind: 'perimeter_area', fb: `${a} × ${a} 是 ${a} 乘 ${a}，不是 ${a} + ${a}。` },
          ],
          hints: ['正方形面積 = 邊長 × 邊長。', `${a} × ${a}。`, `底面積是 ${B}。`],
        }, rng));
        steps.push(third(rng));
        steps.push(buildStep({
          key: 'vol', goal: '錐體體積 = 底面積 × 高 × 1/3',
          line: [`體積 = ${B} × ${h} × [frac:1|3] =`, { slot: 'v' }],
          cards: [B * h % 2 === 0 && { key: 'vh', text: String((B * h) / 2), trap: 'half_third' }, { key: 'vv', text: String(V) }, { key: 'vn', text: String(B * h), trap: 'no_third' }],
          accept: [{ v: 'vv' }],
          diagnose: [{ when: { v: 'vh' }, kind: 'half_third', fb: '乘 1/2 是三角形的面積；錐體的體積是乘 1/3。' }, { when: { v: 'vn' }, kind: 'no_third', fb: `${B * h} 是同底同高的柱體體積，錐體還要乘 1/3。` }],
          hints: [`${B} × ${h} = ${B * h}。`, '再乘 1/3（除以 3）。', `體積是 ${V}。`],
        }, rng));
        return { stem: [], story: `一個正四角錐，底面是邊長 ${a} 公分的正方形，高 ${h} 公分。求它的體積。`, params: { type, a, h }, answer: { identity: true }, answerText: `${V} 立方公分`, steps };
      }

      const r = rnd(rng, 2, 9), useD = rng() < 0.45, R2 = r * r;
      const size = useD ? `底面直徑 ${2 * r} 公分` : `底面半徑 ${r} 公分`;
      if (useD) {
        steps.push(buildStep({
          key: 'radius', goal: '公式裡用的是半徑：半徑 = 直徑 ÷ 2',
          line: [`半徑 = ${2 * r} ÷ 2 =`, { slot: 'r' }],
          cards: [{ key: 'r4', text: String(4 * r), trap: 'use_diameter' }, { key: 'rr', text: String(r) }, { key: 'rd', text: String(2 * r), trap: 'use_diameter' }],
          accept: [{ r: 'rr' }],
          diagnose: [{ when: { r: 'r4' }, kind: 'use_diameter', fb: `半徑是直徑的一半，要除以 2，不是乘 2。` }, { when: { r: 'rd' }, kind: 'use_diameter', fb: `題目給的是直徑，半徑是它的一半：${2 * r} ÷ 2 = ${r}。` }],
          hints: ['題目給的是直徑還是半徑？', '半徑是直徑的一半。', `半徑是 ${r}。`],
        }, rng));
      }

      if (type === 'area') {
        const h = rnd(rng, 2, 12), S2 = 2 * R2, Sd = 2 * r * h;
        steps.push(buildStep({
          key: 'base2', goal: '圓柱有上、下兩個底面',
          line: [`兩個底面積 = π × ${r}² × 2 =`, { slot: 'b' }],
          cards: [{ key: 'bb', text: P(S2) }, { key: 'b1', text: P(R2), trap: 'one_base' }, (useD ? { key: 'bd', text: P(2 * 4 * R2), trap: 'use_diameter' } : false)],
          accept: [{ b: 'bb' }],
          diagnose: [
            { when: { b: 'b1' }, kind: 'one_base', fb: `${P(R2)} 只是一個底面，圓柱有兩個底面：× 2。` },
            { when: { b: 'bd' }, kind: 'use_diameter', fb: `要用半徑 ${r}，不是直徑 ${2 * r}。` },
          ],
          hints: ['圓面積 = π × 半徑²。', `一個底面是 ${P(R2)}。`, `兩個是 ${P(S2)}。`],
        }, rng));
        steps.push(buildStep({
          key: 'side', goal: '側面展開是長方形：長 = 底面周長 2πr，寬 = 高',
          line: [`側面積 = 2π × ${r} × ${h} =`, { slot: 's' }],
          cards: [{ key: 'ss', text: P(Sd) }, { key: 'sw', text: P(r * h), trap: 'side_wrong' }, R2 * h !== Sd && { key: 'sr', text: P(R2 * h), trap: 'side_wrong' }],
          accept: [{ s: 'ss' }],
          diagnose: [
            { when: { s: 'sw' }, kind: 'side_wrong', fb: `底面周長是 2πr = ${P(2 * r)}，再乘高 ${h}。` },
            { when: { s: 'sr' }, kind: 'side_wrong', fb: `${P(R2 * h)} 是體積。側面積是底面周長 × 高。` },
          ],
          hints: ['把側面攤開，是一個長方形。', `長方形的長是底面周長 2π × ${r} = ${P(2 * r)}。`, `${P(2 * r)} × ${h} = ${P(Sd)}。`],
        }, rng));
        steps.push(buildStep({
          key: 'total', goal: '表面積 = 兩個底面積 + 側面積',
          line: [`表面積 = ${P(S2)} + ${P(Sd)} =`, { slot: 't' }],
          cards: [{ key: 't2', text: `${S2 + Sd}π²`, trap: 'pi_sq' }, { key: 'tt', text: P(S2 + Sd) }, { key: 'tp', text: String(S2 + Sd), trap: 'drop_pi' }],
          accept: [{ t: 'tt' }],
          diagnose: [{ when: { t: 't2' }, kind: 'pi_sq', fb: `像 ${S2}x + ${Sd}x = ${S2 + Sd}x 一樣，相加時 π 不會變成 π²。` }, { when: { t: 'tp' }, kind: 'drop_pi', fb: `${P(S2)} + ${P(Sd)} 像 ${S2}x + ${Sd}x 一樣，π 要留著。` }],
          hints: ['兩個都有 π，可以合併。', `${S2} + ${Sd} = ${S2 + Sd}。`, `是 ${P(S2 + Sd)}。`],
        }, rng));
        return { stem: [], story: `一個圓柱，${size}、高 ${h} 公分。求它的表面積（用 π 表示）。`, params: { type, r, h, useD }, answer: { identity: true }, answerText: `${P(S2 + Sd)} 平方公分`, steps };
      }

      const cone = type === 'cone';
      const h = cone ? (r % 3 === 0 ? rnd(rng, 2, 12) : 3 * rnd(rng, 1, 4)) : rnd(rng, 2, 12);
      steps.push(buildStep({
        key: 'base', goal: '底面是圓：底面積 = π × 半徑²',
        line: [`底面積 = π × ${r}² =`, { slot: 'b' }],
        cards: [!useD && { key: 'bp', text: String(R2), trap: 'drop_pi' }, { key: 'bb', text: P(R2) }, { key: 'bc', text: P(2 * r), trap: 'circ_area' }, (useD ? { key: 'bd', text: P(4 * R2), trap: 'use_diameter' } : false)],
        accept: [{ b: 'bb' }],
        diagnose: [{ when: { b: 'bp' }, kind: 'drop_pi', fb: '答案用 π 表示，π 要留著。' }, 
          { when: { b: 'bc' }, kind: 'circ_area', fb: `2πr = ${P(2 * r)} 是圓周長。圓面積是 π × ${r}² = ${P(R2)}。` },
          { when: { b: 'bd' }, kind: 'use_diameter', fb: `要用半徑 ${r}，不是直徑 ${2 * r}。` },
        ],
        hints: ['圓面積 = π × 半徑 × 半徑。', `${r}² = ${R2}。`, `底面積是 ${P(R2)}。`],
      }, rng));
      if (cone) steps.push(third(rng));
      const V = cone ? (R2 * h) / 3 : R2 * h;
      steps.push(buildStep({
        key: 'vol', goal: cone ? '錐體體積 = 底面積 × 高 × 1/3' : '柱體體積 = 底面積 × 高',
        line: [`體積 = ${P(R2)} × ${h}${cone ? ' × [frac:1|3]' : ''} =`, { slot: 'v' }],
        cards: [!cone && r !== 2 && { key: 'vc', text: P(2 * r * h), trap: 'circ_area' }, 
          { key: 'vv', text: P(V) },
          cone ? { key: 'vn', text: P(R2 * h), trap: 'no_third' } : { key: 'vp', text: String(V), trap: 'drop_pi' },
          cone && { key: 'vp', text: String(V), trap: 'drop_pi' },
        ],
        accept: [{ v: 'vv' }],
        diagnose: [{ when: { v: 'vc' }, kind: 'circ_area', fb: `要用底面「積」${P(R2)} 去乘高，不是底面周長 ${P(2 * r)}。` }, 
          { when: { v: 'vn' }, kind: 'no_third', fb: `${P(R2 * h)} 是同底同高的圓柱體積，圓錐還要乘 1/3。` },
          { when: { v: 'vp' }, kind: 'drop_pi', fb: '答案用 π 表示，π 要留著。' },
        ],
        hints: [`${R2} × ${h} = ${R2 * h}。`, cone ? '再乘 1/3（除以 3）。' : 'π 要留著。', `體積是 ${P(V)}。`],
      }, rng));
      return { stem: [], story: `一個${cone ? '圓錐' : '圓柱'}，${size}、高 ${h} 公分。求它的體積（用 π 表示）。`, params: { type, r, h, useD }, answer: { identity: true }, answerText: `${P(V)} 立方公分`, steps };
    }),
  };

  function third(rng) {
    return buildStep({
      key: 'third', goal: '錐體的體積是同底同高柱體的幾分之幾？',
      line: ['錐體體積 = 底面積 × 高 ×', { slot: 'k' }],
      cards: [{ key: 'kk', text: '[frac:1|3]' }, { key: 'kh', text: '[frac:1|2]', trap: 'half_not_third' }, { key: 'k1', text: '1', trap: 'no_third' }],
      accept: [{ k: 'kk' }],
      diagnose: [
        { when: { k: 'kh' }, kind: 'half_not_third', fb: '三角形面積才是 ÷ 2。錐體體積是同底同高柱體的 1/3。' },
        { when: { k: 'k1' }, kind: 'no_third', fb: '那是柱體。錐體只有同底同高柱體的 1/3。' },
      ],
      hints: ['想想看：一個圓錐倒水，要倒幾次才能裝滿同底同高的圓柱？', '要倒 3 次。', '乘 1/3。'],
    }, rng);
  }

  SB.register(pack);
})();
