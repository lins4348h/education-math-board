// 單元地圖：入口頁最上方「七上～九下全部單元」的資料。
// 這是資料檔，老師或 Agent 可以改；改完執行 node scripts/build.mjs 重新產生 index.html。
//
// 每一個單元：
//   name：單元名稱
//   fit ：'yes' 適合做成拖移解題板　'partial' 只有部分能做，待評估　'no' 不適合（看圖、作圖、證明、機率）
//   id  ：內容包代號。packs/ 裡有這個代號的內容包，入口頁就會自動打勾、可以點進去。
//         新增內容包時，代號請用這裡預留的；換了代號就同步改這裡。
//   note：補充說明（選填）
// 章節依 108 課綱，參考康軒、翰林版的章節順序；各版本的順序可能略有不同。
window.SB_UNITS = [
  { grade: '七上', chapters: [
    { title: '整數的運算', items: [
      { name: '正數與負數、數線、絕對值', fit: 'no', note: '重點在數線上的位置' },
      { name: '正負數的加減', fit: 'yes', id: 'int-add' },
      { name: '正負數的乘除與四則運算', fit: 'yes', id: 'int-mix' },
      { name: '指數記法與科學記號', fit: 'yes', id: 'sci-notation' },
    ] },
    { title: '分數的運算', items: [
      { name: '質因數分解', fit: 'yes', id: 'prime-factor' },
      { name: '最大公因數與最小公倍數', fit: 'yes', id: 'gcd-lcm' },
      { name: '分數的四則運算', fit: 'yes', id: 'frac-ops' },
      { name: '指數律', fit: 'yes', id: 'exp-law' },
    ] },
    { title: '一元一次方程式', items: [
      { name: '式子的運算（化簡代數式）', fit: 'yes', id: 'simplify' },
      { name: '解一元一次方程式（去括號）', fit: 'yes', id: 'paren' },
      { name: '一元一次應用題', fit: 'yes', id: 'word1' },
    ] },
  ] },
  { grade: '七下', chapters: [
    { title: '二元一次聯立方程式', items: [
      { name: '加減消去法', fit: 'yes', id: 'elim' },
      { name: '代入消去法', fit: 'yes', id: 'subst' },
      { name: '二元一次應用題', fit: 'yes', id: 'word2' },
    ] },
    { title: '直角坐標與二元一次方程式的圖形', items: [
      { name: '直角坐標平面', fit: 'no', note: '坐標作圖' },
      { name: '二元一次方程式的圖形', fit: 'no', note: '要畫圖' },
    ] },
    { title: '比例', items: [
      { name: '比例式', fit: 'yes', id: 'ratio' },
      { name: '正比與反比', fit: 'yes', id: 'direct-inverse' },
    ] },
    { title: '一元一次不等式', items: [
      { name: '解一元一次不等式', fit: 'yes', id: 'ineq', note: '數線的部分不做' },
      { name: '不等式應用題', fit: 'yes', id: 'ineq-word' },
    ] },
    { title: '統計圖表與資料分析', items: [
      { name: '統計圖表、平均數・中位數・眾數', fit: 'no', note: '圖表判讀' },
    ] },
    { title: '線對稱與三視圖', items: [
      { name: '線對稱圖形、三視圖', fit: 'no', note: '要看圖' },
    ] },
  ] },
  { grade: '八上', chapters: [
    { title: '乘法公式與多項式', items: [
      { name: '乘法公式', fit: 'yes', id: 'mult-formula' },
      { name: '多項式的加減', fit: 'yes', id: 'poly-add' },
      { name: '多項式的乘法', fit: 'yes', id: 'poly-mul' },
      { name: '多項式的除法（長除法）', fit: 'yes', id: 'poly-div', note: '二次式除以一次式' },
    ] },
    { title: '平方根與畢氏定理', items: [
      { name: '平方根與近似值', fit: 'yes', id: 'sqrt-approx' },
      { name: '根式的運算', fit: 'yes', id: 'radical' },
      { name: '畢氏定理（求邊長）', fit: 'yes', id: 'pythag' },
    ] },
    { title: '因式分解', items: [
      { name: '提公因式與乘法公式', fit: 'yes', id: 'factor-common' },
      { name: '十字交乘法', fit: 'yes', id: 'factor-cross' },
    ] },
    { title: '一元二次方程式', items: [
      { name: '因式分解法', fit: 'yes', id: 'quad-factor' },
      { name: '配方法', fit: 'yes', id: 'quad-complete' },
      { name: '公式解', fit: 'yes', id: 'quad-formula' },
      { name: '一元二次應用題', fit: 'yes', id: 'quad-word' },
    ] },
    { title: '統計資料處理', items: [
      { name: '累積次數、相對次數', fit: 'no', note: '圖表判讀' },
    ] },
  ] },
  { grade: '八下', chapters: [
    { title: '數列與級數', items: [
      { name: '等差數列', fit: 'yes', id: 'arith-seq' },
      { name: '等差級數', fit: 'yes', id: 'arith-sum' },
      { name: '等比數列', fit: 'yes', id: 'geo-seq' },
    ] },
    { title: '線型函數', items: [
      { name: '求線型函數的式子', fit: 'yes', id: 'linear-fn' },
      { name: '線型函數的圖形', fit: 'no', note: '要畫圖' },
    ] },
    { title: '三角形的基本性質', items: [
      { name: '內角與外角（角度計算）', fit: 'yes', id: 'polygon-angle' },
      { name: '尺規作圖', fit: 'no', note: '作圖' },
      { name: '三角形的全等', fit: 'no', note: '要看圖' },
      { name: '中垂線、角平分線、邊角關係', fit: 'no', note: '要看圖' },
    ] },
    { title: '平行與四邊形', items: [
      { name: '平行線的角度計算', fit: 'yes', id: 'parallel-angle' },
      { name: '平行四邊形與特殊四邊形', fit: 'no', note: '性質判斷' },
    ] },
  ] },
  { grade: '九上', chapters: [
    { title: '相似形', items: [
      { name: '連比與連比例式', fit: 'yes', id: 'cont-ratio' },
      { name: '比例線段（平行線截比例線段）', fit: 'yes', id: 'prop-seg' },
      { name: '縮放與相似、相似三角形', fit: 'no', note: '要看圖' },
    ] },
    { title: '圓', items: [
      { name: '弦心距與切線長', fit: 'yes', id: 'chord' },
      { name: '圓心角與圓周角', fit: 'yes', id: 'circle-angle' },
    ] },
    { title: '幾何與證明', items: [
      { name: '證明與推理', fit: 'no', note: '沒有固定步驟' },
      { name: '外心、內心與重心', fit: 'no', note: '要看圖' },
    ] },
  ] },
  { grade: '九下', chapters: [
    { title: '二次函數', items: [
      { name: '配方求頂點、最大最小值', fit: 'yes', id: 'quad-vertex' },
      { name: '二次函數的圖形', fit: 'no', note: '要畫圖' },
    ] },
    { title: '統計與機率', items: [
      { name: '四分位數與四分位距', fit: 'yes', id: 'quartile', note: '盒狀圖要畫圖，不做' },
      { name: '機率', fit: 'no', note: '機率實驗' },
    ] },
    { title: '立體圖形', items: [
      { name: '表面積與體積', fit: 'yes', id: 'volume', note: '圓柱、圓錐、正四角錐體積與圓柱表面積' },
    ] },
  ] },
];
