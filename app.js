/* ==========================================================================
   國中全科圖解小幫手 — All-Subject Image Editor & Visual Tutor Prompt Engine
   Pure client-side JavaScript (GitHub Pages ready, zero backend dependencies)
   支援國中 7–9 年級全科，並完整保留「高三(含)以下各科」國小至高中全學段模式
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'jh_all_subject_tutor_prefs_v1';
  const MAX_CANVAS_SIDE = 1600;
  const MAX_HISTORY = 15;

  // --------------------------------------------------------------------------
  // Junior High Subject Catalog (Taiwan 108 Curriculum, Grade 7–9 + K–12)
  // --------------------------------------------------------------------------
  const SUBJECT_CATALOG = {
    auto: {
      name: '全科（由 AI 自動判斷）',
      fileTag: '全科',
      roleLabel: '國中全科視覺化互動家教老師',
      visualToolkit: [
        '• 若辨識為【數學】：動態直角坐標與函數圖形、幾何輔助線與全等／相似平移旋轉、代數天平與面積拼塊（因式分解／乘法公式）、數列與機率樹狀圖。',
        '• 若辨識為【自然（生物／理化／地科）】：互動實驗模擬動畫（歐姆定律串並聯電路與電流粒子、力圖與牛頓運動軌跡、透鏡光路折射、化學反應粒子平衡與酸鹼中和、遺傳棋盤方格、板塊與日月蝕運行）。',
        '• 若辨識為【國文】：文言文／白話文關鍵句逐句高亮與語譯對照、修辭結構圖、論點脈絡心智圖與字音字形拆解動畫。',
        '• 若辨識為【英文】：長難句主詞／動詞／子句色塊拆解動畫、文法時態與被動語態時間軸、克漏字語意線索高亮與閱讀推論圖卡。',
        '• 若辨識為【社會（歷史／地理／公民）】：互動地圖與氣候洋流地形標註、朝代與世界史因果時間軸、公民法律流程與經濟供需曲線圖。',
        '• 若辨識為【資訊科技／綜合】：演算法步驟與流程圖視覺化、變數追蹤表、資料結構動態模擬與生活科技系統圖解。',
      ].join('\n'),
      topics: [
        { value: 'auto', label: 'AI 看圖自動判斷（推薦）' },
        { value: 'choice', label: '單選／題組選擇題（刪去法與線索比對）' },
        { value: 'fill', label: '計算／填空題（分步列式與化簡）' },
        { value: 'open', label: '會考素養／非選證明題（架構拆解）' },
      ],
    },
    math: {
      name: '數學',
      fileTag: '數學',
      roleLabel: '國中數學視覺化互動家教老師',
      visualToolkit:
        '請依題目選用最適合的國中數學動態圖解：等量公理天平與代數拼塊（乘法公式／因式分解）、動態直角坐標與一次／二次函數圖形、幾何輔助線與全等／相似／圓心角圓周角動態演示、或數列與機率統計圖表。',
      topics: [
        { value: 'auto', label: '由 AI 看圖自動判斷題型（推薦）' },
        { value: 'algebra', label: '方程式、不等式與多項式（天平與代數拼塊）' },
        { value: 'function', label: '直角坐標與線型／二次函數（動態坐標圖）' },
        { value: 'geometry', label: '三角形、四邊形、相似與圓（輔助線動態演示）' },
        { value: 'ratio', label: '比例、數列級數與機率統計（數線與樹狀圖）' },
        { value: 'cap', label: '會考素養與非選應用題（分步推理與列式）' },
      ],
    },
    chinese: {
      name: '國文',
      fileTag: '國文',
      roleLabel: '國中國文視覺化互動家教老師',
      visualToolkit:
        '請優先使用國文視覺圖解與動畫：文言文／白話文關鍵句與主詞省略逐句高亮對照、實詞虛詞詞性圖卡、修辭與句式結構拆解、文章論點與段旨心智圖、或古詩詞意境分鏡圖。',
      topics: [
        { value: 'auto', label: '由 AI 看圖自動判斷題型（推薦）' },
        { value: 'classical', label: '文言文與古詩詞賞析（逐句高亮語譯對照）' },
        { value: 'reading', label: '白話閱讀與會考長文（論點脈絡心智圖）' },
        { value: 'idiom', label: '字音字形、成語與修辭（對比圖卡動畫）' },
        { value: 'writing', label: '語法邏輯與作文構思（起承轉合架構圖）' },
      ],
    },
    english: {
      name: '英文',
      fileTag: '英文',
      roleLabel: '國中英文視覺化互動家教老師',
      visualToolkit:
        '請優先使用英文互動視覺教材：英文時態（現在完成式／過去進行式／被動語態）動態時間軸、主詞／動詞／受詞／關係子句色塊積木拆解動畫、克漏字上下文語意線索箭頭高亮，並附清楚中文觀念提示。',
      topics: [
        { value: 'auto', label: '由 AI 看圖自動判斷題型（推薦）' },
        { value: 'grammar', label: '時態、語態與子句文法（時間軸與結構積木）' },
        { value: 'cloze', label: '克漏字與單字片語（上下文線索高亮）' },
        { value: 'reading', label: '會考閱讀測驗與長難句（子句色塊拆解）' },
        { value: 'dialogue', label: '生活對話與圖表題（情境線索對照）' },
      ],
    },
    science: {
      name: '自然（生物／理化／地科）',
      fileTag: '自然',
      roleLabel: '國中自然（生物・理化・地科）視覺化互動家教老師',
      visualToolkit:
        '請優先使用互動科學實驗與原理模擬動畫：例如可調電阻與開關的串並聯電路電流粒子動畫、受力分析向量與 v-t / x-t 運動圖、凸凹透鏡光路成像、化學反應原子重排與莫耳數／酸鹼粒子模擬、遺傳棋盤方格或板塊／鋒面／月相軌道動畫！',
      topics: [
        { value: 'auto', label: '由 AI 看圖自動判斷題型（推薦）' },
        { value: 'physics', label: '理化－物理（力學、運動、光學、電與磁模擬）' },
        { value: 'chemistry', label: '理化－化學（粒子反應、莫耳濃度、酸鹼氧化還原）' },
        { value: 'biology', label: '生物（細胞構造、遺傳基因、生理系統與生態）' },
        { value: 'earth', label: '地球科學（板塊地震、天氣鋒面、天文日月蝕）' },
        { value: 'experiment', label: '實驗變因與圖表判讀（控制變因對照動畫）' },
      ],
    },
    social: {
      name: '社會（歷／地／公）',
      fileTag: '社會',
      roleLabel: '國中社會（歷史・地理・公民）視覺化互動家教老師',
      visualToolkit:
        '請優先使用社會科視覺圖解與動畫：互動地圖與氣候／洋流／地形／經緯度標註、台灣史／中國史／世界史動態因果時間軸、公民權責法律流程圖或經濟供需曲線與機會成本視覺圖表。',
      topics: [
        { value: 'auto', label: '由 AI 看圖自動判斷題型（推薦）' },
        { value: 'geography', label: '地理與地圖圖表判讀（氣候地形互動地圖）' },
        { value: 'history', label: '歷史事件與因果比較（動態歷史時間軸）' },
        { value: 'civics', label: '公民、法律與經濟（制度流程與供需曲線）' },
        { value: 'integrated', label: '會考跨科整合素養題（線索交叉比對圖）' },
      ],
    },
    life: {
      name: '資訊科技／綜合',
      fileTag: '資訊',
      roleLabel: '國中資訊科技與綜合領域視覺化互動老師',
      visualToolkit:
        '請優先使用演算法與邏輯流程動畫：程式變數追蹤表、條件判斷與迴圈執行步驟高亮、排序／搜尋演算法視覺化、二進位換算圖解或生活科技機構運作動畫。',
      topics: [
        { value: 'auto', label: '由 AI 看圖自動判斷題型（推薦）' },
        { value: 'coding', label: '程式設計與流程圖（變數與迴圈步驟追蹤）' },
        { value: 'algo', label: '演算法、資料表示與二進位（視覺化動畫）' },
        { value: 'tech', label: '生活科技、資訊安全與綜合素養（結構圖解）' },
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
    usedAuxLine: false,
    canvasZoom: 1,
    activeSituation: 'fresh',
    situationNote: '',
    cameraStream: null,
    cameraFacing: 'environment',
    recognition: null,
    voiceTarget: null,
    simpleMode: false,
    cropCount: 0,
    dualCropFirst: null,
    currentStage: 1,
    speakingTarget: null,
    activeAudio: null,
    autoVoiceCues: true,
    activeSampleKind: null,
    hsMathWordsFrameLoaded: false,
    hsMathWordsFrameReady: false,
    hsMathWordsPendingSync: null,
    mistakes: [],
    nbFilter: 'all',
    promptConfig: {
      subject: 'auto',
      aiTarget: 'gemini',
      grade: 'g8',
      hsTrack: 'mathA',
      hsMultiSelect: false,
      hsDomainCheck: true,
      hs3dLatex: true,
      topic: 'auto',
      guidance: 'strict',
      animMode: 'steplock',
      promptDensity: 'compact',
      interactiveAnim: true,
      noSpoilerAnim: true,
      bonusQuiz: true,
      voiceReadAloud: false,
      knowledgeItems: ['prereq', 'formula', 'glossary', 'warmup'],
      confusedPart: '',
      wantToKnow: '',
      linkedMathWord: null,
    },
    mathWordsFrameLoaded: false,
    mathWordsFrameReady: false,
    mathWordsPendingSync: null,
    jhMathWordsFrameLoaded: false,
    jhMathWordsFrameReady: false,
    jhMathWordsPendingSync: null,
    activeMathWordsTab: 'jh',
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
    toolAuxLine: document.getElementById('toolAuxLine'),
    toolMask: document.getElementById('toolMask'),
    toolRemoveRedInk: document.getElementById('toolRemoveRedInk'),
    canvasZoomBar: document.getElementById('canvasZoomBar'),
    canvasStage: document.getElementById('canvasStage'),
    canvasWrapper: document.getElementById('canvasWrapper'),
    toolRotateLeft: document.getElementById('toolRotateLeft'),
    toolRotateRight: document.getElementById('toolRotateRight'),
    undoBtn: document.getElementById('undoBtn'),
    resetImageBtn: document.getElementById('resetImageBtn'),

    cropSubbar: document.getElementById('cropSubbar'),
    cropSubbarTip: document.getElementById('cropSubbarTip'),
    dualCropBadge: document.getElementById('dualCropBadge'),
    dualCropLockBtn: document.getElementById('dualCropLockBtn'),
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
    sampleBandTabs: document.getElementById('sampleBandTabs'),
    sampleButtonsJh: document.getElementById('sampleButtonsJh'),
    sampleButtonsHs: document.getElementById('sampleButtonsHs'),
    hsMathPanel: document.getElementById('hsMathPanel'),
    hsTrackGroup: document.getElementById('hsTrackGroup'),
    toggleHsMultiSelect: document.getElementById('toggleHsMultiSelect'),
    toggleHsDomainCheck: document.getElementById('toggleHsDomainCheck'),
    toggleHs3dLatex: document.getElementById('toggleHs3dLatex'),
    examCountdownBar: document.getElementById('examCountdownBar'),
    examDaysBadge: document.getElementById('examDaysBadge'),
    examNameInput: document.getElementById('examNameInput'),
    examDateInput: document.getElementById('examDateInput'),
    saveExamDateBtn: document.getElementById('saveExamDateBtn'),
    notebookDueBadge: document.getElementById('notebookDueBadge'),
    hsMathWordsFrame: document.getElementById('hsMathWordsFrame'),
    mobileQuickCameraBtn: document.getElementById('mobileQuickCameraBtn'),
    mobileQuickGeminiBtn: document.getElementById('mobileQuickGeminiBtn'),
    guidanceSelect: document.getElementById('guidanceSelect'),
    guidanceChips: document.getElementById('guidanceChips'),
    toggleInteractiveAnim: document.getElementById('toggleInteractiveAnim'),
    toggleNoSpoilerAnim: document.getElementById('toggleNoSpoilerAnim'),
    toggleBonusQuiz: document.getElementById('toggleBonusQuiz'),
    toggleVoiceReadAloud: document.getElementById('toggleVoiceReadAloud'),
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
    mathWordsModeTabs: document.getElementById('mathWordsModeTabs'),
    mathWordsOpenNewTabLink: document.getElementById('mathWordsOpenNewTabLink'),
    mathWordsLadderBar: document.getElementById('mathWordsLadderBar'),
    mathWordsPrereqGroup: document.getElementById('mathWordsPrereqGroup'),
    mathWordsNextGroup: document.getElementById('mathWordsNextGroup'),
    mathWordsTwinsView: document.getElementById('mathWordsTwinsView'),
    mathTwinsFilterGroup: document.getElementById('mathTwinsFilterGroup'),
    backToMathWordsIframeBtn: document.getElementById('backToMathWordsIframeBtn'),
    mathTwinsGrid: document.getElementById('mathTwinsGrid'),
    mathWordsIframeWrap: document.getElementById('mathWordsIframeWrap'),
    jhMathWordsFrame: document.getElementById('jhMathWordsFrame'),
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

    themeSwitcher: document.getElementById('themeSwitcher'),
    themeCycleBtn: document.getElementById('themeCycleBtn'),
    themeDropdownWrap: document.getElementById('themeDropdownWrap'),
    dashDuePill: document.getElementById('dashDuePill'),
    dashMissionPill: document.getElementById('dashMissionPill'),
    dashCountdownPill: document.getElementById('dashCountdownPill'),
    mobileStepTabs: document.getElementById('mobileStepTabs'),
    jhSituationGrid: document.getElementById('jhSituationGrid'),
    mathSymbolBar: document.getElementById('mathSymbolBar'),
    togglePromptPreviewBtn: document.getElementById('togglePromptPreviewBtn'),
    promptOutputCard: document.getElementById('promptOutputCard'),
    geminiLaunchHud: document.getElementById('geminiLaunchHud'),
    closeGeminiHudBtn: document.getElementById('closeGeminiHudBtn'),
    hudCopyImgBtn: document.getElementById('hudCopyImgBtn'),
    hudDownloadImgBtn: document.getElementById('hudDownloadImgBtn'),
    hudDoneBtn: document.getElementById('hudDoneBtn'),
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

  const THEME_STORAGE_KEY = 'jh_tutor_color_theme_v1';
  const SIMPLE_STORAGE_KEY = 'jh_tutor_simple_mode_v1';
  const AUTO_CUE_STORAGE_KEY = 'jh_tutor_auto_voice_cues_v1';
  const NOTEBOOK_FALLBACK_KEY = 'jh_tutor_mistakes_fallback_v1';
  const EXAM_COUNTDOWN_KEY = 'jh_tutor_exam_countdown_v1';
  const SRS_INTERVALS_DAYS = [1, 3, 7, 14, 30];

  const HS_MATH_TOPICS = [
    { value: 'auto', label: '由 AI 看圖自動判斷高中數學題型（推薦）' },
    { value: 'hs_poly_log', label: '多項式、指對數與函數圖形（定義域與對稱）' },
    { value: 'hs_trig', label: '三角函數與測量（單位圓、正餘弦、波形疊合）' },
    { value: 'hs_vector_3d', label: '平面與空間向量、直線與平面（內積外積偽3D）' },
    { value: 'hs_prob_stat', label: '排列組合、條件機率貝氏與數據迴歸' },
    { value: 'hs_matrix_conic', label: '矩陣線性變換與圓錐曲線（焦點與面積縮放）' },
    { value: 'hs_calculus', label: '數列極限、導數切線、定積分與複數平面' },
  ];

  const HS_TRACK_PROFILES = {
    mathA: {
      label: '高中學測數 A（理工深度推導）',
      directive: '對齊 108 課綱高中數 A：重視嚴謹代數推導、三角函數疊合、平面與空間向量投影外積、矩陣變換與多表徵幾何轉換。',
    },
    mathB: {
      label: '高中學測數 B（生活應用與視覺）',
      directive: '對齊 108 課綱高中數 B：重視生活情境建模、週期波形直覺、經緯度球面與單點透視視覺化、條件機率與數據判讀。',
    },
    mathJia: {
      label: '高中分科選修數甲（微積分・複數・矩陣）',
      directive: '對齊 108 課綱選修數甲：重視極限夾擠、一階／二階導數切線與極值反曲點、黎曼和與定積分、複數平面旋轉（棣美弗）與空間線面關係。',
    },
    g10: {
      label: '高中一年級共同必修',
      directive: '對齊 108 課綱高一數學：重視實數絕對值幾何距離、多項式除法與三次函數對稱中心、指對數反函數鏡射、直線與圓及基礎排列機率。',
    },
  };

  // All 31 pre-generated Google Gemini 3.8 Flash TTS (Aoede, zh-TW, EBU R128 -16 LUFS) studio MP3 guides
  // (Zero runtime API key needed; regenerate anytime via scripts/generate_voices.mjs)
  const VOICE_CLIPS = {
    welcome: 'audio/welcome.mp3',
    stage_1: 'audio/stage_1.mp3',
    stage_2: 'audio/stage_2.mp3',
    stage_3: 'audio/stage_3.mp3',
    manual_quick: 'audio/manual_quick.mp3',
    manual_editor: 'audio/manual_editor.mp3',
    manual_anim: 'audio/manual_anim.mp3',
    manual_faq: 'audio/manual_faq.mp3',
    manual_full: 'audio/manual_full.mp3',
    sample_math_algebra: 'audio/sample_math_algebra.mp3',
    sample_math_geo: 'audio/sample_math_geo.mp3',
    sample_science_physics: 'audio/sample_science_physics.mp3',
    sample_science_bio: 'audio/sample_science_bio.mp3',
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

  const SAMPLE_VOICE_TEXTS = {
    math_algebra: '這是一題國中七年級數學二元一次聯立方程式應用題：園遊會販售珍奶每杯 45 元、鬆餅每份 35 元。全班一共買了 18 份，總共花了 710 元。請問珍奶買了幾杯？鬆餅買了幾份？',
    math_geo: '這是一題國中九年級數學相似三角形與畢氏定理題：在直角三角形 ABC 中，角 C 等於 90 度，線段 DE 平行於線段 BC，已知 AD 等於 6 公分、DB 等於 4 公分、BC 等於 15 公分，請問線段 DE 的長度是多少？如果 AC 等於 12 公分，斜邊 AB 的長度又是多少？',
    science_physics: '這是一題國中八年級理化歐姆定律與電路題：電池電壓為 12 伏特，兩電阻 R1 等於 4 歐姆、R2 等於 6 歐姆，分別接成甲圖串聯電路與乙圖並聯電路。請問甲、乙兩電路的總電阻分別是多少？流經電池的總電流比為多少？',
    science_bio: '這是一題國中七年級生物孟德爾遺傳題：豌豆高莖基因大 T 對矮莖基因小 t 為顯性。將兩株基因型皆為大 T 小 t 的高莖豌豆互相雜交，請用棋盤方格分析子代的基因型比例與高莖、矮莖的表現型比例。',
    chinese: '這是一題國中八年級國文文言文閱讀題：楚人有涉江者，其劍自舟中墜於水，遽契其舟，曰：是吾劍之所從墜。舟止，從其所契者入水求之。舟已行矣，而劍不行，求劍若此，不亦惑乎？請問文中「遽契其舟」的「契」字是什麼意思？這則寓言主要諷刺哪一種思考盲點？',
    english: '這是一題國中九年級英文會考文法模擬題：第一題，Kevin has lived in Taipei blank he was ten years old，選項有 A for、B since、C during、D until。第二題，The science book blank I borrowed from the library is very interesting，選項有 A who、B where、C which、D what。',
    hs_log: '這是一題高一數學指對數不等式題：求解以二分之一為底，真數為 x 平方減 3x 加 2 的對數，大於等於負一，並務必先檢核真數大於零的定義域條件。',
    hs_trig: '這是一題高二數 A 學測多選題：已知函數 f(x) 等於根號 3 倍 sin x 加上 cos x，判斷關於最大值、週期、對稱軸與極值點的五個選項何者正確。',
    hs_vec3d: '這是一題高二數 A 空間向量題：已知空間中點 P 坐標為 3, 2, 負 1，與平面 E 方程式 2x 減 y 加 2z 等於 5，求點 P 到平面 E 的距離與投影點 H 坐標。',
    hs_prob: '這是一題高中條件機率與貝氏定理題：某快篩試劑對確診者陽性率 95%，對健康者偽陽性率 5%，若族群盛行率為 2%，今一人篩檢呈陽性，請問其真正確診的條件機率約為何？',
  };

  const THEME_LABELS = {
    warm: '📘 學院藍白模式',
    mint: '🌿 護眼青瓷模式',
    dark: '🌙 深夜學霸深色模式',
    contrast: '👁️ 高對比清晰模式',
  };

  const editorCtx = dom.editorCanvas.getContext('2d');

  // --------------------------------------------------------------------------
  // Color Management: Eye-Care Theme Switcher & Live Flow Cues
  // --------------------------------------------------------------------------
  function applyTheme(themeKey, notify = false) {
    const valid = ['warm', 'mint', 'dark', 'contrast'].includes(themeKey) ? themeKey : 'warm';
    document.documentElement.dataset.theme = valid;
    const shortLabels = { warm: '📘 學院 ▾', mint: '🌿 護眼 ▾', dark: '🌙 深夜 ▾', contrast: '👁️ 高對比 ▾' };
    if (dom.themeCycleBtn) setUiText(dom.themeCycleBtn, shortLabels[valid] || '📘 學院 ▾');
    if (dom.themeSwitcher) {
      dom.themeSwitcher.querySelectorAll('.theme-btn').forEach((btn) => {
        const active = btn.dataset.themeVal === valid;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      dom.themeSwitcher.classList.add('is-hidden');
      if (dom.themeCycleBtn) dom.themeCycleBtn.setAttribute('aria-expanded', 'false');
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
  // UI Text Helper
  // --------------------------------------------------------------------------
  function setUiText(el, text) {
    if (!el) return;
    el.textContent = text;
  }

  // --------------------------------------------------------------------------
  // Upgrade 1: Simple Focus Mode & UI Read-Aloud TTS (zh-TW)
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
        state.simpleMode ? '⚙️ 展開進階設定' : '🎯 切換極簡模式'
      );
    }
    if (dom.simpleModeTitle) {
      setUiText(
        dom.simpleModeTitle,
        state.simpleMode ? '🎯 已開啟：極簡專注模式' : '🎯 極簡專注模式'
      );
    }
    if (dom.simpleModeDesc) {
      setUiText(
        dom.simpleModeDesc,
        state.simpleMode
          ? '已套用最佳防暴雷 Canvas 動畫與知識急救站設定，直接按上方「複製並前往 Gemini ↗」即可'
          : '收合進階設定，只留核心拍照與一鍵前往 Gemini 按鈕'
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
          ? '🎯 已切換極簡專注模式（進階選項已收合，隨時可展開）'
          : '⚙️ 已展開完整進階設定'
      );
      if (state.simpleMode) playEncourageCue('cue_simple_on');
    }
  }

  function loadSimpleMode() {
    try {
      const saved = localStorage.getItem(SIMPLE_STORAGE_KEY);
      // Default to collapsed advanced settings (clean 1-screen UX); user can expand anytime!
      state.simpleMode = saved === null ? true : saved === 'on';
    } catch (_) {
      state.simpleMode = true;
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
    if (state.promptConfig.grade === 'highschool' || state.promptConfig.grade === 'g9') return;
    dom.mascotOwlBtn.classList.remove('is-hop');
    void dom.mascotOwlBtn.offsetWidth;
    dom.mascotOwlBtn.classList.add('is-hop');
  }

  // Non-blocking GPU star/confetti micro-celebration (pointer-events: none, auto-cleans in 820ms)
  function triggerStarBurst(anchorEl, variant = 'gold') {
    if (state.promptConfig.grade === 'highschool' || state.promptConfig.grade === 'g9') return;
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
      setUiText(dom.flowSpeakBtn, '🔊 步驟語音導覽');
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
      setUiText(dom.readSampleBtn, '🔊 語音讀題');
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
      showToast('目前瀏覽器不支援中文語音朗讀，請直接閱讀畫面說明');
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
    1: '步驟 1（深海青）：請選擇科目（或保持 AI 自動判斷）並上傳／拍下題目圖片',
    2: '步驟 2（琥珀橘）：裁切題目或用白筆遮答案後，點橘色「下載整理好的題目圖」',
    3: '步驟 3（學院靛藍）：準備完成！點靛藍色內定按鈕「複製並前往 Gemini ↗」，貼上圖片與指令開始學習',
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
    const topicsList =
      state.promptConfig.grade === 'highschool' && subjectKey === 'math'
        ? HS_MATH_TOPICS
        : info.topics;
    dom.topicSelect.innerHTML = '';
    topicsList.forEach((opt) => {
      const el = document.createElement('option');
      el.value = opt.value;
      el.textContent = opt.label;
      dom.topicSelect.appendChild(el);
    });
    const hasMatch = keepTopic && topicsList.some((t) => t.value === keepTopic);
    state.promptConfig.topic = hasMatch ? keepTopic : 'auto';
    dom.topicSelect.value = state.promptConfig.topic;

    if (dom.topicChips) {
      dom.topicChips.innerHTML = '';
      topicsList.forEach((opt) => {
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
    if (dom.hsMathPanel) {
      dom.hsMathPanel.classList.toggle(
        'is-hidden',
        !(state.promptConfig.grade === 'highschool' && (subjectKey === 'auto' || subjectKey === 'math'))
      );
    }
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
      state.usedAuxLine = false;
      state.cropCount = 0;
      state.activeSampleKind = sampleKind;
      if (dom.nextCropBar) dom.nextCropBar.classList.add('is-hidden');
      if (dom.readSampleBtn) {
        const hasAudio = !!(sampleKind && (VOICE_CLIPS[`sample_${sampleKind}`] || SAMPLE_VOICE_TEXTS[sampleKind]));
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

  // Dynamically draw realistic Taiwanese Junior High (7-9) multi-subject exam worksheets
  function generateSampleProblem(kind) {
    const c = document.createElement('canvas');
    c.width = 960;
    c.height = 680;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#eef3fa';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(42, 36, c.width - 84, c.height - 72);
    ctx.strokeStyle = '#c9d6e8';
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 36, c.width - 84, c.height - 72);

    const drawLine = (text, x, y, fontSize, fontWeight, color) => {
      ctx.fillStyle = color;
      ctx.font = `${fontWeight} ${fontSize}px "Noto Sans TC", sans-serif`;
      ctx.fillText(text, x, y);
    };

    if (kind === 'math_algebra') {
      drawLine('國中七年級數學段考練習 — 二元一次聯立方程式應用', 74, 96, 24, '700', '#141f33');
      ctx.strokeStyle = '#d7e0ee';
      ctx.beginPath();
      ctx.moveTo(74, 118);
      ctx.lineTo(886, 118);
      ctx.stroke();

      drawLine('第 1 題（應用題）：', 74, 174, 23, '700', '#141f33');
      drawLine('校慶園遊會上，班級攤位販售「珍珠奶茶」每杯 45 元、「鬆餅」每份 35 元。', 92, 226, 20, '500', '#1e293b');
      drawLine('小宇幫社團一共購買了 18 份餐點，結帳時總共付了 710 元。', 92, 272, 20, '500', '#1e293b');

      // Neat visual summary table
      ctx.fillStyle = '#f3f6fb';
      ctx.fillRect(110, 312, 740, 126);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(110, 312, 740, 126);
      ctx.beginPath();
      ctx.moveTo(110, 354); ctx.lineTo(850, 354);
      ctx.moveTo(110, 396); ctx.lineTo(850, 396);
      ctx.moveTo(330, 312); ctx.lineTo(330, 438);
      ctx.moveTo(580, 312); ctx.lineTo(580, 438);
      ctx.stroke();

      drawLine('品項', 190, 340, 19, '700', '#3b4cc0');
      drawLine('單價（元）', 405, 340, 19, '700', '#3b4cc0');
      drawLine('購買數量（份）', 645, 340, 19, '700', '#3b4cc0');

      drawLine('珍珠奶茶', 175, 382, 19, '500', '#1e293b');
      drawLine('45 元 / 杯', 408, 382, 19, '500', '#1e293b');
      drawLine('x 杯', 690, 382, 19, '700', '#c86b0d');

      drawLine('格子鬆餅', 175, 424, 19, '500', '#1e293b');
      drawLine('35 元 / 份', 408, 424, 19, '500', '#1e293b');
      drawLine('y 份', 690, 424, 19, '700', '#c86b0d');

      drawLine('(1) 請依題意列出 x 與 y 的二元一次聯立方程式。', 92, 496, 21, '600', '#141f33');
      drawLine('(2) 請問小宇分別買了幾杯珍珠奶茶與幾份鬆餅？', 92, 548, 21, '600', '#141f33');
      drawLine('（旁邊題目：第 2 題　解聯立方程式 2x + 3y = 13，x - y = 1）', 74, 608, 17, '400', '#7c8ba1');

      state.promptConfig.grade = 'g7';
      state.promptConfig.subject = 'math';
      loadImageFromSource(c.toDataURL('image/png'), '國一數學範例：二元一次聯立應用', 'math_algebra');
    } else if (kind === 'math_geo') {
      drawLine('國中九年級數學會考練習 — 相似三角形與畢氏定理', 74, 96, 24, '700', '#141f33');
      ctx.strokeStyle = '#d7e0ee';
      ctx.beginPath();
      ctx.moveTo(74, 118);
      ctx.lineTo(886, 118);
      ctx.stroke();

      drawLine('如右圖，在直角 △ABC 中，∠C = 90°，', 74, 180, 21, '500', '#1e293b');
      drawLine('已知 DE // BC，且 AD = 6 cm、DB = 4 cm、', 74, 230, 21, '500', '#1e293b');
      drawLine('BC = 15 cm、AC = 12 cm。', 74, 280, 21, '500', '#1e293b');

      drawLine('請問：', 74, 355, 22, '700', '#141f33');
      drawLine('(1) 線段 DE 的長度為多少公分？', 92, 412, 21, '600', '#141f33');
      drawLine('(2) △ADE 與 △ABC 的面積比為何？', 92, 468, 21, '600', '#141f33');
      drawLine('(3) 利用畢氏定理求斜邊 AB 的長度。', 92, 524, 21, '600', '#141f33');

      // Right triangle ABC with parallel line DE // BC
      const Ax = 620, Ay = 185;
      const Cx = 620, Cy = 495;
      const Bx = 860, By = 495;
      const t = 0.6; // AD / AB = 6 / 10
      const Ex = Cx, Ey = Ay + (Cy - Ay) * t;
      const Dx = Ax + (Bx - Ax) * t, Dy = Ay + (By - Ay) * t;

      ctx.fillStyle = '#eaeefc';
      ctx.beginPath();
      ctx.moveTo(Ax, Ay); ctx.lineTo(Dx, Dy); ctx.lineTo(Ex, Ey); ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#141f33';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(Ax, Ay); ctx.lineTo(Cx, Cy); ctx.lineTo(Bx, By); ctx.closePath();
      ctx.stroke();

      // Right angle symbol at C
      ctx.lineWidth = 2;
      ctx.strokeRect(Cx, Cy - 22, 22, 22);

      // Parallel segment DE
      ctx.strokeStyle = '#c86b0d';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(Ex, Ey); ctx.lineTo(Dx, Dy);
      ctx.stroke();

      // Labels
      ctx.fillStyle = '#141f33';
      ctx.font = '700 22px "Noto Sans TC", sans-serif';
      ctx.fillText('A', Ax - 10, Ay - 12);
      ctx.fillText('C', Cx - 24, Cy + 12);
      ctx.fillText('B', Bx + 10, By + 10);
      ctx.fillStyle = '#c86b0d';
      ctx.fillText('E', Ex - 24, Ey + 7);
      ctx.fillText('D', Dx + 10, Dy + 4);

      ctx.fillStyle = '#3b4cc0';
      ctx.font = '700 18px "Noto Sans TC", sans-serif';
      ctx.fillText('6', (Ax + Dx) / 2 + 12, (Ay + Dy) / 2 - 4);
      ctx.fillText('4', (Dx + Bx) / 2 + 12, (Dy + By) / 2 - 4);
      ctx.fillText('15 cm', (Cx + Bx) / 2 - 22, Cy + 30);
      ctx.fillText('12 cm', Cx - 66, (Ay + Cy) / 2 + 5);
      ctx.fillStyle = '#c86b0d';
      ctx.fillText('DE = ?', (Ex + Dx) / 2 - 26, Ey - 10);

      state.promptConfig.grade = 'g9';
      state.promptConfig.subject = 'math';
      loadImageFromSource(c.toDataURL('image/png'), '國三數學範例：相似形與畢氏定理', 'math_geo');
    } else if (kind === 'science_physics') {
      drawLine('國中八年級理化段考練習 — 歐姆定律與電阻串並聯', 74, 96, 24, '700', '#141f33');
      ctx.strokeStyle = '#d7e0ee';
      ctx.beginPath();
      ctx.moveTo(74, 118);
      ctx.lineTo(886, 118);
      ctx.stroke();

      drawLine('下圖為兩個電源電壓皆為 12V 的理想電路，電阻 R1 = 4Ω、R2 = 6Ω：', 74, 170, 20, '500', '#1e293b');

      // Circuit A: Series
      ctx.strokeStyle = '#141f33';
      ctx.lineWidth = 3;
      ctx.strokeRect(120, 225, 300, 155);
      // R1 & R2 boxes
      ctx.fillStyle = '#e0f3f8';
      ctx.fillRect(160, 209, 86, 32); ctx.strokeRect(160, 209, 86, 32);
      ctx.fillRect(290, 209, 86, 32); ctx.strokeRect(290, 209, 86, 32);
      // Battery
      ctx.fillStyle = '#fef1e1';
      ctx.fillRect(225, 364, 90, 32); ctx.strokeRect(225, 364, 90, 32);
      ctx.fillStyle = '#141f33';
      ctx.font = '700 17px "Noto Sans TC", sans-serif';
      ctx.fillText('R1=4Ω', 173, 231);
      ctx.fillText('R2=6Ω', 303, 231);
      ctx.fillText('12 V', 252, 386);
      drawLine('甲電路（串聯）', 202, 434, 19, '700', '#0e7490');

      // Circuit B: Parallel
      ctx.strokeStyle = '#141f33';
      ctx.lineWidth = 3;
      ctx.strokeRect(530, 218, 300, 168);
      ctx.beginPath(); ctx.moveTo(530, 294); ctx.lineTo(830, 294); ctx.stroke();
      ctx.fillStyle = '#e0f3f8';
      ctx.fillRect(635, 202, 90, 32); ctx.strokeRect(635, 202, 90, 32);
      ctx.fillRect(635, 278, 90, 32); ctx.strokeRect(635, 278, 90, 32);
      ctx.fillStyle = '#fef1e1';
      ctx.fillRect(635, 370, 90, 32); ctx.strokeRect(635, 370, 90, 32);
      ctx.fillStyle = '#141f33';
      ctx.font = '700 17px "Noto Sans TC", sans-serif';
      ctx.fillText('R1=4Ω', 650, 224);
      ctx.fillText('R2=6Ω', 650, 300);
      ctx.fillText('12 V', 662, 392);
      drawLine('乙電路（並聯）', 612, 434, 19, '700', '#3b4cc0');

      drawLine('請問：(1) 甲、乙兩電路的總電阻分別為多少歐姆（Ω）？', 74, 502, 21, '600', '#141f33');
      drawLine('　　　(2) 流經甲、乙電池的總電流比 I甲 : I乙 為何？', 74, 554, 21, '600', '#141f33');

      state.promptConfig.grade = 'g8';
      state.promptConfig.subject = 'science';
      loadImageFromSource(c.toDataURL('image/png'), '國二理化範例：歐姆定律串並聯', 'science_physics');
    } else if (kind === 'science_bio') {
      drawLine('國中七年級生物練習 — 孟德爾遺傳法則與棋盤方格', 74, 96, 24, '700', '#141f33');
      ctx.strokeStyle = '#d7e0ee';
      ctx.beginPath();
      ctx.moveTo(74, 118);
      ctx.lineTo(886, 118);
      ctx.stroke();

      drawLine('已知豌豆的高莖基因（T）對矮莖基因（t）為顯性。', 74, 174, 21, '500', '#1e293b');
      drawLine('今將兩株基因型皆為「Tt」的高莖豌豆互相雜交，如下方棋盤方格：', 74, 224, 21, '500', '#1e293b');

      // Punnett square diagram
      const gx = 290, gy = 264, cell = 76;
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 2.5;
      ctx.fillStyle = '#ecfdf5';
      ctx.fillRect(gx + cell, gy, cell * 2, cell);
      ctx.fillRect(gx, gy + cell, cell, cell * 2);
      ctx.strokeRect(gx, gy, cell * 3, cell * 3);
      for (let i = 1; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(gx + cell * i, gy); ctx.lineTo(gx + cell * i, gy + cell * 3);
        ctx.moveTo(gx, gy + cell * i); ctx.lineTo(gx + cell * 3, gy + cell * 3);
        ctx.stroke();
      }
      ctx.fillStyle = '#141f33';
      ctx.font = '700 22px "Noto Sans TC", sans-serif';
      ctx.fillText('配子', gx + 15, gy + 46);
      ctx.fillStyle = '#15803d';
      ctx.fillText('T', gx + cell + 30, gy + 46);
      ctx.fillText('t', gx + cell * 2 + 32, gy + 46);
      ctx.fillText('T', gx + 30, gy + cell + 46);
      ctx.fillText('t', gx + 32, gy + cell * 2 + 46);
      ctx.fillStyle = '#c86b0d';
      ctx.font = '700 26px "Noto Sans TC", sans-serif';
      ctx.fillText('?', gx + cell + 30, gy + cell + 48);
      ctx.fillText('?', gx + cell * 2 + 30, gy + cell + 48);
      ctx.fillText('?', gx + cell + 30, gy + cell * 2 + 48);
      ctx.fillText('?', gx + cell * 2 + 30, gy + cell * 2 + 48);

      drawLine('(1) 請推論子代的基因型種類與比例（TT : Tt : tt）。', 74, 540, 21, '600', '#141f33');
      drawLine('(2) 子代出現「矮莖豌豆」的機率為幾分之幾？', 74, 590, 21, '600', '#141f33');

      state.promptConfig.grade = 'g7';
      state.promptConfig.subject = 'science';
      loadImageFromSource(c.toDataURL('image/png'), '國一生物範例：孟德爾遺傳方格', 'science_bio');
    } else if (kind === 'chinese') {
      drawLine('國中八年級國文練習 — 文言文閱讀與寓言推論', 74, 96, 24, '700', '#141f33');
      ctx.strokeStyle = '#d7e0ee';
      ctx.beginPath();
      ctx.moveTo(74, 118);
      ctx.lineTo(886, 118);
      ctx.stroke();

      ctx.fillStyle = '#f8f9fc';
      ctx.fillRect(74, 140, 812, 186);
      ctx.strokeStyle = '#cbd5e1';
      ctx.strokeRect(74, 140, 812, 186);

      drawLine('楚人有涉江者，其劍自舟中墜於水，遽契其舟，曰：「是吾劍之所從墜。」', 94, 192, 20, '500', '#141f33');
      drawLine('舟止，從其所契者入水求之。舟已行矣，而劍不行，求劍若此，不亦惑乎？', 94, 248, 20, '500', '#141f33');
      drawLine('——《呂氏春秋・察今》', 630, 302, 18, '600', '#41516b');

      drawLine('（　）1. 文中「遽契其舟」的「契」字，意義最接近下列何者？', 74, 392, 21, '600', '#141f33');
      drawLine('(A) 簽訂契約　(B) 雕刻記號　(C) 緊緊抓住　(D) 停靠岸邊', 96, 448, 19, '500', '#1e293b');
      drawLine('2. 作者說「求劍若此，不亦惑乎？」運用了什麼修辭？又想提醒我們什麼道理？', 74, 524, 20, '600', '#141f33');

      state.promptConfig.grade = 'g8';
      state.promptConfig.subject = 'chinese';
      loadImageFromSource(c.toDataURL('image/png'), '國二國文範例：文言文閱讀與修辭', 'chinese');
    } else if (kind === 'hs_log') {
      drawLine('高中一年級數學 — 指對數不等式與定義域檢核', 74, 96, 25, '700', '#141f33');
      ctx.strokeStyle = '#d7e0ee';
      ctx.beginPath(); ctx.moveTo(74, 120); ctx.lineTo(886, 120); ctx.stroke();

      drawLine('試求滿足下列對數不等式的實數 x 範圍：', 74, 185, 22, '600', '#141f33');
      ctx.fillStyle = '#eef2ff';
      ctx.fillRect(96, 225, 760, 88);
      ctx.strokeStyle = '#3b4cc0';
      ctx.lineWidth = 2;
      ctx.strokeRect(96, 225, 760, 88);
      drawLine('log_(1/2) ( x² − 3x + 2 )  ≥  −1', 210, 280, 29, '700', '#1e3a8a');

      drawLine('提醒思考重點：', 74, 380, 21, '700', '#b45309');
      drawLine('(1) 真數 x² − 3x + 2 必須滿足什麼定義域限制？', 96, 430, 20, '500', '#1e293b');
      drawLine('(2) 底數 1/2 介於 0 與 1 之間，去掉對數時不等號方向要怎麼變？', 96, 476, 20, '500', '#1e293b');
      drawLine('(3) 請畫出數線交集確認最終 x 範圍！', 96, 522, 20, '500', '#1e293b');

      state.promptConfig.grade = 'highschool';
      state.promptConfig.subject = 'math';
      state.promptConfig.hsTrack = 'g10';
      state.promptConfig.hsMultiSelect = false;
      state.promptConfig.hsDomainCheck = true;
      loadImageFromSource(c.toDataURL('image/png'), '高一數學範例：指對數不等式與定義域', 'hs_log');
    } else if (kind === 'hs_trig') {
      drawLine('高中學測數 A 多選模擬題 — 三角函數疊合與波形性質', 74, 96, 24, '700', '#141f33');
      ctx.strokeStyle = '#d7e0ee';
      ctx.beginPath(); ctx.moveTo(74, 120); ctx.lineTo(886, 120); ctx.stroke();

      drawLine('設實數函數 f(x) = √3 sin x + cos x，其中 0 ≤ x ≤ 2π。', 74, 178, 22, '600', '#141f33');
      drawLine('請選出下列所有正確的選項（多選題）：', 74, 222, 21, '600', '#3b4cc0');
      drawLine('(1) f(x) 的最大值為 √3 + 1。', 96, 282, 20, '500', '#1e293b');
      drawLine('(2) f(x) 可化簡為 2 sin(x + π/6)。', 96, 332, 20, '500', '#1e293b');
      drawLine('(3) f(x) 的最小正週期為 π。', 96, 382, 20, '500', '#1e293b');
      drawLine('(4) 當 x = π/3 時，f(x) 達到最大值。', 96, 432, 20, '500', '#1e293b');
      drawLine('(5) 方程式 f(x) = 1 在區間 [0, 2π] 內共有 2 個實根。', 96, 482, 20, '500', '#1e293b');

      state.promptConfig.grade = 'highschool';
      state.promptConfig.subject = 'math';
      state.promptConfig.hsTrack = 'mathA';
      state.promptConfig.hsMultiSelect = true;
      loadImageFromSource(c.toDataURL('image/png'), '高二數A多選範例：三角疊合與極值', 'hs_trig');
    } else if (kind === 'hs_vec3d') {
      drawLine('高中二下數 A — 空間向量、點到平面距離與投影點', 74, 96, 24, '700', '#141f33');
      ctx.strokeStyle = '#d7e0ee';
      ctx.beginPath(); ctx.moveTo(74, 120); ctx.lineTo(886, 120); ctx.stroke();

      drawLine('在空間坐標系中，已知點 P(3, 2, −1) 與平面 E：2x − y + 2z = 5。', 74, 180, 21, '600', '#141f33');
      drawLine('(1) 請寫出平面 E 的一個法向量 n，並求點 P 到平面 E 的距離 d(P, E)。', 74, 242, 20, '500', '#1e293b');
      drawLine('(2) 設點 H 為點 P 在平面 E 上的正射影點，求點 H 的坐標。', 74, 294, 20, '500', '#1e293b');
      drawLine('(3) 求點 P 關於平面 E 的對稱點 P\' 坐標。', 74, 346, 20, '500', '#1e293b');

      // Mini 3D plane sketch
      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(310, 520); ctx.lineTo(640, 520); ctx.lineTo(740, 445); ctx.lineTo(410, 445); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.arc(520, 395, 7, 0, Math.PI * 2); ctx.fill();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = '#dc2626';
      ctx.beginPath(); ctx.moveTo(520, 395); ctx.lineTo(520, 485); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#0e7490';
      ctx.beginPath(); ctx.arc(520, 485, 6, 0, Math.PI * 2); ctx.fill();
      drawLine('P(3, 2, −1)', 536, 400, 18, '700', '#dc2626');
      drawLine('H = ?', 536, 492, 18, '700', '#0e7490');
      drawLine('平面 E: 2x − y + 2z = 5', 340, 558, 18, '700', '#0369a1');

      state.promptConfig.grade = 'highschool';
      state.promptConfig.subject = 'math';
      state.promptConfig.hsTrack = 'mathA';
      state.promptConfig.hsMultiSelect = false;
      state.promptConfig.hs3dLatex = true;
      loadImageFromSource(c.toDataURL('image/png'), '高二數A範例：空間向量點到平面距離', 'hs_vec3d');
    } else if (kind === 'hs_prob') {
      drawLine('高中數學（數 A / 數 B 共通）— 條件機率與貝氏定理素養題', 74, 96, 23, '700', '#141f33');
      ctx.strokeStyle = '#d7e0ee';
      ctx.beginPath(); ctx.moveTo(74, 120); ctx.lineTo(886, 120); ctx.stroke();

      drawLine('某疾病在總人口中的盛行率為 2%。一種快速篩檢試劑的準確度如下：', 74, 184, 21, '600', '#141f33');
      drawLine('• 若受測者「確實患病」，篩檢結果呈陽性的機率為 95%。', 96, 240, 20, '500', '#1e293b');
      drawLine('• 若受測者「健康未患病」，篩檢卻誤判呈陽性（偽陽性）的機率為 5%。', 96, 290, 20, '500', '#1e293b');
      drawLine('今隨機抽檢一人，結果呈現「陽性反應」，請問：', 74, 366, 21, '600', '#3b4cc0');
      drawLine('(1) 請用樹狀圖或 10,000 人樣本空間面積圖，算出總共有多少人會呈陽性？', 96, 424, 20, '500', '#1e293b');
      drawLine('(2) 在篩檢呈陽性的條件下，此人「真正患病」的條件機率最接近多少百分比？', 96, 476, 20, '500', '#1e293b');

      state.promptConfig.grade = 'highschool';
      state.promptConfig.subject = 'math';
      state.promptConfig.hsTrack = 'mathB';
      state.promptConfig.hsMultiSelect = false;
      loadImageFromSource(c.toDataURL('image/png'), '高中數學範例：條件機率與貝氏定理', 'hs_prob');
    } else {
      ctx.fillStyle = '#141f33';
      ctx.font = 'bold 25px "Noto Sans TC", sans-serif';
      ctx.fillText('Junior High English (Grade 9) — Tense & Relative Clauses', 74, 96);
      ctx.strokeStyle = '#d7e0ee';
      ctx.beginPath();
      ctx.moveTo(74, 118);
      ctx.lineTo(886, 118);
      ctx.stroke();

      drawLine('Choose the Best Answer（會考文法精選）：', 74, 176, 22, '600', '#141f33');

      ctx.fillStyle = '#141f33';
      ctx.font = '500 24px "Noto Sans TC", sans-serif';
      ctx.fillText('1. Kevin has lived in Taipei ______ he was ten years old.', 96, 248);
      ctx.fillText('   (A) for     (B) since     (C) during     (D) until', 116, 298);

      ctx.fillText('2. The science book ______ I borrowed from the library', 96, 386);
      ctx.fillText('   is very interesting.', 128, 424);
      ctx.fillText('   (A) who     (B) where     (C) which      (D) what', 116, 474);

      drawLine('提示：觀察第 1 題的現在完成式時間子句，以及第 2 題的先行詞與動詞 borrowed', 96, 560, 18, '500', '#687891');

      state.promptConfig.grade = 'g9';
      state.promptConfig.subject = 'english';
      loadImageFromSource(c.toDataURL('image/png'), '國三英文範例：時態與關代句型', 'english');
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
    if (dom.toolAuxLine) dom.toolAuxLine.classList.toggle('is-active', tool === 'auxline');
    dom.toolMask.classList.toggle('is-active', tool === 'mask');

    dom.cropSubbar.classList.toggle('is-hidden', tool !== 'crop');
    dom.cropOverlay.classList.toggle('is-hidden', tool !== 'crop');

    const isDraw = tool === 'highlight' || tool === 'mask' || tool === 'auxline';
    dom.drawSubbar.classList.toggle('is-hidden', !isDraw);
    dom.drawSubbar.classList.toggle('is-highlight-tint', tool === 'highlight' || tool === 'auxline');
    dom.drawSubbar.classList.toggle('is-mask-tint', tool === 'mask');
    if (dom.toolDemoHighlight) dom.toolDemoHighlight.classList.toggle('is-hidden', tool !== 'highlight' && tool !== 'auxline');
    if (dom.toolDemoMask) dom.toolDemoMask.classList.toggle('is-hidden', tool !== 'mask');
    dom.editorCanvas.classList.toggle('cursor-draw', isDraw);

    if (tool === 'crop') {
      state.crop = { x: 0.08, y: 0.08, w: 0.84, h: 0.84 };
      renderCropBox();
    } else if (tool === 'highlight') {
      if (dom.drawToolVoiceBtn) dom.drawToolVoiceBtn.dataset.voiceClip = 'tool_highlight';
      setUiText(dom.drawTipText, '紅筆模式：在圖片上圈出想問的那一題或卡關處');
    } else if (tool === 'auxline') {
      setUiText(dom.drawTipText, '📐 幾何輔助線直尺筆：按住起點拖曳到終點，自動拉出筆直藍色虛線輔助線！');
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

  function resetDualCropUI() {
    state.dualCropFirst = null;
    if (dom.dualCropBadge) dom.dualCropBadge.classList.add('is-hidden');
    if (dom.cropSubbarTip) dom.cropSubbarTip.classList.remove('is-hidden');
    if (dom.dualCropLockBtn) setUiText(dom.dualCropLockBtn, '🧩 雙框拼圖（鎖定第 1 框）');
    if (dom.applyCropBtn) setUiText(dom.applyCropBtn, '確認裁切');
  }

  function lockDualCropBox1() {
    if (!state.hasImage) return;
    if (state.dualCropFirst) {
      resetDualCropUI();
      showToast('已取消第 1 框鎖定，恢復單框裁切');
      return;
    }
    const sx = Math.round(state.crop.x * baseCanvas.width);
    const sy = Math.round(state.crop.y * baseCanvas.height);
    const sw = Math.max(24, Math.round(state.crop.w * baseCanvas.width));
    const sh = Math.max(24, Math.round(state.crop.h * baseCanvas.height));
    state.dualCropFirst = { sx, sy, sw, sh };
    // Shift crop box slightly downward so user can immediately frame Box 2 (figure/table)
    state.crop = {
      x: state.crop.x,
      y: Math.min(0.55, state.crop.y + Math.min(0.32, state.crop.h)),
      w: state.crop.w,
      h: Math.min(state.crop.h, 0.4),
    };
    renderCropBox();
    if (dom.dualCropBadge) dom.dualCropBadge.classList.remove('is-hidden');
    if (dom.cropSubbarTip) dom.cropSubbarTip.classList.add('is-hidden');
    if (dom.dualCropLockBtn) setUiText(dom.dualCropLockBtn, '✕ 取消第 1 框');
    if (dom.applyCropBtn) setUiText(dom.applyCropBtn, '🧩 確認拼接兩框');
    showToast('🧩 已鎖定第 1 框（題幹）！現在請框選第 2 框（附圖／表格）再按「確認拼接兩框」');
  }

  function removeRedInkFromBase() {
    if (!state.hasImage) return;
    pushHistory();
    const w = baseCanvas.width;
    const h = baseCanvas.height;
    const imgData = baseCtx.getImageData(0, 0, w, h);
    const d = imgData.data;
    let cleaned = 0;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      // Detect red/magenta/orange pen markings while preserving dark black/gray printed ink
      const isRedPen = r > 128 && (r - g) > 38 && (r - b) > 34 && g < 175 && b < 175;
      if (isRedPen) {
        d[i] = 248;
        d[i + 1] = 249;
        d[i + 2] = 250;
        cleaned += 1;
      }
    }
    baseCtx.putImageData(imgData, 0, 0);
    renderComposite();
    showToast(
      cleaned > 40
        ? `✨ 已智慧濾除紅筆批改痕跡（共清除 ${cleaned.toLocaleString()} 個紅墨像素），可隨時按「復原」！`
        : '✨ 已掃描圖片（未偵測到明顯紅筆筆跡，若想保留原樣可按復原）'
    );
  }

  function applyCrop() {
    if (!state.hasImage) return;
    pushHistory();

    const sx = Math.round(state.crop.x * baseCanvas.width);
    const sy = Math.round(state.crop.y * baseCanvas.height);
    const sw = Math.max(24, Math.round(state.crop.w * baseCanvas.width));
    const sh = Math.max(24, Math.round(state.crop.h * baseCanvas.height));

    const first = state.dualCropFirst;
    if (first) {
      // Dual-Box Vertical Stitch: Box 1 (question text) on top + subtle divider + Box 2 (figure/diagram) below
      const pad = 16;
      const outW = Math.max(first.sw, sw);
      const outH = first.sh + pad + sh;
      const stitchLayer = (srcCanvas, isBase) => {
        const tmp = document.createElement('canvas');
        tmp.width = outW;
        tmp.height = outH;
        const tctx = tmp.getContext('2d');
        if (isBase) {
          tctx.fillStyle = '#ffffff';
          tctx.fillRect(0, 0, outW, outH);
        }
        tctx.drawImage(srcCanvas, first.sx, first.sy, first.sw, first.sh, Math.round((outW - first.sw) / 2), 0, first.sw, first.sh);
        if (isBase) {
          tctx.strokeStyle = '#cbd5e1';
          tctx.lineWidth = 2;
          tctx.setLineDash([8, 6]);
          tctx.beginPath();
          tctx.moveTo(16, first.sh + Math.round(pad / 2));
          tctx.lineTo(outW - 16, first.sh + Math.round(pad / 2));
          tctx.stroke();
          tctx.setLineDash([]);
        }
        tctx.drawImage(srcCanvas, sx, sy, sw, sh, Math.round((outW - sw) / 2), first.sh + pad, sw, sh);
        srcCanvas.width = outW;
        srcCanvas.height = outH;
        srcCanvas.getContext('2d').drawImage(tmp, 0, 0);
      };
      stitchLayer(baseCanvas, true);
      stitchLayer(overlayCanvas, false);
      resetDualCropUI();
    } else {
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
    }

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
    showToast(
      first
        ? `🧩 已完成雙框拼接裁切（題幹＋附圖合為一張）！`
        : `已完成第 ${state.cropCount} 題裁切！下載或存進錯題本後，可一鍵繼續裁下一題`
    );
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
  let auxStartPt = null;
  let auxSnapshot = null;

  function applyCanvasZoom(zoomFactor) {
    const z = [1, 1.5, 2].includes(Number(zoomFactor)) ? Number(zoomFactor) : 1;
    state.canvasZoom = z;
    if (dom.canvasWrapper) {
      dom.canvasWrapper.style.width = z === 1 ? '' : `${Math.round(z * 100)}%`;
    }
    if (dom.canvasStage) {
      dom.canvasStage.classList.toggle('is-zoomed', z > 1);
    }
    if (dom.canvasZoomBar) {
      dom.canvasZoomBar.querySelectorAll('.canvas-zoom-btn').forEach((b) => {
        b.classList.toggle('is-active', Number(b.dataset.zoom) === z);
      });
    }
  }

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
    if (state.activeTool !== 'highlight' && state.activeTool !== 'mask' && state.activeTool !== 'auxline') return;
    e.preventDefault();
    pushHistory();
    isDrawing = true;
    const pt = getCanvasPoint(e);
    lastDrawPt = pt;

    if (state.activeTool === 'auxline') {
      auxStartPt = pt;
      auxSnapshot = overlayCtx.getImageData(0, 0, overlayCanvas.width, overlayCanvas.height);
      state.usedAuxLine = true;
      dom.editorCanvas.setPointerCapture(e.pointerId);
      return;
    }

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

    if (state.activeTool === 'auxline' && auxStartPt && auxSnapshot) {
      overlayCtx.putImageData(auxSnapshot, 0, 0);
      let ex = pt.x;
      let ey = pt.y;
      const dx = ex - auxStartPt.x;
      const dy = ey - auxStartPt.y;
      if (Math.abs(dx) > 20 && Math.abs(dy / dx) < 0.07) ey = auxStartPt.y;
      else if (Math.abs(dy) > 20 && Math.abs(dx / dy) < 0.07) ex = auxStartPt.x;

      overlayCtx.save();
      overlayCtx.strokeStyle = '#1d4ed8';
      overlayCtx.lineWidth = Math.max(3, state.brushSize * pt.scale * 0.28);
      overlayCtx.lineCap = 'round';
      overlayCtx.setLineDash([Math.max(10, 12 * pt.scale), Math.max(6, 7 * pt.scale)]);
      overlayCtx.beginPath();
      overlayCtx.moveTo(auxStartPt.x, auxStartPt.y);
      overlayCtx.lineTo(ex, ey);
      overlayCtx.stroke();
      overlayCtx.setLineDash([]);
      overlayCtx.fillStyle = '#1d4ed8';
      overlayCtx.beginPath(); overlayCtx.arc(auxStartPt.x, auxStartPt.y, 4 * pt.scale, 0, Math.PI * 2); overlayCtx.fill();
      overlayCtx.beginPath(); overlayCtx.arc(ex, ey, 4 * pt.scale, 0, Math.PI * 2); overlayCtx.fill();
      overlayCtx.restore();
      renderComposite();
      return;
    }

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
    auxStartPt = null;
    auxSnapshot = null;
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
    const levelPrefix = state.promptConfig.grade === 'highschool' ? '高三以下' : '國中';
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
      g7: {
        label: '台灣國中一年級（七年級）',
        tone: '語氣像親切清楚的學長姐家教，重視國小到國中的觀念銜接，先把抽象符號與文字條件轉成直覺圖形動畫，再一步步引導思考。',
      },
      g8: {
        label: '台灣國中二年級（八年級）',
        tone: '語氣有條理且耐心十足，對齊台灣國中 108 課綱用語，擅長拆解理化實驗變因、代數幾何結構、文言文脈絡與英文時態邏輯。',
      },
      g9: {
        label: '台灣國中三年級（九年級・會考衝刺）',
        tone: '語氣像精準高效的會考學習教練，重視跨章節觀念串聯、素養圖表線索判讀與關鍵破題思維，先畫動態圖解再引導推論。',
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

    const g = gradeProfiles[cfg.grade] || gradeProfiles.g8;
    const effectiveRoleLabel = isHighSchool
      ? subj.roleLabel.replace(/^國中/, '')
      : subj.roleLabel;
    const curriculumLabel = isHighSchool ? '台灣 108 課綱（國小／國中／高中）習慣用語' : '台灣國中 108 課綱習慣用語';
    const highSchoolVisualToolkit = [
      '• 若辨識為【數學（國小至高三）】：動態函數座標圖、幾何輔助線與平移旋轉、三角單位圓、向量合成、數列／機率樹狀圖或動態線段圖。',
      '• 若辨識為【自然（物理／化學／生物／地科）】：互動受力向量與運動軌跡、電路與光學折射模擬、化學反應粒子碰撞與平衡、生物構造／遺傳步驟或地科板塊星體運行。',
      '• 若辨識為【國語／國文】：文言文／白話文關鍵句逐句高亮對照、修辭結構圖、文章脈絡心智圖與字形詞義拆解動畫。',
      '• 若辨識為【英語／英文】：長難句主詞／動詞／子句色塊拆解動畫、文法時態時間軸、克漏字語意線索高亮與情境圖卡。',
      '• 若辨識為【社會（地理／歷史／公民）】：互動地圖與氣候洋流標註、歷史因果時間軸、公民／經濟供需曲線與流程圖。',
      '• 若辨識為【生活／資訊／綜合】：演算法步驟視覺化、生活情境流程圖與互動分類對照卡片。',
    ].join('\n');
    const activeVisualToolkit = isHighSchool && cfg.subject === 'auto' ? highSchoolVisualToolkit : subj.visualToolkit;
    const activeTopicsPool = isHighSchool && cfg.subject === 'math' ? HS_MATH_TOPICS : subj.topics;
    const selectedTopicObj = activeTopicsPool.find((t) => t.value === cfg.topic);
    const isDiagnoseMode = cfg.guidance === 'diagnose';
    const isHsMathActive = isHighSchool && (cfg.subject === 'math' || cfg.subject === 'auto');
    const hsTrackObj = HS_TRACK_PROFILES[cfg.hsTrack] || HS_TRACK_PROFILES.mathA;
    const topicHint =
      cfg.topic === 'auto'
        ? cfg.subject === 'auto'
          ? isHighSchool
            ? '請先仔細觀察圖片，自動辨識「學段程度（國小／國中／高中高三含以下）」、「科目（國語／國文、數學、英文、自然［物理／化學／生物／地科］、社會［地理／歷史／公民］、生活／資訊）」與「題型（選擇、多選、非選、填空、計算、證明、閱讀、實驗或圖表題）」，再套用該科最適合的視覺教學模型！'
            : '請先仔細觀察圖片，自動辨識「國中科目（國文／數學／英文／自然［生物・理化・地科］／社會［歷史・地理・公民］／資訊）」與「題型（選擇、題組、計算、非選證明、閱讀、實驗變因或圖表素養題）」，再套用該科最適合的視覺教學模型！'
          : `這題屬於${isHighSchool ? '高三（含）以下' : '國中'}「${subj.name}」，請先觀察圖片自動判斷學段難度與細部題型，挑選最適合的視覺動畫方式。`
        : `指定題型方向：${selectedTopicObj ? selectedTopicObj.label : '自動判斷'}（仍請以圖片實際內容為準）。`;

    const lines = [
      `你現在是一位非常有耐心、擅長視覺化教學的「${g.label} ${effectiveRoleLabel}」（請全程使用繁體中文與${curriculumLabel}）。`,
      '我已經將題目的影像圖片附在這次對話中，請你先看圖辨識科目、題型與題目內容，再用「免費互動圖形與動畫」一步一步引導我自己想通並答出答案！',
      '',
      '【最重要的教學鐵律：絕對不能一次給答案！】',
      '1. 嚴格禁止在對話文字、圖形或動畫裡提前洩漏最終答案、正確選項、完整算式或全部解析。',
      isDiagnoseMode
        ? '2. 【🩺 手寫算式找錯診斷模式（極重要！）】圖片中包含我已經寫到一半的手寫算式或過程。請你先逐行辨識我的作法，**在 Canvas 用紅框只標出「第一個出錯的步驟或觀念漏洞」並用圖形解釋為什麼那一步不成立**，接著引導我自己修正那一步；**絕不從頭重講廢話，也絕對不可直接寫出後面正確算式與最終答案！**'
        : isStepLock
          ? (isHsMathActive && cfg.hsMultiSelect
              ? '2. 【✅ 學測多選題 5 選項逐一攻防模式】請在 Canvas 上方建立 `(1)(2)(3)(4)(5)` 五個獨立選項關卡徽章！針對每個選項先讓我點擊判斷「⭕ 正確／❌ 錯誤」，答對才解鎖該選項視覺驗證；若該選項為錯誤，**必須在圖形上直接動畫拉出一個「具體數字或幾何反例」**打破它，絕不一次揭曉五個選項答案！'
              : '2. 請採用「Canvas 關卡鎖定式（Step-by-Step）」互動網頁：未解鎖的關卡必須鎖定，只有當我在畫面中（或對話裡）答對本關互動確認題後，才解鎖下一關動畫！')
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
      return buildCompactPrompt(cfg, { ...subj, roleLabel: effectiveRoleLabel }, g, isStepLock, {
        isDiagnoseMode,
        isHsMathActive,
        hsTrackObj,
      });
    }

    if (isHsMathActive) {
      lines.push('', `【🏛️ 高中數學 108 課綱專屬引擎：${hsTrackObj.label}】`, `- ${hsTrackObj.directive}`);
      if (cfg.hsDomainCheck) {
        lines.push('- 🚧 **強制第 1 關「定義域與分類討論掃雷」**：解題前必先讓學生檢核本題隱藏的前提條件（如對數真數>0、底數>0且≠1、分母≠0、根號內≥0、二次項係數 a=0 討論、sin/cos 範圍 [-1,1] 或空間歪斜/平行特例），掃雷通過再進推導！');
      }
      if (cfg.hsMultiSelect) {
        lines.push('- ✅ **學測多選題 5 選項逐一攻防**：Canvas 改採 `(1)(2)(3)(4)(5)` 五個獨立選項檢核頁籤；每個錯誤選項都必須在圖形上拉出「具體反例」視覺打臉，讓學生徹底看穿特例陷阱！');
      }
      if (cfg.hs3dLatex) {
        lines.push('- 🧊 **偽 3D 空間互動＋參數滑桿＋零 CDN 教科書排版**：若為空間向量／直線平面／圓錐曲線題，請用純 `<canvas>` 實作滑鼠拖曳偽 3D 視角旋轉並附參數滑桿；所有數學算式不連外部 CDN，改用 HTML/CSS 橫線分式（`display:inline-flex;flex-direction:column`）、`<sup>`/`<sub>` 與標準 Unicode 數學符號（∫, ∑, √, θ, ∞, ≤, ≥）排出教科書級算式！');
      }
    }

    if (cfg.interactiveAnim) {
      lines.push(
        '• 必備互動控制項：每個步驟畫面都必須包含「▶ 播放步驟動畫」、「↻ 重播」、「💡 看圖形提示」三顆大按鈕，並設計可點擊動手操作的元件（如切開圖形、撥動電路開關、點擊高亮關鍵字、重組英文句型積木或點選地圖事件）！'
      );
    }

    if (cfg.voiceReadAloud) {
      lines.push(
        '• 🔊 中文語音朗讀按鈕（聽覺輔助）：請在 Canvas 每個步驟畫面加上一顆「🔊 念給我聽」按鈕，呼叫瀏覽器免費內建的 `window.speechSynthesis`（`lang = "zh-TW"`、`rate = 0.9`）朗讀該步驟題目與提示，並讓每個畫面的文字精簡好讀！'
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

    // Linked Math-Words (國中 36 ＋ 國小先修 72 單元) Term & 108-Curriculum Misconception Check
    const linkedMW = cfg.linkedMathWord;
    if (linkedMW && linkedMW.title) {
      const mwStageLabel = formatMathUnitGrade(linkedMW.grade);
      lines.push(
        '',
        '【📘 學生剛在「數學概念圖解」查閱的單元與 108 課綱迷思檢核（務必融入第 1 關圖解！）】',
        `- 剛查閱單元：${mwStageLabel}「${linkedMW.title}」${linkedMW.term && linkedMW.term !== linkedMW.title ? `（關鍵詞：${linkedMW.term}）` : ''}`,
        linkedMW.summary ? `- 核心觀念：${linkedMW.summary}` : '',
        linkedMW.misconception
          ? `- ⚠️ 必檢常見迷思：「${linkedMW.misconception}」→ 請在第 1 關先用簡單圖形動畫確認學生沒有掉進這個迷思陷阱，再銜接解開圖片中的原題（嚴禁暴雷原題答案）！`
          : '- 請在第 1 關先用圖形確認學生確實理解這個數學觀念，再引導解原題！'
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

  // Compact High-Adherence Prompt (~950 chars, optimized for Free Gemini Canvas guaranteed rendering)
  function buildCompactPrompt(cfg, subj, g, isStepLock, extra = {}) {
    const { isDiagnoseMode = false, isHsMathActive = false, hsTrackObj = HS_TRACK_PROFILES.mathA } = extra;
    const aiTool =
      cfg.aiTarget === 'gemini'
        ? '完整可執行的 ```html 單一 HTML 網頁程式碼（以 `<!DOCTYPE html>` 開頭、`</html>` 結尾，讓 Gemini Canvas 觸發互動預覽；嚴禁做成 Markdown 純文字文件，不連任何外部 CDN）'
        : cfg.aiTarget === 'chatgpt'
          ? '完整可執行的 ```html 單一 HTML 網頁（以 `<!DOCTYPE html>` 開頭，不連外部 CDN；若無法預覽改用 Python 圖解）'
          : '完整可執行的 ```html 單一 HTML 網頁（以 `<!DOCTYPE html>` 開頭、`</html>` 結尾，嚴禁 Markdown 純文字文件、不連外部 CDN）';

    const selectedKnowledge = (cfg.knowledgeItems || [])
      .filter((k) => KNOWLEDGE_CATALOG[k])
      .map((k) => KNOWLEDGE_CATALOG[k].title);

    const stepRule = isDiagnoseMode
      ? '【🩺 手寫找錯診斷】先讀懂圖片中我的手寫算式，只在 Canvas 用紅框標出「第一個出錯的步驟與原因」並引導我自己改，絕不重頭講也不直接給正解！'
      : isHsMathActive && cfg.hsMultiSelect
        ? '【✅ 學測多選 5 選項攻防】Canvas 上方做 (1)~(5) 五個獨立關卡，先讓我判對錯再解鎖視覺驗證，錯選項必拉出具體圖形反例！'
        : isStepLock
          ? '採 4 關卡鎖定（找線索→找方法→動手推理→動畫驗算），答對本關才解鎖下一關！'
          : '每回合只走 1 小步並更新圖形動畫，結尾問 1 個簡單問題停住等我回答！';

    const out = [
      `你是「${g.label} ${subj.roleLabel}」（繁體中文、${cfg.grade === 'highschool' ? '台灣 108 課綱' : '台灣國中 108 課綱'}用語）。`,
      '請看我上傳的圖片，自動辨識【科目、題型與題目】，用「免費互動圖形與動畫」一步步引導我自己解題！',
      '',
      '【Canvas 圖形必顯示 4 大鐵律（嚴防空口假裝與空白畫布！）】',
      `1. **務必真的輸出程式碼**：你必須在本次回覆中「實際寫出」${aiTool}（精簡完整 ≤230 行），**絕對禁止只口頭說「我已經在右邊準備好、請點 Preview」卻沒有輸出 HTML 程式碼！**`,
      '2. **首幀靜態 SVG 立即有圖**：第 1 關彩色圖解必須直接靜態寫在 `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 340" width="640" height="340" style="display:block;width:100%;max-width:640px;height:auto;min-height:260px;background:#fff;border-radius:12px;">` 標籤內（字體 ≥18px；藍＝已知、橘＝問號、綠＝答對），打開「預覽（Preview）」立刻看見彩色圖形！',
      '3. **嚴禁空白地雷**：絕對禁止用 `document.createElement("svg"/"rect"/"circle")` 建立 SVG（會隱形空白！）；動畫一律用靜態寫好的 `<svg>` 元件 ＋ CSS `@keyframes` ＋ JS 切換 class，附「▶ 播放」「↻ 重播」「💡 提示」按鈕。',
      '4. **嚴禁暴雷**：絕不可提前給最終答案、正確選項或完整算式；' + stepRule,
    ];

    if (isHsMathActive) {
      const hsBits = [`軌道：${hsTrackObj.label}`];
      if (cfg.hsDomainCheck) hsBits.push('第 1 關必先做「🚧 定義域與分類討論掃雷（真數>0、底數≠1、分母≠0、a=0）」');
      if (cfg.hs3dLatex) hsBits.push('空間幾何用 `<canvas>` 支援滑鼠偽 3D 旋轉＋參數滑桿；算式以零 CDN CSS 橫線分數與標準數學符號（√, ∫, θ, ≤）排版');
      out.push(`5. **🏛️ 高中數學強化**：${hsBits.join('；')}。`);
    }

    if (cfg.voiceReadAloud) {
      out.push('• 🔊 語音朗讀：每個畫面加「念給我聽」按鈕（免費 `window.speechSynthesis`, `zh-TW`），每段文字精簡好讀。');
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
        `【📘 先破迷思・再解題（學生剛查閱 ${formatMathUnitGrade(linkedMW.grade)}「${linkedMW.title}」）】`,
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
    if (state.usedAuxLine) out.push('- 📐 圖片中我有畫藍色虛線幾何輔助線，請先看我畫的輔助線方向是否正確並用動畫引導！');
    if (state.usedMask) out.push('- ⬜ 請忽略圖片中白色塗蓋區域。');
    if (state.situationNote) out.push(`- ⚡ 學生本次情境需求：${state.situationNote}`);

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
    document.documentElement.dataset.grade = cfg.grade || 'g8';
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

    // Sync High School Math Dedicated Engine Panel
    const showHsMathPanel = cfg.grade === 'highschool' && (cfg.subject === 'auto' || cfg.subject === 'math');
    if (dom.hsMathPanel) {
      dom.hsMathPanel.classList.toggle('is-hidden', !showHsMathPanel);
    }
    if (dom.hsTrackGroup) {
      dom.hsTrackGroup.querySelectorAll('.hs-track-pill').forEach((btn) => {
        const on = btn.dataset.hsTrack === (cfg.hsTrack || 'mathA');
        btn.classList.toggle('is-selected', on);
        btn.setAttribute('aria-pressed', String(on));
      });
    }
    if (dom.toggleHsMultiSelect) dom.toggleHsMultiSelect.checked = !!cfg.hsMultiSelect;
    if (dom.toggleHsDomainCheck) dom.toggleHsDomainCheck.checked = cfg.hsDomainCheck !== false;
    if (dom.toggleHs3dLatex) dom.toggleHs3dLatex.checked = cfg.hs3dLatex !== false;

    // Sync Sample Band (auto-switch to HS samples when selecting highschool)
    switchSampleBand(cfg.grade === 'highschool' ? 'hs' : 'jh');

    dom.confusedPartInput.value = cfg.confusedPart || '';
    dom.wantToKnowInput.value = cfg.wantToKnow || '';
    renderLinkedMathWordPill();
    renderSentenceHighlight();
    renderMathWordsSmartSuggestions();
    state.userEditedPrompt = false;
    updatePromptOutput();
  }

  function switchSampleBand(band) {
    const isHs = band === 'hs';
    if (dom.sampleButtonsJh) dom.sampleButtonsJh.classList.toggle('is-hidden', isHs);
    if (dom.sampleButtonsHs) dom.sampleButtonsHs.classList.toggle('is-hidden', !isHs);
    if (dom.sampleBandTabs) {
      dom.sampleBandTabs.querySelectorAll('.sample-band-tab').forEach((t) => {
        const on = t.dataset.sampleBand === (isHs ? 'hs' : 'jh');
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
      });
    }
  }

  function savePreferences() {
    try {
      const {
        subject,
        aiTarget,
        grade,
        hsTrack,
        hsMultiSelect,
        hsDomainCheck,
        hs3dLatex,
        guidance,
        animMode,
        promptDensity,
        interactiveAnim,
        noSpoilerAnim,
        bonusQuiz,
        voiceReadAloud,
        knowledgeItems,
      } = state.promptConfig;
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          subject,
          aiTarget,
          grade,
          hsTrack,
          hsMultiSelect,
          hsDomainCheck,
          hs3dLatex,
          guidance,
          animMode,
          promptDensity,
          interactiveAnim,
          noSpoilerAnim,
          bonusQuiz,
          voiceReadAloud,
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
    const gradeNames = {
      g7: '國一（七年級）',
      g8: '國二（八年級）',
      g9: '國三（九年級・會考）',
      highschool: '高三(含)以下各科',
    };
    if (grade && gradeNames[grade]) {
      state.promptConfig.grade = grade;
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

    if (applied.length > 0 || theme || style || mode || ai || simple !== null) {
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
      const req = window.indexedDB.open('jh_tutor_notebook_db', 1);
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

  function isMistakeDue(item) {
    if (!item || item.mastered) return false;
    const dueTs = item.nextReviewAt ? new Date(item.nextReviewAt).getTime() : new Date(item.createdAt || 0).getTime() + 86400000;
    return Date.now() >= dueTs;
  }

  function formatSrsStatus(item) {
    if (item.mastered) return '✅ 已完全精熟';
    const dueTs = item.nextReviewAt ? new Date(item.nextReviewAt).getTime() : new Date(item.createdAt || 0).getTime() + 86400000;
    const diffDays = Math.ceil((dueTs - Date.now()) / 86400000);
    const rev = Number(item.reviewCount) || 0;
    if (diffDays <= 0) return `🔥 今日待複習（第 ${rev + 1} 輪）`;
    return `📅 ${diffDays} 天後複習（已完成 ${rev} 輪）`;
  }

  function loadExamCountdown() {
    if (!dom.examDaysBadge) return;
    try {
      const saved = JSON.parse(localStorage.getItem(EXAM_COUNTDOWN_KEY) || 'null');
      if (saved && saved.date) {
        if (dom.examNameInput) dom.examNameInput.value = saved.name || '段考／會考';
        if (dom.examDateInput) dom.examDateInput.value = saved.date;
        const target = new Date(`${saved.date}T00:00:00`);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const days = Math.ceil((target.getTime() - today.getTime()) / 86400000);
        const label = saved.name || '目標考試';
        if (days > 0) setUiText(dom.examDaysBadge, `⏳ 距離「${label}」倒數 ${days} 天`);
        else if (days === 0) setUiText(dom.examDaysBadge, `🔥 今天就是「${label}」，加油！`);
        else setUiText(dom.examDaysBadge, `✨「${label}」已結束，可設定下次目標`);
        return;
      }
    } catch (_) {}
    setUiText(dom.examDaysBadge, '⏳ 設定段考／會考／學測倒數');
  }

  function saveExamCountdown() {
    const name = (dom.examNameInput && dom.examNameInput.value.trim()) || '段考／會考';
    const date = dom.examDateInput && dom.examDateInput.value;
    if (!date) {
      showToast('請先選擇考試日期！');
      return;
    }
    try {
      localStorage.setItem(EXAM_COUNTDOWN_KEY, JSON.stringify({ name, date }));
    } catch (_) {}
    loadExamCountdown();
    showToast(`⏳ 已設定「${name}」倒數計時！`);
  }

  async function copyVariantQuizPrompt(item) {
    const subjName = (SUBJECT_CATALOG[item.subject] || SUBJECT_CATALOG.auto).name;
    const gMap = { g7: '國一（七年級）', g8: '國二（八年級）', g9: '國三（九年級・會考）', highschool: '高中（108 課綱學測／分科）' };
    const gLabel = gMap[item.grade] || '國中';
    const mwPart = item.linkedMathWord && item.linkedMathWord.title
      ? `核心觀念：「${item.linkedMathWord.title}」（必檢迷思：${item.linkedMathWord.misconception || item.linkedMathWord.summary || '核心原理'}）`
      : '';
    const notePart = item.confusedPart || item.wantToKnow || '';
    const prompt = [
      `你是「台灣 ${gLabel} ${subjName} 互動家教老師」（繁體中文、108 課綱用語）。`,
      '我先前在錯題本收藏了一道卡關題，請針對同一核心觀念，**換全新數字與生活情境出 3 題「由淺入深的變式類題」**（基礎題 → 變化題 → 易錯陷阱題），幫我檢驗是否真正學會！',
      mwPart ? `- ${mwPart}` : '',
      notePart ? `- 我先前卡關的地方：${notePart}` : '',
      '',
      '【互動測驗規則（嚴禁一次給答案！）】',
      '1. 請務必開啟 Gemini Canvas 輸出完整自包含 `<!DOCTYPE html>` 單頁互動測驗（不連外部 CDN、靜態寫好 SVG 圖解），一次只顯示 1 題！',
      '2. 每題提供互動選項與「💡 圖形提示」按鈕；答錯時用圖形指出盲點讓我重試，答對才解鎖下一題！',
      '3. 3 題全過關後，用 1 句好記的口訣總結我的進步與考前避坑重點！',
    ].filter(Boolean).join('\n');

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(prompt);
      } else {
        const tmp = document.createElement('textarea');
        tmp.value = prompt;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        document.body.removeChild(tmp);
      }
      showToast('🎲 已複製「3 題變式類題練習」Prompt！貼到 Gemini（開 Canvas）即可檢驗實力！');
    } catch (_) {
      showToast('無法自動複製，請再試一次');
    }
  }

  function updateStudyDashboard() {
    const dueCount = state.mistakes.filter(isMistakeDue).length;
    if (dom.dashDuePill) {
      setUiText(dom.dashDuePill, `📅 待複習 ${dueCount} 題`);
      dom.dashDuePill.classList.toggle('is-alert', dueCount > 0);
    }
    if (dom.dashMissionPill) {
      let cleared = 0;
      try {
        const arr = JSON.parse(localStorage.getItem('jh_math_words_missions_v1') || '[]');
        if (Array.isArray(arr)) cleared = arr.length;
      } catch (_) {}
      setUiText(dom.dashMissionPill, `🎯 破關 ${cleared}/36`);
    }
    if (dom.dashCountdownPill) {
      try {
        const saved = JSON.parse(localStorage.getItem(EXAM_COUNTDOWN_KEY) || 'null');
        if (saved && saved.date) {
          const target = new Date(`${saved.date}T00:00:00`);
          const today = new Date(); today.setHours(0, 0, 0, 0);
          const days = Math.ceil((target.getTime() - today.getTime()) / 86400000);
          if (days >= 0) {
            setUiText(dom.dashCountdownPill, `⏳ 距${saved.name || '考試'} ${days}天`);
            dom.dashCountdownPill.classList.remove('is-hidden');
            return;
          }
        }
      } catch (_) {}
      dom.dashCountdownPill.classList.add('is-hidden');
    }
  }

  function updateNotebookBadge() {
    if (dom.notebookCountBadge) {
      dom.notebookCountBadge.textContent = String(state.mistakes.length);
    }
    const dueCount = state.mistakes.filter(isMistakeDue).length;
    if (dom.notebookDueBadge) {
      dom.notebookDueBadge.textContent = String(dueCount);
      dom.notebookDueBadge.classList.toggle('is-hidden', dueCount === 0);
    }
    updateStudyDashboard();
  }

  function getFilteredMistakes() {
    const f = state.nbFilter || 'all';
    if (f === 'all') return state.mistakes;
    if (f === 'due') return state.mistakes.filter(isMistakeDue);
    if (f === 'unmastered') return state.mistakes.filter((m) => !m.mastered);
    return state.mistakes.filter((m) => m.subject === f);
  }

  function getNotebookRank(total, mastered) {
    if (mastered >= 10) return '🏆 全科會考王者';
    if (mastered >= 5) return '🌟 解題達人';
    if (mastered >= 1 || total >= 3) return '⭐ 進階學習星';
    return '🌱 探索新手';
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

      const srsTag = document.createElement('span');
      srsTag.className = `nb-srs-tag${isMistakeDue(item) ? ' is-due' : ''}`;
      setUiText(srsTag, formatSrsStatus(item));
      body.appendChild(srsTag);

      if (item.linkedMathWord && item.linkedMathWord.title) {
        const mw = item.linkedMathWord;
        const mwTag = document.createElement('span');
        mwTag.className = 'nb-mathword-tag';
        setUiText(mwTag, `📘 ${formatMathUnitShortGrade(mw.grade)}・${mw.title}`);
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
        if (item.grade && ['g7', 'g8', 'g9', 'highschool'].includes(item.grade)) {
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

      if (!item.mastered) {
        const revBtn = document.createElement('button');
        revBtn.type = 'button';
        revBtn.className = 'btn btn-secondary';
        setUiText(revBtn, '📅 完成本輪複習');
        revBtn.addEventListener('click', async () => {
          const nextCount = (Number(item.reviewCount) || 0) + 1;
          const days = SRS_INTERVALS_DAYS[Math.min(nextCount, SRS_INTERVALS_DAYS.length - 1)];
          item.reviewCount = nextCount;
          item.nextReviewAt = new Date(Date.now() + days * 86400000).toISOString();
          await dbPutMistake(item);
          renderNotebook();
          showToast(`📅 太棒了！已完成第 ${nextCount} 輪複習，系統已排定 ${days} 天後再次提醒！`);
        });
        actions.appendChild(revBtn);
      }

      const variantBtn = document.createElement('button');
      variantBtn.type = 'button';
      variantBtn.className = 'btn btn-secondary nb-variant-btn';
      setUiText(variantBtn, '🎲 出 3 題變式類題');
      variantBtn.title = '一鍵複製變式類題 Prompt，讓 Gemini 換數字出 3 題檢驗是否真懂';
      variantBtn.addEventListener('click', () => copyVariantQuizPrompt(item));
      actions.appendChild(variantBtn);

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
      reviewCount: 0,
      nextReviewAt: new Date(now.getTime() + 86400000).toISOString(),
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
    const fmt = (s) => esc(s);

    const cardsHtml = list
      .map((item, idx) => {
        const subjName = (SUBJECT_CATALOG[item.subject] || SUBJECT_CATALOG.auto).name;
        const status = item.mastered ? '⭐ 已弄懂' : '📝 待複習';
        const note = item.confusedPart || item.wantToKnow || '請試著自己再算／回答一次，寫下解題想法！';
        const mwHtml =
          item.linkedMathWord && item.linkedMathWord.title
            ? `<div class="sheet-mw"><strong>${fmt(`📘 對應數學概念：${formatMathUnitGrade(item.linkedMathWord.grade)}「${item.linkedMathWord.title}」`)}</strong>${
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
<title>段考／會考前錯題複習單 — 國中全科圖解小幫手</title>
<style>
  body { font-family: "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif; color: #141f33; margin: 20px; line-height: 1.75; }
  .top { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #3b4cc0; padding-bottom: 10px; margin-bottom: 18px; }
  h1 { margin: 0; font-size: 20px; color: #3b4cc0; }
  .print-btn { padding: 8px 16px; border: none; border-radius: 999px; background: #3b4cc0; color: #fff; font-weight: 700; cursor: pointer; }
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
  // Unified Math Concept Center (國中 7–9 年級 36 單元 ＋ 國小 1–6 年級 72 單元先修)
  // --------------------------------------------------------------------------
  const MATH_WORDS_STARTERS = {
    g7: [100, 105, 106],        // 正負數與數線、一元一次不等式、二元一次聯立方程式
    g8: [112, 115, 116],        // 乘法公式、畢氏定理、因式分解十字交乘
    g9: [125, 127, 128],        // 相似三角形、圓心角圓周角、三角形三心
    highschool: [204, 211, 217], // 廣義角與單位圓、二階矩陣線性變換、導數與切線斜率
  };

  let activeMathUnitId = -1;
  let mathTwinsBand = 'jh';

  function getAllMathUnits() {
    const base = Array.isArray(window.ALL_MATH_WORDS_INDEX)
      ? window.ALL_MATH_WORDS_INDEX
      : (Array.isArray(window.MATH_WORDS_INDEX) ? window.MATH_WORDS_INDEX : []);
    const hs = Array.isArray(window.HS_MATH_WORDS_INDEX) ? window.HS_MATH_WORDS_INDEX : [];
    return hs.length && !base.some((u) => u.id >= 200) ? [...base, ...hs] : base;
  }

  function getMathUnitByIdSafe(id) {
    const num = Number(id);
    if (num >= 200 && Array.isArray(window.HS_MATH_WORDS_INDEX)) {
      return window.HS_MATH_WORDS_INDEX.find((u) => u.id === num) || null;
    }
    if (typeof window.getMathUnitById === 'function') return window.getMathUnitById(num);
    return getAllMathUnits().find((u) => u.id === num) || null;
  }

  function formatMathUnitGrade(g) {
    const n = Number(g);
    if (n >= 10) return `高中 ${n} 年級`;
    if (n >= 7) return `國中 ${n} 年級`;
    return `國小 ${n} 年級`;
  }

  function formatMathUnitShortGrade(g) {
    const n = Number(g);
    if (n === 10) return '高一';
    if (n === 11) return '高二';
    if (n === 12) return '高三';
    if (n === 7) return '國一';
    if (n === 8) return '國二';
    if (n === 9) return '國三';
    return `國小${n}年級`;
  }

  function getDefaultJhGradeNum() {
    const g = state.promptConfig.grade || 'g8';
    if (g === 'g7') return 7;
    if (g === 'g9') return 9;
    return 8;
  }

  function getDefaultMathWordsGrade() {
    const g = state.promptConfig.grade || 'g8';
    if (g === 'g7') return 5;
    return 6;
  }

  function getCurrentThemeKey() {
    const t = document.documentElement.dataset.theme || 'warm';
    return t === 'mint' || t === 'contrast' || t === 'dark' ? t : 'paper';
  }

  function syncHsMathWordsIframe(payload = {}) {
    if (!dom.hsMathWordsFrame || !state.hsMathWordsFrameLoaded) return;
    const msg = {
      type: 'HS_MATH_WORDS_SYNC',
      theme: getCurrentThemeKey(),
      ...payload,
    };
    if (!state.hsMathWordsFrameReady || !dom.hsMathWordsFrame.contentWindow) {
      state.hsMathWordsPendingSync = msg;
      return;
    }
    try {
      dom.hsMathWordsFrame.contentWindow.postMessage(msg, '*');
    } catch (_) {}
  }

  function syncJhMathWordsIframe(payload = {}) {
    if (!dom.jhMathWordsFrame || !state.jhMathWordsFrameLoaded) return;
    const msg = {
      type: 'JH_MATH_WORDS_SYNC',
      theme: getCurrentThemeKey(),
      ...payload,
    };
    if (!state.jhMathWordsFrameReady || !dom.jhMathWordsFrame.contentWindow) {
      state.jhMathWordsPendingSync = msg;
      return;
    }
    try {
      dom.jhMathWordsFrame.contentWindow.postMessage(msg, '*');
    } catch (_) {}
  }

  function syncMathWordsIframe(payload = {}) {
    // Keep Junior High, High School and Elementary iframes in sync for theme/stop commands
    if (payload.theme || payload.stop) {
      const th = payload.theme || getCurrentThemeKey();
      syncJhMathWordsIframe({ theme: th, stop: !!payload.stop });
      syncHsMathWordsIframe({ theme: th, stop: !!payload.stop });
    }
    if (!dom.mathWordsFrame || !state.mathWordsFrameLoaded) return;
    const msg = {
      type: 'MATH_WORDS_SYNC',
      theme: getCurrentThemeKey(),
      zhuyin: false,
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

  // #2: 1–9 Grade Cross-Stage Spiral Prerequisite Ladder Bar (auto-updated per active unit)
  function renderMathWordsLadder(unitId) {
    activeMathUnitId = Number.isInteger(unitId) ? unitId : -1;
    if (!dom.mathWordsLadderBar || !dom.mathWordsPrereqGroup || !dom.mathWordsNextGroup) return;
    const ladder = window.MATH_WORDS_LADDER || {};
    const entry = ladder[activeMathUnitId];
    const isTwinsOpen = state.activeMathWordsTab === 'twins';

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
      setUiText(lbl, activeMathUnitId >= 100 ? '⬅️ 霧煞煞先回顧先修基礎：' : '⬅️ 霧煞煞先回顧基礎：');
      dom.mathWordsPrereqGroup.appendChild(lbl);
      entry.prereqs.forEach((pid) => {
        const u = getMathUnitByIdSafe(pid);
        if (!u) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ladder-pill';
        btn.dataset.ladderUnitId = String(u.id);
        btn.title = `${formatMathUnitGrade(u.grade)}「${u.title}」：${u.summary || ''}`;
        setUiText(btn, `${formatMathUnitShortGrade(u.grade)}・${u.title}`);
        btn.addEventListener('click', () => openMathWordsDrawer({ unitId: u.id, term: u.title }));
        dom.mathWordsPrereqGroup.appendChild(btn);
      });
    }

    if (entry.next.length > 0) {
      const lbl = document.createElement('span');
      lbl.className = 'ladder-label';
      setUiText(lbl, activeMathUnitId < 100 ? '➡️ 學會後銜接進階／國中：' : '➡️ 學會後可挑戰：');
      dom.mathWordsNextGroup.appendChild(lbl);
      entry.next.forEach((nid) => {
        const u = getMathUnitByIdSafe(nid);
        if (!u) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ladder-pill is-next';
        btn.dataset.ladderUnitId = String(u.id);
        btn.title = `${formatMathUnitGrade(u.grade)}「${u.title}」：${u.summary || ''}`;
        setUiText(btn, `${formatMathUnitShortGrade(u.grade)}・${u.title}`);
        btn.addEventListener('click', () => openMathWordsDrawer({ unitId: u.id, term: u.title }));
        dom.mathWordsNextGroup.appendChild(btn);
      });
    }
  }

  // #1: 24 Pairs of Easily Confused Math Words Side-by-Side Comparison View (JH 12 + Elem 12)
  function renderMathTwinsGrid(band = 'jh', highlightTwinId = '') {
    if (!dom.mathTwinsGrid) return;
    const twins = Array.isArray(window.MATH_WORDS_TWINS) ? window.MATH_WORDS_TWINS : [];
    mathTwinsBand = band || 'jh';

    if (dom.mathTwinsFilterGroup) {
      dom.mathTwinsFilterGroup.querySelectorAll('.twins-filter-btn').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.twinBand === mathTwinsBand);
      });
    }

    const filtered = twins.filter((t) => {
      if (mathTwinsBand === 'all') return true;
      if (mathTwinsBand === 'jh') return ['g7', 'g8', 'g9'].includes(t.band);
      if (mathTwinsBand === 'elem') return ['low', 'mid', 'high'].includes(t.band);
      return t.band === mathTwinsBand;
    });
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
        const unit = getMathUnitByIdSafe(twin.left.unitId) || { id: twin.left.unitId, grade: getDefaultJhGradeNum() };
        applyMathWordFromIframe({
          id: twin.left.unitId,
          grade: unit.grade || getDefaultJhGradeNum(),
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

  function switchMathWordsTab(tab, { band = null, highlightTwinId = '' } = {}) {
    const valid = ['jh', 'hs', 'elem', 'twins'].includes(tab) ? tab : 'jh';
    state.activeMathWordsTab = valid;

    if (dom.mathWordsModeTabs) {
      dom.mathWordsModeTabs.querySelectorAll('.mw-mode-tab').forEach((btn) => {
        const on = btn.dataset.mwTab === valid;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-selected', String(on));
      });
    }

    const isTwins = valid === 'twins';
    if (dom.mathWordsTwinsView) dom.mathWordsTwinsView.classList.toggle('is-hidden', !isTwins);
    if (dom.mathWordsIframeWrap) dom.mathWordsIframeWrap.classList.toggle('is-hidden', isTwins);
    if (dom.jhMathWordsFrame) dom.jhMathWordsFrame.classList.toggle('is-hidden', valid !== 'jh');
    if (dom.hsMathWordsFrame) dom.hsMathWordsFrame.classList.toggle('is-hidden', valid !== 'hs');
    if (dom.mathWordsFrame) dom.mathWordsFrame.classList.toggle('is-hidden', valid !== 'elem');

    if (dom.mathWordsOpenNewTabLink) {
      dom.mathWordsOpenNewTabLink.href = valid === 'elem' ? 'math-words.html' : valid === 'hs' ? 'hs-math-words.html' : 'jh-math-words.html';
    }
    if (dom.toggleMathTwinsBtn) {
      dom.toggleMathTwinsBtn.classList.toggle('is-active', isTwins);
      dom.toggleMathTwinsBtn.setAttribute('aria-pressed', String(isTwins));
      setUiText(dom.toggleMathTwinsBtn, isTwins ? '📐 回到互動動畫' : '⚡ 24 對易混詞比一比');
    }

    if (isTwins) {
      syncMathWordsIframe({ stop: true });
      if (dom.mathWordsLadderBar) dom.mathWordsLadderBar.classList.add('is-hidden');
      const targetBand = band || (highlightTwinId ? 'all' : mathTwinsBand);
      renderMathTwinsGrid(targetBand, highlightTwinId);
    } else if (valid === 'hs') {
      syncJhMathWordsIframe({ stop: true });
      if (!state.hsMathWordsFrameLoaded && dom.hsMathWordsFrame) {
        state.hsMathWordsFrameLoaded = true;
        state.hsMathWordsFrameReady = false;
        dom.hsMathWordsFrame.src = 'hs-math-words.html';
      }
      renderMathWordsLadder(activeMathUnitId >= 200 ? activeMathUnitId : -1);
    } else if (valid === 'jh') {
      syncHsMathWordsIframe({ stop: true });
      syncMathWordsIframe({ stop: true });
      if (!state.jhMathWordsFrameLoaded && dom.jhMathWordsFrame) {
        state.jhMathWordsFrameLoaded = true;
        state.jhMathWordsFrameReady = false;
        dom.jhMathWordsFrame.src = 'jh-math-words.html';
      }
      renderMathWordsLadder(activeMathUnitId >= 100 && activeMathUnitId < 200 ? activeMathUnitId : -1);
    } else {
      syncJhMathWordsIframe({ stop: true });
      syncHsMathWordsIframe({ stop: true });
      if (!state.mathWordsFrameLoaded && dom.mathWordsFrame) {
        state.mathWordsFrameLoaded = true;
        state.mathWordsFrameReady = false;
        dom.mathWordsFrame.src = 'math-words.html';
      }
      renderMathWordsLadder(activeMathUnitId >= 0 && activeMathUnitId < 100 ? activeMathUnitId : -1);
    }
  }

  function setMathWordsTwinsMode(show, band = null, highlightTwinId = '') {
    switchMathWordsTab(show ? 'twins' : 'jh', { band, highlightTwinId });
  }

  function openMathTwinsDrawer({ band = 'jh', highlightTwinId = '' } = {}) {
    if (!dom.mathWordsModal) return;
    stopSpeaking();
    dom.mathWordsModal.classList.remove('is-hidden');
    switchMathWordsTab('twins', { band, highlightTwinId });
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
    const idx = getAllMathUnits();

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
          : `🟠 ${formatMathUnitGrade(sp.unitGrade)}「${sp.unitTitle}」：${sp.note || '點擊看互動動畫'}`;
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

  function openMathWordsDrawer({ unitId = null, term = '', grade = null, query = '', tab = null } = {}) {
    if (!dom.mathWordsModal) return;
    stopSpeaking();
    dom.mathWordsModal.classList.remove('is-hidden');

    const isElemUnit = Number.isInteger(unitId) && unitId >= 0 && unitId < 100;
    const isJhUnit = Number.isInteger(unitId) && unitId >= 100 && unitId < 200;
    const isHsUnit = Number.isInteger(unitId) && unitId >= 200;
    const targetTab =
      tab ||
      (isHsUnit
        ? 'hs'
        : isElemUnit
          ? 'elem'
          : isJhUnit
            ? 'jh'
            : Number.isInteger(grade) && grade >= 10
              ? 'hs'
              : Number.isInteger(grade) && grade <= 6
                ? 'elem'
                : state.promptConfig.grade === 'highschool'
                  ? 'hs'
                  : 'jh');

    if (targetTab === 'hs' && dom.hsMathWordsFrame) {
      switchMathWordsTab('hs');
      const syncPayload = { theme: getCurrentThemeKey() };
      if (isHsUnit) {
        syncPayload.unitId = unitId;
        renderMathWordsLadder(unitId);
      } else {
        if (Number.isInteger(grade) && grade >= 10) syncPayload.grade = grade;
        if (query) syncPayload.query = query;
        renderMathWordsLadder(-1);
      }
      if (!state.hsMathWordsFrameLoaded) {
        state.hsMathWordsFrameLoaded = true;
        state.hsMathWordsFrameReady = false;
        state.hsMathWordsPendingSync = { type: 'HS_MATH_WORDS_SYNC', ...syncPayload };
        dom.hsMathWordsFrame.src = 'hs-math-words.html';
      } else {
        syncHsMathWordsIframe(syncPayload);
      }
    } else if (targetTab === 'jh' && dom.jhMathWordsFrame) {
      switchMathWordsTab('jh');
      const syncPayload = { theme: getCurrentThemeKey() };
      if (isJhUnit) {
        syncPayload.unitId = unitId;
        renderMathWordsLadder(unitId);
      } else {
        syncPayload.grade = Number.isInteger(grade) && grade >= 7 ? grade : getDefaultJhGradeNum();
        if (query) syncPayload.query = query;
        renderMathWordsLadder(-1);
      }
      if (!state.jhMathWordsFrameLoaded) {
        state.jhMathWordsFrameLoaded = true;
        state.jhMathWordsFrameReady = false;
        state.jhMathWordsPendingSync = { type: 'JH_MATH_WORDS_SYNC', ...syncPayload };
        dom.jhMathWordsFrame.src = 'jh-math-words.html';
      } else {
        syncJhMathWordsIframe(syncPayload);
      }
    } else if (dom.mathWordsFrame) {
      switchMathWordsTab('elem');
      const syncPayload = {
        theme: getCurrentThemeKey(),
        zhuyin: false,
      };
      if (isElemUnit) {
        syncPayload.unitId = unitId;
        if (term) syncPayload.term = term;
        renderMathWordsLadder(unitId);
      } else {
        syncPayload.grade = Number.isInteger(grade) && grade >= 1 && grade <= 6 ? grade : getDefaultMathWordsGrade();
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
    setUiText(dom.linkedMathWordTitle, `📘 已連結數學圖解：${formatMathUnitGrade(mw.grade)}「${mw.title}」${termTag}`);
    setUiText(
      dom.linkedMathWordMiscon,
      mw.misconception
        ? `⚠️ 已注入 Gemini 第 1 關迷思檢核：${mw.misconception}`
        : `已融入 Gemini 第 1 關圖解：${mw.summary || mw.title}`
    );
  }

  function findMatchingMathWordUnits(rawText) {
    const idx = getAllMathUnits();
    if (!idx.length) return [];
    const text = String(rawText || '').trim();
    if (!text) return [];

    const gradePref = state.promptConfig.grade || 'g8';
    const prefGrades = gradePref === 'g7' ? [7] : gradePref === 'g9' ? [9] : [8];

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
        const stageBonus = unit.grade >= 7 ? 2.5 : 0;
        const gradeBonus = prefGrades.includes(unit.grade) ? 1.5 : 0;
        scored.push({ unit, matchedTerm, score: bestLen * 2 + stageBonus + gradeBonus });
      }
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 4);
  }

  function renderMathWordsSmartSuggestions() {
    if (!dom.mathWordsSmartBox || !dom.mathWordsSmartChips || !dom.mathWordsSmartLabel) return;
    const idx = getAllMathUnits();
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
      setUiText(dom.mathWordsSmartLabel, '✨ 偵測到關鍵數學概念！點一下直接玩對應互動動畫：');
    } else if (
      state.promptConfig.subject === 'math' ||
      (state.promptConfig.subject === 'auto' && state.promptConfig.grade !== 'highschool')
    ) {
      const starterIds = MATH_WORDS_STARTERS[state.promptConfig.grade] || MATH_WORDS_STARTERS.g8;
      items = starterIds
        .map((id) => getMathUnitByIdSafe(id))
        .filter(Boolean)
        .map((unit) => ({ unit, term: '', matched: false }));
      setUiText(dom.mathWordsSmartLabel, '📐 這個年級最常考的數學互動圖解（點一下立刻玩）：');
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
        ? `${formatMathUnitGrade(unit.grade)}「${unit.title}」｜常見迷思：${unit.misconception}`
        : `${formatMathUnitGrade(unit.grade)}「${unit.title}」`;

      const gradeTag = document.createElement('span');
      gradeTag.className = 'math-words-smart-chip-grade';
      gradeTag.textContent = formatMathUnitShortGrade(unit.grade);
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
    const gNum = Number(payload.grade) || getDefaultJhGradeNum();
    state.promptConfig.linkedMathWord = {
      id: payload.id,
      grade: gNum,
      title: String(payload.title),
      term: String(payload.term || payload.title),
      summary: String(payload.summary || ''),
      misconception: String(payload.misconception || ''),
      example: String(payload.example || ''),
    };

    const phrase = `我對${formatMathUnitGrade(gNum)}的「${state.promptConfig.linkedMathWord.title}」這個數學觀念還想更清楚了解。`;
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
      if (!['g7', 'g8', 'g9', 'highschool'].includes(state.promptConfig.grade)) {
        state.promptConfig.grade = 'g8';
      }
      // 程式啟動／重新整理（reload）時，目標 AI 內定為 Gemini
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
      if (dom.geminiLaunchHud) dom.geminiLaunchHud.classList.remove('is-hidden');
      showToast('🚀 已複製 Prompt 並開啟 Gemini！請依右下角 3 步浮卡開啟 Canvas 再貼上');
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
          idleLabel: '🔊 步驟語音導覽',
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
          fallbackText: '歡迎來到國中全科圖解小幫手！不管遇到國文、數學、英文、自然理化生、社會或資訊題目，只要先拍下題目照片、裁切重點並複製指令，就能讓 AI 老師用免費互動圖形動畫一步一步引導你掌握觀念喔！我們也完整保留高三含以下全科模式，國小到高中題目通通都能問。',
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
        playVoiceClip(`sample_${state.activeSampleKind}`, {
          targetKey: 'sample',
          btnEl: dom.readSampleBtn,
          idleLabel: '🔊 語音讀題',
          fallbackText: SAMPLE_VOICE_TEXTS[state.activeSampleKind] || '',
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
        if (group === 'grade') {
          if (val === 'highschool') {
            showToast('已切換「高三(含)以下各科」：適用國小至高中全科題目與 108 課綱圖解動畫引導');
          } else if (val === 'g7') {
            showToast('已切換「國一（七年級）」：著重國小銜接與基礎代數／生物圖解');
          } else if (val === 'g8') {
            showToast('已切換「國二（八年級）」：著重理化實驗模擬、幾何與文法推導');
          } else if (val === 'g9') {
            showToast('已切換「國三（九年級・會考衝刺）」：著重跨冊統整與會考素養拆解');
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

    // Unified Math Concept Center (國中 36 ＋ 高中 24 ＋ 國小 72 ＋ 24 對易混詞) Drawer & postMessage Bridge
    const defaultMathTab = () => (state.promptConfig.grade === 'highschool' ? 'hs' : 'jh');
    if (dom.openMathWordsBtn) {
      dom.openMathWordsBtn.addEventListener('click', () => openMathWordsDrawer({ tab: defaultMathTab() }));
    }
    if (dom.openMathWordsInlineBtn) {
      dom.openMathWordsInlineBtn.addEventListener('click', () => openMathWordsDrawer({ tab: defaultMathTab() }));
    }
    if (dom.openMathTwinsInlineBtn) {
      dom.openMathTwinsInlineBtn.addEventListener('click', () => {
        const g = state.promptConfig.grade;
        const band = ['g7', 'g8', 'g9'].includes(g) ? g : 'jh';
        openMathTwinsDrawer({ band });
      });
    }
    if (dom.openMathWordsSmartMoreBtn) {
      dom.openMathWordsSmartMoreBtn.addEventListener('click', () => openMathWordsDrawer({ tab: defaultMathTab() }));
    }

    // Phase 1 & 2 Controls: Sample Band Tabs, Red Ink Removal, Dual Crop, HS Math Engine, Exam Countdown, Mobile Quick Bar
    if (dom.sampleBandTabs) {
      dom.sampleBandTabs.querySelectorAll('.sample-band-tab').forEach((tabBtn) => {
        tabBtn.addEventListener('click', () => switchSampleBand(tabBtn.dataset.sampleBand || 'jh'));
      });
    }
    if (dom.toolRemoveRedInk) {
      dom.toolRemoveRedInk.addEventListener('click', removeRedInkFromBase);
    }
    if (dom.dualCropLockBtn) {
      dom.dualCropLockBtn.addEventListener('click', lockDualCropBox1);
    }
    if (dom.cancelCropBtn) {
      dom.cancelCropBtn.addEventListener('click', resetDualCropUI);
    }
    if (dom.hsTrackGroup) {
      dom.hsTrackGroup.querySelectorAll('.hs-track-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.promptConfig.hsTrack = btn.dataset.hsTrack || 'mathA';
          syncPromptControlsToState();
          savePreferences();
        });
      });
    }
    if (dom.toggleHsMultiSelect) {
      dom.toggleHsMultiSelect.addEventListener('change', () => {
        state.promptConfig.hsMultiSelect = dom.toggleHsMultiSelect.checked;
        state.userEditedPrompt = false;
        updatePromptOutput();
        savePreferences();
      });
    }
    if (dom.toggleHsDomainCheck) {
      dom.toggleHsDomainCheck.addEventListener('change', () => {
        state.promptConfig.hsDomainCheck = dom.toggleHsDomainCheck.checked;
        state.userEditedPrompt = false;
        updatePromptOutput();
        savePreferences();
      });
    }
    if (dom.toggleHs3dLatex) {
      dom.toggleHs3dLatex.addEventListener('change', () => {
        state.promptConfig.hs3dLatex = dom.toggleHs3dLatex.checked;
        state.userEditedPrompt = false;
        updatePromptOutput();
        savePreferences();
      });
    }
    if (dom.saveExamDateBtn) {
      dom.saveExamDateBtn.addEventListener('click', saveExamCountdown);
    }
    if (dom.mobileQuickCameraBtn) {
      dom.mobileQuickCameraBtn.addEventListener('click', () => {
        document.body.dataset.mobileTab = 'photo';
        if (dom.mobileStepTabs) {
          dom.mobileStepTabs.querySelectorAll('.mobile-step-tab').forEach((b) => {
            const on = b.dataset.mobileStep === 'photo';
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-selected', String(on));
          });
        }
        if (dom.imagePanel) dom.imagePanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (dom.openCameraBtn) dom.openCameraBtn.click();
      });
    }
    if (dom.mobileQuickGeminiBtn) {
      dom.mobileQuickGeminiBtn.addEventListener('click', () => {
        if (dom.launchGeminiBtn) dom.launchGeminiBtn.click();
      });
    }
    if (dom.mathWordsModeTabs) {
      dom.mathWordsModeTabs.querySelectorAll('.mw-mode-tab').forEach((btn) => {
        btn.addEventListener('click', () => {
          const tab = btn.dataset.mwTab || 'jh';
          if (tab === 'twins') {
            switchMathWordsTab('twins', { band: mathTwinsBand || 'jh' });
          } else {
            openMathWordsDrawer({ tab });
          }
        });
      });
    }
    if (dom.toggleMathTwinsBtn) {
      dom.toggleMathTwinsBtn.addEventListener('click', () => {
        if (state.activeMathWordsTab === 'twins') {
          openMathWordsDrawer({ tab: 'jh' });
        } else {
          switchMathWordsTab('twins', { band: mathTwinsBand || 'jh' });
        }
      });
    }
    if (dom.backToMathWordsIframeBtn) {
      dom.backToMathWordsIframeBtn.addEventListener('click', () => {
        openMathWordsDrawer({ tab: 'jh' });
      });
    }
    if (dom.mathTwinsFilterGroup) {
      dom.mathTwinsFilterGroup.querySelectorAll('.twins-filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          renderMathTwinsGrid(btn.dataset.twinBand || 'jh');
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
      if (msg.type === 'HS_MATH_WORDS_READY') {
        state.hsMathWordsFrameReady = true;
        if (state.hsMathWordsPendingSync && dom.hsMathWordsFrame && dom.hsMathWordsFrame.contentWindow) {
          try {
            dom.hsMathWordsFrame.contentWindow.postMessage(state.hsMathWordsPendingSync, '*');
          } catch (_) {}
          state.hsMathWordsPendingSync = null;
        }
      } else if (msg.type === 'HS_MATH_WORDS_UNIT_CHANGED') {
        renderMathWordsLadder(Number.isInteger(msg.unitId) ? msg.unitId : -1);
      } else if (msg.type === 'JH_MATH_WORDS_READY') {
        state.jhMathWordsFrameReady = true;
        if (state.jhMathWordsPendingSync && dom.jhMathWordsFrame && dom.jhMathWordsFrame.contentWindow) {
          try {
            dom.jhMathWordsFrame.contentWindow.postMessage(state.jhMathWordsPendingSync, '*');
          } catch (_) {}
          state.jhMathWordsPendingSync = null;
        }
      } else if (msg.type === 'JH_MATH_WORDS_UNIT_CHANGED') {
        renderMathWordsLadder(Number.isInteger(msg.unitId) ? msg.unitId : -1);
      } else if (msg.type === 'MATH_WORDS_READY') {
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
      } else if (msg.type === 'JH_MATH_WORDS_OPEN_UNIT' && Number.isInteger(msg.unitId)) {
        openMathWordsDrawer({ unitId: msg.unitId });
      } else if (msg.type === 'JH_MATH_WORDS_OPEN_TWINS') {
        switchMathWordsTab('twins', {
          band: msg.band || 'jh',
          highlightTwinId: msg.twinId || '',
        });
      }
    });

    if (dom.themeCycleBtn && dom.themeSwitcher) {
      dom.themeCycleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const hidden = dom.themeSwitcher.classList.toggle('is-hidden');
        dom.themeCycleBtn.setAttribute('aria-expanded', String(!hidden));
      });
      document.addEventListener('click', (e) => {
        if (dom.themeDropdownWrap && !dom.themeDropdownWrap.contains(e.target)) {
          dom.themeSwitcher.classList.add('is-hidden');
          dom.themeCycleBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    if (dom.toolAuxLine) {
      dom.toolAuxLine.addEventListener('click', () => {
        setActiveTool(state.activeTool === 'auxline' ? null : 'auxline');
      });
    }
    if (dom.canvasZoomBar) {
      dom.canvasZoomBar.querySelectorAll('.canvas-zoom-btn').forEach((btn) => {
        btn.addEventListener('click', () => applyCanvasZoom(btn.dataset.zoom));
      });
    }
    if (dom.togglePromptPreviewBtn && dom.promptOutputCard) {
      dom.togglePromptPreviewBtn.addEventListener('click', () => {
        const hidden = dom.promptOutputCard.classList.toggle('is-hidden');
        dom.togglePromptPreviewBtn.setAttribute('aria-expanded', String(!hidden));
        setUiText(dom.togglePromptPreviewBtn, hidden ? '👀 檢視／微調 Prompt' : '▲ 收合 Prompt');
      });
    }
    if (dom.jhSituationGrid) {
      dom.jhSituationGrid.querySelectorAll('.jh-sit-card').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sit = btn.dataset.situation || 'fresh';
          state.activeSituation = sit;
          dom.jhSituationGrid.querySelectorAll('.jh-sit-card').forEach((b) => {
            const on = b === btn;
            b.classList.toggle('is-selected', on);
            b.setAttribute('aria-pressed', String(on));
          });
          if (sit === 'fresh') {
            state.promptConfig.guidance = 'strict';
            state.promptConfig.animMode = 'steplock';
            state.situationNote = '';
          } else if (sit === 'auxline') {
            state.promptConfig.guidance = 'scaffold';
            state.situationNote = '請優先在 Canvas 第 1 關用動態輔助線或代數線段天平圖，幫我拆解題目已知條件與列式方向！';
          } else if (sit === 'diagnose') {
            state.promptConfig.guidance = 'diagnose';
            state.situationNote = '';
          } else if (sit === 'cap_trap') {
            state.promptConfig.guidance = 'strict';
            if (!state.promptConfig.knowledgeItems.includes('trap')) {
              state.promptConfig.knowledgeItems.push('trap');
            }
            state.situationNote = '請特別標註台灣國中會考常考的粗心陷阱（正負號、單位、邊長與面積比、範圍條件），並引導我寫出完整推論依據！';
          }
          syncPromptControlsToState();
          savePreferences();
        });
      });
    }
    if (dom.mathSymbolBar && dom.confusedPartInput) {
      dom.mathSymbolBar.querySelectorAll('.math-sym-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sym = btn.dataset.sym || '';
          const el = dom.confusedPartInput;
          const start = el.selectionStart ?? el.value.length;
          const end = el.selectionEnd ?? el.value.length;
          el.value = el.value.slice(0, start) + sym + el.value.slice(end);
          el.focus();
          const pos = start + sym.length;
          try { el.setSelectionRange(pos, pos); } catch (_) {}
          el.dispatchEvent(new Event('input', { bubbles: true }));
        });
      });
    }
    const hideGeminiHud = () => { if (dom.geminiLaunchHud) dom.geminiLaunchHud.classList.add('is-hidden'); };
    if (dom.closeGeminiHudBtn) dom.closeGeminiHudBtn.addEventListener('click', hideGeminiHud);
    if (dom.hudDoneBtn) dom.hudDoneBtn.addEventListener('click', hideGeminiHud);
    if (dom.hudCopyImgBtn) dom.hudCopyImgBtn.addEventListener('click', copyEditedImageToClipboard);
    if (dom.hudDownloadImgBtn) dom.hudDownloadImgBtn.addEventListener('click', downloadEditedImage);

    if (dom.dashDuePill) {
      dom.dashDuePill.addEventListener('click', () => {
        state.nbFilter = state.mistakes.some(isMistakeDue) ? 'due' : 'all';
        if (dom.notebookFilters) {
          dom.notebookFilters.querySelectorAll('.nb-filter-btn').forEach((b) => {
            b.classList.toggle('is-active', b.dataset.nbFilter === state.nbFilter);
          });
        }
        openNotebook();
      });
    }
    if (dom.dashMissionPill) {
      dom.dashMissionPill.addEventListener('click', () => openMathWordsDrawer({ tab: 'jh' }));
    }
    if (dom.dashCountdownPill) {
      dom.dashCountdownPill.addEventListener('click', openNotebook);
    }

    // Phase C: Mobile 3-Step Wizard Tabs
    const setMobileStep = (step) => {
      const valid = ['photo', 'setup', 'launch'].includes(step) ? step : 'photo';
      document.body.dataset.mobileTab = valid;
      if (dom.mobileStepTabs) {
        dom.mobileStepTabs.querySelectorAll('.mobile-step-tab').forEach((b) => {
          const on = b.dataset.mobileStep === valid;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-selected', String(on));
        });
      }
    };
    setMobileStep('photo');
    if (dom.mobileStepTabs) {
      dom.mobileStepTabs.querySelectorAll('.mobile-step-tab').forEach((btn) => {
        btn.addEventListener('click', () => setMobileStep(btn.dataset.mobileStep));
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
  loadMistakes();
  loadExamCountdown();
  updateStudyDashboard();
})();
