// 自動驗算（瀏覽器 test.html 與 node test/run.mjs 共用）
// 原則：不用內容包自己的算法，而是把「正解卡放進算式行」後的整行文字，用獨立的求值器代回答案檢查。
(function (root) {
  // ---------- 獨立求值器：+ − × ÷ 括號、隱含乘法、x y（數列另有 d、n、r，連比另有 k，線型函數另有 a、b）、圓周率 π、比例式 a : b = c : d、次方（^、²、³）、分數 (a)/(b)、根號 √ ----------
  function evaluate(src, env) {
    const s = src.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/²/g, '^2').replace(/³/g, '^3').replace(/°/g, ''); // 度數符號只是單位
    const toks = s.match(/\d+(?:\.\d+)?|[xydnrkab]|[-+*/()^√π]/g) || [];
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
        else if (t !== undefined && (/^[\d.]+$|^[xydnrkab]$/.test(t) || t === '(' || t === '√' || t === 'π')) v *= power();
        else return v;
      }
    }
    function unary() {
      if (peek() === '-') { next(); return -unary(); }
      if (peek() === '+') { next(); return unary(); }
      return power();
    }
    function power() {
      const b = atom();
      if (peek() === '^') { next(); return Math.pow(b, unary()); }
      return b;
    }
    function atom() {
      const t = next();
      if (t === '(') { const v = expr(); if (next() !== ')') throw new Error('括號不成對'); return v; }
      if (t === '√') { const v = atom(); if (v < 0) throw new Error('根號裡是負數'); return Math.sqrt(v); } // √12、√(a+b)；2√3 是隱含乘法
      if (t === 'π') return Math.PI;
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
  const MATH = /^[0-9xydnrkabπ:°+\-−×÷()\s=./^²³<>≤≥√±]+$/;
  function segments(text) {
    const out = [];
    for (let seg of text.split(/[，　：；]|得|答|或/)) {
      seg = seg.replace(/^[\s①②③④′]+/, '').replace(/^設.*/, '').trim();
      // 等號左邊第一段是名稱（AM² = 25² − 7² = 576、∠ABC = 180° − 90° − 21° = 69°、第 9 項 = …）：去掉名稱，驗算後面的等式鏈
      const named = seg.match(/^([^=<>≤≥]+)=\s*(.+[=<>≤≥].*)$/);
      if (named && !MATH.test(named[1])) seg = named[2].trim();
      if (/[=<>≤≥]/.test(seg) && MATH.test(seg)) out.push(seg);
    }
    return out;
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
      const v = evaluate(bits[i], env);
      if (!Number.isFinite(v)) return false;
      vals.push(v);
    }
    for (let i = 1; i < bits.length; i += 2) if (!CMP[bits[i]](vals[(i - 1) / 2], vals[(i + 1) / 2])) return false;
    return true;
  }
  // 回傳 true／false（是否成立），或 null（沒有可求值的片段）
  // any = true：兩個解的方程式，每個片段只要對其中一個解成立（例如「x − 3 = 0 或 x + 5 = 0」）
  // a、b 只在答案有給值時才當未知數（線型函數 y = ax + b）；其他時候「a = 2」這類片段略過
  const abOK = (seg, envs) => !/[ab]/.test(seg) || envs.every((e) => e.a !== undefined && e.b !== undefined);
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
  // 不等式：解是 x op b，每個片段在 b 附近的幾個點，成立與否都要和解一致（等於檢查兩個不等式等價）
  const SOL = { '<': (x, b) => x < b, '>': (x, b) => x > b, '≤': (x, b) => x <= b, '≥': (x, b) => x >= b };
  function holdsIneq(text, { op, x: b }) {
    const segs = segments(text).filter((seg) => !seg.includes('±') && !/[ab]/.test(seg));
    if (!segs.length) return null;
    const pts = [-100, -3, -1, -0.5, 0, 0.5, 1, 3, 100].map((d) => b + d);
    for (const seg of segs) for (const t of pts) if (rel(seg, { x: t, y: 0 }) !== SOL[op](t, b)) return false;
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
      const texts = [...p.stem, p.story || '', p.answerText, ...p.steps.flatMap((s) => [s.goal, ...s.hints, ...s.cards.map((c) => c.text), ...s.diagnose.map((r) => r.fb), ...s.line.flatMap((t) => (typeof t === 'string' ? [t] : t && t.frac ? [...t.frac[0], ...t.frac[1]].filter((u) => typeof u === 'string') : []))])];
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
        if (new Set(s.cards.map((c) => c.text)).size !== s.cards.length) err(`${at}：卡片文字重複`);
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
      if (!problemEval) err(`${where}：沒有任何一行可以自動驗算，至少要有一行純算式`);
    }
    for (const k of Object.keys(pack.kinds)) if (!triggered.has(k)) err(`誤解 ${k} 在 ${n} 題中從未被觸發（kinds 多寫了，或誘答卡條件太嚴）`);
    return { id: pack.id, title: pack.title, problems, steps, evalLines, ok: errors.length === 0, errors };
  }

  const api = { evaluate, holds, holdsIneq, segments, verifyPack, verifyAll: (SB, opts) => SB.PACKS.map((p) => verifyPack(SB, p, opts)) };
  root.SBTest = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
