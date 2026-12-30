/* 高中數學 10–12 年級 24 單元 60fps 互動動畫實驗室引擎（含 8 單元直接拖曳＋24 單元圖形實作破關＋10 秒快測） */
(function () {
  const UNITS = Array.isArray(window.HS_MATH_WORDS_INDEX) ? window.HS_MATH_WORDS_INDEX : [];
  const { LAB_SPECS, MISSIONS, renderUnitScene } = window.HS_MATH_LAB_SCENES || {};
  const MASTERY_KEY = 'hs_math_words_mastery_v1';
  const MISSION_KEY = 'hs_math_words_missions_v1';
  const SOUND_KEY = 'hs_math_words_sound_v1';

  const dom = {
    homeView: document.getElementById('homeView'),
    labView: document.getElementById('labView'),
    unitGrid: document.getElementById('unitGrid'),
    searchInput: document.getElementById('searchInput'),
    gradeTabs: document.getElementById('gradeTabs'),
    masteryText: document.getElementById('masteryText'),
    missionTotalText: document.getElementById('missionTotalText'),
    masteryBarFill: document.getElementById('masteryBarFill'),
    onlyUnmasteredBtn: document.getElementById('onlyUnmasteredBtn'),
    resetMasteryBtn: document.getElementById('resetMasteryBtn'),
    backHomeBtn: document.getElementById('backHomeBtn'),
    labGradeTag: document.getElementById('labGradeTag'),
    labTitle: document.getElementById('labTitle'),
    labExample: document.getElementById('labExample'),
    markMasteredBtn: document.getElementById('markMasteredBtn'),
    sendToTutorBtn: document.getElementById('sendToTutorBtn'),
    presetBar: document.getElementById('presetBar'),
    svgStage: document.getElementById('svgStage'),
    formulaBar: document.getElementById('formulaBar'),
    stepTabs: document.getElementById('stepTabs'),
    stepExplain: document.getElementById('stepExplain'),
    playTourBtn: document.getElementById('playTourBtn'),
    pauseTourBtn: document.getElementById('pauseTourBtn'),
    resetLabBtn: document.getElementById('resetLabBtn'),
    speedGroup: document.getElementById('speedGroup'),
    speakStepBtn: document.getElementById('speakStepBtn'),
    ctrl1Label: document.getElementById('ctrl1Label'),
    ctrl1Val: document.getElementById('ctrl1Val'),
    ctrl1Range: document.getElementById('ctrl1Range'),
    ctrl1Minus: document.getElementById('ctrl1Minus'),
    ctrl1Plus: document.getElementById('ctrl1Plus'),
    ctrl2Label: document.getElementById('ctrl2Label'),
    ctrl2Val: document.getElementById('ctrl2Val'),
    ctrl2Range: document.getElementById('ctrl2Range'),
    ctrl2Minus: document.getElementById('ctrl2Minus'),
    ctrl2Plus: document.getElementById('ctrl2Plus'),
    missionBox: document.getElementById('missionBox'),
    missionStatusPill: document.getElementById('missionStatusPill'),
    missionGoal: document.getElementById('missionGoal'),
    missionProgressFill: document.getElementById('missionProgressFill'),
    missionHint: document.getElementById('missionHint'),
    startMissionBtn: document.getElementById('startMissionBtn'),
    tipMissionBtn: document.getElementById('tipMissionBtn'),
    revealMissionBtn: document.getElementById('revealMissionBtn'),
    soundToggleBtn: document.getElementById('soundToggleBtn'),
    misconBox: document.getElementById('misconBox'),
    quizQuestion: document.getElementById('quizQuestion'),
    quizOptions: document.getElementById('quizOptions'),
    quizFeedback: document.getElementById('quizFeedback'),
    prevUnitBtn: document.getElementById('prevUnitBtn'),
    nextUnitBtn: document.getElementById('nextUnitBtn'),
  };

  const st = {
    gradeFilter: 'all',
    query: '',
    onlyUnmastered: false,
    activeUnit: null,
    p1: 0,
    p2: 0,
    step: 0,
    speed: 1,
    tourActive: false,
    tourPaused: false,
    tourTimeout: null,
    tweenRaf: null,
    speaking: false,
    missionActive: false,
    missionSolvedNow: false,
    soundOn: true,
    masteredSet: new Set(),
    clearedMissions: new Set(),
  };

  const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const snapStep = (v, min, max, step) => clamp(Math.round((v - min) / step) * step + min, min, max);

  function loadStore() {
    try {
      const m = JSON.parse(localStorage.getItem(MASTERY_KEY) || '[]');
      if (Array.isArray(m)) st.masteredSet = new Set(m.map(Number));
    } catch (_) {}
    try {
      const c = JSON.parse(localStorage.getItem(MISSION_KEY) || '[]');
      if (Array.isArray(c)) st.clearedMissions = new Set(c.map(Number));
    } catch (_) {}
    try {
      st.soundOn = localStorage.getItem(SOUND_KEY) !== 'off';
    } catch (_) {}
    updateSoundBtn();
  }

  function saveStore() {
    try {
      localStorage.setItem(MASTERY_KEY, JSON.stringify(Array.from(st.masteredSet)));
      localStorage.setItem(MISSION_KEY, JSON.stringify(Array.from(st.clearedMissions)));
      localStorage.setItem(SOUND_KEY, st.soundOn ? 'on' : 'off');
    } catch (_) {}
  }

  function updateSoundBtn() {
    if (dom.soundToggleBtn) dom.soundToggleBtn.textContent = st.soundOn ? '🔔 音效開' : '🔕 音效關';
  }

  function playVictoryChime() {
    if (!st.soundOn) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        const t = ctx.currentTime + i * 0.08;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.14, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.38);
      });
    } catch (_) {}
  }

  function stopSpeaking() {
    st.speaking = false;
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
    if (dom.speakStepBtn) dom.speakStepBtn.textContent = '🔊 聽講解';
  }

  function speakText(text) {
    stopSpeaking();
    if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') return;
    const clean = String(text || '')
      .replace(/²/g, '平方').replace(/³/g, '三次方').replace(/√/g, '根號')
      .replace(/≥/g, '大於等於').replace(/≤/g, '小於等於').replace(/≠/g, '不等於')
      .replace(/θ/g, '西塔').replace(/π/g, '拍').replace(/σ/g, '標準差').replace(/μ/g, '平均數')
      .replace(/[⚠️✓✗❌✅★①②③📌]/g, '').trim();
    if (!clean) return;
    try {
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = 'zh-TW';
      u.rate = Math.min(1.4, Math.max(0.75, 0.96 * st.speed));
      st.speaking = true;
      if (dom.speakStepBtn) dom.speakStepBtn.textContent = '⏹ 停止朗讀';
      u.onend = u.onerror = stopSpeaking;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  function cancelTween() {
    if (st.tweenRaf) { cancelAnimationFrame(st.tweenRaf); st.tweenRaf = null; }
  }

  function stopTour() {
    cancelTween();
    if (st.tourTimeout) { clearTimeout(st.tourTimeout); st.tourTimeout = null; }
    st.tourActive = false;
    st.tourPaused = false;
    if (dom.playTourBtn) dom.playTourBtn.textContent = '▶ 3 步自動導覽';
    if (dom.pauseTourBtn) dom.pauseTourBtn.classList.add('is-hidden');
  }

  function animateParamsTo(tp1, tp2, durationMs, onDone) {
    cancelTween();
    const s1 = st.p1, s2 = st.p2;
    const dur = Math.max(120, Math.round(durationMs / st.speed));
    const t0 = performance.now();
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - k, 3);
      st.p1 = s1 + (tp1 - s1) * ease;
      st.p2 = s2 + (tp2 - s2) * ease;
      syncSliderUI();
      renderScene();
      if (k < 1) st.tweenRaf = requestAnimationFrame(tick);
      else {
        st.p1 = tp1; st.p2 = tp2;
        syncSliderUI();
        renderScene();
        st.tweenRaf = null;
        if (onDone) onDone();
      }
    };
    st.tweenRaf = requestAnimationFrame(tick);
  }

  function updateMasteryBanner() {
    const total = UNITS.length || 24;
    const ok = st.masteredSet.size;
    const cleared = st.clearedMissions.size;
    const pct = Math.round((ok / total) * 100);
    if (dom.masteryText) dom.masteryText.textContent = `精熟進度：${ok} / ${total}（${pct}%）`;
    if (dom.missionTotalText) dom.missionTotalText.textContent = `實作破關：${cleared} / ${total}`;
    if (dom.masteryBarFill) dom.masteryBarFill.style.width = `${pct}%`;
  }

  function renderHome() {
    updateMasteryBanner();
    const q = st.query.trim().toLowerCase();
    const list = UNITS.filter((u) => {
      if (st.gradeFilter !== 'all' && String(u.grade) !== st.gradeFilter) return false;
      if (st.onlyUnmastered && st.masteredSet.has(u.id)) return false;
      if (!q) return true;
      return (u.title + ' ' + u.summary + ' ' + u.track + ' ' + (u.keywords || []).join(' ')).toLowerCase().includes(q);
    });
    dom.unitGrid.innerHTML = '';
    if (!list.length) {
      dom.unitGrid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:36px;color:var(--ink-muted);">找不到符合條件的高中數學單元，請調整篩選或關鍵字。</div>';
      return;
    }
    list.forEach((u) => {
      const spec = LAB_SPECS[u.id] || {};
      const card = document.createElement('article');
      card.className = 'unit-card';
      const gLbl = u.grade === 10 ? '高一必修' : u.grade === 11 ? '高二數A/B' : '高三數甲';
      card.innerHTML = `
        <div class="unit-card-top">
          <div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center;">
            <span class="grade-tag g${u.grade}">${esc(gLbl)}</span>
            ${spec.dragHint ? '<span class="mini-chip drag">✋ 可拖曳</span>' : ''}
            ${st.clearedMissions.has(u.id) ? '<span class="mini-chip mission">🎯 已破關</span>' : ''}
            ${st.masteredSet.has(u.id) ? '<span class="mini-chip ok">✅ 已精熟</span>' : ''}
          </div>
          <span style="font-size:0.78rem;font-weight:700;color:var(--accent);">▶ 互動動畫</span>
        </div>
        <h3>${esc(u.title)}</h3>
        <p>${esc(u.summary)}</p>
        <div class="unit-miscon-mini">⚠️ ${esc(u.misconception)}</div>
      `;
      card.addEventListener('click', () => openUnit(u.id));
      dom.unitGrid.appendChild(card);
    });
  }

  function syncSliderUI() {
    if (!st.activeUnit) return;
    const spec = LAB_SPECS[st.activeUnit.id];
    dom.ctrl1Range.value = String(st.p1);
    dom.ctrl1Val.textContent = String(Math.round(st.p1 * 10) / 10);
    dom.ctrl2Range.value = String(st.p2);
    dom.ctrl2Val.textContent = String(Math.round(st.p2 * 10) / 10);
    if (spec) {
      dom.ctrl1Label.textContent = spec.c1[0];
      dom.ctrl2Label.textContent = spec.c2[0];
    }
  }

  function renderScene() {
    if (!st.activeUnit) return;
    const spec = LAB_SPECS[st.activeUnit.id] || {};
    const { svg, formula, explains } = renderUnitScene(st.activeUnit.id, st.p1, st.p2, st.step);
    const dragHint = spec.dragHint ? `<div class="drag-hint-pill">${esc(spec.dragHint)}</div>` : '';
    dom.svgStage.innerHTML = svg + dragHint;
    dom.formulaBar.textContent = formula;
    dom.stepExplain.textContent = explains[st.step] || st.activeUnit.summary;
    dom.stepTabs.querySelectorAll('.step-tab').forEach((b) => b.classList.toggle('is-active', Number(b.dataset.step) === st.step));
    evaluateMission();
  }

  function evaluateMission() {
    if (!st.activeUnit) return;
    const m = MISSIONS[st.activeUnit.id];
    if (!m) return;
    const cleared = st.clearedMissions.has(st.activeUnit.id);
    if (!st.missionActive) {
      dom.missionBox.classList.toggle('is-cleared', cleared);
      dom.missionStatusPill.textContent = cleared ? '🏆 已破關' : '動手挑戰';
      dom.missionProgressFill.style.width = cleared ? '100%' : '0%';
      dom.missionHint.textContent = cleared ? `🏆 ${m.reward}` : '點下方「開始實作破關」，直接拖曳圖形或調滑桿達標！';
      dom.startMissionBtn.textContent = cleared ? '🔄 再挑戰一次' : '🎯 開始實作破關';
      dom.tipMissionBtn.classList.add('is-hidden');
      dom.revealMissionBtn.classList.add('is-hidden');
      return;
    }
    const res = m.check(st.p1, st.p2);
    dom.missionProgressFill.style.width = `${clamp(res.progress, 0, 100)}%`;
    if (res.ok) {
      dom.missionBox.classList.add('is-cleared');
      dom.missionStatusPill.textContent = '🏆 破關成功！';
      dom.missionHint.textContent = `🎉 ${m.reward}`;
      if (!st.missionSolvedNow) {
        st.missionSolvedNow = true;
        st.clearedMissions.add(st.activeUnit.id);
        saveStore();
        updateMasteryBanner();
        playVictoryChime();
      }
    } else {
      dom.missionBox.classList.remove('is-cleared');
      dom.missionStatusPill.textContent = `挑戰中 ${res.progress}%`;
      dom.missionHint.textContent = res.hint;
    }
  }

  function openUnit(unitId) {
    const unit = UNITS.find((u) => u.id === Number(unitId));
    if (!unit) return;
    stopTour();
    stopSpeaking();
    st.activeUnit = unit;
    const spec = LAB_SPECS[unit.id];
    st.p1 = spec.c1[4];
    st.p2 = spec.c2[4];
    st.step = 0;
    st.missionActive = false;
    st.missionSolvedNow = false;

    dom.homeView.classList.add('is-hidden');
    dom.labView.classList.remove('is-hidden');
    dom.labGradeTag.className = `grade-tag g${unit.grade}`;
    dom.labGradeTag.textContent = unit.track;
    dom.labTitle.textContent = unit.title;
    dom.labExample.textContent = `📌 範例：${unit.example}`;
    dom.misconBox.textContent = unit.misconception;
    dom.markMasteredBtn.textContent = st.masteredSet.has(unit.id) ? '✅ 已精熟（點擊取消）' : '☆ 標記已精熟';

    // Sliders
    dom.ctrl1Range.min = spec.c1[1]; dom.ctrl1Range.max = spec.c1[2]; dom.ctrl1Range.step = spec.c1[3];
    dom.ctrl2Range.min = spec.c2[1]; dom.ctrl2Range.max = spec.c2[2]; dom.ctrl2Range.step = spec.c2[3];
    syncSliderUI();

    // Presets
    dom.presetBar.innerHTML = '<span class="preset-label">✨ 經典情境：</span>';
    (spec.presets || []).forEach((pr) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `preset-chip${pr.isTrap ? ' is-trap' : ''}`;
      btn.textContent = pr.label;
      btn.addEventListener('click', () => {
        stopTour();
        if (typeof pr.step === 'number') st.step = pr.step;
        animateParamsTo(pr.p1, pr.p2, 550);
      });
      dom.presetBar.appendChild(btn);
    });

    // Mission
    const m = MISSIONS[unit.id];
    dom.missionGoal.textContent = m ? m.goal : '';

    // Quiz
    dom.quizQuestion.textContent = unit.quiz.q;
    dom.quizFeedback.textContent = '';
    dom.quizFeedback.className = 'quiz-feedback';
    dom.quizOptions.innerHTML = '';
    const letters = ['A', 'B', 'C'];
    unit.quiz.opts.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt';
      btn.textContent = `${letters[idx]}. ${opt}`;
      btn.addEventListener('click', () => {
        const right = idx === unit.quiz.ans;
        dom.quizOptions.querySelectorAll('.quiz-opt').forEach((b, j) => {
          b.classList.toggle('is-right', j === unit.quiz.ans);
          b.classList.toggle('is-wrong', j === idx && !right);
        });
        dom.quizFeedback.textContent = (right ? '✅ 答對了！' : '❌ 差一點！') + unit.quiz.explain;
        dom.quizFeedback.className = `quiz-feedback ${right ? 'is-ok' : 'is-err'}`;
        if (right) {
          st.masteredSet.add(unit.id);
          saveStore();
          updateMasteryBanner();
          dom.markMasteredBtn.textContent = '✅ 已精熟（點擊取消）';
        }
      });
      dom.quizOptions.appendChild(btn);
    });

    renderScene();
    try { window.parent.postMessage({ type: 'HS_MATH_WORDS_UNIT_CHANGED', unitId: unit.id }, '*'); } catch (_) {}
  }

  // Direct Canvas Pointer Drag Handler (Units 204, 206, 209, 210, 211, 213, 217, 222)
  let dragKind = null;
  let dragStartX = 0, dragStartP1 = 0;

  function applyCanvasDrag(clientX, clientY) {
    if (!st.activeUnit || !dragKind) return;
    const svg = dom.svgStage.querySelector('svg');
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const vx = ((clientX - rect.left) / rect.width) * 640;
    const vy = ((clientY - rect.top) / rect.height) * 340;
    const id = st.activeUnit.id;
    const spec = LAB_SPECS[id];

    if (id === 204) {
      let deg = (Math.atan2(172 - vy, vx - 220) * 180) / Math.PI;
      if (deg < 0) deg += 360;
      st.p1 = snapStep(deg, spec.c1[1], spec.c1[2], spec.c1[3]);
    } else if (id === 206) {
      st.p1 = snapStep((vx - 270) / 36, spec.c1[1], spec.c1[2], spec.c1[3]);
      st.p2 = snapStep((210 - vy) / 28, spec.c2[1], spec.c2[2], spec.c2[3]);
    } else if (id === 209) {
      // Solve sv*(210,-40) + tv*(85,-175) = (vx-150, vy-270)
      const dx = vx - 150, dy = vy - 270;
      const det = 210 * -175 - 85 * -40;
      const sv = (dx * -175 - 85 * dy) / det;
      const tv = (210 * dy - dx * -40) / det;
      st.p1 = snapStep(sv * 10, spec.c1[1], spec.c1[2], spec.c1[3]);
      st.p2 = snapStep(tv * 10, spec.c2[1], spec.c2[2], spec.c2[3]);
    } else if (id === 210) {
      let deg = (Math.atan2(225 - vy, vx - 230) * 180) / Math.PI;
      deg = clamp(deg, 0, 180);
      st.p1 = snapStep(deg, spec.c1[1], spec.c1[2], spec.c1[3]);
    } else if (id === 211) {
      if (dragKind === 'p1') st.p1 = snapStep(((vx - 250) / 52) * 2, spec.c1[1], spec.c1[2], spec.c1[3]);
      else st.p2 = snapStep(((vx - 250) / 52) * 2, spec.c2[1], spec.c2[2], spec.c2[3]);
    } else if (id === 213) {
      const deltaDeg = (clientX - dragStartX) * 0.45;
      st.p1 = snapStep(dragStartP1 + deltaDeg, spec.c1[1], spec.c1[2], spec.c1[3]);
    } else if (id === 217) {
      const x0 = st.p2 * 0.5;
      const x1 = (vx - 270) / 62;
      st.p1 = snapStep((x1 - x0) * 10, spec.c1[1], spec.c1[2], spec.c1[3]);
    } else if (id === 222) {
      let deg = (Math.atan2(172 - vy, vx - 235) * 180) / Math.PI;
      deg = clamp(deg, 15, 180);
      st.p1 = snapStep(deg, spec.c1[1], spec.c1[2], spec.c1[3]);
    }
    syncSliderUI();
    renderScene();
  }

  dom.svgStage.addEventListener('pointerdown', (e) => {
    const t = e.target.closest('[data-drag]');
    if (!t) return;
    stopTour();
    dragKind = t.dataset.drag;
    dragStartX = e.clientX;
    dragStartP1 = st.p1;
    dom.svgStage.setPointerCapture(e.pointerId);
    applyCanvasDrag(e.clientX, e.clientY);
  });
  dom.svgStage.addEventListener('pointermove', (e) => { if (dragKind) applyCanvasDrag(e.clientX, e.clientY); });
  dom.svgStage.addEventListener('pointerup', () => { dragKind = null; });
  dom.svgStage.addEventListener('pointercancel', () => { dragKind = null; });

  // Controls
  dom.gradeTabs.querySelectorAll('.grade-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      st.gradeFilter = btn.dataset.grade || 'all';
      dom.gradeTabs.querySelectorAll('.grade-tab').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderHome();
    });
  });
  dom.searchInput.addEventListener('input', () => { st.query = dom.searchInput.value; renderHome(); });
  dom.onlyUnmasteredBtn.addEventListener('click', () => {
    st.onlyUnmastered = !st.onlyUnmastered;
    dom.onlyUnmasteredBtn.classList.toggle('is-active', st.onlyUnmastered);
    renderHome();
  });
  dom.resetMasteryBtn.addEventListener('click', () => {
    if (!confirm('確定要重設高中 24 單元的精熟與破關進度嗎？')) return;
    st.masteredSet.clear(); st.clearedMissions.clear();
    saveStore(); renderHome();
  });
  dom.backHomeBtn.addEventListener('click', () => {
    stopTour(); stopSpeaking();
    dom.labView.classList.add('is-hidden');
    dom.homeView.classList.remove('is-hidden');
    renderHome();
    try { window.parent.postMessage({ type: 'HS_MATH_WORDS_UNIT_CHANGED', unitId: -1 }, '*'); } catch (_) {}
  });
  dom.markMasteredBtn.addEventListener('click', () => {
    if (!st.activeUnit) return;
    if (st.masteredSet.has(st.activeUnit.id)) st.masteredSet.delete(st.activeUnit.id);
    else st.masteredSet.add(st.activeUnit.id);
    saveStore(); updateMasteryBanner();
    dom.markMasteredBtn.textContent = st.masteredSet.has(st.activeUnit.id) ? '✅ 已精熟（點擊取消）' : '☆ 標記已精熟';
  });
  dom.sendToTutorBtn.addEventListener('click', () => {
    if (!st.activeUnit) return;
    const u = st.activeUnit;
    try {
      window.parent.postMessage({
        type: 'MATH_WORDS_SEND_TO_TUTOR',
        payload: { id: u.id, grade: u.grade, title: u.title, term: u.title, summary: u.summary, misconception: u.misconception, example: u.example },
      }, '*');
    } catch (_) {}
  });
  dom.stepTabs.querySelectorAll('.step-tab').forEach((btn) => {
    btn.addEventListener('click', () => { stopTour(); st.step = Number(btn.dataset.step) || 0; renderScene(); });
  });
  dom.ctrl1Range.addEventListener('input', () => { stopTour(); st.p1 = Number(dom.ctrl1Range.value); syncSliderUI(); renderScene(); });
  dom.ctrl2Range.addEventListener('input', () => { stopTour(); st.p2 = Number(dom.ctrl2Range.value); syncSliderUI(); renderScene(); });
  const nudge = (which, dir) => {
    if (!st.activeUnit) return;
    stopTour();
    const spec = LAB_SPECS[st.activeUnit.id];
    const c = which === 1 ? spec.c1 : spec.c2;
    if (which === 1) st.p1 = snapStep(st.p1 + dir * c[3], c[1], c[2], c[3]);
    else st.p2 = snapStep(st.p2 + dir * c[3], c[1], c[2], c[3]);
    syncSliderUI(); renderScene();
  };
  dom.ctrl1Minus.addEventListener('click', () => nudge(1, -1));
  dom.ctrl1Plus.addEventListener('click', () => nudge(1, 1));
  dom.ctrl2Minus.addEventListener('click', () => nudge(2, -1));
  dom.ctrl2Plus.addEventListener('click', () => nudge(2, 1));

  function runTourStep(idx) {
    if (!st.tourActive || !st.activeUnit) return;
    if (idx > 2) { stopTour(); return; }
    st.step = idx;
    renderScene();
    const spec = LAB_SPECS[st.activeUnit.id];
    const pt = (spec.tour && spec.tour[idx]) || { p1: spec.c1[4], p2: spec.c2[4] };
    animateParamsTo(pt.p1, pt.p2, 950, () => {
      if (!st.tourActive || st.tourPaused) return;
      st.tourTimeout = setTimeout(() => runTourStep(idx + 1), Math.round(2100 / st.speed));
    });
  }
  dom.playTourBtn.addEventListener('click', () => {
    if (st.tourActive) { stopTour(); return; }
    st.tourActive = true; st.tourPaused = false;
    dom.playTourBtn.textContent = '⏹ 停止導覽';
    dom.pauseTourBtn.classList.remove('is-hidden');
    runTourStep(0);
  });
  dom.pauseTourBtn.addEventListener('click', () => {
    if (!st.tourActive) return;
    st.tourPaused = !st.tourPaused;
    dom.pauseTourBtn.textContent = st.tourPaused ? '▶ 繼續' : '⏸ 暫停';
    if (!st.tourPaused) runTourStep(st.step + 1);
  });
  dom.resetLabBtn.addEventListener('click', () => {
    if (!st.activeUnit) return;
    stopTour();
    const spec = LAB_SPECS[st.activeUnit.id];
    st.step = 0;
    animateParamsTo(spec.c1[4], spec.c2[4], 400);
  });
  dom.speedGroup.querySelectorAll('.speed-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      st.speed = Number(btn.dataset.speed) || 1;
      dom.speedGroup.querySelectorAll('.speed-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
    });
  });
  dom.speakStepBtn.addEventListener('click', () => {
    if (st.speaking) { stopSpeaking(); return; }
    if (!st.activeUnit) return;
    speakText(`${st.activeUnit.title}。${dom.stepExplain.textContent}`);
  });
  dom.startMissionBtn.addEventListener('click', () => {
    if (!st.activeUnit) return;
    const m = MISSIONS[st.activeUnit.id];
    if (!m) return;
    stopTour();
    st.missionActive = true;
    st.missionSolvedNow = false;
    st.p1 = m.start[0]; st.p2 = m.start[1];
    dom.tipMissionBtn.classList.remove('is-hidden');
    dom.revealMissionBtn.classList.remove('is-hidden');
    syncSliderUI(); renderScene();
  });
  dom.tipMissionBtn.addEventListener('click', () => {
    const m = st.activeUnit && MISSIONS[st.activeUnit.id];
    if (m) dom.missionHint.textContent = `💡 提示：${m.tip}`;
  });
  dom.revealMissionBtn.addEventListener('click', () => {
    const m = st.activeUnit && MISSIONS[st.activeUnit.id];
    if (!m) return;
    stopTour();
    if (typeof m.reveal.step === 'number') st.step = m.reveal.step;
    animateParamsTo(m.reveal.p1, m.reveal.p2, 650);
  });
  dom.soundToggleBtn.addEventListener('click', () => { st.soundOn = !st.soundOn; saveStore(); updateSoundBtn(); });
  dom.prevUnitBtn.addEventListener('click', () => {
    const i = UNITS.findIndex((u) => u.id === st.activeUnit?.id);
    if (i > 0) openUnit(UNITS[i - 1].id);
  });
  dom.nextUnitBtn.addEventListener('click', () => {
    const i = UNITS.findIndex((u) => u.id === st.activeUnit?.id);
    if (i >= 0 && i < UNITS.length - 1) openUnit(UNITS[i + 1].id);
  });

  // Parent Sync (theme, unitId, grade, stop)
  window.addEventListener('message', (ev) => {
    const msg = ev && ev.data;
    if (!msg || msg.type !== 'HS_MATH_WORDS_SYNC') return;
    if (msg.theme) document.documentElement.dataset.tutorTheme = msg.theme;
    if (msg.stop) { stopTour(); stopSpeaking(); }
    if (Number.isInteger(msg.unitId) && msg.unitId >= 200) openUnit(msg.unitId);
    else if (Number.isInteger(msg.grade) && msg.grade >= 10) {
      st.gradeFilter = String(msg.grade);
      dom.gradeTabs.querySelectorAll('.grade-tab').forEach((b) => b.classList.toggle('is-active', b.dataset.grade === st.gradeFilter));
      renderHome();
    }
  });

  loadStore();
  renderHome();
  const hashM = String(location.hash || '').match(/unit=(\d+)/);
  if (hashM) openUnit(Number(hashM[1]));
  try { window.parent.postMessage({ type: 'HS_MATH_WORDS_READY' }, '*'); } catch (_) {}
})();
