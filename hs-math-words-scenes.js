/* 高中數學 24 單元 60fps 互動動畫場景引擎 ＋ 24 關「圖形實作破關任務」＋ 8 單元畫布直接拖曳 */
(function () {
  const fmt = (n, d = 2) => {
    const v = Number(n);
    if (!Number.isFinite(v)) return '0';
    const r = Math.round(v * 10 ** d) / 10 ** d;
    return Object.is(r, -0) ? '0' : String(r);
  };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const rad = (deg) => (deg * Math.PI) / 180;

  const LAB_SPECS = {
    200: {
      c1: ['中心點 a', -4, 4, 1, 2],
      c2: ['半徑距離 r', 1, 5, 1, 3],
      presets: [
        { label: '經典閉區間 |x−2|≤3', p1: 2, p2: 3, step: 0 },
        { label: '中心在負數 |x+2|≤2', p1: -2, p2: 2, step: 1 },
        { label: '⚠️ 外部兩側 |x−1|≥3', p1: 1, p2: 3, step: 2, isTrap: true },
      ],
      tour: [{ p1: 2, p2: 3 }, { p1: -1, p2: 4 }, { p1: 1, p2: 3 }],
    },
    201: {
      c1: ['除式根 c（除以 x−c）', -3, 4, 1, 2],
      c2: ['常數項 k（f(x)=x²−3x+k）', -4, 8, 1, 5],
      presets: [
        { label: '有餘數 f(2)=3', p1: 2, p2: 5, step: 0 },
        { label: '★ 因式定理整除 f(2)=0', p1: 2, p2: 2, step: 1 },
        { label: '⚠️ 除以 (x+2) 代 −2', p1: -2, p2: 2, step: 2, isTrap: true },
      ],
      tour: [{ p1: 2, p2: 5 }, { p1: 2, p2: 2 }, { p1: -2, p2: 2 }],
    },
    202: {
      c1: ['一次項係數 p', -6, 6, 1, -3],
      c2: ['對稱中心水平 h', -2, 2, 1, 0],
      presets: [
        { label: '雙極值（a,p 異號）', p1: -3, p2: 0, step: 0 },
        { label: '★ 臨界點 p=0（y=x³）', p1: 0, p2: 0, step: 1 },
        { label: '⚠️ 無極值單調（p>0）', p1: 4, p2: 1, step: 2, isTrap: true },
      ],
      tour: [{ p1: -3, p2: 0 }, { p1: 0, p2: 0 }, { p1: 4, p2: 1 }],
    },
    203: {
      c1: ['底數 a（×0.1）', 3, 30, 1, 20],
      c2: ['檢視點 x 值', 1, 6, 1, 2],
      presets: [
        { label: '遞增底數 a=2.0', p1: 20, p2: 2, step: 0 },
        { label: '陡峭底數 a=3.0', p1: 30, p2: 3, step: 1 },
        { label: '⚠️ 遞減反轉 a=0.5', p1: 5, p2: 2, step: 2, isTrap: true },
      ],
      tour: [{ p1: 20, p2: 2 }, { p1: 20, p2: 4 }, { p1: 5, p2: 2 }],
    },
    204: {
      c1: ['廣義角 θ（度）', 0, 360, 5, 45],
      c2: ['顯示象限標示', 0, 1, 1, 1],
      dragHint: '✋ 直接拖曳單位圓上橘點 P(cosθ, sinθ) 旋轉廣義角！',
      presets: [
        { label: '第一象限 45°', p1: 45, p2: 1, step: 0 },
        { label: '第二象限 150°（cos負）', p1: 150, p2: 1, step: 1 },
        { label: '⚠️ 第三象限 225°（雙負）', p1: 225, p2: 1, step: 2, isTrap: true },
      ],
      tour: [{ p1: 45, p2: 1 }, { p1: 150, p2: 1 }, { p1: 225, p2: 1 }],
    },
    205: {
      c1: ['夾角 ∠C（度）', 30, 150, 5, 60],
      c2: ['邊 b 長度', 3, 8, 1, 6],
      presets: [
        { label: '銳角 60°（cosC>0）', p1: 60, p2: 6, step: 0 },
        { label: '★ 直角 90°（退化畢氏）', p1: 90, p2: 6, step: 1 },
        { label: '⚠️ 鈍角 120°（cosC<0）', p1: 120, p2: 6, step: 2, isTrap: true },
      ],
      tour: [{ p1: 60, p2: 6 }, { p1: 90, p2: 6 }, { p1: 120, p2: 6 }],
    },
    206: {
      c1: ['點 P 橫坐標 x₀', -4, 6, 1, 3],
      c2: ['點 P 縱坐標 y₀', -4, 6, 1, 4],
      dragHint: '✋ 直接拖曳紅點 P(x₀, y₀) 觀察點到直線 3x+4y=5 的垂直距離！',
      presets: [
        { label: '經典 (3, 4) → d=4', p1: 3, p2: 4, step: 0 },
        { label: '★ 落在直線上 (-1, 2) → d=0', p1: -1, p2: 2, step: 1 },
        { label: '⚠️ 異側負代入 (-2, -2)', p1: -2, p2: -2, step: 2, isTrap: true },
      ],
      tour: [{ p1: 3, p2: 4 }, { p1: -1, p2: 2 }, { p1: -2, p2: -2 }],
    },
    207: {
      c1: ['資料離散雜訊', 0, 10, 1, 2],
      c2: ['離群點偏移量', -8, 8, 1, 0],
      presets: [
        { label: '高度正相關 r≈0.97', p1: 1, p2: 0, step: 0 },
        { label: '中度散佈 r≈0.7', p1: 6, p2: 0, step: 1 },
        { label: '⚠️ 單一離群點拉垮 r', p1: 1, p2: -8, step: 2, isTrap: true },
      ],
      tour: [{ p1: 1, p2: 0 }, { p1: 6, p2: 0 }, { p1: 1, p2: -8 }],
    },
    208: {
      c1: ['sin 係數 a', 1, 4, 1, 3],
      c2: ['cos 係數 b', 0, 4, 1, 4],
      presets: [
        { label: '3sin x + 4cos x → 振幅 5', p1: 3, p2: 4, step: 0 },
        { label: 'sin x + cos x → 振幅 √2', p1: 1, p2: 1, step: 1 },
        { label: '⚠️ 破除迷思：最大不是 a+b', p1: 3, p2: 4, step: 2, isTrap: true },
      ],
      tour: [{ p1: 1, p2: 0 }, { p1: 3, p2: 4 }, { p1: 1, p2: 1 }],
    },
    209: {
      c1: ['係數 s（×0.1）', -4, 14, 1, 6],
      c2: ['係數 t（×0.1）', -4, 14, 1, 4],
      dragHint: '✋ 直接拖曳點 P 調整線性組合 s·u + t·v，觀察 s+t=1 共線條件！',
      presets: [
        { label: '★ 線段內分點 s=0.6, t=0.4', p1: 6, p2: 4, step: 0 },
        { label: '中點 s=0.5, t=0.5', p1: 5, p2: 5, step: 1 },
        { label: '⚠️ 線段外延長 s=1.3, t=-0.3', p1: 13, p2: -3, step: 2, isTrap: true },
      ],
      tour: [{ p1: 6, p2: 4 }, { p1: 5, p2: 5 }, { p1: 13, p2: -3 }],
    },
    210: {
      c1: ['向量夾角 θ（度）', 0, 180, 5, 45],
      c2: ['向量 a 長度', 2, 6, 1, 5],
      dragHint: '✋ 直接拖曳向量 a 端點旋轉夾角 θ，即時看正射影與內積變號！',
      presets: [
        { label: '銳角正內積 45°', p1: 45, p2: 5, step: 0 },
        { label: '★ 垂直正交 90°（內積=0）', p1: 90, p2: 5, step: 1 },
        { label: '⚠️ 鈍角負內積 135°', p1: 135, p2: 5, step: 2, isTrap: true },
      ],
      tour: [{ p1: 45, p2: 5 }, { p1: 90, p2: 5 }, { p1: 135, p2: 5 }],
    },
    211: {
      c1: ['e₁ 橫向分量 a（×0.5）', -4, 6, 1, 3],
      c2: ['e₂ 推移分量 c（×0.5）', -4, 6, 1, 1],
      dragHint: '✋ 直接拖曳基底向量端點，親眼看單位正方形面積縮放為 |det(A)|！',
      presets: [
        { label: '伸縮＋推移（det=1.5）', p1: 3, p2: 1, step: 0 },
        { label: '純推移（面積維持 1）', p1: 2, p2: 3, step: 1 },
        { label: '⚠️ 奇異矩陣 det=0（壓扁成線！）', p1: 0, p2: 2, step: 2, isTrap: true },
      ],
      tour: [{ p1: 2, p2: 0 }, { p1: 3, p2: 2 }, { p1: 0, p2: 2 }],
    },
    212: {
      c1: ['疾病盛行率（%）', 1, 30, 1, 2],
      c2: ['健康者偽陽性率（%）', 1, 20, 1, 5],
      presets: [
        { label: '⚠️ 低盛行 2% → 真陽僅 28%', p1: 2, p2: 5, step: 0, isTrap: true },
        { label: '盛行 20% → 真陽跳到 83%', p1: 20, p2: 5, step: 1 },
        { label: '降低偽陽到 1% → 真陽 66%', p1: 2, p2: 1, step: 2 },
      ],
      tour: [{ p1: 2, p2: 5 }, { p1: 20, p2: 5 }, { p1: 2, p2: 1 }],
    },
    213: {
      c1: ['偽 3D 水平旋轉角（度）', -75, 75, 5, 25],
      c2: ['點 P 高度 z', 1, 6, 1, 4],
      dragHint: '✋ 在 3D 畫布上左右拖曳旋轉立體視角，看清楚法向量 n 垂直平面 E！',
      presets: [
        { label: '標準立體視角 25°', p1: 25, p2: 4, step: 0 },
        { label: '側面看垂直投影 65°', p1: 65, p2: 4, step: 1 },
        { label: '⚠️ 轉看歪斜線錯開 -45°', p1: -45, p2: 5, step: 2, isTrap: true },
      ],
      tour: [{ p1: 25, p2: 4 }, { p1: 65, p2: 4 }, { p1: -45, p2: 5 }],
    },
    214: {
      c1: ['離心率 e（×0.1）', 0, 18, 1, 6],
      c2: ['焦點縮放參數', 2, 5, 1, 3],
      presets: [
        { label: '圓形 e=0.0', p1: 0, p2: 3, step: 0 },
        { label: '橢圓 e=0.6（a>c）', p1: 6, p2: 3, step: 0 },
        { label: '★ 拋物線 e=1.0', p1: 10, p2: 3, step: 1 },
        { label: '⚠️ 雙曲線 e=1.5（c>a）', p1: 15, p2: 3, step: 2, isTrap: true },
      ],
      tour: [{ p1: 6, p2: 3 }, { p1: 10, p2: 3 }, { p1: 15, p2: 3 }],
    },
    215: {
      c1: ['區間寬度 k 倍標準差', 1, 3, 1, 1],
      c2: ['顯示模式（0雙側/1右單尾）', 0, 1, 1, 0],
      presets: [
        { label: '±1σ ＝ 68%', p1: 1, p2: 0, step: 0 },
        { label: '±2σ ＝ 95%', p1: 2, p2: 0, step: 1 },
        { label: '⚠️ 右單尾 >+2σ 僅 2.5%', p1: 2, p2: 1, step: 2, isTrap: true },
      ],
      tour: [{ p1: 1, p2: 0 }, { p1: 2, p2: 0 }, { p1: 2, p2: 1 }],
    },
    216: {
      c1: ['公比 r（×0.1）', -11, 12, 1, 5],
      c2: ['展開項數 n', 3, 12, 1, 8],
      presets: [
        { label: '收斂 r=0.5 → 極限 2', p1: 5, p2: 10, step: 0 },
        { label: '交錯收斂 r=−0.5 → 0.67', p1: -5, p2: 10, step: 1 },
        { label: '⚠️ 發散 r=−1.0（永恆振盪）', p1: -10, p2: 10, step: 2, isTrap: true },
      ],
      tour: [{ p1: 5, p2: 4 }, { p1: 5, p2: 12 }, { p1: -10, p2: 10 }],
    },
    217: {
      c1: ['割線間距 Δx（×0.1）', 1, 25, 1, 15],
      c2: ['切點位置 x₀（×0.5）', -4, 4, 1, 2],
      dragHint: '✋ 往左拖曳藍點 Q 逼近橘點 P（Δx→0），親眼看割線貼合成切線！',
      presets: [
        { label: '遠距割線 Δx=2.0', p1: 20, p2: 2, step: 0 },
        { label: '逼近中 Δx=0.5', p1: 5, p2: 2, step: 1 },
        { label: '★ 幾乎重疊 Δx=0.1 → 切線斜率 2', p1: 1, p2: 2, step: 2 },
      ],
      tour: [{ p1: 22, p2: 2 }, { p1: 8, p2: 2 }, { p1: 1, p2: 2 }],
    },
    218: {
      c1: ['掃描位置 x（×0.2）', -10, 10, 1, -5],
      c2: ['函數模式（0雙極值/1反曲無極值）', 0, 1, 1, 0],
      presets: [
        { label: '極大點 x=−1（f\'變號）', p1: -5, p2: 0, step: 0 },
        { label: '反曲點 x=0（f\'\'=0）', p1: 0, p2: 0, step: 1 },
        { label: '⚠️ 陷阱 y=x³：f\'(0)=0 非極值', p1: 0, p2: 1, step: 2, isTrap: true },
      ],
      tour: [{ p1: -5, p2: 0 }, { p1: 5, p2: 0 }, { p1: 0, p2: 1 }],
    },
    219: {
      c1: ['矩形分割數 n', 2, 32, 2, 6],
      c2: ['函數（0全正x²/1正負抵銷sin）', 0, 1, 1, 0],
      presets: [
        { label: '粗分割 n=4（誤差明顯）', p1: 4, p2: 0, step: 0 },
        { label: '★ 精細逼近 n=28', p1: 28, p2: 0, step: 1 },
        { label: '⚠️ 有號面積正負抵銷=0', p1: 20, p2: 1, step: 2, isTrap: true },
      ],
      tour: [{ p1: 4, p2: 0 }, { p1: 28, p2: 0 }, { p1: 20, p2: 1 }],
    },
    220: {
      c1: ['積分上限 x（×0.25）', 2, 16, 1, 8],
      c2: ['薄片寬度 Δx（×0.1）', 1, 8, 1, 4],
      presets: [
        { label: 'x=2 處薄片增幅', p1: 8, p2: 4, step: 0 },
        { label: 'x=3.5 面積陡增', p1: 14, p2: 2, step: 1 },
        { label: 'Δx 極小 → A\'(x)=f(x)', p1: 12, p2: 1, step: 2 },
      ],
      tour: [{ p1: 6, p2: 5 }, { p1: 12, p2: 3 }, { p1: 14, p2: 1 }],
    },
    221: {
      c1: ['圓盤切片數 n', 3, 20, 1, 6],
      c2: ['曲線（0圓錐/1旋轉拋物面）', 0, 1, 1, 1],
      presets: [
        { label: '拋物面 6 片圓盤', p1: 6, p2: 1, step: 0 },
        { label: '★ 精細 18 片逼近 V=8π', p1: 18, p2: 1, step: 1 },
        { label: '直線 y=x/2 轉出圓錐', p1: 14, p2: 0, step: 2 },
      ],
      tour: [{ p1: 5, p2: 1 }, { p1: 18, p2: 1 }, { p1: 14, p2: 0 }],
    },
    222: {
      c1: ['主輻角 θ（度）', 15, 180, 15, 45],
      c2: ['次方數 n（看 zⁿ 旋轉）', 1, 6, 1, 3],
      dragHint: '✋ 拖曳基準複數點 z 改變輻角 θ，觀察 zⁿ 呈等比角度倍增螺旋！',
      presets: [
        { label: 'θ=45°, z⁴ 轉到 −x 軸', p1: 45, p2: 4, step: 0 },
        { label: '★ 乘以 i（90°）轉 2 次變 −1', p1: 90, p2: 2, step: 1 },
        { label: '正六邊形 60°×6＝360° 回到 1', p1: 60, p2: 6, step: 2 },
      ],
      tour: [{ p1: 45, p2: 2 }, { p1: 45, p2: 4 }, { p1: 90, p2: 2 }],
    },
    223: {
      c1: ['試驗次數 n', 4, 24, 2, 12],
      c2: ['成功機率 p（×0.1）', 1, 9, 1, 5],
      presets: [
        { label: '對稱公平 p=0.5, n=12', p1: 12, p2: 5, step: 0 },
        { label: '右偏態 p=0.2, n=16', p1: 16, p2: 2, step: 1 },
        { label: '★ 大樣本逼近常態 n=24, p=0.5', p1: 24, p2: 5, step: 2 },
      ],
      tour: [{ p1: 6, p2: 5 }, { p1: 16, p2: 2 }, { p1: 24, p2: 5 }],
    },
  };

  function renderUnitScene(unitId, p1, p2, step) {
    const id = Number(unitId);
    const s = Number(step) || 0;
    const svgWrap = (inner) =>
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 340" width="640" height="340" style="display:block;width:100%;height:auto;max-height:330px;">${inner}</svg>`;

    // Helper: Coordinate Axes
    const axes = (ox, oy, xLabel = 'x', yLabel = 'y') => `
      <line x1="28" y1="${oy}" x2="612" y2="${oy}" stroke="#64748b" stroke-width="2"/>
      <polygon points="612,${oy} 602,${oy - 5} 602,${oy + 5}" fill="#64748b"/>
      <line x1="${ox}" y1="316" x2="${ox}" y2="22" stroke="#64748b" stroke-width="2"/>
      <polygon points="${ox},22 ${ox - 5},32 ${ox + 5},32" fill="#64748b"/>
      <text x="615" y="${oy + 5}" font-size="14" font-weight="700" fill="#475569">${xLabel}</text>
      <text x="${ox + 8}" y="28" font-size="14" font-weight="700" fill="#475569">${yLabel}</text>
    `;

    switch (id) {
      case 200: {
        const a = Math.round(p1), r = Math.round(p2);
        const lo = a - r, hi = a + r;
        const mapX = (v) => 320 + v * 32;
        const isOut = s === 2;
        const ticks = [];
        for (let v = -8; v <= 8; v++) {
          const x = mapX(v);
          ticks.push(`<line x1="${x}" y1="184" x2="${x}" y2="196" stroke="#64748b" stroke-width="1.6"/><text x="${x}" y="216" text-anchor="middle" font-size="12" fill="#475569">${v}</text>`);
        }
        const hiBar = isOut
          ? `<line x1="36" y1="190" x2="${mapX(lo)}" y2="190" stroke="#dc2626" stroke-width="8" stroke-linecap="round"/><line x1="${mapX(hi)}" y1="190" x2="604" y2="190" stroke="#dc2626" stroke-width="8" stroke-linecap="round"/>`
          : `<line x1="${mapX(lo)}" y1="190" x2="${mapX(hi)}" y2="190" stroke="#2563eb" stroke-width="8" stroke-linecap="round"/>`;
        const vPath = s >= 1 ? `<polyline points="${mapX(a - 5)},58 ${mapX(a)},190 ${mapX(a + 5)},58" fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="6 4"/><line x1="40" y1="${190 - r * 26}" x2="600" y2="${190 - r * 26}" stroke="#16a34a" stroke-width="2" stroke-dasharray="5 4"/><text x="58" y="${184 - r * 26}" font-size="13" font-weight="700" fill="#15803d">高度 y = r = ${r}</text>` : '';
        return {
          svg: svgWrap(`
            <rect x="10" y="10" width="620" height="320" rx="14" fill="#f8fbff" stroke="#cbd5e1"/>
            ${vPath}
            <line x1="32" y1="190" x2="608" y2="190" stroke="#334155" stroke-width="2.4"/>
            ${ticks.join('')}
            ${hiBar}
            <circle cx="${mapX(a)}" cy="190" r="7" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
            <circle cx="${mapX(lo)}" cy="190" r="6.5" fill="${isOut ? '#dc2626' : '#2563eb'}"/>
            <circle cx="${mapX(hi)}" cy="190" r="6.5" fill="${isOut ? '#dc2626' : '#2563eb'}"/>
            <text x="${mapX(a)}" y="168" text-anchor="middle" font-size="14" font-weight="800" fill="#b45309">中心 a=${a}</text>
            <text x="320" y="280" text-anchor="middle" font-size="16" font-weight="800" fill="${isOut ? '#b91c1c' : '#1d4ed8'}">${isOut ? `|x − (${a})| ≥ ${r}  ⇔  x ≤ ${lo} 或 x ≥ ${hi}（兩側分開！）` : `|x − (${a})| ≤ ${r}  ⇔  ${lo} ≤ x ≤ ${hi}（距中心 ${a} 不超過 ${r}）`}</text>
          `),
          formula: isOut ? `|x − ${a}| ≥ ${r} ⇔ x ≤ ${lo} 或 x ≥ ${hi}` : `|x − ${a}| ≤ ${r} ⇔ ${lo} ≤ x ≤ ${hi}`,
          explains: [
            `絕對值 |x − a| 就是數線上 x 到中心點 a = ${a} 的距離；不超過 r = ${r} 即左右各張開 ${r} 格形成 [${lo}, ${hi}]。`,
            `畫出 V 字折線 y = |x − ${a}| 與水平線 y = ${r}，交點橫坐標正好就是端點 ${lo} 與 ${hi}！`,
            `破除迷思：改成大於等於 |x − ${a}| ≥ ${r} 時，解會往左右兩側飛出（x ≤ ${lo} 或 x ≥ ${hi}），絕不是夾在中間！`,
          ],
        };
      }

      case 201: {
        const c = Math.round(p1), k = Math.round(p2);
        const rem = c * c - 3 * c + k;
        const mapX = (x) => 280 + x * 48, mapY = (y) => 210 - y * 14;
        const pts = [];
        for (let x = -4; x <= 6.5; x += 0.2) pts.push(`${fmt(mapX(x), 1)},${fmt(mapY(x * x - 3 * x + k), 1)}`);
        const divStr = c >= 0 ? `(x − ${c})` : `(x + ${Math.abs(c)})`;
        return {
          svg: svgWrap(`
            <rect x="10" y="10" width="620" height="320" rx="14" fill="#f8fbff" stroke="#cbd5e1"/>
            ${axes(280, 210)}
            <polyline points="${pts.join(' ')}" fill="none" stroke="#3b4cc0" stroke-width="3"/>
            <line x1="${mapX(c)}" y1="210" x2="${mapX(c)}" y2="${clamp(mapY(rem), 30, 310)}" stroke="${rem === 0 ? '#16a34a' : '#f59e0b'}" stroke-width="3" stroke-dasharray="5 4"/>
            <circle cx="${mapX(c)}" cy="${clamp(mapY(rem), 30, 310)}" r="8" fill="${rem === 0 ? '#16a34a' : '#ea580c'}" stroke="#fff" stroke-width="2"/>
            <rect x="355" y="28" width="258" height="106" rx="12" fill="#fff" stroke="${rem === 0 ? '#16a34a' : '#94a3b8'}" stroke-width="2"/>
            <text x="370" y="54" font-size="14" font-weight="800" fill="#1e293b">f(x) = x² − 3x + (${k})</text>
            <text x="370" y="80" font-size="14" font-weight="700" fill="#3b4cc0">除以 ${divStr} → 代入 x = ${c}</text>
            <text x="370" y="108" font-size="16" font-weight="900" fill="${rem === 0 ? '#15803d' : '#c2410c'}">餘數 = f(${c}) = ${rem}${rem === 0 ? '（整除・因式！）' : ''}</text>
            ${s >= 2 ? `<text x="320" y="312" text-anchor="middle" font-size="14" font-weight="800" fill="#b91c1c">⚠️ 除式為 ${divStr} 時，令除式=0 得 x = ${c}，正負號千萬別代反！</text>` : ''}
          `),
          formula: `f(x) ÷ ${divStr} 餘數 = f(${c}) = ${rem}`,
          explains: [
            `除法原理 f(x) = ${divStr}·Q(x) + R，直接代入 x = ${c} 消掉商式，立刻得餘數 f(${c}) = ${rem}！`,
            `當餘數 f(${c}) = 0（試著把 k 調成 ${3 * c - c * c}）時，曲線正好穿過 x 軸 (${c}, 0)，${divStr} 就是 f(x) 的因式！`,
            `破除迷思：除以 (x + 2) 要代 x = −2 而不是 +2；先解「除式 = 0」再代入才萬無一失！`,
          ],
        };
      }

      case 202: {
        const p = Math.round(p1), h = Math.round(p2);
        const mapX = (x) => 320 + x * 62, mapY = (y) => 170 - y * 22;
        const pts = [];
        for (let x = -4.2; x <= 4.2; x += 0.1) {
          const dx = x - h;
          const y = dx * dx * dx + p * dx;
          if (Math.abs(y) < 8) pts.push(`${fmt(mapX(x), 1)},${fmt(mapY(y), 1)}`);
        }
        const hasExt = p < 0;
        const xExt = hasExt ? Math.sqrt(-p / 3) : 0;
        const yExt = hasExt ? xExt * xExt * xExt + p * xExt : 0;
        return {
          svg: svgWrap(`
            <rect x="10" y="10" width="620" height="320" rx="14" fill="#f8fbff" stroke="#cbd5e1"/>
            ${axes(320, 170)}
            <polyline points="${pts.join(' ')}" fill="none" stroke="#3b4cc0" stroke-width="3.2"/>
            ${s >= 1 ? `<line x1="${mapX(h - 1.4)}" y1="${mapY(-1.4 * p)}" x2="${mapX(h + 1.4)}" y2="${mapY(1.4 * p)}" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="6 4"/>` : ''}
            <circle cx="${mapX(h)}" cy="${mapY(0)}" r="7.5" fill="#dc2626" stroke="#fff" stroke-width="2"/>
            ${hasExt ? `<circle cx="${mapX(h - xExt)}" cy="${mapY(-yExt)}" r="6" fill="#16a34a"/><circle cx="${mapX(h + xExt)}" cy="${mapY(yExt)}" r="6" fill="#16a34a"/>` : ''}
            <rect x="26" y="24" width="246" height="86" rx="12" fill="#fff" stroke="#cbd5e1" stroke-width="1.8"/>
            <text x="40" y="50" font-size="14" font-weight="800" fill="#1e293b">y = (x−${h})³ + (${p})(x−${h})</text>
            <text x="40" y="74" font-size="13.5" font-weight="700" fill="#dc2626">對稱中心 (${h}, 0)｜切線斜率 = ${p}</text>
            <text x="40" y="98" font-size="13.5" font-weight="800" fill="${hasExt ? '#15803d' : '#b45309'}">${hasExt ? '✓ a 與 p 異號：有極大與極小值！' : '⚠️ a 與 p 同號/零：無極值嚴格遞增！'}</text>
          `),
          formula: `y = (x − ${h})³ + (${p})(x − ${h})｜對稱中心 (${h}, 0)`,
          explains: [
            `三次函數配成標準式後，所有點都以紅點 (${h}, 0) 為 180° 旋轉對稱中心！`,
            `黃虛線是對稱中心切線（斜率 p = ${p}）：只有當 a 與 p 異號（p < 0）時才會先升後降再升，折出波峰與波谷！`,
            `破除迷思：不是每個三次函數都有極值！當 p ≥ 0 時整條曲線一路單調上升，完全沒有極大極小值！`,
          ],
        };
      }

      case 203: {
        const a = p1 / 10;
        const xv = p2;
        const mapX = (x) => 220 + x * 46, mapY = (y) => 235 - y * 36;
        const expPts = [], logPts = [];
        for (let x = -3.5; x <= 5.5; x += 0.12) {
          const y = Math.pow(a, x);
          if (y > -3 && y < 6.5) expPts.push(`${fmt(mapX(x), 1)},${fmt(mapY(y), 1)}`);
        }
        for (let x = 0.08; x <= 7.5; x += 0.12) {
          const y = Math.log(x) / Math.log(a);
          if (y > -3 && y < 6.5) logPts.push(`${fmt(mapX(x), 1)},${fmt(mapY(y), 1)}`);
        }
        const isDec = a < 1;
        const yExp = Math.pow(a, xv), yLog = Math.log(xv) / Math.log(a);
        return {
          svg: svgWrap(`
            <rect x="10" y="10" width="620" height="320" rx="14" fill="#f8fbff" stroke="#cbd5e1"/>
            ${axes(220, 235)}
            <line x1="${mapX(-2.5)}" y1="${mapY(-2.5)}" x2="${mapX(5.5)}" y2="${mapY(5.5)}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 5"/>
            <text x="${mapX(4.8)}" y="${mapY(5.2)}" font-size="13" font-weight="700" fill="#64748b">對稱軸 y = x</text>
            <polyline points="${expPts.join(' ')}" fill="none" stroke="#2563eb" stroke-width="3"/>
            <polyline points="${logPts.join(' ')}" fill="none" stroke="#ea580c" stroke-width="3"/>
            <circle cx="${mapX(0)}" cy="${mapY(1)}" r="5.5" fill="#2563eb"/><circle cx="${mapX(1)}" cy="${mapY(0)}" r="5.5" fill="#ea580c"/>
            ${s >= 1 ? `<circle cx="${mapX(xv)}" cy="${clamp(mapY(yLog), 25, 310)}" r="6.5" fill="#16a34a"/><text x="${mapX(xv) + 10}" y="${clamp(mapY(yLog), 36, 305)}" font-size="13" font-weight="800" fill="#15803d">log_${fmt(a, 1)}(${xv})=${fmt(yLog, 2)}</text>` : ''}
            <rect x="368" y="22" width="246" height="92" rx="12" fill="#fff" stroke="${isDec ? '#dc2626' : '#3b4cc0'}" stroke-width="2"/>
            <text x="382" y="48" font-size="14" font-weight="800" fill="#2563eb">藍：y = ${fmt(a, 1)}ˣ（恆過 (0,1)）</text>
            <text x="382" y="72" font-size="14" font-weight="800" fill="#ea580c">橘：y = log_${fmt(a, 1)} x（x > 0！）</text>
            <text x="382" y="98" font-size="13.5" font-weight="900" fill="${isDec ? '#b91c1c' : '#15803d'}">${isDec ? '⚠️ 0<a<1 嚴格遞減：去 log 要變號！' : '✓ a > 1 嚴格遞增：同向保留！'}</text>
          `),
          formula: `底數 a = ${fmt(a, 1)}｜y = ${fmt(a, 1)}ˣ 與 y = log_${fmt(a, 1)} x 沿 y = x 對稱`,
          explains: [
            `指數 y = aˣ 與對數 y = log_a x 互為反函數，(x, y) 互換後沿虛線 y = x 完美鏡射，永遠過 (0,1) 與 (1,0)！`,
            `對數曲線永遠留在 y 軸右側（真數 x > 0），解對數題第一步務必先鎖定定義域 x > 0！`,
            `破除迷思：當 0 < a < 1（例如 a = 0.5）時曲線往下遞減，去掉對數解不等式時不等號方向一定要反轉！`,
          ],
        };
      }

      case 204: {
        const deg = ((p1 % 360) + 360) % 360;
        const th = rad(deg);
        const cx = 220, cy = 172, R = 116;
        const px = cx + R * Math.cos(th), py = cy - R * Math.sin(th);
        const cVal = Math.cos(th), sVal = Math.sin(th);
        const quad = deg === 0 || deg === 90 || deg === 180 || deg === 270 ? '象限軸上' : deg < 90 ? '第一象限 (+, +)' : deg < 180 ? '第二象限 (−, +)' : deg < 270 ? '第三象限 (−, −)' : '第四象限 (+, −)';
        return {
          svg: svgWrap(`
            <rect x="10" y="10" width="620" height="320" rx="14" fill="#f8fbff" stroke="#cbd5e1"/>
            <line x1="65" y1="${cy}" x2="380" y2="${cy}" stroke="#64748b" stroke-width="2"/>
            <line x1="${cx}" y1="315" x2="${cx}" y2="28" stroke="#64748b" stroke-width="2"/>
            <circle cx="${cx}" cy="${cy}" r="${R}" fill="#eef4ff" stroke="#3b4cc0" stroke-width="2.6"/>
            <line x1="${cx}" y1="${cy}" x2="${fmt(px, 1)}" y2="${cy}" stroke="#2563eb" stroke-width="4.5"/>
            <line x1="${fmt(px, 1)}" y1="${cy}" x2="${fmt(px, 1)}" y2="${fmt(py, 1)}" stroke="#dc2626" stroke-width="4.5"/>
            <line x1="${cx}" y1="${cy}" x2="${fmt(px, 1)}" y2="${fmt(py, 1)}" stroke="#0f172a" stroke-width="2.8"/>
            <circle data-drag="p1" cx="${fmt(px, 1)}" cy="${fmt(py, 1)}" r="10.5" fill="#f59e0b" stroke="#fff" stroke-width="2.8" style="cursor:grab;"/>
            <rect x="396" y="34" width="218" height="250" rx="14" fill="#fff" stroke="#cbd5e1" stroke-width="2"/>
            <text x="412" y="66" font-size="16" font-weight="900" fill="#1e293b">θ = ${deg}°（${quad}）</text>
            <text x="412" y="104" font-size="15" font-weight="800" fill="#2563eb">cos θ = x = ${fmt(cVal, 3)}</text>
            <text x="412" y="136" font-size="15" font-weight="800" fill="#dc2626">sin θ = y = ${fmt(sVal, 3)}</text>
            <text x="412" y="168" font-size="15" font-weight="800" fill="#0e7490">tan θ = y/x = ${Math.abs(cVal) < 0.001 ? '無意義' : fmt(sVal / cVal, 2)}</text>
            <line x1="412" y1="190" x2="598" y2="190" stroke="#e2e8f0" stroke-width="1.5"/>
            <text x="412" y="218" font-size="13.5" font-weight="700" fill="#15803d">sin²θ + cos²θ = ${fmt(cVal * cVal + sVal * sVal, 2)}</text>
            <text x="412" y="248" font-size="12.5" font-weight="700" fill="#64748b">${s === 2 ? '⚠️ 象限符號：一全二sin三tan四cos' : '直接拖曳橘點繞圓觀察正負變化！'}</text>
          `),
          formula: `θ = ${deg}°｜P(cosθ, sinθ) = (${fmt(cVal, 2)}, ${fmt(sVal, 2)})`,
          explains: [
            `半徑為 1 的單位圓上，點 P 的橫坐標就是 cosθ（藍）、縱坐標就是 sinθ（紅），立刻超越銳角限制！`,
            `直角三角形兩股平方和永遠等於斜邊半徑 1²，這就是恆等式 sin²θ + cos²θ = 1 的幾何真相！`,
            `破除迷思：轉到第二象限（90°~180°）時 x 跑到左邊變負，所以鈍角 cosθ < 0、tanθ < 0！`,
          ],
        };
      }

      case 205: {
        const deg = p1, a = 5, b = p2;
        const th = rad(deg);
        const cosC = Math.cos(th), sinC = Math.sin(th);
        const c2 = a * a + b * b - 2 * a * b * cosC;
        const c = Math.sqrt(Math.max(0.01, c2));
        const R = c / (2 * sinC);
        const sc = 24;
        const Cx = 230, Cy = 248;
        const Bx = Cx + a * sc, By = Cy;
        const Ax = Cx + b * sc * cosC, Ay = Cy - b * sc * sinC;
        return {
          svg: svgWrap(`
            <rect x="10" y="10" width="620" height="320" rx="14" fill="#f8fbff" stroke="#cbd5e1"/>
            <polygon points="${Cx},${Cy} ${Bx},${By} ${fmt(Ax, 1)},${fmt(Ay, 1)}" fill="#e0f2fe" stroke="#0284c7" stroke-width="3"/>
            <line x1="${Bx}" y1="${By}" x2="${fmt(Ax, 1)}" y2="${fmt(Ay, 1)}" stroke="${deg > 90 ? '#dc2626' : '#16a34a'}" stroke-width="4"/>
            <circle cx="${Cx}" cy="${Cy}" r="5" fill="#0f172a"/><circle cx="${Bx}" cy="${By}" r="5" fill="#0f172a"/><circle cx="${fmt(Ax, 1)}" cy="${fmt(Ay, 1)}" r="5" fill="#f59e0b"/>
            <text x="${Cx - 16}" y="${Cy + 18}" font-size="14" font-weight="800" fill="#1e293b">C(${deg}°)</text>
            <text x="${Bx + 8}" y="${By + 18}" font-size="14" font-weight="800" fill="#1e293b">B</text>
            <text x="${fmt(Ax, 1)}" y="${fmt(Ay - 10, 1)}" font-size="14" font-weight="800" fill="#b45309">A</text>
            <text x="${(Cx + Bx) / 2}" y="${Cy + 20}" text-anchor="middle" font-size="13" font-weight="700" fill="#0369a1">a = ${a}</text>
            <text x="${(Bx + Ax) / 2 + 18}" y="${(By + Ay) / 2}" font-size="14" font-weight="800" fill="${deg > 90 ? '#dc2626' : '#15803d'}">c ≈ ${fmt(c, 2)}</text>
            <rect x="385" y="28" width="230" height="220" rx="12" fill="#fff" stroke="#cbd5e1" stroke-width="1.8"/>
            <text x="400" y="58" font-size="14.5" font-weight="800" fill="#1e293b">餘弦定理（廣義畢氏）</text>
            <text x="400" y="86" font-size="13.5" font-weight="700" fill="#3b4cc0">c² = ${a}² + ${b}² − 2·${a}·${b}·cos${deg}°</text>
            <text x="400" y="114" font-size="14" font-weight="800" fill="${cosC < 0 ? '#dc2626' : '#15803d'}">cos ${deg}° = ${fmt(cosC, 2)} → c² = ${fmt(c2, 1)}</text>
            <line x1="400" y1="134" x2="600" y2="134" stroke="#e2e8f0"/>
            <text x="400" y="162" font-size="14" font-weight="800" fill="#0e7490">正弦定理外接圓半徑：</text>
            <text x="400" y="190" font-size="14" font-weight="800" fill="#0e7490">R = c / (2 sin C) ≈ ${fmt(R, 2)}</text>
            <text x="400" y="226" font-size="12.5" font-weight="700" fill="#b45309">${deg > 90 ? '⚠️ 鈍角負負得正：c² > a²+b²！' : deg === 90 ? '★ 90° 時 cos90°=0 變畢氏！' : '銳角 cosC > 0：c² < a²+b²'}</text>
          `),
          formula: `c² = a²+b²−2ab cosC = ${fmt(c2, 1)}｜外接圓半徑 R ≈ ${fmt(R, 2)}`,
          explains: [
            `正弦定理 c/sinC = 2R 直接決定外接圓大小；餘弦定理則是把畢氏定理推廣到任意角！`,
            `試著把 ∠C 調到 90°，修正項 −2ab cos90° 立刻歸零，退化成熟悉的 c² = a² + b²！`,
            `破除迷思：當 ∠C 是鈍角時 cosC < 0，代入減 2ab cosC 負負得正，對邊平方反而大於 a² + b²！`,
          ],
        };
      }

      case 206: {
        // Line 3x + 4y - 5 = 0
        const x0 = p1, y0 = p2;
        const raw = 3 * x0 + 4 * y0 - 5;
        const dist = Math.abs(raw) / 5;
        const hx = x0 - (3 * raw) / 25, hy = y0 - (4 * raw) / 25;
        const mapX = (x) => 270 + x * 36, mapY = (y) => 210 - y * 28;
        return {
          svg: svgWrap(`
            <rect x="10" y="10" width="620" height="320" rx="14" fill="#f8fbff" stroke="#cbd5e1"/>
            ${axes(270, 210)}
            <line x1="${mapX(-6)}" y1="${mapY((5 - 3 * -6) / 4)}" x2="${mapX(7)}" y2="${mapY((5 - 3 * 7) / 4)}" stroke="#3b4cc0" stroke-width="3.2"/>
            <line x1="${mapX(x0)}" y1="${mapY(y0)}" x2="${fmt(mapX(hx), 1)}" y2="${fmt(mapY(hy), 1)}" stroke="#dc2626" stroke-width="3" stroke-dasharray="6 4"/>
            <circle cx="${fmt(mapX(hx), 1)}" cy="${fmt(mapY(hy), 1)}" r="5.5" fill="#16a34a"/>
            <circle data-drag="p1p2" cx="${mapX(x0)}" cy="${mapY(y0)}" r="10" fill="#dc2626" stroke="#fff" stroke-width="2.5" style="cursor:grab;"/>
            <text x="${mapX(x0) + 12}" y="${mapY(y0) - 8}" font-size="14" font-weight="800" fill="#dc2626">P(${x0}, ${y0})</text>
            <rect x="378" y="22" width="236" height="122" rx="12" fill="#fff" stroke="#cbd5e1" stroke-width="1.8"/>
            <text x="392" y="48" font-size="14" font-weight="800" fill="#3b4cc0">直線 L：3x + 4y − 5 = 0</text>
            <text x="392" y="74" font-size="13.5" font-weight="700" fill="#1e293b">代入值 3(${x0})+4(${y0})−5 = ${raw}</text>
            <text x="392" y="100" font-size="15" font-weight="900" fill="#dc2626">距離 d = |${raw}| / √(3²+4²) = ${fmt(dist, 2)}</text>
            <text x="392" y="126" font-size="12.5" font-weight="700" fill="#15803d">投影點 H(${fmt(hx, 1)}, ${fmt(hy, 1)})｜${raw === 0 ? '在線上！' : raw > 0 ? '正側' : '負側'}</text>
          `),
          formula: `d(P, L) = |3(${x0}) + 4(${y0}) − 5| / 5 = ${fmt(dist, 2)}`,
          explains: [
            `點 P 到直線 L 的最短距離必沿法向量 (3, 4) 方向垂直落下，垂足 H(${fmt(hx, 1)}, ${fmt(hy, 1)})。`,
            `分子 |3x₀+4y₀−5| 衡量偏離程度，正負號還能直接判斷兩點在直線的同側還是異側！`,
            `破除迷思：分母永遠是直線法向量長度 √(a²+b²) = √(3²+4²) = 5，千萬別錯代成點坐標平方和！`,
          ],
        };
      }

      case 207: {
        const noise = p1, outlier = p2;
        const base = [[1, 1.2], [2, 2.1], [3, 2.8], [4, 4.1], [5, 4.9], [6, 6.0], [7, 6.8]];
        const pts = base.map(([x, y], idx) => {
          const j = ((idx % 2 === 0 ? 1 : -1) * noise * 0.25);
          return [x, idx === 6 ? y + outlier * 0.65 : y + j];
        });
        const mx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
        const my = pts.reduce((a, p) => a + p[1], 0) / pts.length;
        let sxx = 0, syy = 0, sxy = 0;
        pts.forEach(([x, y]) => { sxx += (x - mx) ** 2; syy += (y - my) ** 2; sxy += (x - mx) * (y - my); });
        const r = syy > 0.0001 ? sxy / Math.sqrt(sxx * syy) : 1;
        const m = sxy / sxx;
        const mapX = (x) => 70 + x * 68, mapY = (y) => 270 - y * 24;
        const y0 = my + m * (0.5 - mx), y8 = my + m * (7.5 - mx);
        return {
          svg: svgWrap(`
            <rect x="10" y="10" width="620" height="320" rx="14" fill="#f8fbff" stroke="#cbd5e1"/>
            ${axes(70, 270)}
            <line x1="${mapX(0.5)}" y1="${clamp(mapY(y0), 25, 310)}" x2="${mapX(7.5)}" y2="${clamp(mapY(y8), 25, 310)}" stroke="#3b4cc0" stroke-width="3"/>
            ${pts.map(([x, y], i) => `<circle cx="${mapX(x)}" cy="${clamp(mapY(y), 25, 310)}" r="${i === 6 && outlier !== 0 ? 8.5 : 6}" fill="${i === 6 && outlier !== 0 ? '#dc2626' : '#0e7490'}" stroke="#fff" stroke-width="1.8"/>`).join('')}
            <circle cx="${mapX(mx)}" cy="${clamp(mapY(my), 25, 310)}" r="8" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
            <rect x="366" y="24" width="248" height="92" rx="12" fill="#fff" stroke="#cbd5e1" stroke-width="1.8"/>
            <text x="380" y="52" font-size="16" font-weight="900" fill="${r > 0.7 ? '#15803d' : '#dc2626'}">相關係數 r = ${fmt(r, 3)}</text>
            <text x="380" y="78" font-size="13.5" font-weight="700" fill="#3b4cc0">迴歸斜率 m = ${fmt(m, 2)}</text>
            <text x="380" y="102" font-size="13" font-weight="700" fill="#b45309">橘點＝重心 (${fmt(mx, 1)}, ${fmt(my, 1)}) 必過！</text>
          `),
          formula: `r = ${fmt(r, 3)}｜迴歸線必過重心 (${fmt(mx, 1)}, ${fmt(my, 1)})`,
          explains: [
            `相關係數 r 介於 −1 與 1 之間，資料點越貼近直線，|r| 越接近 1！`,
            `無論資料怎麼散佈，最小平方法求出來的最適迴歸直線永遠通過重心橘點 (μx, μy)！`,
            `破除迷思：試著拖曳「離群點偏移量」——只要一顆極端紅點，就能把原本 r≈0.98 的高相關瞬間拉低！`,
          ],
        };
      }

      case 208: {
        const a = p1, b = p2;
        const R = Math.sqrt(a * a + b * b);
        const mapX = (x) => 56 + (x / (2 * Math.PI)) * 520;
        const mapY = (y) => 175 - y * 22;
        const ptsSum = [], ptsSin = [], ptsCos = [];
        for (let i = 0; i <= 90; i++) {
          const x = (i / 90) * 2 * Math.PI;
          ptsSum.push(`${fmt(mapX(x), 1)},${fmt(mapY(a * Math.sin(x) + b * Math.cos(x)), 1)}`);
          ptsSin.push(`${fmt(mapX(x), 1)},${fmt(mapY(a * Math.sin(x)), 1)}`);
          ptsCos.push(`${fmt(mapX(x), 1)},${fmt(mapY(b * Math.cos(x)), 1)}`);
        }
        return {
          svg: svgWrap(`
            <rect x="10" y="10" width="620" height="320" rx="14" fill="#f8fbff" stroke="#cbd5e1"/>
            ${axes(56, 175, 'x (0~2π)', 'y')}
            <polyline points="${ptsSin.join(' ')}" fill="none" stroke="#93c5fd" stroke-width="2" stroke-dasharray="4 4"/>
            <polyline points="${ptsCos.join(' ')}" fill="none" stroke="#fdba74" stroke-width="2" stroke-dasharray="4 4"/>
            <polyline points="${ptsSum.join(' ')}" fill="none" stroke="#3b4cc0" stroke-width="3.5"/>
            <line x1="56" y1="${fmt(mapY(R), 1)}" x2="585" y2="${fmt(mapY(R), 1)}" stroke="#16a34a" stroke-width="2" stroke-dasharray="6 4"/>
            ${s === 2 ? `<line x1="56" y1="${clamp(mapY(a + b), 24, 170)}" x2="585" y2="${clamp(mapY(a + b), 24, 170)}" stroke="#dc2626" stroke-width="2" stroke-dasharray="4 4"/><text x="68" y="${clamp(mapY(a + b) - 6, 36, 165)}" font-size="13" font-weight="800" fill="#dc2626">❌ 錯誤迷思 a+b = ${a + b}（永遠碰不到！）</text>` : ''}
            <rect x="346" y="20" width="268" height="84" rx="12" fill="#fff" stroke="#cbd5e1" stroke-width="1.8"/>
            <text x="360" y="46" font-size="14.5" font-weight="800" fill="#3b4cc0">f(x) = ${a} sin x + ${b} cos x</text>
            <text x="360" y="72" font-size="15" font-weight="900" fill="#15803d">真正最大值 = √(${a}²+${b}²) = ${fmt(R, 2)}</text>
            <text x="360" y="94" font-size="12.5" font-weight="700" fill="#64748b">綠虛線＝疊合振幅 R｜藍＝sin｜橘＝cos</text>
          `),
          formula: `${a} sin x + ${b} cos x = ${fmt(R, 2)} sin(x + φ)｜最大值 ${fmt(R, 2)}`,
          explains: [
            `淺藍波 ${a}sin x 與淺橘波 ${b}cos x 疊加後，仍是一條同週期的正弦波（深藍）！`,
            `疊合後的真正振幅是 R = √(${a}² + ${b}²) = ${fmt(R, 2)}，正是綠虛線的波峰高度！`,
            `破除迷思：因為 sin x 與 cos x 波峰錯開 90° 無法同時達 1，最大值永遠小於 a + b = ${a + b}！`,
          ],
        };
      }

      case 209: {
        const sv = p1 / 10, tv = p2 / 10;
        const ox = 150, oy = 270;
        const ux = 210, uy = -40; // vector OA
        const vx = 85, vy = -175; // vector OB
        const ax = ox + ux, ay = oy + uy;
        const bx = ox + vx, by = oy + vy;
        const px = ox + sv * ux + tv * vx, py = oy + sv * uy + tv * vy;
        const sum = Math.round((sv + tv) * 10) / 10;
        const onLine = Math.abs(sum - 1) < 0.05;
        const inSeg = onLine && sv >= 0 && tv >= 0;
        return {
          svg: svgWrap(`
            <rect x="10" y="10" width="620" height="320" rx="14" fill="#f8fbff" stroke="#cbd5e1"/>
            <line x1="${ax - (bx - ax) * 0.5}" y1="${ay - (by - ay) * 0.5}" x2="${bx + (bx - ax) * 0.5}" y2="${by + (by - ay) * 0.5}" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="6 5"/>
            <line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="#16a34a" stroke-width="4"/>
            <line x1="${ox}" y1="${oy}" x2="${ax}" y2="${ay}" stroke="#2563eb" stroke-width="3"/>
            <line x1="${ox}" y1="${oy}" x2="${bx}" y2="${by}" stroke="#0e7490" stroke-width="3"/>
            <line x1="${ox}" y1="${oy}" x2="${fmt(px, 1)}" y2="${fmt(py, 1)}" stroke="#f59e0b" stroke-width="3.5"/>
            <circle cx="${ox}" cy="${oy}" r="5" fill="#1e293b"/><text x="${ox - 18}" y="${oy + 18}" font-size="14" font-weight="800">O</text>
            <circle cx="${ax}" cy="${ay}" r="6" fill="#2563eb"/><text x="${ax + 10}" y="${ay + 6}" font-size="14" font-weight="800" fill="#2563eb">A</text>
            <circle cx="${bx}" cy="${by}" r="6" fill="#0e7490"/><text x="${bx - 20}" y="${by - 8}" font-size="14" font-weight="800" fill="#0e7490">B</text>
            <circle data-drag="p1p2" cx="${clamp(px, 24, 616)}" cy="${clamp(py, 24, 316)}" r="10" fill="#f59e0b" stroke="#fff" stroke-width="2.5" style="cursor:grab;"/>
            <rect x="375" y="24" width="238" height="114" rx="12" fill="#fff" stroke="${inSeg ? '#16a34a' : onLine ? '#f59e0b' : '#cbd5e1'}" stroke-width="2"/>
            <text x="390" y="52" font-size="14.5" font-weight="800" fill="#1e293b">OP = ${fmt(sv, 1)}·OA + ${fmt(tv, 1)}·OB</text>
            <text x="390" y="80" font-size="15" font-weight="900" fill="${onLine ? '#15803d' : '#3b4cc0'}">係數和 s + t = ${fmt(sum, 1)}</text>
            <text x="390" y="108" font-size="13.5" font-weight="800" fill="${inSeg ? '#15803d' : onLine ? '#b45309' : '#64748b'}">${inSeg ? '✅ 落在線段 AB 內部（分點）！' : onLine ? '⚠️ 在直線 AB 外側延長線上！' : '不在直線 AB 上（調整 s+t=1）'}</text>
          `),
          formula: `OP = ${fmt(sv, 1)} OA + ${fmt(tv, 1)} OB｜s + t = ${fmt(sum, 1)}`,
          explains: [
            `平面上任意點 P 都能唯一寫成兩個不平行向量的線性組合 OP = s·OA + t·OB！`,
            `當係數總和 s + t = 1 時，點 P 剛好落在直線 AB 上（三點共線黃金條件）！`,
            `破除迷思：只有「s + t = 1 且 s ≥ 0, t ≥ 0」才會落在綠色線段 AB 內部；一旦有係數變負就會跑出線段外！`,
          ],
        };
      }

      case 210: {
        const deg = p1, lenA = p2, lenB = 5;
        const th = rad(deg);
        const ox = 230, oy = 225, sc = 36;
        const bx = ox + lenB * sc, by = oy;
        const ax = ox + lenA * sc * Math.cos(th), ay = oy - lenA * sc * Math.sin(th);
        const projLen = lenA * Math.cos(th);
        const dot = lenA * lenB * Math.cos(th);
        const px = ox + projLen * sc;
        return {
          svg: svgWrap(`
            <rect x="10" y="10" width="620" height="320" rx="14" fill="#f8fbff" stroke="#cbd5e1"/>
            <line x1="40" y1="${oy}" x2="580" y2="${oy}" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="4 4"/>
            <line x1="${ox}" y1="${oy}" x2="${bx}" y2="${by}" stroke="#2563eb" stroke-width="4"/>
            <line x1="${ox}" y1="${oy}" x2="${fmt(px, 1)}" y2="${oy}" stroke="${dot >= 0 ? '#16a34a' : '#dc2626'}" stroke-width="7" stroke-linecap="round"/>
            <line x1="${fmt(ax, 1)}" y1="${fmt(ay, 1)}" x2="${fmt(px, 1)}" y2="${oy}" stroke="#64748b" stroke-width="2" stroke-dasharray="5 4"/>
            <line x1="${ox}" y1="${oy}" x2="${fmt(ax, 1)}" y2="${fmt(ay, 1)}" stroke="#f59e0b" stroke-width="4"/>
            <circle data-drag="p1" cx="${fmt(ax, 1)}" cy="${fmt(ay, 1)}" r="10" fill="#f59e0b" stroke="#fff" stroke-width="2.5" style="cursor:grab;"/>
            <rect x="380" y="22" width="234" height="122" rx="12" fill="#fff" stroke="#cbd5e1" stroke-width="1.8"/>
            <text x="394" y="48" font-size="14.5" font-weight="800" fill="#1e293b">夾角 θ = ${deg}°｜|a|=${lenA}, |b|=${lenB}</text>
            <text x="394" y="76" font-size="15" font-weight="900" fill="${Math.abs(dot) < 0.05 ? '#0e7490' : dot > 0 ? '#15803d' : '#dc2626'}">內積 a·b = ${fmt(dot, 2)}</text>
            <text x="394" y="102" font-size="13.5" font-weight="700" fill="#3b4cc0">柯西界限 |a||b| = ${lenA * lenB}</text>
            <text x="394" y="128" font-size="12.5" font-weight="700" fill="#b45309">${Math.abs(dot) < 0.05 ? '★ 垂直正交：內積剛好等於 0！' : Math.abs(Math.abs(dot) - lenA * lenB) < 0.05 ? '★ 平行：柯西不等式等號成立！' : dot < 0 ? '⚠️ 鈍角：內積為負數！' : '有號正射影長 = ' + fmt(projLen, 2)}</text>
          `),
          formula: `a · b = |a||b| cos${deg}° = ${fmt(dot, 2)}（≤ |a||b| = ${lenA * lenB}）`,
          explains: [
            `向量內積就是「向量 a 在 b 上的有號正射影長度」乘上 |b|，是一個純量數字！`,
            `因為 |cosθ| ≤ 1，所以 |a·b| ≤ |a||b|（柯西不等式），只有在 θ=0° 或 180° 兩向量平行時等號才成立！`,
            `破除迷思：垂直（90°）時內積為 0；超過 90° 成鈍角時投影跑到反方向，內積會變負數！`,
          ],
        };
      }

      case 211: {
        const a = p1 * 0.5, b = 0, c = p2 * 0.5, d = 1;
        const det = a * d - b * c;
        const ox = 250, oy = 225, sc = 52;
        const P = (x, y) => [ox + (a * x + c * y) * sc, oy - (b * x + d * y) * sc];
        const [p00, p10, p11, p01] = [P(0, 0), P(1, 0), P(1, 1), P(0, 1)];
        const poly = [p00, p10, p11, p01].map(([x, y]) => `${fmt(x, 1)},${fmt(y, 1)}`).join(' ');
        const flat = Math.abs(det) < 0.01;
        return {
          svg: svgWrap(`
            <rect x="10" y="10" width="620" height="320" rx="14" fill="#f8fbff" stroke="#cbd5e1"/>
            ${axes(ox, oy)}
            <rect x="${ox}" y="${oy - sc}" width="${sc}" height="${sc}" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 4"/>
            <polygon points="${poly}" fill="${flat ? 'rgba(220,38,38,0.22)' : 'rgba(59,76,192,0.22)'}" stroke="${flat ? '#dc2626' : '#3b4cc0'}" stroke-width="3"/>
            <line x1="${ox}" y1="${oy}" x2="${fmt(p10[0], 1)}" y2="${fmt(p10[1], 1)}" stroke="#dc2626" stroke-width="3.8"/>
            <line x1="${ox}" y1="${oy}" x2="${fmt(p01[0], 1)}" y2="${fmt(p01[1], 1)}" stroke="#16a34a" stroke-width="3.8"/>
            <circle data-drag="p1" cx="${fmt(p10[0], 1)}" cy="${fmt(p10[1], 1)}" r="9.5" fill="#dc2626" stroke="#fff" stroke-width="2.5" style="cursor:grab;"/>
            <circle data-drag="p2" cx="${fmt(p01[0], 1)}" cy="${fmt(p01[1], 1)}" r="9.5" fill="#16a34a" stroke="#fff" stroke-width="2.5" style="cursor:grab;"/>
            <rect x="386" y="22" width="228" height="128" rx="12" fill="#fff" stroke="${flat ? '#dc2626' : '#3b4cc0'}" stroke-width="2"/>
            <text x="400" y="50" font-size="14" font-weight="800" fill="#1e293b">變換矩陣 A = [[${fmt(a, 1)}, ${fmt(c, 1)}], [0, 1]]</text>
            <text x="400" y="80" font-size="16" font-weight="900" fill="${flat ? '#dc2626' : '#15803d'}">det(A) = ${fmt(det, 2)}</text>
            <text x="400" y="106" font-size="13.5" font-weight="700" fill="#3b4cc0">新面積 = |det(A)| = ${fmt(Math.abs(det), 2)}</text>
            <text x="400" y="132" font-size="12.5" font-weight="800" fill="${flat ? '#dc2626' : '#b45309'}">${flat ? '⚠️ 面積歸零壓扁成線，無反矩陣！' : det < 0 ? '🔄 det<0 代表平面發生鏡射翻面！' : '虛線方格＝原單位面積 1'}</text>
          `),
          formula: `det(A) = ${fmt(det, 2)}｜面積縮放倍率 |det(A)| = ${fmt(Math.abs(det), 2)}`,
          explains: [
            `二階矩陣的兩行就是基底向量 e₁(紅) 與 e₂(綠) 變換後的新落點，原本的 1×1 虛線正方形立刻變形！`,
            `變形後的平行四邊形面積正好等於行列式絕對值 |det(A)| = ${fmt(Math.abs(det), 2)}；負值代表發生鏡射翻面！`,
            `破除迷思：當 det(A) = 0 時整個 2D 平面被壓扁成 1D 線段（面積 0），資訊流失無法倒推，故沒有反矩陣！`,
          ],
        };
      }

      case 212: {
        const prev = p1 / 100, fp = p2 / 100, sens = 0.95;
        const tpCount = Math.round(10000 * prev * sens);
        const fnCount = Math.round(10000 * prev * (1 - sens));
        const fpCount = Math.round(10000 * (1 - prev) * fp);
        const tnCount = 10000 - tpCount - fnCount - fpCount;
        const postProb = (tpCount / (tpCount + fpCount)) * 100;
        const sickW = Math.max(24, Math.round(320 * prev * 2.2));
        const healthyW = 320 - sickW;
        const tpH = Math.round(210 * sens);
        const fpH = Math.max(14, Math.round(210 * fp));
        return {
          svg: svgWrap(`
            <rect x="10" y="10" width="620" height="320" rx="14" fill="#f8fbff" stroke="#cbd5e1"/>
            <text x="36" y="38" font-size="15" font-weight="800" fill="#1e293b">10,000 人樣本空間面積切割（盛行率 ${p1}%、偽陽性 ${p2}%）</text>
            <rect x="36" y="56" width="${sickW}" height="${tpH}" fill="#dc2626" stroke="#fff" stroke-width="2"/>
            <rect x="36" y="${56 + tpH}" width="${sickW}" height="${210 - tpH}" fill="#fca5a5" stroke="#fff" stroke-width="2"/>
            <rect x="${36 + sickW}" y="56" width="${healthyW}" height="${fpH}" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
            <rect x="${36 + sickW}" y="${56 + fpH}" width="${healthyW}" height="${210 - fpH}" fill="#dbeafe" stroke="#fff" stroke-width="2"/>
            <text x="42" y="294" font-size="13" font-weight="800" fill="#dc2626">■ 真陽性 ${tpCount} 人</text>
            <text x="172" y="294" font-size="13" font-weight="800" fill="#b45309">■ 偽陽性 ${fpCount} 人</text>
            <text x="305" y="294" font-size="13" font-weight="700" fill="#2563eb">■ 健康陰性 ${tnCount} 人</text>
            <rect x="378" y="56" width="234" height="210" rx="14" fill="#fff" stroke="#3b4cc0" stroke-width="2"/>
            <text x="394" y="88" font-size="14" font-weight="800" fill="#1e293b">所有呈陽性總人數：</text>
            <text x="394" y="114" font-size="14" font-weight="700" fill="#334155">${tpCount} + ${fpCount} = ${tpCount + fpCount} 人</text>
            <line x1="394" y1="132" x2="594" y2="132" stroke="#e2e8f0"/>
            <text x="394" y="160" font-size="14" font-weight="800" fill="#dc2626">P(真患病 | 篩檢陽性)</text>
            <text x="394" y="198" font-size="28" font-weight="900" fill="${postProb < 50 ? '#dc2626' : '#15803d'}">${fmt(postProb, 1)}%</text>
            <text x="394" y="232" font-size="12.5" font-weight="700" fill="#64748b">${postProb < 50 ? '⚠️ 偽陽性人數竟然反超真陽性！' : '✓ 盛行率高或偽陽低，可信度大增！'}</text>
          `),
          formula: `P(患病|陽性) = ${tpCount} / (${tpCount} + ${fpCount}) ≈ ${fmt(postProb, 1)}%`,
          explains: [
            `條件機率 P(患病|陽性) 就是把目光只鎖定在「紅色真陽性＋橘色偽陽性」這 ${tpCount + fpCount} 人裡算占比！`,
            `當疾病盛行率只有 ${p1}% 時，健康母數非常龐大，乘上 ${p2}% 偽陽性就會產出 ${fpCount} 位誤報者！`,
            `破除迷思：快篩 95% 準確率是 P(陽性|患病)，絕不等於「驗出陽性就有 95% 患病」（P(患病|陽性)）！`,
          ],
        };
      }

      case 213: {
        const yaw = rad(p1), pz = p2;
        const pitch = rad(26);
        const proj = (x, y, z) => {
          const x1 = x * Math.cos(yaw) - y * Math.sin(yaw);
          const y1 = x * Math.sin(yaw) + y * Math.cos(yaw);
          const sx = 240 + x1 * 34;
          const sy = 215 + y1 * 34 * Math.sin(pitch) - z * 30 * Math.cos(pitch);
          return [sx, sy];
        };
        const planePts = [proj(-3.2, -3.2, 0), proj(3.2, -3.2, 0), proj(3.2, 3.2, 0), proj(-3.2, 3.2, 0)].map(([x, y]) => `${fmt(x, 1)},${fmt(y, 1)}`).join(' ');
        const O = proj(0, 0, 0), X = proj(3.8, 0, 0), Y = proj(0, 3.8, 0), Z = proj(0, 0, 4.5);
        const H = proj(1.2, 1.0, 0), P = proj(1.2, 1.0, pz), Q = proj(1.2, -2.0, 0);
        return {
          svg: svgWrap(`
            <rect x="10" y="10" width="620" height="320" rx="14" fill="#f8fbff" stroke="#cbd5e1"/>
            <polygon data-drag="p1" points="${planePts}" fill="rgba(14,116,144,0.16)" stroke="#0e7490" stroke-width="2.4" style="cursor:ew-resize;"/>
            <line x1="${fmt(O[0], 1)}" y1="${fmt(O[1], 1)}" x2="${fmt(X[0], 1)}" y2="${fmt(X[1], 1)}" stroke="#94a3b8" stroke-width="1.8"/>
            <line x1="${fmt(O[0], 1)}" y1="${fmt(O[1], 1)}" x2="${fmt(Y[0], 1)}" y2="${fmt(Y[1], 1)}" stroke="#94a3b8" stroke-width="1.8"/>
            <line x1="${fmt(O[0], 1)}" y1="${fmt(O[1], 1)}" x2="${fmt(Z[0], 1)}" y2="${fmt(Z[1], 1)}" stroke="#3b4cc0" stroke-width="2.2"/>
            <line x1="${fmt(H[0], 1)}" y1="${fmt(H[1], 1)}" x2="${fmt(P[0], 1)}" y2="${fmt(P[1], 1)}" stroke="#dc2626" stroke-width="3.5" stroke-dasharray="6 4"/>
            <line x1="${fmt(H[0], 1)}" y1="${fmt(H[1], 1)}" x2="${fmt(Q[0], 1)}" y2="${fmt(Q[1], 1)}" stroke="#16a34a" stroke-width="2.8"/>
            <line x1="${fmt(P[0], 1)}" y1="${fmt(P[1], 1)}" x2="${fmt(Q[0], 1)}" y2="${fmt(Q[1], 1)}" stroke="#f59e0b" stroke-width="2.6"/>
            <circle cx="${fmt(H[0], 1)}" cy="${fmt(H[1], 1)}" r="6" fill="#16a34a"/><circle cx="${fmt(P[0], 1)}" cy="${fmt(P[1], 1)}" r="8" fill="#dc2626" stroke="#fff" stroke-width="2"/>
            <text x="${fmt(P[0] + 10, 1)}" y="${fmt(P[1], 1)}" font-size="14" font-weight="800" fill="#dc2626">P（高度 z=${pz}）</text>
            <text x="${fmt(H[0] + 10, 1)}" y="${fmt(H[1] + 14, 1)}" font-size="13.5" font-weight="800" fill="#15803d">正射影 H</text>
            <rect x="412" y="24" width="202" height="148" rx="12" fill="#fff" stroke="#cbd5e1" stroke-width="1.8"/>
            <text x="426" y="52" font-size="14.5" font-weight="800" fill="#0e7490">偽 3D 空間向量視角</text>
            <text x="426" y="80" font-size="13.5" font-weight="700" fill="#1e293b">視角旋轉：${p1}°</text>
            <text x="426" y="106" font-size="14" font-weight="900" fill="#dc2626">距離 d(P, E) = ${pz}</text>
            <text x="426" y="134" font-size="12.5" font-weight="700" fill="#3b4cc0">三垂線：PH⊥E 且 HQ⊥L</text>
            <text x="426" y="156" font-size="12.5" font-weight="700" fill="#b45309">⇒ 斜線 PQ 必垂直 L！</text>
          `),
          formula: `視角 ${p1}°｜PH 沿法向量 n 垂直平面 E，d(P, E) = ${pz}`,
          explains: [
            `左右拖曳藍色平面可自由旋轉 3D 視角！紅虛線 PH 沿著法向量垂直落下平面 E，長度即點到平面距離！`,
            `三垂線定理：高 PH 垂直平面、平面內 HQ 垂直邊線 L，就能推出空間斜線 PQ 也必然垂直 L！`,
            `破除迷思：3D 空間中不平行的兩條直線可以上下錯開永不相交（歪斜線），轉動視角就能一眼看出！`,
          ],
        };
      }

      case 214: {
        const e = p1 / 10;
        const cx = 245, cy = 172;
        let curveSvg = '', name = '', eq = '';
        if (e < 0.05) {
          name = '圓形（e = 0）'; eq = 'x² + y² = r²';
          curveSvg = `<circle cx="${cx}" cy="${cy}" r="96" fill="rgba(59,76,192,0.1)" stroke="#3b4cc0" stroke-width="3.2"/>`;
        } else if (e < 0.96) {
          const rx = 115, ry = rx * Math.sqrt(1 - e * e), cf = rx * e;
          name = `橢圓（e = ${fmt(e, 1)} < 1）`; eq = 'PF₁ + PF₂ = 2a（a 最大）';
          curveSvg = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${fmt(ry, 1)}" fill="rgba(59,76,192,0.1)" stroke="#3b4cc0" stroke-width="3.2"/><circle cx="${fmt(cx - cf, 1)}" cy="${cy}" r="5.5" fill="#dc2626"/><circle cx="${fmt(cx + cf, 1)}" cy="${cy}" r="5.5" fill="#dc2626"/>`;
        } else if (e <= 1.05) {
          name = '拋物線（e = 1.0）'; eq = 'PF = P 到準線距離';
          const pts = [];
          for (let y = -115; y <= 115; y += 5) pts.push(`${fmt(cx - 55 + (y * y) / 95, 1)},${cy + y}`);
          curveSvg = `<polyline points="${pts.join(' ')}" fill="none" stroke="#16a34a" stroke-width="3.4"/><line x1="${cx - 95}" y1="36" x2="${cx - 95}" y2="308" stroke="#f59e0b" stroke-width="2.4" stroke-dasharray="6 4"/><circle cx="${cx - 15}" cy="${cy}" r="6" fill="#dc2626"/>`;
        } else {
          const a = 48, b = a * Math.sqrt(e * e - 1), cf = a * e;
          name = `雙曲線（e = ${fmt(e, 1)} > 1）`; eq = '|PF₁ − PF₂| = 2a（c 最大）';
          const pR = [], pL = [];
          for (let t = -1.35; t <= 1.35; t += 0.08) {
            const x = a * Math.cosh(t), y = b * Math.sinh(t);
            if (Math.abs(y) < 130 && x < 170) {
              pR.push(`${fmt(cx + x, 1)},${fmt(cy - y, 1)}`);
              pL.push(`${fmt(cx - x, 1)},${fmt(cy - y, 1)}`);
            }
          }
          curveSvg = `<line x1="${cx - 140}" y1="${cy + 140 * (b / a)}" x2="${cx + 140}" y2="${cy - 140 * (b / a)}" stroke="#94a3b8" stroke-dasharray="5 5"/><line x1="${cx - 140}" y1="${cy - 140 * (b / a)}" x2="${cx + 140}" y2="${cy + 140 * (b / a)}" stroke="#94a3b8" stroke-dasharray="5 5"/><polyline points="${pR.join(' ')}" fill="none" stroke="#dc2626" stroke-width="3.2"/><polyline points="${pL.join(' ')}" fill="none" stroke="#dc2626" stroke-width="3.2"/><circle cx="${fmt(cx - cf, 1)}" cy="${cy}" r="5.5" fill="#dc2626"/><circle cx="${fmt(cx + cf, 1)}" cy="${cy}" r="5.5" fill="#dc2626"/>`;
        }
        return {
          svg: svgWrap(`
            <rect x="10" y="10" width="620" height="320" rx="14" fill="#f8fbff" stroke="#cbd5e1"/>
            ${axes(cx, cy)}
            ${curveSvg}
            <rect x="404" y="24" width="212" height="106" rx="12" fill="#fff" stroke="#cbd5e1" stroke-width="1.8"/>
            <text x="418" y="54" font-size="15" font-weight="900" fill="#1e293b">${name}</text>
            <text x="418" y="82" font-size="13.5" font-weight="700" fill="#3b4cc0">${eq}</text>
            <text x="418" y="110" font-size="12.5" font-weight="700" fill="#b45309">拉動 e：0圓 → 橢圓 → 1拋 → 雙曲</text>
          `),
          formula: `離心率 e = ${fmt(e, 1)} → ${name}｜${eq}`,
          explains: [
            `離心率 e = c/a 像一把萬能變形尺：e=0 是正圓，拉開成 0<e<1 變成橢圓！`,
            `當離心率正好等於 1.0 時曲線張開成拋物線，超過 1.0 則裂成兩支對稱雙曲線並出現漸近線！`,
            `破除迷思：橢圓是 a 最大（a²=b²+c²），雙曲線焦點在外面所以 c 最大（c²=a²+b²）！`,
          ],
        };
      }

      case 215: {
        const k = Math.round(p1), tail = Math.round(p2) === 1;
        const pctMap = { 1: 68, 2: 95, 3: 99.7 };
        const pct = pctMap[k] || 68;
        const tailPct = fmt((100 - pct) / 2, 2);
        const mapX = (z) => 320 + z * 72, mapY = (y) => 260 - y * 420;
        const bell = [], fill = [];
        for (let z = -3.6; z <= 3.6; z += 0.1) {
          const y = Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
          bell.push(`${fmt(mapX(z), 1)},${fmt(mapY(y), 1)}`);
          const inArea = tail ? z >= k : Math.abs(z) <= k;
          if (inArea) fill.push(`${fmt(mapX(z), 1)},${fmt(mapY(y), 1)}`);
        }
        const polyPts = fill.length
          ? `${tail ? mapX(k) : mapX(-k)},260 ${fill.join(' ')} ${tail ? mapX(3.6) : mapX(k)},260`
          : '';
        return {
          svg: svgWrap(`
            <rect x="10" y="10" width="620" height="320" rx="14" fill="#f8fbff" stroke="#cbd5e1"/>
            <line x1="40" y1="260" x2="600" y2="260" stroke="#334155" stroke-width="2.2"/>
            ${polyPts ? `<polygon points="${polyPts}" fill="${tail ? 'rgba(220,38,38,0.34)' : 'rgba(59,76,192,0.28)'}"/>` : ''}
            <polyline points="${bell.join(' ')}" fill="none" stroke="#1e3a8a" stroke-width="3.2"/>
            ${[-3, -2, -1, 0, 1, 2, 3].map((z) => `<line x1="${mapX(z)}" y1="255" x2="${mapX(z)}" y2="265" stroke="#475569"/><text x="${mapX(z)}" y="282" text-anchor="middle" font-size="12.5" font-weight="700" fill="#475569">${z === 0 ? 'μ' : (z > 0 ? `+${z}σ` : `${z}σ`)}</text>`).join('')}
            <text x="320" y="54" text-anchor="middle" font-size="18" font-weight="900" fill="${tail ? '#dc2626' : '#1d4ed8'}">${tail ? `右單尾（> μ + ${k}σ）機率 ≈ ${tailPct}%` : `中間區間（μ ± ${k}σ）機率 ≈ ${pct}%`}</text>
            <text x="320" y="312" text-anchor="middle" font-size="13.5" font-weight="700" fill="#b45309">${tail ? `⚠️ 單尾要把雙尾 (100% − ${pct}%) 除以 2 才是 ${tailPct}%！` : '口訣：1σ 佔 68%、2σ 佔 95%、3σ 佔 99.7%'}</text>
          `),
          formula: tail ? `P(X > μ + ${k}σ) ≈ ${tailPct}%` : `P(μ − ${k}σ ≤ X ≤ μ + ${k}σ) ≈ ${pct}%`,
          explains: [
            `常態分布鐘形曲線左右完美對稱，總面積恆為 100%，中心點是平均數 μ！`,
            `記憶黃金比例：±1σ 涵蓋 68%、±2σ 涵蓋 95%、±3σ 幾乎包辦 99.7%！`,
            `破除迷思：問「超過 μ + 2σ」只看右邊單尾，必須把剩下的 5% 除以 2，答案是 2.5% 而不是 5%！`,
          ],
        };
      }

      case 216: {
        const r = p1 / 10, n = Math.round(p2);
        const conv = Math.abs(r) < 1;
        const limitVal = conv ? 1 / (1 - r) : null;
        let sum = 0;
        const pts = [];
        for (let i = 0; i < n; i++) {
          sum += Math.pow(r, i);
          const x = 70 + (i / Math.max(1, n - 1)) * 460;
          const y = clamp(220 - sum * 55, 34, 300);
          pts.push([x, y, sum]);
        }
        return {
          svg: svgWrap(`
            <rect x="10" y="10" width="620" height="320" rx="14" fill="#f8fbff" stroke="#cbd5e1"/>
            ${axes(62, 220, 'n', 'Sₙ')}
            ${conv ? `<line x1="62" y1="${clamp(220 - limitVal * 55, 34, 300)}" x2="585" y2="${clamp(220 - limitVal * 55, 34, 300)}" stroke="#16a34a" stroke-width="2.4" stroke-dasharray="6 4"/><text x="455" y="${clamp(212 - limitVal * 55, 44, 290)}" font-size="13.5" font-weight="800" fill="#15803d">極限 S = ${fmt(limitVal, 2)}</text>` : ''}
            <polyline points="${pts.map((p) => `${fmt(p[0], 1)},${fmt(p[1], 1)}`).join(' ')}" fill="none" stroke="${conv ? '#3b4cc0' : '#dc2626'}" stroke-width="3"/>
            ${pts.map((p) => `<circle cx="${fmt(p[0], 1)}" cy="${fmt(p[1], 1)}" r="5" fill="${conv ? '#3b4cc0' : '#dc2626'}"/>`).join('')}
            <rect x="358" y="22" width="256" height="84" rx="12" fill="#fff" stroke="${conv ? '#16a34a' : '#dc2626'}" stroke-width="2"/>
            <text x="372" y="48" font-size="14.5" font-weight="800" fill="#1e293b">公比 r = ${fmt(r, 1)}｜前 ${n} 項和 = ${fmt(sum, 2)}</text>
            <text x="372" y="76" font-size="14.5" font-weight="900" fill="${conv ? '#15803d' : '#dc2626'}">${conv ? `✅ 收斂至 1/(1−r) = ${fmt(limitVal, 2)}` : '⚠️ |r| ≥ 1 發散（爆衝或振盪）！'}</text>
          `),
          formula: conv ? `r = ${fmt(r, 1)} 收斂｜S∞ = 1/(1−${fmt(r, 1)}) = ${fmt(limitVal, 2)}` : `r = ${fmt(r, 1)} 發散（無極限）`,
          explains: [
            `每次加上下一項 rᵏ，當 −1 < r < 1 時新增的量越來越微小，總和穩穩貼近綠色極限線！`,
            `即使 r 為負數（如 −0.5），部分和會上下震盪但幅度持續縮減，仍會收斂到 a₁/(1−r)！`,
            `破除迷思：r = −1 時總和在 1 與 0 之間永遠跳動停不下來，屬於「發散」絕不是收斂到 0.5！`,
          ],
        };
      }

      case 217: {
        const dx = p1 / 10, x0 = p2 * 0.5;
        const f = (x) => 0.35 * x * x;
        const fp = (x) => 0.7 * x;
        const y0 = f(x0), x1 = x0 + dx, y1 = f(x1);
        const mSec = (y1 - y0) / dx, mTan = fp(x0);
        const mapX = (x) => 270 + x * 62, mapY = (y) => 265 - y * 44;
        const pts = [];
        for (let x = -3.8; x <= 4.4; x += 0.1) pts.push(`${fmt(mapX(x), 1)},${fmt(mapY(f(x)), 1)}`);
        const linePts = (m) => `${fmt(mapX(x0 - 2.2), 1)},${fmt(mapY(y0 - 2.2 * m), 1)} ${fmt(mapX(x0 + 2.8), 1)},${fmt(mapY(y0 + 2.8 * m), 1)}`;
        return {
          svg: svgWrap(`
            <rect x="10" y="10" width="620" height="320" rx="14" fill="#f8fbff" stroke="#cbd5e1"/>
            ${axes(270, 265)}
            <polyline points="${pts.join(' ')}" fill="none" stroke="#1e3a8a" stroke-width="3.2"/>
            <polyline points="${linePts(mTan)}" fill="none" stroke="#16a34a" stroke-width="2.5" stroke-dasharray="6 4"/>
            <polyline points="${linePts(mSec)}" fill="none" stroke="#f59e0b" stroke-width="3"/>
            <circle cx="${fmt(mapX(x0), 1)}" cy="${fmt(mapY(y0), 1)}" r="7.5" fill="#dc2626" stroke="#fff" stroke-width="2"/>
            <circle data-drag="p1" cx="${fmt(mapX(x1), 1)}" cy="${clamp(mapY(y1), 24, 310)}" r="9.5" fill="#2563eb" stroke="#fff" stroke-width="2.5" style="cursor:ew-resize;"/>
            <rect x="26" y="22" width="276" height="106" rx="12" fill="#fff" stroke="#cbd5e1" stroke-width="1.8"/>
            <text x="40" y="48" font-size="14" font-weight="800" fill="#1e293b">間距 Δx = ${fmt(dx, 1)}（拉近藍點 Q→紅點 P）</text>
            <text x="40" y="76" font-size="14.5" font-weight="800" fill="#b45309">橘色割線斜率 = ${fmt(mSec, 3)}</text>
            <text x="40" y="104" font-size="14.5" font-weight="900" fill="#15803d">綠色切線導數 f'(${fmt(x0, 1)}) = ${fmt(mTan, 3)}</text>
          `),
          formula: `Δx = ${fmt(dx, 1)}｜割線斜率 ${fmt(mSec, 3)} → 切線導數 ${fmt(mTan, 3)}`,
          explains: [
            `連接紅點 P 與藍點 Q 的橘線是「割線」，代表區間 [x₀, x₀+Δx] 上的平均變化率！`,
            `往左拖曳藍點 Q 讓 Δx 逼近 0，橘色割線越轉越貼合綠色切線，斜率極限就是導數 f'(x₀)！`,
            `破除迷思：切線定義是割線的極限位置，反映局部瞬時斜率，並非規定整條曲線只能交於一點！`,
          ],
        };
      }

      case 218: {
        const xv = p1 * 0.2, trap = Math.round(p2) === 1;
        const f = (x) => (trap ? 0.3 * x * x * x : 0.45 * (x * x * x - 3 * x));
        const fp = (x) => (trap ? 0.9 * x * x : 0.45 * (3 * x * x - 3));
        const fpp = (x) => (trap ? 1.8 * x : 2.7 * x);
        const mapX = (x) => 310 + x * 92, mapY = (y) => 172 - y * 56;
        const pts = [];
        for (let x = -2.4; x <= 2.4; x += 0.08) pts.push(`${fmt(mapX(x), 1)},${clamp(mapY(f(x)), 24, 316)}`);
        const yv = f(xv), sl = fp(xv), cv = fpp(xv);
        const stat = Math.abs(sl) < 0.08 ? (trap ? '⚠️ 駐點但非極值（f\'沒變號）' : cv < 0 ? '★ 局部極大值！' : '★ 局部極小值！') : sl > 0 ? '↗ f\'(x)>0 遞增中' : '↘ f\'(x)<0 遞減中';
        return {
          svg: svgWrap(`
            <rect x="10" y="10" width="620" height="320" rx="14" fill="#f8fbff" stroke="#cbd5e1"/>
            ${axes(310, 172)}
            <polyline points="${pts.join(' ')}" fill="none" stroke="#3b4cc0" stroke-width="3.2"/>
            <line x1="${fmt(mapX(xv - 0.55), 1)}" y1="${clamp(mapY(yv - 0.55 * sl), 24, 316)}" x2="${fmt(mapX(xv + 0.55), 1)}" y2="${clamp(mapY(yv + 0.55 * sl), 24, 316)}" stroke="#f59e0b" stroke-width="3.2"/>
            <circle cx="${fmt(mapX(xv), 1)}" cy="${clamp(mapY(yv), 24, 316)}" r="8" fill="#dc2626" stroke="#fff" stroke-width="2"/>
            <rect x="24" y="22" width="268" height="110" rx="12" fill="#fff" stroke="#cbd5e1" stroke-width="1.8"/>
            <text x="38" y="48" font-size="14" font-weight="800" fill="#1e293b">${trap ? 'y = 0.3x³（經典陷阱函數）' : 'y = 0.45(x³ − 3x)'}</text>
            <text x="38" y="74" font-size="13.5" font-weight="800" fill="#b45309">x=${fmt(xv, 1)}｜f'(x)=${fmt(sl, 2)}｜f''(x)=${fmt(cv, 2)}</text>
            <text x="38" y="104" font-size="14" font-weight="900" fill="${stat.includes('⚠️') ? '#dc2626' : '#15803d'}">${stat}</text>
          `),
          formula: `x = ${fmt(xv, 1)}｜f'(x) = ${fmt(sl, 2)}｜f''(x) = ${fmt(cv, 2)}`,
          explains: [
            `一階導數 f'(x) 是切線斜率：由正變負出現極大值，由負變正出現極小值！`,
            `二階導數 f''(x) 控制凹凸性：f''>0 凹向上（微笑）、f''<0 凹向下（哭臉），變號處為反曲點！`,
            `破除迷思：切換到陷阱函數 y = x³，在 x = 0 雖然 f'(0) = 0 切線水平，但左右斜率皆正沒變號，因此不是極值！`,
          ],
        };
      }

      case 219: {
        const n = Math.round(p1), isSin = Math.round(p2) === 1;
        const mapX = (x) => 68 + x * 480, mapY = (y) => (isSin ? 175 - y * 100 : 275 - y * 210);
        const f = (x) => (isSin ? Math.sin(2 * Math.PI * x) : x * x);
        let rSum = 0;
        const rects = [];
        for (let i = 0; i < n; i++) {
          const xm = (i + 0.5) / n, h = f(xm);
          rSum += h * (1 / n);
          const xL = mapX(i / n), w = 480 / n;
          const y0 = mapY(0), y1 = mapY(h);
          rects.push(`<rect x="${fmt(xL, 1)}" y="${fmt(Math.min(y0, y1), 1)}" width="${fmt(w, 1)}" height="${fmt(Math.abs(y1 - y0), 1)}" fill="${h >= 0 ? 'rgba(59,76,192,0.32)' : 'rgba(220,38,38,0.32)'}" stroke="${h >= 0 ? '#3b4cc0' : '#dc2626'}" stroke-width="1"/>`);
        }
        const curve = [];
        for (let i = 0; i <= 80; i++) curve.push(`${fmt(mapX(i / 80), 1)},${fmt(mapY(f(i / 80)), 1)}`);
        const exact = isSin ? 0 : 1 / 3;
        return {
          svg: svgWrap(`
            <rect x="10" y="10" width="620" height="320" rx="14" fill="#f8fbff" stroke="#cbd5e1"/>
            ${axes(68, mapY(0))}
            ${rects.join('')}
            <polyline points="${curve.join(' ')}" fill="none" stroke="#0f172a" stroke-width="3"/>
            <rect x="332" y="20" width="282" height="86" rx="12" fill="#fff" stroke="#cbd5e1" stroke-width="1.8"/>
            <text x="346" y="46" font-size="14" font-weight="800" fill="#1e293b">分割矩形數 n = ${n}</text>
            <text x="346" y="72" font-size="14.5" font-weight="900" fill="#3b4cc0">黎曼和 ≈ ${fmt(rSum, 4)}（真值 ${fmt(exact, 4)}）</text>
            <text x="346" y="96" font-size="12.5" font-weight="700" fill="${isSin ? '#dc2626' : '#15803d'}">${isSin ? '⚠️ 藍正紅負抵銷 → 定積分 = 0！' : '切越細（n 越大）越貼合精確積分！'}</text>
          `),
          formula: `n = ${n}｜黎曼和 ≈ ${fmt(rSum, 4)}（精確積分 ${fmt(exact, 4)}）`,
          explains: [
            `黎曼和把彎曲面積切成 n 條長方形累加：n 越大階梯鋸齒越小，極限值就是定積分！`,
            `對 y = x² 在 [0, 1] 積分，矩形面積總和會穩穩收斂到精確值 1/3 ≈ 0.3333！`,
            `破除迷思：切到 sin(2πx) 可看見 x 軸下方紅塊記為負值，與上方藍塊抵銷成 0——定積分是「有號面積」！`,
          ],
        };
      }

      case 220: {
        const xv = p1 * 0.25, dx = p2 * 0.1;
        const f = (t) => 0.22 * t * t + 0.5;
        const A = (x) => (0.22 / 3) * x * x * x + 0.5 * x;
        const mapX = (t) => 70 + t * 105, mapY = (y) => 270 - y * 48;
        const curve = [], area = [`${mapX(0)},270`];
        for (let t = 0; t <= 4.5; t += 0.1) {
          curve.push(`${fmt(mapX(t), 1)},${fmt(mapY(f(t)), 1)}`);
          if (t <= xv + 0.01) area.push(`${fmt(mapX(t), 1)},${fmt(mapY(f(t)), 1)}`);
        }
        area.push(`${fmt(mapX(xv), 1)},270`);
        const dA = A(xv + dx) - A(xv), ratio = dA / dx, hCur = f(xv);
        return {
          svg: svgWrap(`
            <rect x="10" y="10" width="620" height="320" rx="14" fill="#f8fbff" stroke="#cbd5e1"/>
            ${axes(70, 270, 't', 'y')}
            <polygon points="${area.join(' ')}" fill="rgba(59,76,192,0.22)"/>
            <rect x="${fmt(mapX(xv), 1)}" y="${fmt(mapY(hCur), 1)}" width="${fmt(dx * 105, 1)}" height="${fmt(270 - mapY(hCur), 1)}" fill="rgba(245,158,11,0.55)" stroke="#d97706" stroke-width="2"/>
            <polyline points="${curve.join(' ')}" fill="none" stroke="#1e3a8a" stroke-width="3.2"/>
            <rect x="330" y="22" width="284" height="106" rx="12" fill="#fff" stroke="#cbd5e1" stroke-width="1.8"/>
            <text x="344" y="48" font-size="14" font-weight="800" fill="#1e293b">累積面積 A(${fmt(xv, 2)}) = ${fmt(A(xv), 2)}</text>
            <text x="344" y="74" font-size="14" font-weight="800" fill="#b45309">橘薄片 ΔA/Δx = ${fmt(ratio, 3)}</text>
            <text x="344" y="102" font-size="14.5" font-weight="900" fill="#15803d">當下高度 f(${fmt(xv, 2)}) = ${fmt(hCur, 3)} → A'(x)=f(x)!</text>
          `),
          formula: `ΔA / Δx = ${fmt(ratio, 3)} → f(${fmt(xv, 2)}) = ${fmt(hCur, 3)}`,
          explains: [
            `把面積視為右邊界 x 的函數 A(x) = ∫₀ˣ f(t)dt，右推一小步 Δx 會多出一條橘色薄片！`,
            `橘薄片面積 ΔA ≈ 高度 f(x) × 寬度 Δx，把 Δx 除過去並縮到極小，立刻得出 A'(x) = f(x)！`,
            `這就是微積分基本定理：微分與積分互為逆運算，求面積從此不必再硬算無窮黎曼和！`,
          ],
        };
      }

      case 221: {
        const n = Math.round(p1), isParab = Math.round(p2) === 1;
        const f = (x) => (isParab ? Math.sqrt(x) : 0.5 * x);
        const discs = [];
        let volPi = 0;
        for (let i = 0; i < n; i++) {
          const x = ((i + 0.5) / n) * 4;
          const r = f(x);
          volPi += r * r * (4 / n);
          const cx = 110 + x * 95;
          const ry = r * 42;
          const rx = Math.max(8, ry * 0.28);
          discs.push(`<ellipse cx="${fmt(cx, 1)}" cy="175" rx="${fmt(rx, 1)}" ry="${fmt(ry, 1)}" fill="rgba(59,76,192,0.18)" stroke="#3b4cc0" stroke-width="1.8"/>`);
        }
        const exactPi = isParab ? 8 : 64 / 12;
        return {
          svg: svgWrap(`
            <rect x="10" y="10" width="620" height="320" rx="14" fill="#f8fbff" stroke="#cbd5e1"/>
            <line x1="65" y1="175" x2="545" y2="175" stroke="#64748b" stroke-width="2" stroke-dasharray="6 4"/>
            ${discs.join('')}
            <rect x="355" y="22" width="258" height="96" rx="12" fill="#fff" stroke="#cbd5e1" stroke-width="1.8"/>
            <text x="370" y="48" font-size="14" font-weight="800" fill="#1e293b">${isParab ? 'y = √x（[0,4] 旋轉拋物面）' : 'y = 0.5x（[0,4] 旋轉圓錐）'}</text>
            <text x="370" y="76" font-size="15" font-weight="900" fill="#3b4cc0">圓盤和 ≈ ${fmt(volPi, 2)}π（真值 ${fmt(exactPi, 2)}π）</text>
            <text x="370" y="102" font-size="12.5" font-weight="700" fill="#b45309">每片體積 = π[f(x)]²Δx（半徑要平方！）</text>
          `),
          formula: `V = π∫₀⁴ [f(x)]² dx ≈ ${fmt(volPi, 2)}π（真值 ${fmt(exactPi, 2)}π）`,
          explains: [
            `曲線繞 x 軸旋轉 360° 會切出無數個立體圓盤，每片半徑正好是函數高度 f(x)！`,
            `把每片體積 π·r²·Δx 累加起來，切片數 n 越多，總體積越精準貼近 ${fmt(exactPi, 2)}π！`,
            `破除迷思：記得半徑要「平方」再積分；中空墊圈則是 π(R² − r²) 而不是 π(R − r)²！`,
          ],
        };
      }

      case 222: {
        const deg = p1, n = Math.round(p2);
        const r = 1.18, cx = 235, cy = 172, sc = 52;
        const pts = [];
        for (let k = 1; k <= n; k++) {
          const rk = Math.pow(r, k), ang = rad(k * deg);
          pts.push({ k, rk, degK: (k * deg) % 360, x: cx + rk * sc * Math.cos(ang), y: cy - rk * sc * Math.sin(ang) });
        }
        const z1 = pts[0], zn = pts[pts.length - 1];
        return {
          svg: svgWrap(`
            <rect x="10" y="10" width="620" height="320" rx="14" fill="#f8fbff" stroke="#cbd5e1"/>
            ${axes(cx, cy, 'Re 實軸', 'Im 虛軸')}
            <circle cx="${cx}" cy="${cy}" r="${sc}" fill="none" stroke="#cbd5e1" stroke-dasharray="4 4"/>
            ${pts.map((pt) => `<line x1="${cx}" y1="${cy}" x2="${fmt(pt.x, 1)}" y2="${fmt(pt.y, 1)}" stroke="${pt.k === n ? '#dc2626' : '#93c5fd'}" stroke-width="${pt.k === n ? 3.5 : 2}"/><circle cx="${fmt(pt.x, 1)}" cy="${fmt(pt.y, 1)}" r="${pt.k === n ? 8 : 5.5}" fill="${pt.k === n ? '#dc2626' : '#3b4cc0'}"/>`).join('')}
            <circle data-drag="p1" cx="${fmt(z1.x, 1)}" cy="${fmt(z1.y, 1)}" r="10" fill="#f59e0b" stroke="#fff" stroke-width="2.5" style="cursor:grab;"/>
            <rect x="394" y="24" width="220" height="122" rx="12" fill="#fff" stroke="#cbd5e1" stroke-width="1.8"/>
            <text x="408" y="52" font-size="14.5" font-weight="800" fill="#b45309">基準 z：r=1.18, θ=${deg}°</text>
            <text x="408" y="80" font-size="15" font-weight="900" fill="#dc2626">z^${n} 輻角 = ${n}×${deg}° = ${n * deg}°</text>
            <text x="408" y="106" font-size="13.5" font-weight="700" fill="#3b4cc0">長度 |z^${n}| = 1.18^${n} ≈ ${fmt(zn.rk, 2)}</text>
            <text x="408" y="132" font-size="12.5" font-weight="700" fill="#15803d">口訣：長度次方、角度乘 n 倍！</text>
          `),
          formula: `z^${n} = r^${n}(cos ${n * deg}° + i sin ${n * deg}°)｜|z^${n}| ≈ ${fmt(zn.rk, 2)}`,
          explains: [
            `複數平面把實部放橫軸、虛部放縱軸，複數相乘就是「長度相乘、逆時針轉動相加輻角」！`,
            `棣美弗定理：把 z 連乘 n 次，向量就像螺旋扇一樣每次轉 ${deg}°、長度連乘變 ${fmt(zn.rk, 2)}！`,
            `破除迷思：乘以虛數 i 就是逆時針轉 90°，連乘兩次轉 180° 剛好落在負實軸 −1（i² = −1）！`,
          ],
        };
      }

      case 223:
      default: {
        const n = Math.round(p1), p = p2 / 10;
        const mu = n * p, sigma = Math.sqrt(n * p * (1 - p));
        const comb = (nn, kk) => {
          let r = 1;
          for (let i = 1; i <= kk; i++) r = (r * (nn - i + 1)) / i;
          return r;
        };
        const probs = [];
        let maxP = 0;
        for (let k = 0; k <= n; k++) {
          const pr = comb(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
          probs.push(pr);
          if (pr > maxP) maxP = pr;
        }
        const barW = Math.min(26, 460 / (n + 1));
        const bars = probs.map((pr, k) => {
          const x = 70 + k * (460 / (n + 1));
          const h = (pr / Math.max(0.01, maxP)) * 175;
          const nearMu = Math.abs(k - mu) <= sigma;
          return `<rect x="${fmt(x, 1)}" y="${fmt(265 - h, 1)}" width="${fmt(barW - 2, 1)}" height="${fmt(h, 1)}" rx="3" fill="${nearMu ? '#3b4cc0' : '#93c5fd'}"/>`;
        });
        const muX = 70 + mu * (460 / (n + 1)) + barW / 2;
        return {
          svg: svgWrap(`
            <rect x="10" y="10" width="620" height="320" rx="14" fill="#f8fbff" stroke="#cbd5e1"/>
            <line x1="56" y1="265" x2="575" y2="265" stroke="#334155" stroke-width="2.2"/>
            ${bars.join('')}
            <line x1="${fmt(muX, 1)}" y1="68" x2="${fmt(muX, 1)}" y2="265" stroke="#dc2626" stroke-width="2.6" stroke-dasharray="6 4"/>
            <rect x="358" y="20" width="256" height="94" rx="12" fill="#fff" stroke="#cbd5e1" stroke-width="1.8"/>
            <text x="372" y="46" font-size="14.5" font-weight="800" fill="#1e293b">X ~ B(n=${n}, p=${fmt(p, 1)})</text>
            <text x="372" y="72" font-size="15" font-weight="900" fill="#dc2626">期望值 μ = np = ${fmt(mu, 1)}</text>
            <text x="372" y="98" font-size="14" font-weight="800" fill="#3b4cc0">標準差 σ = √(npq) ≈ ${fmt(sigma, 2)}</text>
          `),
          formula: `B(${n}, ${fmt(p, 1)})｜μ = ${fmt(mu, 1)}｜σ = √(${fmt(n * p * (1 - p), 2)}) ≈ ${fmt(sigma, 2)}`,
          explains: [
            `二項分布計算 n 次獨立試驗成功 k 次的機率，深藍長條標示距離期望值 μ ± 1σ 的主要集中區！`,
            `當 p = 0.5 時圖形完全對稱且變異數最大；隨著 n 越來越大，長條圖會自然逼近常態鐘形曲線！`,
            `破除迷思：變異數是 np(1−p) = ${fmt(n * p * (1 - p), 2)}，求「標準差 σ」一定要再開根號得 ${fmt(sigma, 2)}！`,
          ],
        };
      }
    }
  }

  // All 24 High School Hands-On Visual Missions (start unsolved & in-bounds, reveal solved & progress=100)
  const MISSIONS = {
    200: {
      goal: '把中心點調到 a = −1、半徑調到 r = 4，做出數線閉區間 [−5, 3]！',
      tip: '調整 a = −1、r = 4，檢查端點 a−r = −5、a+r = 3！',
      reward: '破關！|x + 1| ≤ 4 就是以 −1 為中心、左右各 4 格的 [−5, 3]！',
      start: [2, 2], reveal: { p1: -1, p2: 4, step: 0 },
      check(p1, p2) {
        const a = Math.round(p1), r = Math.round(p2);
        const ok = a === -1 && r === 4;
        return { ok, progress: ok ? 100 : Math.max(15, 100 - (Math.abs(a + 1) + Math.abs(r - 4)) * 18), hint: ok ? '🎉 達標！成功做出 [−5, 3]！' : `目前區間 [${a - r}, ${a + r}]，目標 [−5, 3]` };
      },
    },
    201: {
      goal: '讓 (x − 2) 剛好「整除」f(x) = x² − 3x + k（找到讓餘數 f(2) = 0 的 k）！',
      tip: '固定 c = 2，計算 2² − 3(2) + k = 0 → k = 2！',
      reward: '破關！f(2) = 0 時曲線穿過 (2, 0)，(x − 2) 成為因式！',
      start: [2, 6], reveal: { p1: 2, p2: 2, step: 1 },
      check(p1, p2) {
        const c = Math.round(p1), k = Math.round(p2), rem = c * c - 3 * c + k;
        const ok = c === 2 && rem === 0;
        return { ok, progress: ok ? 100 : Math.max(15, 95 - Math.abs(c - 2) * 20 - Math.abs(rem) * 14), hint: ok ? '🎉 整除達標！f(2) = 0！' : `目前 c=${c} 時餘數 f(${c}) = ${rem}（目標 c=2 且餘數=0）` };
      },
    },
    202: {
      goal: '把一次項係數 p 調成正數（p ≥ 3），親眼讓三次函數的波峰與波谷「完全消失」變單調！',
      tip: '把 p 拉到 3 以上，a 與 p 同號就不再有極值！',
      reward: '破關！記住學測必考：三次函數只有在 a、p 異號時才有極大與極小值！',
      start: [-4, 0], reveal: { p1: 4, p2: 0, step: 2 },
      check(p1) {
        const p = Math.round(p1), ok = p >= 3;
        return { ok, progress: ok ? 100 : clamp(Math.round(((p + 6) / 9) * 90), 10, 90), hint: ok ? '🎉 達標！極值消失變嚴格遞增！' : `目前 p = ${p}，請往右拉到 p ≥ 3` };
      },
    },
    203: {
      goal: '把底數 a 調到 0.5（滑桿=5），讓指數與對數函數雙雙反轉成「嚴格遞減」！',
      tip: '把底數滑桿拉到 5（代表 a = 0.5 < 1）！',
      reward: '破關！0 < a < 1 時兩條曲線皆遞減，解對數不等式去 log 務必變號！',
      start: [20, 2], reveal: { p1: 5, p2: 2, step: 2 },
      check(p1) {
        const ok = Math.round(p1) <= 6;
        return { ok, progress: ok ? 100 : clamp(Math.round(((30 - p1) / 24) * 90), 10, 90), hint: ok ? '🎉 達標！已進入 0<a<1 遞減區！' : `目前底數 a = ${fmt(p1 / 10, 1)}，請降到 ≤ 0.6` };
      },
    },
    204: {
      goal: '直接拖曳單位圓上橘點 P 到「第三象限」（185°～265°），讓 sinθ 與 cosθ 同時變負數！',
      tip: '拖曳橘點轉到左下角第三象限（185°～265°）！',
      reward: '破關！第三象限 x<0, y<0，所以 cosθ、sinθ 雙負、tanθ 反而是正的！',
      start: [45, 1], reveal: { p1: 225, p2: 1, step: 2 },
      check(p1) {
        const d = ((p1 % 360) + 360) % 360;
        const ok = d >= 185 && d <= 265;
        return { ok, progress: ok ? 100 : clamp(Math.round((1 - Math.abs(d - 225) / 225) * 90), 10, 90), hint: ok ? '🎉 達標！sinθ 與 cosθ 雙雙為負！' : `目前 θ = ${Math.round(d)}°，請轉到第三象限（185°~265°）` };
      },
    },
    205: {
      goal: '把夾角 ∠C 拉成「鈍角（≥ 115°）」，親眼讓 cosC 變負、對邊平方 c² 大於 a² + b²！',
      tip: '將 ∠C 往右拉超過 115°！',
      reward: '破關！鈍角三角形餘弦值為負，代入餘弦定理負負得正讓 c² > a² + b²！',
      start: [60, 6], reveal: { p1: 120, p2: 6, step: 2 },
      check(p1) {
        const ok = p1 >= 115;
        return { ok, progress: ok ? 100 : clamp(Math.round(((p1 - 30) / 85) * 90), 10, 90), hint: ok ? '🎉 達標！鈍角讓 cosC < 0！' : `目前 ∠C = ${Math.round(p1)}°，請拉到 ≥ 115°` };
      },
    },
    206: {
      goal: '直接拖曳紅點 P(x₀, y₀) 剛好落在直線 3x + 4y − 5 = 0 上，讓距離 d 歸零！',
      tip: '試著拖到 (−1, 2) 或 (3, −1)，讓 3x₀ + 4y₀ = 5！',
      reward: '破關！點在直線上時，代入方程式剛好等於 0，距離 d = 0！',
      start: [3, 4], reveal: { p1: -1, p2: 2, step: 1 },
      check(p1, p2) {
        const d = Math.abs(3 * Math.round(p1) + 4 * Math.round(p2) - 5) / 5;
        const ok = d < 0.05;
        return { ok, progress: ok ? 100 : clamp(Math.round(100 - d * 20), 10, 90), hint: ok ? '🎉 達標！紅點精準落在直線上！' : `目前距離 d = ${fmt(d, 2)}，請把 P 拖到直線上使 d = 0` };
      },
    },
    207: {
      goal: '只靠調整「離群點偏移量」，把原本 r > 0.9 的高相關數據拉垮到 r < 0.5！',
      tip: '把「離群點偏移量」往左拉到 −7 或 −8！',
      reward: '破關！親眼見證單一極端離群值就能劇烈摧毀相關係數 r！',
      start: [1, 0], reveal: { p1: 1, p2: -8, step: 2 },
      check(p1, p2) {
        const base = [[1, 1.2], [2, 2.1], [3, 2.8], [4, 4.1], [5, 4.9], [6, 6.0], [7, 6.8]];
        const pts = base.map(([x, y], i) => [x, i === 6 ? y + p2 * 0.65 : y + (i % 2 === 0 ? 1 : -1) * p1 * 0.25]);
        const mx = 4, my = pts.reduce((a, b) => a + b[1], 0) / 7;
        let sxx = 0, syy = 0, sxy = 0;
        pts.forEach(([x, y]) => { sxx += (x - mx) ** 2; syy += (y - my) ** 2; sxy += (x - mx) * (y - my); });
        const r = sxy / Math.sqrt(sxx * syy);
        const ok = r < 0.5;
        return { ok, progress: ok ? 100 : clamp(Math.round(((1 - r) / 0.5) * 90), 10, 90), hint: ok ? `🎉 達標！r 已被離群點拉低到 ${fmt(r, 2)}！` : `目前 r = ${fmt(r, 2)}，繼續拉大離群偏移使 r < 0.5` };
      },
    },
    208: {
      goal: '調整 a 與 b，讓疊合振幅 √(a² + b²) 剛好是整數 5（經典 3-4-5 疊合）！',
      tip: '設定 a = 3, b = 4（或 a = 4, b = 3）即可得 √(9+16) = 5！',
      reward: '破關！3 sin x + 4 cos x 的真正最大值是 5，不是 3 + 4 = 7！',
      start: [1, 1], reveal: { p1: 3, p2: 4, step: 0 },
      check(p1, p2) {
        const R = Math.sqrt(p1 * p1 + p2 * p2);
        const ok = Math.abs(R - 5) < 0.05;
        return { ok, progress: ok ? 100 : clamp(Math.round(100 - Math.abs(R - 5) * 25), 10, 90), hint: ok ? '🎉 達標！疊合最大振幅 = 5！' : `目前振幅 = ${fmt(R, 2)}，目標剛好 5` };
      },
    },
    209: {
      goal: '拖曳點 P（或調 s, t）做出線段 AB 的「正中點」（s = 0.5, t = 0.5）！',
      tip: '讓 s = 5（0.5）、t = 5（0.5），滿足 s + t = 1 且平分！',
      reward: '破關！中點就是 OA 與 OB 各占一半：OP = 0.5 OA + 0.5 OB！',
      start: [12, 2], reveal: { p1: 5, p2: 5, step: 1 },
      check(p1, p2) {
        const ok = Math.round(p1) === 5 && Math.round(p2) === 5;
        const dist = Math.abs(p1 - 5) + Math.abs(p2 - 5);
        return { ok, progress: ok ? 100 : clamp(Math.round(100 - dist * 10), 10, 90), hint: ok ? '🎉 達標！精準命中線段中點！' : `目前 s=${fmt(p1 / 10, 1)}, t=${fmt(p2 / 10, 1)}，目標各 0.5` };
      },
    },
    210: {
      goal: '拖曳向量 a 讓兩向量「互相垂直正交」（θ = 90°），使內積精準歸零！',
      tip: '把夾角 θ 調到剛好 90°！',
      reward: '破關！兩非零向量垂直 ⇔ 內積 a · b = 0，學測解幾何垂直必用！',
      start: [35, 5], reveal: { p1: 90, p2: 5, step: 1 },
      check(p1) {
        const ok = Math.abs(p1 - 90) <= 2;
        return { ok, progress: ok ? 100 : clamp(Math.round((1 - Math.abs(p1 - 90) / 90) * 90), 10, 90), hint: ok ? '🎉 達標！正交內積 = 0！' : `目前 θ = ${Math.round(p1)}°，目標 90°` };
      },
    },
    211: {
      goal: '把紅色基底向量拉到原點（a = 0），親手把整個 2D 單位正方形「壓扁成面積 0（det=0）」！',
      tip: '把 e₁ 橫向分量滑桿調到 0！',
      reward: '破關！det(A) = 0 時整個平面被壓成一條線，無法還原所以無反矩陣！',
      start: [3, 1], reveal: { p1: 0, p2: 2, step: 2 },
      check(p1) {
        const ok = Math.round(p1) === 0;
        return { ok, progress: ok ? 100 : clamp(Math.round(100 - Math.abs(p1) * 18), 10, 90), hint: ok ? '🎉 達標！det(A) = 0 奇異矩陣！' : `目前 det(A) = ${fmt(p1 * 0.5, 1)}，目標壓到 0` };
      },
    },
    212: {
      goal: '維持盛行率 2% 不變，大幅降低「偽陽性率」讓陽性後真患病機率突破 60%！',
      tip: '保持盛行率 2%，把偽陽性率降到 1%！',
      reward: '破關！精準降低偽陽性率，才能讓低盛行率快篩結果值得信賴！',
      start: [2, 8], reveal: { p1: 2, p2: 1, step: 2 },
      check(p1, p2) {
        const tp = p1 * 0.95, fp = (100 - p1) * (p2 / 100);
        const post = (tp / (tp + fp)) * 100;
        const ok = p1 <= 3 && post >= 60;
        return { ok, progress: ok ? 100 : clamp(Math.round((post / 60) * 90), 10, 90), hint: ok ? `🎉 達標！後驗機率提升至 ${fmt(post, 1)}%！` : `目前真患病機率 ${fmt(post, 1)}%（請把偽陽性率降到 1%）` };
      },
    },
    213: {
      goal: '拖曳旋轉偽 3D 平面到側面視角（≥ 60°），並將點 P 高度拉到 z = 5！',
      tip: '水平旋轉角 ≥ 60° 且高度 z = 5！',
      reward: '破關！轉到側面視角能一眼確認法向量與平面完全垂直！',
      start: [10, 3], reveal: { p1: 65, p2: 5, step: 1 },
      check(p1, p2) {
        const ok = Math.abs(p1) >= 60 && Math.round(p2) === 5;
        return { ok, progress: ok ? 100 : clamp(Math.round((Math.min(60, Math.abs(p1)) / 60) * 55 + (Math.round(p2) === 5 ? 40 : 15)), 10, 90), hint: ok ? '🎉 達標！側面視角清晰看見垂直高度 5！' : `目前視角 ${p1}°、高度 z=${p2}（目標 |視角|≥60° 且 z=5）` };
      },
    },
    214: {
      goal: '把離心率 e 精準滑到臨界值 e = 1.0（滑桿=10），讓曲線剛好變成「拋物線」！',
      tip: '把離心率滑桿調到 10（即 e = 1.0）！',
      reward: '破關！e = 1.0 是封閉橢圓裂開成開放雙曲線的完美分水嶺——拋物線！',
      start: [4, 3], reveal: { p1: 10, p2: 3, step: 1 },
      check(p1) {
        const ok = Math.round(p1) === 10;
        return { ok, progress: ok ? 100 : clamp(Math.round(100 - Math.abs(p1 - 10) * 12), 10, 90), hint: ok ? '🎉 達標！成功變身拋物線 e=1.0！' : `目前 e = ${fmt(p1 / 10, 1)}，目標剛好 1.0` };
      },
    },
    215: {
      goal: '切換到「右單尾模式 (1)」並調整 k = 2，驗證常態分布超過 +2σ 的機率是 2.5%！',
      tip: '將 k 設為 2、模式切為 1（右單尾）！',
      reward: '破關！雙尾剩 5%，單尾對半就是 2.5%，學測統計不再算錯！',
      start: [1, 0], reveal: { p1: 2, p2: 1, step: 2 },
      check(p1, p2) {
        const ok = Math.round(p1) === 2 && Math.round(p2) === 1;
        return { ok, progress: ok ? 100 : (Math.round(p2) === 1 ? 55 : 20) + (Math.round(p1) === 2 ? 35 : 0), hint: ok ? '🎉 達標！右單尾 >+2σ ＝ 2.5%！' : '請把 k 調成 2 並將模式切換為 1（右單尾）' };
      },
    },
    216: {
      goal: '把公比調到 r = 0.5（滑桿=5）並展開至少 10 項，讓無窮等比部分和收斂逼近 2！',
      tip: '設公比滑桿=5（r=0.5）、項數 n ≥ 10！',
      reward: '破關！1 + 1/2 + 1/4 + ... 永遠不會超過 2，極限正好等於 1/(1−0.5) = 2！',
      start: [8, 4], reveal: { p1: 5, p2: 11, step: 0 },
      check(p1, p2) {
        const ok = Math.round(p1) === 5 && Math.round(p2) >= 10;
        return { ok, progress: ok ? 100 : (Math.round(p1) === 5 ? 55 : 20) + Math.min(35, Math.round(p2) * 3), hint: ok ? '🎉 達標！部分和已穩定逼近 2！' : `目前 r=${fmt(p1 / 10, 1)}, n=${Math.round(p2)}（目標 r=0.5 且 n≥10）` };
      },
    },
    217: {
      goal: '拖曳藍點 Q（或調滑桿）把 Δx 縮到極小（≤ 0.2），讓橘色割線貼合綠色切線！',
      tip: '把 Δx 滑桿往左拉到 1 或 2（即 0.1~0.2）！',
      reward: '破關！割線在 Δx → 0 時貼合成切線，這就是導數 f\'(x₀) 的誕生！',
      start: [20, 2], reveal: { p1: 1, p2: 2, step: 2 },
      check(p1) {
        const ok = p1 <= 2;
        return { ok, progress: ok ? 100 : clamp(Math.round(((25 - p1) / 23) * 90), 10, 90), hint: ok ? '🎉 達標！割線已與切線重合！' : `目前 Δx = ${fmt(p1 / 10, 1)}，繼續往左縮小到 ≤ 0.2` };
      },
    },
    218: {
      goal: '切到「反曲無極值模式 (1)」並移到 x = 0，親眼證實 f\'(0) = 0 卻不是極值！',
      tip: '設模式=1（y = 0.3x³）且掃描位置 x = 0！',
      reward: '破關！f\'(c) = 0 只是極值的必要條件，必須一階導數變號才是極值！',
      start: [-5, 0], reveal: { p1: 0, p2: 1, step: 2 },
      check(p1, p2) {
        const ok = Math.round(p2) === 1 && Math.round(p1) === 0;
        return { ok, progress: ok ? 100 : (Math.round(p2) === 1 ? 50 : 15) + clamp(40 - Math.abs(p1) * 4, 0, 40), hint: ok ? '🎉 達標！拆穿 f\'(0)=0 必為極值的迷思！' : '請切換模式=1 並把掃描點移到 x = 0' };
      },
    },
    219: {
      goal: '在 y = x² 模式下把矩形分割數拉高到 n ≥ 24，讓黎曼和誤差小於 0.001！',
      tip: '保持模式=0（y=x²），將分割數 n 拉到 24 以上！',
      reward: '破關！無數薄長方形的面積總和正是定積分 ∫₀¹ x² dx = 1/3！',
      start: [4, 0], reveal: { p1: 28, p2: 0, step: 1 },
      check(p1, p2) {
        const ok = Math.round(p2) === 0 && p1 >= 24;
        return { ok, progress: ok ? 100 : (Math.round(p2) === 0 ? clamp(Math.round((p1 / 24) * 90), 10, 90) : 15), hint: ok ? '🎉 達標！黎曼和已精準逼近 0.3333！' : `目前 n=${Math.round(p1)}（請在模式 0 下拉到 n ≥ 24）` };
      },
    },
    220: {
      goal: '把薄片寬度 Δx 縮到極小（0.1），驗證橘薄片變化率 ΔA/Δx 精準等於當下高度 f(x)！',
      tip: '將 Δx 滑桿調到最左邊 1（即 0.1）！',
      reward: '破關！A\'(x) = f(x)——這就是串起微分與積分的微積分基本定理！',
      start: [10, 6], reveal: { p1: 12, p2: 1, step: 2 },
      check(_p1, p2) {
        const ok = Math.round(p2) === 1;
        return { ok, progress: ok ? 100 : clamp(Math.round(((8 - p2) / 7) * 90), 10, 90), hint: ok ? '🎉 達標！ΔA/Δx 與 f(x) 幾乎完全相等！' : `目前 Δx = ${fmt(p2 / 10, 1)}，請縮到 0.1` };
      },
    },
    221: {
      goal: '把旋轉拋物面圓盤切片數拉到 n ≥ 16，讓旋轉體體積逼近真值 8π！',
      tip: '在模式 1（拋物面）下把切片數 n 拉到 16 以上！',
      reward: '破關！每片圓盤 π[√x]²Δx = πxΔx 累加起來正好是 8π！',
      start: [4, 1], reveal: { p1: 18, p2: 1, step: 1 },
      check(p1, p2) {
        const ok = Math.round(p2) === 1 && p1 >= 16;
        return { ok, progress: ok ? 100 : (Math.round(p2) === 1 ? clamp(Math.round((p1 / 16) * 90), 10, 90) : 15), hint: ok ? '🎉 達標！旋轉體體積精準逼近 8π！' : `目前切片數 n=${Math.round(p1)}（目標 ≥ 16）` };
      },
    },
    222: {
      goal: '把輻角調到 90°（純虛數方向 i）且次方設為 n = 2，親眼驗證 i² 剛好轉 180° 落到負實軸！',
      tip: '拖曳或調 θ = 90°、次方 n = 2！',
      reward: '破關！乘以 i 等於逆時針轉 90°，轉兩次 180° 當然變成負數 −1！',
      start: [45, 3], reveal: { p1: 90, p2: 2, step: 1 },
      check(p1, p2) {
        const ok = Math.round(p1) === 90 && Math.round(p2) === 2;
        return { ok, progress: ok ? 100 : (Math.round(p2) === 2 ? 45 : 15) + clamp(45 - Math.abs(p1 - 90), 0, 45), hint: ok ? '🎉 達標！90°×2 = 180° 落到負實軸！' : `目前 θ=${Math.round(p1)}°, n=${Math.round(p2)}（目標 θ=90°, n=2）` };
      },
    },
    223: {
      goal: '把試驗次數拉到 n ≥ 20 且成功機率 p = 0.5（滑桿=5），做出對稱大樣本鐘形二項分布！',
      tip: '設 n ≥ 20 且 p 滑桿 = 5（0.5）！',
      reward: '破關！當 n 夠大且 p = 0.5，二項分布就會自然長成完美的常態鐘形曲線！',
      start: [6, 2], reveal: { p1: 22, p2: 5, step: 2 },
      check(p1, p2) {
        const ok = p1 >= 20 && Math.round(p2) === 5;
        return { ok, progress: ok ? 100 : (Math.round(p2) === 5 ? 45 : 15) + clamp(Math.round((p1 / 20) * 45), 0, 45), hint: ok ? '🎉 達標！呈現完美對稱鐘形！' : `目前 n=${Math.round(p1)}, p=${fmt(p2 / 10, 1)}（目標 n≥20, p=0.5）` };
      },
    },
  };

  window.HS_MATH_LAB_SCENES = { LAB_SPECS, MISSIONS, renderUnitScene };
})();
