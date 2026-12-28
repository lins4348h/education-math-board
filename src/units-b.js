// 高職數學B 的單元地圖：入口頁「高職數B」那一邊的資料（龍騰數B 第1～4冊，小節依課本順序）。
// 格式跟 src/units.js 一樣；改完執行 node scripts/build.mjs 重新產生 index.html。
//   name：小主題　fit：'yes'／'partial'／'no'　id：內容包代號（多半直接沿用國中的內容包）　note：補充（選填）
// 同一套內容包也接到題路（lins4348h/tilu-learning）的數B步驟題，對應表在那邊的 工作檔/數B/steps/map.mjs。
window.SB_UNITS_B = [
  { grade: '數B 第1冊', chapters: [
    { title: '1-1 數線與絕對值', items: [
      { name: '數線上兩點距離', fit: 'yes', id: 'numline' },
      { name: '絕對值方程式與不等式', fit: 'yes', id: 'abs-eq' },
    ] },
    { title: '1-2 平面坐標系與線型函數', items: [
      { name: '距離、中點、分點、重心公式', fit: 'yes', id: 'plane-pt' },
      { name: '求線型函數', fit: 'yes', id: 'linear-fn' },
    ] },
    { title: '1-3 二次函數', items: [
      { name: '配方法、頂點與最大最小值', fit: 'yes', id: 'quad-vertex' },
    ] },
    { title: '1-4 一元二次不等式', items: [
      { name: '十字交乘法', fit: 'yes', id: 'factor-cross' },
      { name: '解一元二次不等式', fit: 'yes', id: 'quad-ineq' },
    ] },
    { title: '2-1 斜率', items: [
      { name: '兩點求斜率、平行與垂直', fit: 'yes', id: 'slope' },
    ] },
    { title: '2-2 直線方程式', items: [
      { name: '點斜式、兩點式、斜截式', fit: 'yes', id: 'line-eq' },
    ] },
    { title: '2-3 直線的一般式與點到直線的距離', items: [
      { name: '點到直線的距離、兩平行線的距離', fit: 'yes', id: 'pt-line' },
    ] },
    { title: '3-1 多項式的基本概念與四則運算', items: [
      { name: '多項式的加減', fit: 'yes', id: 'poly-add-b' },
      { name: '多項式的乘法', fit: 'yes', id: 'poly-mul-b' },
      { name: '長除法', fit: 'yes', id: 'poly-div-b' },
      { name: '綜合除法', fit: 'yes', id: 'synth-div' },
    ] },
    { title: '3-2 除法原理與餘式定理', items: [
      { name: '餘式定理與因式定理', fit: 'yes', id: 'remainder' },
      { name: '用綜合除法求函數值', fit: 'yes', id: 'synth-val' },
    ] },
    { title: '3-3 因式分解與分式', items: [
      { name: '提公因式與乘法公式', fit: 'yes', id: 'factor-common' },
      { name: '十字交乘法的應用', fit: 'yes', id: 'factor-cross' },
      { name: '分式的運算', fit: 'yes', id: 'frac-alg' },
    ] },
  ] },
  { grade: '數B 第2冊', chapters: [
    { title: '1-1 角度的基本性質', items: [
      { name: '度與弧度、扇形弧長與面積、同界角', fit: 'yes', id: 'rad-arc' },
    ] },
    { title: '1-2 銳角三角函數', items: [
      { name: '特別角、已知一個求其他', fit: 'yes', id: 'trig-acute' },
    ] },
    { title: '1-3 任意角的三角函數', items: [
      { name: '化成同界角、參考角求值', fit: 'yes', id: 'trig-any' },
    ] },
    { title: '1-4 正弦、餘弦函數的圖形', items: [
      { name: '函數圖形', fit: 'no', note: '要看圖' },
    ] },
    { title: '2-1 正弦定理與餘弦定理', items: [
      { name: '正弦定理、餘弦定理、三角形面積', fit: 'yes', id: 'tri-law' },
    ] },
    { title: '2-2 三角測量', items: [
      { name: '直角三角形的測量（仰角、俯角）', fit: 'yes', id: 'measure' },
      { name: '前進後再測、方位角、立體測量', fit: 'no', note: '要看圖' },
    ] },
    { title: '3-1 向量的作圖', items: [
      { name: '向量的作圖', fit: 'no', note: '要作圖' },
    ] },
    { title: '3-2 向量的坐標表示', items: [
      { name: '向量的坐標運算、平行、單位向量', fit: 'yes', id: 'vec-coord' },
    ] },
    { title: '3-3 向量的內積', items: [
      { name: '內積、夾角、垂直', fit: 'yes', id: 'vec-dot' },
    ] },
    { title: '4-1 圓方程式', items: [
      { name: '配方求圓心與半徑、寫出標準式', fit: 'yes', id: 'circle-eq' },
    ] },
    { title: '4-2 圓與直線的關係', items: [
      { name: '比較 d 與 r、弦長、切線段長', fit: 'yes', id: 'circle-line' },
    ] },
  ] },
  { grade: '數B 第3冊', chapters: [
    { title: '1-1 等差數列與等差級數', items: [
      { name: '等差數列的一般項', fit: 'yes', id: 'arith-seq' },
      { name: '等差級數求和', fit: 'yes', id: 'arith-sum' },
    ] },
    { title: '1-2 等比數列與等比級數', items: [
      { name: '等比數列的一般項', fit: 'yes', id: 'geo-seq' },
      { name: '等比級數求和', fit: 'yes', id: 'geo-sum' },
    ] },
    { title: '2-1 一元一次方程式與一元一次不等式', items: [
      { name: '含括號的方程式', fit: 'yes', id: 'paren' },
      { name: '方程式的應用問題', fit: 'yes', id: 'word1' },
      { name: '解一元一次不等式', fit: 'yes', id: 'ineq' },
      { name: '不等式的應用問題', fit: 'yes', id: 'ineq-word' },
    ] },
    { title: '2-2 一元二次方程式', items: [
      { name: '因式分解法', fit: 'yes', id: 'quad-factor' },
      { name: '公式解', fit: 'yes', id: 'quad-formula' },
      { name: '判別式、根與係數的關係', fit: 'yes', id: 'disc-vieta' },
    ] },
    { title: '3-1 二元一次聯立方程組', items: [
      { name: '代入消去法', fit: 'yes', id: 'subst' },
      { name: '加減消去法', fit: 'yes', id: 'elim' },
      { name: '聯立方程組的應用問題', fit: 'yes', id: 'word2' },
    ] },
    { title: '3-2 二元一次不等式', items: [
      { name: '判斷數對、兩點在同側或異側', fit: 'yes', id: 'lin-ineq2' },
      { name: '畫出不等式的區域', fit: 'no', note: '圖形題' },
    ] },
    { title: '4-1 指數', items: [
      { name: '指數律的化簡與求值', fit: 'yes', id: 'exp-b' },
    ] },
    { title: '4-2 指數函數及其圖形', items: [
      { name: '指數方程式', fit: 'yes', id: 'exp-eq' },
      { name: '指數函數的圖形', fit: 'no', note: '圖形題' },
    ] },
    { title: '4-3 對數', items: [
      { name: '對數的運算', fit: 'yes', id: 'log-ops' },
    ] },
    { title: '4-4 對數函數及其圖形', items: [
      { name: '對數方程式', fit: 'yes', id: 'log-eq' },
      { name: '對數函數的圖形', fit: 'no', note: '圖形題' },
    ] },
  ] },
  { grade: '數B 第4冊', chapters: [
    { title: '1-1 加法原理與乘法原理', items: [
      { name: '正因數的個數、階乘', fit: 'yes', id: 'count-basic' },
    ] },
    { title: '1-2～1-4 排列與組合', items: [
      { name: '直線排列、重複排列、組合', fit: 'yes', id: 'perm-comb', note: '先判斷用 P、C 還是 nᵏ，再計算' },
    ] },
    { title: '2-1 樣本空間與事件', items: [
      { name: '取捨原理', fit: 'yes', id: 'incl' },
    ] },
    { title: '2-2 機率的運算', items: [
      { name: '古典機率、餘事件', fit: 'yes', id: 'prob' },
    ] },
    { title: '2-3 數學期望值', items: [
      { name: '用機率表求期望值、彩券公不公平', fit: 'yes', id: 'expect' },
    ] },
    { title: '3-1～3-2 統計的基本概念與資料整理', items: [
      { name: '抽樣方法、次數分配表與圖', fit: 'no', note: '觀念與圖表判讀' },
    ] },
    { title: '3-3 統計量分析', items: [
      { name: '平均數、中位數、標準差、線性變換', fit: 'yes', id: 'stats' },
      { name: '全距與四分位距', fit: 'yes', id: 'quartile', note: '沿用國中的內容包；8、10、12 筆時跟課本的百分位數算法結果相同' },
    ] },
  ] },
];
