/* ==========================================================================
   國中數學 36 單元互動動畫規格與高精細 SVG 場景引擎 (IDs 100–135)
   - 全 36 單元皆具「① 核心定義 / ② 動態推導 / ③ 破除迷思」三步視覺演進
   - 全 36 單元皆具 2–3 組「一鍵經典情境（Presets）」與快測反例目標（trapPreset）
   - 8 大核心單元支援畫布直接拖曳（Direct Drag）
   - 王牌單元精修：畢氏真三正方形、三心外接圓/內切圓/中線6等分、相似形 k² 鋪磚、
     質因數文氏圖、聯立代數＋直線交點同步、圓柱 3D→2D 連續展開
   ========================================================================== */
(function () {
  'use strict';

  const QUAD_NAMES = ['平行四邊形', '長方形（矩形）', '菱形', '正方形', '箏形', '等腰梯形'];

  function gcd(a, b) {
    a = Math.abs(Math.round(a));
    b = Math.abs(Math.round(b));
    while (b) { const t = a % b; a = b; b = t; }
    return a || 1;
  }

  function factorizeList(n) {
    const out = [];
    let d = 2, x = Math.max(2, Math.round(n));
    while (d * d <= x) {
      while (x % d === 0) { out.push(d); x /= d; }
      d++;
    }
    if (x > 1) out.push(x);
    return out;
  }

  function factorizePow(n) {
    const m = [];
    let d = 2, x = Math.max(2, Math.round(n));
    while (d * d <= x) {
      let c = 0;
      while (x % d === 0) { x /= d; c++; }
      if (c) m.push([d, c]);
      d++;
    }
    if (x > 1) m.push([x, 1]);
    return m;
  }

  function fmtFactors(arr) {
    return arr.map(([p, e]) => (e > 1 ? `${p}^${e}` : `${p}`)).join(' × ');
  }

  function stepBadge(step, customTrapText) {
    if (step === 2 && customTrapText) {
      return `<g class="anim-pop">
        <rect x="24" y="242" width="552" height="30" rx="8" fill="#fdeceb" stroke="#c73e3a" stroke-width="1.8"/>
        <text x="300" y="262" text-anchor="middle" font-size="13" font-weight="800" fill="#991b1b">${customTrapText}</text>
      </g>`;
    }
    return '';
  }

  function dragHandle(cx, cy, dragId, color) {
    return `<g class="drag-wrap">
      <circle cx="${cx}" cy="${cy}" r="15" fill="${color}" opacity="0.22" class="drag-halo"/>
      <circle cx="${cx}" cy="${cy}" r="9.5" fill="${color}" stroke="#ffffff" stroke-width="2.5" data-drag="${dragId}"/>
    </g>`;
  }

  // Per-unit specs: controls, presets, guided tour keyframes, quiz + trapPreset, dragHint, layers
  const LAB_SPECS = {
    100: {
      c1: ['點 A 位置', -6, 6, 0.5, -4], c2: ['點 B 位置', -6, 6, 0.5, -1],
      dragHint: '✋ 可直接拖曳點 A 或點 B',
      presets: [
        { label: '⚠️ 負數比大小 (-5 vs -2)', p1: -5, p2: -2, step: 2, isTrap: true },
        { label: '相反數對稱 (-3 vs +3)', p1: -3, p2: 3, step: 0 },
        { label: '跨越原點 (-4 vs +2)', p1: -4, p2: 2, step: 1 },
      ],
      tour: [{ p1: -3, p2: 2 }, { p1: -4, p2: 3 }, { p1: -5, p2: -2 }],
      trapPreset: { p1: -5, p2: -2, step: 2 },
      q: '下列哪一個比較關係是正確的？',
      opts: ['-5 > -2', '-5 < -2（負數越往左越小）', '-5 = 5'],
      ans: 1, exp: '數線往右變大、往左變小，-5 在 -2 左邊，所以 -5 < -2！',
    },
    101: {
      c1: ['起點 a', -5, 5, 0.5, -2], c2: ['終點 b', -5, 5, 0.5, 3],
      dragHint: '✋ 可直接拖曳點 a 或點 b',
      presets: [
        { label: '原點距離 (0 與 -4)', p1: 0, p2: -4, step: 0 },
        { label: '兩點距離 (-2 與 3)', p1: -2, p2: 3, step: 1 },
        { label: '⚠️ 雙解陷阱 |x-1|=3', p1: -2, p2: 4, step: 2, isTrap: true },
      ],
      tour: [{ p1: 0, p2: -3 }, { p1: -2, p2: 3 }, { p1: -2, p2: 4 }],
      trapPreset: { p1: -2, p2: 4, step: 2 },
      q: '若 |x - 3| = 5，代表 x 到 3 的距離是 5，則 x 可能是？',
      opts: ['只有 8', '8 或 -2（往右 5 或往左 5）', '只有 -2'],
      ans: 1, exp: '距離沒有方向性！從 3 往右 5 到 8、往左 5 到 -2，共有兩個解！',
    },
    102: {
      c1: ['底數 n', 2, 5, 1, 3], c2: ['次方 k', 2, 4, 1, 2],
      presets: [
        { label: '⚠️ 偶次方陷阱 (-3)² vs -3²', p1: 3, p2: 2, step: 2, isTrap: true },
        { label: '奇次方對照 (-2)³ vs -2³', p1: 2, p2: 3, step: 1 },
        { label: '四次方爆衝 (-3)⁴', p1: 3, p2: 4, step: 0 },
      ],
      tour: [{ p1: 2, p2: 3 }, { p1: 3, p2: 4 }, { p1: 3, p2: 2 }],
      trapPreset: { p1: 3, p2: 2, step: 2 },
      q: '請問 (-3)² 與 -3² 的值分別是多少？',
      opts: ['都是 9', '都是 -9', '(-3)² = 9，而 -3² = -9'],
      ans: 2, exp: '括號連負號一起平方得 +9；沒括號先算 3²=9 再加負號得 -9！',
    },
    103: {
      c1: ['甲數 A', 12, 72, 6, 36], c2: ['乙數 B', 12, 72, 6, 48],
      presets: [
        { label: '經典雙數 (36 與 48)', p1: 36, p2: 48, step: 1 },
        { label: '大公倍數 (24 與 60)', p1: 24, p2: 60, step: 0 },
        { label: '⚠️ 較小交集對照 (18 與 42)', p1: 18, p2: 42, step: 2, isTrap: true },
      ],
      tour: [{ p1: 24, p2: 36 }, { p1: 36, p2: 48 }, { p1: 18, p2: 42 }],
      trapPreset: { p1: 36, p2: 48, step: 2 },
      q: '用標準分解式求兩數的「最大公因數」時，共同質因數要取？',
      opts: ['次方較小的', '次方較大的', '次方相加'],
      ans: 0, exp: '公因數要同時整除兩數，所以文氏圖交集區只取共同質因數「次方較小」的！',
    },
    104: {
      c1: ['左邊 x 係數 a', 1, 5, 1, 3], c2: ['目標解 x', 1, 8, 1, 5],
      presets: [
        { label: '原始天平 3x+5=20', p1: 3, p2: 5, step: 0 },
        { label: '同減常數 3x=15', p1: 3, p2: 5, step: 1 },
        { label: '⚠️ 去分母／解出 x=5', p1: 3, p2: 5, step: 2, isTrap: true },
      ],
      tour: [{ p1: 3, p2: 5 }, { p1: 3, p2: 5 }, { p1: 3, p2: 5 }],
      trapPreset: { p1: 3, p2: 5, step: 2 },
      q: '解 3x + 5 = 20 時，兩邊同減 5 的依據是？',
      opts: ['等量減法公理（天平兩邊同減仍平衡）', '乘法分配律', '約分'],
      ans: 0, exp: '移項的本質就是等量公理：左右兩邊同時減 5，天平依然保持平衡！',
    },
    105: {
      c1: ['係數 a（試調負數！）', -4, 4, 1, -2], c2: ['右邊常數 c', -8, 8, 2, 6],
      presets: [
        { label: '正數不變號 (2x ≤ 6)', p1: 2, p2: 6, step: 0 },
        { label: '⚠️ 負數立刻變號 (-2x ≤ 6)', p1: -2, p2: 6, step: 2, isTrap: true },
        { label: '負係數配負常數 (-3x ≤ -6)', p1: -3, p2: -6, step: 1 },
      ],
      tour: [{ p1: 2, p2: 6 }, { p1: 1, p2: 4 }, { p1: -2, p2: 6 }],
      trapPreset: { p1: -2, p2: 6, step: 2 },
      q: '解 -2x ≤ 6 時，兩邊同除以 -2 後結果是？',
      opts: ['x ≤ -3', 'x ≥ -3（同除負數必變號！）', 'x ≥ 3'],
      ans: 1, exp: '不等式兩邊同乘或同除「負數」，不等號方向一定要立刻反轉！',
    },
    106: {
      c1: ['式② x 係數 m', 1, 4, 1, 1], c2: ['交點 x₀', 1, 5, 1, 3],
      presets: [
        { label: '唯一交點 (3, 3)', p1: 1, p2: 3, step: 1 },
        { label: '高斜率交點 (4, 2)', p1: 3, p2: 4, step: 0 },
        { label: '⚠️ 係數陷阱 m=2（平行重合）', p1: 2, p2: 3, step: 2, isTrap: true },
      ],
      tour: [{ p1: 1, p2: 2 }, { p1: 1, p2: 4 }, { p1: 3, p2: 3 }],
      trapPreset: { p1: 1, p2: 3, step: 2 },
      q: '用加減消去法把 2x + y = 7 乘以 2 時，正確結果是？',
      opts: ['4x + y = 7', '4x + 2y = 7', '4x + 2y = 14（等號兩邊每項都要乘）'],
      ans: 2, exp: '整條方程式的每一項（含常數項）都要同乘 2，不能漏掉常數！',
    },
    107: {
      c1: ['x 坐標', -5, 5, 0.5, -3], c2: ['y 坐標', -5, 5, 0.5, 4],
      dragHint: '✋ 可直接拖曳點 P(x, y)',
      presets: [
        { label: '第二象限 (-3, 4)', p1: -3, p2: 4, step: 1 },
        { label: '第四象限 (4, -2)', p1: 4, p2: -2, step: 0 },
        { label: '⚠️ 坐標軸陷阱 (0, 3)', p1: 0, p2: 3, step: 2, isTrap: true },
      ],
      tour: [{ p1: 3, p2: 3 }, { p1: -3, p2: 4 }, { p1: 0, p2: 3 }],
      trapPreset: { p1: -3, p2: 4, step: 2 },
      q: '點 P(-3, 4) 到「x 軸」的距離是多少？',
      opts: ['3', '4（看 |y| 坐標！）', '-3'],
      ans: 1, exp: '到 x 軸的垂直距離看 |y|（= 4），到 y 軸的水平距離看 |x|（= 3）！',
    },
    108: {
      c1: ['斜率 m', -3, 3, 0.5, 2], c2: ['y 截距 b', -4, 4, 0.5, -1],
      presets: [
        { label: '相交唯一解 (m=2, b=-1)', p1: 2, p2: -1, step: 1 },
        { label: '⚠️ 兩線平行無解 (m=-1, b=0)', p1: -1, p2: 0, step: 2, isTrap: true },
        { label: '⚠️ 兩線重合無限解 (m=-1, b=3)', p1: -1, p2: 3, step: 2, isTrap: true },
      ],
      tour: [{ p1: 1, p2: -1 }, { p1: 2, p2: -1 }, { p1: -1, p2: 0 }],
      trapPreset: { p1: -1, p2: 0, step: 2 },
      q: '方程式 x = 4 在直角坐標平面上的圖形是？',
      opts: ['通過 (4,0) 的鉛直線', '通過 (0,4) 的水平線', '過原點的斜直線'],
      ans: 0, exp: '不管 y 是多少，x 永遠等於 4，所以是垂直 x 軸的鉛直線！',
    },
    109: {
      c1: ['比例參數 r', 1, 5, 1, 3], c2: ['前項 x 比例', 2, 5, 1, 2],
      presets: [
        { label: '經典通分 2:3 與 4:5', p1: 1, p2: 2, step: 1 },
        { label: '倍率放大 (r=3)', p1: 3, p2: 2, step: 0 },
        { label: '⚠️ 不可直接代 r=1！', p1: 4, p2: 2, step: 2, isTrap: true },
      ],
      tour: [{ p1: 1, p2: 2 }, { p1: 2, p2: 2 }, { p1: 4, p2: 2 }],
      trapPreset: { p1: 3, p2: 2, step: 2 },
      q: '若 x : y = 2 : 3 且 y : z = 4 : 5，則連比 x : y : z 為？',
      opts: ['2 : 3 : 5', '8 : 12 : 15（把 y 通成 12）', '6 : 12 : 10'],
      ans: 1, exp: '找出共同項 y 的最小公倍數 [3, 4] = 12，前比同乘 4、後比同乘 3！',
    },
    110: {
      c1: ['比例常數 k', 1, 6, 0.5, 3], c2: ['測試點 x', 1, 5, 0.5, 2],
      presets: [
        { label: '正反比基礎 (k=3, x=2)', p1: 3, p2: 2, step: 0 },
        { label: '拉大 x 觀察反向變化', p1: 3, p2: 5, step: 1 },
        { label: '⚠️ y=x+5 不是正比！', p1: 2, p2: 3, step: 2, isTrap: true },
      ],
      tour: [{ p1: 2, p2: 1 }, { p1: 2, p2: 4.5 }, { p1: 3, p2: 3 }],
      trapPreset: { p1: 2, p2: 3, step: 2 },
      q: '下列哪一個關係式代表 y 與 x「成正比」？',
      opts: ['y = 2x + 3', 'y = 3x（商固定且過原點）', 'xy = 12'],
      ans: 1, exp: '正比必須符合 y = kx（商固定、過原點）；xy = 12 則是反比！',
    },
    111: {
      c1: ['左柱高度', 1, 4, 1, 3], c2: ['右柱高度', 1, 4, 1, 2],
      presets: [
        { label: '高低不對稱 (3, 1)', p1: 3, p2: 1, step: 1 },
        { label: '對稱柱體 (2, 2)', p1: 2, p2: 2, step: 0 },
        { label: '⚠️ 平行四邊形非線對稱', p1: 3, p2: 2, step: 2, isTrap: true },
      ],
      tour: [{ p1: 2, p2: 2 }, { p1: 4, p2: 1 }, { p1: 3, p2: 2 }],
      trapPreset: { p1: 3, p2: 2, step: 2 },
      q: '下列哪一種四邊形「一般不是」線對稱圖形？',
      opts: ['長方形', '菱形', '一般平行四邊形（非矩形／菱形）'],
      ans: 2, exp: '一般平行四邊形怎麼對摺都無法完全重合，它是點對稱而非線對稱！',
    },
    112: {
      c1: ['邊長 a', 2, 7, 0.5, 5], c2: ['邊長 b', 1, 5, 0.5, 2],
      presets: [
        { label: '經典拼塊 (5 + 2)²', p1: 5, p2: 2, step: 1 },
        { label: '對稱切塊 (4 + 4)²', p1: 4, p2: 4, step: 0 },
        { label: '⚠️ 漏掉 2ab 差很大！(3+4)²', p1: 3, p2: 4, step: 2, isTrap: true },
      ],
      tour: [{ p1: 4, p2: 2 }, { p1: 5, p2: 3 }, { p1: 3, p2: 4 }],
      trapPreset: { p1: 3, p2: 4, step: 2 },
      q: '展開 (a + b)² 正確的結果是？',
      opts: ['a² + b²', 'a² + ab + b²', 'a² + 2ab + b²（別忘中間兩塊 ab！）'],
      ans: 2, exp: '從正方形拼塊一眼看出：有 a²、b² 和「兩塊長方形 ab」，共 4 塊！',
    },
    113: {
      c1: ['x² 係數', 1, 5, 1, 2], c2: ['常數項', -5, 5, 1, -3],
      presets: [
        { label: '缺項補 0 標準示範', p1: 2, p2: -3, step: 1 },
        { label: '負常數對照', p1: 4, p2: -5, step: 0 },
        { label: '⚠️ 非多項式 3 大陷阱', p1: 2, p2: 3, step: 2, isTrap: true },
      ],
      tour: [{ p1: 1, p2: 2 }, { p1: 3, p2: -4 }, { p1: 2, p2: -3 }],
      trapPreset: { p1: 2, p2: -3, step: 2 },
      q: '計算 (x³ - 4x + 2) ÷ (x - 1) 時，長除法最重要的動作是？',
      opts: ['直接略過 x²', '按降冪排列並把缺項補上 +0x²', '先把常數項丟掉'],
      ans: 1, exp: '多項式除法一定要「降冪排列、缺項補 0」，才不會把次方對錯欄！',
    },
    114: {
      c1: ['正方形面積 S', 2, 25, 1, 10], c2: ['夾擠放大倍率', 1, 2, 1, 1],
      presets: [
        { label: '無理數逼近 √10', p1: 10, p2: 1, step: 1 },
        { label: '完全平方 √16 = 4', p1: 16, p2: 1, step: 2, isTrap: true },
        { label: '經典 √2 ≈ 1.414', p1: 2, p2: 1, step: 0 },
      ],
      tour: [{ p1: 4, p2: 1 }, { p1: 10, p2: 1 }, { p1: 16, p2: 1 }],
      trapPreset: { p1: 16, p2: 1, step: 2 },
      q: '請問「√16」的值等於多少？',
      opts: ['±4', '4（根號符號專指正數！）', '8'],
      ans: 1, exp: '只有問「16 的平方根」才是 ±4；看到符號 √16 一律只取正數 4！',
    },
    115: {
      c1: ['股長 a', 3, 8, 0.5, 3], c2: ['股長 b', 3, 10, 0.5, 4],
      layers: [
        { key: 'sqC', label: '🟧 顯示斜邊正方形 c²', defaultOn: true },
        { key: 'grid', label: '🧱 格線面積視覺化', defaultOn: true },
      ],
      presets: [
        { label: '經典畢氏數 (3, 4, 5)', p1: 3, p2: 4, step: 1 },
        { label: '經典放大 (6, 8, 10)', p1: 6, p2: 8, step: 0 },
        { label: '⚠️ 已知斜邊求股必用減法', p1: 6, p2: 8, step: 2, isTrap: true },
      ],
      tour: [{ p1: 3, p2: 4 }, { p1: 5, p2: 7 }, { p1: 6, p2: 8 }],
      trapPreset: { p1: 6, p2: 8, step: 2 },
      q: '直角三角形已知斜邊 10、一股 6，求另一股應怎麼算？',
      opts: ['√(10² + 6²)', '√(10² - 6²) = 8（斜邊最大要用減！）', '10 - 6 = 4'],
      ans: 1, exp: '斜邊是最長邊 c，求股長一定要用 √(斜邊² - 已知股²)！',
    },
    116: {
      c1: ['常數 p', -5, 5, 1, 2], c2: ['常數 q', -5, 5, 1, 3],
      presets: [
        { label: '雙正配對 (x+2)(x+3)', p1: 2, p2: 3, step: 1 },
        { label: '異號配對 (x+5)(x-2)', p1: 5, p2: -2, step: 0 },
        { label: '⚠️ 雙負陷阱 (x-2)(x-3)', p1: -2, p2: -3, step: 2, isTrap: true },
      ],
      tour: [{ p1: 2, p2: 3 }, { p1: 4, p2: -2 }, { p1: -2, p2: -3 }],
      trapPreset: { p1: 2, p2: 3, step: 2 },
      q: '將 x² + 5x + 6 因式分解的正確結果是？',
      opts: ['(x + 1)(x + 6)', '(x + 2)(x + 3)（乘積 6、和 5）', 'x(x + 5) + 6'],
      ans: 1, exp: '十字交乘要同時滿足：兩數相乘＝常數項 6，相加＝一次項係數 5！',
    },
    117: {
      c1: ['一次項 b', -6, 6, 0.5, -4], c2: ['常數項 c', -4, 8, 0.5, 3],
      presets: [
        { label: 'D > 0 兩相異實根', p1: -4, p2: 3, step: 0 },
        { label: '★ D = 0 剛好相切重根', p1: -4, p2: 4, step: 1 },
        { label: '⚠️ D < 0 浮空無實數解', p1: -2, p2: 4, step: 2, isTrap: true },
      ],
      tour: [{ p1: -4, p2: 1 }, { p1: -4, p2: 4 }, { p1: -2, p2: 5 }],
      trapPreset: { p1: -2, p2: 5, step: 2 },
      q: '當一元二次方程式的判別式 b² - 4ac < 0 時，解的情況是？',
      opts: ['兩相異實根', '重根', '無實數解（拋物線與 x 軸無交點）'],
      ans: 2, exp: '判別式小於 0 代表根號內為負數，拋物線完全浮在 x 軸上方，沒有實數解！',
    },
    118: {
      c1: ['首項 a₁', 1, 6, 1, 2], c2: ['公差 d', 1, 5, 1, 3],
      presets: [
        { label: '數列階梯展開', p1: 2, p2: 3, step: 0 },
        { label: '★ 倒扣拼大長方形推導', p1: 2, p2: 3, step: 1 },
        { label: '⚠️ 間隔只有 (n-1) 個！', p1: 3, p2: 4, step: 2, isTrap: true },
      ],
      tour: [{ p1: 2, p2: 2 }, { p1: 2, p2: 3 }, { p1: 3, p2: 4 }],
      trapPreset: { p1: 3, p2: 4, step: 2 },
      q: '等差數列首項 3、公差 4，請問第 10 項 a₁₀ 是多少？',
      opts: ['3 + 10×4 = 43', '3 + 9×4 = 39（只有 9 個間隔！）', '3 × 4¹⁰'],
      ans: 1, exp: '從第 1 項走到第 10 項只跨過 (10 - 1) = 9 個公差間隔！',
    },
    119: {
      c1: ['首項 a₁', 1, 4, 1, 2], c2: ['公比 r', -3, 3, 1, 2],
      presets: [
        { label: '正公比爆炸成長 (r=2)', p1: 2, p2: 2, step: 0 },
        { label: '⚠️ 負公比正負交錯 (r=-2)', p1: 2, p2: -2, step: 2, isTrap: true },
        { label: '三倍速成長 (r=3)', p1: 1, p2: 3, step: 1 },
      ],
      tour: [{ p1: 1, p2: 2 }, { p1: 2, p2: 3 }, { p1: 2, p2: -2 }],
      trapPreset: { p1: 2, p2: -2, step: 2 },
      q: '等比數列 3, x, 27 中，等比中項 x 可能是？',
      opts: ['只有 9', '9 或 -9（公比可正可負！）', '15'],
      ans: 1, exp: 'x² = 3 × 27 = 81，所以 x = ±9（公比是 +3 或 -3 都成立）！',
    },
    120: {
      c1: ['斜率 a', -3, 3, 0.5, 2], c2: ['常數 b', -4, 4, 0.5, 1],
      presets: [
        { label: '一次函數（斜直線）', p1: 2, p2: 1, step: 1 },
        { label: '常數函數（水平線 a=0）', p1: 0, p2: 2, step: 0 },
        { label: '⚠️ 鉛垂線檢驗（一對多✕）', p1: -1, p2: 2, step: 2, isTrap: true },
      ],
      tour: [{ p1: 2, p2: 1 }, { p1: 0, p2: 2 }, { p1: -1.5, p2: 2 }],
      trapPreset: { p1: 0, p2: 2, step: 2 },
      q: '下列哪一種對應關係「不是」y 為 x 的函數？',
      opts: ['多對一（如常數函數 y = 5）', '一對一（如 y = 2x + 1）', '一對多（同一個 x 對應兩個不同 y）'],
      ans: 2, exp: '函數允許不同 x 得到同一個 y，但絕不允許同一個 x 吐出兩個 y！',
    },
    121: {
      c1: ['夾角 ∠A (°)', 25, 60, 5, 35], c2: ['擺動切換 (0銳/1鈍)', 0, 1, 0.05, 0],
      presets: [
        { label: '銳角三角形 △AB₁C', p1: 35, p2: 0, step: 0 },
        { label: '⚠️ SSA 擺動變鈍角 △AB₂C', p1: 35, p2: 1, step: 2, isTrap: true },
        { label: '小夾角大幅擺動 (28°)', p1: 28, p2: 0.5, step: 1 },
      ],
      tour: [{ p1: 35, p2: 0 }, { p1: 35, p2: 1 }, { p1: 30, p2: 1 }],
      trapPreset: { p1: 35, p2: 1, step: 2 },
      q: '下列哪一組條件「不能」保證兩個三角形全等？',
      opts: ['SAS', 'RHS', 'SSA（同邊長可擺出鈍角與銳角兩個不同三角形！）'],
      ans: 2, exp: '動畫中橘色邊沿圓弧擺動到 B₁、B₂ 兩點都滿足 SSA，形狀卻不同，所以 SSA 不能判定全等！',
    },
    122: {
      c1: ['截角 θ (°)', 35, 145, 5, 65], c2: ['高亮模式(0同位/1內錯/2同側)', 0, 2, 1, 0],
      dragHint: '✋ 可直接拖曳截線橘色圓點旋轉角度',
      presets: [
        { label: '同位角 (F 字相等)', p1: 65, p2: 0, step: 0 },
        { label: '內錯角 (Z 字相等)', p1: 55, p2: 1, step: 1 },
        { label: '⚠️ 同側內角 (C 字互補 180°)', p1: 65, p2: 2, step: 2, isTrap: true },
      ],
      tour: [{ p1: 65, p2: 0 }, { p1: 50, p2: 1 }, { p1: 65, p2: 2 }],
      trapPreset: { p1: 65, p2: 2, step: 2 },
      q: '兩平行線被一直線所截，若其中一個角是 65°，則它的「同側內角」是？',
      opts: ['65°', '115°（同側內角互補＝180°）', '25°'],
      ans: 1, exp: '同位角相等、內錯角相等，唯獨「同側內角互補（相加 180°）」！',
    },
    123: {
      c1: ['四邊形種類', 0, 5, 1, 2], c2: ['顯示對角線', 1, 1, 1, 1],
      presets: [
        { label: '長方形（等長平分）', p1: 1, p2: 1, step: 0 },
        { label: '菱形（垂直平分）', p1: 2, p2: 1, step: 1 },
        { label: '⚠️ 等腰梯形（等長不平分）', p1: 5, p2: 1, step: 2, isTrap: true },
      ],
      tour: [{ p1: 1, p2: 1 }, { p1: 2, p2: 1 }, { p1: 5, p2: 1 }],
      trapPreset: { p1: 2, p2: 1, step: 2 },
      q: '下列哪種四邊形的對角線「互相垂直且平分，但不一定等長」？',
      opts: ['長方形', '菱形', '等腰梯形'],
      ans: 1, exp: '菱形對角線互相垂直平分（但不必等長）；長方形則是等長平分（但不必垂直）！',
    },
    124: {
      c1: ['上段 AD', 2, 8, 0.5, 6], c2: ['下段 DB', 2, 8, 0.5, 4],
      presets: [
        { label: '會考原題 (AD=6, DB=4)', p1: 6, p2: 4, step: 1 },
        { label: '中點連線 (AD=5, DB=5)', p1: 5, p2: 5, step: 0 },
        { label: '⚠️ 破除「上比下」陷阱！', p1: 6, p2: 4, step: 2, isTrap: true },
      ],
      tour: [{ p1: 5, p2: 5 }, { p1: 6, p2: 4 }, { p1: 6, p2: 4 }],
      trapPreset: { p1: 6, p2: 4, step: 2 },
      q: 'DE // BC，已知 AD = 6、DB = 4、BC = 15，則 DE 長度是？',
      opts: ['15 × (6/4) = 22.5', '15 × (6/10) = 9（上比全＝中比底！）', '15 × (4/10) = 6'],
      ans: 1, exp: '求中間平行線段 DE 要用「上比全 AD : AB = 6 : 10」，不是上比下！',
    },
    125: {
      c1: ['相似倍率 k', 1, 4, 0.5, 2], c2: ['顯示對比', 1, 1, 1, 1],
      layers: [
        { key: 'tiles', label: '🧱 顯示 k² 小三角形鋪磚計數', defaultOn: true },
      ],
      presets: [
        { label: '邊長 2 倍 → 面積 4 塊', p1: 2, p2: 1, step: 1 },
        { label: '★ 邊長 3 倍 → 面積 9 塊', p1: 3, p2: 1, step: 1 },
        { label: '⚠️ 邊長 4 倍 → 16 塊 (非 4 倍!)', p1: 4, p2: 1, step: 2, isTrap: true },
      ],
      tour: [{ p1: 1, p2: 1 }, { p1: 3, p2: 1 }, { p1: 4, p2: 1 }],
      trapPreset: { p1: 3, p2: 1, step: 2 },
      q: '兩相似三角形的對應邊長比為 2 : 3，則它們的面積比為？',
      opts: ['2 : 3', '4 : 9（邊長比的平方！）', '8 : 27'],
      ans: 1, exp: '相似形周長比＝邊長比 k，但面積比＝邊長比的平方 k²（看鋪磚一目了然）！',
    },
    126: {
      c1: ['半徑 r', 5, 13, 1, 10], c2: ['弦心距 d', 3, 9, 1, 6],
      presets: [
        { label: '經典 (r=10, d=6 → 全弦 16)', p1: 10, p2: 6, step: 1 },
        { label: '畢氏數 (r=13, d=5 → 全弦 24)', p1: 13, p2: 5, step: 0 },
        { label: '⚠️ 別忘半弦 × 2！', p1: 10, p2: 6, step: 2, isTrap: true },
      ],
      tour: [{ p1: 10, p2: 8 }, { p1: 10, p2: 6 }, { p1: 13, p2: 5 }],
      trapPreset: { p1: 10, p2: 6, step: 2 },
      q: '圓半徑 10、弦心距 6，請問這條弦的「全長」是多少？',
      opts: ['8（忘了乘以 2！）', '16（半弦 8 × 2）', '12'],
      ans: 1, exp: '畢氏定理算出的是「半弦長」√(10²-6²)=8，弦心距平分弦所以全長是 16！',
    },
    127: {
      c1: ['弧 AB 度數 (°)', 40, 180, 5, 100], c2: ['圓周頂點 P 角度', 210, 330, 5, 270],
      dragHint: '✋ 可直接沿圓周拖曳藍點 P！',
      presets: [
        { label: '一般弧 100° → 圓周角 50°', p1: 100, p2: 270, step: 0 },
        { label: '拖動 P 看度數不變', p1: 100, p2: 320, step: 1 },
        { label: '★ 半圓 180° 圓周角必 90°！', p1: 180, p2: 255, step: 2, isTrap: true },
      ],
      tour: [{ p1: 100, p2: 225 }, { p1: 100, p2: 315 }, { p1: 180, p2: 255 }],
      trapPreset: { p1: 100, p2: 270, step: 2 },
      q: '同一個弧 AB 為 100°，則它所對的「圓周角」是幾度？',
      opts: ['100°', '50°（圓周角＝所對弧的一半！）', '200°'],
      ans: 1, exp: '圓心角等於所對弧度數，頂點拉到圓周上後，圓周角永遠是弧度數的一半！',
    },
    128: {
      c1: ['頂點 A 水平偏移', -95, 95, 5, 0], c2: ['頂點 A 高度', 55, 145, 5, 110],
      dragHint: '✋ 可直接拖曳三角形頂點 A！',
      layers: [
        { key: 'circum', label: '⭕ 外接圓＋中垂線 (外心 O)', defaultOn: true },
        { key: 'incircle', label: '🟠 內切圓＋角平分線 (內心 I)', defaultOn: true },
        { key: 'medians', label: '📐 三中線＋面積6等分 (重心 G)', defaultOn: false },
      ],
      presets: [
        { label: '銳角（三心皆在內）', p1: 0, p2: 115, step: 0 },
        { label: '★ 直角（外心在斜邊中點）', p1: 0, p2: 95, step: 1 },
        { label: '⚠️ 鈍角（外心飛出外面！）', p1: 85, p2: 65, step: 2, isTrap: true },
      ],
      tour: [{ p1: 0, p2: 120 }, { p1: 0, p2: 95 }, { p1: 85, p2: 65 }],
      trapPreset: { p1: 85, p2: 65, step: 2 },
      q: '哪一個三角形的「外心」會落在三角形的外部？',
      opts: ['銳角三角形', '直角三角形（在斜邊中點）', '鈍角三角形'],
      ans: 2, exp: '拖曳頂點 A 變成鈍角三角形，外接圓心 O 立刻滑出三角形外部，內心與重心永遠留在裡面！',
    },
    129: {
      c1: ['頂點 h（左右移）', -4, 4, 0.5, 2], c2: ['頂點 k（上下移）', -4, 4, 0.5, 1],
      dragHint: '✋ 可直接拖曳拋物線橘色頂點 (h, k)',
      presets: [
        { label: '標準原點 (0, 0)', p1: 0, p2: 0, step: 0 },
        { label: '右移 3 上移 1：(x-3)²+1', p1: 3, p2: 1, step: 1 },
        { label: '⚠️ 左加右減！(x+3)² → h=-3', p1: -3, p2: 1, step: 2, isTrap: true },
      ],
      tour: [{ p1: 0, p2: 0 }, { p1: 3, p2: 1 }, { p1: -3, p2: 1 }],
      trapPreset: { p1: 3, p2: 1, step: 2 },
      q: '二次函數 y = 2(x - 3)² + 1 的頂點坐標是？',
      opts: ['(-3, 1)', '(3, 1)（讓括號內為 0 的 x 值！）', '(3, -1)'],
      ans: 1, exp: '頂點式 y = a(x - h)² + k 的頂點是 (h, k)，記住「括號內左加右減」！',
    },
    130: {
      c1: ['開口係數 a', -2, 2, 0.5, 1], c2: ['範圍左端點 L', 0, 3, 0.5, 0],
      presets: [
        { label: '頂點在範圍內 (a=1, L=0)', p1: 1, p2: 0, step: 0 },
        { label: '開口向下最大 (a=-1, L=0)', p1: -1, p2: 0, step: 1 },
        { label: '⚠️ 頂點在範圍外！(L=2)', p1: 1, p2: 2, step: 2, isTrap: true },
      ],
      tour: [{ p1: 1, p2: 0 }, { p1: -1, p2: 0 }, { p1: 1, p2: 2.5 }],
      trapPreset: { p1: 1, p2: 2.5, step: 2 },
      q: '開口向上的 y = (x - 2)² + 3 在限制範圍 3 ≤ x ≤ 5 中的最小值出現在？',
      opts: ['頂點 x = 2（不在範圍內！）', '邊界 x = 3（離頂點最近的端點）', '邊界 x = 5'],
      ans: 1, exp: '頂點 x = 2 不在 [3, 5] 內！有範圍限制時，一定要檢查邊界端點數值！',
    },
    131: {
      c1: ['展開進度 (%)', 0, 100, 5, 70], c2: ['底面半徑 r', 2, 6, 0.5, 3],
      presets: [
        { label: '3D 立體圓柱 (0%)', p1: 0, p2: 3, step: 0 },
        { label: '★ 動態半展開 (50%)', p1: 50, p2: 3, step: 1 },
        { label: '完全攤平 2D 展開圖 (100%)', p1: 100, p2: 4, step: 2, isTrap: true },
      ],
      tour: [{ p1: 0, p2: 3 }, { p1: 100, p2: 3 }, { p1: 100, p2: 4 }],
      trapPreset: { p1: 100, p2: 3, step: 2 },
      q: '圓柱底面半徑 r、高 h，展開後側面長方形的寬度等於？',
      opts: ['πr²', '2πr（剛好包住底圓一圈的周長！）', '2r'],
      ans: 1, exp: '側面捲起來要剛好貼合底圓邊緣，所以側面寬度＝底圓周長 2πr！',
    },
    132: {
      c1: ['極端值大小', 6, 50, 1, 24], c2: ['資料模式', 0, 1, 1, 0],
      dragHint: '✋ 可直接拖曳紅色極端值圓點！',
      presets: [
        { label: '正常分布（無極端值=6）', p1: 6, p2: 0, step: 0 },
        { label: '中度拉扯（極端值=24）', p1: 24, p2: 0, step: 1 },
        { label: '⚠️ 超級富豪拉爆平均 (50)！', p1: 50, p2: 0, step: 2, isTrap: true },
      ],
      tour: [{ p1: 6, p2: 0 }, { p1: 28, p2: 0 }, { p1: 50, p2: 0 }],
      trapPreset: { p1: 50, p2: 0, step: 2 },
      q: '資料 [3, 3, 4, 5, 50] 中，哪一個統計量最不容易被極端值 50 影響？',
      opts: ['算術平均數（被拉高到 13）', '中位數（穩穩停在 4）', '全距'],
      ans: 1, exp: '把紅色極端值拉到 50：平均數線劇烈往右衝，但中位數只看排序正中間位置完全不動！',
    },
    133: {
      c1: ['中位數 Q2', 50, 80, 2, 65], c2: ['箱寬 IQR', 10, 35, 2, 20],
      presets: [
        { label: '標準對稱盒狀圖', p1: 65, p2: 20, step: 0 },
        { label: '分數集中（小 IQR=12）', p1: 70, p2: 12, step: 1 },
        { label: '⚠️ 寬窄不等但都是 25%！', p1: 76, p2: 32, step: 2, isTrap: true },
      ],
      tour: [{ p1: 65, p2: 20 }, { p1: 70, p2: 12 }, { p1: 76, p2: 32 }],
      trapPreset: { p1: 76, p2: 32, step: 2 },
      q: '盒狀圖中「Q1 到 Q2」與「Q2 到 Q3」若前者畫得比較寬，代表？',
      opts: ['前段人數比較多', '兩段都各佔全體 25% 人數，只是前段分數較分散！', '後段分數比較低'],
      ans: 1, exp: '盒狀圖四個區間「永遠各佔 25% 人數」，寬度只代表資料分散程度！',
    },
    134: {
      c1: ['紅球數', 1, 5, 1, 3], c2: ['模式(0放回/1不放回)', 0, 1, 1, 1],
      presets: [
        { label: '取後放回（分母維持 6）', p1: 3, p2: 0, step: 0 },
        { label: '★ 取後不放回（分母變 5！）', p1: 3, p2: 1, step: 1 },
        { label: '⚠️ 僅 1 紅不放回（機率 0！）', p1: 1, p2: 1, step: 2, isTrap: true },
      ],
      tour: [{ p1: 3, p2: 0 }, { p1: 3, p2: 1 }, { p1: 1, p2: 1 }],
      trapPreset: { p1: 3, p2: 1, step: 2 },
      q: '袋中有 3 紅 2 白球，連抽 2 球「取後不放回」，連抽 2 紅球的機率是？',
      opts: ['(3/5) × (3/5)', '(3/5) × (2/4) = 3/10（第二抽總球少 1！）', '3/5 + 2/4'],
      ans: 1, exp: '不放回時第二抽袋裡只剩 4 顆球、2 顆紅球，所以機率變成 2/4！',
    },
    135: {
      c1: ['檢視步驟 (1–4)', 1, 4, 1, 1], c2: ['題型(0代數/1幾何)', 0, 1, 1, 0],
      presets: [
        { label: '代數素養 4 步驟', p1: 2, p2: 0, step: 1 },
        { label: '幾何證明 4 步驟', p1: 3, p2: 1, step: 1 },
        { label: '⚠️ 滿分 3 分關鍵驗算', p1: 4, p2: 1, step: 2, isTrap: true },
      ],
      tour: [{ p1: 1, p2: 0 }, { p1: 3, p2: 1 }, { p1: 4, p2: 1 }],
      trapPreset: { p1: 4, p2: 1, step: 2 },
      q: '國中會考數學非選題要拿滿分 3 分，最關鍵的是？',
      opts: ['只寫最後答案即可', '寫清設未知數／推論依據、完整過程並驗算合理性', '畫很漂亮的插畫'],
      ans: 1, exp: '會考非選採分層給分：完整列出策略、推論依據（如 AA 相似）與驗算才能拿滿分！',
    },
  };

  // =========================================================================
  // Upgraded Custom SVG Renderer for ALL 36 Junior High Units (100–135)
  // Every single unit visually responds to (p1, p2, step, layers)
  // =========================================================================
  function renderUnitScene(id, p1, p2, step, layers) {
    layers = layers || {};
    let svg = '';
    let formula = '';
    let explains = [];

    const svgHead = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 280" width="600" height="280">';
    const svgFoot = '</svg>';
    const r1 = (v) => +(Number(v).toFixed(1));
    const r2 = (v) => +(Number(v).toFixed(2));

    if (id === 100) {
      const a = r1(p1), b = r1(p2);
      const toX = (v) => 300 + v * 38;
      const ax = toX(a), bx = toX(b);
      const cmp = a < b ? '<' : a > b ? '>' : '=';
      let ticks = '';
      for (let i = -6; i <= 6; i++) {
        const x = toX(i);
        ticks += `<line x1="${x}" y1="138" x2="${x}" y2="152" stroke="#64748b" stroke-width="${i === 0 ? 3 : 1.5}"/>`;
        ticks += `<text x="${x}" y="174" text-anchor="middle" font-size="13.5" font-weight="${i === 0 ? 800 : 600}" fill="${i === 0 ? '#141f33' : '#475569'}">${i}</text>`;
      }
      const stepLayer = step === 0
        ? `<text x="300" y="42" text-anchor="middle" font-size="16" font-weight="800" fill="#0e7490">原點 0 在中央｜正數在右、負數在左</text>`
        : step === 1
          ? `<path d="M ${Math.min(ax, bx)} 110 L ${Math.max(ax, bx)} 110" stroke="#15803d" stroke-width="4" stroke-dasharray="6 4" pathLength="1" class="anim-draw"/>
             <rect x="${(ax + bx) / 2 - 64}" y="72" width="128" height="26" rx="13" fill="#dcfce7" stroke="#15803d" class="anim-pop"/>
             <text x="${(ax + bx) / 2}" y="90" text-anchor="middle" font-size="13.5" font-weight="800" fill="#15803d">相距 ${r1(Math.abs(a - b))} 單位</text>
             <text x="300" y="42" text-anchor="middle" font-size="17" font-weight="800" fill="#15803d">越往右越大 ➔ A(${a}) ${cmp} B(${b})</text>`
          : `<rect x="44" y="18" width="512" height="44" rx="10" fill="#fdeceb" stroke="#c73e3a" stroke-width="2" class="anim-pop"/>
             <text x="300" y="37" text-anchor="middle" font-size="14" font-weight="800" fill="#b91c1c">❌ 迷思：數字 5 > 2 就以為 -5 > -2</text>
             <text x="300" y="55" text-anchor="middle" font-size="13.5" font-weight="800" fill="#15803d">✅ 正確：負數越往左越小！目前 A(${a}) ${cmp} B(${b})</text>
             <line x1="${ax}" y1="112" x2="${bx}" y2="112" stroke="#c73e3a" stroke-width="3.5" stroke-dasharray="5 3"/>`;
      svg = `${svgHead}
        <rect x="40" y="130" width="260" height="30" fill="#fef2f2" opacity="0.7"/>
        <rect x="300" y="130" width="260" height="30" fill="#eff6ff" opacity="0.7"/>
        <line x1="40" y1="145" x2="560" y2="145" stroke="#141f33" stroke-width="3"/>
        <polygon points="560,145 548,139 548,151" fill="#141f33"/>
        ${ticks}
        ${stepLayer}
        ${dragHandle(ax, 145, 'p1', '#3b4cc0')}
        <text x="${ax}" y="122" text-anchor="middle" font-size="15" font-weight="800" fill="#3b4cc0">A(${a})</text>
        ${dragHandle(bx, 145, 'p2', '#c86b0d')}
        <text x="${bx}" y="202" text-anchor="middle" font-size="15" font-weight="800" fill="#c86b0d">B(${b})</text>
        <text x="300" y="232" text-anchor="middle" font-size="14" fill="#41516b">兩點距離 = |${a} - (${b})| = ${r1(Math.abs(a - b))} 單位</text>
      ${svgFoot}`;
      formula = `A = ${a} ， B = ${b}  ⇒  ${a} ${cmp} ${b}（相距 ${r1(Math.abs(a - b))} 格）`;
      explains = [
        '數線包含原點 0、正向箭頭（右）與單位長，所有正數在原點右側、負數在左側。試著直接拖曳點 A 或點 B！',
        `目前 A(${a}) 與 B(${b}) 相距 ${r1(Math.abs(a - b))} 單位，因為右邊一定比左邊大，所以 ${a} ${cmp} ${b}。`,
        '破除迷思：負數的數字部分越大，反而代表欠越多、越往左邊跑，所以 -5 一定小於 -2！',
      ];
    } else if (id === 101) {
      const a = r1(p1), b = r1(p2);
      const toX = (v) => 300 + v * 44;
      const ax = toX(a), bx = toX(b), dist = r1(Math.abs(a - b)), mid = r2((a + b) / 2);
      let ticks = '';
      for (let i = -5; i <= 5; i++) {
        const x = toX(i);
        ticks += `<line x1="${x}" y1="150" x2="${x}" y2="164" stroke="#64748b" stroke-width="${i === 0 ? 3 : 1.5}"/><text x="${x}" y="186" text-anchor="middle" font-size="13.5" fill="#475569">${i}</text>`;
      }
      const arch = step === 0
        ? `<path d="M ${Math.min(300, ax)} 132 Q ${(300 + ax) / 2} 96 ${Math.max(300, ax)} 132" fill="none" stroke="#3b4cc0" stroke-width="3" pathLength="1" class="anim-draw"/>
           <text x="${(300 + ax) / 2}" y="92" text-anchor="middle" font-size="14" font-weight="800" fill="#3b4cc0">|a| = ${Math.abs(a)}</text>
           <text x="300" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#0e7490">絕對值 |a| ＝ 點 a 到原點 0 的距離（永遠 ≥ 0）</text>`
        : `<path d="M ${Math.min(ax, bx)} 124 Q ${(ax + bx) / 2} 72 ${Math.max(ax, bx)} 124" fill="none" stroke="#c86b0d" stroke-width="3.5" pathLength="1" class="anim-draw"/>
           <rect x="${(ax + bx) / 2 - 64}" y="46" width="128" height="30" rx="15" fill="#fef1e1" stroke="#c86b0d" stroke-width="2" class="anim-pop"/>
           <text x="${(ax + bx) / 2}" y="66" text-anchor="middle" font-size="14.5" font-weight="800" fill="#c86b0d">距離 = ${dist}</text>`;
      svg = `${svgHead}
        <line x1="45" y1="157" x2="555" y2="157" stroke="#141f33" stroke-width="3"/>
        ${ticks}
        ${arch}
        ${step >= 1 ? `<circle cx="${toX(mid)}" cy="157" r="6" fill="#15803d"/><text x="${toX(mid)}" y="214" text-anchor="middle" font-size="14" font-weight="800" fill="#15803d">中點 = (${a}+${b})/2 = ${mid}（往左右各 ${r2(dist / 2)}）</text>` : ''}
        ${dragHandle(ax, 157, 'p1', '#3b4cc0')}
        <text x="${ax}" y="140" text-anchor="middle" font-size="14.5" font-weight="800" fill="#3b4cc0">a=${a}</text>
        ${dragHandle(bx, 157, 'p2', '#0e7490')}
        <text x="${bx}" y="140" text-anchor="middle" font-size="14.5" font-weight="800" fill="#0e7490">b=${b}</text>
        ${stepBadge(step, '⚠️ 迷思警訊：|x - 中點| = 距離 會有「往左與往右」兩個解，絕不是只有正的那個！')}
      ${svgFoot}`;
      formula = `|${a} - (${b})| = ${dist} （中點 = ${mid}，絕對值距離永遠 ≥ 0）`;
      explains = [
        '絕對值 |a| 就是數線上點 a 到原點 0 的距離；試著拖曳藍點 a 或青點 b！',
        `目前 a=${a} 到 b=${b} 的距離 |a - b| = ${dist}，中點是 ${mid}（往左右各走 ${r2(dist / 2)}）。`,
        '必檢迷思：距離沒有正負方向！解 |x - 3| = 5 時，從 3 往右 5 到 8、往左 5 到 -2，必有兩解！',
      ];
    } else if (id === 102) {
      const n = Math.round(p1), k = Math.round(p2);
      const parenVal = Math.pow(-n, k);
      const noParenVal = -Math.pow(n, k);
      const sci = (n * Math.pow(10, -k)).toFixed(k);
      const factorsParen = Array(k).fill(`(-${n})`).join(' × ');
      const factorsNo = Array(k).fill(`${n}`).join(' × ');
      svg = `${svgHead}
        <rect x="26" y="20" width="258" height="148" rx="14" fill="${step === 2 ? '#dcfce7' : '#e0f3f8'}" stroke="${step === 2 ? '#15803d' : '#0e7490'}" stroke-width="2.6" class="anim-pop"/>
        <text x="155" y="52" text-anchor="middle" font-size="17" font-weight="800" fill="#0a5a70">有括號：(-${n})^${k}</text>
        ${step >= 1 ? `<text x="155" y="88" text-anchor="middle" font-size="14.5" font-weight="700" fill="#1e293b">${factorsParen}</text>
        <text x="155" y="112" text-anchor="middle" font-size="12.5" fill="#0e7490">負號跟著乘了 ${k} 次（${k % 2 === 0 ? '偶數次變正！' : '奇數次為負'}）</text>` : `<text x="155" y="94" text-anchor="middle" font-size="14" fill="#41516b">括號把負號與 ${n} 綁在一起當底數</text>`}
        <text x="155" y="150" text-anchor="middle" font-size="24" font-weight="800" fill="${parenVal > 0 ? '#15803d' : '#c73e3a'}">= ${parenVal > 0 ? '+' + parenVal : parenVal}</text>

        <rect x="316" y="20" width="258" height="148" rx="14" fill="#fdeceb" stroke="#c73e3a" stroke-width="${step === 2 ? 3.5 : 2.2}" class="anim-pop"/>
        <text x="445" y="52" text-anchor="middle" font-size="17" font-weight="800" fill="#991b1b">沒括號：-${n}^${k}</text>
        ${step >= 1 ? `<text x="445" y="88" text-anchor="middle" font-size="14.5" font-weight="700" fill="#1e293b">- ( ${factorsNo} )</text>
        <text x="445" y="112" text-anchor="middle" font-size="12.5" fill="#b91c1c">次方只管 ${n}！算完才把負號放前面</text>` : `<text x="445" y="94" text-anchor="middle" font-size="14" fill="#41516b">先算乘方再加負號，結果永遠是負</text>`}
        <text x="445" y="150" text-anchor="middle" font-size="24" font-weight="800" fill="#c73e3a">= ${noParenVal}</text>

        <rect x="44" y="182" width="512" height="54" rx="12" fill="#eaeefc" stroke="#3b4cc0" stroke-width="2"/>
        <text x="300" y="206" text-anchor="middle" font-size="15" font-weight="800" fill="#2d3b9e">科學記號：${sci} = ${n}.0 × 10^(-${k})</text>
        <text x="300" y="226" text-anchor="middle" font-size="13" fill="#41516b">前項必須符合 1 ≤ a ＜ 10（❌ ${n * 10}×10^(-${k + 1}) 不合規定！）</text>
        ${stepBadge(step, `⚡ 考場陷阱：當 k=${k} 為偶數，(-${n})^${k}=+${Math.pow(n, k)} ≠ -${n}^${k}=-${Math.pow(n, k)}！`)}
      ${svgFoot}`;
      formula = `(-${n})^${k} = ${parenVal}  vs  -${n}^${k} = ${noParenVal}`;
      explains = [
        '指數律：同底相乘指數相加、相除指數相減；科學記號把極大或極小數寫成 a×10^n。',
        `展開乘積對照：有括號把「-${n}」連乘 ${k} 次；沒括號是先乘 ${k} 個 ${n} 再加負號！`,
        '會考最常錯兩點：(-3)² = +9 但 -3² = -9；科學記號前項 a 一定要滿足 1 ≤ a < 10！',
      ];
    } else if (id === 103) {
      // Flagship upgrade: Real Prime-Factor Venn Diagram!
      const A = Math.round(p1), B = Math.round(p2);
      const listA = factorizeList(A), listB = factorizeList(B);
      const copyB = [...listB];
      const shared = [], onlyA = [], onlyB = [];
      listA.forEach((p) => {
        const idx = copyB.indexOf(p);
        if (idx >= 0) { shared.push(p); copyB.splice(idx, 1); }
        else onlyA.push(p);
      });
      copyB.forEach((p) => onlyB.push(p));
      const g = gcd(A, B), l = (A * B) / g;

      const drawChips = (arr, cx, cy, col, bg) => {
        if (!arr.length) return `<text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="13" fill="#64748b">(無)</text>`;
        return arr.map((v, i) => {
          const row = Math.floor(i / 2), colIdx = i % 2;
          const cntInRow = Math.min(2, arr.length - row * 2);
          const x = cx + (colIdx - (cntInRow - 1) / 2) * 36;
          const y = cy - 16 + row * 34;
          return `<g class="anim-pop"><circle cx="${x}" cy="${y}" r="14" fill="${bg}" stroke="${col}" stroke-width="2"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="${col}">${v}</text></g>`;
        }).join('');
      };

      svg = `${svgHead}
        <text x="300" y="24" text-anchor="middle" font-size="15" font-weight="800" fill="#141f33">質因數文氏圖：A=${A} (${fmtFactors(factorizePow(A))}) ｜ B=${B} (${fmtFactors(factorizePow(B))})</text>
        <circle cx="222" cy="142" r="82" fill="#eaeefc" fill-opacity="0.72" stroke="#3b4cc0" stroke-width="2.6"/>
        <circle cx="378" cy="142" r="82" fill="#e0f3f8" fill-opacity="0.72" stroke="#0e7490" stroke-width="2.6"/>
        ${step >= 1 ? `<ellipse cx="300" cy="142" rx="34" ry="58" fill="#dcfce7" fill-opacity="0.88" stroke="#15803d" stroke-width="2.4" stroke-dasharray="5 3" class="anim-pop"/>` : ''}
        <text x="184" y="88" text-anchor="middle" font-size="13.5" font-weight="800" fill="#3b4cc0">只在 A (${A})</text>
        <text x="416" y="88" text-anchor="middle" font-size="13.5" font-weight="800" fill="#0e7490">只在 B (${B})</text>
        <rect x="262" y="42" width="76" height="22" rx="11" fill="#dcfce7" stroke="#15803d" stroke-width="1.4"/>
        <text x="300" y="57" text-anchor="middle" font-size="11.5" font-weight="800" fill="#15803d">共同交集</text>
        ${drawChips(onlyA, 184, 142, '#2d3b9e', '#ffffff')}
        ${drawChips(shared, 300, 142, '#15803d', '#ffffff')}
        ${drawChips(onlyB, 416, 142, '#0a5a70', '#ffffff')}
        <rect x="28" y="232" width="258" height="36" rx="10" fill="#dcfce7" stroke="#15803d" stroke-width="${step === 1 ? 3 : 1.8}"/>
        <text x="157" y="255" text-anchor="middle" font-size="13.5" font-weight="800" fill="#14532d">交集乘積 = 最大公因數 = ${g}</text>
        <rect x="314" y="232" width="258" height="36" rx="10" fill="#fef1e1" stroke="#c86b0d" stroke-width="${step >= 1 ? 3 : 1.8}"/>
        <text x="443" y="255" text-anchor="middle" font-size="13.5" font-weight="800" fill="#9a3412">全部聯集乘積 = 最小公倍數 = ${l}</text>
        ${step === 2 ? `<rect x="115" y="34" width="370" height="26" rx="8" fill="#fdeceb" stroke="#c73e3a" class="anim-pop"/><text x="300" y="52" text-anchor="middle" font-size="12.5" font-weight="800" fill="#b91c1c">⚠️ 1 不是質數！公因數取交集(小次方)、公倍數取聯集(大次方)</text>` : ''}
      ${svgFoot}`;
      formula = `(${A}, ${B}) = ${g}（交集乘積） ｜ [${A}, ${B}] = ${l}（全圓乘積）`;
      explains = [
        `把 ${A} 與 ${B} 拆成質數積木放進兩個圓圈：左圓代表 ${A}、右圓代表 ${B}。`,
        `看綠色交集區！兩圓共有的質數相乘＝最大公因數 ${g}（取小次方）；把全部三個區乘起來＝最小公倍數 ${l}（取大次方）！`,
        '破除迷思：1 既不是質數也不是合數！若交集區是空的，代表兩數互質（最大公因數＝1）。',
      ];
    } else if (id === 104) {
      const a = Math.round(p1), xVal = Math.round(p2), b = 5, c = a * xVal + b;
      const leftText = step === 0 ? `${a}x + ${b}` : step === 1 ? `${a}x` : 'x';
      const rightText = step === 0 ? `${c}` : step === 1 ? `${c - b}` : `${xVal}`;
      const opHint = step === 0 ? `① 原始平衡：${a}x + ${b} = ${c}` : step === 1 ? `② 等量減法（兩邊同減 ${b}）：${a}x = ${c - b}` : `③ 等量除法（兩邊同除以 ${a}）：x = ${xVal}`;
      svg = `${svgHead}
        <rect x="64" y="14" width="472" height="36" rx="10" fill="${step === 2 ? '#dcfce7' : '#e0f3f8'}" stroke="${step === 2 ? '#15803d' : '#0e7490'}" stroke-width="2" class="anim-pop"/>
        <text x="300" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="${step === 2 ? '#15803d' : '#0a5a70'}">${opHint}</text>
        <polygon points="300,236 270,198 330,198" fill="#64748b"/>
        <line x1="108" y1="186" x2="492" y2="186" stroke="#141f33" stroke-width="6" stroke-linecap="round"/>
        <rect x="114" y="106" width="152" height="68" rx="12" fill="#eaeefc" stroke="#3b4cc0" stroke-width="2.5" class="anim-pop"/>
        <text x="190" y="148" text-anchor="middle" font-size="24" font-weight="800" fill="#3b4cc0">${leftText}</text>
        <rect x="334" y="106" width="152" height="68" rx="12" fill="#fef1e1" stroke="#c86b0d" stroke-width="2.5" class="anim-pop"/>
        <text x="410" y="148" text-anchor="middle" font-size="24" font-weight="800" fill="#c86b0d">${rightText}</text>
        ${step === 1 ? `<text x="190" y="92" text-anchor="middle" font-size="14" font-weight="800" fill="#c73e3a" class="anim-pop">− ${b}</text><text x="410" y="92" text-anchor="middle" font-size="14" font-weight="800" fill="#c73e3a" class="anim-pop">− ${b}</text>` : ''}
        ${step === 2 ? `<text x="190" y="92" text-anchor="middle" font-size="14" font-weight="800" fill="#15803d" class="anim-pop">÷ ${a}</text><text x="410" y="92" text-anchor="middle" font-size="14" font-weight="800" fill="#15803d" class="anim-pop">÷ ${a}</text>` : ''}
        <circle cx="300" cy="186" r="8" fill="#15803d"/>
        <text x="300" y="150" text-anchor="middle" font-size="26" font-weight="800" fill="#15803d">=</text>
        ${stepBadge(step, '⚠️ 提醒：去分母時「沒有分母的常數項」也要同乘最小公倍數，天平才不會歪掉！')}
      ${svgFoot}`;
      formula = `${a}x + ${b} = ${c}  ⇒  ${a}x = ${c - b}  ⇒  x = ${xVal}`;
      explains = [
        '等量公理就像天平：左右兩盤同時加減乘除同一個非零數，等號依然保持水平平衡。',
        `② 先兩邊同減 ${b} 消掉常數項，再兩邊同除以 ${a}，移項變號其實就是等量公理的捷徑！`,
        '③ 破除迷思：遇到分數方程式去分母，記得「每一項（包含常數項）」都要乘以最小公倍數！',
      ];
    } else if (id === 105) {
      const a = Math.round(p1) === 0 ? -2 : Math.round(p1);
      const c = Math.round(p2);
      const bound = r1(c / a);
      const flipped = a < 0;
      const sign = flipped ? '≥' : '≤';
      const cx = Math.max(85, Math.min(515, 300 + bound * 34));
      const rayEnd = flipped ? 550 : 50;
      let ticks = '';
      for (let i = -6; i <= 6; i += 2) {
        const tx = 300 + i * 34;
        ticks += `<line x1="${tx}" y1="179" x2="${tx}" y2="191" stroke="#94a3b8" stroke-width="1.5"/><text x="${tx}" y="208" text-anchor="middle" font-size="12" fill="#64748b">${i}</text>`;
      }
      svg = `${svgHead}
        <rect x="36" y="18" width="528" height="68" rx="12" fill="${flipped ? '#fdeceb' : '#e0f3f8'}" stroke="${flipped ? '#c73e3a' : '#0e7490'}" stroke-width="${step === 2 ? 3 : 2}" class="anim-pop"/>
        <text x="300" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="${flipped ? '#b91c1c' : '#0a5a70'}">${a}x ≤ ${c}   ➔   兩邊 ÷ (${a})   ➔   x ${sign} ${bound}</text>
        <text x="300" y="72" text-anchor="middle" font-size="14" font-weight="800" fill="${flipped ? '#c73e3a' : '#15803d'}">${flipped ? '⚡ 警告！同除以負數，不等號立刻從 ≤ 反轉成 ≥！' : '✓ 同除以正數，不等號方向保持不變！'}</text>
        <line x1="45" y1="185" x2="555" y2="185" stroke="#141f33" stroke-width="3"/>
        ${ticks}
        <line x1="${cx}" y1="138" x2="${cx}" y2="185" stroke="#3b4cc0" stroke-width="3"/>
        <line x1="${cx}" y1="138" x2="${rayEnd}" y2="138" stroke="${flipped ? '#c73e3a' : '#3b4cc0'}" stroke-width="6.5" pathLength="1" class="anim-draw"/>
        <polygon points="${rayEnd},138 ${flipped ? rayEnd - 12 : rayEnd + 12},131 ${flipped ? rayEnd - 12 : rayEnd + 12},145" fill="${flipped ? '#c73e3a' : '#3b4cc0'}"/>
        <circle cx="${cx}" cy="185" r="8.5" fill="${flipped ? '#c73e3a' : '#3b4cc0'}" stroke="#fff" stroke-width="2"/>
        <text x="${cx}" y="126" text-anchor="middle" font-size="15" font-weight="800" fill="${flipped ? '#c73e3a' : '#3b4cc0'}">${bound}（實心 ● 含等號）</text>
        <text x="300" y="232" text-anchor="middle" font-size="13.5" fill="#41516b">空心 ○：＞超過、＜未滿 ｜ 實心 ●：≥至少、≤不超過</text>
        ${stepBadge(step, '❌ 忘記變號會整段畫反！口訣：加減永遠不變號，乘除「負數」立刻掉頭！')}
      ${svgFoot}`;
      formula = `${a}x ≤ ${c}  ⇒  x ${sign} ${bound}`;
      explains = [
        '不等式的解是一段範圍，在數線上用空心 ○（不含等號）或實心 ●（含等號）加射線表示。',
        `目前係數 a = ${a}，${flipped ? '因為除以負數，射線方向立刻翻轉朝右變成 ≥！' : '因為除以正數，不等號方向維持 ≤。試著點上方「負數立刻變號」！'}`,
        '會考翻譯雙重陷阱：① 乘除負數忘記變號；② 把「不超過(≤)」寫成「小於(<)」、「至少(≥)」寫成「大於(>)」！',
      ];
    } else if (id === 106) {
      // Flagship upgrade: Split-Stage Algebraic Elimination + Live Coordinate Intersection!
      const m = Math.round(p1), x0 = Math.round(p2), y0 = 6 - x0;
      const c1 = 6, c2 = m * x0 + 2 * y0;
      const unique = (2 - m) !== 0;
      const toX = (x) => 350 + x * 30, toY = (y) => 210 - y * 24;
      svg = `${svgHead}
        <rect x="20" y="18" width="268" height="104" rx="12" fill="#eaeefc" stroke="#3b4cc0" stroke-width="2"/>
        <text x="154" y="42" text-anchor="middle" font-size="14" font-weight="800" fill="#3b4cc0">聯立方程式（代數消元）</text>
        <text x="154" y="70" text-anchor="middle" font-size="17" font-weight="800" fill="#141f33">① x + y = ${c1}</text>
        <text x="154" y="98" text-anchor="middle" font-size="17" font-weight="800" fill="#0e7490">② ${m}x + 2y = ${c2}</text>

        <rect x="20" y="134" width="268" height="100" rx="12" fill="${step >= 1 ? '#fef1e1' : '#f8fafc'}" stroke="${step >= 1 ? '#c86b0d' : '#cbd5e1'}" stroke-width="2" class="anim-pop"/>
        <text x="154" y="158" text-anchor="middle" font-size="13.5" font-weight="800" fill="#b45309">${step === 0 ? '目標：找出同時滿足兩式的 (x, y)' : '①×2 − ② 消去 y：'}</text>
        <text x="154" y="186" text-anchor="middle" font-size="14.5" font-weight="700" fill="#141f33">${unique ? `(2 - ${m})x = ${2 * c1 - c2}  ⇒  x = ${x0}` : '2x + 2y 與 ② 完全重合！'}</text>
        <text x="154" y="216" text-anchor="middle" font-size="15" font-weight="800" fill="#15803d">${unique ? `代回 ① 得 y = ${y0} ✓` : '無限多組解（同一條線）'}</text>

        <rect x="306" y="18" width="274" height="216" rx="12" fill="#f8fbff" stroke="#cbd5e1" stroke-width="1.8"/>
        <text x="443" y="38" text-anchor="middle" font-size="13.5" font-weight="800" fill="#41516b">幾何意義：兩條直線的交點！</text>
        <line x1="322" y1="210" x2="564" y2="210" stroke="#94a3b8" stroke-width="1.8"/>
        <line x1="350" y1="48" x2="350" y2="224" stroke="#94a3b8" stroke-width="1.8"/>
        <line x1="${toX(0)}" y1="${toY(6)}" x2="${toX(6)}" y2="${toY(0)}" stroke="#3b4cc0" stroke-width="3" pathLength="1" class="anim-draw"/>
        <line x1="${toX(0)}" y1="${toY(c2 / 2)}" x2="${toX(6)}" y2="${toY((c2 - 6 * m) / 2)}" stroke="#0e7490" stroke-width="3" stroke-dasharray="${unique ? 'none' : '6 4'}" pathLength="1" class="anim-draw"/>
        ${unique ? `<circle cx="${toX(x0)}" cy="${toY(y0)}" r="7.5" fill="#c86b0d" stroke="#fff" stroke-width="2" class="anim-pop"/>
        <text x="${toX(x0) + 10}" y="${toY(y0) - 8}" font-size="13.5" font-weight="800" fill="#c86b0d">(${x0}, ${y0})</text>` : ''}
        ${stepBadge(step, '⚠️ 加減消去常錯：把 ① 同乘 2 時「右邊常數 6 也要乘 2 變 12」，且兩式相減注意負負得正！')}
      ${svgFoot}`;
      formula = unique ? `代數解＝幾何交點：(x, y) = (${x0}, ${y0})` : '①×2 與 ② 係數完全相同：兩直線重合（無限多組解）';
      explains = [
        '二元一次聯立方程式有兩個未知數，在坐標平面上就是兩條直線，解就是兩線交點！',
        `② 把 ① 整條乘 2 讓 y 係數對齊，相減立刻消掉 y，${unique ? `算出交點 (${x0}, ${y0})` : '此時兩式重合有無限多解'}！`,
        '③ 必檢迷思：整條方程式同乘倍率時，最常忘記乘等號右邊的常數項！',
      ];
    } else if (id === 107) {
      const x = r1(p1), y = r1(p2);
      const cx = 300 + x * 34, cy = 140 - y * 21;
      const quad = x > 0 && y > 0 ? '第一象限 (+, +)' : x < 0 && y > 0 ? '第二象限 (-, +)' : x < 0 && y < 0 ? '第三象限 (-, -)' : x > 0 && y < 0 ? '第四象限 (+, -)' : '落在坐標軸上（不屬任何象限！）';
      svg = `${svgHead}
        <rect x="300" y="18" width="215" height="122" fill="${x > 0 && y > 0 ? '#eaeefc' : '#f8fafc'}"/>
        <rect x="85" y="18" width="215" height="122" fill="${x < 0 && y > 0 ? '#e0f3f8' : '#f8fafc'}"/>
        <rect x="85" y="140" width="215" height="106" fill="${x < 0 && y < 0 ? '#fef1e1' : '#f8fafc'}"/>
        <rect x="300" y="140" width="215" height="106" fill="${x > 0 && y < 0 ? '#dcfce7' : '#f8fafc'}"/>
        <line x1="78" y1="140" x2="522" y2="140" stroke="#141f33" stroke-width="2.5"/>
        <line x1="300" y1="16" x2="300" y2="250" stroke="#141f33" stroke-width="2.5"/>
        <text x="514" y="132" font-size="14" font-weight="800">x</text>
        <text x="310" y="28" font-size="14" font-weight="800">y</text>
        <text x="462" y="42" font-size="13" font-weight="700" fill="#64748b">Ⅰ (+,+)</text>
        <text x="104" y="42" font-size="13" font-weight="700" fill="#64748b">Ⅱ (-,+)</text>
        <text x="104" y="232" font-size="13" font-weight="700" fill="#64748b">Ⅲ (-,-)</text>
        <text x="462" y="232" font-size="13" font-weight="700" fill="#64748b">Ⅳ (+,-)</text>
        ${step >= 1 ? `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="140" stroke="#c86b0d" stroke-width="2.6" stroke-dasharray="5 3" pathLength="1" class="anim-draw"/>
        <line x1="${cx}" y1="${cy}" x2="300" y2="${cy}" stroke="#0e7490" stroke-width="2.6" stroke-dasharray="5 3" pathLength="1" class="anim-draw"/>
        <text x="${cx + (x >= 0 ? 8 : -8)}" y="${(cy + 140) / 2}" text-anchor="${x >= 0 ? 'start' : 'end'}" font-size="12.5" font-weight="800" fill="#c86b0d">到x軸=${Math.abs(y)}</text>
        <text x="${(cx + 300) / 2}" y="${cy + (y >= 0 ? -7 : 15)}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0e7490">到y軸=${Math.abs(x)}</text>` : ''}
        ${dragHandle(cx, cy, 'p1p2', '#3b4cc0')}
        <text x="${cx + (x >= 0 ? 14 : -14)}" y="${cy - 12}" text-anchor="${x >= 0 ? 'start' : 'end'}" font-size="15" font-weight="800" fill="#3b4cc0">P(${x}, ${y})</text>
        ${stepBadge(step, '⚠️ 兩大陷阱：① 到 x 軸距離看 |y| 不是 |x|！ ② x=0 或 y=0 在軸上不屬任何象限！')}
      ${svgFoot}`;
      formula = `P(${x}, ${y}) → ${quad} ｜ 到 x 軸距離 = ${Math.abs(y)}、到 y 軸距離 = ${Math.abs(x)}`;
      explains = [
        '坐標 (x, y) 永遠先看左右 x、再看上下 y；試著直接用滑鼠拖曳藍點 P 穿梭四個象限！',
        `② 看橘色與青色虛線：點 P(${x}, ${y}) 到 x 軸垂直距離是 |y| = ${Math.abs(y)}，到 y 軸水平距離是 |x| = ${Math.abs(x)}。`,
        '③ 必檢迷思：只要 x=0 或 y=0，該點就落在坐標軸上，不屬於第一～第四任何一個象限！',
      ];
    } else if (id === 108) {
      const m = r1(p1), b = r1(p2);
      const toX = (x) => 300 + x * 32, toY = (y) => 140 - y * 19;
      const det = m + 1;
      const ix = Math.abs(det) > 0.01 ? (3 - b) / det : null;
      const iy = ix !== null ? -ix + 3 : null;
      svg = `${svgHead}
        <line x1="65" y1="140" x2="535" y2="140" stroke="#94a3b8" stroke-width="2"/>
        <line x1="300" y1="16" x2="300" y2="245" stroke="#94a3b8" stroke-width="2"/>
        <line x1="${toX(-6)}" y1="${toY(9)}" x2="${toX(6)}" y2="${toY(-3)}" stroke="#0e7490" stroke-width="3"/>
        <line x1="${toX(-6)}" y1="${toY(m * -6 + b)}" x2="${toX(6)}" y2="${toY(m * 6 + b)}" stroke="#3b4cc0" stroke-width="3.2"/>
        ${step >= 1 && ix !== null ? `<line x1="${toX(ix)}" y1="${toY(iy)}" x2="${toX(ix)}" y2="140" stroke="#c86b0d" stroke-width="1.8" stroke-dasharray="4 3"/>
        <line x1="${toX(ix)}" y1="${toY(iy)}" x2="300" y2="${toY(iy)}" stroke="#c86b0d" stroke-width="1.8" stroke-dasharray="4 3"/>` : ''}
        ${ix !== null ? `<circle cx="${toX(ix)}" cy="${toY(iy)}" r="8" fill="#c86b0d" stroke="#fff" stroke-width="2" class="anim-pop"/>
        <text x="${toX(ix) + 12}" y="${toY(iy) - 8}" font-size="14" font-weight="800" fill="#c86b0d">交點 (${ix.toFixed(1)}, ${iy.toFixed(1)})</text>` : `<rect x="130" y="18" width="340" height="34" rx="10" fill="#fdeceb" stroke="#c73e3a" class="anim-pop"/><text x="300" y="40" text-anchor="middle" font-size="15.5" font-weight="800" fill="#c73e3a">${Math.abs(b - 3) < 0.1 ? '兩直線重合（無限多組解！）' : '兩直線平行（無交點・無解！）'}</text>`}
        <text x="82" y="34" font-size="14" font-weight="800" fill="#3b4cc0">L1: y = ${m}x ${b >= 0 ? '+ ' + b : '- ' + Math.abs(b)}</text>
        <text x="82" y="56" font-size="14" font-weight="800" fill="#0e7490">L2: y = -x + 3</text>
        ${step === 2 ? `<line x1="${toX(4)}" y1="22" x2="${toX(4)}" y2="235" stroke="#c73e3a" stroke-width="2.5" stroke-dasharray="6 4"/><text x="${toX(4) + 6}" y="44" font-size="13" font-weight="800" fill="#c73e3a">x=4 鉛直線!</text>` : ''}
        ${stepBadge(step, '⚠️ 易錯特例：x = k 垂直 x 軸（鉛直線）、y = k 水平線；斜率相同則平行無解或重合！')}
      ${svgFoot}`;
      formula = ix !== null ? `交點 = (${ix.toFixed(1)}, ${iy.toFixed(1)}) ＝ 聯立解` : (Math.abs(b - 3) < 0.1 ? '兩線重合：無限多解' : '兩線平行：無解');
      explains = [
        '二元一次方程式在坐標平面上畫出來是一條直線，兩直線交點就是聯立方程式的解。',
        '② 調整斜率 m 與截距 b，橘色點即時追蹤交點；試點上方「平行無解」看 m = -1 的神奇現象！',
        '③ 必記特例：紅虛線示範 x = 4 是一條鉛直線（不管 y 是多少 x 永遠是 4），別畫成水平線！',
      ];
    } else if (id === 109) {
      const r = Math.round(p1), a = Math.round(p2), b = 3, c = 4, d = 5;
      const lcmY = (b * c) / gcd(b, c);
      const m1 = lcmY / b, m2 = lcmY / c;
      const rx = a * m1, ry = lcmY, rz = d * m2;
      const maxBar = Math.max(rx * r, ry * r, rz * r, 1);
      const bw = (val) => Math.max(30, (val / maxBar) * 180);
      svg = `${svgHead}
        <rect x="26" y="18" width="256" height="84" rx="12" fill="#e0f3f8" stroke="#0e7490" stroke-width="2"/>
        <text x="154" y="46" text-anchor="middle" font-size="16" font-weight="800" fill="#0a5a70">x : y = ${a} : ${b}</text>
        <text x="154" y="78" text-anchor="middle" font-size="14.5" font-weight="700" fill="#1e293b">${step >= 1 ? `同乘 ${m1} ➜ ${rx} : ${ry}（對齊 y=${ry}）` : '先找兩個比的共同主角 y'}</text>
        <rect x="318" y="18" width="256" height="84" rx="12" fill="#eaeefc" stroke="#3b4cc0" stroke-width="2"/>
        <text x="446" y="46" text-anchor="middle" font-size="16" font-weight="800" fill="#2d3b9e">y : z = ${c} : ${d}</text>
        <text x="446" y="78" text-anchor="middle" font-size="14.5" font-weight="700" fill="#1e293b">${step >= 1 ? `同乘 ${m2} ➜ ${ry} : ${rz}（對齊 y=${ry}）` : '取最小公倍數 [3, 4] = 12'}</text>
        <rect x="26" y="114" width="548" height="122" rx="14" fill="#fef1e1" stroke="#c86b0d" stroke-width="2"/>
        <text x="150" y="146" text-anchor="middle" font-size="16" font-weight="800" fill="#b45309">連比 ${rx} : ${ry} : ${rz}</text>
        <text x="150" y="176" text-anchor="middle" font-size="14" font-weight="700" fill="#15803d">設比例倍率 r = ${r}</text>
        <text x="150" y="204" text-anchor="middle" font-size="13.5" fill="#41516b">實際值 = (${rx * r}, ${ry * r}, ${rz * r})</text>
        <text x="302" y="144" font-size="13" font-weight="800" fill="#3b4cc0">x</text><rect x="320" y="130" width="${bw(rx * r)}" height="20" rx="5" fill="#3b4cc0"/><text x="${326 + bw(rx * r)}" y="145" font-size="13" font-weight="800" fill="#141f33">${rx * r}</text>
        <text x="302" y="178" font-size="13" font-weight="800" fill="#0e7490">y</text><rect x="320" y="164" width="${bw(ry * r)}" height="20" rx="5" fill="#0e7490"/><text x="${326 + bw(ry * r)}" y="179" font-size="13" font-weight="800" fill="#141f33">${ry * r}</text>
        <text x="302" y="212" font-size="13" font-weight="800" fill="#c86b0d">z</text><rect x="320" y="198" width="${bw(rz * r)}" height="20" rx="5" fill="#c86b0d"/><text x="${326 + bw(rz * r)}" y="213" font-size="13" font-weight="800" fill="#141f33">${rz * r}</text>
        ${stepBadge(step, '❌ 迷思：x:y=2:3 絕不代表 x=2、y=3！一定要設 x=2r、y=3r 才能算實際總和！')}
      ${svgFoot}`;
      formula = `連比 ${rx}:${ry}:${rz}（倍率 r=${r} ⇒ 實際值 ${rx * r}, ${ry * r}, ${rz * r}）`;
      explains = [
        '求連比先抓住共同出現的主角 y，通分成最小公倍數 [3, 4] = 12 就能把三個量串起來！',
        `② 拖動倍率 r = ${r}，右側三條長度等倍伸縮，但 x : y : z 的比例永遠鎖死在 ${rx} : ${ry} : ${rz}！`,
        '③ 必檢迷思：求實際量時絕不可偷懶直接代 r = 1，一定要乖乖設成參數 r 列方程式！',
      ];
    } else if (id === 110) {
      const k = r1(p1), x = r1(p2);
      const yDir = r1(k * x), yInv = r1((12 * k) / x);
      let curve = '';
      for (let t = 0.65; t <= 5.5; t += 0.2) {
        const px = 340 + t * 38, py = 218 - Math.min(148, (12 * k / t) * 4.8);
        curve += (curve ? ' L ' : 'M ') + `${px.toFixed(1)} ${py.toFixed(1)}`;
      }
      svg = `${svgHead}
        <rect x="22" y="16" width="266" height="222" rx="14" fill="#f0f9ff" stroke="#0e7490" stroke-width="2"/>
        <text x="155" y="42" text-anchor="middle" font-size="15.5" font-weight="800" fill="#0e7490">正比：y = ${k}x（過原點直線）</text>
        <line x1="52" y1="218" x2="266" y2="218" stroke="#64748b" stroke-width="2"/><line x1="64" y1="62" x2="64" y2="226" stroke="#64748b" stroke-width="2"/>
        <line x1="64" y1="218" x2="250" y2="${Math.max(66, 218 - k * 24)}" stroke="#0e7490" stroke-width="3.2" pathLength="1" class="anim-draw"/>
        ${step === 2 ? `<line x1="64" y1="176" x2="240" y2="${Math.max(66, 176 - k * 18)}" stroke="#c73e3a" stroke-width="2.5" stroke-dasharray="5 3"/><text x="176" y="114" font-size="12" font-weight="800" fill="#c73e3a">y=${k}x+5 不過原點✕</text>` : ''}
        <circle cx="${64 + x * 32}" cy="${Math.max(66, 218 - yDir * 5.6)}" r="6.5" fill="#c86b0d" stroke="#fff" stroke-width="1.5"/>
        <text x="155" y="232" text-anchor="middle" font-size="13" font-weight="800" fill="#0a5a70">x=${x} → y=${yDir}（y/x 恆=${k}）</text>

        <rect x="312" y="16" width="266" height="222" rx="14" fill="#eef2ff" stroke="#3b4cc0" stroke-width="2"/>
        <text x="445" y="42" text-anchor="middle" font-size="15.5" font-weight="800" fill="#3b4cc0">反比：xy = ${r1(12 * k)}（雙曲線）</text>
        <line x1="334" y1="218" x2="558" y2="218" stroke="#64748b" stroke-width="2"/><line x1="340" y1="62" x2="340" y2="226" stroke="#64748b" stroke-width="2"/>
        <path d="${curve}" fill="none" stroke="#3b4cc0" stroke-width="3.2" pathLength="1" class="anim-draw"/>
        ${step >= 1 ? `<rect x="340" y="${Math.max(66, 218 - Math.min(148, yInv * 4.8))}" width="${x * 38}" height="${Math.min(148, yInv * 4.8)}" fill="#3b4cc0" opacity="0.14"/>` : ''}
        <circle cx="${340 + x * 38}" cy="${Math.max(66, 218 - Math.min(148, yInv * 4.8))}" r="6.5" fill="#c86b0d" stroke="#fff" stroke-width="1.5"/>
        <text x="445" y="232" text-anchor="middle" font-size="13" font-weight="800" fill="#2d3b9e">x=${x} → y=${yInv}（矩形面積恆=${r1(12 * k)}）</text>
        ${stepBadge(step, '❌ 迷思：y = x + 5 雖同增減卻不過原點，不是正比！正比必過 (0,0)！')}
      ${svgFoot}`;
      formula = `正比 y/x = ${k}（過原點直線） ｜ 反比 xy = ${r1(12 * k)}（雙曲線面積固定）`;
      explains = [
        '正比是商固定（y = kx，過原點直線）；反比是積固定（xy = k，雙曲線）。',
        `② 觀察右側反比陰影矩形：無論 x=${x} 怎麼變，寬×高（xy 面積）永遠固定等於 ${r1(12 * k)}！`,
        '③ 必檢迷思：看左圖紅虛線 y = kx + 5，雖然 x 增 y 也增，但沒過原點 (0,0) 就不是正比！',
      ];
    } else if (id === 111) {
      const hL = Math.round(p1), hR = Math.round(p2);
      const drawStack = (ox, oy, h, fill) => {
        let s = '';
        for (let i = 0; i < h; i++) {
          s += `<rect x="${ox}" y="${oy - (i + 1) * 30}" width="32" height="30" fill="${fill}" stroke="#141f33" stroke-width="2" class="anim-pop"/>`;
        }
        return s;
      };
      const misLayer = step === 2
        ? `<rect x="44" y="218" width="512" height="52" rx="10" fill="#fdeceb" stroke="#c73e3a" stroke-width="2" class="anim-pop"/>
           <text x="300" y="240" text-anchor="middle" font-size="13.5" font-weight="800" fill="#b91c1c">⚠️ 線對稱陷阱：一般平行四邊形「無法對摺重合」，它是點對稱不是線對稱！</text>
           <text x="300" y="260" text-anchor="middle" font-size="12.5" font-weight="700" fill="#15803d">✓ 正方形(4條)、長方形(2條)、菱形(2條)、等腰梯形(1條) 才是線對稱！</text>`
        : `<text x="300" y="246" text-anchor="middle" font-size="14.5" font-weight="700" fill="#15803d">總積木數 = ${hL} + ${hR} = ${hL + hR} 塊（右視圖只看該排最高值 ${Math.max(hL, hR)} 層！）</text>`;
      svg = `${svgHead}
        <text x="145" y="34" text-anchor="middle" font-size="15.5" font-weight="800" fill="#3b4cc0">前視圖（看各欄最高）</text>
        ${drawStack(108, 200, hL, '#93c5fd')}
        ${drawStack(140, 200, hR, '#60a5fa')}
        <text x="335" y="34" text-anchor="middle" font-size="15.5" font-weight="800" fill="#0e7490">上視圖（俯看底盤層數）</text>
        <rect x="298" y="114" width="38" height="38" fill="#a5f3fc" stroke="#0e7490" stroke-width="2"/><text x="317" y="138" text-anchor="middle" font-size="15" font-weight="800">${hL}</text>
        <rect x="336" y="114" width="38" height="38" fill="#67e8f9" stroke="#0e7490" stroke-width="2"/><text x="355" y="138" text-anchor="middle" font-size="15" font-weight="800">${hR}</text>
        <text x="500" y="34" text-anchor="middle" font-size="15.5" font-weight="800" fill="#c86b0d">右視圖（側面輪廓）</text>
        ${drawStack(484, 200, Math.max(hL, hR), '#fde68a')}
        ${step >= 1 ? `<line x1="172" y1="${200 - Math.max(hL, hR) * 30}" x2="484" y2="${200 - Math.max(hL, hR) * 30}" stroke="#c86b0d" stroke-width="1.8" stroke-dasharray="5 4" pathLength="1" class="anim-draw"/>` : ''}
        ${misLayer}
      ${svgFoot}`;
      formula = `前視圖 (${hL}, ${hR}) ｜ 右視圖最高 = ${Math.max(hL, hR)} 層 ｜ 總共 ${hL + hR} 塊`;
      explains = [
        '三視圖就像從正前、正上、正右三台平行攝影機拍出來的平面輪廓。',
        `② 虛線對齊最高層：左柱高 ${hL}、右柱高 ${hR} 時，右視圖被較高那柱擋住，只看到 ${Math.max(hL, hR)} 層輪廓！`,
        '③ 必考觀念：線對稱軸必垂直平分對應點連線；記得一般平行四邊形不是線對稱圖形！',
      ];
    } else if (id === 112) {
      const a = r1(p1), b = r1(p2), tot = r1(a + b);
      const sc = 176 / tot, wa = a * sc, wb = b * sc, ox = 72, oy = 40;
      const gap = step >= 1 ? 6 : 0;
      svg = `${svgHead}
        <rect x="${ox}" y="${oy}" width="${wa}" height="${wa}" fill="#bfdbfe" stroke="#2563eb" stroke-width="2.2"/>
        <text x="${ox + wa / 2}" y="${oy + wa / 2 + 6}" text-anchor="middle" font-size="16" font-weight="800" fill="#1e3a8a">a²=${r2(a * a)}</text>
        <rect x="${ox + wa + gap}" y="${oy}" width="${wb}" height="${wa}" fill="${step === 2 ? '#fca5a5' : '#fde68a'}" stroke="${step === 2 ? '#c73e3a' : '#d97706'}" stroke-width="${step === 2 ? 3 : 2.2}" class="anim-pop"/>
        <text x="${ox + wa + gap + wb / 2}" y="${oy + wa / 2 + 5}" text-anchor="middle" font-size="13.5" font-weight="800" fill="${step === 2 ? '#991b1b' : '#92400e'}">ab=${r2(a * b)}</text>
        <rect x="${ox}" y="${oy + wa + gap}" width="${wa}" height="${wb}" fill="${step === 2 ? '#fca5a5' : '#fde68a'}" stroke="${step === 2 ? '#c73e3a' : '#d97706'}" stroke-width="${step === 2 ? 3 : 2.2}" class="anim-pop"/>
        <text x="${ox + wa / 2}" y="${oy + wa + gap + wb / 2 + 5}" text-anchor="middle" font-size="13.5" font-weight="800" fill="${step === 2 ? '#991b1b' : '#92400e'}">ab=${r2(a * b)}</text>
        <rect x="${ox + wa + gap}" y="${oy + wa + gap}" width="${wb}" height="${wb}" fill="#bbf7d0" stroke="#15803d" stroke-width="2.2"/>
        <text x="${ox + wa + gap + wb / 2}" y="${oy + wa + gap + wb / 2 + 5}" text-anchor="middle" font-size="13" font-weight="800" fill="#166534">b²=${r2(b * b)}</text>
        <text x="${ox + wa / 2}" y="${oy - 9}" text-anchor="middle" font-size="13.5" font-weight="800" fill="#2563eb">a=${a}</text>
        <text x="${ox + wa + gap + wb / 2}" y="${oy - 9}" text-anchor="middle" font-size="13.5" font-weight="800" fill="#15803d">b=${b}</text>
        <rect x="306" y="34" width="268" height="190" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <text x="440" y="68" text-anchor="middle" font-size="18" font-weight="800" fill="#141f33">(${a} + ${b})² = ${r2(tot * tot)}</text>
        <text x="440" y="104" text-anchor="middle" font-size="15" font-weight="700" fill="#2563eb">a² = ${r2(a * a)}</text>
        <text x="440" y="138" text-anchor="middle" font-size="16" font-weight="800" fill="${step === 2 ? '#c73e3a' : '#c86b0d'}">+ 2ab = 2×${a}×${b} = ${r2(2 * a * b)} ★</text>
        <text x="440" y="170" text-anchor="middle" font-size="15" font-weight="700" fill="#15803d">+ b² = ${r2(b * b)}</text>
        <text x="440" y="206" text-anchor="middle" font-size="15" font-weight="800" fill="#141f33">四塊總和 = ${r2(tot * tot)} ✓</text>
        ${stepBadge(step, `❌ 若寫成 a²+b² = ${r2(a * a + b * b)}，就硬生生少了兩塊紅區 2ab = ${r2(2 * a * b)}！`)}
      ${svgFoot}`;
      formula = `(${a} + ${b})² = ${r2(a * a)} + ${r2(2 * a * b)} + ${r2(b * b)} = ${r2(tot * tot)}`;
      explains = [
        '把邊長 (a + b) 的大正方形看成一塊大地板，裡面藏著 4 塊幾何拼圖！',
        `② 拆開四塊：藍色 a²=${r2(a * a)}、綠色 b²=${r2(b * b)}，加上兩塊長方形 ab 共 ${r2(2 * a * b)}！`,
        `③ 破除迷思：(a + b)² 絕對不等於 a² + b²，少了紅色 2ab 就整整少了 ${r2(2 * a * b)}！`,
      ];
    } else if (id === 113) {
      const c2 = Math.round(p1), c0 = Math.round(p2);
      svg = `${svgHead}
        <text x="300" y="34" text-anchor="middle" font-size="17" font-weight="800" fill="#3b4cc0">多項式降冪對齊與「缺項補 0」檢核表</text>
        <rect x="44" y="56" width="120" height="44" fill="#eaeefc" stroke="#3b4cc0"/><text x="104" y="84" text-anchor="middle" font-size="15.5" font-weight="800" fill="#3b4cc0">x³ 項</text>
        <rect x="164" y="56" width="120" height="44" fill="#fef1e1" stroke="#c86b0d"/><text x="224" y="84" text-anchor="middle" font-size="15.5" font-weight="800" fill="#c86b0d">x² 項</text>
        <rect x="284" y="56" width="120" height="44" fill="${step >= 1 ? '#fdeceb' : '#e0f3f8'}" stroke="${step >= 1 ? '#c73e3a' : '#0e7490'}" stroke-width="${step >= 1 ? 2.5 : 1}"/><text x="344" y="84" text-anchor="middle" font-size="15" font-weight="800" fill="${step >= 1 ? '#b91c1c' : '#0e7490'}">x¹ 項（缺項！）</text>
        <rect x="404" y="56" width="150" height="44" fill="#dcfce7" stroke="#15803d"/><text x="479" y="84" text-anchor="middle" font-size="15.5" font-weight="800" fill="#15803d">常數項 x⁰</text>
        <rect x="44" y="100" width="120" height="58" fill="#fff" stroke="#cbd5e1"/><text x="104" y="136" text-anchor="middle" font-size="20" font-weight="800">1x³</text>
        <rect x="164" y="100" width="120" height="58" fill="#fff" stroke="#cbd5e1"/><text x="224" y="136" text-anchor="middle" font-size="20" font-weight="800">${c2}x²</text>
        <rect x="284" y="100" width="120" height="58" fill="#fdeceb" stroke="#c73e3a" stroke-width="2.6" class="anim-pop"/><text x="344" y="136" text-anchor="middle" font-size="20" font-weight="800" fill="#c73e3a">+ 0x</text>
        <rect x="404" y="100" width="150" height="58" fill="#fff" stroke="#cbd5e1"/><text x="479" y="136" text-anchor="middle" font-size="20" font-weight="800">${c0 >= 0 ? '+ ' + c0 : c0}</text>
        ${step >= 1 ? `<rect x="74" y="172" width="452" height="42" rx="10" fill="#eaeefc" stroke="#3b4cc0" class="anim-pop"/><text x="300" y="198" text-anchor="middle" font-size="15.5" font-weight="800" fill="#2d3b9e">分離係數法：[  1  ,  ${c2}  ,  0（必補！） ,  ${c0}  ]</text>` : `<text x="300" y="200" text-anchor="middle" font-size="15" font-weight="700" fill="#41516b">多項式由文字符號 x 的「非負整數次方」組成</text>`}
        ${stepBadge(step, '❌ 非多項式 3 大黑名單：x 在分母 (1/x)、絕對值 |x|、根號 √x 都不是多項式！')}
      ${svgFoot}`;
      formula = `x³ + ${c2}x² + 0x ${c0 >= 0 ? '+ ' + c0 : '- ' + Math.abs(c0)}（三次多項式・分離係數 [1, ${c2}, 0, ${c0}]）`;
      explains = [
        '多項式是由數與 x 的非負整數次方組成的代數式，加減運算只能合併「同類項」。',
        '② 進行長除法或分離係數前，務必依降冪排好，遇到沒有出現的次方一定要補上 +0x 佔位！',
        '③ 會考必考辨識：只要 x 跑進分母 (1/x)、絕對值 |x| 或根號 √x，就絕不是多項式！',
      ];
    } else if (id === 114) {
      const S = Math.round(p1), r = Math.sqrt(S), lo = Math.floor(r * 10) / 10, hi = r1(lo + 0.1);
      const sidePx = Math.min(138, 27 * r);
      const isPerfect = Number.isInteger(r);
      svg = `${svgHead}
        <rect x="64" y="${138 - sidePx / 2}" width="${sidePx}" height="${sidePx}" fill="#e0f3f8" stroke="#0e7490" stroke-width="3" class="anim-pop"/>
        <text x="${64 + sidePx / 2}" y="144" text-anchor="middle" font-size="17" font-weight="800" fill="#0a5a70">面積 = ${S}</text>
        <text x="${64 + sidePx / 2}" y="${138 - sidePx / 2 - 10}" text-anchor="middle" font-size="14.5" font-weight="800" fill="#3b4cc0">邊長 √${S} ${isPerfect ? '= ' + r : '≈ ' + r.toFixed(3)}</text>
        <rect x="262" y="24" width="310" height="96" rx="12" fill="${step === 1 ? '#eaeefc' : '#f8fafc'}" stroke="${step === 1 ? '#3b4cc0' : '#cbd5e1'}" stroke-width="2.2"/>
        <text x="417" y="54" text-anchor="middle" font-size="15.5" font-weight="800" fill="#2d3b9e">② 十分逼近夾擠</text>
        <text x="417" y="82" text-anchor="middle" font-size="14.5" font-weight="700" fill="#141f33">${lo}² = ${(lo * lo).toFixed(2)}  ≤  ${S}  ≤  ${hi}² = ${(hi * hi).toFixed(2)}</text>
        <text x="417" y="106" text-anchor="middle" font-size="14" font-weight="800" fill="#15803d">⇒ ${isPerfect ? `剛好是整數 ${r}！` : `${lo} ≤ √${S} ≤ ${hi}`}</text>
        <rect x="262" y="134" width="310" height="96" rx="12" fill="${step === 2 ? '#fdeceb' : '#fef1e1'}" stroke="${step === 2 ? '#c73e3a' : '#c86b0d'}" stroke-width="${step === 2 ? 3 : 2}"/>
        <text x="417" y="162" text-anchor="middle" font-size="15" font-weight="800" fill="${step === 2 ? '#b91c1c' : '#b45309'}">③ 兩種問法絕不能搞混！</text>
        <text x="417" y="190" text-anchor="middle" font-size="14.5" font-weight="700" fill="#141f33">國字「${S} 的平方根」＝ ±√${S}（正負兩個）</text>
        <text x="417" y="216" text-anchor="middle" font-size="14.5" font-weight="800" fill="#0e7490">符號「√${S}」＝ +${isPerfect ? r : r.toFixed(2)}（只取正值！）</text>
        ${stepBadge(step, '❌ 迷思：看到 √16 寫 ±4 就錯了！符號 √ 只代表正邊長，問「平方根」才是 ±！')}
      ${svgFoot}`;
      formula = `面積 ${S} 的正方形邊長 = √${S} ${isPerfect ? '= ' + r : '≈ ' + r.toFixed(3)}`;
      explains = [
        '把正方形面積 S 反推回正邊長，就是 √S；而正數 S 的「平方根」有正負兩個 ±√S。',
        `② 十分逼近法：用 ${lo}²=${(lo * lo).toFixed(2)} 與 ${hi}²=${(hi * hi).toFixed(2)} 把 ${S} 夾在中間，一位一位逼出小數！`,
        '③ 必考迷思：√16 只能等於 +4（絕不是 ±4），且 √(9+16) = 5 絕不等於 √9 + √16 = 7！',
      ];
    } else if (id === 115) {
      // Flagship upgrade: True proportional squares a², b², AND rotated hypotenuse square c² with auto-fit!
      const a = r1(p1), b = r1(p2), cSq = r2(a * a + b * b), c = Math.sqrt(cSq);
      const showSqC = layers.sqC !== false;
      const showGrid = layers.grid !== false;
      // Right triangle C=(0,0), A=(0,-a), B=(b,0) in math coords; compute exact bbox of all 3 squares!
      // Square on AC: x in [-a, 0], y in [-a, 0]
      // Square on BC: x in [0, b], y in [0, b]
      // Square on AB (outward normal from A=(0,-a) to B=(b,0) is (a, -b)):
      // A'=(a, -a-b), B'=(b+a, -b)
      const minX = -a, maxX = showSqC ? (a + b) : b;
      const minY = showSqC ? -(a + b) : -a, maxY = b;
      const padL = 28, padR = 235, padT = 18, padB = step === 2 ? 46 : 18;
      const availW = 600 - padL - padR, availH = 280 - padT - padB;
      const sc = Math.min(availW / (maxX - minX), availH / (maxY - minY));
      const ox = padL + (availW - (maxX - minX) * sc) / 2 - minX * sc;
      const oy = padT + (availH - (maxY - minY) * sc) / 2 - minY * sc;
      const tx = (x) => ox + x * sc, ty = (y) => oy + y * sc;

      const Cx = tx(0), Cy = ty(0), Ax = tx(0), Ay = ty(-a), Bx = tx(b), By = ty(0);
      const A2x = tx(a), A2y = ty(-a - b), B2x = tx(a + b), B2y = ty(-b);

      // Subtle unit grid inside a² and b²
      let gridSvg = '';
      if (showGrid && a <= 8 && b <= 10) {
        for (let i = 1; i < a; i++) {
          gridSvg += `<line x1="${tx(-i)}" y1="${ty(-a)}" x2="${tx(-i)}" y2="${ty(0)}" stroke="#2563eb" stroke-opacity="0.22" stroke-width="1"/>`;
          gridSvg += `<line x1="${tx(-a)}" y1="${ty(-i)}" x2="${tx(0)}" y2="${ty(-i)}" stroke="#2563eb" stroke-opacity="0.22" stroke-width="1"/>`;
        }
        for (let i = 1; i < b; i++) {
          gridSvg += `<line x1="${tx(i)}" y1="${ty(0)}" x2="${tx(i)}" y2="${ty(b)}" stroke="#15803d" stroke-opacity="0.22" stroke-width="1"/>`;
          gridSvg += `<line x1="${tx(0)}" y1="${ty(i)}" x2="${tx(b)}" y2="${ty(i)}" stroke="#15803d" stroke-opacity="0.22" stroke-width="1"/>`;
        }
      }
      const cCenterX = (Ax + Bx + A2x + B2x) / 4, cCenterY = (Ay + By + A2y + B2y) / 4;
      const sqCSvg = showSqC
        ? `<polygon points="${Ax},${Ay} ${Bx},${By} ${B2x},${B2y} ${A2x},${A2y}" fill="#fde68a" fill-opacity="0.88" stroke="#c86b0d" stroke-width="2.4" class="anim-pop"/>
           <text x="${cCenterX}" y="${cCenterY + 5}" text-anchor="middle" font-size="13.5" font-weight="800" fill="#92400e">c² = ${cSq}</text>`
        : '';
      const rtSz = Math.min(13, sc * 0.65);
      svg = `${svgHead}
        <rect x="${tx(-a)}" y="${ty(-a)}" width="${a * sc}" height="${a * sc}" fill="#bfdbfe" stroke="#2563eb" stroke-width="2"/>
        <rect x="${tx(0)}" y="${ty(0)}" width="${b * sc}" height="${b * sc}" fill="#bbf7d0" stroke="#15803d" stroke-width="2"/>
        ${gridSvg}
        ${sqCSvg}
        <polygon points="${Ax},${Ay} ${Cx},${Cy} ${Bx},${By}" fill="#ffffff" stroke="#141f33" stroke-width="2.8"/>
        <rect x="${Cx}" y="${Cy - rtSz}" width="${rtSz}" height="${rtSz}" fill="none" stroke="#c73e3a" stroke-width="2"/>
        <line x1="${Ax}" y1="${Ay}" x2="${Bx}" y2="${By}" stroke="#c86b0d" stroke-width="3.6"/>
        <text x="${tx(-a / 2)}" y="${ty(-a / 2) + 5}" text-anchor="middle" font-size="13" font-weight="800" fill="#1e3a8a">a²=${r2(a * a)}</text>
        <text x="${tx(b / 2)}" y="${ty(b / 2) + 5}" text-anchor="middle" font-size="13" font-weight="800" fill="#166534">b²=${r2(b * b)}</text>

        <rect x="378" y="22" width="202" height="${step === 2 ? 202 : 226}" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <text x="479" y="52" text-anchor="middle" font-size="15.5" font-weight="800" fill="#3b4cc0">真實三正方形驗證</text>
        <text x="479" y="84" text-anchor="middle" font-size="14" font-weight="700" fill="#2563eb">股 a = ${a} → a² = ${r2(a * a)}</text>
        <text x="479" y="112" text-anchor="middle" font-size="14" font-weight="700" fill="#15803d">股 b = ${b} → b² = ${r2(b * b)}</text>
        <line x1="398" y1="126" x2="560" y2="126" stroke="#cbd5e1" stroke-width="1.5"/>
        <text x="479" y="152" text-anchor="middle" font-size="15" font-weight="800" fill="#c86b0d">c² = ${r2(a * a)} + ${r2(b * b)} = ${cSq}</text>
        <text x="479" y="182" text-anchor="middle" font-size="15.5" font-weight="800" fill="#141f33">斜邊 c = ${Number.isInteger(c) ? c : '√' + cSq + ' ≈ ' + c.toFixed(2)}</text>
        <text x="479" y="210" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0e7490">${step === 1 ? '藍面積 ＋ 綠面積 ＝ 橘斜邊面積！' : '直角對面才是最長斜邊 c'}</text>
        ${stepBadge(step, '❌ 已知斜邊 c 與一股求另一股：一定要用「減法」√(c² − a²)，不可無腦相加！')}
      ${svgFoot}`;
      formula = `a² + b² = c²  ⇒  ${r2(a * a)} + ${r2(b * b)} = ${cSq}  ⇒  c = ${Number.isInteger(c) ? c : '√' + cSq}`;
      explains = [
        '在直角三角形中，對著紅色 90° 記號的最長邊叫「斜邊 c」，夾直角的兩邊叫「股 a、b」。',
        `② 真實等比例正方形：藍色 a²(${r2(a * a)}) ＋ 綠色 b²(${r2(b * b)}) 的面積總和，恰好等於斜邊橘色正方形 c²(${cSq})！`,
        '③ 會考頭號陷阱：先找 90° 確定誰是斜邊！已知斜邊求股長一定要用減法 √(c² - a²)！',
      ];
    } else if (id === 116) {
      const p = Math.round(p1), q = Math.round(p2), sum = p + q, prod = p * q;
      const fTerm = (v) => (v === 0 ? '' : v > 0 ? `+ ${v}` : `- ${Math.abs(v)}`);
      svg = `${svgHead}
        <text x="300" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#141f33">x² ${sum === 0 ? '' : (sum > 0 ? '+ ' + sum + 'x' : '- ' + Math.abs(sum) + 'x')} ${fTerm(prod)}</text>
        <rect x="86" y="60" width="84" height="42" rx="10" fill="#eaeefc" stroke="#3b4cc0" stroke-width="2"/><text x="128" y="88" text-anchor="middle" font-size="20" font-weight="800" fill="#3b4cc0">x</text>
        <rect x="86" y="144" width="84" height="42" rx="10" fill="#eaeefc" stroke="#3b4cc0" stroke-width="2"/><text x="128" y="172" text-anchor="middle" font-size="20" font-weight="800" fill="#3b4cc0">x</text>
        <rect x="272" y="60" width="88" height="42" rx="10" fill="#fef1e1" stroke="#c86b0d" stroke-width="2"/><text x="316" y="88" text-anchor="middle" font-size="20" font-weight="800" fill="#c86b0d">${p >= 0 ? '+' + p : p}</text>
        <rect x="272" y="144" width="88" height="42" rx="10" fill="#fef1e1" stroke="#c86b0d" stroke-width="2"/><text x="316" y="172" text-anchor="middle" font-size="20" font-weight="800" fill="#c86b0d">${q >= 0 ? '+' + q : q}</text>
        ${step >= 1 ? `<line x1="170" y1="81" x2="272" y2="165" stroke="#0e7490" stroke-width="3.2" pathLength="1" class="anim-draw"/>
        <line x1="170" y1="165" x2="272" y2="81" stroke="#0e7490" stroke-width="3.2" pathLength="1" class="anim-draw"/>` : ''}
        <rect x="390" y="60" width="182" height="126" rx="12" fill="#dcfce7" stroke="#15803d" stroke-width="2"/>
        <text x="481" y="88" text-anchor="middle" font-size="14.5" font-weight="800" fill="#15803d">交叉相乘驗證</text>
        <text x="481" y="114" text-anchor="middle" font-size="14" fill="#141f33">尾項乘積 = (${p})(${q}) = ${prod}</text>
        <text x="481" y="140" text-anchor="middle" font-size="14" fill="#141f33">交叉相加 = (${p})x + (${q})x</text>
        <text x="481" y="168" text-anchor="middle" font-size="16" font-weight="800" fill="#15803d">= ${sum}x ✓</text>
        <rect x="120" y="200" width="360" height="36" rx="10" fill="#eaeefc" stroke="#3b4cc0" class="anim-pop"/>
        <text x="300" y="224" text-anchor="middle" font-size="17" font-weight="800" fill="#3b4cc0">橫著寫回括號：(x ${fTerm(p)})(x ${fTerm(q)})</text>
        ${stepBadge(step, '⚠️ 注意方向：因式分解最終要保留「括號連乘」形式，千萬不要又手癢展開回去！')}
      ${svgFoot}`;
      formula = `x² ${sum >= 0 ? '+' : '-'} ${Math.abs(sum)}x ${prod >= 0 ? '+' : '-'} ${Math.abs(prod)} = (x ${fTerm(p)})(x ${fTerm(q)})`;
      explains = [
        '十字交乘法口訣：「拆頭、拆尾、交叉乘相加湊中間，最後橫著寫成括號」！',
        `② 檢驗交叉線：(${p})×(${q}) = ${prod}（對到尾項），(${p})x + (${q})x = ${sum}x（對到中間項），完美配對！`,
        '③ 破除迷思：因式分解必須停在「括號相乘」形式，而且要檢查括號內是否還能再提公因式！',
      ];
    } else if (id === 117) {
      const b = r1(p1), c = r1(p2), D = r2(b * b - 4 * c);
      const h = -b / 2, k = c - (b * b) / 4;
      const toX = (x) => 300 + x * 34, toY = (y) => 172 - y * 14;
      let path = '';
      for (let x = -5.5; x <= 5.5; x += 0.15) {
        const y = x * x + b * x + c;
        if (y < -6 || y > 10.5) continue;
        path += (path ? ' L ' : 'M ') + `${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`;
      }
      const status = D > 0.02 ? `D = ${D} > 0：兩相異實根（交 x 軸 2 點）` : Math.abs(D) <= 0.02 ? 'D = 0：重根（剛好相切 1 點！）' : `D = ${D} < 0：無實數解（浮空無交點）`;
      const col = D > 0.02 ? '#15803d' : Math.abs(D) <= 0.02 ? '#c86b0d' : '#c73e3a';
      let rootsSvg = '';
      if (D >= -0.02) {
        const sq = Math.sqrt(Math.max(0, D));
        const rA = (-b - sq) / 2, rB = (-b + sq) / 2;
        rootsSvg += `<circle cx="${toX(rA)}" cy="${toY(0)}" r="7.5" fill="${col}" stroke="#fff" stroke-width="2" class="anim-pop"/>`;
        if (D > 0.02) rootsSvg += `<circle cx="${toX(rB)}" cy="${toY(0)}" r="7.5" fill="${col}" stroke="#fff" stroke-width="2" class="anim-pop"/>`;
      }
      svg = `${svgHead}
        <line x1="60" y1="${toY(0)}" x2="540" y2="${toY(0)}" stroke="#141f33" stroke-width="2.5"/>
        <line x1="300" y1="54" x2="300" y2="238" stroke="#94a3b8" stroke-width="1.8"/>
        ${step >= 1 ? `<line x1="${toX(h)}" y1="56" x2="${toX(h)}" y2="236" stroke="#c86b0d" stroke-width="1.8" stroke-dasharray="4 3"/>
        <circle cx="${toX(h)}" cy="${toY(k)}" r="5.5" fill="#c86b0d"/>` : ''}
        <path d="${path}" fill="none" stroke="#3b4cc0" stroke-width="3.2" pathLength="1" class="anim-draw"/>
        ${rootsSvg}
        <rect x="34" y="12" width="532" height="36" rx="10" fill="${D > 0.02 ? '#dcfce7' : Math.abs(D) <= 0.02 ? '#fef1e1' : '#fdeceb'}" stroke="${col}" stroke-width="2"/>
        <text x="300" y="36" text-anchor="middle" font-size="15" font-weight="800" fill="${col}">x² ${b >= 0 ? '+ ' + b : '- ' + Math.abs(b)}x ${c >= 0 ? '+ ' + c : '- ' + Math.abs(c)} = 0 ｜ ${status}</text>
        ${stepBadge(step, '❌ 解方程式禁忌：絕不可兩邊同除以未知數 x（例如 x²=3x 除以 x 會把解 x=0 弄丟！）')}
      ${svgFoot}`;
      formula = `判別式 D = b² - 4ac = ${D} → ${D > 0.02 ? '兩相異實根' : Math.abs(D) <= 0.02 ? '重根' : '無實數解'}`;
      explains = [
        '公式解根號內的 D = b² - 4ac 叫判別式，對應拋物線與 x 軸的交點數（2 點、1 點、0 點）。',
        '② 點上方三個經典情境按鈕，一眼對照 D > 0、D = 0（相切重根）、D < 0（浮空無解）的圖形變化！',
        '③ 必檢迷思：遇到 x² = 3x 必須移項因式分解 x(x-3)=0，不可兩邊同除以 x 把 x = 0 搞丟！',
      ];
    } else if (id === 118) {
      const a1 = Math.round(p1), d = Math.round(p2), n = 5, an = a1 + (n - 1) * d, Sn = (n * (a1 + an)) / 2;
      let bars = '';
      const sc = 128 / (a1 + an);
      for (let i = 0; i < n; i++) {
        const val = a1 + i * d, val2 = an - i * d;
        const x = 110 + i * 76;
        const h1 = val * sc, h2 = val2 * sc;
        bars += `<rect x="${x}" y="${204 - h1}" width="54" height="${h1}" fill="#93c5fd" stroke="#2563eb" stroke-width="2"/>`;
        bars += `<text x="${x + 27}" y="${204 - h1 / 2 + 5}" text-anchor="middle" font-size="13" font-weight="800" fill="#1e3a8a">${val}</text>`;
        if (step >= 1) {
          bars += `<rect x="${x}" y="${204 - h1 - h2}" width="54" height="${h2}" fill="#fde68a" stroke="#d97706" stroke-width="2" opacity="0.9" class="anim-pop"/>`;
          bars += `<text x="${x + 27}" y="${204 - h1 - h2 / 2 + 5}" text-anchor="middle" font-size="13" font-weight="800" fill="#92400e">${val2}</text>`;
        }
        if (step === 2 && i < n - 1) {
          bars += `<path d="M ${x + 27} 214 Q ${x + 65} 232 ${x + 103} 214" fill="none" stroke="#c73e3a" stroke-width="2"/><text x="${x + 65}" y="232" text-anchor="middle" font-size="11" font-weight="800" fill="#c73e3a">+${d}</text>`;
        }
      }
      svg = `${svgHead}
        <text x="300" y="30" text-anchor="middle" font-size="15.5" font-weight="800" fill="#3b4cc0">${step >= 1 ? `倒扣一份拼成大長方形！每行都等於 a₁+a₅ = ${a1 + an}` : `等差數列前 5 項：首項 ${a1}、公差 ${d}、末項 ${an}`}</text>
        ${bars}
        ${step < 2 ? `<text x="300" y="242" text-anchor="middle" font-size="15.5" font-weight="800" fill="#15803d">S₅ = 5 × (${a1} + ${an}) ÷ 2 = ${Sn}（梯形公式原理！）</text>` : ''}
        ${stepBadge(step, `⚠️ 數一數紅色弧線：5 項中間只有 4 個公差間隔！aₙ = a₁ + (n − 1)d 不是 nd！`)}
      ${svgFoot}`;
      formula = `a₅ = ${a1} + 4×${d} = ${an} ｜ 級數和 S₅ = 5×(${a1}+${an})/2 = ${Sn}`;
      explains = [
        '等差數列每走一步固定加公差 d，像一座等高上升的樓梯。',
        '② 倒扣一份相同階梯拼成大長方形，每一行高度都是 (首項 + 末項)，乘以項數再除以 2 就是總和！',
        '③ 看底部紅色弧線：從第 1 項到第 5 項只有 (5 − 1) = 4 個公差間隔，切記不是 5 個！',
      ];
    } else if (id === 119) {
      const a1 = Math.round(p1), r = Math.round(p2) === 0 ? 2 : Math.round(p2);
      const vals = [0, 1, 2, 3, 4].map((i) => a1 * Math.pow(r, i));
      const maxAbs = Math.max(...vals.map(Math.abs), 1);
      let bars = '';
      vals.forEach((v, i) => {
        const x = 86 + i * 94, h = (Math.abs(v) / maxAbs) * 82;
        const y = v >= 0 ? 150 - h : 150;
        bars += `<rect x="${x}" y="${y}" width="54" height="${Math.max(8, h)}" rx="5" fill="${v >= 0 ? '#3b4cc0' : '#c73e3a'}" class="anim-pop"/>`;
        bars += `<text x="${x + 27}" y="${v >= 0 ? y - 6 : y + h + 15}" text-anchor="middle" font-size="13.5" font-weight="800" fill="${v >= 0 ? '#2d3b9e' : '#b91c1c'}">${v}</text>`;
        bars += `<text x="${x + 27}" y="232" text-anchor="middle" font-size="12" fill="#475569">a${i + 1}</text>`;
        if (step >= 1 && i < 4) {
          bars += `<text x="${x + 74}" y="144" text-anchor="middle" font-size="11.5" font-weight="800" fill="#c86b0d">×${r}</text>`;
        }
      });
      svg = `${svgHead}
        <text x="300" y="28" text-anchor="middle" font-size="15.5" font-weight="800" fill="#0e7490">等比數列：a₁=${a1}、公比 r=${r}（${r < 0 ? '負公比正負交錯跳動！' : '每項固定乘以 ' + r}）</text>
        <line x1="56" y1="150" x2="544" y2="150" stroke="#64748b" stroke-width="2"/>
        ${bars}
        ${stepBadge(step, '⚠️ 等比中項雙解陷阱：若 3, x, 27 成等比，x² = 81 ⇒ x = +9 或 −9（正負兩個！）')}
      ${svgFoot}`;
      formula = `aₙ = ${a1} × (${r})^(n-1) → ${vals.join(', ')}`;
      explains = [
        '等比數列相鄰兩項相除的比值固定為公比 r（r ≠ 0），數值呈倍率指數級跳躍。',
        '② 試著把公比 r 切換成負數（-2），立刻看到藍色正項與紅色負項一正一負交錯彈跳！',
        '③ 必檢迷思：求兩同號數的等比中項時，因公比可正可負，答案必有正負兩個 ±√(ac)！',
      ];
    } else if (id === 120) {
      const a = r1(p1), b = r1(p2);
      const toX = (x) => 395 + x * 24, toY = (y) => 145 - y * 15;
      svg = `${svgHead}
        <rect x="24" y="48" width="188" height="156" rx="14" fill="#eaeefc" stroke="#3b4cc0" stroke-width="2.2"/>
        <text x="118" y="80" text-anchor="middle" font-size="15.5" font-weight="800" fill="#3b4cc0">函數機器 f(x)</text>
        <text x="118" y="114" text-anchor="middle" font-size="17" font-weight="800" fill="#141f33">f(x) = ${a === 0 ? b : `${a}x ${b >= 0 ? '+ ' + b : '- ' + Math.abs(b)}`}</text>
        <text x="118" y="148" text-anchor="middle" font-size="13.5" font-weight="700" fill="#0e7490">${a === 0 ? '常數函數（多對一 ✓）' : '一次函數（一對一 ✓）'}</text>
        <text x="118" y="182" text-anchor="middle" font-size="13.5" font-weight="800" fill="#15803d">輸入 x=2 → 唯一輸出 ${r1(a * 2 + b)}</text>
        <line x1="255" y1="145" x2="555" y2="145" stroke="#94a3b8" stroke-width="2"/>
        <line x1="395" y1="24" x2="395" y2="232" stroke="#94a3b8" stroke-width="2"/>
        <line x1="${toX(-5)}" y1="${toY(a * -5 + b)}" x2="${toX(5)}" y2="${toY(a * 5 + b)}" stroke="#3b4cc0" stroke-width="3.2"/>
        ${step >= 1 ? `<line x1="${toX(2)}" y1="28" x2="${toX(2)}" y2="228" stroke="#c86b0d" stroke-width="2.2" stroke-dasharray="5 4" pathLength="1" class="anim-draw"/>
        <circle cx="${toX(2)}" cy="${toY(a * 2 + b)}" r="7" fill="#c86b0d" stroke="#fff" stroke-width="1.5"/>` : ''}
        ${step === 2 ? `<circle cx="${toX(-2)}" cy="145" r="46" fill="none" stroke="#c73e3a" stroke-width="2.4" stroke-dasharray="5 3" class="anim-pop"/>
        <line x1="${toX(-2)}" y1="75" x2="${toX(-2)}" y2="215" stroke="#c73e3a" stroke-width="2"/>
        <circle cx="${toX(-2)}" cy="99" r="5" fill="#c73e3a"/><circle cx="${toX(-2)}" cy="191" r="5" fill="#c73e3a"/>
        <text x="${toX(-2)}" y="68" text-anchor="middle" font-size="12" font-weight="800" fill="#c73e3a">交2點(一對多)✕</text>` : `<text x="470" y="38" text-anchor="middle" font-size="13" font-weight="700" fill="#c86b0d">鉛垂線只交 1 點＝函數 ✓</text>`}
        ${stepBadge(step, '❌ 鉛垂線測試法：只要有一條鉛直線交到圖形 2 點以上（一對多），就不是函數！')}
      ${svgFoot}`;
      formula = `f(x) = ${a === 0 ? b + '（常數函數・水平線）' : `${a}x ${b >= 0 ? '+ ' + b : '- ' + Math.abs(b)}（一次函數）`}`;
      explains = [
        '函數就像自動販賣機：按一個按鈕 x，只能唯一掉出一個結果 y（可多對一，絕不可一對多）！',
        '② 用橘色鉛垂線掃過藍線：無論水平線還是斜直線都只交 1 點，保證是合法函數！',
        '③ 看紅色圓形反例：一條鉛垂線就切到上下 2 個點（同一個 x 吐出 2 個 y），絕對不是函數！',
      ];
    } else if (id === 121) {
      const ang = (p1 * Math.PI) / 180;
      const Ax = 104, Ay = 210, L = 192, r = 128;
      const Cx = Ax + L * Math.cos(ang), Cy = Ay - L * Math.sin(ang);
      const dx = Math.sqrt(Math.max(100, r * r - (Ay - Cy) * (Ay - Cy)));
      const Bx1 = Cx + dx, Bx2 = Cx - dx;
      // Smooth arc interpolation between B1 and B2 using p2 in [0, 1]!
      const ang1 = Math.atan2(Ay - Cy, Bx1 - Cx);
      const ang2 = Math.atan2(Ay - Cy, Bx2 - Cx);
      const curAng = ang1 + (ang2 - ang1) * p2;
      const curBx = Cx + r * Math.cos(curAng), curBy = Cy + r * Math.sin(curAng);
      svg = `${svgHead}
        <text x="300" y="28" text-anchor="middle" font-size="15.5" font-weight="800" fill="#c73e3a">${step === 0 ? '五大黃金全等判定：SSS、SAS、ASA、AAS、RHS' : '為何 SSA 不能判定全等？同半徑 r 擺動交底邊「兩點」！'}</text>
        <line x1="72" y1="${Ay}" x2="548" y2="${Ay}" stroke="#94a3b8" stroke-width="2"/>
        ${step >= 1 ? `<circle cx="${Cx}" cy="${Cy}" r="${r}" fill="none" stroke="#c86b0d" stroke-width="1.8" stroke-dasharray="5 4" pathLength="1" class="anim-draw"/>` : ''}
        <polygon points="${Ax},${Ay} ${Cx},${Cy} ${curBx},${curBy}" fill="#eaeefc" fill-opacity="0.82" stroke="#3b4cc0" stroke-width="3"/>
        <line x1="${Cx}" y1="${Cy}" x2="${Bx1}" y2="${Ay}" stroke="#c86b0d" stroke-width="2.2" stroke-dasharray="5 3" opacity="0.65"/>
        <line x1="${Cx}" y1="${Cy}" x2="${Bx2}" y2="${Ay}" stroke="#c73e3a" stroke-width="2.2" stroke-dasharray="5 3" opacity="0.65"/>
        <line x1="${Cx}" y1="${Cy}" x2="${curBx}" y2="${curBy}" stroke="#c86b0d" stroke-width="3.6"/>
        <circle cx="${Bx1}" cy="${Ay}" r="6" fill="#c86b0d"/><text x="${Bx1}" y="${Ay + 20}" text-anchor="middle" font-size="13.5" font-weight="800" fill="#c86b0d">B₁(銳角解)</text>
        <circle cx="${Bx2}" cy="${Ay}" r="6" fill="#c73e3a"/><text x="${Bx2}" y="${Ay + 20}" text-anchor="middle" font-size="13.5" font-weight="800" fill="#c73e3a">B₂(鈍角解)</text>
        <circle cx="${curBx}" cy="${curBy}" r="6.5" fill="#15803d"/>
        <text x="${Ax - 10}" y="${Ay + 6}" text-anchor="end" font-size="14" font-weight="800">A(${Math.round(p1)}°)</text>
        <text x="${Cx}" y="${Cy - 10}" text-anchor="middle" font-size="15" font-weight="800" fill="#3b4cc0">C</text>
        ${stepBadge(step, '❌ SSA 與 AAA 皆不能判定全等！同一組邊長與角竟擺出兩個不同三角形！')}
      ${svgFoot}`;
      formula = `∠A=${Math.round(p1)}°、AC 固定、BC=r 固定 → 擺動交出 △AB₁C 與 △AB₂C 兩個不全等三角形！`;
      explains = [
        '三角形全等五大黃金判定：SSS、SAS（角必夾中間）、ASA、AAS、RHS（直角斜邊一股）。',
        '② 拖動擺動滑桿或點「3步自動導覽」：橘色邊沿圓弧從 B₁ 平滑擺到 B₂，長度完全沒變卻畫出不同三角形！',
        '③ 必記結論：SSA 與 AAA 絕不能證明全等！另外外角必等於兩個不相鄰內角的和。',
      ];
    } else if (id === 122) {
      const th = Math.round(p1), sup = 180 - th, mode = Math.round(p2);
      const rad = (th * Math.PI) / 180;
      const dx = 112 / Math.tan(rad);
      const x1 = Math.max(150, Math.min(450, 300 + dx * 0.5));
      const x2 = Math.max(150, Math.min(450, 300 - dx * 0.5));
      const handleX = Math.max(80, Math.min(520, x1 + dx * 0.42));
      const modeTxt = ['同位角相等（F 字形）', '內錯角相等（Z 字形）', '同側內角互補（C 字形，和 180°）'][mode] || '同位角相等';
      // Optional F/Z/C bold helper path on step >= 1
      const letterPath = mode === 0
        ? `M ${x1 + 90} 86 L ${x1} 86 L ${x2} 194 L ${x2 + 90} 194`
        : mode === 1
          ? `M ${x1 + 90} 86 L ${x1} 86 L ${x2} 194 L ${x2 - 90} 194`
          : `M ${x1 + 90} 86 L ${x1} 86 L ${x2} 194 L ${x2 + 90} 194`;
      svg = `${svgHead}
        <line x1="56" y1="86" x2="544" y2="86" stroke="#141f33" stroke-width="3.5"/>
        <line x1="56" y1="194" x2="544" y2="194" stroke="#141f33" stroke-width="3.5"/>
        ${step >= 1 ? `<path d="${letterPath}" fill="none" stroke="${mode === 2 ? '#c73e3a' : '#c86b0d'}" stroke-width="7" stroke-opacity="0.26" stroke-linejoin="round" pathLength="1" class="anim-draw"/>` : ''}
        <line x1="${handleX}" y1="30" x2="${Math.max(80, Math.min(520, x2 - dx * 0.42))}" y2="236" stroke="#3b4cc0" stroke-width="3"/>
        ${dragHandle(handleX, 34, 'p1', '#c86b0d')}
        <text x="78" y="76" font-size="14.5" font-weight="800">L₁ // L₂</text>
        <circle cx="${x1 + 28}" cy="108" r="18" fill="#eaeefc" stroke="#3b4cc0" stroke-width="2.2"/><text x="${x1 + 28}" y="113" text-anchor="middle" font-size="13" font-weight="800" fill="#3b4cc0">${th}°</text>
        <circle cx="${x2 + 28}" cy="172" r="18" fill="${mode === 2 ? '#fdeceb' : '#f1f5f9'}" stroke="${mode === 2 ? '#c73e3a' : '#94a3b8'}" stroke-width="2.2"/><text x="${x2 + 28}" y="177" text-anchor="middle" font-size="13" font-weight="800" fill="${mode === 2 ? '#c73e3a' : '#475569'}">${sup}°</text>
        <circle cx="${x2 - 28}" cy="172" r="18" fill="${mode === 1 ? '#dcfce7' : '#f1f5f9'}" stroke="${mode === 1 ? '#15803d' : '#94a3b8'}" stroke-width="2.2"/><text x="${x2 - 28}" y="177" text-anchor="middle" font-size="13" font-weight="800" fill="${mode === 1 ? '#15803d' : '#475569'}">${th}°</text>
        <circle cx="${x2 + 28}" cy="214" r="18" fill="${mode === 0 ? '#fef1e1' : '#f1f5f9'}" stroke="${mode === 0 ? '#c86b0d' : '#94a3b8'}" stroke-width="2.2"/><text x="${x2 + 28}" y="219" text-anchor="middle" font-size="13" font-weight="800" fill="${mode === 0 ? '#c86b0d' : '#475569'}">${th}°</text>
        ${step < 2 ? `<text x="300" y="262" text-anchor="middle" font-size="15" font-weight="800" fill="#0e7490">目前高亮：${modeTxt}（${th}° 與 ${mode === 2 ? sup + '°' : th + '°'}）</text>` : ''}
        ${stepBadge(step, `⚠️ 同側內角陷阱：是「相加等於 180°」（${th}° + ${sup}° = 180°），不是相等！`)}
      ${svgFoot}`;
      formula = `θ = ${th}° ｜ 同位角 = ${th}° ｜ 內錯角 = ${th}° ｜ 同側內角 = ${sup}°`;
      explains = [
        '兩平行線被截線所截形成 8 個角，只需知道 1 個角就能推出全部！試著直接拖曳上方橘點旋轉截線！',
        `② 觀察粗光軌跡：同位角（F 字）與內錯角（Z 字）相等，同側內角（C 字）相加＝${th}° + ${sup}° = 180°！`,
        '③ 破除迷思：同側內角是「互補（180°）」不是相等！遇到閃電折線題，逢轉折就加畫平行輔助線！',
      ];
    } else if (id === 123) {
      const idx = Math.max(0, Math.min(5, Math.round(p1)));
      const pts = [
        '145,62 315,62 265,204 95,204',
        '115,68 295,68 295,198 115,198',
        '205,48 300,132 205,216 110,132',
        '140,62 270,62 270,192 140,192',
        '205,44 285,112 205,220 125,112',
        '150,68 260,68 305,198 105,198',
      ][idx];
      const props = [
        ['互相平分：✓', '等長：✗', '互相垂直：✗'],
        ['互相平分：✓', '等長：✓', '互相垂直：✗'],
        ['互相平分：✓', '等長：✗', '互相垂直：✓'],
        ['互相平分：✓', '等長：✓', '互相垂直：✓'],
        ['互相平分：僅單條平分', '等長：✗', '互相垂直：✓'],
        ['互相平分：✗', '等長：✓', '互相垂直：✗'],
      ][idx];
      const pairs = pts.split(' ').map((s) => s.split(',').map(Number));
      const isPerp = idx === 2 || idx === 3 || idx === 4;
      const mx = (pairs[0][0] + pairs[2][0]) / 2, my = (pairs[0][1] + pairs[2][1]) / 2;
      svg = `${svgHead}
        <polygon points="${pts}" fill="#eaeefc" stroke="#3b4cc0" stroke-width="3" class="anim-pop"/>
        ${step >= 1 ? `<line x1="${pairs[0][0]}" y1="${pairs[0][1]}" x2="${pairs[2][0]}" y2="${pairs[2][1]}" stroke="#c86b0d" stroke-width="2.6" stroke-dasharray="5 3" pathLength="1" class="anim-draw"/>
        <line x1="${pairs[1][0]}" y1="${pairs[1][1]}" x2="${pairs[3][0]}" y2="${pairs[3][1]}" stroke="#0e7490" stroke-width="2.6" stroke-dasharray="5 3" pathLength="1" class="anim-draw"/>
        ${isPerp ? `<rect x="${mx}" y="${my - 11}" width="11" height="11" fill="none" stroke="#c73e3a" stroke-width="2"/>` : ''}` : ''}
        <rect x="348" y="44" width="228" height="176" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <text x="462" y="78" text-anchor="middle" font-size="18" font-weight="800" fill="#3b4cc0">${QUAD_NAMES[idx]}</text>
        <text x="462" y="116" text-anchor="middle" font-size="15" font-weight="700" fill="#141f33">${props[0]}</text>
        <text x="462" y="150" text-anchor="middle" font-size="15" font-weight="700" fill="#141f33">${props[1]}</text>
        <text x="462" y="184" text-anchor="middle" font-size="15" font-weight="700" fill="#141f33">${props[2]}</text>
        ${stepBadge(step, '⚠️ 會考陷阱：等腰梯形對角線「等長但不平分」；菱形「垂直平分但不必等長」！')}
      ${svgFoot}`;
      formula = `${QUAD_NAMES[idx]} 對角線：${props.join(' ｜ ')}`;
      explains = [
        '用對角線三問「互相平分？等長？互相垂直？」就能秒分所有國中特殊四邊形！',
        `② 畫出兩條對角線檢驗：${QUAD_NAMES[idx]} 具備「${props.filter((p) => p.includes('✓')).join('、') || '無對稱平分'}」性質！`,
        '③ 必檢迷思：長方形等長不垂直、菱形垂直不等長、等腰梯形等長但不互相平分！',
      ];
    } else if (id === 124) {
      const ad = r1(p1), db = r1(p2), ab = r1(ad + db), bc = 15, de = r2((bc * ad) / ab);
      const t = ad / ab;
      const Ax = 185, Ay = 32, Bx = 76, By = 224, Cx = 314, Cy = 224;
      const Dx = Ax + (Bx - Ax) * t, Dy = Ay + (By - Ay) * t;
      const Ex = Ax + (Cx - Ax) * t, Ey = Ay + (Cy - Ay) * t;
      svg = `${svgHead}
        <polygon points="${Ax},${Ay} ${Dx},${Dy} ${Ex},${Ey}" fill="#eaeefc"/>
        <polygon points="${Ax},${Ay} ${Bx},${By} ${Cx},${Cy}" fill="none" stroke="#141f33" stroke-width="3"/>
        <line x1="${Dx}" y1="${Dy}" x2="${Ex}" y2="${Ey}" stroke="#c86b0d" stroke-width="3.6" pathLength="1" class="anim-draw"/>
        ${step >= 1 ? `<line x1="${Ax - 18}" y1="${Ay}" x2="${Bx - 18}" y2="${By}" stroke="#3b4cc0" stroke-width="2.2" stroke-dasharray="4 3"/>
        <text x="${(Ax + Bx) / 2 - 34}" y="${(Ay + By) / 2}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#3b4cc0">全=${ab}</text>` : ''}
        <text x="${Ax}" y="${Ay - 9}" text-anchor="middle" font-size="14.5" font-weight="800">A</text>
        <text x="${Dx - 14}" y="${Dy + 4}" font-size="13.5" font-weight="800" fill="#c86b0d">D</text>
        <text x="${Ex + 9}" y="${Ey + 4}" font-size="13.5" font-weight="800" fill="#c86b0d">E</text>
        <text x="${Bx - 14}" y="${By + 6}" font-size="14" font-weight="800">B</text>
        <text x="${Cx + 9}" y="${Cy + 6}" font-size="14" font-weight="800">C</text>
        <text x="${(Dx + Ex) / 2}" y="${Dy - 8}" text-anchor="middle" font-size="14" font-weight="800" fill="#c86b0d">DE = ${de}</text>
        <text x="${(Bx + Cx) / 2}" y="${By + 18}" text-anchor="middle" font-size="13.5" font-weight="800" fill="#3b4cc0">BC = ${bc}</text>
        <rect x="348" y="34" width="230" height="186" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <text x="463" y="64" text-anchor="middle" font-size="15.5" font-weight="800" fill="#0e7490">上比全 ＝ 中比底</text>
        <text x="463" y="98" text-anchor="middle" font-size="14.5" font-weight="700">AD : AB = ${ad} : ${ab}</text>
        <text x="463" y="130" text-anchor="middle" font-size="15" font-weight="800" fill="#c86b0d">DE = ${bc} × (${ad}/${ab}) = ${de}</text>
        <text x="463" y="168" text-anchor="middle" font-size="13.5" font-weight="800" fill="#c73e3a">✗ 錯用上比下：${ad}/${db} = ${r2(bc * ad / db)}</text>
        <text x="463" y="198" text-anchor="middle" font-size="13" fill="#15803d">✓ △ADE ~ △ABC (AA 相似)</text>
        ${stepBadge(step, `❌ 頭號失分陷阱：算 DE 要用「上比全 ${ad}:${ab}」，絕不可誤算成「上比下 ${ad}:${db}」！`)}
      ${svgFoot}`;
      formula = `DE // BC ⇒ AD : AB = DE : BC ⇒ ${ad} : ${ab} = ${de} : ${bc}`;
      explains = [
        'DE 平行 BC 時，上方小三角形 △ADE 與整個大三角形 △ABC 相似，對應邊成比例。',
        `② 拉動 AD=${ad}、DB=${db}：整條邊長是 AB = ${ab}，所以中間線段 DE 佔底邊 BC 的 ${ad}/${ab} = ${de}。`,
        '③ 全台灣最常錯陷阱：求「中段 DE」一定用「上比全」，絕不能拿「上比下 AD:DB」去乘！',
      ];
    } else if (id === 125) {
      // Flagship upgrade: Real k² sub-triangle tiling inside the enlarged triangle!
      const k = r1(p1), k2 = r2(k * k);
      const showTiles = layers.tiles !== false;
      const s1 = 44, s2 = Math.min(176, s1 * k);
      const ox = 204, oy = 216;
      let tilesSvg = '';
      if (showTiles && step >= 1) {
        const nTiles = Math.round(k);
        if (Math.abs(k - nTiles) < 0.01 && nTiles >= 1 && nTiles <= 4) {
          const stepPx = s2 / nTiles;
          for (let row = 0; row < nTiles; row++) {
            const cols = nTiles - row;
            for (let col = 0; col < cols; col++) {
              const x0 = ox + col * stepPx, y0 = oy - row * stepPx;
              // Upright triangle
              tilesSvg += `<polygon points="${x0},${y0} ${x0 + stepPx},${y0} ${x0},${y0 - stepPx}" fill="#fde68a" stroke="#d97706" stroke-width="1.3" class="anim-pop"/>`;
              // Inverted fill triangle (except last in row)
              if (col < cols - 1) {
                tilesSvg += `<polygon points="${x0 + stepPx},${y0} ${x0 + stepPx},${y0 - stepPx} ${x0},${y0 - stepPx}" fill="#fed7aa" stroke="#d97706" stroke-width="1.3" class="anim-pop"/>`;
              }
            }
          }
        }
      }
      svg = `${svgHead}
        <polygon points="56,216 ${56 + s1},216 56,${216 - s1}" fill="#bfdbfe" stroke="#2563eb" stroke-width="2.5"/>
        <text x="${56 + s1 / 2}" y="236" text-anchor="middle" font-size="13.5" font-weight="800" fill="#2563eb">邊長 1 (1塊)</text>
        <text x="150" y="156" text-anchor="middle" font-size="19" font-weight="800" fill="#c86b0d">× ${k} 倍 ➔</text>
        ${tilesSvg || `<polygon points="${ox},${oy} ${ox + s2},${oy} ${ox},${oy - s2}" fill="#fde68a" stroke="#c86b0d" stroke-width="2.6"/>`}
        <polygon points="${ox},${oy} ${ox + s2},${oy} ${ox},${oy - s2}" fill="none" stroke="#c86b0d" stroke-width="3"/>
        <text x="${ox + s2 / 2}" y="236" text-anchor="middle" font-size="13.5" font-weight="800" fill="#c86b0d">邊長 ${k}（共鋪滿 ${k2} 塊小三角形！）</text>
        <rect x="412" y="34" width="166" height="184" rx="14" fill="#eaeefc" stroke="#3b4cc0" stroke-width="2"/>
        <text x="495" y="66" text-anchor="middle" font-size="15" font-weight="800" fill="#3b4cc0">相似比對照</text>
        <text x="495" y="102" text-anchor="middle" font-size="14.5" font-weight="700">邊長比 = 1 : ${k}</text>
        <text x="495" y="134" text-anchor="middle" font-size="14.5" font-weight="700">周長比 = 1 : ${k}</text>
        <text x="495" y="176" text-anchor="middle" font-size="16" font-weight="800" fill="#c73e3a">面積比 = 1 : ${k2}</text>
        <text x="495" y="202" text-anchor="middle" font-size="12" font-weight="700" fill="#15803d">(邊長比的平方 k²!)</text>
        ${stepBadge(step, `❌ 邊長變 ${k} 倍時，面積不是 ${k} 倍，而是鋪滿 ${k}×${k} = ${k2} 塊小三角形！`)}
      ${svgFoot}`;
      formula = `邊長比 = 1 : ${k} ｜ 周長比 = 1 : ${k} ｜ 面積比 = 1² : ${k}² = 1 : ${k2}`;
      explains = [
        '兩三角形只要兩組角相等（AA）就保證相似：形狀完全相同，按比例 k 放大縮小！',
        `② 數數看右邊的鋪磚塊數！底變 ${k} 倍、高也變 ${k} 倍，所以大三角形正好能鋪滿 ${k2} 塊小三角形！`,
        '③ 會考鐵律：對應長度／周長比「照抄 k」，面積比一定要「平方 k²」！',
      ];
    } else if (id === 126) {
      const r = Math.round(p1), d = Math.min(r - 1, Math.round(p2));
      const half = Math.sqrt(r * r - d * d), full = 2 * half;
      const Rpx = 92, cx = 186, cy = 134, dy = (d / r) * Rpx, hx = Math.sqrt(Math.max(0, Rpx * Rpx - dy * dy));
      svg = `${svgHead}
        <circle cx="${cx}" cy="${cy}" r="${Rpx}" fill="#f8fbff" stroke="#141f33" stroke-width="2.8"/>
        <line x1="${cx - hx}" y1="${cy + dy}" x2="${cx + hx}" y2="${cy + dy}" stroke="#0e7490" stroke-width="4.2"/>
        <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy + dy}" stroke="#3b4cc0" stroke-width="2.6"/>
        ${step >= 1 ? `<polygon points="${cx},${cy} ${cx},${cy + dy} ${cx + hx},${cy + dy}" fill="#fef1e1" fill-opacity="0.7" class="anim-pop"/>
        <line x1="${cx}" y1="${cy}" x2="${cx + hx}" y2="${cy + dy}" stroke="#c86b0d" stroke-width="3.2" pathLength="1" class="anim-draw"/>
        <rect x="${cx}" y="${cy + dy - 10}" width="10" height="10" fill="none" stroke="#c73e3a" stroke-width="2"/>` : ''}
        <circle cx="${cx}" cy="${cy}" r="4.5" fill="#141f33"/>
        <line x1="${cx + Rpx}" y1="30" x2="${cx + Rpx}" y2="232" stroke="#15803d" stroke-width="2.2" stroke-dasharray="5 3"/>
        <line x1="${cx}" y1="${cy}" x2="${cx + Rpx}" y2="${cy}" stroke="#15803d" stroke-width="2"/>
        <text x="${cx + hx / 2 + 8}" y="${cy + dy / 2 - 4}" font-size="13.5" font-weight="800" fill="#c86b0d">r=${r}</text>
        <text x="${cx - 28}" y="${cy + dy / 2 + 4}" font-size="13.5" font-weight="800" fill="#3b4cc0">d=${d}</text>
        <rect x="336" y="38" width="240" height="186" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <text x="456" y="70" text-anchor="middle" font-size="15.5" font-weight="800" fill="#0e7490">弦心距垂直平分弦！</text>
        <text x="456" y="106" text-anchor="middle" font-size="14.5" font-weight="700">半弦 = √(${r}² - ${d}²) = ${half.toFixed(2)}</text>
        <text x="456" y="142" text-anchor="middle" font-size="16" font-weight="800" fill="${step === 2 ? '#c73e3a' : '#c86b0d'}">全弦長 = 2 × ${half.toFixed(2)} = ${full.toFixed(2)}</text>
        <text x="456" y="182" text-anchor="middle" font-size="13" font-weight="700" fill="#15803d">綠線：圓心到切點必垂直切線 (90°)</text>
        ${stepBadge(step, `❌ 圓單元頭號粗心：畢氏定理算出的是「半弦 ${half.toFixed(1)}」，記得 × 2 才是全弦 ${full.toFixed(1)}！`)}
      ${svgFoot}`;
      formula = `半徑 r=${r}、弦心距 d=${d} ⇒ 半弦 = ${half.toFixed(2)} ⇒ 全弦長 = ${full.toFixed(2)}`;
      explains = [
        '圓心到弦的垂直線段叫弦心距，它一定把弦平分成相等的兩半；圓心連到切點也必垂直切線！',
        `② 連出橘色半徑 r=${r}，立刻組成橘色直角三角形，用畢氏定理秒算半弦長 ${half.toFixed(2)}！`,
        '③ 必檢迷思：算出半弦長之後，一定要再乘以 2 才是題目常問的「全弦長」！',
      ];
    } else if (id === 127) {
      const arcDeg = Math.round(p1), pDeg = Math.round(p2);
      const cx = 205, cy = 136, R = 92;
      const a1 = ((90 - arcDeg / 2) * Math.PI) / 180, a2 = ((90 + arcDeg / 2) * Math.PI) / 180;
      const ap = (pDeg * Math.PI) / 180;
      const x1 = cx + R * Math.cos(a1), y1 = cy + R * Math.sin(a1);
      const x2 = cx + R * Math.cos(a2), y2 = cy + R * Math.sin(a2);
      const px = cx + R * Math.cos(ap), py = cy + R * Math.sin(ap);
      const isSemi = arcDeg === 180;
      svg = `${svgHead}
        <circle cx="${cx}" cy="${cy}" r="${R}" fill="#f8fbff" stroke="#94a3b8" stroke-width="2.4"/>
        <path d="M ${x1} ${y1} A ${R} ${R} 0 0 1 ${x2} ${y2}" fill="none" stroke="#15803d" stroke-width="5.5"/>
        <line x1="${cx}" y1="${cy}" x2="${x1}" y2="${y1}" stroke="#c86b0d" stroke-width="2.8"/>
        <line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="#c86b0d" stroke-width="2.8"/>
        <line x1="${px}" y1="${py}" x2="${x1}" y2="${y1}" stroke="#3b4cc0" stroke-width="2.8"/>
        <line x1="${px}" y1="${py}" x2="${x2}" y2="${y2}" stroke="#3b4cc0" stroke-width="2.8"/>
        ${step >= 1 ? `<line x1="${px}" y1="${py}" x2="${cx}" y2="${cy}" stroke="#0e7490" stroke-width="1.8" stroke-dasharray="4 3" pathLength="1" class="anim-draw"/>` : ''}
        <circle cx="${cx}" cy="${cy}" r="5" fill="#c86b0d"/>
        ${dragHandle(px, py, 'p2', '#3b4cc0')}
        <text x="${cx}" y="${cy + 26}" text-anchor="middle" font-size="14" font-weight="800" fill="#c86b0d">${arcDeg}°</text>
        <text x="${px}" y="${py - 14}" text-anchor="middle" font-size="14" font-weight="800" fill="#3b4cc0">P (${arcDeg / 2}°)${isSemi ? ' ∟' : ''}</text>
        <rect x="344" y="36" width="234" height="190" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <text x="461" y="70" text-anchor="middle" font-size="15" font-weight="800" fill="#15803d">綠色所對弧 AB = ${arcDeg}°</text>
        <text x="461" y="106" text-anchor="middle" font-size="15.5" font-weight="800" fill="#c86b0d">圓心角 ∠AOB = ${arcDeg}°</text>
        <text x="461" y="142" text-anchor="middle" font-size="15.5" font-weight="800" fill="#3b4cc0">圓周角 ∠APB = ${arcDeg / 2}°</text>
        <text x="461" y="182" text-anchor="middle" font-size="13" font-weight="700" fill="${isSemi ? '#c73e3a' : '#41516b'}">${isSemi ? '★ 半圓所對圓周角恆為 90°！' : '拖曳藍點 P：圓周角永遠不動！'}</text>
        <text x="461" y="208" text-anchor="middle" font-size="12" fill="#64748b">口訣：坐圓心等於弧、靠圓周切一半</text>
        ${stepBadge(step, '⚠️ 先看頂點位置！在圓心＝弧度、在圓周＝弧度一半；直徑所對圓周角必 90°！')}
      ${svgFoot}`;
      formula = `弧 AB = ${arcDeg}° ｜ 圓心角 = ${arcDeg}° ｜ 圓周角 = ½ × ${arcDeg}° = ${arcDeg / 2}°`;
      explains = [
        '圓心角頂點在圓心 O（度數＝弧度）；圓周角頂點在圓周 P（度數＝所對弧的一半）。',
        `② 直接拖曳藍點 P 沿圓周滑動！不管 P 滑到哪裡，只要對著同一段綠色弧，圓周角永遠鎖死在 ${arcDeg / 2}°！`,
        '③ 點上方「★ 半圓 180°」按鈕：直徑所對的圓周角必為 90°，這是會考圓形題最萬用的隱藏直角！',
      ];
    } else if (id === 128) {
      // Flagship upgrade: Full Circumcircle + Incircle + 3 Medians (6 equal areas) + direct drag vertex A + smart bounds!
      const showCircum = layers.circum !== false;
      const showIncircle = layers.incircle !== false;
      const showMedians = layers.medians === true || step === 1;
      const Ax = 185 + p1 * 1.05, Ay = 186 - p2 * 0.85;
      const Bx = 104, By = 186, Cx = 266, Cy = 186;
      const Gx = (Ax + Bx + Cx) / 3, Gy = (Ay + By + Cy) / 3;
      const D = 2 * (Ax * (By - Cy) + Bx * (Cy - Ay) + Cx * (Ay - By)) || 1;
      const Ox = ((Ax * Ax + Ay * Ay) * (By - Cy) + (Bx * Bx + By * By) * (Cy - Ay) + (Cx * Cx + Cy * Cy) * (Ay - By)) / D;
      const Oy = ((Ax * Ax + Ay * Ay) * (Cx - Bx) + (Bx * Bx + By * By) * (Ax - Cx) + (Cx * Cx + Cy * Cy) * (Bx - Ax)) / D;
      const circumR = Math.hypot(Ax - Ox, Ay - Oy);
      const aLen = Math.hypot(Bx - Cx, By - Cy), bLen = Math.hypot(Ax - Cx, Ay - Cy), cLen = Math.hypot(Ax - Bx, Ay - By);
      const per = aLen + bLen + cLen;
      const Ix = (aLen * Ax + bLen * Bx + cLen * Cx) / per, Iy = (aLen * Ay + bLen * By + cLen * Cy) / per;
      const area = Math.abs((Bx - Ax) * (Cy - Ay) - (Cx - Ax) * (By - Ay)) / 2;
      const inR = (2 * area) / per;
      const maxSq = Math.max(aLen * aLen, bLen * bLen, cLen * cLen);
      const otherSum = aLen * aLen + bLen * bLen + cLen * cLen - maxSq;
      const triType = Math.abs(maxSq - otherSum) < 420 ? '直角三角形（外心在斜邊中點！）' : maxSq > otherSum ? '鈍角三角形（外心跑到外部！）' : '銳角三角形（三心皆在內部）';

      // Midpoints for medians & perpendicular bisectors
      const MabX = (Ax + Bx) / 2, MabY = (Ay + By) / 2;
      const MacX = (Ax + Cx) / 2, MacY = (Ay + Cy) / 2;
      const MbcX = (Bx + Cx) / 2, MbcY = (By + Cy) / 2;

      const oInBounds = Ox >= 18 && Ox <= 338 && Oy >= 16 && Oy <= 236;
      const oClampedX = Math.max(24, Math.min(332, Ox));
      const oClampedY = Math.max(22, Math.min(232, Oy));

      svg = `${svgHead}
        <defs><clipPath id="triClip"><rect x="10" y="10" width="336" height="228" rx="10"/></clipPath></defs>
        <g clip-path="url(#triClip)">
          <rect x="10" y="10" width="336" height="228" rx="10" fill="#f8fbff" stroke="#e2e8f0"/>
          ${showCircum && circumR < 420 ? `<circle cx="${Ox}" cy="${Oy}" r="${circumR}" fill="none" stroke="#0e7490" stroke-width="1.8" stroke-dasharray="5 4" opacity="0.72"/>
          <line x1="${Ox}" y1="${Oy}" x2="${MbcX}" y2="${MbcY}" stroke="#0e7490" stroke-width="1.3" stroke-dasharray="3 3" opacity="0.65"/>
          <line x1="${Ox}" y1="${Oy}" x2="${MabX}" y2="${MabY}" stroke="#0e7490" stroke-width="1.3" stroke-dasharray="3 3" opacity="0.65"/>` : ''}
          ${showMedians ? `<polygon points="${Ax},${Ay} ${Gx},${Gy} ${MabX},${MabY}" fill="#eaeefc" opacity="0.7"/>
          <polygon points="${Bx},${By} ${Gx},${Gy} ${MbcX},${MbcY}" fill="#dbeafe" opacity="0.7"/>
          <polygon points="${Cx},${Cy} ${Gx},${Gy} ${MacX},${MacY}" fill="#e0e7ff" opacity="0.7"/>
          <line x1="${Ax}" y1="${Ay}" x2="${MbcX}" y2="${MbcY}" stroke="#3b4cc0" stroke-width="1.8" stroke-dasharray="4 3"/>
          <line x1="${Bx}" y1="${By}" x2="${MacX}" y2="${MacY}" stroke="#3b4cc0" stroke-width="1.8" stroke-dasharray="4 3"/>
          <line x1="${Cx}" y1="${Cy}" x2="${MabX}" y2="${MabY}" stroke="#3b4cc0" stroke-width="1.8" stroke-dasharray="4 3"/>` : ''}
          ${showIncircle ? `<circle cx="${Ix}" cy="${Iy}" r="${inR}" fill="#fef1e1" fill-opacity="0.45" stroke="#c86b0d" stroke-width="2"/>` : ''}
          <polygon points="${Ax},${Ay} ${Bx},${By} ${Cx},${Cy}" fill="none" stroke="#141f33" stroke-width="2.8"/>
          ${showCircum ? `<circle cx="${oClampedX}" cy="${oClampedY}" r="6.5" fill="#0e7490" stroke="#fff" stroke-width="1.8"/><text x="${oClampedX + (oClampedX > 280 ? -42 : 9)}" y="${oClampedY + 4}" font-size="12.5" font-weight="800" fill="#0e7490">${oInBounds ? '外心O' : '外心O↘'}</text>` : ''}
          ${showIncircle ? `<circle cx="${Ix}" cy="${Iy}" r="6" fill="#c86b0d" stroke="#fff" stroke-width="1.5"/><text x="${Ix + 8}" y="${Iy + 4}" font-size="12.5" font-weight="800" fill="#c86b0d">內心I</text>` : ''}
          <circle cx="${Gx}" cy="${Gy}" r="6" fill="#3b4cc0" stroke="#fff" stroke-width="1.5"/><text x="${Gx - 44}" y="${Gy + 4}" font-size="12.5" font-weight="800" fill="#3b4cc0">重心G</text>
          ${dragHandle(Ax, Ay, 'p1p2', '#c86b0d')}
          <text x="${Ax}" y="${Ay - 14}" text-anchor="middle" font-size="13.5" font-weight="800" fill="#141f33">A(可拖曳)</text>
        </g>

        <rect x="356" y="18" width="228" height="218" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <text x="470" y="48" text-anchor="middle" font-size="13.5" font-weight="800" fill="${maxSq > otherSum ? '#c73e3a' : '#141f33'}">${triType}</text>
        <text x="470" y="84" text-anchor="middle" font-size="13" font-weight="700" fill="#0e7490">⭕ 外心 O：中垂線 → 到三頂點等距</text>
        <text x="470" y="118" text-anchor="middle" font-size="13" font-weight="700" fill="#c86b0d">🟠 內心 I：角平分線 → 到三邊等距</text>
        <text x="470" y="152" text-anchor="middle" font-size="13" font-weight="700" fill="#3b4cc0">📐 重心 G：三中線 2:1、面積 6 等分</text>
        <text x="470" y="190" text-anchor="middle" font-size="12.5" font-weight="700" fill="#15803d">直角外接圓半徑 R ＝ 斜邊 ÷ 2</text>
        <text x="470" y="216" text-anchor="middle" font-size="12" fill="#41516b">可開關上方圖層並拖動頂點 A！</text>
        ${stepBadge(step, '⚠️ 只有「外心 O」會在鈍角三角形跑到外部；內心 I 與重心 G 永遠留在三角形裡面！')}
      ${svgFoot}`;
      formula = triType;
      explains = [
        '三心黃金口訣：「外中垂到點（外接圓）、內角平到邊（內切圓）、重中線二比一（面積六等分）」！',
        '② 直接拖動橘點 A 或切換上方圓形圖層：看直角時外心正好落在斜邊中點（外接圓半徑＝斜邊一半）！',
        '③ 拖成鈍角三角形驗證：只有外心 O 會跑到三角形外面，內心 I 與重心 G 永遠穩穩留在裡面！',
      ];
    } else if (id === 129) {
      const h = r1(p1), k = r1(p2);
      const toX = (x) => 300 + x * 32, toY = (y) => 165 - y * 19;
      let path = '', origPath = '';
      for (let x = -4; x <= 4; x += 0.15) {
        const y0 = 0.6 * x * x;
        if (y0 <= 7.5) origPath += (origPath ? ' L ' : 'M ') + `${toX(x).toFixed(1)} ${toY(y0).toFixed(1)}`;
        const x1 = x + h, y1 = 0.6 * x * x + k;
        if (y1 <= 7.5 && y1 >= -4.5) path += (path ? ' L ' : 'M ') + `${toX(x1).toFixed(1)} ${toY(y1).toFixed(1)}`;
      }
      svg = `${svgHead}
        <line x1="60" y1="${toY(0)}" x2="540" y2="${toY(0)}" stroke="#94a3b8" stroke-width="2"/>
        <line x1="300" y1="18" x2="300" y2="236" stroke="#94a3b8" stroke-width="2"/>
        ${step >= 1 ? `<path d="${origPath}" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 4"/>
        <line x1="${toX(0)}" y1="${toY(0)}" x2="${toX(h)}" y2="${toY(k)}" stroke="#15803d" stroke-width="2" stroke-dasharray="4 3"/>` : ''}
        <line x1="${toX(h)}" y1="22" x2="${toX(h)}" y2="232" stroke="#c86b0d" stroke-width="2" stroke-dasharray="5 4"/>
        <path d="${path}" fill="none" stroke="#3b4cc0" stroke-width="3.5"/>
        ${dragHandle(toX(h), toY(k), 'p1p2', '#c86b0d')}
        <text x="${toX(h) + 14}" y="${toY(k) + 5}" font-size="14.5" font-weight="800" fill="#c86b0d">頂點 (${h}, ${k})</text>
        <text x="${toX(h)}" y="232" text-anchor="middle" font-size="13" font-weight="700" fill="#c86b0d">對稱軸 x = ${h}</text>
        ${stepBadge(step, '❌ 左加右減陷阱：y = (x + 3)² 頂點在 (−3, 0) 而非 (+3, 0)！找讓括號＝0 的 x！')}
      ${svgFoot}`;
      formula = `y = a(x ${h >= 0 ? '- ' + h : '+ ' + Math.abs(h)})² ${k >= 0 ? '+ ' + k : '- ' + Math.abs(k)}  ⇒  頂點 (${h}, ${k})`;
      explains = [
        '頂點式 y = a(x - h)² + k 讓你一眼讀出頂點 (h, k) 與對稱軸 x = h！直接拖動橘點平移拋物線！',
        `② 灰虛線是原始 y = ax²，把頂點平移到 (${h}, ${k}) 時，開口形狀完全不變、整條跟著平搬！`,
        '③ 必檢迷思：看到 (x + 3)² 因為 x = -3 才讓括號等於 0，所以頂點往左移到 (-3, 0)（「左加右減」）！',
      ];
    } else if (id === 130) {
      const a = r1(p1) === 0 ? 1 : r1(p1), lStart = r1(p2), rEnd = r1(lStart + 2.5);
      const f = (x) => a * (x - 1) * (x - 1) + (a > 0 ? 1 : 6);
      const toX = (x) => 160 + x * 46, toY = (y) => 204 - y * 15;
      let path = '', seg = '';
      for (let x = -1.5; x <= 5.5; x += 0.12) {
        const y = f(x);
        if (y < -3.5 || y > 11.5) continue;
        const pt = `${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`;
        path += (path ? ' L ' : 'M ') + pt;
        if (x >= lStart && x <= rEnd) seg += (seg ? ' L ' : 'M ') + pt;
      }
      const cands = [lStart, rEnd];
      if (1 >= lStart && 1 <= rEnd) cands.push(1);
      const vals = cands.map((x) => ({ x: r1(x), y: r2(f(x)) }));
      const minPt = vals.reduce((m, c) => (c.y < m.y ? c : m), vals[0]);
      const maxPt = vals.reduce((m, c) => (c.y > m.y ? c : m), vals[0]);
      const vertexIn = 1 >= lStart && 1 <= rEnd;
      svg = `${svgHead}
        <rect x="${toX(lStart)}" y="20" width="${toX(rEnd) - toX(lStart)}" height="212" fill="#fef1e1" opacity="0.6"/>
        <line x1="48" y1="${toY(0)}" x2="552" y2="${toY(0)}" stroke="#94a3b8" stroke-width="2"/>
        <line x1="${toX(0)}" y1="20" x2="${toX(0)}" y2="232" stroke="#94a3b8" stroke-width="2"/>
        <path d="${path}" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4 3"/>
        <path d="${seg}" fill="none" stroke="#3b4cc0" stroke-width="4.2"/>
        <circle cx="${toX(1)}" cy="${toY(f(1))}" r="5.5" fill="none" stroke="#c86b0d" stroke-width="2.2"/>
        <circle cx="${toX(minPt.x)}" cy="${toY(minPt.y)}" r="7.5" fill="#15803d" stroke="#fff" stroke-width="1.5"/>
        <circle cx="${toX(maxPt.x)}" cy="${toY(maxPt.y)}" r="7.5" fill="#c73e3a" stroke="#fff" stroke-width="1.5"/>
        <rect x="378" y="22" width="198" height="122" rx="12" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.8"/>
        <text x="477" y="48" text-anchor="middle" font-size="13.5" font-weight="800" fill="#c86b0d">範圍 ${lStart} ≤ x ≤ ${rEnd}</text>
        <text x="477" y="76" text-anchor="middle" font-size="13.5" font-weight="800" fill="#c73e3a">最大值 = ${maxPt.y} (x=${maxPt.x})</text>
        <text x="477" y="102" text-anchor="middle" font-size="13.5" font-weight="800" fill="#15803d">最小值 = ${minPt.y} (x=${minPt.x})</text>
        <text x="477" y="128" text-anchor="middle" font-size="12" font-weight="800" fill="${vertexIn ? '#15803d' : '#c73e3a'}">${vertexIn ? '✓ 頂點 x=1 在範圍內' : '⚠️ 頂點 x=1 在範圍外！'}</text>
        ${stepBadge(step, '❌ 有範圍限制時絕不可只看頂點！若頂點不在黃色範圍內，極值一定發生在左右端點！')}
      ${svgFoot}`;
      formula = `範圍 [${lStart}, ${rEnd}]：最大 ${maxPt.y}（x=${maxPt.x}）、最小 ${minPt.y}（x=${minPt.x}）`;
      explains = [
        '二次函數 a > 0 開口向上（頂點最低）；a < 0 開口向下（頂點最高）。',
        `② 黃色帶是限定範圍 [${lStart}, ${rEnd}]，只有藍色實線有效；拉動左端點觀察極值點如何跳到邊界！`,
        '③ 會考高頻陷阱：題目若給限定範圍，一定要先檢查頂點有沒有掉在範圍裡面，再代端點比大小！',
      ];
    } else if (id === 131) {
      // Flagship upgrade: True continuous 3D perspective cylinder -> flat 2D net unrolling!
      const pct = Math.max(0, Math.min(1, p1 / 100));
      const r = r1(p2), h = 5;
      const rx = 26 + r * 5.2;
      const ry = Math.max(10, rx * (0.32 + 0.68 * pct)); // 3D ellipse -> 2D true circle!
      const bodyW = rx * 2 + pct * (rx * 2 * Math.PI * 0.56 - rx * 2);
      const bodyH = 74;
      const cx = 165, topY = 120 - bodyH / 2, botY = 120 + bodyH / 2;
      const capTopY = topY - pct * ry;
      const capBotY = botY + pct * ry;
      const latArea = r1(2 * r * h), totArea = r1(2 * r * r + 2 * r * h);
      svg = `${svgHead}
        <!-- Cylinder Side Body -->
        <rect x="${cx - bodyW / 2}" y="${topY}" width="${bodyW}" height="${bodyH}" rx="${(1 - pct) * 6}" fill="#fde68a" stroke="#c86b0d" stroke-width="2.5"/>
        <!-- Top Cap transitioning from 3D ellipse to 2D circle -->
        <ellipse cx="${cx}" cy="${capTopY}" rx="${rx}" ry="${ry}" fill="#bfdbfe" stroke="#2563eb" stroke-width="2.5"/>
        <text x="${cx}" y="${capTopY + 5}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1e3a8a">底 πr²</text>
        <!-- Bottom Cap -->
        <ellipse cx="${cx}" cy="${capBotY}" rx="${rx}" ry="${ry}" fill="#bfdbfe" fill-opacity="${0.65 + 0.35 * pct}" stroke="#2563eb" stroke-width="2.5"/>
        <text x="${cx}" y="${capBotY + 5}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1e3a8a">底 πr²</text>
        <text x="${cx}" y="122" text-anchor="middle" font-size="13.5" font-weight="800" fill="#92400e">${pct < 0.25 ? '3D 立體圓柱' : `側面寬 = 2πr = ${r1(2 * r)}π`}</text>
        <text x="${cx}" y="142" text-anchor="middle" font-size="12" font-weight="700" fill="#92400e">高 h = ${h}</text>

        <rect x="334" y="32" width="242" height="184" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <text x="455" y="64" text-anchor="middle" font-size="15.5" font-weight="800" fill="#3b4cc0">圓柱表面積 (展開 ${Math.round(pct * 100)}%)</text>
        <text x="455" y="100" text-anchor="middle" font-size="14" font-weight="700" fill="#2563eb">兩底面積 = 2 × ${r}²π = ${r1(2 * r * r)}π</text>
        <text x="455" y="132" text-anchor="middle" font-size="14" font-weight="700" fill="#c86b0d">側面積 = 2π(${r})(${h}) = ${latArea}π</text>
        <line x1="358" y1="150" x2="552" y2="150" stroke="#cbd5e1" stroke-width="1.5"/>
        <text x="455" y="182" text-anchor="middle" font-size="16" font-weight="800" fill="#15803d">總表面積 = ${totArea}π</text>
        ${stepBadge(step, '❌ 表面積兩大常錯：① 柱體有上下「兩塊底面」別只算一塊！② 側面寬是底圓周長 2πr！')}
      ${svgFoot}`;
      formula = `表面積 = 2×底面積 + 底周長×高 = ${r1(2 * r * r)}π + ${latArea}π = ${totArea}π`;
      explains = [
        '從 0% 的 3D 立體圓柱開始，想像沿著側面垂直剪一刀攤平！',
        '② 拖動展開進度到 100%：上下兩個橢圓翻平成真圓，側面捲開剛好是寬 2πr、高 h 的長方形！',
        '③ 必檢迷思：算柱體表面積最常忘記乘以 2（上下兩個底面），算圓錐則要留意母線 ≠ 垂直高度！',
      ];
    } else if (id === 132) {
      const out = r1(p1);
      const arr = [3, 3, 4, 5, out];
      const mean = arr.reduce((s, v) => s + v, 0) / 5;
      const med = arr[2];
      const toX = (v) => 62 + (v / 52) * 474;
      let dots = '';
      arr.forEach((v, i) => {
        const px = toX(v), py = i === 1 ? 124 : 150;
        if (i === 4) {
          dots += dragHandle(px, py, 'p1', '#c73e3a');
          dots += `<text x="${px}" y="184" text-anchor="middle" font-size="14" font-weight="800" fill="#c73e3a">${v}</text>`;
        } else {
          dots += `<circle cx="${px}" cy="${py}" r="8.5" fill="#3b4cc0"/><text x="${px}" y="${i === 1 ? 108 : 180}" text-anchor="middle" font-size="13" font-weight="800" fill="#141f33">${v}</text>`;
        }
      });
      svg = `${svgHead}
        <text x="300" y="28" text-anchor="middle" font-size="14.5" font-weight="700" fill="#41516b">已排序資料：[ ${arr.join(' , ')} ] ｜ 眾數 = 3</text>
        <line x1="54" y1="150" x2="552" y2="150" stroke="#64748b" stroke-width="2.5"/>
        ${dots}
        <line x1="${toX(med)}" y1="54" x2="${toX(med)}" y2="206" stroke="#15803d" stroke-width="3"/>
        <text x="${toX(med) + 8}" y="68" font-size="14" font-weight="800" fill="#15803d">中位數 = ${med}（穩如泰山！）</text>
        <line x1="${toX(mean)}" y1="84" x2="${toX(mean)}" y2="218" stroke="#c86b0d" stroke-width="3" stroke-dasharray="5 3"/>
        <text x="${Math.min(460, Math.max(140, toX(mean)))}" y="234" text-anchor="middle" font-size="14.5" font-weight="800" fill="#c86b0d">平均數 = ${mean.toFixed(1)}（被極端值拉走！）</text>
        ${stepBadge(step, '❌ 求中位數第一鐵律：務必先「由小到大排序」！偶數筆資料取中間兩數平均！')}
      ${svgFoot}`;
      formula = `平均數 = ${mean.toFixed(1)} ｜ 中位數 = ${med} ｜ 眾數 = 3`;
      explains = [
        '平均數看總和、中位數看排序後正中間、眾數看出現在最多次的數！直接拖曳紅點極端值！',
        `② 把紅點拉到 ${out}：橘色平均數一路狂飆到 ${mean.toFixed(1)}，但綠色中位數線紋風不動停在 4！`,
        '③ 破除迷思：題目給的數字常故意打亂，算中位數前一定要先由小到大排好！',
      ];
    } else if (id === 133) {
      const q2 = Math.round(p1), iqr = Math.round(p2);
      const q1 = Math.max(25, q2 - Math.round(iqr * 0.6)), q3 = Math.min(92, q1 + iqr);
      const minV = Math.max(10, q1 - 15), maxV = Math.min(100, q3 + 12);
      const toX = (v) => 55 + v * 4.9;
      svg = `${svgHead}
        <text x="300" y="34" text-anchor="middle" font-size="15.5" font-weight="800" fill="#15803d">四分位距 IQR = Q3 - Q1 = ${q3} - ${q1} = ${q3 - q1} ｜ 全距 = ${maxV - minV}</text>
        <line x1="55" y1="204" x2="545" y2="204" stroke="#94a3b8" stroke-width="2"/>
        <line x1="${toX(minV)}" y1="126" x2="${toX(q1)}" y2="126" stroke="#141f33" stroke-width="3"/>
        <line x1="${toX(q3)}" y1="126" x2="${toX(maxV)}" y2="126" stroke="#141f33" stroke-width="3"/>
        <line x1="${toX(minV)}" y1="102" x2="${toX(minV)}" y2="150" stroke="#141f33" stroke-width="3"/>
        <line x1="${toX(maxV)}" y1="102" x2="${toX(maxV)}" y2="150" stroke="#141f33" stroke-width="3"/>
        <rect x="${toX(q1)}" y="92" width="${toX(q3) - toX(q1)}" height="68" fill="#eaeefc" stroke="#3b4cc0" stroke-width="3"/>
        <line x1="${toX(q2)}" y1="92" x2="${toX(q2)}" y2="160" stroke="#c86b0d" stroke-width="4"/>
        ${step >= 1 ? `<text x="${(toX(minV) + toX(q1)) / 2}" y="116" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0e7490">25%</text>
        <text x="${(toX(q1) + toX(q2)) / 2}" y="131" text-anchor="middle" font-size="13" font-weight="800" fill="#3b4cc0">25%</text>
        <text x="${(toX(q2) + toX(q3)) / 2}" y="131" text-anchor="middle" font-size="13" font-weight="800" fill="#3b4cc0">25%</text>
        <text x="${(toX(q3) + toX(maxV)) / 2}" y="116" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0e7490">25%</text>` : ''}
        <text x="${toX(minV)}" y="178" text-anchor="middle" font-size="12.5" font-weight="700">Min=${minV}</text>
        <text x="${toX(q1)}" y="178" text-anchor="middle" font-size="12.5" font-weight="800" fill="#3b4cc0">Q1=${q1}</text>
        <text x="${toX(q2)}" y="80" text-anchor="middle" font-size="14" font-weight="800" fill="#c86b0d">Q2=${q2}</text>
        <text x="${toX(q3)}" y="178" text-anchor="middle" font-size="12.5" font-weight="800" fill="#3b4cc0">Q3=${q3}</text>
        <text x="${toX(maxV)}" y="178" text-anchor="middle" font-size="12.5" font-weight="700">Max=${maxV}</text>
        ${stepBadge(step, '❌ 必考陷阱：四個區間「永遠各佔 25% 人數」！盒子較寬只代表分數分散，不是人較多！')}
      ${svgFoot}`;
      formula = `IQR = Q3 - Q1 = ${q3 - q1}（涵蓋中間 50% 人數）｜ 全距 = ${maxV - minV}`;
      explains = [
        '盒狀圖用五個數（Min、Q1、Q2、Q3、Max）把全班排序資料切成 4 等份！',
        '② 觀察標示：四個區間每一段都剛好是 25% 人數；中間箱子寬度 IQR 代表中間 50% 資料的分散程度。',
        '③ 會考頭號送分／陷阱題：問哪一段「人數比較多」？答案是每段都一樣 25%，絕不能看格子寬度猜！',
      ];
    } else if (id === 134) {
      const red = Math.round(p1), white = 6 - red, tot = 6, noRep = Math.round(p2) === 1;
      const tot2 = noRep ? tot - 1 : tot, red2 = noRep ? Math.max(0, red - 1) : red;
      const num = red * red2, den = tot * tot2, g = gcd(num, den);
      svg = `${svgHead}
        <text x="300" y="30" text-anchor="middle" font-size="16" font-weight="800" fill="${noRep ? '#c73e3a' : '#0e7490'}">袋中 ${red} 紅 ${white} 白（共 6 球）｜ ${noRep ? '取後不放回（分母變 5！）' : '取後放回（分母仍是 6）'}</text>
        <circle cx="78" cy="138" r="24" fill="#eaeefc" stroke="#3b4cc0" stroke-width="2.5"/><text x="78" y="143" text-anchor="middle" font-size="14" font-weight="800" fill="#3b4cc0">起點</text>
        <line x1="102" y1="131" x2="238" y2="86" stroke="#c73e3a" stroke-width="3.2" pathLength="1" class="anim-draw"/>
        <line x1="102" y1="145" x2="238" y2="190" stroke="#64748b" stroke-width="2.5"/>
        <rect x="238" y="66" width="96" height="40" rx="10" fill="#fdeceb" stroke="#c73e3a" stroke-width="2"/><text x="286" y="92" text-anchor="middle" font-size="14" font-weight="800" fill="#b91c1c">第1抽紅 ${red}/${tot}</text>
        <rect x="238" y="170" width="96" height="40" rx="10" fill="#f1f5f9" stroke="#64748b" stroke-width="2"/><text x="286" y="196" text-anchor="middle" font-size="14" font-weight="700">第1抽白 ${white}/${tot}</text>
        ${step >= 1 ? `<line x1="334" y1="86" x2="428" y2="72" stroke="#c73e3a" stroke-width="3.2" pathLength="1" class="anim-draw"/>
        <line x1="334" y1="86" x2="428" y2="122" stroke="#64748b" stroke-width="2"/>
        <rect x="428" y="52" width="144" height="40" rx="10" fill="#dcfce7" stroke="#15803d" stroke-width="2.5" class="anim-pop"/><text x="500" y="77" text-anchor="middle" font-size="14" font-weight="800" fill="#15803d">第2抽紅 ${red2}/${tot2}</text>
        <rect x="428" y="102" width="144" height="38" rx="10" fill="#f1f5f9" stroke="#94a3b8"/><text x="500" y="126" text-anchor="middle" font-size="13.5">第2抽白 ${white}/${tot2}</text>` : ''}
        <text x="300" y="232" text-anchor="middle" font-size="15.5" font-weight="800" fill="#3b4cc0">連抽兩紅 = (${red}/${tot}) × (${red2}/${tot2}) = ${num}/${den} ${num > 0 ? `= ${num / g}/${den / g}` : '= 0'}</text>
        ${stepBadge(step, '⚠️ 取後不放回：第二抽總球數少 1、紅球也少 1；若只有 1 紅球則連抽兩紅機率直接是 0！')}
      ${svgFoot}`;
      formula = `連抽 2 紅 = (${red}/${tot}) × (${red2}/${tot2}) = ${num > 0 ? `${num / g}/${den / g}` : '0'}`;
      explains = [
        '樹狀圖把每次抽球的分支展開，沿著同一條路徑把機率「相乘」就能算出事件機率！',
        `② 切換放回／不放回：不放回時第二抽分母變成 ${tot2}、紅球變成 ${red2}，機率完全不同！`,
        '③ 破除迷思：看「僅 1 紅球不放回」情境——第一抽拿走唯一紅球後，第二抽連抽紅球機率為 0！',
      ];
    } else {
      const s = Math.max(1, Math.min(4, Math.round(p1)));
      const isGeo = Math.round(p2) === 1;
      const boxes = isGeo
        ? ['1. 圈條件與標圖', '2. 連輔助線／找相似', '3. 寫清判定依據', '4. 檢驗合理性與單位']
        : ['1. 圈已知與單位', '2. 設未知數 x 列式', '3. 分步求解寫過程', '4. 代回驗算合理性'];
      let flow = '';
      boxes.forEach((b, i) => {
        const active = i + 1 === s, done = i + 1 < s;
        const x = 32 + i * 140;
        flow += `<rect x="${x}" y="72" width="122" height="86" rx="12" fill="${active ? '#3b4cc0' : done ? '#dcfce7' : '#f1f5f9'}" stroke="${active ? '#2d3b9e' : done ? '#15803d' : '#cbd5e1'}" stroke-width="2.5" class="${active ? 'anim-pop' : ''}"/>`;
        flow += `<text x="${x + 61}" y="110" text-anchor="middle" font-size="13.5" font-weight="800" fill="${active ? '#fff' : done ? '#15803d' : '#41516b'}">${b.slice(0, 6)}</text>`;
        flow += `<text x="${x + 61}" y="134" text-anchor="middle" font-size="12.5" font-weight="700" fill="${active ? '#e0e7ff' : '#64748b'}">${b.slice(6)}</text>`;
        if (i < 3) flow += `<text x="${x + 131}" y="122" text-anchor="middle" font-size="18" font-weight="800" fill="#c86b0d">➜</text>`;
      });
      svg = `${svgHead}
        <text x="300" y="38" text-anchor="middle" font-size="16.5" font-weight="800" fill="#3b4cc0">會考非選滿分 4 步驟（${isGeo ? '幾何證明題型' : '生活素養代數題型'}）</text>
        ${flow}
        <rect x="34" y="176" width="532" height="54" rx="12" fill="#fef1e1" stroke="#c86b0d" stroke-width="2" class="anim-pop"/>
        <text x="300" y="208" text-anchor="middle" font-size="14" font-weight="800" fill="#9a3412">第 ${s} 步焦點：${['先標出題目給的每個數字、角度與單位！', isGeo ? '連半徑、作高或平行線，找出 AA 相似或畢氏直角！' : '清楚寫出「設 x 為…」與聯立／二次方程式！', isGeo ? '每步註明理由（如 ∵DE//BC ∴∠ADE=∠B，AA 相似）！' : '完整呈現化簡計算，不要跳步寫神祕答案！', '檢查答案是否正數、整數、符合範圍並寫清單位！'][s - 1]}</text>
        ${stepBadge(step, '★ 滿分 3 分關鍵：會考非選採分層給分，只寫最後答案沒有過程與依據最多拿 1 分！')}
      ${svgFoot}`;
      formula = `第 ${s} 步／共 4 步：${boxes[s - 1]}`;
      explains = [
        '會考非選採 0～3 分評分：有正確策略拿 1 分、過程微瑕拿 2 分、推論完整無誤拿滿分 3 分！',
        '② 切換代數／幾何題型與步驟滑桿，養成考前固定四步驟檢核習慣。',
        '③ 就算最後算錯小數字，只要設未知數、列式與幾何判定依據寫清楚，依然能保住大部分分數！',
      ];
    }

    return { svg, formula, explains };
  }

  // =========================================================================
  // 36 Interactive Hands-On Visual Missions (IDs 100–135)
  // Each mission: { goal, tip, reward, start: [p1, p2], reveal: { p1, p2, step? }, check(p1, p2, step) }
  // =========================================================================
  const MISSIONS = {
    100: {
      goal: '拖曳點 A 與點 B，讓兩點成為「相反數（對稱原點 0）」且相距剛好 6 單位！',
      tip: '相反數相加等於 0，相距 6 單位代表一邊在 -3、另一邊在 +3！',
      reward: '太棒了！(-3) 與 (+3) 到原點距離相等且和為 0，是標準相反數！',
      start: [-5, 1], reveal: { p1: -3, p2: 3, step: 1 },
      check(p1, p2) {
        const sumErr = Math.abs(p1 + p2);
        const distErr = Math.abs(Math.abs(p1 - p2) - 6);
        const ok = sumErr < 0.05 && distErr < 0.05;
        const progress = ok ? 100 : Math.max(10, Math.round(100 - sumErr * 10 - distErr * 12));
        const hint = ok ? '🎉 達標！兩點對稱原點且相距 6 單位！' : `目前 A+B = ${(p1 + p2).toFixed(1)}、相距 ${Math.abs(p1 - p2).toFixed(1)}（目標：和為 0 且相距 6）`;
        return { ok, progress, hint };
      },
    },
    101: {
      goal: '拖曳點 a 與點 b，讓兩點距離 |a - b| = 6，且兩點中點剛好落在 1！',
      tip: '從中點 1 往左走 3 格到 -2、往右走 3 格到 4！',
      reward: '完美！這正是解 |x - 1| = 3 的幾何意義：x = -2 或 x = 4！',
      start: [-4, 0], reveal: { p1: -2, p2: 4, step: 1 },
      check(p1, p2) {
        const dist = Math.abs(p1 - p2), mid = (p1 + p2) / 2;
        const ok = Math.abs(dist - 6) < 0.05 && Math.abs(mid - 1) < 0.05;
        const progress = ok ? 100 : Math.max(10, Math.round(100 - Math.abs(dist - 6) * 12 - Math.abs(mid - 1) * 18));
        const hint = ok ? '🎉 達標！中點 1 左右各 3 格就是 -2 與 4！' : `目前距離 = ${dist.toFixed(1)}、中點 = ${mid.toFixed(1)}（目標：距離 6、中點 1）`;
        return { ok, progress, hint };
      },
    },
    102: {
      goal: '調整底數 n 與次方 k，讓有括號 (-n)^k 變正數，且與 -n^k 剛好相差 162！',
      tip: '要讓 (-n)^k 變正數，次方 k 必須是偶數；試試 n = 3、k = 4（81 與 -81 相差 162）！',
      reward: '成功！(-3)⁴ = +81，但 -3⁴ = -81，有沒有括號差了整整 162！',
      start: [2, 3], reveal: { p1: 3, p2: 4, step: 2 },
      check(p1, p2) {
        const n = Math.round(p1), k = Math.round(p2);
        const a = Math.pow(-n, k), b = -Math.pow(n, k), diff = a - b;
        const ok = a > 0 && diff === 162;
        const progress = ok ? 100 : k % 2 !== 0 ? 25 : Math.min(90, Math.max(35, Math.round(100 - Math.abs(diff - 162) * 0.4)));
        const hint = ok ? '🎉 達標！(-3)⁴ = +81 與 -3⁴ = -81 相差 162！' : k % 2 !== 0 ? `目前 k=${k} 是奇數（兩者同負），先把次方調成偶數！` : `目前相差 ${diff}（目標相差 162，試調大底數或次方！）`;
        return { ok, progress, hint };
      },
    },
    103: {
      goal: '調整兩不同數 A ≠ B，讓文氏圖綠色交集乘積（最大公因數）剛好等於 12！',
      tip: '讓 A 和 B 都是 12 的倍數，但不要同時被 24 整除（例如 24 與 36，或 36 與 48）！',
      reward: '破關！共同質因數取較小次方相乘 2² × 3 = 12！',
      start: [18, 54], reveal: { p1: 36, p2: 48, step: 1 },
      check(p1, p2) {
        const A = Math.round(p1), B = Math.round(p2), g = gcd(A, B);
        const ok = A !== B && g === 12;
        const progress = ok ? 100 : A === B ? 35 : Math.max(15, Math.round(100 - Math.abs(g - 12) * 3));
        const hint = ok ? `🎉 達標！(${A}, ${B}) 的最大公因數正好是 12！` : A === B ? '請讓 A 和 B 是兩個不同的數！' : `目前最大公因數 = ${g}（目標 = 12）`;
        return { ok, progress, hint };
      },
    },
    104: {
      goal: '調整左邊係數 a 與目標解 x，配出一條常數項為 29 的天平方程式（ax + 5 = 29）！',
      tip: 'ax + 5 = 29 代表 a × x = 24（試試 a=3, x=8 或 a=4, x=6）！',
      reward: '破關！等量減去 5 得 24，再同除以 a 就能解出 x！',
      start: [2, 3], reveal: { p1: 3, p2: 8, step: 1 },
      check(p1, p2) {
        const a = Math.round(p1), x = Math.round(p2), c = a * x + 5;
        const ok = c === 29;
        const progress = ok ? 100 : Math.max(12, Math.round(100 - Math.abs(c - 29) * 3.5));
        const hint = ok ? `🎉 達標！${a}x + 5 = 29，解出 x = ${x}！` : `目前右邊常數 c = ${c}（目標 c = 29，需讓 a×x = 24）`;
        return { ok, progress, hint };
      },
    },
    105: {
      goal: '觸發「負數變號」！調整係數 a 與常數 c，讓最終解剛好變成 x ≥ -3！',
      tip: '要變號成 ≥，係數 a 必須是負數；再讓 c ÷ a = -3（例如 a = -2、c = 6）！',
      reward: '漂亮！同除以負數 -2，不等號立刻從 ≤ 反轉成 ≥！',
      start: [2, 4], reveal: { p1: -2, p2: 6, step: 2 },
      check(p1, p2) {
        const a = Math.round(p1) === 0 ? -2 : Math.round(p1), c = Math.round(p2);
        const bound = c / a;
        const ok = a < 0 && Math.abs(bound + 3) < 0.05;
        const progress = ok ? 100 : a > 0 ? 25 : Math.max(45, Math.round(100 - Math.abs(bound + 3) * 14));
        const hint = ok ? `🎉 達標！${a}x ≤ ${c} 同除負數變號得 x ≥ -3！` : a > 0 ? '目前係數 a 是正數（未變號），先把 a 調到負數！' : `已變號成 ≥！目前邊界 = ${bound.toFixed(1)}（目標 = -3）`;
        return { ok, progress, hint };
      },
    },
    106: {
      goal: '調整式②係數 m 與交點 x₀，讓兩條直線「唯一交於點 (4, 2)」（不可重合）！',
      tip: '把交點 x₀ 調到 4，且確保 m ≠ 2（m=2 會使兩線重合）！',
      reward: '成功！代數消去法算出的 (4, 2) 正好就是右側兩直線交點！',
      start: [2, 2], reveal: { p1: 1, p2: 4, step: 1 },
      check(p1, p2) {
        const m = Math.round(p1), x0 = Math.round(p2);
        const ok = m !== 2 && x0 === 4;
        const progress = ok ? 100 : (m !== 2 ? 45 : 15) + Math.max(0, 45 - Math.abs(x0 - 4) * 18);
        const hint = ok ? '🎉 達標！唯一交點正是 (4, 2)！' : m === 2 ? '⚠️ m = 2 時兩線重合！請把 m 改為其他值，並將 x₀ 調到 4！' : `目前交點 (${x0}, ${6 - x0})（目標：(4, 2)）`;
        return { ok, progress, hint };
      },
    },
    107: {
      goal: '直接拖曳藍點 P 進「第三象限 (-, -)」，並讓它到 x 軸的距離剛好等於 3！',
      tip: '第三象限在左下角（x < 0、y < 0），到 x 軸距離看 |y|，所以把 y 拖到 -3！',
      reward: '破關！到 x 軸的垂直距離永遠看 |y| 坐標，在第三象限就是 y = -3！',
      start: [3, 3], reveal: { p1: -2, p2: -3, step: 1 },
      check(p1, p2) {
        const inQ3 = p1 < 0 && p2 < 0;
        const ok = inQ3 && Math.abs(p2 + 3) < 0.05;
        const progress = ok ? 100 : (inQ3 ? 55 : 20) + Math.max(0, Math.round(40 - Math.abs(p2 + 3) * 8));
        const hint = ok ? `🎉 達標！P(${p1}, ${p2}) 在第三象限且到 x 軸距離 = 3！` : !inQ3 ? '請先把藍點 P 拖進左下角的第三象限（x<0, y<0）！' : `已在第三象限！目前到 x 軸距離 = ${Math.abs(p2)}（目標 = 3）`;
        return { ok, progress, hint };
      },
    },
    108: {
      goal: '調整斜率 m 與截距 b，讓藍線 L1 與青線 L2 (y = -x + 3)「平行且無解」！',
      tip: '平行代表斜率相同（調成 m = -1），無解代表不能重合（截距 b ≠ 3）！',
      reward: '完美！兩直線斜率相等但截距不同，永遠不相交，聯立方程式無解！',
      start: [2, -1], reveal: { p1: -1, p2: 0, step: 2 },
      check(p1, p2) {
        const slopeOk = Math.abs(p1 + 1) < 0.05;
        const notSame = Math.abs(p2 - 3) > 0.1;
        const ok = slopeOk && notSame;
        const progress = ok ? 100 : slopeOk ? 70 : Math.max(15, Math.round(90 - Math.abs(p1 + 1) * 22));
        const hint = ok ? '🎉 達標！m = -1 且 b ≠ 3，兩線平行永遠無交點（無解）！' : slopeOk ? '現在兩線重合（無限多解），請把截距 b 移開 3！' : `目前斜率 m = ${p1}（目標：與 L2 相同斜率 m = -1）`;
        return { ok, progress, hint };
      },
    },
    109: {
      goal: '保持前項為 2（x:y = 2:3），調整倍率 r，讓連比的實際值中 y 剛好等於 36！',
      tip: '連比通分後 y 佔 12 份（8:12:15），要讓 12r = 36，需設倍率 r = 3！',
      reward: '破關！設參數 r = 3 後得到實際值 (24, 36, 45)，比值不變但實際量放大 3 倍！',
      start: [1, 3], reveal: { p1: 3, p2: 2, step: 1 },
      check(p1, p2) {
        const r = Math.round(p1), a = Math.round(p2), actualY = 12 * r;
        const ok = a === 2 && actualY === 36;
        const progress = ok ? 100 : (a === 2 ? 40 : 15) + Math.max(0, 50 - Math.abs(actualY - 36) * 2);
        const hint = ok ? '🎉 達標！r = 3 時實際值 (24, 36, 45)，y 正好 36！' : a !== 2 ? `請先把前項調回 2（目前 ${a}）！` : `目前實際值 y = ${actualY}（目標 y = 36）`;
        return { ok, progress, hint };
      },
    },
    110: {
      goal: '調整比例常數 k（k > 1）與 x，讓左圖正比函數 y = kx 剛好算出 y = 15！',
      tip: '找兩數相乘為 15（例如 k = 3、x = 5，或 k = 5、x = 3）！',
      reward: '達標！正比 y / x 永遠固定等於常數 k，圖形必通過原點！',
      start: [2, 2], reveal: { p1: 3, p2: 5, step: 1 },
      check(p1, p2) {
        const yDir = +(p1 * p2).toFixed(1);
        const ok = p1 > 1 && Math.abs(yDir - 15) < 0.05;
        const progress = ok ? 100 : Math.max(15, Math.round(100 - Math.abs(yDir - 15) * 6));
        const hint = ok ? `🎉 達標！k=${p1}, x=${p2} ⇒ y = ${yDir}！` : `目前正比 y = ${yDir}（目標 y = 15，且 k > 1）`;
        return { ok, progress, hint };
      },
    },
    111: {
      goal: '調整左柱與右柱高度，讓總積木剛好 6 塊，且右視圖看到的輪廓最高為 4 層！',
      tip: '兩柱相加 = 6，且其中一柱是 4 層（4 與 2，或 2 與 4）！',
      reward: '成功！右視圖會被較高的 4 層柱子擋住，所以輪廓只顯示 4 層！',
      start: [3, 3], reveal: { p1: 4, p2: 2, step: 1 },
      check(p1, p2) {
        const hL = Math.round(p1), hR = Math.round(p2);
        const tot = hL + hR, mx = Math.max(hL, hR);
        const ok = tot === 6 && mx === 4;
        const progress = ok ? 100 : (mx === 4 ? 50 : 20) + Math.max(0, 40 - Math.abs(tot - 6) * 15);
        const hint = ok ? `🎉 達標！總數 ${tot} 塊、右視圖最高 ${mx} 層！` : `目前總數 ${tot} 塊、右視圖最高 ${mx} 層（目標：總數 6、最高 4）`;
        return { ok, progress, hint };
      },
    },
    112: {
      goal: '調整邊長 a 與 b，讓 (a + b)² 總面積為 49，且兩塊黃色 2ab 面積總和為 24！',
      tip: 'a + b = 7 且 a × b = 12（試試 a = 4, b = 3 或 a = 3, b = 4）！',
      reward: '完美！49 = 16 + 24 + 9，親眼見證兩塊長方形 2ab = 24 缺一不可！',
      start: [5, 1], reveal: { p1: 4, p2: 3, step: 1 },
      check(p1, p2) {
        const totSq = Math.pow(p1 + p2, 2), twoAb = 2 * p1 * p2;
        const ok = Math.abs(totSq - 49) < 0.1 && Math.abs(twoAb - 24) < 0.1;
        const progress = ok ? 100 : Math.max(15, Math.round(100 - Math.abs(totSq - 49) * 1.5 - Math.abs(twoAb - 24) * 2));
        const hint = ok ? '🎉 達標！總面積 49、2ab = 24，四塊拼圖完美吻合！' : `目前總面積 = ${totSq.toFixed(1)}、2ab = ${twoAb.toFixed(1)}（目標：49 與 24）`;
        return { ok, progress, hint };
      },
    },
    113: {
      goal: '調整 x² 係數與常數項，讓多項式的分離係數剛好變成 [1, 4, 0, -2]！',
      tip: '對齊欄位：x² 係數調到 4、常數項調到 -2，缺項 x¹ 自動補 0！',
      reward: '破關！降冪排列加上缺項補 0，做多項式除法就絕不會對錯欄！',
      start: [2, 3], reveal: { p1: 4, p2: -2, step: 1 },
      check(p1, p2) {
        const c2 = Math.round(p1), c0 = Math.round(p2);
        const ok = c2 === 4 && c0 === -2;
        const progress = ok ? 100 : Math.max(15, Math.round(100 - Math.abs(c2 - 4) * 15 - Math.abs(c0 + 2) * 10));
        const hint = ok ? '🎉 達標！分離係數正確對齊為 [1, 4, 0, -2]！' : `目前分離係數 [1, ${c2}, 0, ${c0}]（目標：[1, 4, 0, -2]）`;
        return { ok, progress, hint };
      },
    },
    114: {
      goal: '調整正方形面積 S，找出唯一讓邊長 √S 剛好落在 3.1 ≤ √S ≤ 3.2 的整數面積！',
      tip: '算一下 3.1² = 9.61、3.2² = 10.24，夾在中間的整數 S 就是 10！',
      reward: '太厲害了！9.61 ≤ 10 ≤ 10.24，這就是十分逼近法的核心夾擠原理！',
      start: [5, 1], reveal: { p1: 10, p2: 1, step: 1 },
      check(p1) {
        const S = Math.round(p1), r = Math.sqrt(S);
        const ok = r >= 3.1 && r <= 3.2;
        const progress = ok ? 100 : Math.max(15, Math.round(100 - Math.abs(S - 10) * 8));
        const hint = ok ? `🎉 達標！S = ${S} 時 √${S} ≈ ${r.toFixed(3)}，正好落在 3.1～3.2 之間！` : `目前 √${S} ≈ ${r.toFixed(2)}（目標落在 3.1～3.2 之間）`;
        return { ok, progress, hint };
      },
    },
    115: {
      goal: '調整兩股 a 與 b，拼出一個斜邊 c 剛好是整數 10（斜邊面積 c² = 100）的直角三角形！',
      tip: '想想經典畢氏數 (3, 4, 5) 放大 2 倍：a = 6、b = 8（或 8 與 6）！',
      reward: '破關！6² + 8² = 36 + 64 = 100 = 10²，三正方形面積完美相等！',
      start: [3, 4], reveal: { p1: 6, p2: 8, step: 1 },
      check(p1, p2) {
        const cSq = p1 * p1 + p2 * p2;
        const ok = Math.abs(cSq - 100) < 0.2;
        const progress = ok ? 100 : Math.max(15, Math.round(100 - Math.abs(cSq - 100) * 1.1));
        const hint = ok ? `🎉 達標！${p1}² + ${p2}² = 100 ⇒ 斜邊 c = 10！` : `目前斜邊 c² = ${cSq.toFixed(1)}（目標 c² = 100，即斜邊 10）`;
        return { ok, progress, hint };
      },
    },
    116: {
      goal: '調整 p 與 q，用十字交乘湊出多項式 x² + 1x - 12！',
      tip: '找兩個數相乘 = -12、相加 = +1（試試 +4 與 -3）！',
      reward: '漂亮！(x + 4)(x - 3) 交叉相加 +4x - 3x = +1x、相乘 = -12！',
      start: [2, 3], reveal: { p1: 4, p2: -3, step: 1 },
      check(p1, p2) {
        const p = Math.round(p1), q = Math.round(p2), sum = p + q, prod = p * q;
        const ok = sum === 1 && prod === -12;
        const progress = ok ? 100 : Math.max(15, Math.round(100 - Math.abs(sum - 1) * 10 - Math.abs(prod + 12) * 2.5));
        const hint = ok ? `🎉 達標！x² + x - 12 = (x + ${Math.max(p, q)})(x ${Math.min(p, q)})！` : `目前交叉和 = ${sum}x、尾項積 = ${prod}（目標：+1x 與 -12）`;
        return { ok, progress, hint };
      },
    },
    117: {
      goal: '調整一次項 b 與常數項 c，讓拋物線「剛好與 x 軸相切 1 點」（判別式 D = 0 重根）！',
      tip: '讓 b² - 4c = 0（例如 b = -4、c = 4，或 b = 2、c = 1，或 b = 0、c = 0）！',
      reward: '破關！當判別式 D = b² - 4ac = 0 時，拋物線頂點剛好輕觸 x 軸形成重根！',
      start: [-4, 1], reveal: { p1: -4, p2: 4, step: 1 },
      check(p1, p2) {
        const D = +(p1 * p1 - 4 * p2).toFixed(2);
        const ok = Math.abs(D) <= 0.05;
        const progress = ok ? 100 : Math.max(12, Math.round(100 - Math.min(85, Math.abs(D) * 5)));
        const hint = ok ? '🎉 達標！判別式 D = 0，拋物線剛好與 x 軸相切於 1 點（重根）！' : `目前判別式 D = ${D}（${D > 0 ? '交 2 點，試把 c 調大' : '浮空無交點，試把 c 調小'}，目標 D = 0）`;
        return { ok, progress, hint };
      },
    },
    118: {
      goal: '調整首項 a₁ 與公差 d（d ≥ 2），讓等差級數前 5 項總和 S₅ 剛好等於 50！',
      tip: 'S₅ = 5 × 中間項 a₃ = 50 ⇒ a₁ + 2d = 10（例如 a₁=2, d=4 或 a₁=4, d=3）！',
      reward: '成功！等差級數總和＝項數 × 中間項，a₁ + 2d = 10 就能精準湊出 50！',
      start: [1, 1], reveal: { p1: 2, p2: 4, step: 1 },
      check(p1, p2) {
        const a1 = Math.round(p1), d = Math.round(p2), S5 = 5 * (a1 + 2 * d);
        const ok = d >= 2 && S5 === 50;
        const progress = ok ? 100 : Math.max(15, Math.round(100 - Math.abs(S5 - 50) * 2.5));
        const hint = ok ? `🎉 達標！a₁=${a1}, d=${d} 時前 5 項總和 S₅ = 50！` : `目前總和 S₅ = ${S5}（目標 S₅ = 50 且公差 d ≥ 2）`;
        return { ok, progress, hint };
      },
    },
    119: {
      goal: '調整首項 a₁ 與公比 r，做出一個「正負交錯」且第 4 項 a₄ = -16 的等比數列！',
      tip: '要正負交錯，公比 r 必須是負數！試試 a₁ = 2、r = -2（2, -4, 8, -16）！',
      reward: '漂亮！負公比會讓等比數列一正一負交錯跳動，a₄ = 2 × (-2)³ = -16！',
      start: [1, 2], reveal: { p1: 2, p2: -2, step: 2 },
      check(p1, p2) {
        const a1 = Math.round(p1), r = Math.round(p2) === 0 ? 2 : Math.round(p2);
        const a4 = a1 * Math.pow(r, 3);
        const ok = r < 0 && a4 === -16;
        const progress = ok ? 100 : r > 0 ? 25 : Math.max(45, Math.round(100 - Math.abs(a4 + 16) * 2));
        const hint = ok ? '🎉 達標！a₁=2, r=-2 正負交錯且 a₄ = -16！' : r > 0 ? '目前公比為正，請先調成負公比觀察正負交錯！' : `目前 a₄ = ${a4}（目標 a₄ = -16）`;
        return { ok, progress, hint };
      },
    },
    120: {
      goal: '調整斜率 a 與常數 b，做出一條通過 (0, 3) 的水平「常數函數」！',
      tip: '水平線代表不管 x 是多少 y 都固定，所以斜率 a = 0、常數 b = 3！',
      reward: '破關！常數函數 f(x) = 3 是多對一的水平線，每一條鉛垂線都只交 1 點，是合法函數！',
      start: [2, -1], reveal: { p1: 0, p2: 3, step: 0 },
      check(p1, p2) {
        const ok = Math.abs(p1) < 0.05 && Math.abs(p2 - 3) < 0.05;
        const progress = ok ? 100 : Math.max(15, Math.round(100 - Math.abs(p1) * 20 - Math.abs(p2 - 3) * 12));
        const hint = ok ? '🎉 達標！f(x) = 3 是通過 (0, 3) 的常數函數！' : `目前 f(x) 斜率 a=${p1}、截距 b=${p2}（目標：a=0, b=3）`;
        return { ok, progress, hint };
      },
    },
    121: {
      goal: '把擺動滑桿從銳角 B₁(0) 完整擺到鈍角反例 B₂(1)，親眼驗證為何 SSA 不能證明全等！',
      tip: '拉動第 2 條滑桿「擺動切換」到最右邊 1，看橘色邊畫出第二個截然不同的三角形！',
      reward: '成功！相同的 ∠A 與兩邊長竟可擺出銳角與鈍角兩種三角形，所以 SSA 不保證全等！',
      start: [35, 0], reveal: { p1: 35, p2: 1, step: 2 },
      check(p1, p2) {
        const ok = p2 >= 0.95;
        const progress = ok ? 100 : Math.max(10, Math.round(p2 * 95));
        const hint = ok ? '🎉 達標！橘色邊成功擺到鈍角解 B₂，證明 SSA 不全等！' : `目前擺動進度 ${Math.round(p2 * 100)}%（拉到 1 讓橘邊落到紅點 B₂！）`;
        return { ok, progress, hint };
      },
    },
    122: {
      goal: '切到「同側內角 (模式 2)」並拖曳旋轉截線，讓一對同側內角「剛好相等（各 90°）」！',
      tip: '同側內角相加固定 180°，只有當截線垂直（θ = 90°）時兩角才會相等！',
      reward: '破關！90° + 90° = 180°，只有在垂直相交時，同側內角才會同時滿足互補又相等！',
      start: [55, 0], reveal: { p1: 90, p2: 2, step: 2 },
      check(p1, p2) {
        const th = Math.round(p1), mode = Math.round(p2);
        const ok = mode === 2 && Math.abs(th - 90) <= 2;
        const progress = ok ? 100 : (mode === 2 ? 40 : 10) + Math.max(0, 55 - Math.abs(th - 90));
        const hint = ok ? '🎉 達標！θ = 90° 時同側內角皆為 90°，互補且相等！' : mode !== 2 ? '請先把高亮模式調到 2（同側內角）！' : `目前截角 ${th}° 與 ${180 - th}°（拖到 90° 讓兩角相等！）`;
        return { ok, progress, hint };
      },
    },
    123: {
      goal: '切換四邊形種類，找出唯一對角線「互相垂直且平分，但不一定等長」的四邊形！',
      tip: '逐一檢驗右側對角線三問：平分 ✓、等長 ✗、垂直 ✓ 是哪一個圖形？',
      reward: '答對了！正是「菱形」——對角線互相垂直平分但不必等長！',
      start: [0, 1], reveal: { p1: 2, p2: 1, step: 1 },
      check(p1) {
        const idx = Math.round(p1);
        const ok = idx === 2;
        const progress = ok ? 100 : idx === 3 ? 65 : 25;
        const hint = ok ? '🎉 達標！菱形對角線互相垂直平分、不一定等長！' : `目前是「${QUAD_NAMES[idx]}」，再檢查看看右側三項條件！`;
        return { ok, progress, hint };
      },
    },
    124: {
      goal: '調整上段 AD 與下段 DB，做出「三角形中點連線」使中段 DE 剛好等於底邊一半 7.5！',
      tip: 'DE 要等於 BC 的一半，代表上比全 AD : AB = 1 : 2，也就是 AD = DB！',
      reward: '破關！當 D、E 分別為兩邊中點（AD = DB），中點連線 DE 必平行底邊且等於 ½ BC！',
      start: [6, 3], reveal: { p1: 5, p2: 5, step: 1 },
      check(p1, p2) {
        const de = (15 * p1) / (p1 + p2);
        const ok = Math.abs(de - 7.5) < 0.08;
        const progress = ok ? 100 : Math.max(15, Math.round(100 - Math.abs(de - 7.5) * 18));
        const hint = ok ? `🎉 達標！AD = DB = ${p1}，中點連線 DE = 7.5 = ½ BC！` : `目前 DE = ${de.toFixed(2)}（目標 DE = 7.5，讓 AD 等於 DB！）`;
        return { ok, progress, hint };
      },
    },
    125: {
      goal: '調整相似倍率 k，讓右側放大後的三角形剛好鋪滿「9 塊」相同的小三角形！',
      tip: '面積比＝邊長比的平方 k²，要鋪滿 9 塊小三角形，邊長倍率 k = 3！',
      reward: '漂亮！邊長放大 3 倍時，面積放大 3² = 9 倍，親眼數出整整 9 塊！',
      start: [1.5, 1], reveal: { p1: 3, p2: 1, step: 1 },
      check(p1) {
        const k2 = +(p1 * p1).toFixed(2);
        const ok = Math.abs(p1 - 3) < 0.05;
        const progress = ok ? 100 : Math.max(15, Math.round(100 - Math.abs(p1 - 3) * 35));
        const hint = ok ? '🎉 達標！倍率 k = 3 時面積剛好鋪滿 9 塊（1 : 9）！' : `目前倍率 k = ${p1}，面積比 = 1 : ${k2}（目標：1 : 9）`;
        return { ok, progress, hint };
      },
    },
    126: {
      goal: '調整半徑 r 與弦心距 d，做出一條「全弦長剛好等於 16」的弦！',
      tip: '全弦 16 代表半弦長 = 8！找畢氏數 (6, 8, 10) ⇒ 設 r = 10、d = 6！',
      reward: '破關！半徑 10、弦心距 6 算出半弦 8，乘以 2 就是全弦長 16！',
      start: [12, 8], reveal: { p1: 10, p2: 6, step: 1 },
      check(p1, p2) {
        const r = Math.round(p1), d = Math.min(r - 1, Math.round(p2));
        const full = 2 * Math.sqrt(r * r - d * d);
        const ok = Math.abs(full - 16) < 0.15;
        const progress = ok ? 100 : Math.max(15, Math.round(100 - Math.abs(full - 16) * 8));
        const hint = ok ? `🎉 達標！r=${r}, d=${d} ⇒ 半弦 8 ⇒ 全弦長剛好 16！` : `目前全弦長 = ${full.toFixed(2)}（目標全弦長 = 16）`;
        return { ok, progress, hint };
      },
    },
    127: {
      goal: '做出「半圓圓周角 90°」，並把藍點 P 拖曳到右側（≥ 300°）驗證直角完全不變！',
      tip: '先把「弧 AB 度數」拉滿到 180°（半圓），再直接沿圓周把藍點 P 拖到右側！',
      reward: '破關！直徑所對的圓周角無論頂點 P 滑到哪裡，永遠都是 90°！',
      start: [100, 240], reveal: { p1: 180, p2: 310, step: 2 },
      check(p1, p2) {
        const arcOk = Math.round(p1) === 180;
        const pOk = p2 >= 295;
        const ok = arcOk && pOk;
        const progress = ok ? 100 : (arcOk ? 55 : Math.round((p1 / 180) * 45)) + (pOk ? 40 : Math.max(0, Math.round(((p2 - 210) / 90) * 35)));
        const hint = ok ? '🎉 達標！半圓 180° 所對圓周角恆為 90°，拖動 P 依然不變！' : !arcOk ? `目前弧 AB = ${Math.round(p1)}°（先把弧度調到 180° 半圓！）` : '已是 90° 直角！請再把藍點 P 往右拖動驗證度數不變！';
        return { ok, progress, hint };
      },
    },
    128: {
      goal: '直接拖曳橘色頂點 A，做出一個「鈍角三角形」，讓外心 O 跑出三角形外部！',
      tip: '把橘色頂點 A 往左或往右大幅拖拉（或把高度壓低），盯緊青色的外心 O 滑出外面！',
      reward: '震撼吧！在鈍角三角形裡，只有外心 O 會跑到外部，內心 I 與重心 G 永遠留在內部！',
      start: [0, 120], reveal: { p1: 90, p2: 65, step: 2 },
      check(p1, p2) {
        const Ax = 185 + p1 * 1.05, Ay = 186 - p2 * 0.85, Bx = 104, By = 186, Cx = 266, Cy = 186;
        const a2 = (Bx - Cx) ** 2 + (By - Cy) ** 2;
        const b2 = (Ax - Cx) ** 2 + (Ay - Cy) ** 2;
        const c2 = (Ax - Bx) ** 2 + (Ay - By) ** 2;
        const maxSq = Math.max(a2, b2, c2), otherSum = a2 + b2 + c2 - maxSq;
        const diff = maxSq - otherSum;
        const ok = diff > 420;
        const progress = ok ? 100 : Math.max(15, Math.min(92, Math.round(50 + (diff / 420) * 45)));
        const hint = ok ? '🎉 達標！成功變成鈍角三角形，外心 O 已跑出三角形外部！' : '目前還是銳角或直角三角形，試著把頂點 A 往左／右拉更斜或壓更低！';
        return { ok, progress, hint };
      },
    },
    129: {
      goal: '直接拖曳拋物線橘色頂點，把圖形搬到對應公式 y = a(x + 2)² - 1 的正確位置！',
      tip: '口訣「左加右減」：括號內是 (x + 2) 代表 h = -2（左移 2）、尾巴 -1 代表 k = -1！',
      reward: '破關！讓 (x + 2) 等於 0 的是 x = -2，所以頂點在 (-2, -1)！',
      start: [2, 2], reveal: { p1: -2, p2: -1, step: 2 },
      check(p1, p2) {
        const dist = Math.hypot(p1 + 2, p2 + 1);
        const ok = dist < 0.15;
        const progress = ok ? 100 : Math.max(12, Math.round(100 - dist * 16));
        const hint = ok ? '🎉 達標！頂點 (-2, -1) 正好對應 y = a(x + 2)² - 1！' : `目前頂點 (${p1}, ${p2})（目標：對應 (x + 2)² - 1 的頂點！）`;
        return { ok, progress, hint };
      },
    },
    130: {
      goal: '保持開口向上 (a > 0)，向右移動「範圍左端點 L」，讓頂點 x = 1 掉出限定範圍外！',
      tip: '把第 2 條滑桿「範圍左端點 L」拉到 1.5 以上，觀察最小值從頂點改跳到左端點！',
      reward: '成功！限定範圍若不含頂點，一定要代左右端點才能找到真正的極值！',
      start: [1, 0], reveal: { p1: 1, p2: 2, step: 2 },
      check(p1, p2) {
        const ok = p1 > 0 && p2 >= 1.5;
        const progress = ok ? 100 : (p1 > 0 ? 35 : 10) + Math.min(60, Math.round((p2 / 1.5) * 60));
        const hint = ok ? `🎉 達標！頂點 x=1 已掉出 [${p2}, ${(p2 + 2.5).toFixed(1)}] 外，最小值改由左端點決定！` : p1 <= 0 ? '請保持開口向上（a > 0）！' : `頂點還在範圍內（目前左端點 L = ${p2}，請再往右拉超過 1！）`;
        return { ok, progress, hint };
      },
    },
    131: {
      goal: '把 3D 圓柱完全展開至 100%，並調整半徑 r 使「總表面積剛好等於 72π」！',
      tip: '總表面積 = 2r²π + 10rπ = 72π ⇒ 當半徑 r = 4 時，32π + 40π = 72π！',
      reward: '破關！展開成 2D 圖後，兩塊底圓 32π 加側面長方形 40π 正好 72π！',
      start: [20, 2], reveal: { p1: 100, p2: 4, step: 2 },
      check(p1, p2) {
        const tot = 2 * p2 * p2 + 10 * p2;
        const pctOk = p1 >= 98;
        const areaOk = Math.abs(tot - 72) < 0.2;
        const ok = pctOk && areaOk;
        const progress = ok ? 100 : Math.round((p1 / 100) * 45) + Math.max(0, Math.round(50 - Math.abs(tot - 72) * 1.2));
        const hint = ok ? '🎉 達標！100% 攤平展開且 r = 4，總表面積剛好 72π！' : !pctOk ? `請先把展開進度拉到 100%（目前 ${Math.round(p1)}%）！` : `已完全展開！目前總表面積 = ${tot.toFixed(0)}π（目標 72π）`;
        return { ok, progress, hint };
      },
    },
    132: {
      goal: '直接拖曳紅色極端值點往右拉，讓平均數突破 12.0，親眼見證中位數仍死守 4！',
      tip: '一直把紅點往右拉到 45 以上，盯緊橘色平均數線與綠色中位數線的對比！',
      reward: '破關！極端值把平均數拉爆到 12 以上，但中位數絲毫不受影響穩停在 4！',
      start: [8, 0], reveal: { p1: 48, p2: 0, step: 2 },
      check(p1) {
        const mean = (3 + 3 + 4 + 5 + p1) / 5;
        const ok = mean >= 12;
        const progress = ok ? 100 : Math.max(10, Math.min(95, Math.round(((mean - 4) / 8) * 95)));
        const hint = ok ? `🎉 達標！平均數衝上 ${mean.toFixed(1)}，而中位數紋風不動維持 4！` : `目前平均數 = ${mean.toFixed(1)}（繼續把紅點往右拖到平均 ≥ 12.0！）`;
        return { ok, progress, hint };
      },
    },
    133: {
      goal: '調整中位數 Q2 與箱寬 IQR，造出「中位數 Q2 = 70 且四分位距 IQR = 30」的盒狀圖！',
      tip: '把第 1 條滑桿調到 70，第 2 條箱寬調到 30（注意四段永遠各佔 25% 人數）！',
      reward: '成功！Q2 = 70 且 IQR = Q3 - Q1 = 30，中間 50% 分數跨越 30 分！',
      start: [56, 14], reveal: { p1: 70, p2: 30, step: 1 },
      check(p1, p2) {
        const q2 = Math.round(p1), iqr = Math.round(p2);
        const q1 = Math.max(25, q2 - Math.round(iqr * 0.6)), q3 = Math.min(92, q1 + iqr);
        const realIqr = q3 - q1;
        const ok = q2 === 70 && realIqr === 30;
        const progress = ok ? 100 : Math.max(15, Math.round(100 - Math.abs(q2 - 70) * 2.5 - Math.abs(realIqr - 30) * 2.5));
        const hint = ok ? '🎉 達標！Q2 = 70 且四分位距 IQR = 30！' : `目前 Q2 = ${q2}、IQR = ${realIqr}（目標：Q2 = 70、IQR = 30）`;
        return { ok, progress, hint };
      },
    },
    134: {
      goal: '切到「取後不放回 (1)」並調整紅球數，讓連抽兩顆紅球的機率剛好變為 0！',
      tip: '袋裡只有 1 顆紅球且取後不放回時，第二抽根本沒有紅球可抽，機率＝0！',
      reward: '破關！不放回時第二抽紅球數歸零（1/6 × 0/5 = 0），這就是條件變化的威力！',
      start: [4, 0], reveal: { p1: 1, p2: 1, step: 2 },
      check(p1, p2) {
        const red = Math.round(p1), noRep = Math.round(p2) === 1;
        const ok = noRep && red === 1;
        const progress = ok ? 100 : (noRep ? 50 : 15) + Math.max(0, 40 - (red - 1) * 10);
        const hint = ok ? '🎉 達標！只有 1 紅球且取後不放回，連抽兩紅機率為 0！' : !noRep ? '請先將模式切換為 1（取後不放回）！' : `目前還有 ${red} 顆紅球（調成幾顆會讓第二抽沒紅球？）`;
        return { ok, progress, hint };
      },
    },
    135: {
      goal: '切換至「幾何證明題型 (1)」並一路推進到第 4 步，完成會考非選滿分 3 分檢核！',
      tip: '把題型切到 1（幾何證明），再將檢視步驟推進到第 4 步（驗算合理性與單位）！',
      reward: '破關！養成「圈條件→畫輔助線→寫清依據→驗算合理性」四步驟，會考非選穩拿 3 分！',
      start: [1, 0], reveal: { p1: 4, p2: 1, step: 2 },
      check(p1, p2) {
        const s = Math.round(p1), isGeo = Math.round(p2) === 1;
        const ok = isGeo && s === 4;
        const progress = ok ? 100 : (isGeo ? 40 : 10) + Math.round((s / 4) * 55);
        const hint = ok ? '🎉 達標！已完成幾何證明滿分 4 步驟檢核！' : !isGeo ? '請先將題型切到 1（幾何證明）！' : `目前在第 ${s} 步，請推進到第 4 步完成最終檢核！`;
        return { ok, progress, hint };
      },
    },
  };

  window.JH_MATH_LAB_SCENES = {
    QUAD_NAMES,
    LAB_SPECS,
    MISSIONS,
    renderUnitScene,
  };
})();
