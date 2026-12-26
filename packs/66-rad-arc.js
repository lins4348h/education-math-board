// 內容包：度與弧度、扇形弧長與面積、同界角（數B 第2冊 1-1）
// 度換弧度乘 [frac:π|180]、弧度換度乘 [frac:180|π]；弧長 s = rθ、面積 = [frac:1|2]rs（θ 要用弧度）；同界角差 360° 的整數倍。
// 誘答卡來自「換算的分數上下顛倒」「忘了 π」「直接用度數算弧長」「面積忘了乘 [frac:1|2]」「減的圈數不對」。
(function () {
  const { buildStep, makeWith, rnd, pick, gcd, num } = SB.tools;
  const RAD = (k, m) => { const g = gcd(k, m); k /= g; m /= g; const top = k === 1 ? 'π' : `${k}π`; return m === 1 ? top : `[frac:${top}|${m}]`; }; // kπ/m
  const Qf = (k, m) => { const g = gcd(k, m); k /= g; m /= g; return m === 1 ? String(k) : `[frac:${k}|${m}]`; };

  const pack = {
    id: 'rad-arc', grade: '數B 第2冊', title: '弧度、扇形、同界角', unit: '1-1 角度的基本性質',
    pitch: '度換弧度乘 π/180，弧度換度乘 180/π；弧長 = 半徑 × 弧度、面積 = 1/2 × 半徑 × 弧長；同界角差 360° 的整數倍。',
    kinds: { flip: '換算用的分數上下顛倒', no_pi: '忘了寫 π', pi_360: '把 π 當成 360°', deg_in: '弧長直接用度數算', no_half: '扇形面積忘了乘 1/2', not_min: '減的圈數不對' },
    stepLabels: { conv: '換算', arc: '弧長', area: '面積', cot: '減掉整圈' },
    make: makeWith('rad-arc', (rng) => {
      const type = pick(rng, ['deg', 'rad', 'arc', 'cot']);
      if (type === 'deg') {
        const t = pick(rng, [30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360, 15, 18, 36, 72]);
        const s1 = buildStep({
          key: 'conv', fallback: '前一格放要乘的換算分數，後一格放換算的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放要乘的換算分數，後一格放換算的結果。',
        goal: '180° = π 弧度：度換成弧度，要乘上多少？',
          line: [`${t} ×`, { slot: 'f' }, '=', { slot: 'v' }],
          cards: [
            { key: 'ff', text: '[frac:π|180]' }, { key: 'fx', text: '[frac:180|π]', trap: 'flip' },
            { key: 'vv', text: RAD(t, 180) }, { key: 'vn', text: Qf(t, 180), trap: 'no_pi' },
          ],
          accept: [{ f: 'ff', v: 'vv' }],
          diagnose: [
            { when: { f: 'fx' }, kind: 'flip', fb: '180° = π，所以 1° = [frac:π|180]。度換弧度是乘 [frac:π|180]。' },
            { when: { v: 'vn' }, kind: 'no_pi', fb: `${t} × [frac:π|180]，π 要留下來：${RAD(t, 180)}。` },
          ],
          hints: ['1° 是 180° 的 [frac:1|180]，所以 1° = [frac:π|180]。', `${t} × [frac:π|180]，約分。`, `= ${RAD(t, 180)}。`],
        }, rng);
        return { stem: [], story: `把 ${t}° 換成弧度。`, params: { type }, answer: { identity: true }, answerText: RAD(t, 180), steps: [s1] };
      }
      if (type === 'rad') {
        const t = pick(rng, [30, 45, 60, 90, 120, 135, 150, 180, 210, 240, 270, 300, 330, 36, 72]), R = RAD(t, 180);
        const s1 = buildStep({
          key: 'conv', fallback: '前一格放要乘的換算分數，後一格放換算的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放要乘的換算分數，後一格放換算的結果。',
        goal: 'π 弧度 = 180°：弧度換成度，要乘上多少？',
          line: [`${R} ×`, { slot: 'f' }, '=', { slot: 'v' }],
          cards: [{ key: 'ff', text: '[frac:180|π]' }, { key: 'fx', text: '[frac:π|180]', trap: 'flip' }, { key: 'vv', text: `${t}°` }],
          accept: [{ f: 'ff', v: 'vv' }],
          diagnose: [{ when: { f: 'fx' }, kind: 'flip', fb: 'π = 180°，弧度換成度是乘 [frac:180|π]，π 才會消掉。' }],
          hints: ['π 要約掉，所以 π 放在分母。', `${R} × [frac:180|π]。`, `= ${t}°。`],
        }, rng);
        return { stem: [], story: `把 ${R} 換成度。`, params: { type }, answer: { identity: true }, answerText: `${t}°`, steps: [s1] };
      }
      if (type === 'arc') {
        const r = rnd(rng, 2, 12), t = pick(rng, [30, 45, 60, 90, 120, 135, 150]), rad = RAD(t, 180), sT = RAD(r * t, 180);
        const s0 = buildStep({
          key: 'conv', fallback: '前一格放要乘的換算分數，後一格放換算的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放要乘的換算分數，後一格放換算的結果。',
        goal: `弧長公式的角要用弧度，先把 ${t}° 換成弧度`,
          line: [`${t} × [frac:π|180] =`, { slot: 'v' }],
          cards: [{ key: 'vv', text: rad }, { key: 'vn', text: Qf(t, 180), trap: 'no_pi' }, { key: 'vh', text: RAD(t, 360), trap: 'pi_360' }],
          accept: [{ v: 'vv' }],
          diagnose: [
            { when: { v: 'vn' }, kind: 'no_pi', fb: `π 要留下來：${rad}。` },
            { when: { v: 'vh' }, kind: 'pi_360', fb: 'π 是 180°，不是 360°。' },
          ],
          hints: ['180° = π。', `${t} 和 180 約分。`, `${t}° = ${rad}。`],
        }, rng);
        const s1 = buildStep({
          key: 'arc', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: '弧長 = 半徑 × 圓心角（弧度）',
          line: ['弧長 =', { slot: 'u' }, '=', { slot: 'v' }],
          cards: [
            { key: 'uu', text: `${r} × ${rad}` }, { key: 'ud', text: `${r} × ${t}`, trap: 'deg_in' },
            { key: 'vv', text: sT }, { key: 'vd', text: String(r * t), trap: 'deg_in' },
          ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { u: 'ud' }, kind: 'deg_in', fb: `弧長公式的角要用弧度：${t}° = ${rad}。` },
            { when: { v: 'vd' }, kind: 'deg_in', fb: `${r} × ${rad}，角要先換成弧度。` },
          ],
          hints: ['s = rθ，θ 用弧度。', `${t}° = ${rad}。`, `${r} × ${rad} = ${sT}。`],
        }, rng);
        const A = RAD(r * r * t, 360), A2 = RAD(r * r * t, 180);
        const s2 = buildStep({
          key: 'area', fallback: '前一格放列好的算式，後一格放算出來的結果。', orderFb: '卡片都選對了，只是位置要換：前一格放列好的算式，後一格放算出來的結果。',
        goal: '扇形面積 = [frac:1|2] × 半徑 × 弧長',
          line: ['面積 =', { slot: 'u' }, '=', { slot: 'v' }],
          cards: [
            { key: 'uu', text: `[frac:1|2] × ${r} × ${sT}` }, { key: 'un', text: `${r} × ${sT}`, trap: 'no_half' },
            { key: 'vv', text: A }, { key: 'vn', text: A2, trap: 'no_half' },
          ],
          accept: [{ u: 'uu', v: 'vv' }],
          diagnose: [
            { when: { u: 'un' }, kind: 'no_half', fb: '扇形面積是 [frac:1|2] × r × s，像三角形一樣要乘 [frac:1|2]。' },
            { when: { v: 'vn' }, kind: 'no_half', fb: `${r} × ${sT} 還要乘 [frac:1|2]。` },
          ],
          hints: ['面積 = [frac:1|2]rs。', `[frac:1|2] × ${r} × ${sT}。`, `= ${A}。`],
        }, rng);
        return { stem: [], story: `扇形的半徑是 ${r}，圓心角是 ${t}°，求弧長和面積。`, params: { type }, answer: { identity: true }, answerText: `弧長 ${sT}，面積 ${A}`, steps: [s0, s1, s2] };
      }
      // cot：最小正同界角
      const base = rnd(rng, 1, 359), k = rnd(rng, 1, 4), neg = rng() < 0.4;
      const th = neg ? base - 360 * k : base + 360 * k;
      if (Math.abs(th) > 1500) return null;
      const kx = k >= 2 ? k - 1 : k + 1, vx = neg ? th + 360 * kx : th - 360 * kx;
      const s1 = buildStep({
        key: 'cot', fallback: '前一格放圈數，後一格放算出來的角度。', orderFb: '卡片都選對了，只是位置要換：前一格放圈數，後一格放算出來的角度。',
        goal: neg ? '負角加上整圈，加到落在 0°～360° 之間' : '減掉整圈，減到落在 0°～360° 之間',
        line: [`${num(th)}° ${neg ? '+' : '−'} 360° ×`, { slot: 'k' }, '=', { slot: 'v' }],
        cards: [
          { key: 'kk', text: String(k) }, { key: 'kx', text: String(kx), trap: 'not_min' },
          { key: 'vv', text: `${base}°` }, { key: 'vx', text: `${num(vx)}°`, trap: 'not_min' },
        ],
        accept: [{ k: 'kk', v: 'vv' }],
        diagnose: [
          { when: { k: 'kx' }, kind: 'not_min', fb: `${neg ? '加' : '減'} ${kx} 圈得到 ${num(vx)}°，不在 0°～360° 之間。` },
          { when: { v: 'vx' }, kind: 'not_min', fb: `最小正同界角要在 0°～360° 之間，${num(vx)}° 不是。` },
        ],
        hints: [`${num(th)} ÷ 360 大約是幾圈？`, `${neg ? '加' : '減'} ${k} 圈。`, `${num(th)}° ${neg ? '+' : '−'} ${360 * k}° = ${base}°。`],
      }, rng);
      return { stem: [], story: `求 ${num(th)}° 的最小正同界角。`, params: { type }, answer: { identity: true }, answerText: `${base}°`, steps: [s1] };
    }),
  };

  SB.register(pack);
})();
