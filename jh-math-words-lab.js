/* ==========================================================================
   國中數學 36 單元互動動畫實驗室核心引擎 (jh-math-words-lab.js)
   - 60fps requestAnimationFrame 平滑補間 & 3 步自動導覽（支援暫停/倍速/重播）
   - 8 大核心單元 SVG 畫布直接拖曳（滑鼠＋觸控雙向同步滑桿）
   - 一鍵經典情境按鈕（Presets）＋ 動態圖層開關（外接圓/內切圓/中線/k² 鋪磚）
   - 10 秒快測答題連動動畫反例打臉 ＋ 台灣中文 TTS 語音朗讀
   - 36 單元精熟進度系統（localStorage）＋ 跨階段先修與雙胞胎直連
   ========================================================================== */
(function () {
  'use strict';

  const UNITS = Array.isArray(window.JH_MATH_WORDS_INDEX) ? window.JH_MATH_WORDS_INDEX : [];
  const TWINS = Array.isArray(window.JH_MATH_WORDS_TWINS) ? window.JH_MATH_WORDS_TWINS : [];
  const SCENES = window.JH_MATH_LAB_SCENES || {};
  const LAB_SPECS = SCENES.LAB_SPECS || {};
  const MISSIONS = SCENES.MISSIONS || {};
  const QUAD_NAMES = SCENES.QUAD_NAMES || [];
  const renderUnitScene = SCENES.renderUnitScene || (() => ({ svg: '', formula: '', explains: [] }));

  const MASTERY_KEY = 'jh_math_words_mastery_v1';
  const MISSION_KEY = 'jh_math_words_missions_v1';
  const isEmbedded = window.parent && window.parent !== window;
  if (isEmbedded) document.body.classList.add('is-tutor-embedded');

  const dom = {
    homeView: document.getElementById('homeView'),
    labView: document.getElementById('labView'),
    masteryText: document.getElementById('masteryText'),
    masteryBarFill: document.getElementById('masteryBarFill'),
    filterUnmasteredBtn: document.getElementById('filterUnmasteredBtn'),
    resetMasteryBtn: document.getElementById('resetMasteryBtn'),
    gradePills: document.getElementById('gradePills'),
    topicPills: document.getElementById('topicPills'),
    searchBox: document.getElementById('searchBox'),
    unitGrid: document.getElementById('unitGrid'),
    backListBtn: document.getElementById('backListBtn'),
    labGradeTag: document.getElementById('labGradeTag'),
    labTitle: document.getElementById('labTitle'),
    toggleMasteryBtn: document.getElementById('toggleMasteryBtn'),
    labExampleText: document.getElementById('labExampleText'),
    presetBar: document.getElementById('presetBar'),
    layerBar: document.getElementById('layerBar'),
    svgStage: document.getElementById('svgStage'),
    formulaBar: document.getElementById('formulaBar'),
    stepTabs: document.getElementById('stepTabs'),
    stepExplain: document.getElementById('stepExplain'),
    speakStepBtn: document.getElementById('speakStepBtn'),
    playTourBtn: document.getElementById('playTourBtn'),
    pauseTourBtn: document.getElementById('pauseTourBtn'),
    replayStepBtn: document.getElementById('replayStepBtn'),
    resetParamBtn: document.getElementById('resetParamBtn'),
    speedGroup: document.getElementById('speedGroup'),
    autoSpeakChk: document.getElementById('autoSpeakChk'),
    controlsHost: document.getElementById('controlsHost'),
    missionBox: document.getElementById('missionBox'),
    missionBadge: document.getElementById('missionBadge'),
    missionGoal: document.getElementById('missionGoal'),
    missionMeterFill: document.getElementById('missionMeterFill'),
    missionStatus: document.getElementById('missionStatus'),
    startMissionBtn: document.getElementById('startMissionBtn'),
    hintMissionBtn: document.getElementById('hintMissionBtn'),
    solveMissionBtn: document.getElementById('solveMissionBtn'),
    muteSfxBtn: document.getElementById('muteSfxBtn'),
    labMisconText: document.getElementById('labMisconText'),
    quizQuestion: document.getElementById('quizQuestion'),
    quizOptions: document.getElementById('quizOptions'),
    quizFeedback: document.getElementById('quizFeedback'),
    crossLinksBox: document.getElementById('crossLinksBox'),
    prevUnitBtn: document.getElementById('prevUnitBtn'),
    nextUnitBtn: document.getElementById('nextUnitBtn'),
    unitCounter: document.getElementById('unitCounter'),
    tutorSendBar: document.getElementById('tutorSendBar'),
    tutorSendTitle: document.getElementById('tutorSendTitle'),
    tutorSendMiscon: document.getElementById('tutorSendMiscon'),
    tutorSendBtn: document.getElementById('tutorSendBtn'),
    tutorBarGeminiBtn: document.getElementById('tutorBarGeminiBtn'),
    openPromptDlgBtn: document.getElementById('openPromptDlgBtn'),
    promptDlg: document.getElementById('promptDlg'),
    promptText: document.getElementById('promptText'),
    closeDlgBtn: document.getElementById('closeDlgBtn'),
    copyPromptOnlyBtn: document.getElementById('copyPromptOnlyBtn'),
    copyLaunchGeminiBtn: document.getElementById('copyLaunchGeminiBtn'),
  };

  const CAP_TOP10_IDS = new Set([101, 105, 106, 112, 115, 117, 125, 127, 128, 129]);
  const TOPIC_BUCKETS = {
    algebra: new Set([100, 101, 102, 103, 104, 105, 106, 109, 112, 113, 114, 116, 117, 118, 119]),
    func: new Set([107, 108, 110, 120, 129, 130]),
    geo: new Set([111, 115, 121, 122, 123, 124, 125, 126, 127, 128, 131]),
    stat: new Set([132, 133, 134, 135]),
  };

  const st = {
    gradeFilter: 'all',
    topicFilter: 'all',
    onlyUnmastered: false,
    query: '',
    activeUnit: null,
    step: 0,
    p1: 0,
    p2: 0,
    layers: {},
    speed: 1,
    tweenRaf: null,
    tourActive: false,
    tourPaused: false,
    tourStepIndex: 0,
    tourTimeout: null,
    speaking: false,
    activeAudio: null,
    mastered: new Set(),
    missionsCleared: new Set(),
    missionActive: false,
    missionSolvedNow: false,
    sfxMuted: false,
    activePresetIdx: -1,
    dragging: null,
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function snap(v, stepVal) {
    if (!stepVal || stepVal <= 0) return v;
    return +(Math.round(v / stepVal) * stepVal).toFixed(2);
  }

  // =========================================================================
  // Mastery Persistence (localStorage)
  // =========================================================================
  function loadMastery() {
    try {
      const raw = localStorage.getItem(MASTERY_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) st.mastered = new Set(arr.map(Number));
      }
      const mRaw = localStorage.getItem(MISSION_KEY);
      if (mRaw) {
        const mArr = JSON.parse(mRaw);
        if (Array.isArray(mArr)) st.missionsCleared = new Set(mArr.map(Number));
      }
    } catch (_) {}
  }

  function saveMastery() {
    try {
      localStorage.setItem(MASTERY_KEY, JSON.stringify(Array.from(st.mastered)));
      localStorage.setItem(MISSION_KEY, JSON.stringify(Array.from(st.missionsCleared)));
    } catch (_) {}
  }

  function updateMasteryUI() {
    const total = UNITS.length || 36;
    const count = UNITS.filter((u) => st.mastered.has(u.id)).length;
    const mCount = UNITS.filter((u) => st.missionsCleared.has(u.id)).length;
    const pct = Math.round((count / total) * 100);
    if (dom.masteryText) {
      dom.masteryText.textContent = `🏆 精熟進度：${count} / ${total}（${pct}%）｜ 🎯 實作破關：${mCount} / ${total}`;
    }
    if (dom.masteryBarFill) {
      dom.masteryBarFill.style.width = `${pct}%`;
    }
    if (st.activeUnit && dom.toggleMasteryBtn) {
      const isOk = st.mastered.has(st.activeUnit.id);
      dom.toggleMasteryBtn.classList.toggle('is-on', isOk);
      dom.toggleMasteryBtn.textContent = isOk ? '✅ 已精熟（點此取消）' : '☆ 標記已精熟';
    }
  }

  // Gentle pure Web Audio celebratory chime (zero external audio files)
  function playSuccessChime() {
    if (st.sfxMuted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const t = ctx.currentTime + i * 0.08;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.11, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.34);
      });
      setTimeout(() => { try { ctx.close(); } catch (_) {} }, 900);
    } catch (_) {}
  }

  // =========================================================================
  // Hands-On Visual Mission Controller
  // =========================================================================
  function renderMissionIdle(unit) {
    const m = MISSIONS[unit.id];
    if (!m || !dom.missionBox) return;
    st.missionActive = false;
    st.missionSolvedNow = false;
    const prevCleared = st.missionsCleared.has(unit.id);
    dom.missionBox.classList.remove('is-active');
    dom.missionBox.classList.toggle('is-cleared', prevCleared);
    dom.missionGoal.textContent = m.goal;
    dom.missionBadge.textContent = prevCleared ? '🏆 已破關' : '動手挑戰';
    dom.missionMeterFill.style.width = prevCleared ? '100%' : '0%';
    dom.missionStatus.textContent = prevCleared
      ? `✅ 你已親手破關本單元！${m.reward}`
      : '點下方「開始實作破關」，直接拖曳圖形或調滑桿達標！';
    dom.startMissionBtn.textContent = prevCleared ? '🔄 再挑戰一次' : '🎮 開始實作破關';
    dom.hintMissionBtn.classList.add('is-hidden');
    dom.solveMissionBtn.classList.add('is-hidden');
  }

  function startMission() {
    if (!st.activeUnit) return;
    const m = MISSIONS[st.activeUnit.id];
    if (!m) return;
    stopTour(false);
    st.missionActive = true;
    st.missionSolvedNow = false;
    st.activePresetIdx = -1;
    updatePresetHighlight();
    dom.missionBox.classList.remove('is-cleared');
    dom.missionBox.classList.add('is-active');
    dom.missionBadge.textContent = '挑戰中…';
    dom.startMissionBtn.textContent = '↺ 重置任務起點';
    dom.hintMissionBtn.classList.remove('is-hidden');
    dom.solveMissionBtn.classList.remove('is-hidden');
    animateParamsTo(m.start[0], m.start[1], 450, () => {
      evaluateMission(false);
    });
  }

  function evaluateMission(canCelebrate) {
    if (!st.missionActive || st.missionSolvedNow || !st.activeUnit) return;
    const m = MISSIONS[st.activeUnit.id];
    if (!m) return;
    const res = m.check(st.p1, st.p2, st.step);
    dom.missionMeterFill.style.width = `${clamp(res.progress || 0, 0, 100)}%`;
    if (res.ok && canCelebrate) {
      st.missionSolvedNow = true;
      st.missionActive = false;
      st.missionsCleared.add(st.activeUnit.id);
      st.mastered.add(st.activeUnit.id);
      saveMastery();
      updateMasteryUI();
      playSuccessChime();
      dom.missionBox.classList.remove('is-active');
      dom.missionBox.classList.add('is-cleared');
      dom.missionBadge.textContent = '🏆 破關成功！';
      dom.missionStatus.textContent = `🎉 破關成功！${m.reward}`;
      dom.startMissionBtn.textContent = '🔄 再挑戰一次';
      dom.hintMissionBtn.classList.add('is-hidden');
      dom.solveMissionBtn.classList.add('is-hidden');
    } else {
      dom.missionStatus.textContent = res.hint;
    }
  }

  function markMastered(unitId, value) {
    if (value) st.mastered.add(unitId);
    else st.mastered.delete(unitId);
    saveMastery();
    updateMasteryUI();
  }

  // =========================================================================
  // Taiwan Traditional Chinese TTS (Web Speech API)
  // =========================================================================
  function verbalizeMath(text) {
    return String(text || '')
      .replace(/²/g, '平方')
      .replace(/³/g, '三次方')
      .replace(/⁴/g, '四次方')
      .replace(/√/g, '根號')
      .replace(/≥/g, '大於等於')
      .replace(/≤/g, '小於等於')
      .replace(/≠/g, '不等於')
      .replace(/≈/g, '約等於')
      .replace(/⇒|➔|➜|→/g, '，推得')
      .replace(/±/g, '正負')
      .replace(/π/g, '拍')
      .replace(/∠/g, '角')
      .replace(/△/g, '三角形')
      .replace(/\/\//g, '平行於')
      .replace(/\|([^|]+)\|/g, '$1 的絕對值')
      .replace(/[⚠️✓✗❌✅★①②③📌🔵🟠🟢]/g, '');
  }

  function stopSpeaking() {
    st.speaking = false;
    if (st.activeAudio) {
      try {
        st.activeAudio.pause();
        st.activeAudio.currentTime = 0;
      } catch (_) {}
      st.activeAudio = null;
    }
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (_) {}
    if (dom.speakStepBtn) dom.speakStepBtn.textContent = '🔊 聽講解';
  }

  // Primary player: Google Gemini 3.8 Flash TTS (Aoede, zh-TW, -16 LUFS) studio MP3 per unit & step,
  // with graceful fallback to Web Speech API if an MP3 file is unavailable.
  function playUnitStepVoice(unitId, stepIdx, fallbackText, onEnd) {
    stopSpeaking();
    const src = `audio/jh_units/u${unitId}_s${stepIdx}.mp3`;
    try {
      const audio = new Audio(src);
      audio.playbackRate = Math.min(1.5, Math.max(0.5, st.speed || 1));
      st.activeAudio = audio;
      st.speaking = true;
      if (dom.speakStepBtn) dom.speakStepBtn.textContent = '⏹ 停止朗讀';

      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        if (st.activeAudio === audio) {
          st.activeAudio = null;
          st.speaking = false;
          if (dom.speakStepBtn) dom.speakStepBtn.textContent = '🔊 聽講解';
        }
        if (onEnd) onEnd();
      };
      const fail = () => {
        if (settled) return;
        settled = true;
        if (st.activeAudio === audio) {
          st.activeAudio = null;
          st.speaking = false;
        }
        speakText(fallbackText, onEnd);
      };
      audio.addEventListener('ended', done);
      audio.addEventListener('error', fail);
      const p = audio.play();
      if (p && typeof p.catch === 'function') p.catch(fail);
    } catch (_) {
      speakText(fallbackText, onEnd);
    }
  }

  function speakText(rawText, onEnd) {
    stopSpeaking();
    if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') {
      if (onEnd) onEnd();
      return;
    }
    const clean = verbalizeMath(rawText).trim();
    if (!clean) {
      if (onEnd) onEnd();
      return;
    }
    try {
      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = 'zh-TW';
      utter.rate = Math.min(1.4, Math.max(0.75, 0.98 * st.speed));
      const voices = window.speechSynthesis.getVoices() || [];
      const twVoice = voices.find((v) => /zh[-_]TW/i.test(v.lang)) || voices.find((v) => /zh/i.test(v.lang));
      if (twVoice) utter.voice = twVoice;
      st.speaking = true;
      if (dom.speakStepBtn) dom.speakStepBtn.textContent = '⏹ 停止朗讀';
      utter.onend = () => {
        st.speaking = false;
        if (dom.speakStepBtn) dom.speakStepBtn.textContent = '🔊 聽講解';
        if (onEnd) onEnd();
      };
      utter.onerror = () => {
        st.speaking = false;
        if (dom.speakStepBtn) dom.speakStepBtn.textContent = '🔊 聽講解';
        if (onEnd) onEnd();
      };
      window.speechSynthesis.speak(utter);
    } catch (_) {
      if (onEnd) onEnd();
    }
  }

  // =========================================================================
  // 60fps Tween Engine & Guided 3-Step Tour Controller
  // =========================================================================
  function cancelTween() {
    if (st.tweenRaf) {
      cancelAnimationFrame(st.tweenRaf);
      st.tweenRaf = null;
    }
    if (dom.svgStage) dom.svgStage.classList.remove('is-tweening');
  }

  function stopTour(keepVoice) {
    cancelTween();
    if (st.tourTimeout) {
      clearTimeout(st.tourTimeout);
      st.tourTimeout = null;
    }
    st.tourActive = false;
    st.tourPaused = false;
    if (!keepVoice) stopSpeaking();
    if (dom.playTourBtn) {
      dom.playTourBtn.textContent = '▶ 3步自動導覽';
      dom.playTourBtn.classList.remove('btn-amber');
      dom.playTourBtn.classList.add('btn-teal');
    }
    if (dom.pauseTourBtn) {
      dom.pauseTourBtn.classList.add('is-hidden');
      dom.pauseTourBtn.textContent = '⏸ 暫停';
    }
  }

  function syncSliderDOM() {
    if (!st.activeUnit) return;
    const ranges = dom.controlsHost.querySelectorAll('input[type="range"]');
    const vals = dom.controlsHost.querySelectorAll('.ctrl-val');
    if (ranges[0]) ranges[0].value = st.p1;
    if (vals[0]) {
      vals[0].textContent = st.activeUnit.id === 123
        ? (QUAD_NAMES[Math.round(st.p1)] || String(Math.round(st.p1)))
        : String(+(st.p1).toFixed(2));
    }
    if (ranges[1]) ranges[1].value = st.p2;
    if (vals[1]) vals[1].textContent = String(+(st.p2).toFixed(2));
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function animateParamsTo(targetP1, targetP2, durationMs, onDone) {
    cancelTween();
    if (!st.activeUnit) return;
    const spec = LAB_SPECS[st.activeUnit.id] || LAB_SPECS[100];
    const startP1 = st.p1;
    const startP2 = st.p2;
    const endP1 = clamp(targetP1, spec.c1[1], spec.c1[2]);
    const endP2 = clamp(targetP2, spec.c2[1], spec.c2[2]);
    const dur = Math.max(180, Math.round((durationMs || 900) / st.speed));

    if (Math.abs(endP1 - startP1) < 0.001 && Math.abs(endP2 - startP2) < 0.001) {
      renderLabScene();
      if (onDone) onDone();
      return;
    }

    const t0 = performance.now();
    dom.svgStage.classList.add('is-tweening');

    const tick = (now) => {
      const raw = Math.min(1, (now - t0) / dur);
      const e = easeInOutCubic(raw);
      st.p1 = startP1 + (endP1 - startP1) * e;
      st.p2 = startP2 + (endP2 - startP2) * e;
      syncSliderDOM();
      renderLabScene(true);
      if (raw < 1) {
        st.tweenRaf = requestAnimationFrame(tick);
      } else {
        st.tweenRaf = null;
        st.p1 = endP1;
        st.p2 = endP2;
        dom.svgStage.classList.remove('is-tweening');
        syncSliderDOM();
        renderLabScene(false);
        if (onDone) onDone();
      }
    };
    st.tweenRaf = requestAnimationFrame(tick);
  }

  function runTourStep(stepIdx) {
    if (!st.tourActive || st.tourPaused || !st.activeUnit) return;
    if (stepIdx > 2) {
      stopTour(true);
      return;
    }
    st.tourStepIndex = stepIdx;
    st.step = stepIdx;
    st.activePresetIdx = -1;
    updatePresetHighlight();
    renderLabScene(false);

    const spec = LAB_SPECS[st.activeUnit.id] || LAB_SPECS[100];
    const target = (spec.tour && spec.tour[stepIdx]) || { p1: spec.c1[4], p2: spec.c2[4] };
    const dwellMs = Math.round(2200 / st.speed);

    const advance = () => {
      if (!st.tourActive || st.tourPaused) return;
      st.tourTimeout = setTimeout(() => runTourStep(stepIdx + 1), dwellMs);
    };

    animateParamsTo(target.p1, target.p2, 1050, () => {
      if (!st.tourActive || st.tourPaused) return;
      if (dom.autoSpeakChk && dom.autoSpeakChk.checked) {
        const text = `${dom.stepExplain.textContent}`;
        playUnitStepVoice(st.activeUnit.id, stepIdx, text, () => {
          if (!st.tourActive || st.tourPaused) return;
          st.tourTimeout = setTimeout(() => runTourStep(stepIdx + 1), Math.round(700 / st.speed));
        });
      } else {
        advance();
      }
    });
  }

  function startGuidedTour() {
    if (!st.activeUnit) return;
    if (st.tourActive) {
      stopTour(false);
      return;
    }
    stopSpeaking();
    st.tourActive = true;
    st.tourPaused = false;
    dom.playTourBtn.textContent = '⏹ 停止導覽';
    dom.playTourBtn.classList.remove('btn-teal');
    dom.playTourBtn.classList.add('btn-amber');
    dom.pauseTourBtn.classList.remove('is-hidden');
    dom.pauseTourBtn.textContent = '⏸ 暫停';
    runTourStep(0);
  }

  // =========================================================================
  // Direct SVG Canvas Pointer Dragging (8 Key Units)
  // =========================================================================
  function getSvgPoint(ev) {
    const svg = dom.svgStage.querySelector('svg');
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: ((ev.clientX - rect.left) / rect.width) * 600,
      y: ((ev.clientY - rect.top) / rect.height) * 280,
    };
  }

  function applyDragPoint(unitId, handleKey, pt) {
    const spec = LAB_SPECS[unitId];
    if (!spec || !pt) return;
    if (unitId === 100) {
      const val = snap(clamp((pt.x - 300) / 38, spec.c1[1], spec.c1[2]), spec.c1[3]);
      if (handleKey === 'p1') st.p1 = val;
      else st.p2 = val;
    } else if (unitId === 101) {
      const val = snap(clamp((pt.x - 300) / 44, spec.c1[1], spec.c1[2]), spec.c1[3]);
      if (handleKey === 'p1') st.p1 = val;
      else st.p2 = val;
    } else if (unitId === 107) {
      st.p1 = snap(clamp((pt.x - 300) / 34, spec.c1[1], spec.c1[2]), spec.c1[3]);
      st.p2 = snap(clamp((140 - pt.y) / 21, spec.c2[1], spec.c2[2]), spec.c2[3]);
    } else if (unitId === 122) {
      const angle = Math.atan2(140 - pt.y, pt.x - 300) * (180 / Math.PI);
      const deg = snap(clamp(angle, spec.c1[1], spec.c1[2]), 5);
      st.p1 = deg;
    } else if (unitId === 127) {
      let deg = Math.atan2(pt.y - 136, pt.x - 205) * (180 / Math.PI);
      if (deg < 0) deg += 360;
      st.p2 = snap(clamp(deg, spec.c2[1], spec.c2[2]), 5);
    } else if (unitId === 128) {
      st.p1 = snap(clamp((pt.x - 185) / 1.05, spec.c1[1], spec.c1[2]), 5);
      st.p2 = snap(clamp((186 - pt.y) / 0.85, spec.c2[1], spec.c2[2]), 5);
    } else if (unitId === 129) {
      st.p1 = snap(clamp((pt.x - 300) / 32, spec.c1[1], spec.c1[2]), 0.5);
      st.p2 = snap(clamp((165 - pt.y) / 19, spec.c2[1], spec.c2[2]), 0.5);
    } else if (unitId === 132) {
      const val = snap(clamp(((pt.x - 62) / 474) * 52, spec.c1[1], spec.c1[2]), 1);
      st.p1 = val;
    }
    syncSliderDOM();
    renderLabScene(true);
    evaluateMission(true);
  }

  dom.svgStage.addEventListener('pointerdown', (ev) => {
    const target = ev.target && ev.target.closest ? ev.target.closest('[data-drag]') : null;
    if (!target || !st.activeUnit) return;
    ev.preventDefault();
    stopTour(false);
    st.dragging = { unitId: st.activeUnit.id, key: target.dataset.drag, pointerId: ev.pointerId };
    dom.svgStage.classList.add('is-dragging');
    try { dom.svgStage.setPointerCapture(ev.pointerId); } catch (_) {}
  });

  dom.svgStage.addEventListener('pointermove', (ev) => {
    if (!st.dragging) return;
    ev.preventDefault();
    const pt = getSvgPoint(ev);
    applyDragPoint(st.dragging.unitId, st.dragging.key, pt);
  });

  const endDrag = (ev) => {
    if (!st.dragging) return;
    try { dom.svgStage.releasePointerCapture(st.dragging.pointerId); } catch (_) {}
    st.dragging = null;
    dom.svgStage.classList.remove('is-dragging');
    renderLabScene(false);
  };
  dom.svgStage.addEventListener('pointerup', endDrag);
  dom.svgStage.addEventListener('pointercancel', endDrag);

  // =========================================================================
  // Home Grid Rendering
  // =========================================================================
  function renderUnitGrid() {
    const q = (st.query || '').trim().toLowerCase();
    const filtered = UNITS.filter((u) => {
      if (st.gradeFilter !== 'all' && String(u.grade) !== st.gradeFilter) return false;
      if (st.topicFilter === 'cap10' && !CAP_TOP10_IDS.has(u.id)) return false;
      if (st.topicFilter !== 'all' && st.topicFilter !== 'cap10' && TOPIC_BUCKETS[st.topicFilter] && !TOPIC_BUCKETS[st.topicFilter].has(u.id)) return false;
      if (st.onlyUnmastered && st.mastered.has(u.id)) return false;
      if (!q) return true;
      const hay = `${u.title} ${u.summary} ${u.misconception} ${(u.keywords || []).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
    dom.unitGrid.innerHTML = '';
    if (!filtered.length) {
      dom.unitGrid.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:var(--ink-muted);padding:24px;">${st.onlyUnmastered ? '🎉 太棒了！目前篩選範圍內的所有國中數學單元都已精熟！' : '找不到符合的國中數學單元，試試其他關鍵詞吧！'}</p>`;
      return;
    }
    filtered.forEach((u) => {
      const spec = LAB_SPECS[u.id] || {};
      const isOk = st.mastered.has(u.id);
      const isCleared = st.missionsCleared.has(u.id);
      const card = document.createElement('article');
      card.className = `unit-card${isOk ? ' is-mastered' : ''}`;
      const gLbl = u.grade === 7 ? '國一（7年級）' : u.grade === 8 ? '國二（8年級）' : '國三（9年級）';
      card.innerHTML = `
        <div class="unit-card-head">
          <div class="unit-badges">
            <span class="grade-tag g${u.grade}">${gLbl}</span>
            ${spec.dragHint ? '<span class="mini-chip drag">✋ 可拖曳</span>' : ''}
            ${isCleared ? '<span class="mini-chip mission">🎯 已破關</span>' : ''}
            ${isOk ? '<span class="mini-chip ok">✅ 已精熟</span>' : ''}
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

  // =========================================================================
  // Lab Rendering, Presets, Layer Toggles, Quiz & Cross-Unit Links
  // =========================================================================
  function renderLabScene(skipStepExplain) {
    if (!st.activeUnit) return;
    const spec = LAB_SPECS[st.activeUnit.id] || {};
    const { svg, formula, explains } = renderUnitScene(st.activeUnit.id, st.p1, st.p2, st.step, st.layers);
    const dragHintHtml = spec.dragHint ? `<div class="drag-hint-pill">${esc(spec.dragHint)}</div>` : '';
    dom.svgStage.innerHTML = svg + dragHintHtml;
    dom.formulaBar.textContent = formula;
    if (!skipStepExplain) {
      dom.stepExplain.textContent = explains[st.step] || st.activeUnit.summary;
    }
    dom.stepTabs.querySelectorAll('.step-tab').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.step) === st.step);
    });
  }

  function updatePresetHighlight() {
    dom.presetBar.querySelectorAll('.preset-chip').forEach((btn, idx) => {
      btn.classList.toggle('is-active', idx === st.activePresetIdx);
    });
  }

  function buildPresetsAndLayers(unit) {
    const spec = LAB_SPECS[unit.id] || LAB_SPECS[100];
    // Presets
    dom.presetBar.innerHTML = '<span class="preset-label">✨ 經典情境：</span>';
    (spec.presets || []).forEach((pr, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `preset-chip${pr.isTrap ? ' is-trap' : ''}`;
      btn.textContent = pr.label;
      btn.addEventListener('click', () => {
        stopTour(false);
        st.activePresetIdx = idx;
        if (typeof pr.step === 'number') st.step = pr.step;
        updatePresetHighlight();
        renderLabScene(false);
        animateParamsTo(pr.p1, pr.p2, 650);
      });
      dom.presetBar.appendChild(btn);
    });

    // Optional Layer Toggles
    st.layers = {};
    if (Array.isArray(spec.layers) && spec.layers.length) {
      dom.layerBar.classList.remove('is-hidden');
      dom.layerBar.innerHTML = '<span class="preset-label">👁️ 圖層開關：</span>';
      spec.layers.forEach((ly) => {
        st.layers[ly.key] = ly.defaultOn !== false;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `layer-toggle${st.layers[ly.key] ? ' is-on' : ''}`;
        btn.textContent = ly.label;
        btn.addEventListener('click', () => {
          st.layers[ly.key] = !st.layers[ly.key];
          btn.classList.toggle('is-on', st.layers[ly.key]);
          renderLabScene(false);
        });
        dom.layerBar.appendChild(btn);
      });
    } else {
      dom.layerBar.classList.add('is-hidden');
      dom.layerBar.innerHTML = '';
    }
  }

  function buildControls(unit) {
    const spec = LAB_SPECS[unit.id] || LAB_SPECS[100];
    st.p1 = spec.c1[4];
    st.p2 = spec.c2[4];
    st.activePresetIdx = -1;
    dom.controlsHost.innerHTML = '';

    const makeRow = (cfg, key) => {
      const [label, min, max, stepVal] = cfg;
      const row = document.createElement('div');
      row.className = 'ctrl-row';
      const valSpan = document.createElement('span');
      valSpan.className = 'ctrl-val';
      const fmtVal = (v) => (unit.id === 123 && key === 'p1' ? (QUAD_NAMES[Math.round(v)] || String(v)) : String(+(v).toFixed(2)));
      valSpan.textContent = fmtVal(st[key]);

      const head = document.createElement('div');
      head.className = 'ctrl-head';
      head.innerHTML = `<span>${esc(label)}</span>`;
      head.appendChild(valSpan);

      const wrap = document.createElement('div');
      wrap.className = 'ctrl-slider-wrap';
      const minus = document.createElement('button');
      minus.type = 'button'; minus.className = 'mini-step-btn'; minus.textContent = '−';
      const range = document.createElement('input');
      range.type = 'range'; range.min = min; range.max = max; range.step = stepVal; range.value = st[key];
      const plus = document.createElement('button');
      plus.type = 'button'; plus.className = 'mini-step-btn'; plus.textContent = '+';

      const update = (nv) => {
        stopTour(false);
        st.activePresetIdx = -1;
        updatePresetHighlight();
        const clamped = clamp(+(nv).toFixed(2), min, max);
        st[key] = clamped;
        range.value = clamped;
        valSpan.textContent = fmtVal(clamped);
        renderLabScene(false);
        evaluateMission(true);
      };
      range.addEventListener('input', () => update(Number(range.value)));
      minus.addEventListener('click', () => update(st[key] - stepVal));
      plus.addEventListener('click', () => update(st[key] + stepVal));

      wrap.append(minus, range, plus);
      row.append(head, wrap);
      dom.controlsHost.appendChild(row);
    };

    makeRow(spec.c1, 'p1');
    if (spec.c2[1] !== spec.c2[2]) makeRow(spec.c2, 'p2');

    // 10-Second Misconception Quiz with Interactive Counterexample Trigger
    dom.quizQuestion.textContent = spec.q;
    dom.quizOptions.innerHTML = '';
    dom.quizFeedback.className = 'quiz-feedback is-hidden';
    dom.quizFeedback.innerHTML = '';
    spec.opts.forEach((optText, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'quiz-opt';
      b.textContent = `${['A', 'B', 'C'][i]}. ${optText}`;
      b.addEventListener('click', () => {
        const isCorrect = i === spec.ans;
        dom.quizOptions.querySelectorAll('.quiz-opt').forEach((x, idx) => {
          x.classList.remove('is-ok', 'is-no');
          if (idx === spec.ans) x.classList.add('is-ok');
          else if (idx === i) x.classList.add('is-no');
        });
        if (isCorrect) markMastered(unit.id, true);

        dom.quizFeedback.className = `quiz-feedback ${isCorrect ? 'is-ok' : 'is-no'}`;
        dom.quizFeedback.innerHTML = '';
        const msg = document.createElement('div');
        msg.textContent = (isCorrect ? '✅ 答對了（已自動點亮精熟徽章！）：' : '💡 差一點點喔：') + spec.exp;
        dom.quizFeedback.appendChild(msg);

        if (spec.trapPreset) {
          const demoBtn = document.createElement('button');
          demoBtn.type = 'button';
          demoBtn.className = 'btn btn-amber btn-sm';
          demoBtn.textContent = '👀 看動畫親自驗證這個關鍵觀念';
          demoBtn.addEventListener('click', () => {
            stopTour(false);
            st.step = typeof spec.trapPreset.step === 'number' ? spec.trapPreset.step : 2;
            renderLabScene(false);
            animateParamsTo(spec.trapPreset.p1, spec.trapPreset.p2, 850);
          });
          dom.quizFeedback.appendChild(demoBtn);
        }
      });
      dom.quizOptions.appendChild(b);
    });
  }

  function jumpToAnyUnit(targetId) {
    if (targetId >= 100) {
      openUnit(targetId);
    } else if (isEmbedded) {
      try {
        window.parent.postMessage({ type: 'JH_MATH_WORDS_OPEN_UNIT', unitId: targetId }, '*');
      } catch (_) {}
    } else {
      window.open(`math-words.html#unit=${targetId}`, '_blank', 'noopener,noreferrer');
    }
  }

  function buildCrossLinks(unit) {
    const ladder = (window.MATH_WORDS_LADDER && window.MATH_WORDS_LADDER[unit.id]) || { prereqs: unit.prereqs || [], next: unit.next || [] };
    const getById = typeof window.getMathUnitById === 'function' ? window.getMathUnitById : () => null;
    const relatedTwins = TWINS.filter((t) => t.left.unitId === unit.id || t.right.unitId === unit.id);

    const hasPrereq = (ladder.prereqs || []).length > 0;
    const hasNext = (ladder.next || []).length > 0;
    const hasTwins = relatedTwins.length > 0;
    if (!hasPrereq && !hasNext && !hasTwins) {
      dom.crossLinksBox.classList.add('is-hidden');
      return;
    }

    dom.crossLinksBox.classList.remove('is-hidden');
    dom.crossLinksBox.innerHTML = '';

    if (hasPrereq) {
      const row = document.createElement('div');
      row.className = 'cross-links-row';
      row.innerHTML = '<span class="cross-links-lbl">🌱 先修補底：</span>';
      ladder.prereqs.forEach((pid) => {
        const u = getById(pid);
        if (!u) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `jump-chip${pid < 100 ? ' elem' : ''}`;
        btn.textContent = pid < 100 ? `國小${u.grade}年級｜${u.title}` : `國${u.grade - 6}｜${u.title}`;
        btn.addEventListener('click', () => jumpToAnyUnit(pid));
        row.appendChild(btn);
      });
      dom.crossLinksBox.appendChild(row);
    }

    if (hasNext) {
      const row = document.createElement('div');
      row.className = 'cross-links-row';
      row.innerHTML = '<span class="cross-links-lbl">🚀 延伸進階：</span>';
      ladder.next.forEach((nid) => {
        const u = getById(nid);
        if (!u) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'jump-chip';
        btn.textContent = `國${u.grade - 6}｜${u.title} →`;
        btn.addEventListener('click', () => jumpToAnyUnit(nid));
        row.appendChild(btn);
      });
      dom.crossLinksBox.appendChild(row);
    }

    if (hasTwins) {
      const row = document.createElement('div');
      row.className = 'cross-links-row';
      row.innerHTML = '<span class="cross-links-lbl">⚡ 易混雙胞胎：</span>';
      relatedTwins.forEach((tw) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'jump-chip twin';
        btn.textContent = `⚡ ${tw.title}`;
        btn.addEventListener('click', () => {
          if (isEmbedded) {
            try {
              window.parent.postMessage({ type: 'JH_MATH_WORDS_OPEN_TWINS', band: tw.band, twinId: tw.id }, '*');
            } catch (_) {}
          }
        });
        row.appendChild(btn);
      });
      dom.crossLinksBox.appendChild(row);

      const note = document.createElement('div');
      note.className = 'twin-inline-note';
      note.textContent = `💡 易混秒記口訣：${relatedTwins[0].mantra}`;
      dom.crossLinksBox.appendChild(note);
    }
  }

  function openUnit(unitId) {
    stopTour(false);
    const idx = UNITS.findIndex((u) => u.id === Number(unitId));
    if (idx < 0) return;
    const unit = UNITS[idx];
    st.activeUnit = unit;
    st.step = 0;

    dom.homeView.classList.add('is-hidden');
    dom.labView.classList.remove('is-hidden');
    dom.labGradeTag.className = `grade-tag g${unit.grade}`;
    dom.labGradeTag.textContent = unit.grade === 7 ? '國一（7年級）' : unit.grade === 8 ? '國二（8年級）' : '國三（9年級）';
    dom.labTitle.textContent = unit.title;
    dom.labExampleText.textContent = `📌 範例：${unit.example}`;
    dom.labMisconText.textContent = unit.misconception;
    dom.unitCounter.textContent = `國中第 ${idx + 1} / ${UNITS.length} 單元`;
    dom.prevUnitBtn.disabled = idx === 0;
    dom.nextUnitBtn.disabled = idx === UNITS.length - 1;

    buildPresetsAndLayers(unit);
    buildControls(unit);
    renderMissionIdle(unit);
    buildCrossLinks(unit);
    updateMasteryUI();
    renderLabScene(false);

    if (isEmbedded) {
      dom.tutorSendBar.classList.add('is-visible');
      dom.tutorSendTitle.textContent = `✨ 目前圖解：國中 ${unit.grade} 年級「${unit.title}」`;
      dom.tutorSendMiscon.textContent = `⚠️ 迷思提醒：${unit.misconception}`;
      try {
        window.parent.postMessage({ type: 'JH_MATH_WORDS_UNIT_CHANGED', unitId: unit.id, grade: unit.grade }, '*');
      } catch (_) {}
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showHome() {
    stopTour(false);
    st.activeUnit = null;
    dom.labView.classList.add('is-hidden');
    dom.homeView.classList.remove('is-hidden');
    updateMasteryUI();
    renderUnitGrid();
    if (isEmbedded) {
      dom.tutorSendBar.classList.remove('is-visible');
      try {
        window.parent.postMessage({ type: 'JH_MATH_WORDS_UNIT_CHANGED', unitId: -1, grade: null }, '*');
      } catch (_) {}
    }
  }

  function buildJuniorHighCanvasPrompt(unit) {
    return [
      `你是「台灣國中 ${unit.grade} 年級數學視覺化互動教練」（繁體中文、台灣國中 108 課綱與會考用語）。`,
      `請針對國中 ${unit.grade} 年級核心觀念「${unit.title}」打造一個免費 Gemini Canvas 4 關卡互動圖解動畫網頁，一步步引導我徹底弄懂（嚴禁一次給答案）：`,
      `- 📘 核心定義：${unit.summary}`,
      `- 📌 代表範例：${unit.example}`,
      `- ⚠️ 必檢常見迷思：「${unit.misconception}」→ 請在第 1 關先用彩色靜態 SVG 圖形確認我沒有掉進這個誤解！`,
      '',
      '【Gemini Canvas 圖形必顯示 4 大鐵律】',
      '1. 務必在本次回覆中「實際輸出」完整可執行的 ```html 單一 HTML 網頁程式碼（以 `<!DOCTYPE html>` 開頭、`</html>` 結尾，≤220 行，不連任何外部 CDN）。',
      '2. 首幀靜態 `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320" width="640" height="320" style="display:block;width:100%;max-width:640px;height:auto;background:#fff;border-radius:12px;">` 立即有彩色圖解（藍＝已知、橘＝焦點、綠＝答對；字體 ≥18px），嚴禁用 `document.createElement` 建立 SVG。',
      '3. 內建 4 關鎖定互動分頁（找線索→動畫推導→破迷思辨析→會考小挑戰）與「▶ 播放」「↻ 重播」「💡 提示」按鈕，答對本關才解鎖下一關！',
      '4. 先用 2 句話打招呼並點出本單元關鍵，緊接著立刻輸出完整 ```html ... ``` 程式碼讓我點「預覽（Preview）」開始學習！',
    ].join('\n');
  }

  function openPromptDialog() {
    if (!st.activeUnit) return;
    dom.promptText.value = buildJuniorHighCanvasPrompt(st.activeUnit);
    dom.promptDlg.showModal();
  }

  function emitSendToTutor() {
    if (!isEmbedded || !st.activeUnit) return;
    stopTour(false);
    const u = st.activeUnit;
    window.parent.postMessage({
      type: 'MATH_WORDS_SEND_TO_TUTOR',
      payload: {
        id: u.id,
        grade: u.grade,
        title: u.title,
        term: u.title,
        summary: u.summary,
        misconception: u.misconception,
        example: u.example,
      },
    }, '*');
  }

  // =========================================================================
  // Event Wiring
  // =========================================================================
  if (dom.topicPills) {
    dom.topicPills.querySelectorAll('.topic-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.topicFilter = btn.dataset.topic || 'all';
        dom.topicPills.querySelectorAll('.topic-pill').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderUnitGrid();
      });
    });
  }

  dom.gradePills.querySelectorAll('.pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      st.gradeFilter = btn.dataset.g || 'all';
      dom.gradePills.querySelectorAll('.pill-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderUnitGrid();
    });
  });

  if (dom.filterUnmasteredBtn) {
    dom.filterUnmasteredBtn.addEventListener('click', () => {
      st.onlyUnmastered = !st.onlyUnmastered;
      dom.filterUnmasteredBtn.classList.toggle('is-active', st.onlyUnmastered);
      renderUnitGrid();
    });
  }

  if (dom.resetMasteryBtn) {
    dom.resetMasteryBtn.addEventListener('click', () => {
      if (!st.mastered.size && !st.missionsCleared.size) return;
      st.mastered.clear();
      st.missionsCleared.clear();
      saveMastery();
      updateMasteryUI();
      renderUnitGrid();
    });
  }

  if (dom.startMissionBtn) {
    dom.startMissionBtn.addEventListener('click', startMission);
  }
  if (dom.hintMissionBtn) {
    dom.hintMissionBtn.addEventListener('click', () => {
      if (!st.activeUnit) return;
      const m = MISSIONS[st.activeUnit.id];
      if (m) dom.missionStatus.textContent = `💡 破關小提示：${m.tip}`;
    });
  }
  if (dom.solveMissionBtn) {
    dom.solveMissionBtn.addEventListener('click', () => {
      if (!st.activeUnit) return;
      const m = MISSIONS[st.activeUnit.id];
      if (!m || !m.reveal) return;
      stopTour(false);
      st.missionActive = false;
      dom.missionBox.classList.remove('is-active');
      if (typeof m.reveal.step === 'number') st.step = m.reveal.step;
      dom.missionBadge.textContent = '解答示範';
      dom.missionMeterFill.style.width = '100%';
      dom.missionStatus.textContent = `✨ 解答示範：${m.reward}（點「再挑戰一次」靠自己破關拿徽章！）`;
      dom.startMissionBtn.textContent = '🔄 再挑戰一次';
      dom.hintMissionBtn.classList.add('is-hidden');
      dom.solveMissionBtn.classList.add('is-hidden');
      renderLabScene(false);
      animateParamsTo(m.reveal.p1, m.reveal.p2, 850);
    });
  }
  if (dom.muteSfxBtn) {
    dom.muteSfxBtn.addEventListener('click', () => {
      st.sfxMuted = !st.sfxMuted;
      dom.muteSfxBtn.textContent = st.sfxMuted ? '🔇 靜音' : '🔔 音效開';
    });
  }

  dom.searchBox.addEventListener('input', () => {
    st.query = dom.searchBox.value;
    renderUnitGrid();
  });

  dom.backListBtn.addEventListener('click', showHome);

  if (dom.toggleMasteryBtn) {
    dom.toggleMasteryBtn.addEventListener('click', () => {
      if (!st.activeUnit) return;
      markMastered(st.activeUnit.id, !st.mastered.has(st.activeUnit.id));
    });
  }

  dom.stepTabs.querySelectorAll('.step-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopTour(false);
      st.step = Number(btn.dataset.step) || 0;
      renderLabScene(false);
    });
  });

  dom.playTourBtn.addEventListener('click', startGuidedTour);

  dom.pauseTourBtn.addEventListener('click', () => {
    if (!st.tourActive) return;
    st.tourPaused = !st.tourPaused;
    if (st.tourPaused) {
      cancelTween();
      if (st.tourTimeout) { clearTimeout(st.tourTimeout); st.tourTimeout = null; }
      stopSpeaking();
      dom.pauseTourBtn.textContent = '▶ 繼續';
    } else {
      dom.pauseTourBtn.textContent = '⏸ 暫停';
      runTourStep(st.tourStepIndex);
    }
  });

  dom.replayStepBtn.addEventListener('click', () => {
    if (!st.activeUnit) return;
    stopTour(false);
    const spec = LAB_SPECS[st.activeUnit.id] || LAB_SPECS[100];
    const target = (spec.tour && spec.tour[st.step]) || { p1: spec.c1[4], p2: spec.c2[4] };
    st.p1 = spec.c1[4];
    st.p2 = spec.c2[4];
    syncSliderDOM();
    renderLabScene(false);
    animateParamsTo(target.p1, target.p2, 850);
  });

  dom.resetParamBtn.addEventListener('click', () => {
    stopTour(false);
    if (st.activeUnit) {
      st.step = 0;
      buildPresetsAndLayers(st.activeUnit);
      buildControls(st.activeUnit);
      renderLabScene(false);
    }
  });

  dom.speedGroup.querySelectorAll('.speed-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      st.speed = Number(btn.dataset.speed) || 1;
      dom.speedGroup.querySelectorAll('.speed-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      if (st.activeAudio) {
        try { st.activeAudio.playbackRate = Math.min(1.5, Math.max(0.5, st.speed)); } catch (_) {}
      }
    });
  });

  dom.speakStepBtn.addEventListener('click', () => {
    if (st.speaking) {
      stopSpeaking();
      return;
    }
    if (!st.activeUnit) return;
    const content = `${st.activeUnit.title}。${dom.stepExplain.textContent}`;
    playUnitStepVoice(st.activeUnit.id, st.step, content);
  });

  dom.prevUnitBtn.addEventListener('click', () => {
    if (!st.activeUnit) return;
    const idx = UNITS.findIndex((u) => u.id === st.activeUnit.id);
    if (idx > 0) openUnit(UNITS[idx - 1].id);
  });

  dom.nextUnitBtn.addEventListener('click', () => {
    if (!st.activeUnit) return;
    const idx = UNITS.findIndex((u) => u.id === st.activeUnit.id);
    if (idx >= 0 && idx < UNITS.length - 1) openUnit(UNITS[idx + 1].id);
  });

  dom.openPromptDlgBtn.addEventListener('click', openPromptDialog);
  dom.tutorBarGeminiBtn.addEventListener('click', openPromptDialog);
  dom.tutorSendBtn.addEventListener('click', emitSendToTutor);
  dom.closeDlgBtn.addEventListener('click', () => dom.promptDlg.close());
  dom.copyPromptOnlyBtn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(dom.promptText.value); } catch (_) { dom.promptText.select(); document.execCommand('copy'); }
    dom.copyPromptOnlyBtn.textContent = '✅ 已複製！';
    setTimeout(() => { dom.copyPromptOnlyBtn.textContent = '📋 僅複製指令'; }, 1600);
  });
  dom.copyLaunchGeminiBtn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(dom.promptText.value); } catch (_) { dom.promptText.select(); document.execCommand('copy'); }
    window.open('https://gemini.google.com/app', '_blank', 'noopener,noreferrer');
  });

  // Parent Drawer postMessage Bridge
  window.addEventListener('message', (ev) => {
    const msg = ev && ev.data;
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'JH_MATH_WORDS_SYNC') {
      if (msg.theme) document.documentElement.dataset.tutorTheme = msg.theme;
      if (msg.stop) { stopTour(false); return; }
      if (Number.isInteger(msg.unitId) && msg.unitId >= 100) {
        openUnit(msg.unitId);
      } else if (Number.isInteger(msg.grade) && msg.grade >= 7 && msg.grade <= 9) {
        showHome();
        st.gradeFilter = String(msg.grade);
        dom.gradePills.querySelectorAll('.pill-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.g === st.gradeFilter));
        if (typeof msg.query === 'string') { st.query = msg.query; dom.searchBox.value = msg.query; }
        renderUnitGrid();
      } else if (msg.showHome) {
        showHome();
      }
    }
  });

  // Init theme, mastery & optional URL hash (#unit=115)
  try {
    const t = localStorage.getItem('jh_tutor_color_theme_v1');
    if (t) document.documentElement.dataset.tutorTheme = t === 'mint' || t === 'contrast' ? t : 'paper';
  } catch (_) {}

  loadMastery();
  updateMasteryUI();
  renderUnitGrid();

  const hashMatch = String(window.location.hash || '').match(/unit=(\d+)/);
  if (hashMatch) {
    const id = Number(hashMatch[1]);
    if (id >= 100) openUnit(id);
  }

  if (isEmbedded) {
    window.parent.postMessage({ type: 'JH_MATH_WORDS_READY' }, '*');
  }
})();
