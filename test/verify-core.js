// 自動驗算（瀏覽器 test.html 與 node test/run.mjs 共用）
// 原則：不用內容包自己的算法，而是把「正解卡放進算式行」後的整行文字，用獨立的求值器代回答案檢查。
(function (root) {
  // ---------- 獨立求值器：+ − × ÷ 括號、隱含乘法、x y（數列另有 d、n、r，連比另有 k，線型函數另有 a、b）、圓周率 π、比例式 a : b = c : d、次方（^、²、³）、分數 (a)/(b)、根號 √ ----------
  // 數B 第2批（2026-12-14）加上：絕對值 |x − 3|、對數 log₂8／log 100（底數寫成下標，沒寫是 10）、坐標 (3, −2)（見 rel）
  // 數B 第3批：階乘 5!、排列 P(7, 3)、組合 C(8, 3)
  // 數B 第4批：三角函數 sin 30°、cos 120°、tan 45°（角度一律用度；° 只是單位，照樣略過）
  const fact = (n) => { if (!Number.isInteger(n) || n < 0 || n > 170) throw new Error('階乘要是 0 以上的整數'); let v = 1; for (let i = 2; i <= n; i++) v *= i; return v; };
  const SUBS = '₀₁₂₃₄₅₆₇₈₉';
  function evaluate(src, env) {
    const s = src.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/²/g, '^2').replace(/³/g, '^3').replace(/°/g, ''); // 度數符號只是單位
    const toks = s.match(/sin|cos|tan|log[₀-₉]*|[PC](?=\()|\d+(?:\.\d+)?|[xydnrkab]|[-+*/()^√π|!,]/g) || [];
    if (toks.join('').replace(/log[₀-₉]*/g, '').length !== s.replace(/log[₀-₉]*/g, '').replace(/\s/g, '').length) throw new Error('有看不懂的字');
    let i = 0;
    const peek = () => toks[i];
    const next = () => toks[i++];
    function expr() {
      let v = term();
      while (peek() === '+' || peek() === '-') { const o = next(); const r = term(); v = o === '+' ? v + r : v - r; }
      return v;
    }
    function term() {
      let v = unary();
      for (;;) {
        const t = peek();
        if (t === '*' || t === '/') { next(); const r = unary(); v = t === '*' ? v * r : v / r; }
        else if (t !== undefined && (/^[\d.]+$|^[xydnrkab]$|^log|^[PC]$|^(?:sin|cos|tan)$/.test(t) || t === '(' || t === '√' || t === 'π')) v *= power();
        else return v;
      }
    }
    function unary() {
      if (peek() === '-') { next(); return -unary(); }
      if (peek() === '+') { next(); return unary(); }
      return power();
    }
    function power() {
      let b = atom();
      while (peek() === '!') { next(); b = fact(b); }
      if (peek() === '^') { next(); return Math.pow(b, unary()); }
      return b;
    }
    function atom() {
      const t = next();
      if (t === '(') { const v = expr(); if (next() !== ')') throw new Error('括號不成對'); return v; }
      if (t === '√') { const v = atom(); if (v < 0) throw new Error('根號裡是負數'); return Math.sqrt(v); } // √12、√(a+b)；2√3 是隱含乘法
      if (t === 'π') return Math.PI;
      if (t === 'sin' || t === 'cos' || t === 'tan') { // 角度用度：sin 30° = sin 30
        const r = power() * Math.PI / 180;
        if (t === 'tan' && Math.abs(Math.cos(r)) < 1e-12) throw new Error('tan 90° 沒有定義');
        return t === 'sin' ? Math.sin(r) : t === 'cos' ? Math.cos(r) : Math.tan(r);
      }
      if (t === 'P' || t === 'C') { // P(n, k) = n!/(n−k)!、C(n, k) = n!/(k!(n−k)!)
        if (next() !== '(') throw new Error('P、C 後面要接括號');
        const n = expr(); if (next() !== ',') throw new Error('P(n, k) 要有逗號');
        const k = expr(); if (next() !== ')') throw new Error('括號不成對');
        if (!(k >= 0 && k <= n)) throw new Error('P、C 的 k 要在 0 到 n 之間');
        return fact(n) / fact(n - k) / (t === 'C' ? fact(k) : 1);
      }
      if (t === '|') { const v = expr(); if (next() !== '|') throw new Error('絕對值的直線不成對'); return Math.abs(v); }
      if (t !== undefined && t.startsWith('log')) {
        const base = t.length > 3 ? +[...t.slice(3)].map((c) => SUBS.indexOf(c)).join('') : 10;
        const v = power();
        if (!(v > 0) || !(base > 0) || base === 1) throw new Error('對數的真數或底數不合');
        return Math.log(v) / Math.log(base);
      }
      if (/^[xydnrkab]$/.test(t)) { if (env[t] === undefined) throw new Error(`${t} 沒有給值`); return env[t]; } // d、n、r：數列的公差、項數、公比
      if (t !== undefined && /^[\d.]+$/.test(t)) return +t;
      throw new Error(`看不懂的符號「${t}」`);
    }
    const v = expr();
    if (i !== toks.length) throw new Error('算式結尾有多餘的符號');
    return v;
  }

  // 把一個步驟的算式行，依放卡方式組成純文字
  function lineText(step, pl) {
    const card = (id) => (step.cards.find((c) => c.id === id) || {}).text || '';
    const tok = (t) => {
      if (typeof t === 'string') return t;
      if (t.slot) return card(pl[t.slot]);
      if (t.frac) return `(${t.frac[0].map(tok).join(' ')})/(${t.frac[1].map(tok).join(' ')})`;
      if (t.br) return '　';
      return '';
    };
    return step.line.map(tok).join(' ').replace(/\[frac:([^|\]]+)\|([^|\]]+)\]/g, '(($1)/($2))');
  }

  // 找出可以求值的等式（或不等式）片段（中文說明、編號會被略過）
  // 含 ± 的片段（x = 3 ± √5、x + 2 = ±3）只在「兩個解」的題目求值：+ 和 − 各自要對其中一個解成立，合起來要涵蓋每一個解
  const MATH = /^(?:[0-9xydnrkabπ:°+\-−×÷()\s=./^²³<>≤≥√±|,₀-₉!]|log|sin|cos|tan|[PC]\()+$/;
  // 一個片段的前處理：去掉編號、「設…」、開頭的名稱；回傳可求值的片段，或 null
  function cleanSeg(seg) {
    seg = seg.replace(/^[\s①②③④′]+/, '').replace(/^設.*/, '').trim();
    // 等號左邊第一段是名稱（AM² = 25² − 7² = 576、∠ABC = 180° − 90° − 21° = 69°、第 9 項 = …）：去掉名稱，驗算後面的等式鏈
    const named = seg.match(/^([^=<>≤≥]+)=\s*(.+[=<>≤≥].*)$/);
    if (named && !MATH.test(named[1])) seg = named[2].trim();
    if (!/[=<>≤≥]/.test(seg) || !MATH.test(seg)) return null;
    // 有逗號時，每一邊都要是坐標；一邊是坐標、一邊是數（最大公因數 (12, 18) = 6）不驗
    if (seg.includes(',')) {
      const sides = seg.split(/≤|≥|<|>|=/);
      // P(7, 3)、C(8, 3) 裡的逗號不算坐標
      if (sides.some((u) => u.replace(/[PC]\([^()]*\)/g, '').includes(',')) && !sides.every((u) => tupleParts(u))) return null;
    }
    return seg;
  }
  const CLAUSE = /[，　：；]|得|答/;
  function segments(text) {
    return text.split(CLAUSE).flatMap((c) => c.split('或')).map(cleanSeg).filter(Boolean);
  }
  // 一個片段（a = b = c、a > b ……）代入 env 是否成立；有根號時用相對誤差
  const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
  const CMP = { '=': near, '<': (a, b) => a < b - 1e-9, '>': (a, b) => a > b + 1e-9, '≤': (a, b) => a <= b + 1e-9, '≥': (a, b) => a >= b - 1e-9 };
  function rel(seg, env) {
    if (seg.includes(':')) { // 比例式：每一段的比都要成比例（交叉相乘相等）
      const parts = seg.split('=').map((t) => t.split(':').map((u) => evaluate(u, env)));
      const P = parts[0];
      if (P.length < 2 || parts.some((q) => q.length !== P.length || q.some((v) => !Number.isFinite(v)))) return false;
      return parts.every((q) => P.every((_, j) => P.every((__, i) => near(P[i] * q[j], P[j] * q[i]))));
    }
    const bits = seg.split(/(≤|≥|<|>|=)/);
    const vals = [];
    for (let i = 0; i < bits.length; i += 2) {
      const v = side(bits[i], env);
      if (v === null) return false;
      vals.push(v);
    }
    for (let i = 1; i < bits.length; i += 2) {
      const a = vals[(i - 1) / 2], b = vals[(i + 1) / 2];
      if (Array.isArray(a) || Array.isArray(b)) { // 坐標只能比相等：每個分量都要相等
        if (bits[i] !== '=' || !Array.isArray(a) || !Array.isArray(b) || a.length !== b.length || !a.every((u, j) => near(u, b[j]))) return false;
      } else if (!CMP[bits[i]](a, b)) return false;
    }
    return true;
  }
  // 等式的一邊：一般算式，或坐標 (3, −2)、((1 + 5)/(2), (2 + 4)/(2))（最外層括號裡有逗號）
  function tupleParts(src) {
    const t = src.trim();
    if (!t.startsWith('(') || !t.endsWith(')')) return null;
    const parts = [];
    let depth = 0, from = 1;
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (c === '(') depth++;
      else if (c === ')') { depth--; if (depth === 0 && i < t.length - 1) return null; }
      else if (c === ',' && depth === 1) { parts.push(t.slice(from, i)); from = i + 1; }
    }
    if (!parts.length) return null;
    parts.push(t.slice(from, -1));
    return parts;
  }
  function side(src, env) {
    const parts = tupleParts(src);
    if (parts) { const v = parts.map((u) => evaluate(u, env)); return v.every(Number.isFinite) ? v : null; }
    const v = evaluate(src, env);
    return Number.isFinite(v) ? v : null;
  }
  // 回傳 true／false（是否成立），或 null（沒有可求值的片段）
  // any = true：兩個解的方程式，每個片段只要對其中一個解成立（例如「x − 3 = 0 或 x + 5 = 0」）
  // a、b 只在答案有給值時才當未知數（線型函數 y = ax + b）；其他時候「a = 2」這類片段略過
  const abOK = (seg, envs) => !/[ab]/.test(seg.replace(/tan/g, '')) || envs.every((e) => e.a !== undefined && e.b !== undefined);
  function holds(text, envs, any) {
    text = withNames(text, envs);
    const segs = segments(text).filter((seg) => (any || !seg.includes('±')) && abOK(seg, envs));
    if (!segs.length) return null;
    for (const seg of segs) {
      if (seg.includes('±')) {
        const plus = envs.map((env) => rel(seg.replace(/±/g, '+'), env));
        const minus = envs.map((env) => rel(seg.replace(/±/g, '−'), env));
        if (!plus.some(Boolean) || !minus.some(Boolean) || !envs.every((e, i) => plus[i] || minus[i])) return false;
        continue;
      }
      const ok = envs.map((env) => rel(seg, env));
      if (any ? !ok.some(Boolean) : !ok.every(Boolean)) return false;
    }
    return true;
  }
  // 不等式：每一句在解的端點附近取好幾個點，成立與否都要和解一致（等於檢查兩個不等式等價）
  //   解是 x op b：answer.ineq = { op: '<', x: −2 }
  //   解是區間或區間的聯集：answer.ineq = { iv: [[−3, 2, false, false]] }（−3 < x < 2）、
  //     { iv: [[-Infinity, −3, false, false], [2, Infinity, false, false]] }（x < −3 或 x > 2）；第 3、4 個值是端點有沒有包含
  //   一句裡用「或」分開的（x < −3 或 x > 2）合起來算：其中一段成立就成立
  const SOL = { '<': (x, b) => x < b, '>': (x, b) => x > b, '≤': (x, b) => x <= b, '≥': (x, b) => x >= b };
  function ineqSol(ineq) {
    if (!ineq.iv) return { ends: [ineq.x], ok: (t) => SOL[ineq.op](t, ineq.x) };
    return {
      ends: ineq.iv.flat().filter((v) => typeof v === 'number' && Number.isFinite(v)),
      ok: (t) => ineq.iv.some(([lo, hi, li, hi2]) => (t > lo || (li && t === lo)) && (t < hi || (hi2 && t === hi))),
    };
  }
  function holdsIneq(text, ineq) {
    const { ends, ok } = ineqSol(ineq);
    const clauses = [];
    for (const c of text.split(CLAUSE)) {
      const raw = c.split('或');
      const segs = raw.map(cleanSeg);
      if (segs.some((g) => !g)) continue; // 有一段不能求值：整句略過
      if (segs.some((g) => g.includes('±') || /[ab]/.test(g.replace(/tan/g, '')))) continue;
      clauses.push(segs);
    }
    if (!clauses.length) return null;
    const pts = [...new Set(ends.flatMap((b) => [-100, -3, -1, -0.5, -0.05, 0, 0.05, 0.5, 1, 3, 100].map((d) => b + d)))];
    for (const segs of clauses) for (const t of pts) if (segs.some((g) => rel(g, { x: t, y: 0 })) !== ok(t)) return false;
    return true;
  }
  // 方程式：代入答案；恆等式（answer.identity）：代入幾組不同的數；兩個解（answer.roots）：每個解都代
  // answer.names：題目裡有名稱的量（例如 { '∠1': 115, '∠5': 115 }），驗算時把名稱換成數值，「∠1 = ∠5 = 115°」才驗得到
  function envsFor(p) {
    const base = envsBase(p);
    return p.answer && p.answer.names ? base.map((e) => ({ ...e, names: p.answer.names })) : base;
  }
  function withNames(text, envs) {
    const nm = envs && envs[0] && envs[0].names;
    if (!nm) return text;
    for (const k of Object.keys(nm).sort((a, b) => b.length - a.length)) {
      text = text.replace(new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![0-9A-Za-z])', 'g'), `(${nm[k]})`);
    }
    return text;
  }
  function envsBase(p) {
    if (p.answer && p.answer.identity) return [{ x: 2, y: 3 }, { x: -3, y: 5 }, { x: 7, y: -2 }];
    if (p.answer && p.answer.roots) return p.answer.roots.map((x) => ({ x, y: 0 }));
    if (p.answer && p.answer.vars && !p.answer.points) return [{ x: 0, y: 0, ...p.answer.vars }];
    if (p.answer && p.answer.points) return p.answer.points.map(([x, y]) => ({ ...(p.answer.vars || {}), x, y })); // 函數：答案是圖形上的幾個點（可同時給 vars，例如 a、b）
    return [{ x: p.answer.x, y: p.answer.y ?? 0 }];
  }

  // 直式版面（p.grid，2026-12-28）：不看內容包怎麼算，把正解填進直式，照直式本身的規則重算一次
  const PTS = [2, -3, 7];
  function gridErrors(SB, p, accepts) {
    const out = [], g = p.grid, bad = (m) => out.push(`直式：${m}`);
    const ks = SB.gridSteps(p);
    if (!ks.length) return ['直式：裡面沒有任何空格'];
    ks.forEach((k, i) => { if (k !== ks[0] + i) bad('用到直式的步驟要連在一起'); });
    for (const k of ks) {
      const st = p.steps[k];
      if (!st) { bad(`沒有第 ${k + 1} 步`); continue; }
      const inGrid = g.rows.flatMap((r) => r.c || []).filter((c) => c && c.slot && c.k === k).map((c) => c.slot).sort().join();
      if (inGrid !== SB.slotIds(st).sort().join()) bad(`第 ${k + 1} 步的空格（${SB.slotIds(st)}）跟直式裡的（${inGrid}）對不起來`);
    }
    if (out.length) return out;
    // 還沒做到的數字不能先出現在學習單上
    for (const r of g.rows) for (const c of r.c || []) if (c && c.t && ((r.at || 0) > 0 || c.at > 0) && c.w === undefined && /[\dx]/.test(c.t)) bad(`「${c.t}」會在學習單上洩漏答案，要給 w`);
    const text = (c) => {
      if (!c || typeof c === 'string') return c || '';
      if (!c.slot) return c.t || '';
      if (c.as !== undefined) return c.as;
      return (p.steps[c.k].cards.find((x) => x.id === accepts[c.k][c.slot]) || {}).text || '';
    };
    const W = g.cols, rows = g.rows.filter((r) => r.r).map((r) => ({ r: r.r, c: r.c.map(text) }));
    const role = (x) => rows.filter((r) => r.r === x).map((r) => r.c);
    // 一列的值：只寫係數的照欄位補上次方（最右邊是常數），有寫 x 的直接接起來算
    const val = (c, x) => {
      const cs = c.slice(1).filter(() => true);
      if (g.coef) return cs.reduce((t, v, i) => t + (v === '' ? 0 : evaluate(v, { x }) * x ** (cs.length - 1 - i)), 0);
      const s = cs.filter((v) => v !== '').join(' ');
      return s ? evaluate(s, { x }) : 0;
    };
    try {
      if (g.type === 'div') {
        const m = p.stem[0].match(/^\((.+)\) ÷ \((.+)\)$/);
        if (!m) return ['直式：長除法的題目要寫成 (被除式) ÷ (除式)'];
        const [num] = role('num'), [quo] = role('quo'), back = role('back'), rem = role('rem');
        const shown = num[0].split('　').filter(Boolean);
        for (const x of PTS) {
          const N = evaluate(m[1], { x }), D = evaluate(m[2], { x });
          const d = g.coef ? shown.reduce((t, v, i) => t + evaluate(v, { x }) * x ** (shown.length - 1 - i), 0) : evaluate(num[0], { x });
          if (!near(d, D)) bad(`左邊的除式 ${num[0]} 跟題目不同`);
          if (!near(val(num, x), N)) bad('被除式跟題目不同');
          let left = N;
          const qs = quo.map((v, i) => [v, i]).filter(([v, i]) => i && v !== '');
          if (qs.length !== back.length || back.length !== rem.length) bad('商有幾項，就要乘回去、相減幾次');
          qs.forEach(([v, i], j) => {
            const only = quo.map((u, t) => (t === i ? u : ''));
            if (!near(val(back[j], x), val(only, x) * D)) bad(`第 ${j + 1} 次乘回去不等於商的那一項 × 除式`);
            left -= val(back[j], x);
            if (!near(val(rem[j], x), left)) bad(`第 ${j + 1} 次相減的結果不對`);
          });
          if (!near(val(quo, x) * D + val(rem[rem.length - 1], x), N)) bad('除式 × 商式 + 餘式 不等於被除式');
        }
      } else if (g.type === 'sum') {
        const add = role('add'), [tot] = role('tot');
        for (let i = 1; i < W; i++) if (!near(add.reduce((t, r) => t + evaluate(r[i], {}), 0), evaluate(tot[i], {}))) bad(`第 ${i} 欄加起來不對`);
        for (const x of PTS) if (!near(val(tot, x), evaluate(p.stem[0], { x }))) bad('最下面一列不等於題目的式子');
      } else if (g.type === 'box') {
        const [top] = role('top'), box = role('box');
        for (const x of PTS) {
          let all = 0;
          for (const r of box) for (let i = 1; i < W; i++) {
            const v = evaluate(r[i], { x });
            all += v;
            if (!near(v, evaluate(r[0], { x }) * evaluate(top[i], { x }))) bad(`${r[0]} 乘 ${top[i]} 那一格不對`);
          }
          if (!near(all, evaluate(p.stem[0], { x }))) bad('格子全部加起來不等於題目的式子');
        }
      } else if (g.type === 'ladder') {
        const L = role('lad');
        for (let i = 0; i + 1 < L.length; i++) for (let j = 1; j < W; j++) if (+L[i][j] / +L[i][0] !== +L[i + 1][j]) bad(`${L[i][j]} ÷ ${L[i][0]} 不等於 ${L[i + 1][j]}`);
        const end = L[L.length - 1].slice(1).map(Number), d = L.slice(0, -1).map((r) => +r[0]);
        const prime = (n) => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return n > 1; };
        if (!d.every(prime)) bad(`左邊的除數要是質數：${d}`);
        if (end.length === 1 && !prime(end[0])) bad(`最下面的 ${end[0]} 還不是質數`);
        if (end.length > 1) for (let i = 2; i <= Math.min(...end); i++) if (end.every((v) => v % i === 0)) bad(`最下面的 ${end} 還有公因數 ${i}`);
        if (!L[0].slice(1).every((v) => (p.stem[0] || '').split(/\D+/).includes(v))) bad('第一列的數跟題目不同');
      } else if (g.type === 'syn') { // 綜合除法：左邊的數讓除式 = 0；乘、往下加，每一格都重算一次
        const [top] = role('top'), [mul] = role('mul'), [sum] = role('sum'), nv = (v) => evaluate(v, {}), k = nv(top[0]);
        const m = (p.stem[0] || '').match(/^\((.+)\) ÷ \((.+)\)$/), s = (p.story || '').match(/f\(x\) = ([^，。]+)[，。].*f\((−?\d+)\)/);
        if (!m && !s) return ['直式：綜合除法的題目要寫成 (被除式) ÷ (除式)，或 f(x) = …，求 f(k)'];
        if (m ? !near(evaluate(m[2], { x: k }), 0) : k !== nv(s[2])) bad(`左邊的數 ${top[0]} 不對`);
        for (const x of PTS) if (!near(val(top, x), evaluate(m ? m[1] : s[1], { x }))) bad('上面的係數跟題目不同');
        if (nv(sum[1]) !== nv(top[1])) bad('第一個係數要直接抄下來');
        for (let i = 2; i < W; i++) {
          if (nv(mul[i]) !== nv(sum[i - 1]) * k) bad(`第 ${i} 欄乘出來的不對`);
          if (nv(sum[i]) !== nv(top[i]) + nv(mul[i])) bad(`第 ${i} 欄加起來不對`);
        }
        if (nv(sum[W - 1]) !== evaluate(m ? m[1] : s[1], { x: k })) bad('最後一格不等於 f(k)');
      } else if (g.type === 'dsum' || g.type === 'dmul') { // 整數、小數的直式：一格一個數字，dot 是小數點
        const rs = g.rows.filter((r) => r.r).map((r) => ({ r: r.r, c: r.c.map(text), p: r.c.findIndex((c) => c && c.dot !== undefined) }));
        const of = (x) => rs.filter((r) => r.r === x), nums = of('num'), [end] = of('tot'), [mark] = of('mark');
        for (const r of [...nums, end]) if (r.c.some((v, i) => (i ? !/^\d?$/.test(v) : !/^[+−×]?$/.test(v)))) bad('一格只能放一個數字');
        const read = (r) => { const s = r.c.slice(1), k = r.p - 1; return +(r.p < 0 ? s.join('') : `${s.slice(0, k + 1).join('')}.${s.slice(k + 1).join('')}`); };
        const m = p.stem[0].match(/^([\d.]+) ([+−×]) ([\d.]+)$/);
        if (!m || nums.length !== 2 || nums[1].c[0] !== m[2]) return ['直式：題目要是兩個數相加、相減或相乘，符號要一樣'];
        const want = [+m[1], +m[3]], got = nums.map(read), same = got[0] === want[0] && got[1] === want[1];
        if (!same && !(g.type === 'dmul' && got[0] === want[1] && got[1] === want[0])) bad(`直式裡的兩個數 ${got} 跟題目不同`);
        if (!near(read(end), evaluate(p.stem[0], {}))) bad(`最下面的 ${read(end)} 不等於題目的式子`);
        const at = (r, i) => +(r.c[i] || 0), low = (r, i) => +(r.c.slice(i + 1).join('') || 0), pow = (i) => 10 ** (W - 1 - i);
        if (g.type === 'dsum') {
          if (new Set([...nums, end].map((r) => r.p)).size !== 1) bad('小數點沒有對齊');
          if (nums.some((r) => r.c.slice(Math.max(r.p, 1)).some((v) => v === ''))) bad('小數點後面的空位要補 0');
        } else if (nums.some((r) => r.c[W - 1] === '') || end.c[W - 1] === '') bad('乘法要靠右對齊');
        // 進位、退位的小字：用「右邊那幾位合起來」重算，不看內容包怎麼算
        if (mark) for (let i = 1; i < W; i++) {
          let w = '';
          if (nums[0].c[i] !== '' || nums[1].c[i] !== '') {
            if (m[2] === '+' && low(nums[0], i) + low(nums[1], i) >= pow(i)) w = '1';
            if (m[2] === '−' && low(nums[0], i) < low(nums[1], i)) w = String((at(nums[0], i) + 9) % 10);
            if (m[2] === '×') { const c = Math.floor((low(nums[0], i) * +nums[1].c[W - 1]) / pow(i)); w = c && +nums[0].c.slice(1, i + 1).join('') ? String(c) : ''; }
          }
          if (mark.c[i] !== w) bad(`第 ${i} 欄上面的小字應該是「${w}」，寫成「${mark.c[i]}」`);
        }
      } else if (g.type === 'cross') {
        const X = role('cross');
        for (const x of PTS) if (!near(X.reduce((t, r) => t * (evaluate(r[0], { x }) + evaluate(r[r.length - 1], { x })), 1), evaluate(p.stem[0], { x }))) bad('兩列橫著讀相乘，不等於題目的式子');
        for (const [s] of role('mid')) if (holds(s, PTS.map((x) => ({ x, y: 0 })), false) !== true) bad(`交叉相乘的算式不成立：${s}`);
      } else bad(`沒有這種版面：${g.type}`);
    } catch (e) { bad(`算不出來（${e.message}）`); }
    return [...new Set(out)];
  }

  function verifyPack(SB, pack, { n = 300 } = {}) {
    const errors = [];
    const err = (m) => { if (errors.length < 20) errors.push(m); };
    const triggered = new Set();
    let problems = 0, steps = 0, evalLines = 0;
    for (let seed = 1; seed <= n; seed++) {
      let p;
      try { p = pack.make(SB.mulberry32(seed)); } catch (e) { err(`第 ${seed} 題產生失敗：${e.message}`); continue; }
      problems++;
      const where = `第 ${seed} 題`;
      if (!p || !Array.isArray(p.steps) || !p.steps.length) { err(`${where}：沒有步驟`); continue; }
      if (!Array.isArray(p.stem) || !p.answer || !p.answerText) { err(`${where}：缺少 stem／answer／answerText`); continue; }
      const ineq = p.answer && p.answer.ineq;
      const envs = ineq ? null : envsFor(p);
      const check = (text) => (ineq ? holdsIneq(text, ineq) : holds(text, envs, !!(p.answer && p.answer.roots)));
      let problemEval = 0;
      // 負號要用「−」（U+2212），不要用半形「-」
      const texts = [...p.stem, p.story || '', p.answerText, ...(p.grid ? p.grid.rows.flatMap((r) => (r.c || []).map((c) => (typeof c === 'string' ? c : c.t || '')) ) : []), ...p.steps.flatMap((s) => [s.goal, ...s.hints, ...s.cards.map((c) => c.text), ...s.diagnose.map((r) => r.fb), ...s.line.flatMap((t) => (typeof t === 'string' ? [t] : t && t.frac ? [...t.frac[0], ...t.frac[1]].filter((u) => typeof u === 'string') : []))])];
      for (const t of texts) if (/-\d/.test(t)) { err(`${where}：負號用了半形「-」→ ${t}`); break; }
      for (const t of texts) if (/[+−×÷]\s*−\s*[\dxyabnrk(√π]/.test(t)) { err(`${where}：運算符號後面的負數要加括號（3 × (−2)，不是 3 × −2）→ ${t}`); break; }
      try {
        for (const st of p.stem) if ((ineq ? holdsIneq(st, ineq) : holds(st, envs)) === false) err(`${where}：題目 ${st} 代入答案不成立`);
      } catch (e) { err(`${where}：題目無法求值（${e.message}）`); }
      p.steps.forEach((s, si) => {
        steps++;
        const at = `${where}第 ${si + 1} 步（${s.key}）`;
        const slots = SB.slotIds(s);
        if (slots.length < 1 || slots.length > 3) err(`${at}：空格要 1～3 個，現在 ${slots.length} 個`);
        if (new Set(slots).size !== slots.length) err(`${at}：空格代號重複`);
        // dup 的步驟（直式只寫係數）：正解可以有兩張一樣的卡（引擎會當成同一張），誘答還是不能跟別張一樣
        const faces = s.cards.map((c) => c.text), twice = s.cards.filter((c) => faces.indexOf(c.text) !== faces.lastIndexOf(c.text));
        if (s.dup ? twice.some((c) => c.trap) : twice.length) err(`${at}：卡片文字重複`);
        if (s.cards.length < slots.length + 1) err(`${at}：卡片至少要比空格多 1 張`);
        if (!Array.isArray(s.hints) || s.hints.length !== 3) err(`${at}：提示必須剛好三層`);
        if (!s.goal) err(`${at}：缺少 goal`);
        if (!pack.stepLabels[s.key]) err(`${at}：stepLabels 沒有 ${s.key}`);
        if (!s.accept.length) err(`${at}：沒有 accept`);
        for (const a of s.accept) {
          if (!SB.checkStep(s, a).ok) err(`${at}：accept 本身不成立`);
          for (const id of Object.values(a)) if ((s.cards.find((c) => c.id === id) || {}).trap) err(`${at}：誘答卡出現在 accept`);
          // 記法：算式行要是完整的等式鏈（名稱 = 算式 = 結果），係數 1 不寫
          const shown = s.line.map((t) => (typeof t === 'string' ? t : t.slot ? (s.cards.find((c) => c.id === a[t.slot]) || {}).text || '' : t.frac ? '[分數]' : ' ')).join(' ');
          if (/(^|[^答\s])\s*：[^：]*[=<>≤≥]/.test(shown.replace(/答\s*：/g, ''))) err(`${at}：算式寫成「名稱：算式」，要寫成「名稱 = 算式 = 結果」→ ${shown}`);
          if (/(^|[^\d.\w²³)\]])\s*−?1\s?[xyabnrk](?![\w²³])/.test(shown)) err(`${at}：係數 1 不寫（x，不是 1x）→ ${shown}`);
          try {
            const h = check(lineText(s, a));
            if (h === false) err(`${at}：正解代入答案不成立 → ${lineText(s, a)}`);
            if (h !== null) { evalLines++; problemEval++; }
          } catch (e) { err(`${at}：算式行無法求值（${e.message}）→ ${lineText(s, a)}`); }
        }
        for (const r of s.diagnose) {
          const pl = { ...s.accept[0] };
          for (const [k, w] of Object.entries(r.when)) pl[k] = [].concat(w)[0];
          const res = SB.checkStep(s, pl);
          if (res.ok) err(`${at}：診斷規則 ${r.kind} 的放法竟然被接受`);
          else if (res.kind !== r.kind) err(`${at}：診斷規則 ${r.kind} 被前面的規則 ${res.kind} 搶走`);
          if (!pack.kinds[r.kind]) err(`${at}：誤解代碼 ${r.kind} 沒有寫在 kinds`);
          if (!r.fb) err(`${at}：診斷規則 ${r.kind} 沒有回饋句`);
          triggered.add(r.kind);
        }
        for (const c of s.cards.filter((x) => x.trap)) {
          if (!pack.kinds[c.trap]) err(`${at}：誘答卡 ${c.text} 的代碼 ${c.trap} 沒有寫在 kinds`);
          const has = s.diagnose.some((r) => r.kind === c.trap && Object.values(r.when).some((w) => [].concat(w).includes(c.id)));
          if (!has) err(`${at}：誘答卡 ${c.text}（${c.trap}）沒有對應的診斷規則`);
        }
      });
      if (p.grid) {
        const base = p.steps.map((s) => s.accept[0]);
        for (const k of SB.gridSteps(p)) for (const a of (p.steps[k] || { accept: [] }).accept) for (const m of gridErrors(SB, p, base.map((b, i) => (i === k ? a : b)))) err(`${where}：${m}`);
        if (!SB.gridSteps(p).length) err(`${where}：直式裡面沒有任何空格`);
      }
      if (!problemEval) err(`${where}：沒有任何一行可以自動驗算，至少要有一行純算式`);
    }
    for (const k of Object.keys(pack.kinds)) if (!triggered.has(k)) err(`誤解 ${k} 在 ${n} 題中從未被觸發（kinds 多寫了，或誘答卡條件太嚴）`);
    return { id: pack.id, title: pack.title, problems, steps, evalLines, ok: errors.length === 0, errors };
  }

  const api = { evaluate, holds, holdsIneq, segments, verifyPack, verifyAll: (SB, opts) => SB.PACKS.map((p) => verifyPack(SB, p, opts)) };
  root.SBTest = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
