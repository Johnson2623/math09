/* ==========================================================================
   國小全科圖解小幫手 — All-Subject Image Editor & Visual Tutor Prompt Engine
   Pure client-side JavaScript (GitHub Pages ready, zero backend dependencies)
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'elem_all_subject_tutor_prefs_v2';
  const MAX_CANVAS_SIDE = 1600;
  const MAX_HISTORY = 15;

  // --------------------------------------------------------------------------
  // Elementary Subject Catalog (Taiwan Curriculum)
  // --------------------------------------------------------------------------
  const SUBJECT_CATALOG = {
    auto: {
      name: '全科（由 AI 自動判斷）',
      fileTag: '全科',
      roleLabel: '國小全科視覺化互動家教老師',
      visualToolkit: [
        '• 若辨識為【數學】：動態線段圖、積木方格、分數切餅、幾何切割平移旋轉或數線移動動畫。',
        '• 若辨識為【自然科學】：互動科學實驗模擬動畫（電路開關與電流流動、光線反射折射、植物生長、日月星運行、力的方向箭頭）。',
        '• 若辨識為【國語】：字形部首拆解動畫、故事情境分鏡圖、重點句螢光筆高亮與心智圖。',
        '• 若辨識為【英語】：生活情境插畫卡片、單字音節拆解動畫、句型積木拖曳重組動畫。',
        '• 若辨識為【社會】：互動台灣／世界地圖標註、歷史事件時間軸動畫、因果關係流程圖。',
        '• 若辨識為【生活／健體／綜合】：生活情境步驟漫畫、互動分類配對與安全觀察動畫。',
      ].join('\n'),
      topics: [
        { value: 'auto', label: 'AI 看圖自動判斷（推薦）' },
        { value: 'choice', label: '選擇／是非題（刪去法引導）' },
        { value: 'fill', label: '填空／配合題（線索提示）' },
        { value: 'open', label: '應用／問答題（分步推理）' },
      ],
    },
    math: {
      name: '數學',
      fileTag: '數學',
      roleLabel: '國小數學視覺化互動家教老師',
      visualToolkit:
        '請依題目選用最適合的數學動態圖解：動態線段圖（Bar Model）、積木方格合併拆解、分數切披薩／長條等分動畫、幾何輔助線與平移旋轉拼接動畫、或速率動態時間軸。',
      topics: [
        { value: 'auto', label: '由 AI 看圖自動判斷題型（推薦）' },
        { value: 'word', label: '文字應用題（線段圖動畫）' },
        { value: 'fraction', label: '分數與小數（切塊與數線）' },
        { value: 'geometry', label: '幾何面積周長（平移拆解）' },
        { value: 'rate', label: '時間速率比例（動態時間軸）' },
        { value: 'calc', label: '四則計算規律（拆解湊整）' },
      ],
    },
    chinese: {
      name: '國語',
      fileTag: '國語',
      roleLabel: '國小國語視覺化互動家教老師',
      visualToolkit:
        '請優先使用國語視覺圖解與動畫：漢字部首／部件拆解合併動畫、文章關鍵句螢光筆高亮動畫、故事分鏡情境插圖、成語典故小動畫或閱讀心智圖（人物／時間／地點／起因經過結果）。',
      topics: [
        { value: 'auto', label: '由 AI 看圖自動判斷題型（推薦）' },
        { value: 'reading', label: '閱讀理解與文章大意（心智圖高亮）' },
        { value: 'vocab', label: '字音字形與部首（拆解動畫）' },
        { value: 'idiom', label: '成語、修辭與造句（情境插圖）' },
        { value: 'writing', label: '短文與作文構思（步驟心智圖）' },
      ],
    },
    english: {
      name: '英語',
      fileTag: '英語',
      roleLabel: '國小英語視覺化互動家教老師',
      visualToolkit:
        '請優先使用英語互動視覺教材：生活情境插畫與對話泡泡動畫、單字音節與自然發音（Phonics）色塊拆解動畫、句型積木（主詞＋動詞＋受詞）可點擊重組動畫，並附簡單中文提示。',
      topics: [
        { value: 'auto', label: '由 AI 看圖自動判斷題型（推薦）' },
        { value: 'vocab', label: '單字與自然發音（情境圖卡）' },
        { value: 'grammar', label: '句型與文法填空（句型積木動畫）' },
        { value: 'dialogue', label: '生活對話選擇（角色泡泡動畫）' },
        { value: 'reading', label: '英文短文閱讀（關鍵字對照圖）' },
      ],
    },
    science: {
      name: '自然科學',
      fileTag: '自然',
      roleLabel: '國小自然科學視覺化互動家教老師',
      visualToolkit:
        '請優先使用互動科學實驗動畫：例如可切換開關的電路與電流粒子動畫、光線反射折射路徑、磁鐵N/S極吸引排斥動畫、植物構造放大圖、水循環或日月運行軌道動畫，讓我「看到科學原理動起來」！',
      topics: [
        { value: 'auto', label: '由 AI 看圖自動判斷題型（推薦）' },
        { value: 'circuit', label: '電路、磁鐵與力（互動模擬動畫）' },
        { value: 'nature', label: '動植物與生態（構造放大動畫）' },
        { value: 'earth', label: '天氣、星空與地科（運行軌跡動畫）' },
        { value: 'experiment', label: '實驗步驟與變因（對照組動畫）' },
      ],
    },
    social: {
      name: '社會',
      fileTag: '社會',
      roleLabel: '國小社會視覺化互動家教老師',
      visualToolkit:
        '請優先使用社會科視覺圖解與動畫：互動式台灣／家鄉地圖亮點標記、歷史事件互動時間軸動畫、產業與地理氣候對照圖、公民生活因果關係流程圖。',
      topics: [
        { value: 'auto', label: '由 AI 看圖自動判斷題型（推薦）' },
        { value: 'geography', label: '地理與地圖判讀（互動地圖標記）' },
        { value: 'history', label: '歷史故事與演變（動態時間軸）' },
        { value: 'civics', label: '公民、文化與生活（情境流程圖）' },
      ],
    },
    life: {
      name: '生活／綜合／健體',
      fileTag: '生活',
      roleLabel: '國小生活與綜合課程視覺化互動老師',
      visualToolkit:
        '請優先使用活潑易懂的生活情境步驟插圖、互動分類小遊戲動畫、日常觀察比較表與安全／健康觀念圖卡。',
      topics: [
        { value: 'auto', label: '由 AI 看圖自動判斷題型（推薦）' },
        { value: 'daily', label: '生活觀察與常識（情境步驟圖）' },
        { value: 'health', label: '健康安全與體育（動作圖解動畫）' },
        { value: 'art', label: '藝文與綜合活動（視覺引導圖卡）' },
      ],
    },
  };

  const KNOWLEDGE_CATALOG = {
    prereq: {
      title: '📘 先修觀念動畫',
      desc: '用生活化小動畫複習本題會用到的課本核心觀念，讓零基礎也能秒懂。',
    },
    formula: {
      title: '📐 公式／原理推導',
      desc: '用動態圖解演示「為什麼要這樣算／科學原理怎麼運作」，不叫學生死背。',
    },
    glossary: {
      title: '🔍 關鍵詞／名詞圖卡',
      desc: '把題目裡難懂的名詞、成語、英文單字或單位做成可點擊展開的圖解小卡。',
    },
    warmup: {
      title: '🎯 換數字暖身示範',
      desc: '改用另一組超簡單數字或生活情境，完整跑一遍解題動畫示範方法。',
    },
    trap: {
      title: '⚠️ 常見陷阱提醒',
      desc: '用紅綠對比圖標出本題最容易粗心的地方（例如單位換算、時間關鍵字、「剩下」或「一共」）。',
    },
  };

  // --------------------------------------------------------------------------
  // State
  // --------------------------------------------------------------------------
  const state = {
    hasImage: false,
    originalDataUrl: null,
    activeTool: null, // null | 'crop' | 'highlight' | 'mask'
    brushSize: 18,
    filters: {
      brightness: 100,
      contrast: 100,
      grayscale: 0,
      fineAngle: 0,
    },
    history: [],
    crop: { x: 0.08, y: 0.1, w: 0.84, h: 0.8 },
    usedHighlight: false,
    usedMask: false,
    cameraStream: null,
    cameraFacing: 'environment',
    recognition: null,
    voiceTarget: null,
    zhuyinUiEnabled: false,
    simpleMode: false,
    cropCount: 0,
    currentStage: 1,
    speakingTarget: null,
    activeAudio: null,
    autoVoiceCues: true,
    activeSampleKind: null,
    mistakes: [],
    nbFilter: 'all',
    promptConfig: {
      subject: 'auto',
      aiTarget: 'gemini',
      grade: 'mid',
      topic: 'auto',
      guidance: 'strict',
      animMode: 'steplock',
      promptDensity: 'compact',
      interactiveAnim: true,
      noSpoilerAnim: true,
      bonusQuiz: true,
      voiceReadAloud: false,
      zhuyinPrompt: false,
      knowledgeItems: ['prereq', 'formula', 'glossary', 'warmup'],
      confusedPart: '',
      wantToKnow: '',
      linkedMathWord: null,
    },
    mathWordsFrameLoaded: false,
    mathWordsFrameReady: false,
    mathWordsPendingSync: null,
    userEditedPrompt: false,
  };

  // Offscreen canvases: base photo layer + separate annotation layer
  const baseCanvas = document.createElement('canvas');
  const baseCtx = baseCanvas.getContext('2d');
  const overlayCanvas = document.createElement('canvas');
  const overlayCtx = overlayCanvas.getContext('2d');

  // --------------------------------------------------------------------------
  // DOM References
  // --------------------------------------------------------------------------
  const dom = {
    stepNav1: document.getElementById('stepNav1'),
    stepNav2: document.getElementById('stepNav2'),
    stepNav3: document.getElementById('stepNav3'),

    subjectSelect: document.getElementById('subjectSelect'),
    subjectChips: document.getElementById('subjectChips'),

    fileInput: document.getElementById('fileInput'),
    cameraCaptureInput: document.getElementById('cameraCaptureInput'),
    uploadZone: document.getElementById('uploadZone'),
    pickFileBtn: document.getElementById('pickFileBtn'),
    openCameraBtn: document.getElementById('openCameraBtn'),
    changePhotoBtn: document.getElementById('changePhotoBtn'),

    editorShell: document.getElementById('editorShell'),
    editorCanvas: document.getElementById('editorCanvas'),
    canvasWrapper: document.getElementById('canvasWrapper'),
    cropOverlay: document.getElementById('cropOverlay'),
    cropBox: document.getElementById('cropBox'),

    toolCrop: document.getElementById('toolCrop'),
    toolHighlight: document.getElementById('toolHighlight'),
    toolMask: document.getElementById('toolMask'),
    toolRotateLeft: document.getElementById('toolRotateLeft'),
    toolRotateRight: document.getElementById('toolRotateRight'),
    undoBtn: document.getElementById('undoBtn'),
    resetImageBtn: document.getElementById('resetImageBtn'),

    cropSubbar: document.getElementById('cropSubbar'),
    applyCropBtn: document.getElementById('applyCropBtn'),
    cancelCropBtn: document.getElementById('cancelCropBtn'),

    drawSubbar: document.getElementById('drawSubbar'),
    drawTipText: document.getElementById('drawTipText'),
    brushSizeInput: document.getElementById('brushSizeInput'),
    finishDrawBtn: document.getElementById('finishDrawBtn'),

    brightnessSlider: document.getElementById('brightnessSlider'),
    contrastSlider: document.getElementById('contrastSlider'),
    grayscaleSlider: document.getElementById('grayscaleSlider'),
    fineAngleSlider: document.getElementById('fineAngleSlider'),
    brightnessVal: document.getElementById('brightnessVal'),
    contrastVal: document.getElementById('contrastVal'),
    grayscaleVal: document.getElementById('grayscaleVal'),
    fineAngleVal: document.getElementById('fineAngleVal'),
    examEnhanceBtn: document.getElementById('examEnhanceBtn'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),

    nextCropBar: document.getElementById('nextCropBar'),
    nextCropText: document.getElementById('nextCropText'),
    nextCropFromSheetBtn: document.getElementById('nextCropFromSheetBtn'),

    imageMeta: document.getElementById('imageMeta'),
    readSampleBtn: document.getElementById('readSampleBtn'),
    saveMistakeBtn: document.getElementById('saveMistakeBtn'),
    copyImageBtn: document.getElementById('copyImageBtn'),
    downloadImageBtn: document.getElementById('downloadImageBtn'),

    simpleModeBar: document.getElementById('simpleModeBar'),
    simpleModeTitle: document.getElementById('simpleModeTitle'),
    simpleModeDesc: document.getElementById('simpleModeDesc'),
    toggleSimpleModeBtn: document.getElementById('toggleSimpleModeBtn'),
    advancedSettingsGroup: document.getElementById('advancedSettingsGroup'),

    topicSelect: document.getElementById('topicSelect'),
    topicChips: document.getElementById('topicChips'),
    guidanceSelect: document.getElementById('guidanceSelect'),
    guidanceChips: document.getElementById('guidanceChips'),
    toggleInteractiveAnim: document.getElementById('toggleInteractiveAnim'),
    toggleNoSpoilerAnim: document.getElementById('toggleNoSpoilerAnim'),
    toggleBonusQuiz: document.getElementById('toggleBonusQuiz'),
    toggleVoiceReadAloud: document.getElementById('toggleVoiceReadAloud'),
    toggleZhuyinPrompt: document.getElementById('toggleZhuyinPrompt'),
    knowledgeChips: document.getElementById('knowledgeChips'),
    confusedPartInput: document.getElementById('confusedPartInput'),
    wantToKnowInput: document.getElementById('wantToKnowInput'),
    voiceConfusedBtn: document.getElementById('voiceConfusedBtn'),
    voiceWantBtn: document.getElementById('voiceWantBtn'),
    clearInquiryBtn: document.getElementById('clearInquiryBtn'),
    promptDensityToggle: document.getElementById('promptDensityToggle'),
    promptPreview: document.getElementById('promptPreview'),
    promptCharCount: document.getElementById('promptCharCount'),

    copyPromptBtn: document.getElementById('copyPromptBtn'),
    launchGeminiBtn: document.getElementById('launchGeminiBtn'),
    launchChatgptBtn: document.getElementById('launchChatgptBtn'),
    sharePresetBtn: document.getElementById('sharePresetBtn'),

    cameraModal: document.getElementById('cameraModal'),
    cameraVideo: document.getElementById('cameraVideo'),
    cameraStatus: document.getElementById('cameraStatus'),
    closeCameraBtn: document.getElementById('closeCameraBtn'),
    switchCameraBtn: document.getElementById('switchCameraBtn'),
    snapPhotoBtn: document.getElementById('snapPhotoBtn'),

    openManualBtn: document.getElementById('openManualBtn'),
    footerManualBtn: document.getElementById('footerManualBtn'),
    manualModal: document.getElementById('manualModal'),
    speakManualBtn: document.getElementById('speakManualBtn'),
    closeManualBtn: document.getElementById('closeManualBtn'),
    closeManualFootBtn: document.getElementById('closeManualFootBtn'),

    openNotebookBtn: document.getElementById('openNotebookBtn'),
    notebookCountBadge: document.getElementById('notebookCountBadge'),
    notebookModal: document.getElementById('notebookModal'),
    closeNotebookBtn: document.getElementById('closeNotebookBtn'),
    closeNotebookFootBtn: document.getElementById('closeNotebookFootBtn'),
    notebookRankBadge: document.getElementById('notebookRankBadge'),
    notebookTotalText: document.getElementById('notebookTotalText'),
    notebookMasteredText: document.getElementById('notebookMasteredText'),
    printMistakesBtn: document.getElementById('printMistakesBtn'),
    notebookFilters: document.getElementById('notebookFilters'),
    notebookEmptyState: document.getElementById('notebookEmptyState'),
    notebookGrid: document.getElementById('notebookGrid'),

    openMathWordsBtn: document.getElementById('openMathWordsBtn'),
    openMathWordsInlineBtn: document.getElementById('openMathWordsInlineBtn'),
    openMathTwinsInlineBtn: document.getElementById('openMathTwinsInlineBtn'),
    openMathWordsSmartMoreBtn: document.getElementById('openMathWordsSmartMoreBtn'),
    mathWordsModal: document.getElementById('mathWordsModal'),
    closeMathWordsBtn: document.getElementById('closeMathWordsBtn'),
    toggleMathTwinsBtn: document.getElementById('toggleMathTwinsBtn'),
    mathWordsLadderBar: document.getElementById('mathWordsLadderBar'),
    mathWordsPrereqGroup: document.getElementById('mathWordsPrereqGroup'),
    mathWordsNextGroup: document.getElementById('mathWordsNextGroup'),
    mathWordsTwinsView: document.getElementById('mathWordsTwinsView'),
    mathTwinsFilterGroup: document.getElementById('mathTwinsFilterGroup'),
    backToMathWordsIframeBtn: document.getElementById('backToMathWordsIframeBtn'),
    mathTwinsGrid: document.getElementById('mathTwinsGrid'),
    mathWordsIframeWrap: document.getElementById('mathWordsIframeWrap'),
    mathWordsFrame: document.getElementById('mathWordsFrame'),
    mathWordsSmartBox: document.getElementById('mathWordsSmartBox'),
    mathWordsSmartLabel: document.getElementById('mathWordsSmartLabel'),
    mathWordsSmartChips: document.getElementById('mathWordsSmartChips'),
    sentenceScanBox: document.getElementById('sentenceScanBox'),
    sentenceHighlightOut: document.getElementById('sentenceHighlightOut'),
    sentenceTrapNotes: document.getElementById('sentenceTrapNotes'),
    linkedMathWordPill: document.getElementById('linkedMathWordPill'),
    linkedMathWordTitle: document.getElementById('linkedMathWordTitle'),
    linkedMathWordMiscon: document.getElementById('linkedMathWordMiscon'),
    clearLinkedMathWordBtn: document.getElementById('clearLinkedMathWordBtn'),
    notebookTopWordsBar: document.getElementById('notebookTopWordsBar'),
    notebookTopWordsChips: document.getElementById('notebookTopWordsChips'),

    zhuyinToggleBtn: document.getElementById('zhuyinToggleBtn'),
    zhuyinToggleBadge: document.getElementById('zhuyinToggleBadge'),
    themeSwitcher: document.getElementById('themeSwitcher'),
    flowCueBar: document.getElementById('flowCueBar'),
    flowCueText: document.getElementById('flowCueText'),
    mascotOwlBtn: document.getElementById('mascotOwlBtn'),
    toolDemoHighlight: document.getElementById('toolDemoHighlight'),
    toolDemoMask: document.getElementById('toolDemoMask'),
    drawToolVoiceBtn: document.getElementById('drawToolVoiceBtn'),
    flowSpeakBtn: document.getElementById('flowSpeakBtn'),
    welcomeVoiceBtn: document.getElementById('welcomeVoiceBtn'),
    autoVoiceCueBtn: document.getElementById('autoVoiceCueBtn'),
    imagePanel: document.getElementById('imagePanel'),
    imagePanelBadge: document.getElementById('imagePanelBadge'),
    promptPanel: document.getElementById('promptPanel'),
    activeSubjectBadge: document.getElementById('activeSubjectBadge'),

    toast: document.getElementById('toast'),
  };

  const THEME_STORAGE_KEY = 'elem_tutor_color_theme_v1';
  const ZHUYIN_STORAGE_KEY = 'elem_tutor_zhuyin_ui_v1';
  const SIMPLE_STORAGE_KEY = 'elem_tutor_simple_mode_v1';
  const AUTO_CUE_STORAGE_KEY = 'elem_tutor_auto_voice_cues_v1';
  const NOTEBOOK_FALLBACK_KEY = 'elem_tutor_mistakes_fallback_v1';

  // Embedded Gemini 3.8 Flash TTS ("溫柔親切的大姊姊") Pre-Generated Studio MP3 Pack (31 clips)
  const VOICE_CLIPS = {
    welcome: 'audio/welcome.mp3',
    stage_1: 'audio/stage_1.mp3',
    stage_2: 'audio/stage_2.mp3',
    stage_3: 'audio/stage_3.mp3',
    manual_quick: 'audio/manual_quick.mp3',
    manual_editor: 'audio/manual_editor.mp3',
    manual_anim: 'audio/manual_anim.mp3',
    manual_faq: 'audio/manual_faq.mp3',
    sample_low_math: 'audio/sample_low_math.mp3',
    sample_low_life: 'audio/sample_low_life.mp3',
    sample_math: 'audio/sample_math.mp3',
    sample_science: 'audio/sample_science.mp3',
    sample_chinese: 'audio/sample_chinese.mp3',
    sample_english: 'audio/sample_english.mp3',
    cue_simple_on: 'audio/cue_simple_on.mp3',
    cue_crop_done: 'audio/cue_crop_done.mp3',
    cue_saved_mistake: 'audio/cue_saved_mistake.mp3',
    cue_mastered_star: 'audio/cue_mastered_star.mp3',
    cue_copied_prompt: 'audio/cue_copied_prompt.mp3',
    cue_rank_up: 'audio/cue_rank_up.mp3',
    guide_gemini_canvas: 'audio/guide_gemini_canvas.mp3',
    help_anim_mode: 'audio/help_anim_mode.mp3',
    help_knowledge: 'audio/help_knowledge.mp3',
    help_inquiry: 'audio/help_inquiry.mp3',
    help_rescue: 'audio/help_rescue.mp3',
    help_notebook: 'audio/help_notebook.mp3',
    help_math_words: 'audio/help_math_words.mp3',
    tool_crop: 'audio/tool_crop.mp3',
    tool_highlight: 'audio/tool_highlight.mp3',
    tool_mask: 'audio/tool_mask.mp3',
  };
  const THEME_LABELS = {
    warm: '☀️ 溫暖紙本模式',
    mint: '🌿 護眼薄荷模式',
    contrast: '👁️ 高對比清晰模式',
  };

  const editorCtx = dom.editorCanvas.getContext('2d');

  // --------------------------------------------------------------------------
  // Color Management: Eye-Care Theme Switcher & Live Flow Cues
  // --------------------------------------------------------------------------
  function applyTheme(themeKey, notify = false) {
    const valid = ['warm', 'mint', 'contrast'].includes(themeKey) ? themeKey : 'warm';
    document.documentElement.dataset.theme = valid;
    if (dom.themeSwitcher) {
      dom.themeSwitcher.querySelectorAll('.theme-btn').forEach((btn) => {
        const active = btn.dataset.themeVal === valid;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, valid);
    } catch (_) {
      // Ignore storage errors
    }
    syncMathWordsIframe({ theme: valid });
    if (notify) {
      showToast(`已切換色彩模式：${THEME_LABELS[valid]}`);
    }
  }

  function loadTheme() {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved) applyTheme(saved, false);
    } catch (_) {
      // Ignore storage errors
    }
  }

  // --------------------------------------------------------------------------
  // Taiwan Grade 1-2 Textbook Right-Side Zhuyin Mode (全站中文＋低年級各科注音)
  // --------------------------------------------------------------------------
  function setUiText(el, text) {
    if (!el) return;
    if (window.ZhuyinEngine) {
      window.ZhuyinEngine.setText(el, text, state.zhuyinUiEnabled);
    } else {
      el.textContent = text;
    }
  }

  function applyZhuyinUi(enabled, notify = false) {
    state.zhuyinUiEnabled = !!enabled;
    document.documentElement.dataset.zhuyin = state.zhuyinUiEnabled ? 'on' : 'off';

    if (dom.zhuyinToggleBtn) {
      dom.zhuyinToggleBtn.classList.toggle('is-active', state.zhuyinUiEnabled);
      dom.zhuyinToggleBtn.setAttribute('aria-pressed', String(state.zhuyinUiEnabled));
    }
    if (dom.zhuyinToggleBadge) {
      dom.zhuyinToggleBadge.textContent = state.zhuyinUiEnabled ? '開' : '關';
    }

    if (window.ZhuyinEngine) {
      if (state.zhuyinUiEnabled) {
        window.ZhuyinEngine.annotateElement(document.body);
      } else {
        window.ZhuyinEngine.stripElement(document.body);
      }
    }

    try {
      localStorage.setItem(ZHUYIN_STORAGE_KEY, state.zhuyinUiEnabled ? 'on' : 'off');
    } catch (_) {
      // Ignore storage errors
    }
    syncMathWordsIframe({ zhuyin: state.zhuyinUiEnabled });

    if (notify) {
      showToast(
        state.zhuyinUiEnabled
          ? '已開啟「國小一、二年級課本式字右直排注音」'
          : '已關閉介面注音（可隨時再點上方「ㄅㄆㄇ 課本注音」開啟）'
      );
    }
  }

  function loadZhuyinUi() {
    // 程式啟動／重新整理（reload）時，注音內定設定為關
    state.zhuyinUiEnabled = false;
  }

  // --------------------------------------------------------------------------
  // Upgrade 1: Low-Grade Simple Focus Mode & UI Read-Aloud TTS (zh-TW)
  // --------------------------------------------------------------------------
  function applySimpleMode(enabled, notify = false) {
    state.simpleMode = !!enabled;
    document.documentElement.dataset.simple = state.simpleMode ? 'on' : 'off';
    if (dom.advancedSettingsGroup) {
      dom.advancedSettingsGroup.classList.toggle('is-collapsed', state.simpleMode);
    }
    if (dom.simpleModeBar) {
      dom.simpleModeBar.classList.toggle('is-simple-active', state.simpleMode);
    }
    if (dom.toggleSimpleModeBtn) {
      dom.toggleSimpleModeBtn.setAttribute('aria-expanded', String(!state.simpleMode));
      setUiText(
        dom.toggleSimpleModeBtn,
        state.simpleMode ? '⚙️ 展開進階設定' : '🧸 切換簡易模式'
      );
    }
    if (dom.simpleModeTitle) {
      setUiText(
        dom.simpleModeTitle,
        state.simpleMode ? '🧸 已開啟：低年級專注簡易模式' : '🧸 低年級專注簡易模式'
      );
    }
    if (dom.simpleModeDesc) {
      setUiText(
        dom.simpleModeDesc,
        state.simpleMode
          ? '已自動套用最佳防暴雷、課本注音、語音朗讀與知識急救站！小朋友直接往下按複製即可'
          : '收合進階選項，只留大按鈕讓小朋友獨立操作'
      );
    }
    try {
      localStorage.setItem(SIMPLE_STORAGE_KEY, state.simpleMode ? 'on' : 'off');
    } catch (_) {
      // Ignore storage errors
    }
    if (notify) {
      showToast(
        state.simpleMode
          ? '🧸 已切換低年級專注簡易模式（進階選項已收合，家長可隨時展開）'
          : '⚙️ 已展開完整進階設定'
      );
    }
  }

  function loadSimpleMode() {
    try {
      const saved = localStorage.getItem(SIMPLE_STORAGE_KEY);
      state.simpleMode = saved === 'on';
    } catch (_) {
      state.simpleMode = false;
    }
  }

  function extractCleanText(el) {
    if (!el) return '';
    const clone = el.cloneNode(true);
    clone.querySelectorAll('rt, .zy-rt').forEach((n) => n.remove());
    return (clone.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function setVoicePlayingVisual(playing) {
    if (dom.flowCueBar) {
      dom.flowCueBar.classList.toggle('is-voice-playing', !!playing);
    }
  }

  function hopMascot() {
    if (!dom.mascotOwlBtn) return;
    if (state.promptConfig.grade === 'highschool') return;
    dom.mascotOwlBtn.classList.remove('is-hop');
    void dom.mascotOwlBtn.offsetWidth;
    dom.mascotOwlBtn.classList.add('is-hop');
  }

  // Non-blocking GPU star/confetti micro-celebration (pointer-events: none, auto-cleans in 820ms)
  function triggerStarBurst(anchorEl, variant = 'gold') {
    if (state.promptConfig.grade === 'highschool') return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    try {
      const rect = anchorEl && typeof anchorEl.getBoundingClientRect === 'function'
        ? anchorEl.getBoundingClientRect()
        : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      const palettes = {
        gold: ['⭐', '✨', '🌟', '🎉', '⭐', '✨', '🌟', '💫'],
        amber: ['✨', '✂️', '⭐', '🧡', '✨', '🌟', '⭐', '💫'],
        cobalt: ['🚀', '✨', '⭐', '💙', '🌟', '✨', '⭐', '💫'],
      };
      const icons = palettes[variant] || palettes.gold;

      const layer = document.createElement('div');
      layer.className = 'star-burst-layer';
      layer.setAttribute('aria-hidden', 'true');
      layer.style.left = `${Math.round(cx)}px`;
      layer.style.top = `${Math.round(cy)}px`;

      icons.forEach((glyph, idx) => {
        const angle = (Math.PI * 2 * idx) / icons.length + (Math.random() * 0.35 - 0.17);
        const dist = 36 + Math.random() * 34;
        const tx = Math.round(Math.cos(angle) * dist);
        const ty = Math.round(Math.sin(angle) * dist - 14);
        const rot = Math.round((Math.random() - 0.5) * 90);
        const span = document.createElement('span');
        span.className = 'star-particle';
        span.textContent = glyph;
        span.style.setProperty('--tx', `${tx}px`);
        span.style.setProperty('--ty', `${ty}px`);
        span.style.setProperty('--rot', `${rot}deg`);
        layer.appendChild(span);
      });

      document.body.appendChild(layer);
      setTimeout(() => {
        if (layer.parentNode) layer.parentNode.removeChild(layer);
      }, 820);
    } catch (_) {
      // Never disrupt user actions if celebration animation fails
    }
  }

  function stopSpeaking() {
    if (state.activeAudio) {
      try {
        state.activeAudio.pause();
        state.activeAudio.currentTime = 0;
      } catch (_) {
        // Ignore audio stop errors
      }
      state.activeAudio = null;
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {
        // Ignore cancel errors
      }
    }
    state.speakingTarget = null;
    setVoicePlayingVisual(false);
    if (dom.flowSpeakBtn) {
      dom.flowSpeakBtn.classList.remove('is-speaking');
      setUiText(dom.flowSpeakBtn, '🔊 大姊姊念給我聽');
    }
    if (dom.welcomeVoiceBtn) {
      dom.welcomeVoiceBtn.classList.remove('is-speaking');
      setUiText(dom.welcomeVoiceBtn, '🎧 歡迎導覽');
    }
    if (dom.speakManualBtn) {
      dom.speakManualBtn.classList.remove('is-speaking');
      setUiText(dom.speakManualBtn, '🔊 朗讀本頁說明');
    }
    if (dom.readSampleBtn) {
      dom.readSampleBtn.classList.remove('is-speaking');
      setUiText(dom.readSampleBtn, '🔊 聽大姊姊讀題');
    }
    document.querySelectorAll('[data-voice-clip]').forEach((btn) => {
      btn.classList.remove('is-speaking');
      if (btn.dataset.voiceLabel) setUiText(btn, btn.dataset.voiceLabel);
    });
  }

  function applyAutoVoiceCues(enabled, notify = false) {
    state.autoVoiceCues = !!enabled;
    if (dom.autoVoiceCueBtn) {
      dom.autoVoiceCueBtn.classList.toggle('is-cue-on', state.autoVoiceCues);
      dom.autoVoiceCueBtn.setAttribute('aria-pressed', String(state.autoVoiceCues));
      setUiText(dom.autoVoiceCueBtn, state.autoVoiceCues ? '🔔 語音鼓勵：開' : '🔕 語音鼓勵：關');
    }
    try {
      localStorage.setItem(AUTO_CUE_STORAGE_KEY, state.autoVoiceCues ? 'on' : 'off');
    } catch (_) {
      // Ignore storage errors
    }
    if (notify) {
      showToast(state.autoVoiceCues ? '🔔 已開啟大姊姊語音鼓勵' : '🔕 已暫停自動語音鼓勵（仍可手動點念給我聽）');
    }
  }

  function loadAutoVoiceCues() {
    try {
      const saved = localStorage.getItem(AUTO_CUE_STORAGE_KEY);
      state.autoVoiceCues = saved !== 'off';
    } catch (_) {
      state.autoVoiceCues = true;
    }
  }

  // Primary player: Plays embedded Gemini 3.8 Flash TTS studio MP3 with instant zero-API playback,
  // falling back gracefully to browser speechSynthesis if audio is unavailable.
  function playVoiceClip(clipId, { targetKey, btnEl, idleLabel, fallbackText = '' } = {}) {
    if (targetKey && state.speakingTarget === targetKey) {
      stopSpeaking();
      showToast('已停止語音朗讀');
      return;
    }
    stopSpeaking();

    const src = VOICE_CLIPS[clipId];
    if (!src) {
      if (fallbackText) speakCleanText(fallbackText, targetKey, btnEl, idleLabel);
      return;
    }

    try {
      const audio = new Audio(src);
      state.activeAudio = audio;
      state.speakingTarget = targetKey || clipId;
      setVoicePlayingVisual(true);
      if (btnEl) {
        btnEl.classList.add('is-speaking');
        setUiText(btnEl, '⏹️ 停止朗讀');
      }

      const cleanup = () => {
        if (state.activeAudio === audio) {
          state.activeAudio = null;
          state.speakingTarget = null;
          setVoicePlayingVisual(false);
        }
        if (btnEl) {
          btnEl.classList.remove('is-speaking');
          if (idleLabel) setUiText(btnEl, idleLabel);
        }
      };

      audio.addEventListener('ended', cleanup);
      audio.addEventListener('error', () => {
        cleanup();
        if (fallbackText) {
          speakCleanText(fallbackText, targetKey, btnEl, idleLabel);
        }
      });

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          cleanup();
          if (fallbackText) {
            speakCleanText(fallbackText, targetKey, btnEl, idleLabel);
          }
        });
      }
    } catch (_) {
      stopSpeaking();
      if (fallbackText) speakCleanText(fallbackText, targetKey, btnEl, idleLabel);
    }
  }

  function playEncourageCue(clipId) {
    if (!state.autoVoiceCues) return;
    // Do not interrupt an active manual/welcome narration
    if (state.speakingTarget && !String(state.speakingTarget).startsWith('cue_')) return;
    const src = VOICE_CLIPS[clipId];
    if (!src) return;
    try {
      if (state.activeAudio) {
        state.activeAudio.pause();
        state.activeAudio = null;
      }
      const audio = new Audio(src);
      state.activeAudio = audio;
      state.speakingTarget = clipId;
      setVoicePlayingVisual(true);
      audio.addEventListener('ended', () => {
        if (state.activeAudio === audio) {
          state.activeAudio = null;
          state.speakingTarget = null;
          setVoicePlayingVisual(false);
        }
      });
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (state.activeAudio === audio) {
            state.activeAudio = null;
            state.speakingTarget = null;
            setVoicePlayingVisual(false);
          }
        });
      }
    } catch (_) {
      // Ignore autoplay blocks gracefully
    }
  }

  function speakCleanText(text, targetKey, btnEl, idleLabel) {
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      showToast('目前瀏覽器不支援中文語音朗讀，請直接使用課本注音閱讀');
      return;
    }
    if (state.speakingTarget === targetKey) {
      stopSpeaking();
      showToast('已停止語音朗讀');
      return;
    }
    stopSpeaking();
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return;

    try {
      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = 'zh-TW';
      utter.rate = 0.92;
      utter.pitch = 1.02;
      state.speakingTarget = targetKey;
      if (btnEl) {
        btnEl.classList.add('is-speaking');
        setUiText(btnEl, '⏹️ 停止朗讀');
      }
      utter.onend = () => {
        if (state.speakingTarget === targetKey) {
          state.speakingTarget = null;
          if (btnEl) {
            btnEl.classList.remove('is-speaking');
            setUiText(btnEl, idleLabel);
          }
        }
      };
      utter.onerror = () => {
        stopSpeaking();
      };
      window.speechSynthesis.speak(utter);
    } catch (_) {
      stopSpeaking();
      showToast('無法啟動中文語音朗讀');
    }
  }

  function updateActiveSubjectBadge(subjectKey) {
    if (!dom.activeSubjectBadge) return;
    const info = SUBJECT_CATALOG[subjectKey] || SUBJECT_CATALOG.auto;
    setUiText(dom.activeSubjectBadge, subjectKey === 'auto' ? '✨ AI 自動判斷' : `科目：${info.name}`);
    dom.activeSubjectBadge.style.setProperty('--badge-color', `var(--subj-${subjectKey})`);
  }

  // --------------------------------------------------------------------------
  // Utilities: Toast & Color-Coded Stepper
  // --------------------------------------------------------------------------
  let toastTimer = null;
  function showToast(message) {
    setUiText(dom.toast, message);
    dom.toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.toast.classList.remove('is-visible');
    }, 2600);
  }

  const STAGE_GUIDANCE = {
    1: '步驟 1（綠色）：請選擇科目（或保持 AI 自動判斷）並上傳／拍下題目圖片',
    2: '步驟 2（橘色）：裁切題目或用白筆遮答案後，點橘色「下載整理好的題目圖」',
    3: '步驟 3（藍色）：太棒了！點藍色內定按鈕「複製並前往 Gemini ↗」，貼上圖片與指令開始學習',
  };

  function updateStepper(stage) {
    const prevStage = state.currentStage;
    state.currentStage = stage;
    const items = [dom.stepNav1, dom.stepNav2, dom.stepNav3];
    items.forEach((el, idx) => {
      const stepNum = idx + 1;
      el.classList.remove('is-active', 'is-done');
      const numBadge = el.querySelector('.step-num');
      if (stepNum < stage) {
        el.classList.add('is-done');
        if (numBadge) numBadge.textContent = '✓';
      } else if (stepNum === stage) {
        el.classList.add('is-active');
        if (numBadge) numBadge.textContent = String(stepNum);
      } else {
        if (numBadge) numBadge.textContent = String(stepNum);
      }
    });

    if (dom.flowCueBar) {
      dom.flowCueBar.dataset.stage = String(stage);
    }
    if (dom.flowCueText) {
      setUiText(dom.flowCueText, STAGE_GUIDANCE[stage] || STAGE_GUIDANCE[1]);
    }
    if (dom.imagePanel) {
      dom.imagePanel.classList.toggle('is-editing', stage >= 2);
    }
    if (dom.imagePanelBadge) {
      dom.imagePanelBadge.classList.toggle('is-amber', stage >= 2);
    }
    if (dom.promptPanel) {
      dom.promptPanel.classList.toggle('is-focus-stage', stage === 3);
    }

    // Single-focus gentle breathing glow on the 1 next recommended button
    if (dom.pickFileBtn) dom.pickFileBtn.classList.toggle('is-next-focus', stage === 1);
    if (dom.downloadImageBtn) dom.downloadImageBtn.classList.toggle('is-next-focus', stage === 2);
    if (dom.launchGeminiBtn) dom.launchGeminiBtn.classList.toggle('is-next-focus', stage === 3);

    if (stage !== prevStage) {
      hopMascot();
    }
  }

  // --------------------------------------------------------------------------
  // Subject & Dynamic Topic Selector (with 100% Bopomofo-annotated chips)
  // --------------------------------------------------------------------------
  function populateTopicOptions(subjectKey, keepTopic) {
    const info = SUBJECT_CATALOG[subjectKey] || SUBJECT_CATALOG.auto;
    dom.topicSelect.innerHTML = '';
    info.topics.forEach((opt) => {
      const el = document.createElement('option');
      el.value = opt.value;
      el.textContent = opt.label;
      dom.topicSelect.appendChild(el);
    });
    const hasMatch = keepTopic && info.topics.some((t) => t.value === keepTopic);
    state.promptConfig.topic = hasMatch ? keepTopic : 'auto';
    dom.topicSelect.value = state.promptConfig.topic;

    if (dom.topicChips) {
      dom.topicChips.innerHTML = '';
      info.topics.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-chip';
        btn.dataset.topic = opt.value;
        const selected = opt.value === state.promptConfig.topic;
        btn.classList.toggle('is-selected', selected);
        btn.setAttribute('aria-pressed', String(selected));
        setUiText(btn, opt.label);
        btn.addEventListener('click', () => {
          state.promptConfig.topic = opt.value;
          dom.topicSelect.value = opt.value;
          dom.topicChips.querySelectorAll('.option-chip').forEach((c) => {
            const on = c.dataset.topic === opt.value;
            c.classList.toggle('is-selected', on);
            c.setAttribute('aria-pressed', String(on));
          });
          state.userEditedPrompt = false;
          updatePromptOutput();
        });
        dom.topicChips.appendChild(btn);
      });
    }
  }

  function setSubject(subjectKey, showNotice = false) {
    if (!SUBJECT_CATALOG[subjectKey]) subjectKey = 'auto';
    state.promptConfig.subject = subjectKey;
    dom.subjectSelect.value = subjectKey;

    dom.subjectChips.querySelectorAll('.subject-chip').forEach((chip) => {
      const selected = chip.dataset.subject === subjectKey;
      chip.classList.toggle('is-selected', selected);
      chip.setAttribute('aria-pressed', String(selected));
    });

    updateActiveSubjectBadge(subjectKey);
    populateTopicOptions(subjectKey, false);
    state.userEditedPrompt = false;
    updatePromptOutput();
    savePreferences();

    if (showNotice) {
      const label = SUBJECT_CATALOG[subjectKey].name;
      showToast(`已切換科目欄位：${label}`);
    }
  }

  // --------------------------------------------------------------------------
  // Image Loading (File, Drag & Drop, Paste, Camera, Multi-Subject Samples)
  // --------------------------------------------------------------------------
  function loadImageFromSource(src, label, sampleKind = null) {
    const img = new Image();
    img.onload = () => {
      let w = img.naturalWidth || img.width;
      let h = img.naturalHeight || img.height;
      const scale = Math.min(1, MAX_CANVAS_SIDE / Math.max(w, h));
      w = Math.max(1, Math.round(w * scale));
      h = Math.max(1, Math.round(h * scale));

      baseCanvas.width = w;
      baseCanvas.height = h;
      baseCtx.clearRect(0, 0, w, h);
      baseCtx.drawImage(img, 0, 0, w, h);

      overlayCanvas.width = w;
      overlayCanvas.height = h;
      overlayCtx.clearRect(0, 0, w, h);

      state.hasImage = true;
      state.originalDataUrl = baseCanvas.toDataURL('image/png');
      state.history = [];
      state.usedHighlight = false;
      state.usedMask = false;
      state.cropCount = 0;
      state.activeSampleKind = sampleKind;
      if (dom.nextCropBar) dom.nextCropBar.classList.add('is-hidden');
      if (dom.readSampleBtn) {
        const hasAudio = !!(sampleKind && VOICE_CLIPS[`sample_${sampleKind}`]);
        dom.readSampleBtn.classList.toggle('is-hidden', !hasAudio);
      }
      resetFiltersState(false);
      setActiveTool(null);

      dom.uploadZone.classList.add('is-hidden');
      dom.editorShell.classList.remove('is-hidden');
      dom.changePhotoBtn.style.display = 'inline-flex';
      dom.changePhotoBtn.classList.remove('is-hidden');

      renderComposite();
      updateUndoButton();
      updateStepper(2);
      if (label) showToast(`已載入：${label}`);
    };
    img.onerror = () => {
      showToast('無法讀取這張圖片，請換一張再試試看');
    };
    img.src = src;
  }

  function handleFile(file) {
    if (!file || !file.type.startsWith('image/')) {
      showToast('請選擇圖片檔案（JPG、PNG、WEBP 等）');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      loadImageFromSource(e.target.result, file.name || '題目照片');
    };
    reader.readAsDataURL(file);
  }

  // Dynamically draw realistic Taiwanese elementary multi-subject worksheets
  function generateSampleProblem(kind) {
    const c = document.createElement('canvas');
    c.width = 960;
    c.height = 680;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#f8f5ee';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(42, 36, c.width - 84, c.height - 72);
    ctx.strokeStyle = '#d9d2c2';
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 36, c.width - 84, c.height - 72);

    const drawLine = (text, x, y, fontSize, fontWeight, color, forceZhuyin = false) => {
      const useZy = forceZhuyin || state.zhuyinUiEnabled;
      if (window.ZhuyinEngine && useZy) {
        window.ZhuyinEngine.drawCanvasText(ctx, text, x, y, {
          fontSize,
          fontWeight,
          color,
          showZhuyin: true,
        });
      } else {
        ctx.fillStyle = color;
        ctx.font = `${fontWeight} ${fontSize}px "Noto Sans TC", sans-serif`;
        ctx.fillText(text, x, y);
      }
    };

    if (kind === 'low_math') {
      drawLine('國小一年級數學練習單 — 加減與分糖果', 74, 96, 24, '700', '#2c3e50', true);
      ctx.strokeStyle = '#e6dfd0';
      ctx.beginPath();
      ctx.moveTo(74, 118);
      ctx.lineTo(886, 118);
      ctx.stroke();

      drawLine('第 1 題：', 74, 180, 24, '700', '#1f2933', true);
      drawLine('小花原來有 8 顆草莓糖果，爸爸又給她 5 顆。', 96, 244, 22, '500', '#1f2933', true);
      drawLine('(1) 小花現在一共有幾顆糖果？', 112, 318, 22, '600', '#1f2933', true);
      drawLine('(2) 分給弟弟 4 顆後，還剩下幾顆糖果？', 112, 386, 22, '600', '#1f2933', true);

      // Cute candy visuals
      const drawCandy = (cx, cy, fill) => {
        ctx.save();
        ctx.fillStyle = fill;
        ctx.strokeStyle = '#6b4f4f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - 28, cy - 10);
        ctx.lineTo(cx - 15, cy);
        ctx.lineTo(cx - 28, cy + 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx + 28, cy - 10);
        ctx.lineTo(cx + 15, cy);
        ctx.lineTo(cx + 28, cy + 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      };
      for (let i = 0; i < 8; i += 1) {
        drawCandy(150 + i * 74, 480, '#ff8fa3');
      }
      for (let i = 0; i < 5; i += 1) {
        drawCandy(150 + i * 74, 548, '#ffd166');
      }
      drawLine('（原來 8 顆 ＋ 爸爸給 5 顆）', 525, 558, 18, '500', '#76848f', true);

      state.promptConfig.grade = 'low';
      state.promptConfig.subject = 'math';
      state.promptConfig.voiceReadAloud = true;
      state.promptConfig.zhuyinPrompt = true;
      if (!state.zhuyinUiEnabled) applyZhuyinUi(true, false);
      applySimpleMode(true, false);
      loadImageFromSource(c.toDataURL('image/png'), '低年級數學注音範例（已自動開啟課本注音與語音朗讀）', 'low_math');
    } else if (kind === 'low_life') {
      drawLine('國小二年級生活課程 — 小豆子發芽觀察', 74, 96, 24, '700', '#2c3e50', true);
      ctx.strokeStyle = '#e6dfd0';
      ctx.beginPath();
      ctx.moveTo(74, 118);
      ctx.lineTo(886, 118);
      ctx.stroke();

      drawLine('小明把綠豆放進溼棉花裡，每天澆水、曬太陽，', 74, 182, 22, '500', '#1f2933', true);
      drawLine('過了幾天，小豆子長出嫩綠的小芽。', 74, 242, 22, '500', '#1f2933', true);

      // Cute sprout progression diagram
      // Cup 1: Seed
      ctx.strokeStyle = '#5c7a6b';
      ctx.lineWidth = 2.5;
      ctx.fillStyle = '#f2f7f4';
      ctx.fillRect(140, 290, 140, 96);
      ctx.strokeRect(140, 290, 140, 96);
      ctx.fillStyle = '#6ab04c';
      ctx.beginPath();
      ctx.ellipse(210, 344, 14, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      drawLine('第 1 天', 175, 422, 18, '600', '#2c3e50', true);

      // Arrow 1
      ctx.fillStyle = '#1b7a6e';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('→', 330, 348);

      // Cup 2: Sprouting
      ctx.fillStyle = '#f2f7f4';
      ctx.fillRect(400, 290, 140, 96);
      ctx.strokeRect(400, 290, 140, 96);
      ctx.fillStyle = '#6ab04c';
      ctx.beginPath();
      ctx.ellipse(470, 352, 14, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#4e9f3d';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(470, 344);
      ctx.quadraticCurveTo(468, 315, 488, 306);
      ctx.stroke();
      drawLine('第 3 天', 435, 422, 18, '600', '#2c3e50', true);

      // Arrow 2
      ctx.fillStyle = '#1b7a6e';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('→', 590, 348);

      // Cup 3: Question mark
      ctx.strokeStyle = '#d47a12';
      ctx.lineWidth = 2.5;
      ctx.fillStyle = '#fff8ee';
      ctx.fillRect(660, 290, 140, 96);
      ctx.strokeRect(660, 290, 140, 96);
      ctx.fillStyle = '#d47a12';
      ctx.font = 'bold 46px sans-serif';
      ctx.fillText('?', 718, 355);
      drawLine('第 7 天', 695, 422, 18, '600', '#d47a12', true);

      drawLine('(1) 小豆子發芽最需要哪兩樣東西？', 84, 502, 22, '600', '#1f2933', true);
      drawLine('(2) 小芽長大後，接下來會長出什麼？', 84, 562, 22, '600', '#1f2933', true);

      state.promptConfig.grade = 'low';
      state.promptConfig.subject = 'life';
      state.promptConfig.voiceReadAloud = true;
      state.promptConfig.zhuyinPrompt = true;
      if (!state.zhuyinUiEnabled) applyZhuyinUi(true, false);
      applySimpleMode(true, false);
      loadImageFromSource(c.toDataURL('image/png'), '低年級生活注音範例（已自動開啟課本注音與語音朗讀）', 'low_life');
    } else if (kind === 'math') {
      drawLine('國小四年級數學練習單 — 分數與加減', 74, 96, 24, '700', '#2c3e50');
      ctx.strokeStyle = '#e6dfd0';
      ctx.beginPath();
      ctx.moveTo(74, 118);
      ctx.lineTo(886, 118);
      ctx.stroke();

      drawLine('第 2 題：', 74, 178, 24, '600', '#1f2933');
      drawLine('一個大披薩平分成 12 片。', 100, 232, 22, '500', '#1f2933');
      drawLine('小美吃了 5/12 個披薩，弟弟吃了 3/12 個披薩。', 100, 286, 20, '500', '#1f2933');
      drawLine('(1) 兩個人一共吃了幾個披薩？', 120, 354, 22, '500', '#1f2933');
      drawLine('(2) 還剩下幾個披薩沒有吃完？', 120, 410, 22, '500', '#1f2933');

      const cx = 755;
      const cy = 485;
      const r = 90;
      ctx.strokeStyle = '#6b7b8c';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const angle = (i * Math.PI * 2) / 12;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
        ctx.stroke();
      }

      drawLine('（旁邊題目：第 3 題　把 7/8 減去 2/8 等於多少？）', 74, 595, 18, '400', '#8b95a1');

      state.promptConfig.grade = 'mid';
      loadImageFromSource(c.toDataURL('image/png'), '數學範例（可維持 AI 自動判斷科目）', 'math');
    } else if (kind === 'science') {
      drawLine('國小四年級自然科學 — 有趣的電路', 74, 96, 24, '700', '#2c3e50');
      ctx.strokeStyle = '#e6dfd0';
      ctx.beginPath();
      ctx.moveTo(74, 118);
      ctx.lineTo(886, 118);
      ctx.stroke();

      drawLine('小明用 1 顆電池和 2 顆小燈泡，接成甲、乙兩種電路：', 74, 174, 20, '500', '#1f2933');

      // Circuit A (Series)
      ctx.strokeStyle = '#1e2a32';
      ctx.lineWidth = 3;
      ctx.strokeRect(130, 235, 280, 150);
      ctx.fillStyle = '#fff9db';
      ctx.beginPath(); ctx.arc(225, 235, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(325, 235, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e3f2fd';
      ctx.fillRect(235, 368, 70, 32);
      ctx.strokeRect(235, 368, 70, 32);
      drawLine('甲電路（串聯）', 178, 435, 19, '700', '#1e2a32');

      // Circuit B (Parallel)
      ctx.strokeRect(530, 225, 280, 165);
      ctx.beginPath(); ctx.moveTo(530, 300); ctx.lineTo(810, 300); ctx.stroke();
      ctx.fillStyle = '#fff9db';
      ctx.beginPath(); ctx.arc(670, 225, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(670, 300, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e3f2fd';
      ctx.fillRect(635, 374, 70, 32);
      ctx.strokeRect(635, 374, 70, 32);
      drawLine('乙電路（並聯）', 578, 435, 19, '700', '#1e2a32');

      drawLine('請問：(1) 哪一種接法的燈泡比較亮？為什麼？', 74, 505, 21, '500', '#1f2933');
      drawLine('　　　(2) 一顆燈泡壞掉了，另一顆還會亮嗎？', 74, 558, 21, '500', '#1f2933');

      state.promptConfig.grade = 'mid';
      loadImageFromSource(c.toDataURL('image/png'), '自然科學範例（AI 會自動判斷為自然電路題）', 'science');
    } else if (kind === 'chinese') {
      drawLine('國小五年級國語練習 — 閱讀理解與成語', 74, 96, 24, '700', '#2c3e50');
      ctx.strokeStyle = '#e6dfd0';
      ctx.beginPath();
      ctx.moveTo(74, 118);
      ctx.lineTo(886, 118);
      ctx.stroke();

      ctx.fillStyle = '#f9f6ef';
      ctx.fillRect(74, 140, 812, 192);
      ctx.strokeStyle = '#dfd5c3';
      ctx.strokeRect(74, 140, 812, 192);

      drawLine('小杰為了參加校慶大隊接力，每天放學都留在操場練習交棒。', 92, 192, 18, '500', '#1f2933');
      drawLine('剛開始總是掉棒，但他不氣餒，把每個動作拆解練習了幾十次，', 92, 244, 18, '500', '#1f2933');
      drawLine('比賽當天終於順利奪得冠軍，全班歡呼不已。', 92, 296, 18, '500', '#1f2933');

      drawLine('（　）1. 下列哪一個成語最適合形容小杰的態度？', 74, 395, 21, '600', '#1f2933');
      drawLine('(A) 半途而廢　(B) 鍥而不捨　(C) 畫蛇添足　(D) 井底之蛙', 96, 452, 19, '500', '#1f2933');
      drawLine('2. 從短文中可以看出，小杰成功最重要的關鍵是什麼？', 74, 528, 20, '600', '#1f2933');

      state.promptConfig.grade = 'high';
      loadImageFromSource(c.toDataURL('image/png'), '國語範例（AI 會自動判斷為國語閱讀成語題）', 'chinese');
    } else {
      ctx.fillStyle = '#2c3e50';
      ctx.font = 'bold 26px "Noto Sans TC", sans-serif';
      ctx.fillText('Elementary English — Daily Routine (Grade 4)', 74, 96);
      ctx.strokeStyle = '#e6dfd0';
      ctx.beginPath();
      ctx.moveTo(74, 118);
      ctx.lineTo(886, 118);
      ctx.stroke();

      drawLine('Look and Choose（選出正確的句子填空）：', 74, 178, 22, '600', '#1f2933');

      ctx.fillStyle = '#1f2933';
      ctx.font = '500 26px "Noto Sans TC", sans-serif';
      ctx.fillText('1. Amy ______ to school by bus every morning.', 96, 255);
      ctx.fillText('   (A) go     (B) goes     (C) going', 116, 308);

      ctx.fillText('2. Look! The boys ______ basketball in the park now.', 96, 400);
      ctx.fillText('   (A) play   (B) plays    (C) are playing', 116, 453);

      drawLine('提示：注意時間關鍵字 every morning 與 Look! / now', 96, 550, 19, '400', '#76848f');

      state.promptConfig.grade = 'mid';
      loadImageFromSource(c.toDataURL('image/png'), '英語範例（AI 會自動判斷為英語文法題）', 'english');
    }

    updateActiveSubjectBadge(state.promptConfig.subject);
    syncPromptControlsToState();
  }

  // --------------------------------------------------------------------------
  // Canvas Rendering, Filters, History (Undo / Reset)
  // --------------------------------------------------------------------------
  function getFilterString() {
    const { brightness, contrast, grayscale } = state.filters;
    return `brightness(${brightness}%) contrast(${contrast}%) grayscale(${grayscale}%)`;
  }

  function renderComposite(targetCanvas = dom.editorCanvas, targetCtx = editorCtx) {
    if (!state.hasImage) return;
    targetCanvas.width = baseCanvas.width;
    targetCanvas.height = baseCanvas.height;

    const rad = ((state.filters.fineAngle || 0) * Math.PI) / 180;

    targetCtx.save();
    targetCtx.fillStyle = '#ffffff';
    targetCtx.fillRect(0, 0, targetCanvas.width, targetCanvas.height);
    if (rad !== 0) {
      targetCtx.translate(targetCanvas.width / 2, targetCanvas.height / 2);
      targetCtx.rotate(rad);
      targetCtx.translate(-targetCanvas.width / 2, -targetCanvas.height / 2);
    }
    targetCtx.filter = getFilterString();
    targetCtx.drawImage(baseCanvas, 0, 0);
    targetCtx.restore();

    targetCtx.save();
    if (rad !== 0) {
      targetCtx.translate(targetCanvas.width / 2, targetCanvas.height / 2);
      targetCtx.rotate(rad);
      targetCtx.translate(-targetCanvas.width / 2, -targetCanvas.height / 2);
    }
    targetCtx.drawImage(overlayCanvas, 0, 0);
    targetCtx.restore();

    if (targetCanvas === dom.editorCanvas) {
      const angleTag = state.filters.fineAngle ? ` ｜ 微調 ${state.filters.fineAngle > 0 ? '+' : ''}${state.filters.fineAngle}°` : '';
      setUiText(dom.imageMeta, `尺寸 ${baseCanvas.width} × ${baseCanvas.height} px${angleTag}`);
      if (state.activeTool === 'crop') {
        renderCropBox();
      }
    }
  }

  // Bake fine angle into both layers before cropping, drawing, or 90° rotating so coordinates stay exact
  function bakeFineAngleIfNeeded() {
    const angle = state.filters.fineAngle || 0;
    if (!state.hasImage || angle === 0) return;
    pushHistory();
    const rad = (angle * Math.PI) / 180;
    const bakeLayer = (srcCanvas, fillBg) => {
      const tmp = document.createElement('canvas');
      tmp.width = srcCanvas.width;
      tmp.height = srcCanvas.height;
      const tCtx = tmp.getContext('2d');
      if (fillBg) {
        tCtx.fillStyle = '#ffffff';
        tCtx.fillRect(0, 0, tmp.width, tmp.height);
      }
      tCtx.translate(tmp.width / 2, tmp.height / 2);
      tCtx.rotate(rad);
      tCtx.drawImage(srcCanvas, -srcCanvas.width / 2, -srcCanvas.height / 2);
      const sCtx = srcCanvas.getContext('2d');
      sCtx.clearRect(0, 0, srcCanvas.width, srcCanvas.height);
      sCtx.drawImage(tmp, 0, 0);
    };
    bakeLayer(baseCanvas, true);
    bakeLayer(overlayCanvas, false);
    state.filters.fineAngle = 0;
    if (dom.fineAngleSlider) dom.fineAngleSlider.value = '0';
    if (dom.fineAngleVal) dom.fineAngleVal.textContent = '0°';
    renderComposite();
  }

  function pushHistory() {
    if (!state.hasImage) return;
    state.history.push({
      base: baseCanvas.toDataURL('image/png'),
      overlay: overlayCanvas.toDataURL('image/png'),
      width: baseCanvas.width,
      height: baseCanvas.height,
    });
    if (state.history.length > MAX_HISTORY) {
      state.history.shift();
    }
    updateUndoButton();
  }

  function updateUndoButton() {
    dom.undoBtn.disabled = state.history.length === 0;
  }

  function undoLastAction() {
    if (state.history.length === 0) return;
    const snap = state.history.pop();
    const imgBase = new Image();
    const imgOverlay = new Image();
    let loaded = 0;

    const done = () => {
      loaded += 1;
      if (loaded < 2) return;
      baseCanvas.width = snap.width;
      baseCanvas.height = snap.height;
      baseCtx.clearRect(0, 0, snap.width, snap.height);
      baseCtx.drawImage(imgBase, 0, 0);

      overlayCanvas.width = snap.width;
      overlayCanvas.height = snap.height;
      overlayCtx.clearRect(0, 0, snap.width, snap.height);
      overlayCtx.drawImage(imgOverlay, 0, 0);

      renderComposite();
      updateUndoButton();
      showToast('已復原上一步');
    };

    imgBase.onload = done;
    imgOverlay.onload = done;
    imgBase.src = snap.base;
    imgOverlay.src = snap.overlay;
  }

  function resetToOriginal() {
    if (!state.originalDataUrl) return;
    loadImageFromSource(state.originalDataUrl, '已還原為原始圖片');
  }

  function resetFiltersState(shouldRender = true) {
    state.filters = { brightness: 100, contrast: 100, grayscale: 0, fineAngle: 0 };
    dom.brightnessSlider.value = '100';
    dom.contrastSlider.value = '100';
    dom.grayscaleSlider.value = '0';
    if (dom.fineAngleSlider) dom.fineAngleSlider.value = '0';
    dom.brightnessVal.textContent = '100%';
    dom.contrastVal.textContent = '100%';
    dom.grayscaleVal.textContent = '0%';
    if (dom.fineAngleVal) dom.fineAngleVal.textContent = '0°';
    if (shouldRender) renderComposite();
  }

  function applyExamEnhancePreset() {
    state.filters.brightness = 114;
    state.filters.contrast = 138;
    state.filters.grayscale = 100;
    dom.brightnessSlider.value = '114';
    dom.contrastSlider.value = '138';
    dom.grayscaleSlider.value = '100';
    dom.brightnessVal.textContent = '114%';
    dom.contrastVal.textContent = '138%';
    dom.grayscaleVal.textContent = '100%';
    renderComposite();
    showToast('已套用考卷清晰模式（紅筆標記仍會保留彩色）');
  }

  // --------------------------------------------------------------------------
  // Rotate 90° Left / Right
  // --------------------------------------------------------------------------
  function rotateCanvas90(direction) {
    if (!state.hasImage) return;
    bakeFineAngleIfNeeded();
    setActiveTool(null);
    pushHistory();

    const rotateLayer = (srcCanvas) => {
      const tmp = document.createElement('canvas');
      tmp.width = srcCanvas.height;
      tmp.height = srcCanvas.width;
      const tCtx = tmp.getContext('2d');
      tCtx.translate(tmp.width / 2, tmp.height / 2);
      tCtx.rotate((direction * Math.PI) / 2);
      tCtx.drawImage(srcCanvas, -srcCanvas.width / 2, -srcCanvas.height / 2);
      srcCanvas.width = tmp.width;
      srcCanvas.height = tmp.height;
      srcCanvas.getContext('2d').drawImage(tmp, 0, 0);
    };

    rotateLayer(baseCanvas);
    rotateLayer(overlayCanvas);
    renderComposite();
    showToast(direction > 0 ? '已向右旋轉 90°' : '已向左旋轉 90°');
  }

  // --------------------------------------------------------------------------
  // Tool Modes (Crop, Red Pen Highlight, White Mask Eraser)
  // --------------------------------------------------------------------------
  function setActiveTool(tool) {
    if (tool) bakeFineAngleIfNeeded();
    state.activeTool = tool;

    dom.toolCrop.classList.toggle('is-active', tool === 'crop');
    dom.toolHighlight.classList.toggle('is-active', tool === 'highlight');
    dom.toolMask.classList.toggle('is-active', tool === 'mask');

    dom.cropSubbar.classList.toggle('is-hidden', tool !== 'crop');
    dom.cropOverlay.classList.toggle('is-hidden', tool !== 'crop');

    const isDraw = tool === 'highlight' || tool === 'mask';
    dom.drawSubbar.classList.toggle('is-hidden', !isDraw);
    dom.drawSubbar.classList.toggle('is-highlight-tint', tool === 'highlight');
    dom.drawSubbar.classList.toggle('is-mask-tint', tool === 'mask');
    if (dom.toolDemoHighlight) dom.toolDemoHighlight.classList.toggle('is-hidden', tool !== 'highlight');
    if (dom.toolDemoMask) dom.toolDemoMask.classList.toggle('is-hidden', tool !== 'mask');
    dom.editorCanvas.classList.toggle('cursor-draw', isDraw);

    if (tool === 'crop') {
      state.crop = { x: 0.08, y: 0.08, w: 0.84, h: 0.84 };
      renderCropBox();
    } else if (tool === 'highlight') {
      if (dom.drawToolVoiceBtn) dom.drawToolVoiceBtn.dataset.voiceClip = 'tool_highlight';
      setUiText(dom.drawTipText, '紅筆模式：在圖片上圈出想問的那一題或卡關處');
    } else if (tool === 'mask') {
      if (dom.drawToolVoiceBtn) dom.drawToolVoiceBtn.dataset.voiceClip = 'tool_mask';
      setUiText(dom.drawTipText, '白筆遮蓋模式：塗掉已經寫好的答案、草稿或姓名');
    }
  }

  // --------------------------------------------------------------------------
  // Interactive Crop Box (Mouse + Touch Pointer Events)
  // --------------------------------------------------------------------------
  function renderCropBox() {
    const { x, y, w, h } = state.crop;
    dom.cropBox.style.left = `${x * 100}%`;
    dom.cropBox.style.top = `${y * 100}%`;
    dom.cropBox.style.width = `${w * 100}%`;
    dom.cropBox.style.height = `${h * 100}%`;
  }

  let cropDrag = null;
  function onCropPointerDown(e) {
    if (state.activeTool !== 'crop') return;
    e.preventDefault();
    const handle = e.target.dataset.handle || 'move';
    const rect = dom.editorCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    cropDrag = {
      handle,
      startX: e.clientX,
      startY: e.clientY,
      rect,
      initial: { ...state.crop },
    };
    window.addEventListener('pointermove', onCropPointerMove);
    window.addEventListener('pointerup', onCropPointerUp);
  }

  function onCropPointerMove(e) {
    if (!cropDrag) return;
    const dx = (e.clientX - cropDrag.startX) / cropDrag.rect.width;
    const dy = (e.clientY - cropDrag.startY) / cropDrag.rect.height;
    const init = cropDrag.initial;
    const minSize = 0.08;

    let { x, y, w, h } = init;

    if (cropDrag.handle === 'move') {
      x = Math.min(Math.max(0, init.x + dx), 1 - init.w);
      y = Math.min(Math.max(0, init.y + dy), 1 - init.h);
    } else {
      if (cropDrag.handle.includes('w')) {
        const nextX = Math.min(Math.max(0, init.x + dx), init.x + init.w - minSize);
        w = init.w + (init.x - nextX);
        x = nextX;
      }
      if (cropDrag.handle.includes('e')) {
        w = Math.min(Math.max(minSize, init.w + dx), 1 - x);
      }
      if (cropDrag.handle.includes('n')) {
        const nextY = Math.min(Math.max(0, init.y + dy), init.y + init.h - minSize);
        h = init.h + (init.y - nextY);
        y = nextY;
      }
      if (cropDrag.handle.includes('s')) {
        h = Math.min(Math.max(minSize, init.h + dy), 1 - y);
      }
    }

    state.crop = { x, y, w, h };
    renderCropBox();
  }

  function onCropPointerUp() {
    cropDrag = null;
    window.removeEventListener('pointermove', onCropPointerMove);
    window.removeEventListener('pointerup', onCropPointerUp);
  }

  function applyCrop() {
    if (!state.hasImage) return;
    pushHistory();

    const sx = Math.round(state.crop.x * baseCanvas.width);
    const sy = Math.round(state.crop.y * baseCanvas.height);
    const sw = Math.max(24, Math.round(state.crop.w * baseCanvas.width));
    const sh = Math.max(24, Math.round(state.crop.h * baseCanvas.height));

    const cropLayer = (srcCanvas) => {
      const tmp = document.createElement('canvas');
      tmp.width = sw;
      tmp.height = sh;
      tmp.getContext('2d').drawImage(srcCanvas, sx, sy, sw, sh, 0, 0, sw, sh);
      srcCanvas.width = sw;
      srcCanvas.height = sh;
      srcCanvas.getContext('2d').drawImage(tmp, 0, 0);
    };

    cropLayer(baseCanvas);
    cropLayer(overlayCanvas);
    setActiveTool(null);
    renderComposite();

    state.cropCount += 1;
    if (dom.nextCropBar && dom.nextCropText) {
      setUiText(
        dom.nextCropText,
        `✂️ 已從這張考卷裁出第 ${state.cropCount} 題！同一張考卷還有其他題目嗎？`
      );
      dom.nextCropBar.classList.remove('is-hidden');
    }
    showToast(`已完成第 ${state.cropCount} 題裁切！下載或存進錯題本後，可一鍵繼續裁下一題`);
    triggerStarBurst(dom.nextCropBar || dom.downloadImageBtn, 'amber');
    hopMascot();
    playEncourageCue('cue_crop_done');
  }

  // Upgrade 3: Return to the full original exam sheet (preserving clarity filters) and enter Crop immediately
  function continueNextCropFromSheet() {
    if (!state.originalDataUrl) {
      showToast('目前沒有可返回的原始考卷照片');
      return;
    }
    const img = new Image();
    img.onload = () => {
      baseCanvas.width = img.width;
      baseCanvas.height = img.height;
      baseCtx.clearRect(0, 0, img.width, img.height);
      baseCtx.drawImage(img, 0, 0);

      overlayCanvas.width = img.width;
      overlayCanvas.height = img.height;
      overlayCtx.clearRect(0, 0, img.width, img.height);

      state.usedHighlight = false;
      state.usedMask = false;
      state.history = [];
      updateUndoButton();
      renderComposite();
      setActiveTool('crop');
      updateStepper(2);
      state.userEditedPrompt = false;
      updatePromptOutput();
      showToast(`已回到完整考卷！請框出第 ${state.cropCount + 1} 題（已保留清晰度設定）`);
    };
    img.src = state.originalDataUrl;
  }

  // --------------------------------------------------------------------------
  // Freehand Drawing (Highlight Red Pen / White Mask Brush)
  // --------------------------------------------------------------------------
  let isDrawing = false;
  let lastDrawPt = null;

  function getCanvasPoint(e) {
    const rect = dom.editorCanvas.getBoundingClientRect();
    const scaleX = baseCanvas.width / rect.width;
    const scaleY = baseCanvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
      scale: (scaleX + scaleY) / 2,
    };
  }

  function onCanvasPointerDown(e) {
    if (state.activeTool !== 'highlight' && state.activeTool !== 'mask') return;
    e.preventDefault();
    pushHistory();
    isDrawing = true;
    const pt = getCanvasPoint(e);
    lastDrawPt = pt;

    const strokeW = Math.max(4, state.brushSize * pt.scale * 0.75);
    overlayCtx.save();
    overlayCtx.lineCap = 'round';
    overlayCtx.lineJoin = 'round';
    overlayCtx.lineWidth = strokeW;

    if (state.activeTool === 'highlight') {
      overlayCtx.strokeStyle = 'rgba(220, 48, 38, 0.85)';
      state.usedHighlight = true;
    } else {
      overlayCtx.strokeStyle = '#ffffff';
      state.usedMask = true;
    }

    overlayCtx.beginPath();
    overlayCtx.moveTo(pt.x, pt.y);
    overlayCtx.lineTo(pt.x + 0.1, pt.y + 0.1);
    overlayCtx.stroke();
    overlayCtx.restore();

    dom.editorCanvas.setPointerCapture(e.pointerId);
    renderComposite();
  }

  function onCanvasPointerMove(e) {
    if (!isDrawing || !lastDrawPt) return;
    e.preventDefault();
    const pt = getCanvasPoint(e);
    const strokeW = Math.max(4, state.brushSize * pt.scale * 0.75);

    overlayCtx.save();
    overlayCtx.lineCap = 'round';
    overlayCtx.lineJoin = 'round';
    overlayCtx.lineWidth = strokeW;
    overlayCtx.strokeStyle =
      state.activeTool === 'highlight' ? 'rgba(220, 48, 38, 0.85)' : '#ffffff';

    overlayCtx.beginPath();
    overlayCtx.moveTo(lastDrawPt.x, lastDrawPt.y);
    overlayCtx.lineTo(pt.x, pt.y);
    overlayCtx.stroke();
    overlayCtx.restore();

    lastDrawPt = pt;
    renderComposite();
  }

  function onCanvasPointerUp(e) {
    if (!isDrawing) return;
    isDrawing = false;
    lastDrawPt = null;
    try {
      dom.editorCanvas.releasePointerCapture(e.pointerId);
    } catch (_) {
      // Ignore if pointer capture already released
    }
    if (!state.userEditedPrompt) {
      updatePromptOutput();
    }
  }

  // --------------------------------------------------------------------------
  // Export: Download PNG & Copy Image to Clipboard
  // --------------------------------------------------------------------------
  function buildExportCanvas() {
    const out = document.createElement('canvas');
    const outCtx = out.getContext('2d');
    renderComposite(out, outCtx);
    return out;
  }

  function downloadEditedImage() {
    if (!state.hasImage) {
      showToast('請先上傳或拍下題目圖片喔！');
      return;
    }
    const out = buildExportCanvas();
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}`;
    const subjectTag = (SUBJECT_CATALOG[state.promptConfig.subject] || SUBJECT_CATALOG.auto).fileTag;
    const levelPrefix = state.promptConfig.grade === 'highschool' ? '高三以下' : '國小';
    const filename = `${levelPrefix}${subjectTag}題目_${stamp}.png`;

    const link = document.createElement('a');
    link.download = filename;
    link.href = out.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    updateStepper(3);
    showToast(`已下載 ${filename}`);
  }

  async function copyEditedImageToClipboard() {
    if (!state.hasImage) {
      showToast('請先上傳或拍下題目圖片喔！');
      return;
    }
    if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
      showToast('目前瀏覽器不支援直接複製圖片，請按「下載整理好的題目圖」');
      return;
    }
    try {
      const out = buildExportCanvas();
      const blob = await new Promise((resolve) => out.toBlob(resolve, 'image/png'));
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      updateStepper(3);
      showToast('已複製圖片！可以直接到 Gemini 或 ChatGPT 貼上');
    } catch (_) {
      showToast('無法寫入圖片剪貼簿，建議改用「下載整理好的題目圖」');
    }
  }

  // --------------------------------------------------------------------------
  // Live Camera Modal (with mobile fallback)
  // --------------------------------------------------------------------------
  async function openCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      dom.cameraCaptureInput.click();
      return;
    }
    dom.cameraModal.classList.remove('is-hidden');
    await startCameraStream();
  }

  async function startCameraStream() {
    stopCameraStream();
    setUiText(dom.cameraStatus, '正在開啟相機，請允許瀏覽器使用鏡頭...');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: state.cameraFacing },
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      });
      state.cameraStream = stream;
      dom.cameraVideo.srcObject = stream;
      setUiText(dom.cameraStatus, '將題目對準畫面中央，按下「拍下題目」');
    } catch (_) {
      setUiText(dom.cameraStatus, '無法存取相機，改為開啟裝置相機／相簿選取...');
      closeCamera();
      dom.cameraCaptureInput.click();
    }
  }

  function stopCameraStream() {
    if (state.cameraStream) {
      state.cameraStream.getTracks().forEach((track) => track.stop());
      state.cameraStream = null;
    }
    dom.cameraVideo.srcObject = null;
  }

  function closeCamera() {
    stopCameraStream();
    dom.cameraModal.classList.add('is-hidden');
  }

  function snapPhotoFromCamera() {
    const video = dom.cameraVideo;
    if (!video.videoWidth || !video.videoHeight) {
      showToast('相機尚未準備完成，請稍候一下');
      return;
    }
    const c = document.createElement('canvas');
    c.width = video.videoWidth;
    c.height = video.videoHeight;
    c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
    const dataUrl = c.toDataURL('image/png');
    closeCamera();
    loadImageFromSource(dataUrl, '剛拍下的題目照片');
  }

  // --------------------------------------------------------------------------
  // Core Feature: All-Subject Auto-Detect Visual & Animation Prompt Builder
  // --------------------------------------------------------------------------
  function buildTutorPrompt() {
    const cfg = state.promptConfig;
    const subj = SUBJECT_CATALOG[cfg.subject] || SUBJECT_CATALOG.auto;
    const isStepLock = cfg.animMode === 'steplock';
    const isHighSchool = cfg.grade === 'highschool';

    const gradeProfiles = {
      low: {
        label: '台灣國小低年級（1～2 年級）',
        tone: '語氣像親切的大哥哥／大姊姊，句子簡短白話、多用生活例子與故事，不使用艱深術語。',
      },
      mid: {
        label: '台灣國小中年級（3～4 年級）',
        tone: '語氣溫柔有耐心，清楚拆解題意並使用台灣國小課綱用語，鼓勵學生主動觀察與思考。',
      },
      high: {
        label: '台灣國小高年級（5～6 年級）',
        tone: '語氣像引導思考的學習教練，重視因果推理、畫圖分析與課綱核心觀念，使用台灣國小習慣用語。',
      },
      highschool: {
        label: '台灣高三（含）以下全學段（國小／國中／高中）',
        tone: '語氣像親切專業的一對一學科家教老師，自動依題目實際程度（國小、國中會考或高中學測／分科測驗）對齊台灣 108 課綱用語與嚴謹推導邏輯，先用動態圖解直覺拆解核心原理，再一步步引導思考。',
      },
    };

    const platformDirectives = {
      gemini: [
        '【免費版 Gemini Canvas 圖形必顯示 4 大鐵律（嚴防純文字文件與空白畫布！）】',
        '1. **必須輸出可預覽的單一完整 HTML 網頁程式碼**：請務必在 Gemini Canvas 建立以 `<!DOCTYPE html>` 開頭、`</html>` 結尾的單一完整 HTML 網頁（切勿做成 Markdown 純文字文件！），完全不引入外部 CDN（不用 Tailwind／React／Chart.js／Google Fonts）也不呼叫點陣 AI 生圖，確保 100% 免費且零載入失敗。',
        '2. **首幀靜態 SVG 立即有圖（防空白框）**：第 1 關／第 1 步的彩色圖解必須**直接靜態寫在 `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 340" width="640" height="340" style="display:block;width:100%;max-width:640px;height:auto;min-height:260px;background:#fff;border:1px solid #cbd5e1;border-radius:12px;">` 標籤裡面**，一打開「預覽（Preview）」立刻看見鮮明彩色圖形與 ≥18px 中文標註（藍＝已知線索、橘＝思考焦點、綠＝答對回饋），絕不留空白等點擊才畫！',
        '3. **嚴禁 SVG 隱形地雷**：絕對禁止用 `document.createElement("svg"/"rect"/"circle"/"line"/"text")` 動態生成 SVG（瀏覽器會隱形變空白！）；所有互動動畫一律採用「HTML 預先靜態寫好的 `<svg>` 元件 ＋ CSS `@keyframes` ＋ JS 切換 class／`style.transform`」，或改用 `<canvas width="640" height="340">` 立即執行 2D 繪圖，並用 `try/catch` 保護腳本不中斷。',
        '4. **精簡收尾與預覽提示**：整份 HTML 保持精簡完整不斷碼；並在聊天回覆最後提醒我：「如果右側目前顯示程式碼，請點 Canvas 右上角 **預覽（Preview）** 按鈕就能看到彩色互動圖形動畫！」。',
      ].join('\n'),
      chatgpt: [
        '【免費繪圖與互動動畫最高規範（針對 ChatGPT 最佳化）】',
        '1. 請優先使用 **Canvas 預覽建立單一自包含 `<!DOCTYPE html>` 完整 HTML 網頁（靜態寫好內嵌 `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 340" width="640" height="340">` ＋ CSS `@keyframes` ＋ 原生 JavaScript）**，不連外部 CDN、嚴禁用 `document.createElement` 建 SVG；若無法預覽網頁，請改用 **Python（matplotlib / Pillow）產出清晰步驟圖解與動態 GIF**。',
        '2. 所有圖形須大字體（≥ 18px）、高對比配色（**藍色＝已知線索、橘色＝待解關鍵、綠色＝答對回饋**），首幀即顯示完整彩色圖解，絕不只寫純文字！',
      ].join('\n'),
      both: [
        '【免費繪圖與互動動畫最高規範（適用 Gemini / ChatGPT）】',
        '1. 請務必在 **Canvas 建立單一完整可預覽的 `<!DOCTYPE html>` HTML 網頁（嚴禁純 Markdown 文字文件、不連外部 CDN）**，把第 1 步彩色圖解直接靜態寫在 `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 340" width="640" height="340" style="display:block;width:100%;height:auto;min-height:260px;">` 裡搭配 CSS `@keyframes` 動畫，嚴禁用 `document.createElement` 建 SVG 以免空白！',
        '2. 大字體（≥ 18px）、高對比配色（**藍色＝已知線索、橘色＝思考焦點、綠色＝答對回饋**），提醒我點 Canvas 右上角 **預覽（Preview）** 觀看彩色圖形！',
      ].join('\n'),
    };

    const g = gradeProfiles[cfg.grade] || gradeProfiles.mid;
    const effectiveRoleLabel = isHighSchool
      ? subj.roleLabel.replace(/^國小/, '')
      : subj.roleLabel;
    const curriculumLabel = isHighSchool ? '台灣 108 課綱（國小／國中／高中）習慣用語' : '台灣國小課綱習慣用語';
    const highSchoolVisualToolkit = [
      '• 若辨識為【數學（國小至高三）】：動態函數座標圖、幾何輔助線與平移旋轉、三角單位圓、向量合成、數列／機率樹狀圖或動態線段圖。',
      '• 若辨識為【自然（物理／化學／生物／地科）】：互動受力向量與運動軌跡、電路與光學折射模擬、化學反應粒子碰撞與平衡、生物構造／遺傳步驟或地科板塊星體運行。',
      '• 若辨識為【國語／國文】：文言文／白話文關鍵句逐句高亮對照、修辭結構圖、文章脈絡心智圖與字形詞義拆解動畫。',
      '• 若辨識為【英語／英文】：長難句主詞／動詞／子句色塊拆解動畫、文法時態時間軸、克漏字語意線索高亮與情境圖卡。',
      '• 若辨識為【社會（地理／歷史／公民）】：互動地圖與氣候洋流標註、歷史因果時間軸、公民／經濟供需曲線與流程圖。',
      '• 若辨識為【生活／資訊／綜合】：演算法步驟視覺化、生活情境流程圖與互動分類對照卡片。',
    ].join('\n');
    const activeVisualToolkit = isHighSchool && cfg.subject === 'auto' ? highSchoolVisualToolkit : subj.visualToolkit;
    const selectedTopicObj = subj.topics.find((t) => t.value === cfg.topic);
    const topicHint =
      cfg.topic === 'auto'
        ? cfg.subject === 'auto'
          ? isHighSchool
            ? '請先仔細觀察圖片，自動辨識「學段程度（國小／國中／高中高三含以下）」、「科目（國語／國文、數學、英文、自然［物理／化學／生物／地科］、社會［地理／歷史／公民］、生活／資訊）」與「題型（選擇、多選、非選、填空、計算、證明、閱讀、實驗或圖表題）」，再套用該科最適合的視覺教學模型！'
            : '請先仔細觀察圖片，自動辨識「科目（國語／數學／英語／自然／社會／生活）」與「題型（選擇、是非、填空、計算、應用、閱讀、實驗或看圖題）」，再套用該科最適合的視覺教學模型！'
          : `這題屬於${isHighSchool ? '高三（含）以下' : '國小'}「${subj.name}」，請先觀察圖片自動判斷學段難度與細部題型，挑選最適合的視覺動畫方式。`
        : `指定題型方向：${selectedTopicObj ? selectedTopicObj.label : '自動判斷'}（仍請以圖片實際內容為準）。`;

    const lines = [
      `你現在是一位非常有耐心、擅長視覺化教學的「${g.label} ${effectiveRoleLabel}」（請全程使用繁體中文與${curriculumLabel}）。`,
      '我已經將題目的影像圖片附在這次對話中，請你先看圖辨識科目、題型與題目內容，再用「免費互動圖形與動畫」一步一步引導我自己想通並答出答案！',
      '',
      '【最重要的教學鐵律：絕對不能一次給答案！】',
      '1. 嚴格禁止在對話文字、圖形或動畫裡提前洩漏最終答案、正確選項、完整算式或全部解析。',
      isStepLock
        ? '2. 請採用「Canvas 關卡鎖定式（Step-by-Step）」互動網頁：未解鎖的關卡必須鎖定，只有當我在畫面中（或對話裡）答對本關互動確認題後，才解鎖下一關動畫！'
        : cfg.guidance === 'strict'
          ? '2. 每次回覆「只推進 1 個非常小的步驟」，並同步更新 Canvas 呈現該步驟的圖形動畫；回覆結尾必問 1 個簡單明確的小問題並立刻停下來等我回答。'
          : '2. 每次回覆只講解「1 個小階段」，先用圖形動畫幫我整理線索並提供簡單填空或二選一提示，等我回覆後再更新下一步動畫。',
      '3. 如果我答錯或卡住了，不要直接公布正確答案，請先溫柔鼓勵我，再用更清楚的視覺動畫提示引導我再試一次。',
      `4. 語氣與風格：${g.tone}`,
      '',
      platformDirectives[cfg.aiTarget] || platformDirectives.both,
      `• 科目與題型自動辨識：${topicHint}`,
      '• 依科目自動匹配最強視覺動畫：',
      activeVisualToolkit,
    ];

    if (cfg.promptDensity === 'compact') {
      return buildCompactPrompt(cfg, { ...subj, roleLabel: effectiveRoleLabel }, g, isStepLock);
    }

    if (cfg.interactiveAnim) {
      lines.push(
        '• 必備互動控制項：每個步驟畫面都必須包含「▶ 播放步驟動畫」、「↻ 重播」、「💡 看圖形提示」三顆大按鈕，並設計可點擊動手操作的元件（如切開圖形、撥動電路開關、點擊高亮關鍵字、重組英文句型積木或點選地圖事件）！'
      );
    }

    if (cfg.voiceReadAloud) {
      lines.push(
        '• 🔊 中文語音朗讀按鈕（低年級友善）：請在 Canvas 每個步驟畫面加上一顆大顆的「🔊 念給我聽」按鈕，呼叫瀏覽器免費內建的 `window.speechSynthesis`（`lang = "zh-TW"`、`rate = 0.9`）朗讀該步驟題目與提示，並讓每個畫面的文字精簡好讀（每段 ≤ 30 字）！'
      );
    }

    if (cfg.zhuyinPrompt || cfg.grade === 'low') {
      lines.push(
        '',
        '【ㄅㄆㄇ 台灣國小一、二年級國語課本式「字右直排注音」最高排版規範（適用低年級全科與所有中文）】',
        '1. 全科所有中文必標注音：無論本題屬於**國語、數學、英語（所有中文提示與說明）、自然科學、社會或生活課程**，Canvas 互動動畫網頁裡的每一個中文國字（標題、故事敘述、互動題目、按鈕、圖說與知識急救站卡片）皆須標註標準注音符號！',
        '2. 國小一、二年級國語課本同款「字右直排」規則（極重要）：',
        '   - 注音必須**直排在每個國字的右側**（絕不可橫排在國字上方，也絕不可使用漢語拼音）。',
        '   - 聲調標示：**一聲不標**；**二聲（ˊ）、三聲（ˇ）、四聲（ˋ）標在注音直行的右側**；**輕聲點（˙）標在注音最上方**。',
        '   - 讀音須採**台灣教育部國小課本標準本調**（例如：「和」作連詞讀 `ㄏㄢˋ`、「的」讀 `˙ㄉㄜ`、「了」讀 `˙ㄌㄜ`、「一」標本調 `ㄧ`、「不」標本調 `ㄅㄨˋ`、「法」讀 `ㄈㄚˇ`）。',
        '3. Canvas HTML／CSS 實作要求：請用 `display:inline-flex; align-items:center;` 把每個國字與右側注音直行排成一組（`.zy{display:inline-flex;align-items:center} .zy-rt{display:inline-flex;align-items:center;font-size:.38em;margin-left:.12em} .zy-ph{display:inline-flex;flex-direction:column;line-height:.92} .zy-rt.is-neutral{flex-direction:column}`），確保每個瀏覽器都能呈現真正如康軒／翰林／南一低年級課本般的字右直排注音！',
        '4. 聊天區文字：也請保持簡短白話（每句 ≤ 25 字），並為低年級生難字加註注音方便獨立閱讀。'
      );
    }

    if (cfg.noSpoilerAnim) {
      lines.push(
        '• 嚴格防劇透鎖（關鍵）：目前步驟的圖形、動畫與文字「只能呈現這一步的已知線索與思考方向」，絕對不可在畫面或動畫中偷偷演完後續步驟或提前顯示最終答案！'
      );
    }

    if (isStepLock) {
      lines.push(
        '',
        '【Canvas 互動動畫 4 關卡架構（請嚴格實作鎖定解鎖機制）】',
        '• 第 1 關（看圖找線索）：用情境動畫呈現題目已知條件與關鍵資訊，並在下方設計 1 個簡單互動選擇／填空確認題（答對才亮綠燈並解鎖第 2 關）。',
        '• 第 2 關（圖解找方法）【預設鎖定】：解鎖後播放動態圖解（如線段圖、切塊平移、電路模擬、關鍵句高亮或句型積木），讓我自己動手操作並選出正確解題策略。',
        '• 第 3 關（動手一步步推理／作答）【預設鎖定】：解鎖後陪我一步一步推導、計算、拼句或刪去錯誤選項，答錯時觸發「圖形提示動畫」協助修正，絕不直接給答案。',
        cfg.bonusQuiz
          ? '• 第 4 關（動畫驗算慶祝＋迷你挑戰）【預設鎖定】：等我答對最終答案後，播放視覺驗算與慶祝動畫、一句話總結觀念，並提供按鈕切換「1 題同科目觀念相近的迷你練習題」讓我挑戰！'
          : '• 第 4 關（動畫驗算與總結）【預設鎖定】：等我答對最終答案後，播放視覺驗算與慶祝動畫，並用 1 句好記的話總結今天學到的解題秘訣。'
      );
    } else {
      lines.push(
        '',
        '【請嚴格依照以下回合步驟帶我解題】',
        '• 第 1 步（看圖辨識＋情境動畫）：先回報你從圖片自動判斷出的「科目、題型」並簡短重述題目內容；同時在 Canvas 呈現「第 1 步情境小動畫」，只問我 1 個最基礎的理解問題並停住等我回答！',
        '• 第 2 步（圖解拆解關鍵觀念）：等我回答後，更新 Canvas 播放該科動態圖解／動畫呈現關鍵原理、數量關係或選項差異，引導我自己決定解題策略。',
        '• 第 3 步（一步步推理與作答）：陪我一個小步驟一個小步驟推導、計算、拼句或歸納，搭配動畫展示變化過程，由我自己說出每一步的結果。',
        cfg.bonusQuiz
          ? '• 第 4 步（動畫驗算／總結＋迷你挑戰）：等我自己成功得出最終答案後，播放視覺驗算動畫並大大稱讚我，最後再出 1 題同科目、觀念相近的迷你練習題讓我鞏固！'
          : '• 第 4 步（動畫驗證與一句話總結）：等我自己答出最終答案後，播放視覺驗算動畫確認合理性，並用 1 句好記的話幫我總結今天學到的解題秘訣。'
      );
    }

    // Dual-Track Knowledge Toolkit (Non-Disruptive Side-Quest Learning)
    const selectedKnowledge = (cfg.knowledgeItems || []).filter((k) => KNOWLEDGE_CATALOG[k]);
    if (selectedKnowledge.length > 0) {
      lines.push(
        '',
        '【知識急救站：主線／支線雙軌隔離規則（不打亂解題進度＋嚴禁暴雷原題）】',
        isStepLock
          ? '1. 請在 Canvas 畫面上方或側邊設置「📚 知識急救站」可點選按鈕列；學生隨時點擊任一項目，就以【彈出視窗／側邊抽屜】播放該觀念的獨立 SVG 互動動畫（附「▶ 播放／↻ 重播」），按下「✕ 回到原本關卡」後必須 100% 保留學生原本的關卡進度與輸入，絕不重置！'
          : '1. 請在每回合主線提問的最後，順便列出 2～3 個與目前步驟相關的「📚 知識支線選項編號（如 [K1]、[K2]）」讓學生可直接輸入或點選查詢。',
        '2. 學生可隨時點選的知識動畫項目包含：',
        ...selectedKnowledge.map((key) => `   - ${KNOWLEDGE_CATALOG[key].title}：${KNOWLEDGE_CATALOG[key].desc}`),
        '3. 支線換例防暴雷鐵律（非常重要）：知識急救站中的所有圖形與動畫，**必須改用全新、更簡單的暖身數字或生活情境來示範**，絕對禁止直接代入原題數字或順手解出原題答案！',
        '4. 對話支線不破關機制：若我在聊天欄詢問任何不懂的知識點（或輸入 K1/K2 編號），請立刻「暫停主線計步器不動」，先用獨立的圖形動畫講懂該觀念，最後用一句「這個觀念清楚了嗎？準備好就跟我說，我們立刻回到剛才的第 N 步繼續喔！」帶我回到主線。'
      );
    }

    // Linked Math-Words (看懂數學的話) Term & 108-Curriculum Misconception Check
    const linkedMW = cfg.linkedMathWord;
    if (linkedMW && linkedMW.title) {
      lines.push(
        '',
        '【📘 學生剛在「看懂數學的話」查閱的數學詞語與 108 課綱迷思檢核（務必融入第 1 關圖解！）】',
        `- 剛查閱單元：國小 ${linkedMW.grade} 年級「${linkedMW.title}」${linkedMW.term && linkedMW.term !== linkedMW.title ? `（關鍵詞：${linkedMW.term}）` : ''}`,
        linkedMW.summary ? `- 核心觀念：${linkedMW.summary}` : '',
        linkedMW.misconception
          ? `- ⚠️ 必檢常見迷思：「${linkedMW.misconception}」→ 請在第 1 關先用簡單圖形動畫確認學生沒有掉進這個迷思陷阱，再銜接解開圖片中的原題（嚴禁暴雷原題答案）！`
          : '- 請在第 1 關先用圖形確認學生確實理解這個數學詞語，再引導解原題！'
      );
    }

    // Student's Self-Expressed Confusion & What They Want to Know
    const confusedText = (cfg.confusedPart || '').trim();
    const wantText = (cfg.wantToKnow || '').trim();
    if (confusedText || wantText) {
      lines.push(
        '',
        '【學生主動表達的不懂處與想學重點（請優先用圖形動畫回應，但仍嚴禁一次給出最終答案！）】'
      );
      if (confusedText) {
        lines.push(`- 🤔 學生目前看不懂／卡住的地方：${confusedText}`);
      }
      if (wantText) {
        lines.push(`- 💡 學生最想知道／想弄懂的事：${wantText}`);
      }
      lines.push(
        '→ 請在開頭與第 1 關／第 1 步的圖形動畫中，特別針對學生提出的這個困惑點進行視覺拆解與白話說明（可搭配換數字暖身動畫），再一步步引導學生自己完成原題！'
      );
    }

    const imageNotes = [];
    if (state.usedHighlight) {
      imageNotes.push('圖片中我有用紅筆圈起來做記號，請優先針對我紅筆標記的那一題或重點來引導。');
    }
    if (state.usedMask) {
      imageNotes.push('圖片中白色塗蓋處是我遮掉的雜訊或原草稿，請忽略白色遮蓋區域。');
    }

    if (imageNotes.length > 0) {
      lines.push('', '【圖片標記提醒】');
      imageNotes.forEach((n) => lines.push(`- ${n}`));
    }

    lines.push(
      '',
      '【本次回覆必須實際輸出 HTML 程式碼（嚴禁只用口頭假裝已做好！）】',
      '1. 先用 2 句話簡短確認圖片的科目與題型（絕不暴雷答案）。',
      isStepLock
        ? '2. 緊接著**立刻在本次回覆實際輸出完整的 ```html 程式碼區塊**（以 `<!DOCTYPE html>` 開頭、`</html>` 結尾，內含第 1 關靜態彩色 `<svg>` 圖解、4 關鎖定互動按鈕與「📚 知識急救站」彈窗），讓 Canvas 自動開啟可互動預覽！**絕對禁止只說「我已經在右邊準備好」卻沒有輸出任何 HTML 程式碼！**'
        : '2. 緊接著**立刻在本次回覆實際輸出完整的 ```html 程式碼區塊**（以 `<!DOCTYPE html>` 開頭、`</html>` 結尾，內含第 1 步靜態彩色 `<svg>` 圖解動畫），讓 Canvas 自動開啟可互動預覽，並問我第一個小問題！**絕對禁止只口頭說「已畫好」卻沒輸出 HTML 程式碼！**'
    );

    return lines.filter((line) => line !== null && line !== undefined).join('\n');
  }

  // Compact High-Adherence Prompt (~900 chars, optimized for Free Gemini Canvas guaranteed rendering)
  function buildCompactPrompt(cfg, subj, g, isStepLock) {
    const aiTool =
      cfg.aiTarget === 'gemini'
        ? '完整可執行的 ```html 單一 HTML 網頁程式碼（以 `<!DOCTYPE html>` 開頭、`</html>` 結尾，讓 Gemini Canvas 觸發互動預覽；嚴禁做成 Markdown 純文字文件，不連任何外部 CDN）'
        : cfg.aiTarget === 'chatgpt'
          ? '完整可執行的 ```html 單一 HTML 網頁（以 `<!DOCTYPE html>` 開頭，不連外部 CDN；若無法預覽改用 Python 圖解）'
          : '完整可執行的 ```html 單一 HTML 網頁（以 `<!DOCTYPE html>` 開頭、`</html>` 結尾，嚴禁 Markdown 純文字文件、不連外部 CDN）';

    const selectedKnowledge = (cfg.knowledgeItems || [])
      .filter((k) => KNOWLEDGE_CATALOG[k])
      .map((k) => KNOWLEDGE_CATALOG[k].title);

    const out = [
      `你是「${g.label} ${subj.roleLabel}」（繁體中文、${cfg.grade === 'highschool' ? '台灣 108 課綱' : '台灣國小課綱'}用語）。`,
      '請看我上傳的圖片，自動辨識【科目、題型與題目】，用「免費互動圖形與動畫」一步步引導我自己解題！',
      '',
      '【Canvas 圖形必顯示 4 大鐵律（嚴防空口假裝與空白畫布！）】',
      `1. **務必真的輸出程式碼**：你必須在本次回覆中「實際寫出」${aiTool}（精簡完整 ≤220 行），**絕對禁止只口頭說「我已經在右邊準備好、請點 Preview」卻沒有輸出 HTML 程式碼！**`,
      '2. **首幀靜態 SVG 立即有圖**：第 1 關彩色圖解必須直接靜態寫在 `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 340" width="640" height="340" style="display:block;width:100%;max-width:640px;height:auto;min-height:260px;background:#fff;border-radius:12px;">` 標籤內（字體 ≥18px；藍＝已知、橘＝問號、綠＝答對），打開「預覽（Preview）」立刻看見彩色圖形！',
      '3. **嚴禁空白地雷**：絕對禁止用 `document.createElement("svg"/"rect"/"circle")` 建立 SVG（會隱形空白！）；動畫一律用靜態寫好的 `<svg>` 元件 ＋ CSS `@keyframes` ＋ JS 切換 class，附「▶ 播放」「↻ 重播」「💡 提示」按鈕。',
      '4. **嚴禁暴雷**：絕不可提前給最終答案、正確選項或完整算式；' +
        (isStepLock
          ? '採 4 關卡鎖定（找線索→找方法→動手推理→動畫驗算），答對本關才解鎖下一關！'
          : '每回合只走 1 小步並更新圖形動畫，結尾問 1 個簡單問題停住等我回答！'),
    ];

    if (cfg.voiceReadAloud) {
      out.push('5. 🔊 語音朗讀：每個畫面加「念給我聽」按鈕（免費 `window.speechSynthesis`, `zh-TW`），每段文字 ≤30 字。');
    }

    if (cfg.zhuyinPrompt || cfg.grade === 'low') {
      out.push(
        '6. ㄅㄆㄇ 課本字右直排注音（低年級全科與所有中文）：Canvas 裡所有中文皆須加上「台灣國小一、二年級國語課本同款字右直排注音」（注音直排國字右側、不用漢語拼音；一聲不標、二三四聲 ˊˇˋ 標注音右側、輕聲 ˙ 標注音最上方；採台灣教育部本調，用 inline-flex 排版）。'
      );
    }

    if (selectedKnowledge.length > 0) {
      out.push(
        '',
        `【📚 知識急救站（不中斷主線）】上方放彈窗按鈕（${selectedKnowledge.join('、')}），點開用「換數字暖身範例」播靜態 SVG＋CSS 動畫，關閉回到原關卡，絕不暴雷原題！`
      );
    }

    const linkedMW = cfg.linkedMathWord;
    if (linkedMW && linkedMW.title) {
      out.push(
        '',
        `【📘 先破迷思・再解題（學生剛查閱 ${linkedMW.grade} 年級「${linkedMW.title}」）】`,
        `- ⚠️ 必檢迷思：「${linkedMW.misconception || linkedMW.summary}」→ 請在第 1 關先用靜態 SVG 圖形確認學生沒有掉進這個誤解，再引導解原題！`
      );
    }

    const confusedText = (cfg.confusedPart || '').trim();
    const wantText = (cfg.wantToKnow || '').trim();
    if (confusedText || wantText) {
      out.push('', '【學生優先困惑點（請在開頭圖解先白話拆解，仍不給答案）】');
      if (confusedText) out.push(`- 🤔 看不懂／卡住：${confusedText}`);
      if (wantText) out.push(`- 💡 最想知道：${wantText}`);
    }

    if (state.usedHighlight) out.push('- 🖍️ 請優先引導圖片中紅筆圈起來的題目。');
    if (state.usedMask) out.push('- ⬜ 請忽略圖片中白色塗蓋區域。');

    out.push(
      '',
      '【現在請立刻照以下順序回覆】',
      '1. 先用 2 句話確認圖片的科目與題型（不暴雷答案）。',
      isStepLock
        ? '2. 緊接著**直接輸出完整 ```html ... ``` 互動動畫網頁程式碼（`<!DOCTYPE html>` 到 `</html>`）**，讓右側 Canvas 真正出現可點擊的「預覽（Preview）」圖形畫面！'
        : '2. 緊接著**直接輸出完整 ```html ... ``` 第 1 步靜態 SVG 動畫網頁程式碼（`<!DOCTYPE html>` 到 `</html>`）**，讓右側 Canvas 真正出現圖形畫面，最後問我第一個小問題！'
    );

    return out.join('\n');
  }

  function updatePromptOutput() {
    const prompt = buildTutorPrompt();
    dom.promptPreview.value = prompt;
    setUiText(dom.promptCharCount, `${prompt.length} 字`);
  }

  function syncPromptControlsToState() {
    const cfg = state.promptConfig;
    document.documentElement.dataset.grade = cfg.grade || 'mid';
    dom.subjectSelect.value = cfg.subject;
    dom.subjectChips.querySelectorAll('.subject-chip').forEach((chip) => {
      const selected = chip.dataset.subject === cfg.subject;
      chip.classList.toggle('is-selected', selected);
      chip.setAttribute('aria-pressed', String(selected));
    });

    populateTopicOptions(cfg.subject, cfg.topic);

    ['aiTarget', 'grade', 'animMode'].forEach((group) => {
      document.querySelectorAll(`.choice-pill[data-group="${group}"]`).forEach((btn) => {
        const selected = btn.dataset.value === cfg[group];
        btn.classList.toggle('is-selected', selected);
        btn.setAttribute('aria-pressed', String(selected));
      });
    });

    if (dom.promptDensityToggle) {
      dom.promptDensityToggle.querySelectorAll('.density-btn').forEach((btn) => {
        const active = btn.dataset.density === cfg.promptDensity;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
    }

    const selectedSet = new Set(cfg.knowledgeItems || []);
    dom.knowledgeChips.querySelectorAll('.knowledge-chip').forEach((chip) => {
      const active = selectedSet.has(chip.dataset.knowledge);
      chip.classList.toggle('is-selected', active);
      chip.setAttribute('aria-pressed', String(active));
      const icon = chip.querySelector('.knowledge-chip-check');
      if (icon) icon.textContent = active ? '✓' : '+';
    });

    dom.guidanceSelect.value = cfg.guidance;
    if (dom.guidanceChips) {
      dom.guidanceChips.querySelectorAll('.choice-pill[data-guidance]').forEach((btn) => {
        const selected = btn.dataset.guidance === cfg.guidance;
        btn.classList.toggle('is-selected', selected);
        btn.setAttribute('aria-pressed', String(selected));
      });
    }
    dom.toggleInteractiveAnim.checked = cfg.interactiveAnim;
    dom.toggleNoSpoilerAnim.checked = cfg.noSpoilerAnim;
    dom.toggleBonusQuiz.checked = cfg.bonusQuiz;
    if (dom.toggleVoiceReadAloud) dom.toggleVoiceReadAloud.checked = !!cfg.voiceReadAloud;
    if (dom.toggleZhuyinPrompt) dom.toggleZhuyinPrompt.checked = !!cfg.zhuyinPrompt;
    dom.confusedPartInput.value = cfg.confusedPart || '';
    dom.wantToKnowInput.value = cfg.wantToKnow || '';
    renderLinkedMathWordPill();
    renderSentenceHighlight();
    renderMathWordsSmartSuggestions();
    state.userEditedPrompt = false;
    updatePromptOutput();
  }

  function savePreferences() {
    try {
      const {
        subject,
        aiTarget,
        grade,
        guidance,
        animMode,
        promptDensity,
        interactiveAnim,
        noSpoilerAnim,
        bonusQuiz,
        voiceReadAloud,
        zhuyinPrompt,
        knowledgeItems,
      } = state.promptConfig;
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          subject,
          aiTarget,
          grade,
          guidance,
          animMode,
          promptDensity,
          interactiveAnim,
          noSpoilerAnim,
          bonusQuiz,
          voiceReadAloud,
          zhuyinPrompt,
          knowledgeItems,
          _canvasFixV1: true,
        })
      );
    } catch (_) {
      // Ignore storage quota / private mode errors
    }
  }

  // --------------------------------------------------------------------------
  // Voice Input (Web Speech API — zh-TW for elementary students)
  // --------------------------------------------------------------------------
  function stopVoiceRecognition() {
    if (state.recognition) {
      try {
        state.recognition.stop();
      } catch (_) {
        // Ignore already stopped
      }
      state.recognition = null;
    }
    state.voiceTarget = null;
    [dom.voiceConfusedBtn, dom.voiceWantBtn].forEach((btn) => {
      if (!btn) return;
      btn.classList.remove('is-listening');
      setUiText(btn, '🎤 用說的');
    });
  }

  function toggleVoiceInput(target) {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast('目前瀏覽器不支援語音輸入，請改用鍵盤或下方快速貼紙（建議使用 Chrome／Edge／Safari）');
      return;
    }

    if (state.voiceTarget === target) {
      stopVoiceRecognition();
      showToast('已停止語音輸入');
      return;
    }

    stopVoiceRecognition();

    const btn = target === 'want' ? dom.voiceWantBtn : dom.voiceConfusedBtn;
    const inputEl = target === 'want' ? dom.wantToKnowInput : dom.confusedPartInput;
    const propKey = target === 'want' ? 'wantToKnow' : 'confusedPart';

    try {
      const rec = new SpeechRec();
      rec.lang = 'zh-TW';
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      state.recognition = rec;
      state.voiceTarget = target;
      if (btn) {
        btn.classList.add('is-listening');
        setUiText(btn, '🔴 聆聽中…');
      }
      showToast('請對著麥克風說出你想表達的內容...');

      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim();
        if (transcript) {
          const cur = inputEl.value.trim();
          inputEl.value = cur ? `${cur} ${transcript}` : transcript;
          state.promptConfig[propKey] = inputEl.value;
          state.userEditedPrompt = false;
          updatePromptOutput();
          showToast(`已填入語音內容：「${transcript}」`);
        }
      };

      rec.onerror = (e) => {
        if (e.error === 'not-allowed') {
          showToast('未取得麥克風權限，請允許瀏覽器使用麥克風或改用快速貼紙');
        } else if (e.error !== 'aborted') {
          showToast('沒有聽清楚剛剛的語音，請再按一次試試看');
        }
        stopVoiceRecognition();
      };

      rec.onend = () => {
        stopVoiceRecognition();
      };

      rec.start();
    } catch (_) {
      stopVoiceRecognition();
      showToast('無法啟動語音輸入，請改用鍵盤或快速貼紙');
    }
  }

  // --------------------------------------------------------------------------
  // Teacher / Parent URL Preset Parameters (Share Class Configuration Link)
  // --------------------------------------------------------------------------
  function applyUrlPresets() {
    const params = new URLSearchParams(window.location.search);
    if (!params || Array.from(params.keys()).length === 0) return;

    const applied = [];
    const subj = params.get('subject');
    if (subj && SUBJECT_CATALOG[subj]) {
      state.promptConfig.subject = subj;
      applied.push(SUBJECT_CATALOG[subj].name);
    }

    const grade = params.get('grade');
    const gradeNames = { low: '低年級', mid: '中年級', high: '高年級', highschool: '高三(含)以下各科' };
    if (grade && gradeNames[grade]) {
      state.promptConfig.grade = grade;
      if (grade === 'low') {
        state.promptConfig.zhuyinPrompt = true;
        state.zhuyinUiEnabled = true;
        state.simpleMode = true;
      }
      applied.push(gradeNames[grade]);
    }

    const ai = params.get('ai');
    if (ai && ['gemini', 'chatgpt', 'both'].includes(ai)) {
      state.promptConfig.aiTarget = ai;
    }

    const mode = params.get('mode');
    if (mode && ['steplock', 'turn'].includes(mode)) {
      state.promptConfig.animMode = mode;
    }

    const style = params.get('style');
    if (style && ['compact', 'full'].includes(style)) {
      state.promptConfig.promptDensity = style;
    }

    const tts = params.get('tts');
    if (tts === '1' || tts === 'true') state.promptConfig.voiceReadAloud = true;
    else if (tts === '0' || tts === 'false') state.promptConfig.voiceReadAloud = false;

    const zy = params.get('zhuyin');
    if (zy === '1' || zy === 'true') {
      state.zhuyinUiEnabled = true;
      state.promptConfig.zhuyinPrompt = true;
    } else if (zy === '0' || zy === 'false') {
      state.zhuyinUiEnabled = false;
      state.promptConfig.zhuyinPrompt = false;
    }

    const simple = params.get('simple');
    if (simple === '1' || simple === 'true') state.simpleMode = true;
    else if (simple === '0' || simple === 'false') state.simpleMode = false;

    const kParam = params.get('k');
    if (kParam !== null) {
      state.promptConfig.knowledgeItems = kParam
        .split(',')
        .map((s) => s.trim())
        .filter((k) => KNOWLEDGE_CATALOG[k]);
    }

    const theme = params.get('theme');
    if (theme && ['warm', 'mint', 'contrast'].includes(theme)) {
      applyTheme(theme, false);
    }

    if (applied.length > 0 || theme || style || mode || ai || zy !== null || simple !== null) {
      const summary = applied.length > 0 ? applied.join('・') : '專屬預設';
      setTimeout(() => showToast(`已套用分享連結設定：${summary}`), 250);
    }
  }

  async function copyClassPresetLink() {
    const cfg = state.promptConfig;
    const theme = document.documentElement.dataset.theme || 'warm';
    const params = new URLSearchParams({
      subject: cfg.subject,
      grade: cfg.grade,
      ai: cfg.aiTarget,
      mode: cfg.animMode,
      style: cfg.promptDensity,
      theme,
      tts: cfg.voiceReadAloud ? '1' : '0',
      zhuyin: state.zhuyinUiEnabled ? '1' : '0',
      simple: state.simpleMode ? '1' : '0',
    });
    if (cfg.knowledgeItems && cfg.knowledgeItems.length > 0) {
      params.set('k', cfg.knowledgeItems.join(','));
    }
    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    const shareUrl = `${baseUrl}?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('已複製班級預設連結！貼到群組讓學生點開就能自動套用設定');
    } catch (_) {
      window.prompt('請複製以下班級預設連結：', shareUrl);
    }
  }

  // --------------------------------------------------------------------------
  // Upgrade 2: Local Mistake Notebook (IndexedDB + Fallback) & Star Badges
  // --------------------------------------------------------------------------
  let nbDbPromise = null;
  function openNotebookDB() {
    if (nbDbPromise) return nbDbPromise;
    nbDbPromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = window.indexedDB.open('elem_tutor_notebook_db', 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('mistakes')) {
          db.createObjectStore('mistakes', { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
    });
    return nbDbPromise;
  }

  async function dbLoadMistakes() {
    try {
      const db = await openNotebookDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction('mistakes', 'readonly');
        const req = tx.objectStore('mistakes').getAll();
        req.onsuccess = () => {
          const items = (req.result || []).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          resolve(items);
        };
        req.onerror = () => reject(req.error);
      });
    } catch (_) {
      try {
        const raw = localStorage.getItem(NOTEBOOK_FALLBACK_KEY);
        return raw ? JSON.parse(raw) : [];
      } catch (__) {
        return [];
      }
    }
  }

  async function dbPutMistake(entry) {
    try {
      const db = await openNotebookDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction('mistakes', 'readwrite');
        tx.objectStore('mistakes').put(entry);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {
      try {
        const cur = state.mistakes.filter((m) => m.id !== entry.id);
        cur.unshift(entry);
        localStorage.setItem(NOTEBOOK_FALLBACK_KEY, JSON.stringify(cur.slice(0, 25)));
      } catch (__) {
        // Ignore storage quota errors
      }
    }
  }

  async function dbDeleteMistake(id) {
    try {
      const db = await openNotebookDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction('mistakes', 'readwrite');
        tx.objectStore('mistakes').delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {
      try {
        const cur = state.mistakes.filter((m) => m.id !== id);
        localStorage.setItem(NOTEBOOK_FALLBACK_KEY, JSON.stringify(cur));
      } catch (__) {
        // Ignore
      }
    }
  }

  function updateNotebookBadge() {
    if (dom.notebookCountBadge) {
      dom.notebookCountBadge.textContent = String(state.mistakes.length);
    }
  }

  function getFilteredMistakes() {
    const f = state.nbFilter || 'all';
    if (f === 'all') return state.mistakes;
    if (f === 'unmastered') return state.mistakes.filter((m) => !m.mastered);
    return state.mistakes.filter((m) => m.subject === f);
  }

  function getNotebookRank(total, mastered) {
    if (mastered >= 10) return '🏆 全科小博士';
    if (mastered >= 5) return '🌟 解題小達人';
    if (mastered >= 1 || total >= 3) return '⭐ 學習小星星';
    return '🌱 探索小芽';
  }

  function renderNotebookTopWords() {
    if (!dom.notebookTopWordsBar || !dom.notebookTopWordsChips) return;
    const counts = new Map();
    state.mistakes.forEach((m) => {
      const mw = m && m.linkedMathWord;
      if (!mw || !mw.title) return;
      const key = Number.isInteger(mw.id) ? `id_${mw.id}` : mw.title;
      const prev = counts.get(key);
      if (prev) prev.count += 1;
      else counts.set(key, { mw, count: 1 });
    });
    const top = Array.from(counts.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 3);
    if (top.length === 0) {
      dom.notebookTopWordsBar.classList.add('is-hidden');
      return;
    }
    dom.notebookTopWordsBar.classList.remove('is-hidden');
    dom.notebookTopWordsChips.innerHTML = '';
    top.forEach(({ mw, count }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'math-words-smart-chip is-matched';
      btn.title = mw.misconception
        ? `點開重看「${mw.title}」互動動畫｜⚠️ ${mw.misconception}`
        : `點開重看「${mw.title}」互動動畫`;
      setUiText(btn, `📘 ${mw.title} ×${count} ▶`);
      btn.addEventListener('click', () => {
        if (dom.notebookModal) dom.notebookModal.classList.add('is-hidden');
        openMathWordsDrawer({ unitId: Number.isInteger(mw.id) ? mw.id : null, term: mw.term || mw.title });
      });
      dom.notebookTopWordsChips.appendChild(btn);
    });
  }

  function renderNotebook() {
    updateNotebookBadge();
    renderNotebookTopWords();
    const total = state.mistakes.length;
    const mastered = state.mistakes.filter((m) => m.mastered).length;
    const rank = getNotebookRank(total, mastered);

    setUiText(dom.notebookRankBadge, rank);
    setUiText(dom.notebookTotalText, `已收藏 ${total} 題`);
    setUiText(dom.notebookMasteredText, `⭐ 已弄懂 ${mastered} 題`);

    if (!dom.notebookGrid || !dom.notebookEmptyState) return;
    const list = getFilteredMistakes();
    dom.notebookGrid.innerHTML = '';
    dom.notebookEmptyState.classList.toggle('is-hidden', list.length > 0);

    list.forEach((item) => {
      const subjName = (SUBJECT_CATALOG[item.subject] || SUBJECT_CATALOG.auto).name;
      const card = document.createElement('article');
      card.className = `nb-card${item.mastered ? ' is-mastered' : ''}`;

      const img = document.createElement('img');
      img.className = 'nb-card-thumb';
      img.src = item.imageDataUrl;
      img.alt = `${subjName} 錯題縮圖`;
      card.appendChild(img);

      const body = document.createElement('div');
      body.className = 'nb-card-body';

      const meta = document.createElement('div');
      meta.className = 'nb-card-meta';
      const subjTag = document.createElement('span');
      subjTag.className = 'nb-card-subj';
      setUiText(subjTag, subjName);
      const dateSpan = document.createElement('span');
      dateSpan.textContent = item.dateLabel || '';
      meta.appendChild(subjTag);
      meta.appendChild(dateSpan);
      body.appendChild(meta);

      const noteText = item.confusedPart || item.wantToKnow || '已整理好的題目圖，點下方即可重新練習！';
      const note = document.createElement('p');
      note.className = 'nb-card-note';
      setUiText(note, noteText);
      body.appendChild(note);

      if (item.linkedMathWord && item.linkedMathWord.title) {
        const mw = item.linkedMathWord;
        const mwTag = document.createElement('span');
        mwTag.className = 'nb-mathword-tag';
        setUiText(mwTag, `📘 ${mw.grade}年級・${mw.title}`);
        body.appendChild(mwTag);
        if (mw.misconception) {
          const mis = document.createElement('p');
          mis.className = 'nb-mathword-miscon';
          setUiText(mis, `⚠️ 迷思提醒：${mw.misconception}`);
          body.appendChild(mis);
        }
      }

      const actions = document.createElement('div');
      actions.className = 'nb-card-actions';

      const masterBtn = document.createElement('button');
      masterBtn.type = 'button';
      masterBtn.className = `btn btn-secondary nb-master-btn${item.mastered ? ' is-done' : ''}`;
      setUiText(masterBtn, item.mastered ? '✅ 已弄懂' : '⭐ 弄懂了');
      masterBtn.addEventListener('click', async () => {
        const prevTotal = state.mistakes.length;
        const prevMastered = state.mistakes.filter((m) => m.mastered).length;
        const prevRank = getNotebookRank(prevTotal, prevMastered);

        item.mastered = !item.mastered;
        await dbPutMistake(item);

        const nextMastered = state.mistakes.filter((m) => m.mastered).length;
        const nextRank = getNotebookRank(prevTotal, nextMastered);
        const didRankUp = item.mastered && nextRank !== prevRank;

        if (item.mastered) {
          triggerStarBurst(masterBtn, 'gold');
          if (dom.notebookRankBadge) {
            dom.notebookRankBadge.classList.remove('is-celebrate');
            void dom.notebookRankBadge.offsetWidth;
            dom.notebookRankBadge.classList.add('is-celebrate');
            if (didRankUp) triggerStarBurst(dom.notebookRankBadge, 'gold');
          }
          playEncourageCue(didRankUp ? 'cue_rank_up' : 'cue_mastered_star');
        }
        renderNotebook();
        if (didRankUp) {
          showToast(`🎉 恭喜升級新稱號：${nextRank}！`);
        } else {
          showToast(item.mastered ? '⭐ 太棒了！獲得一顆學習星星！' : '已改回待複習狀態');
        }
      });

      const reloadBtn = document.createElement('button');
      reloadBtn.type = 'button';
      reloadBtn.className = 'btn btn-secondary';
      setUiText(reloadBtn, '🔄 重新練習');
      reloadBtn.addEventListener('click', () => {
        if (item.subject && SUBJECT_CATALOG[item.subject]) {
          state.promptConfig.subject = item.subject;
        }
        if (item.grade && ['low', 'mid', 'high', 'highschool'].includes(item.grade)) {
          state.promptConfig.grade = item.grade;
        }
        state.promptConfig.confusedPart = item.confusedPart || '';
        state.promptConfig.wantToKnow = item.wantToKnow || '';
        state.promptConfig.linkedMathWord = item.linkedMathWord || null;
        updateActiveSubjectBadge(state.promptConfig.subject);
        syncPromptControlsToState();
        loadImageFromSource(item.imageDataUrl, `從錯題本載入：${subjName}`);
        if (dom.notebookModal) dom.notebookModal.classList.add('is-hidden');
      });

      actions.appendChild(masterBtn);
      actions.appendChild(reloadBtn);

      if (item.linkedMathWord && Number.isInteger(item.linkedMathWord.id)) {
        const mwBtn = document.createElement('button');
        mwBtn.type = 'button';
        mwBtn.className = 'btn btn-secondary nb-word-anim-btn';
        setUiText(mwBtn, '📘 重看詞語動畫');
        mwBtn.addEventListener('click', () => {
          if (dom.notebookModal) dom.notebookModal.classList.add('is-hidden');
          openMathWordsDrawer({
            unitId: item.linkedMathWord.id,
            term: item.linkedMathWord.term || item.linkedMathWord.title,
          });
        });
        actions.appendChild(mwBtn);
      }

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-danger-soft';
      setUiText(delBtn, '刪除');
      delBtn.addEventListener('click', async () => {
        state.mistakes = state.mistakes.filter((m) => m.id !== item.id);
        await dbDeleteMistake(item.id);
        renderNotebook();
        showToast('已從本機錯題本移除');
      });

      actions.appendChild(delBtn);
      body.appendChild(actions);
      card.appendChild(body);
      dom.notebookGrid.appendChild(card);
    });
  }

  async function loadMistakes() {
    state.mistakes = await dbLoadMistakes();
    updateNotebookBadge();
  }

  async function saveCurrentToNotebook() {
    if (!state.hasImage) {
      showToast('請先上傳或拍下題目圖片再存進錯題本喔！');
      return;
    }
    const exported = buildExportCanvas();
    const maxW = 720;
    const scale = Math.min(1, maxW / Math.max(exported.width, exported.height));
    const thumb = document.createElement('canvas');
    thumb.width = Math.max(1, Math.round(exported.width * scale));
    thumb.height = Math.max(1, Math.round(exported.height * scale));
    thumb.getContext('2d').drawImage(exported, 0, 0, thumb.width, thumb.height);

    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const dateLabel = `${now.getFullYear()}/${pad(now.getMonth() + 1)}/${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

    // Keep linked Math-Words unit, or auto-detect top matched math unit for math/auto subjects
    let savedMathWord = state.promptConfig.linkedMathWord
      ? { ...state.promptConfig.linkedMathWord }
      : null;
    if (!savedMathWord && (state.promptConfig.subject === 'math' || state.promptConfig.subject === 'auto')) {
      const combined = `${state.promptConfig.confusedPart || ''} ${state.promptConfig.wantToKnow || ''}`.trim();
      const topMatch = findMatchingMathWordUnits(combined)[0];
      if (topMatch && topMatch.unit) {
        savedMathWord = {
          id: topMatch.unit.id,
          grade: topMatch.unit.grade,
          title: topMatch.unit.title,
          term: topMatch.matchedTerm || topMatch.unit.title,
          summary: topMatch.unit.summary || '',
          misconception: topMatch.unit.misconception || '',
        };
      }
    }

    const entry = {
      id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: now.toISOString(),
      dateLabel,
      subject: state.promptConfig.subject,
      grade: state.promptConfig.grade,
      confusedPart: (state.promptConfig.confusedPart || '').trim(),
      wantToKnow: (state.promptConfig.wantToKnow || '').trim(),
      linkedMathWord: savedMathWord,
      imageDataUrl: thumb.toDataURL('image/jpeg', 0.86),
      mastered: false,
    };

    state.mistakes.unshift(entry);
    await dbPutMistake(entry);
    updateNotebookBadge();
    triggerStarBurst(dom.saveMistakeBtn, 'gold');
    hopMascot();
    playEncourageCue('cue_saved_mistake');
    showToast(
      savedMathWord
        ? `📓 已存進錯題本並標記「${savedMathWord.title}」！共收藏 ${state.mistakes.length} 題`
        : `📓 已存進本機錯題本！目前共收藏 ${state.mistakes.length} 題`
    );
  }

  function printMistakeReviewSheet() {
    const list = getFilteredMistakes();
    if (list.length === 0) {
      showToast('目前篩選條件下沒有錯題可以列印喔！');
      return;
    }
    const esc = (s) =>
      String(s || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    const fmt = (s) =>
      state.zhuyinUiEnabled && window.ZhuyinEngine ? window.ZhuyinEngine.toHtml(s) : esc(s);

    const cardsHtml = list
      .map((item, idx) => {
        const subjName = (SUBJECT_CATALOG[item.subject] || SUBJECT_CATALOG.auto).name;
        const status = item.mastered ? '⭐ 已弄懂' : '📝 待複習';
        const note = item.confusedPart || item.wantToKnow || '請試著自己再算／回答一次，寫下解題想法！';
        const mwHtml =
          item.linkedMathWord && item.linkedMathWord.title
            ? `<div class="sheet-mw"><strong>${fmt(`📘 對應數學詞：${item.linkedMathWord.grade}年級「${item.linkedMathWord.title}」`)}</strong>${
                item.linkedMathWord.misconception
                  ? ` ｜ <span>${fmt(`⚠️ 迷思提醒口訣：${item.linkedMathWord.misconception}`)}</span>`
                  : ''
              }</div>`
            : '';
        return `
          <div class="sheet-item">
            <div class="sheet-head">
              <strong>${fmt(`第 ${idx + 1} 題・${subjName}`)}</strong>
              <span>${fmt(status)} ｜ ${esc(item.dateLabel || '')}</span>
            </div>
            <div class="sheet-grid">
              <img src="${item.imageDataUrl}" alt="題目圖" />
              <div class="sheet-work">
                <div class="sheet-note"><strong>${fmt('當時不懂處：')}</strong>${fmt(note)}</div>
                ${mwHtml}
                <div class="sheet-blank">${fmt('✍️ 段考前自我練習與驗算區：')}</div>
              </div>
            </div>
          </div>`;
      })
      .join('\n');

    const html = `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="UTF-8" />
<title>段考前錯題複習單 — 國小全科圖解小幫手</title>
<style>
  body { font-family: "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif; color: #1e2a32; margin: 20px; line-height: 1.75; }
  .top { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #1b7a6e; padding-bottom: 10px; margin-bottom: 18px; }
  h1 { margin: 0; font-size: 20px; color: #1b7a6e; }
  .print-btn { padding: 8px 16px; border: none; border-radius: 999px; background: #1b7a6e; color: #fff; font-weight: 700; cursor: pointer; }
  .sheet-item { border: 1.5px solid #cbd5e1; border-radius: 12px; padding: 12px 14px; margin-bottom: 16px; break-inside: avoid; }
  .sheet-head { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 8px; color: #475569; }
  .sheet-grid { display: grid; grid-template-columns: 1.15fr 1fr; gap: 14px; align-items: start; }
  .sheet-grid img { width: 100%; max-height: 240px; object-fit: contain; border: 1px solid #e2e8f0; border-radius: 8px; }
  .sheet-note { font-size: 13px; background: #fff8ee; border: 1px solid #f5d0a9; border-radius: 8px; padding: 8px; margin-bottom: 8px; }
  .sheet-mw { font-size: 12.5px; background: #eff6ff; border: 1px solid #93c5fd; color: #1e3a8a; border-radius: 8px; padding: 7px 9px; margin-bottom: 8px; }
  .sheet-blank { min-height: 130px; border: 1.5px dashed #94a3b8; border-radius: 8px; padding: 8px; font-size: 12px; color: #64748b; }
  ruby.zy { display: inline-flex; align-items: center; vertical-align: -0.04em; margin-right: 0.08em; }
  ruby.zy rt.zy-rt { display: inline-flex !important; position: static !important; align-items: center; margin-left: 0.12em; font-size: max(8px, 0.37em); line-height: 1; }
  ruby.zy rt.zy-rt.is-neutral { flex-direction: column; }
  ruby.zy .zy-ph { display: inline-flex; flex-direction: column; align-items: center; line-height: 0.92; }
  ruby.zy .zy-s { display: block; line-height: 0.92; }
  ruby.zy .zy-t { display: inline-block; margin-left: 0.02em; font-size: 1.08em; font-weight: 700; }
  ruby.zy .zy-dot { display: block; font-size: 1.15em; font-weight: 700; line-height: 0.5; margin-bottom: 0.05em; }
  @media print { .no-print { display: none; } body { margin: 8mm; } }
</style>
</head>
<body>
  <div class="top">
    <h1>${fmt(`📓 我的段考前錯題複習單（共 ${list.length} 題）`)}</h1>
    <button class="print-btn no-print" onclick="window.print()">🖨️ 列印／存成 PDF</button>
  </div>
  ${cardsHtml}
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, '_blank', 'noopener');
    if (!win) {
      showToast('瀏覽器阻擋了彈出視窗，請允許開啟新分頁來列印複習單');
    } else {
      showToast('🖨️ 已開啟段考前錯題複習單！可直接列印或另存 PDF');
    }
  }

  // --------------------------------------------------------------------------
  // Math-Words (看懂數學的話 1-6 年級 72 單元圖解詞典) Bidirectional Integration
  // --------------------------------------------------------------------------
  const MATH_WORDS_STARTERS = {
    low: [0, 13, 14],      // 數數與順序、加減互逆、乘法
    mid: [22, 36, 30],     // 除法與餘數、等值分數、周長與面積初步
    high: [46, 62, 65],    // 約分擴分通分、比與比值、速率
    highschool: [46, 62, 65],
  };

  let activeMathUnitId = -1;
  let mathTwinsBand = 'all';

  function getDefaultMathWordsGrade() {
    const g = state.promptConfig.grade || 'mid';
    if (g === 'low') return 1;
    if (g === 'mid') return 3;
    if (g === 'high') return 5;
    return 6;
  }

  function getCurrentThemeKey() {
    const t = document.documentElement.dataset.theme || 'warm';
    return t === 'mint' || t === 'contrast' ? t : 'paper';
  }

  function syncMathWordsIframe(payload = {}) {
    if (!dom.mathWordsFrame || !state.mathWordsFrameLoaded) return;
    const msg = {
      type: 'MATH_WORDS_SYNC',
      theme: getCurrentThemeKey(),
      zhuyin: state.zhuyinUiEnabled,
      ...payload,
    };
    if (!state.mathWordsFrameReady || !dom.mathWordsFrame.contentWindow) {
      state.mathWordsPendingSync = msg;
      return;
    }
    try {
      dom.mathWordsFrame.contentWindow.postMessage(msg, '*');
    } catch (_) {
      // Ignore cross-frame messaging errors
    }
  }

  // #2: 72-Unit Cross-Grade Spiral Prerequisite Ladder Bar
  function renderMathWordsLadder(unitId) {
    activeMathUnitId = Number.isInteger(unitId) ? unitId : -1;
    if (!dom.mathWordsLadderBar || !dom.mathWordsPrereqGroup || !dom.mathWordsNextGroup) return;
    const idx = Array.isArray(window.MATH_WORDS_INDEX) ? window.MATH_WORDS_INDEX : [];
    const ladder = window.MATH_WORDS_LADDER || {};
    const entry = ladder[activeMathUnitId];
    const isTwinsOpen = dom.mathWordsTwinsView && !dom.mathWordsTwinsView.classList.contains('is-hidden');

    if (isTwinsOpen || activeMathUnitId < 0 || !entry || (!entry.prereqs.length && !entry.next.length)) {
      dom.mathWordsLadderBar.classList.add('is-hidden');
      return;
    }

    dom.mathWordsLadderBar.classList.remove('is-hidden');
    dom.mathWordsPrereqGroup.innerHTML = '';
    dom.mathWordsNextGroup.innerHTML = '';

    if (entry.prereqs.length > 0) {
      const lbl = document.createElement('span');
      lbl.className = 'ladder-label';
      setUiText(lbl, '⬅️ 霧煞煞先回顧基礎：');
      dom.mathWordsPrereqGroup.appendChild(lbl);
      entry.prereqs.forEach((pid) => {
        const u = idx[pid];
        if (!u) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ladder-pill';
        btn.dataset.ladderUnitId = String(u.id);
        btn.title = `${u.grade} 年級「${u.title}」：${u.summary || ''}`;
        setUiText(btn, `${u.grade}年級・${u.title}`);
        btn.addEventListener('click', () => openMathWordsDrawer({ unitId: u.id, term: u.title }));
        dom.mathWordsPrereqGroup.appendChild(btn);
      });
    }

    if (entry.next.length > 0) {
      const lbl = document.createElement('span');
      lbl.className = 'ladder-label';
      setUiText(lbl, '➡️ 學會後可挑戰：');
      dom.mathWordsNextGroup.appendChild(lbl);
      entry.next.forEach((nid) => {
        const u = idx[nid];
        if (!u) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ladder-pill is-next';
        btn.dataset.ladderUnitId = String(u.id);
        btn.title = `${u.grade} 年級「${u.title}」：${u.summary || ''}`;
        setUiText(btn, `${u.grade}年級・${u.title}`);
        btn.addEventListener('click', () => openMathWordsDrawer({ unitId: u.id, term: u.title }));
        dom.mathWordsNextGroup.appendChild(btn);
      });
    }
  }

  // #1: 12 Pairs of Easily Confused Math Words Side-by-Side Comparison View
  function renderMathTwinsGrid(band = 'all', highlightTwinId = '') {
    if (!dom.mathTwinsGrid) return;
    const twins = Array.isArray(window.MATH_WORDS_TWINS) ? window.MATH_WORDS_TWINS : [];
    mathTwinsBand = band || 'all';

    if (dom.mathTwinsFilterGroup) {
      dom.mathTwinsFilterGroup.querySelectorAll('.twins-filter-btn').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.twinBand === mathTwinsBand);
      });
    }

    const filtered = mathTwinsBand === 'all' ? twins : twins.filter((t) => t.band === mathTwinsBand);
    dom.mathTwinsGrid.innerHTML = '';

    let highlightEl = null;
    filtered.forEach((twin) => {
      const card = document.createElement('article');
      card.className = `twin-card${highlightTwinId && twin.id === highlightTwinId ? ' is-highlighted' : ''}`;
      card.dataset.twinId = twin.id;

      const head = document.createElement('div');
      head.className = 'twin-card-head';
      const h4 = document.createElement('h4');
      setUiText(h4, `⚡ ${twin.title}`);
      const bTag = document.createElement('span');
      bTag.className = 'twin-band-tag';
      setUiText(bTag, twin.gradeLabel);
      head.appendChild(h4);
      head.appendChild(bTag);
      card.appendChild(head);

      const pairGrid = document.createElement('div');
      pairGrid.className = 'twin-pair-grid';
      [twin.left, twin.right].forEach((side) => {
        const box = document.createElement('div');
        box.className = 'twin-side';
        const sh = document.createElement('div');
        sh.className = 'twin-side-head';
        const st = document.createElement('strong');
        setUiText(st, side.label);
        const tg = document.createElement('span');
        tg.className = 'twin-side-tag';
        setUiText(tg, side.tag);
        sh.appendChild(st);
        sh.appendChild(tg);
        box.appendChild(sh);

        const svgWrap = document.createElement('div');
        svgWrap.className = 'twin-side-svg';
        svgWrap.innerHTML = side.svg || '';
        box.appendChild(svgWrap);

        const desc = document.createElement('p');
        setUiText(desc, side.desc);
        box.appendChild(desc);
        pairGrid.appendChild(box);
      });
      card.appendChild(pairGrid);

      const mantra = document.createElement('div');
      mantra.className = 'twin-mantra';
      setUiText(mantra, `💡 秒記口訣：${twin.mantra}`);
      card.appendChild(mantra);

      const actions = document.createElement('div');
      actions.className = 'twin-card-actions';

      const leftBtn = document.createElement('button');
      leftBtn.type = 'button';
      leftBtn.className = 'btn btn-secondary';
      setUiText(leftBtn, `▶ 玩「${twin.left.term}」動畫`);
      leftBtn.addEventListener('click', () => {
        openMathWordsDrawer({ unitId: twin.left.unitId, term: twin.left.term });
      });
      actions.appendChild(leftBtn);

      if (twin.right.unitId !== twin.left.unitId || twin.right.term !== twin.left.term) {
        const rightBtn = document.createElement('button');
        rightBtn.type = 'button';
        rightBtn.className = 'btn btn-secondary';
        setUiText(rightBtn, `▶ 玩「${twin.right.term}」動畫`);
        rightBtn.addEventListener('click', () => {
          openMathWordsDrawer({ unitId: twin.right.unitId, term: twin.right.term });
        });
        actions.appendChild(rightBtn);
      }

      const sendBtn = document.createElement('button');
      sendBtn.type = 'button';
      sendBtn.className = 'btn btn-cobalt';
      setUiText(sendBtn, '✨ 帶這組迷思回主畫面問 Gemini');
      sendBtn.addEventListener('click', () => {
        const idx = Array.isArray(window.MATH_WORDS_INDEX) ? window.MATH_WORDS_INDEX : [];
        const unit = idx[twin.left.unitId] || { id: twin.left.unitId, grade: getDefaultMathWordsGrade() };
        applyMathWordFromIframe({
          id: twin.left.unitId,
          grade: unit.grade || getDefaultMathWordsGrade(),
          title: twin.title,
          term: twin.title,
          summary: twin.mantra,
          misconception: twin.misconception,
        });
      });
      actions.appendChild(sendBtn);

      card.appendChild(actions);
      dom.mathTwinsGrid.appendChild(card);
      if (highlightTwinId && twin.id === highlightTwinId) highlightEl = card;
    });

    if (highlightEl) {
      setTimeout(() => {
        try {
          highlightEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } catch (_) {}
      }, 60);
    }
  }

  function setMathWordsTwinsMode(show, band = null, highlightTwinId = '') {
    if (!dom.mathWordsTwinsView || !dom.mathWordsIframeWrap) return;
    const isShow = !!show;
    dom.mathWordsTwinsView.classList.toggle('is-hidden', !isShow);
    dom.mathWordsIframeWrap.classList.toggle('is-hidden', isShow);
    if (dom.toggleMathTwinsBtn) {
      dom.toggleMathTwinsBtn.classList.toggle('is-active', isShow);
      dom.toggleMathTwinsBtn.setAttribute('aria-pressed', String(isShow));
      setUiText(dom.toggleMathTwinsBtn, isShow ? '📘 回到 72 單元詞典' : '⚡ 12 對易混詞比一比');
    }
    if (isShow) {
      syncMathWordsIframe({ stop: true });
      if (dom.mathWordsLadderBar) dom.mathWordsLadderBar.classList.add('is-hidden');
      const targetBand = band || (highlightTwinId ? 'all' : mathTwinsBand);
      renderMathTwinsGrid(targetBand, highlightTwinId);
    } else {
      renderMathWordsLadder(activeMathUnitId);
    }
  }

  function openMathTwinsDrawer({ band = 'all', highlightTwinId = '' } = {}) {
    if (!dom.mathWordsModal) return;
    stopSpeaking();
    dom.mathWordsModal.classList.remove('is-hidden');
    setMathWordsTwinsMode(true, band, highlightTwinId);
  }

  // #3: Word-Problem Sentence Math-Word Highlighter
  function renderSentenceHighlight() {
    if (!dom.sentenceHighlightOut || !dom.sentenceTrapNotes) return;
    const raw = (state.promptConfig.confusedPart || '').trim();
    if (!raw || raw.length < 3) {
      dom.sentenceHighlightOut.classList.add('is-hidden');
      dom.sentenceTrapNotes.classList.add('is-hidden');
      return;
    }

    const traps = Array.isArray(window.MATH_WORDS_TRAPS) ? window.MATH_WORDS_TRAPS : [];
    const idx = Array.isArray(window.MATH_WORDS_INDEX) ? window.MATH_WORDS_INDEX : [];

    // Build non-overlapping match spans: prioritize Traps > 72-Unit Concepts (>=2 chars) > Numbers+Units
    const candidates = [];
    traps.forEach((t) => {
      if (!t.phrase) return;
      let pos = raw.indexOf(t.phrase);
      while (pos !== -1) {
        candidates.push({
          start: pos,
          end: pos + t.phrase.length,
          text: t.phrase,
          kind: 'trap',
          priority: 300 + t.phrase.length,
          unitId: t.unitId,
          twinId: t.twinId || '',
          note: t.note,
        });
        pos = raw.indexOf(t.phrase, pos + t.phrase.length);
      }
    });

    idx.forEach((u) => {
      const kws = [u.title, ...(u.keywords || [])];
      kws.forEach((kw) => {
        if (!kw || kw.length < 2) return;
        let pos = raw.indexOf(kw);
        while (pos !== -1) {
          candidates.push({
            start: pos,
            end: pos + kw.length,
            text: kw,
            kind: 'concept',
            priority: 200 + kw.length,
            unitId: u.id,
            unitTitle: u.title,
            unitGrade: u.grade,
            note: u.misconception || u.summary,
          });
          pos = raw.indexOf(kw, pos + kw.length);
        }
      });
    });

    const numRe = /\d+(?:\.\d+|\/\d+)?\s*(?:顆|個|人|袋|盒|片|元|角|分|秒|小時|分鐘|公尺|公分|毫米|公里|公斤|公克|公升|毫升|平方公分|立方公分|倍|折|%|組|份|枝|張|票)?/g;
    let m;
    while ((m = numRe.exec(raw)) !== null) {
      if (!m[0]) break;
      candidates.push({
        start: m.index,
        end: m.index + m[0].length,
        text: m[0],
        kind: 'num',
        priority: 100 + m[0].length,
      });
    }

    // Greedy non-overlapping selection by highest priority, then earliest start
    candidates.sort((a, b) => b.priority - a.priority || a.start - b.start);
    const chosen = [];
    const overlaps = (a, b) => a.start < b.end && b.start < a.end;
    for (const c of candidates) {
      if (!chosen.some((x) => overlaps(x, c))) chosen.push(c);
    }

    const hasMathSignal = chosen.some((c) => c.kind === 'trap' || c.kind === 'concept');
    if (!hasMathSignal) {
      dom.sentenceHighlightOut.classList.add('is-hidden');
      dom.sentenceTrapNotes.classList.add('is-hidden');
      return;
    }

    chosen.sort((a, b) => a.start - b.start);
    dom.sentenceHighlightOut.classList.remove('is-hidden');
    dom.sentenceHighlightOut.innerHTML = '';

    let cursor = 0;
    const seenTraps = new Map();
    chosen.forEach((sp) => {
      if (sp.start > cursor) {
        dom.sentenceHighlightOut.appendChild(document.createTextNode(raw.slice(cursor, sp.start)));
      }
      if (sp.kind === 'num') {
        const numSpan = document.createElement('span');
        numSpan.className = 'hl-token-num';
        numSpan.textContent = sp.text;
        dom.sentenceHighlightOut.appendChild(numSpan);
      } else {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `hl-token-btn ${sp.kind === 'trap' ? 'is-trap' : 'is-concept'}`;
        btn.textContent = sp.text;
        btn.title = sp.kind === 'trap'
          ? `🔴 ${sp.note}（點擊看圖解／易混詞對比）`
          : `🟠 ${sp.unitGrade}年級「${sp.unitTitle}」：${sp.note || '點擊看互動動畫'}`;
        btn.addEventListener('click', () => {
          if (sp.kind === 'trap' && sp.twinId) {
            openMathTwinsDrawer({ band: 'all', highlightTwinId: sp.twinId });
          } else {
            openMathWordsDrawer({ unitId: sp.unitId, term: sp.text });
          }
        });
        dom.sentenceHighlightOut.appendChild(btn);
        if (sp.kind === 'trap' && !seenTraps.has(sp.text)) {
          seenTraps.set(sp.text, sp);
        }
      }
      cursor = sp.end;
    });
    if (cursor < raw.length) {
      dom.sentenceHighlightOut.appendChild(document.createTextNode(raw.slice(cursor)));
    }

    if (seenTraps.size > 0) {
      dom.sentenceTrapNotes.classList.remove('is-hidden');
      dom.sentenceTrapNotes.innerHTML = '';
      Array.from(seenTraps.values())
        .slice(0, 3)
        .forEach((tr) => {
          const row = document.createElement('div');
          row.className = 'sentence-trap-item';
          const span = document.createElement('span');
          setUiText(span, `🔴 「${tr.text}」${tr.note}`);
          row.appendChild(span);
          dom.sentenceTrapNotes.appendChild(row);
        });
    } else {
      dom.sentenceTrapNotes.classList.add('is-hidden');
    }
  }

  function openMathWordsDrawer({ unitId = null, term = '', grade = null, query = '' } = {}) {
    if (!dom.mathWordsModal || !dom.mathWordsFrame) return;
    stopSpeaking();
    dom.mathWordsModal.classList.remove('is-hidden');
    setMathWordsTwinsMode(false);

    const syncPayload = {
      theme: getCurrentThemeKey(),
      zhuyin: state.zhuyinUiEnabled,
    };
    if (Number.isInteger(unitId) && unitId >= 0) {
      syncPayload.unitId = unitId;
      if (term) syncPayload.term = term;
      renderMathWordsLadder(unitId);
    } else {
      syncPayload.grade = Number.isInteger(grade) ? grade : getDefaultMathWordsGrade();
      if (query) syncPayload.query = query;
      renderMathWordsLadder(-1);
    }

    if (!state.mathWordsFrameLoaded) {
      state.mathWordsFrameLoaded = true;
      state.mathWordsFrameReady = false;
      state.mathWordsPendingSync = { type: 'MATH_WORDS_SYNC', ...syncPayload };
      dom.mathWordsFrame.src = 'math-words.html';
    } else {
      syncMathWordsIframe(syncPayload);
    }
  }

  function closeMathWordsDrawer() {
    stopSpeaking();
    syncMathWordsIframe({ stop: true });
    if (dom.mathWordsModal) dom.mathWordsModal.classList.add('is-hidden');
  }

  function renderLinkedMathWordPill() {
    if (!dom.linkedMathWordPill || !dom.linkedMathWordTitle || !dom.linkedMathWordMiscon) return;
    const mw = state.promptConfig.linkedMathWord;
    if (!mw || !mw.title) {
      dom.linkedMathWordPill.classList.add('is-hidden');
      return;
    }
    dom.linkedMathWordPill.classList.remove('is-hidden');
    const termTag = mw.term && mw.term !== mw.title ? `（${mw.term}）` : '';
    setUiText(dom.linkedMathWordTitle, `📘 已連結數學圖解：國小 ${mw.grade} 年級「${mw.title}」${termTag}`);
    setUiText(
      dom.linkedMathWordMiscon,
      mw.misconception
        ? `⚠️ 已注入 Gemini 第 1 關迷思檢核：${mw.misconception}`
        : `已融入 Gemini 第 1 關圖解：${mw.summary || mw.title}`
    );
  }

  function findMatchingMathWordUnits(rawText) {
    const idx = Array.isArray(window.MATH_WORDS_INDEX) ? window.MATH_WORDS_INDEX : [];
    if (!idx.length) return [];
    const text = String(rawText || '').trim();
    if (!text) return [];

    const gradePref = state.promptConfig.grade || 'mid';
    const prefGrades =
      gradePref === 'low' ? [1, 2] : gradePref === 'mid' ? [3, 4] : [5, 6];

    const scored = [];
    for (const unit of idx) {
      let bestLen = 0;
      let matchedTerm = '';
      if (unit.title && unit.title.length >= 2 && text.includes(unit.title)) {
        bestLen = unit.title.length + 2;
        matchedTerm = unit.title;
      }
      for (const kw of unit.keywords || []) {
        if (!kw || kw.length < 2) continue;
        if (text.includes(kw) && kw.length > bestLen) {
          bestLen = kw.length;
          matchedTerm = kw;
        }
      }
      if (bestLen > 0) {
        const gradeBonus = prefGrades.includes(unit.grade) ? 1.5 : 0;
        scored.push({ unit, matchedTerm, score: bestLen * 2 + gradeBonus });
      }
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 4);
  }

  function renderMathWordsSmartSuggestions() {
    if (!dom.mathWordsSmartBox || !dom.mathWordsSmartChips || !dom.mathWordsSmartLabel) return;
    const idx = Array.isArray(window.MATH_WORDS_INDEX) ? window.MATH_WORDS_INDEX : [];
    if (!idx.length) {
      dom.mathWordsSmartBox.classList.add('is-hidden');
      return;
    }

    const combinedText = `${state.promptConfig.confusedPart || ''} ${state.promptConfig.wantToKnow || ''}`.trim();
    const matches = findMatchingMathWordUnits(combinedText);

    let items = [];
    let isMatchedMode = false;
    if (matches.length > 0) {
      isMatchedMode = true;
      items = matches.map((m) => ({ unit: m.unit, term: m.matchedTerm, matched: true }));
      setUiText(dom.mathWordsSmartLabel, '✨ 偵測到關鍵數學詞！點一下直接玩對應互動動畫：');
    } else if (
      state.promptConfig.subject === 'math' ||
      (state.promptConfig.subject === 'auto' && state.promptConfig.grade !== 'highschool')
    ) {
      const starterIds = MATH_WORDS_STARTERS[state.promptConfig.grade] || MATH_WORDS_STARTERS.mid;
      items = starterIds
        .map((id) => idx[id])
        .filter(Boolean)
        .map((unit) => ({ unit, term: '', matched: false }));
      setUiText(dom.mathWordsSmartLabel, '📘 這個年級常卡關的數學詞圖解（點一下立刻看動畫）：');
    } else {
      dom.mathWordsSmartBox.classList.add('is-hidden');
      return;
    }

    dom.mathWordsSmartBox.classList.remove('is-hidden');
    dom.mathWordsSmartChips.innerHTML = '';
    items.forEach(({ unit, term, matched }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `math-words-smart-chip${matched ? ' is-matched' : ''}`;
      btn.dataset.mathUnitId = String(unit.id);
      if (term) btn.dataset.mathTerm = term;
      btn.title = unit.misconception
        ? `${unit.grade} 年級「${unit.title}」｜常見迷思：${unit.misconception}`
        : `${unit.grade} 年級「${unit.title}」`;

      const gradeTag = document.createElement('span');
      gradeTag.className = 'math-words-smart-chip-grade';
      gradeTag.textContent = `${unit.grade}年級`;
      const labelSpan = document.createElement('span');
      const chipText = isMatchedMode && term && term !== unit.title
        ? `${unit.title}・${term} ▶`
        : `${unit.title} ▶`;
      setUiText(labelSpan, chipText);

      btn.appendChild(gradeTag);
      btn.appendChild(labelSpan);
      btn.addEventListener('click', () => {
        openMathWordsDrawer({ unitId: unit.id, term: term || unit.title });
      });
      dom.mathWordsSmartChips.appendChild(btn);
    });
  }

  function applyMathWordFromIframe(payload) {
    if (!payload || !payload.title) return;
    state.promptConfig.linkedMathWord = {
      id: payload.id,
      grade: Number(payload.grade) || getDefaultMathWordsGrade(),
      title: String(payload.title),
      term: String(payload.term || payload.title),
      summary: String(payload.summary || ''),
      misconception: String(payload.misconception || ''),
      example: String(payload.example || ''),
    };

    const phrase = `我對國小 ${state.promptConfig.linkedMathWord.grade} 年級的「${state.promptConfig.linkedMathWord.title}」這個數學詞語還想更清楚了解。`;
    const cur = (state.promptConfig.confusedPart || '').trim();
    if (!cur.includes(state.promptConfig.linkedMathWord.title)) {
      state.promptConfig.confusedPart = cur ? `${cur} ${phrase}` : phrase;
      if (dom.confusedPartInput) dom.confusedPartInput.value = state.promptConfig.confusedPart;
    }

    const kSet = new Set(state.promptConfig.knowledgeItems || []);
    kSet.add('prereq');
    kSet.add('warmup');
    state.promptConfig.knowledgeItems = Array.from(kSet);

    closeMathWordsDrawer();
    state.userEditedPrompt = false;
    syncPromptControlsToState();
    savePreferences();

    if (dom.linkedMathWordPill) {
      triggerStarBurst(dom.linkedMathWordPill, 'cobalt');
      try {
        dom.linkedMathWordPill.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } catch (_) {}
    }
    showToast(`✨ 已帶回「${state.promptConfig.linkedMathWord.title}」與迷思檢核點到 Gemini 提問！`);
  }

  function loadPreferences() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      Object.assign(state.promptConfig, saved);
      // 程式啟動／重新整理（reload）時，注音內定設定為關、目標 AI 內定為 Gemini
      state.promptConfig.zhuyinPrompt = false;
      state.promptConfig.aiTarget = 'gemini';
      if (!saved._canvasFixV1) {
        state.promptConfig.promptDensity = 'compact';
      }
    } catch (_) {
      // Ignore malformed storage
    }
  }

  async function copyPromptText() {
    const text = dom.promptPreview.value;
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      dom.promptPreview.select();
      document.execCommand('copy');
    }
    updateStepper(3);
    triggerStarBurst(dom.launchGeminiBtn || dom.copyPromptBtn, 'cobalt');
    hopMascot();
    playEncourageCue('cue_copied_prompt');
    showToast('已複製全科圖解動畫 Prompt！');
  }

  async function copyAndOpenAI(targetUrl, aiName) {
    await copyPromptText();
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
    if (aiName === 'Gemini') {
      showToast('已複製 Prompt 並開啟 Gemini！記得先點「+ → Canvas」再貼上圖片與 Prompt');
    } else {
      showToast(`已複製 Prompt 並開啟 ${aiName}！記得附上圖片再貼上送出`);
    }
  }

  // --------------------------------------------------------------------------
  // Event Wiring
  // --------------------------------------------------------------------------
  function bindEvents() {
    // All-Subject Selector & Quick Chips
    dom.subjectSelect.addEventListener('change', (e) => {
      setSubject(e.target.value, true);
    });

    dom.subjectChips.querySelectorAll('.subject-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        setSubject(chip.dataset.subject, true);
      });
    });

    // Upload & Camera triggers
    dom.pickFileBtn.addEventListener('click', () => dom.fileInput.click());
    dom.changePhotoBtn.addEventListener('click', () => dom.fileInput.click());
    dom.openCameraBtn.addEventListener('click', openCamera);

    dom.fileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) {
        handleFile(e.target.files[0]);
        e.target.value = '';
      }
    });

    dom.cameraCaptureInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) {
        handleFile(e.target.files[0]);
        e.target.value = '';
      }
    });

    // Drag & Drop on Upload Zone
    ['dragenter', 'dragover'].forEach((evt) => {
      dom.uploadZone.addEventListener(evt, (e) => {
        e.preventDefault();
        dom.uploadZone.classList.add('is-dragover');
      });
    });

    ['dragleave', 'drop'].forEach((evt) => {
      dom.uploadZone.addEventListener(evt, (e) => {
        e.preventDefault();
        dom.uploadZone.classList.remove('is-dragover');
      });
    });

    dom.uploadZone.addEventListener('drop', (e) => {
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) handleFile(file);
    });

    // Global Paste (Ctrl+V screenshot)
    window.addEventListener('paste', (e) => {
      const items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const blob = item.getAsFile();
          if (blob) {
            handleFile(blob);
            e.preventDefault();
          }
          break;
        }
      }
    });

    // Sample Problem Chips
    document.querySelectorAll('.sample-chip').forEach((btn) => {
      btn.addEventListener('click', () => generateSampleProblem(btn.dataset.sample));
    });

    // Camera Modal Controls
    dom.closeCameraBtn.addEventListener('click', closeCamera);
    dom.cameraModal.addEventListener('click', (e) => {
      if (e.target === dom.cameraModal) closeCamera();
    });
    dom.switchCameraBtn.addEventListener('click', () => {
      state.cameraFacing = state.cameraFacing === 'environment' ? 'user' : 'environment';
      startCameraStream();
    });
    dom.snapPhotoBtn.addEventListener('click', snapPhotoFromCamera);

    // Editor Toolbar
    dom.toolCrop.addEventListener('click', () => {
      setActiveTool(state.activeTool === 'crop' ? null : 'crop');
    });
    dom.toolHighlight.addEventListener('click', () => {
      setActiveTool(state.activeTool === 'highlight' ? null : 'highlight');
    });
    dom.toolMask.addEventListener('click', () => {
      setActiveTool(state.activeTool === 'mask' ? null : 'mask');
    });
    dom.toolRotateLeft.addEventListener('click', () => rotateCanvas90(-1));
    dom.toolRotateRight.addEventListener('click', () => rotateCanvas90(1));
    dom.undoBtn.addEventListener('click', undoLastAction);
    dom.resetImageBtn.addEventListener('click', resetToOriginal);

    // Crop Subbar & Interactions
    dom.applyCropBtn.addEventListener('click', applyCrop);
    dom.cancelCropBtn.addEventListener('click', () => setActiveTool(null));
    dom.cropBox.addEventListener('pointerdown', onCropPointerDown);

    // Drawing Subbar & Canvas Pointer Events
    dom.brushSizeInput.addEventListener('input', (e) => {
      state.brushSize = Number(e.target.value);
    });
    dom.finishDrawBtn.addEventListener('click', () => setActiveTool(null));

    dom.editorCanvas.addEventListener('pointerdown', onCanvasPointerDown);
    dom.editorCanvas.addEventListener('pointermove', onCanvasPointerMove);
    dom.editorCanvas.addEventListener('pointerup', onCanvasPointerUp);
    dom.editorCanvas.addEventListener('pointercancel', onCanvasPointerUp);

    // Clarity Filters
    dom.brightnessSlider.addEventListener('input', (e) => {
      state.filters.brightness = Number(e.target.value);
      dom.brightnessVal.textContent = `${state.filters.brightness}%`;
      renderComposite();
    });
    dom.contrastSlider.addEventListener('input', (e) => {
      state.filters.contrast = Number(e.target.value);
      dom.contrastVal.textContent = `${state.filters.contrast}%`;
      renderComposite();
    });
    dom.grayscaleSlider.addEventListener('input', (e) => {
      state.filters.grayscale = Number(e.target.value);
      dom.grayscaleVal.textContent = `${state.filters.grayscale}%`;
      renderComposite();
    });
    if (dom.fineAngleSlider) {
      dom.fineAngleSlider.addEventListener('input', (e) => {
        state.filters.fineAngle = Number(e.target.value);
        const sign = state.filters.fineAngle > 0 ? '+' : '';
        if (dom.fineAngleVal) dom.fineAngleVal.textContent = `${sign}${state.filters.fineAngle}°`;
        renderComposite();
      });
    }
    dom.examEnhanceBtn.addEventListener('click', applyExamEnhancePreset);
    dom.resetFiltersBtn.addEventListener('click', () => {
      resetFiltersState(true);
      showToast('已重設亮度、對比度與角度微調');
    });

    // Export & Mistake Notebook / Multi-Crop Buttons
    dom.downloadImageBtn.addEventListener('click', downloadEditedImage);
    dom.copyImageBtn.addEventListener('click', copyEditedImageToClipboard);
    if (dom.saveMistakeBtn) {
      dom.saveMistakeBtn.addEventListener('click', saveCurrentToNotebook);
    }
    if (dom.nextCropFromSheetBtn) {
      dom.nextCropFromSheetBtn.addEventListener('click', continueNextCropFromSheet);
    }

    // Simple Focus Mode Toggle
    if (dom.toggleSimpleModeBtn) {
      dom.toggleSimpleModeBtn.addEventListener('click', () => {
        applySimpleMode(!state.simpleMode, true);
      });
    }

    // Embedded Gemini 3.8 Flash TTS ("溫柔親切的大姊姊") Voice Guide Buttons & Owl Mascot
    if (dom.mascotOwlBtn) {
      dom.mascotOwlBtn.addEventListener('click', () => {
        hopMascot();
        if (dom.flowSpeakBtn) dom.flowSpeakBtn.click();
      });
    }
    if (dom.flowSpeakBtn) {
      dom.flowSpeakBtn.addEventListener('click', () => {
        const msg = STAGE_GUIDANCE[state.currentStage] || STAGE_GUIDANCE[1];
        playVoiceClip(`stage_${state.currentStage}`, {
          targetKey: 'flow',
          btnEl: dom.flowSpeakBtn,
          idleLabel: '🔊 大姊姊念給我聽',
          fallbackText: msg,
        });
      });
    }
    if (dom.welcomeVoiceBtn) {
      dom.welcomeVoiceBtn.addEventListener('click', () => {
        playVoiceClip('welcome', {
          targetKey: 'welcome',
          btnEl: dom.welcomeVoiceBtn,
          idleLabel: '🎧 歡迎導覽',
          fallbackText: '哈囉小朋友！歡迎來到國小全科圖解小幫手！先把不會的題目拍照或上傳，再點右邊的按鈕讓大姊姊陪你用圖形動畫一步一步學喔！',
        });
      });
    }
    if (dom.autoVoiceCueBtn) {
      dom.autoVoiceCueBtn.addEventListener('click', () => {
        applyAutoVoiceCues(!state.autoVoiceCues, true);
      });
    }
    if (dom.readSampleBtn) {
      dom.readSampleBtn.addEventListener('click', () => {
        if (!state.activeSampleKind) return;
        const fallbackMap = {
          low_math: '這是一題低年級數學範例題：小美有 15 顆草莓，分給同學 7 顆，請問還剩下幾顆草莓呢？',
          low_life: '這是一題低年級生活範例題：下雨天出門前，要記得準備雨傘或雨衣，還要小心走斑馬線喔！',
          math: '這是一題國小數學分數應用題：一盒披薩平均切成 8 片，小宇吃了 3 片，妹妹吃了 2 片，請問他們一共吃了幾分之幾盒？還剩下幾分之幾盒？',
          science: '這是一題國小自然實驗題：串聯兩顆電池與一顆燈泡，並聯兩顆電池與一顆燈泡，請問哪一種接法的燈泡比較亮？為什麼？',
          chinese: '這是一題國小國語閱讀修辭題：風兒輕輕拍著樹葉的肩膀，邀請它們一起跳舞，請問這句話運用了什麼修辭法？',
          english: '這是一題國小英語句型題：請選出正確的動詞填空，She blank to school every morning，選項有 go、goes 和 going。',
        };
        playVoiceClip(`sample_${state.activeSampleKind}`, {
          targetKey: 'sample',
          btnEl: dom.readSampleBtn,
          idleLabel: '🔊 聽大姊姊讀題',
          fallbackText: fallbackMap[state.activeSampleKind] || '',
        });
      });
    }

    // Unified inline big-sister voice guide buttons (tools, fields, Gemini Canvas guide, notebook)
    document.querySelectorAll('[data-voice-clip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const clipId = btn.dataset.voiceClip;
        if (!clipId) return;
        const idleLabel = btn.dataset.voiceLabel || btn.textContent.trim();
        playVoiceClip(clipId, {
          targetKey: `clip_${clipId}`,
          btnEl: btn,
          idleLabel,
        });
      });
    });

    // Prompt Generator Controls
    document.querySelectorAll('.choice-pill[data-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const group = btn.dataset.group;
        const val = btn.dataset.value;
        state.promptConfig[group] = val;
        if (group === 'grade' && val === 'low') {
          state.promptConfig.voiceReadAloud = true;
          state.promptConfig.zhuyinPrompt = true;
          if (!state.zhuyinUiEnabled) applyZhuyinUi(true, false);
          applySimpleMode(true, false);
          playEncourageCue('cue_simple_on');
          showToast('已為低年級自動開啟「🧸 簡易模式、ㄅㄆㄇ 課本注音、🔊 語音朗讀」');
        } else if (group === 'grade' && val !== 'low') {
          if (state.simpleMode) applySimpleMode(false, false);
          if (val === 'highschool') {
            showToast('已切換「高三(含)以下各科」：支援國小至高中全科題目與 108 課綱圖解動畫引導');
          }
        }
        state.userEditedPrompt = false;
        syncPromptControlsToState();
        savePreferences();
      });
    });

    if (dom.guidanceChips) {
      dom.guidanceChips.querySelectorAll('.choice-pill[data-guidance]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.promptConfig.guidance = btn.dataset.guidance;
          state.userEditedPrompt = false;
          syncPromptControlsToState();
          savePreferences();
        });
      });
    }

    if (dom.promptDensityToggle) {
      dom.promptDensityToggle.querySelectorAll('.density-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.promptConfig.promptDensity = btn.dataset.density;
          state.userEditedPrompt = false;
          syncPromptControlsToState();
          savePreferences();
          showToast(
            btn.dataset.density === 'compact'
              ? '已切換：⚡ 精簡高命中版（適合免費／輕量模型）'
              : '已切換：🛡️ 完整旗艦版（最詳盡動畫規範）'
          );
        });
      });
    }

    dom.topicSelect.addEventListener('change', (e) => {
      state.promptConfig.topic = e.target.value;
      state.userEditedPrompt = false;
      updatePromptOutput();
    });

    dom.guidanceSelect.addEventListener('change', (e) => {
      state.promptConfig.guidance = e.target.value;
      state.userEditedPrompt = false;
      syncPromptControlsToState();
      savePreferences();
    });

    dom.toggleInteractiveAnim.addEventListener('change', (e) => {
      state.promptConfig.interactiveAnim = e.target.checked;
      state.userEditedPrompt = false;
      updatePromptOutput();
      savePreferences();
    });

    dom.toggleNoSpoilerAnim.addEventListener('change', (e) => {
      state.promptConfig.noSpoilerAnim = e.target.checked;
      state.userEditedPrompt = false;
      updatePromptOutput();
      savePreferences();
    });

    dom.toggleBonusQuiz.addEventListener('change', (e) => {
      state.promptConfig.bonusQuiz = e.target.checked;
      state.userEditedPrompt = false;
      updatePromptOutput();
      savePreferences();
    });

    if (dom.toggleVoiceReadAloud) {
      dom.toggleVoiceReadAloud.addEventListener('change', (e) => {
        state.promptConfig.voiceReadAloud = e.target.checked;
        state.userEditedPrompt = false;
        updatePromptOutput();
        savePreferences();
      });
    }

    if (dom.toggleZhuyinPrompt) {
      dom.toggleZhuyinPrompt.addEventListener('change', (e) => {
        state.promptConfig.zhuyinPrompt = e.target.checked;
        state.userEditedPrompt = false;
        updatePromptOutput();
        savePreferences();
      });
    }

    dom.knowledgeChips.querySelectorAll('.knowledge-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const key = chip.dataset.knowledge;
        const current = new Set(state.promptConfig.knowledgeItems || []);
        if (current.has(key)) current.delete(key);
        else current.add(key);
        state.promptConfig.knowledgeItems = Array.from(current);
        state.userEditedPrompt = false;
        syncPromptControlsToState();
        savePreferences();
      });
    });

    if (dom.voiceConfusedBtn) {
      dom.voiceConfusedBtn.addEventListener('click', () => toggleVoiceInput('confused'));
    }
    if (dom.voiceWantBtn) {
      dom.voiceWantBtn.addEventListener('click', () => toggleVoiceInput('want'));
    }

    dom.confusedPartInput.addEventListener('input', (e) => {
      state.promptConfig.confusedPart = e.target.value;
      state.userEditedPrompt = false;
      renderSentenceHighlight();
      renderMathWordsSmartSuggestions();
      updatePromptOutput();
    });

    dom.wantToKnowInput.addEventListener('input', (e) => {
      state.promptConfig.wantToKnow = e.target.value;
      state.userEditedPrompt = false;
      renderMathWordsSmartSuggestions();
      updatePromptOutput();
    });

    if (dom.clearLinkedMathWordBtn) {
      dom.clearLinkedMathWordBtn.addEventListener('click', () => {
        state.promptConfig.linkedMathWord = null;
        renderLinkedMathWordPill();
        state.userEditedPrompt = false;
        updatePromptOutput();
        showToast('已移除已連結的數學詞語與迷思提醒');
      });
    }

    if (dom.clearInquiryBtn) {
      dom.clearInquiryBtn.addEventListener('click', () => {
        state.promptConfig.confusedPart = '';
        state.promptConfig.wantToKnow = '';
        state.promptConfig.linkedMathWord = null;
        dom.confusedPartInput.value = '';
        dom.wantToKnowInput.value = '';
        renderLinkedMathWordPill();
        renderSentenceHighlight();
        renderMathWordsSmartSuggestions();
        state.userEditedPrompt = false;
        updatePromptOutput();
        showToast('已清空「不懂處與想知道什麼」欄位');
      });
    }

    document.querySelectorAll('.quick-tag').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.target;
        const phrase = btn.dataset.phrase || '';
        const inputEl = target === 'want' ? dom.wantToKnowInput : dom.confusedPartInput;
        const propKey = target === 'want' ? 'wantToKnow' : 'confusedPart';
        const current = inputEl.value.trim();
        if (!current.includes(phrase)) {
          inputEl.value = current ? `${current} ${phrase}` : phrase;
        }
        state.promptConfig[propKey] = inputEl.value;
        state.userEditedPrompt = false;
        renderSentenceHighlight();
        renderMathWordsSmartSuggestions();
        updatePromptOutput();
      });
    });

    document.querySelectorAll('.sentence-demo-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sentence = btn.dataset.demoSentence || '';
        if (!sentence) return;
        dom.confusedPartInput.value = sentence;
        state.promptConfig.confusedPart = sentence;
        state.userEditedPrompt = false;
        renderSentenceHighlight();
        renderMathWordsSmartSuggestions();
        updatePromptOutput();
        showToast('🔍 已自動標出句中的數量、數學詞與陷阱詞！點高亮字可直接看動畫');
      });
    });

    // Mid-Session Rescue Quick-Copy Chips
    document.querySelectorAll('.rescue-chip').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const text = btn.dataset.rescue || '';
        if (!text) return;
        try {
          await navigator.clipboard.writeText(text);
        } catch (_) {
          const tmp = document.createElement('textarea');
          tmp.value = text;
          document.body.appendChild(tmp);
          tmp.select();
          document.execCommand('copy');
          document.body.removeChild(tmp);
        }
        showToast('🛟 已複製救火句！直接貼到 AI 對話框送出即可');
      });
    });

    if (dom.sharePresetBtn) {
      dom.sharePresetBtn.addEventListener('click', copyClassPresetLink);
    }

    dom.promptPreview.addEventListener('input', () => {
      state.userEditedPrompt = true;
      setUiText(dom.promptCharCount, `${dom.promptPreview.value.length} 字`);
    });

    // Prompt Copy & Launch Buttons
    dom.copyPromptBtn.addEventListener('click', copyPromptText);
    dom.launchGeminiBtn.addEventListener('click', () => {
      if (state.promptConfig.aiTarget !== 'gemini') {
        state.promptConfig.aiTarget = 'gemini';
        syncPromptControlsToState();
        savePreferences();
      }
      copyAndOpenAI('https://gemini.google.com/app', 'Gemini');
    });
    dom.launchChatgptBtn.addEventListener('click', () => {
      if (state.promptConfig.aiTarget !== 'chatgpt') {
        state.promptConfig.aiTarget = 'chatgpt';
        syncPromptControlsToState();
        savePreferences();
      }
      copyAndOpenAI('https://chatgpt.com/', 'ChatGPT');
    });

    // Interactive Operation Manual Modal
    const openManual = () => {
      if (dom.manualModal) dom.manualModal.classList.remove('is-hidden');
    };
    const closeManual = () => {
      stopSpeaking();
      if (dom.manualModal) dom.manualModal.classList.add('is-hidden');
    };

    if (dom.openManualBtn) dom.openManualBtn.addEventListener('click', openManual);
    if (dom.footerManualBtn) dom.footerManualBtn.addEventListener('click', openManual);
    if (dom.closeManualBtn) dom.closeManualBtn.addEventListener('click', closeManual);
    if (dom.closeManualFootBtn) dom.closeManualFootBtn.addEventListener('click', closeManual);
    if (dom.speakManualBtn && dom.manualModal) {
      dom.speakManualBtn.addEventListener('click', () => {
        const activeTabEl = dom.manualModal.querySelector('.manual-tab.is-active');
        const activeTab = (activeTabEl && activeTabEl.dataset.tab) || 'quick';
        const visiblePane = dom.manualModal.querySelector('.manual-pane:not(.is-hidden)');
        const txt = extractCleanText(visiblePane);
        playVoiceClip(`manual_${activeTab}`, {
          targetKey: 'manual',
          btnEl: dom.speakManualBtn,
          idleLabel: '🔊 朗讀本頁說明',
          fallbackText: txt,
        });
      });
    }
    if (dom.manualModal) {
      dom.manualModal.addEventListener('click', (e) => {
        if (e.target === dom.manualModal) closeManual();
      });

      dom.manualModal.querySelectorAll('.manual-tab').forEach((tabBtn) => {
        tabBtn.addEventListener('click', () => {
          stopSpeaking();
          const targetTab = tabBtn.dataset.tab;
          dom.manualModal.querySelectorAll('.manual-tab').forEach((t) => {
            const active = t.dataset.tab === targetTab;
            t.classList.toggle('is-active', active);
            t.setAttribute('aria-selected', String(active));
          });
          dom.manualModal.querySelectorAll('.manual-pane').forEach((pane) => {
            pane.classList.toggle('is-hidden', pane.dataset.pane !== targetTab);
          });
        });
      });
    }

    // Local Mistake Notebook Modal
    const openNotebook = () => {
      renderNotebook();
      if (dom.notebookModal) dom.notebookModal.classList.remove('is-hidden');
    };
    const closeNotebook = () => {
      stopSpeaking();
      if (dom.notebookModal) dom.notebookModal.classList.add('is-hidden');
    };

    if (dom.openNotebookBtn) dom.openNotebookBtn.addEventListener('click', openNotebook);
    if (dom.closeNotebookBtn) dom.closeNotebookBtn.addEventListener('click', closeNotebook);
    if (dom.closeNotebookFootBtn) dom.closeNotebookFootBtn.addEventListener('click', closeNotebook);
    if (dom.notebookModal) {
      dom.notebookModal.addEventListener('click', (e) => {
        if (e.target === dom.notebookModal) closeNotebook();
      });
    }
    if (dom.notebookFilters) {
      dom.notebookFilters.querySelectorAll('.nb-filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.nbFilter = btn.dataset.nbFilter || 'all';
          dom.notebookFilters.querySelectorAll('.nb-filter-btn').forEach((b) => {
            b.classList.toggle('is-active', b === btn);
          });
          renderNotebook();
        });
      });
    }
    if (dom.printMistakesBtn) {
      dom.printMistakesBtn.addEventListener('click', printMistakeReviewSheet);
    }

    // Math-Words (看懂數學的話 1-6 年級 72 單元互動詞典) Drawer & Bidirectional postMessage Bridge
    if (dom.openMathWordsBtn) {
      dom.openMathWordsBtn.addEventListener('click', () => openMathWordsDrawer());
    }
    if (dom.openMathWordsInlineBtn) {
      dom.openMathWordsInlineBtn.addEventListener('click', () => openMathWordsDrawer());
    }
    if (dom.openMathTwinsInlineBtn) {
      dom.openMathTwinsInlineBtn.addEventListener('click', () => {
        const g = state.promptConfig.grade;
        const band = g === 'low' || g === 'mid' || g === 'high' ? g : 'all';
        openMathTwinsDrawer({ band });
      });
    }
    if (dom.openMathWordsSmartMoreBtn) {
      dom.openMathWordsSmartMoreBtn.addEventListener('click', () => openMathWordsDrawer());
    }
    if (dom.toggleMathTwinsBtn) {
      dom.toggleMathTwinsBtn.addEventListener('click', () => {
        const isCurrentlyOpen = dom.mathWordsTwinsView && !dom.mathWordsTwinsView.classList.contains('is-hidden');
        if (isCurrentlyOpen) {
          if (!state.mathWordsFrameLoaded) {
            openMathWordsDrawer();
          } else {
            setMathWordsTwinsMode(false);
          }
        } else {
          setMathWordsTwinsMode(true, mathTwinsBand);
        }
      });
    }
    if (dom.backToMathWordsIframeBtn) {
      dom.backToMathWordsIframeBtn.addEventListener('click', () => {
        if (!state.mathWordsFrameLoaded) {
          openMathWordsDrawer();
        } else {
          setMathWordsTwinsMode(false);
        }
      });
    }
    if (dom.mathTwinsFilterGroup) {
      dom.mathTwinsFilterGroup.querySelectorAll('.twins-filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          renderMathTwinsGrid(btn.dataset.twinBand || 'all');
        });
      });
    }
    if (dom.closeMathWordsBtn) {
      dom.closeMathWordsBtn.addEventListener('click', closeMathWordsDrawer);
    }
    if (dom.mathWordsModal) {
      dom.mathWordsModal.addEventListener('click', (e) => {
        if (e.target === dom.mathWordsModal) closeMathWordsDrawer();
      });
    }
    window.addEventListener('message', (ev) => {
      const msg = ev && ev.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'MATH_WORDS_READY') {
        state.mathWordsFrameReady = true;
        if (state.mathWordsPendingSync && dom.mathWordsFrame && dom.mathWordsFrame.contentWindow) {
          try {
            dom.mathWordsFrame.contentWindow.postMessage(state.mathWordsPendingSync, '*');
          } catch (_) {}
          state.mathWordsPendingSync = null;
        }
      } else if (msg.type === 'MATH_WORDS_UNIT_CHANGED') {
        renderMathWordsLadder(Number.isInteger(msg.unitId) ? msg.unitId : -1);
      } else if (msg.type === 'MATH_WORDS_SEND_TO_TUTOR' && msg.payload) {
        applyMathWordFromIframe(msg.payload);
      }
    });

    if (dom.zhuyinToggleBtn) {
      dom.zhuyinToggleBtn.addEventListener('click', () => {
        applyZhuyinUi(!state.zhuyinUiEnabled, true);
      });
    }

    if (dom.themeSwitcher) {
      dom.themeSwitcher.querySelectorAll('.theme-btn').forEach((btn) => {
        btn.addEventListener('click', () => applyTheme(btn.dataset.themeVal, true));
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (dom.mathWordsModal && !dom.mathWordsModal.classList.contains('is-hidden')) closeMathWordsDrawer();
        if (dom.manualModal && !dom.manualModal.classList.contains('is-hidden')) closeManual();
        if (dom.notebookModal && !dom.notebookModal.classList.contains('is-hidden')) closeNotebook();
        if (dom.cameraModal && !dom.cameraModal.classList.contains('is-hidden')) closeCamera();
      }
    });
  }

  // --------------------------------------------------------------------------
  // Init
  // --------------------------------------------------------------------------
  loadTheme();
  loadZhuyinUi();
  loadSimpleMode();
  loadAutoVoiceCues();
  loadPreferences();
  applyUrlPresets();
  bindEvents();
  syncPromptControlsToState();
  updateActiveSubjectBadge(state.promptConfig.subject);
  updateStepper(1);
  applySimpleMode(state.simpleMode, false);
  applyAutoVoiceCues(state.autoVoiceCues, false);
  applyZhuyinUi(state.zhuyinUiEnabled, false);
  loadMistakes();
})();
