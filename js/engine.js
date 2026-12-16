window.SpellerEngine = (() => {
  const STORAGE_KEY = "phonics_speller_v4";

  const BELT_RANKS = [
    { stage: 1, name: "White Belt", color: "#f8fafc", border: "#94a3b8", text: "#1e293b", stripe: null },
    { stage: 2, name: "White-Yellow Belt", color: "#f8fafc", border: "#ca8a04", text: "#1e293b", stripe: "#facc15" },
    { stage: 3, name: "Yellow Belt", color: "#facc15", border: "#ca8a04", text: "#422006", stripe: null },
    { stage: 4, name: "Yellow-Orange Belt", color: "#facc15", border: "#c2410c", text: "#422006", stripe: "#fb923c" },
    { stage: 5, name: "Orange Belt", color: "#fb923c", border: "#c2410c", text: "#431407", stripe: null },
    { stage: 6, name: "Orange-Green Belt", color: "#fb923c", border: "#15803d", text: "#431407", stripe: "#22c55e" },
    { stage: 7, name: "Green Belt", color: "#22c55e", border: "#15803d", text: "#052e16", stripe: null },
    { stage: 8, name: "Green-Blue Belt", color: "#22c55e", border: "#1d4ed8", text: "#052e16", stripe: "#3b82f6" },
    { stage: 9, name: "Blue Belt", color: "#3b82f6", border: "#1d4ed8", text: "#ffffff", stripe: null },
    { stage: 10, name: "Blue-Purple Belt", color: "#3b82f6", border: "#6b21a8", text: "#ffffff", stripe: "#a855f7" },
    { stage: 11, name: "Purple Belt", color: "#a855f7", border: "#6b21a8", text: "#ffffff", stripe: null },
    { stage: 12, name: "Purple-Brown Belt", color: "#a855f7", border: "#451a03", text: "#ffffff", stripe: "#92400e" },
    { stage: 13, name: "Brown Belt", color: "#92400e", border: "#451a03", text: "#ffffff", stripe: null },
    { stage: 14, name: "Brown-Red Belt", color: "#92400e", border: "#991b1b", text: "#ffffff", stripe: "#ef4444" },
    { stage: 15, name: "Red Belt", color: "#ef4444", border: "#991b1b", text: "#ffffff", stripe: null },
    { stage: 16, name: "Red-Black Belt", color: "#ef4444", border: "#0f172a", text: "#ffffff", stripe: "#0f172a" },
    { stage: 17, name: "1st Dan Black Belt", color: "#1e293b", border: "#000000", text: "#facc15", stripe: "#facc15" },
    { stage: 18, name: "Master Gold Belt", color: "#eab308", border: "#854d0e", text: "#ffffff", stripe: "#0f172a" }
  ];

  const state = {
    unlockedStage: 1,
    earnedBelts: [],
    masteredVocabDecks: [],
    currentMode: "stage", // "stage" | "challenge" | "graduation" | "vocab"
    currentStageNum: 1,
    currentVocabId: null,
    challengeTargetStage: null,
    sessionWords: [],
    wordIndex: 0,
    activeSlotIdx: 0,
    userSlots: [],
    tilePool: [],
    firstTryCorrectCount: 0,
    firstTryIndices: new Set(),
    hadErrorOnCurrentWord: false,
    wordSolved: false,
    sessionStarted: false
  };

  function shuffle(items) {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function getBeltForStage(stageNum) {
    return BELT_RANKS[Math.min(stageNum - 1, BELT_RANKS.length - 1)];
  }

  function getHighestBelt() {
    if (!state.earnedBelts.length) {
      return { name: "Novice (No Belt Yet)", color: "#e2e8f0", border: "#cbd5e1", text: "#475569", stripe: null };
    }
    return getBeltForStage(Math.max(...state.earnedBelts));
  }

  function isGraduated() {
    return state.earnedBelts.includes(window.CURRICULUM.stages.length);
  }

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved) {
        if (saved.unlockedStage) state.unlockedStage = saved.unlockedStage;
        if (Array.isArray(saved.earnedBelts)) state.earnedBelts = saved.earnedBelts;
        if (Array.isArray(saved.masteredVocabDecks)) state.masteredVocabDecks = saved.masteredVocabDecks;
        state.currentStageNum = Math.min(state.unlockedStage, window.CURRICULUM.stages.length);
      }
    } catch (_) { }
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      unlockedStage: state.unlockedStage,
      earnedBelts: state.earnedBelts,
      masteredVocabDecks: state.masteredVocabDecks
    }));
  }

  function resetProgress() {
    localStorage.removeItem(STORAGE_KEY);
    state.unlockedStage = 1;
    state.earnedBelts = [];
    state.masteredVocabDecks = [];
    selectStage(1);
  }

  function getStage(stageNum = state.currentStageNum) {
    return window.CURRICULUM.stages.find(s => s.stage === stageNum);
  }

  function getVocabDeck(deckId = state.currentVocabId) {
    return (window.CURRICULUM.vocabulary || []).find(d => d.id === deckId);
  }

  function getWord() {
    return state.sessionWords[state.wordIndex];
  }

  function selectStage(stageNum) {
    state.currentMode = "stage";
    state.currentStageNum = stageNum;
    state.currentVocabId = null;
    state.challengeTargetStage = null;
    state.sessionWords = shuffle(getStage(stageNum).words);
    state.wordIndex = 0;
    state.firstTryCorrectCount = 0;
    state.firstTryIndices = new Set();
    state.hadErrorOnCurrentWord = false;
    state.wordSolved = false;
    state.userSlots = [];
    state.sessionStarted = false;
  }

  function selectVocabDeck(deckId) {
    const deck = getVocabDeck(deckId);
    if (!deck) return;
    state.currentMode = "vocab";
    state.currentVocabId = deckId;
    state.challengeTargetStage = null;
    state.sessionWords = shuffle(deck.words);
    state.wordIndex = 0;
    state.firstTryCorrectCount = 0;
    state.firstTryIndices = new Set();
    state.hadErrorOnCurrentWord = false;
    state.wordSolved = false;
    state.userSlots = [];
    state.sessionStarted = false;
  }

  function startChallengeFor(targetStageNum) {
    const prereqStageNum = targetStageNum - 1;
    const prereqStage = getStage(prereqStageNum);
    const shuffled = shuffle(prereqStage.words);

    state.currentMode = "challenge";
    state.currentStageNum = prereqStageNum;
    state.currentVocabId = null;
    state.challengeTargetStage = targetStageNum;
    state.sessionWords = shuffled.slice(0, Math.min(4, shuffled.length));
    state.wordIndex = 0;
    state.firstTryCorrectCount = 0;
    state.firstTryIndices = new Set();
    state.hadErrorOnCurrentWord = false;
    state.wordSolved = false;
    state.userSlots = [];
    state.sessionStarted = false;
  }

  function startGraduationChallenge() {
    const totalStages = window.CURRICULUM.stages.length;
    const startStage = Math.max(1, totalStages - 5);
    const sampledWords = [];

    for (let s = startStage; s <= totalStages; s++) {
      const stageObj = getStage(s);
      if (stageObj && stageObj.words.length) {
        const pick = stageObj.words[Math.floor(Math.random() * stageObj.words.length)];
        sampledWords.push(pick);
      }
    }

    state.currentMode = "graduation";
    state.currentStageNum = totalStages;
    state.currentVocabId = null;
    state.challengeTargetStage = totalStages + 1;
    state.sessionWords = shuffle(sampledWords);
    state.wordIndex = 0;
    state.firstTryCorrectCount = 0;
    state.firstTryIndices = new Set();
    state.hadErrorOnCurrentWord = false;
    state.wordSolved = false;
    state.userSlots = [];
    state.sessionStarted = false;
  }

  function initWord() {
    const wordObj = getWord();
    state.userSlots = new Array(wordObj.slots.length).fill(null);
    state.activeSlotIdx = 0;
    state.hadErrorOnCurrentWord = false;
    state.wordSolved = false;
    state.sessionStarted = true;

    const tileSet = new Set();
    wordObj.slots.forEach(s => {
      tileSet.add(s.grapheme);
      (s.distractors || []).forEach(d => tileSet.add(d));
    });
    state.tilePool = shuffle(Array.from(tileSet));
  }

  function placeTileAt(grapheme, slotIdx = null) {
    if (state.wordSolved) return false;
    const target = slotIdx !== null ? slotIdx : state.activeSlotIdx;
    if (target < 0 || target >= state.userSlots.length) return false;

    state.userSlots[target] = grapheme;
    const nextEmpty = state.userSlots.findIndex(v => v === null);
    state.activeSlotIdx = nextEmpty !== -1 ? nextEmpty : target;
    return true;
  }

  function clearSlot(slotIdx) {
    if (state.wordSolved) return;
    state.userSlots[slotIdx] = null;
    state.activeSlotIdx = slotIdx;
  }

  function clearAllSlots() {
    if (state.wordSolved) return;
    state.userSlots.fill(null);
    state.activeSlotIdx = 0;
  }

  function evaluate() {
    const wordObj = getWord();
    if (state.userSlots.includes(null)) return { status: "incomplete" };

    const errorIndices = [];
    let hintObj = null;

    wordObj.slots.forEach((slot, idx) => {
      if (state.userSlots[idx] !== slot.grapheme) {
        errorIndices.push(idx);
        if (!hintObj) {
          if (slot.hint_key && window.CURRICULUM.hints[slot.hint_key]) {
            hintObj = window.CURRICULUM.hints[slot.hint_key];
          } else {
            hintObj = {
              display: `Listen closely to sound #${idx + 1} (${slot.label}). Tap 👂 under that box to hear it again.`,
              speech: `Listen closely to sound number ${idx + 1}. Tap the ear button under that box to hear it again.`
            };
          }
        }
      }
    });

    if (errorIndices.length === 0) {
      state.wordSolved = true;
      if (!state.hadErrorOnCurrentWord) {
        state.firstTryIndices.add(state.wordIndex);
        state.firstTryCorrectCount = state.firstTryIndices.size;
      }
      return { status: "correct", word: wordObj.word };
    } else {
      state.hadErrorOnCurrentWord = true;
      return { status: "incorrect", errorIndices, hint: hintObj };
    }
  }

  function grantBeltsUpTo(maxStageNum) {
    for (let s = 1; s <= maxStageNum; s++) {
      if (!state.earnedBelts.includes(s)) {
        state.earnedBelts.push(s);
      }
    }
  }

  function completeSession() {
    state.sessionStarted = false;
    const total = state.sessionWords.length;
    const correct = Math.min(state.firstTryCorrectCount, total);
    const accuracy = total > 0 ? correct / total : 0;
    const totalStages = window.CURRICULUM.stages.length;

    if (state.currentMode === "vocab") {
      const deck = getVocabDeck();
      const passed = accuracy >= 0.8;
      if (passed && !state.masteredVocabDecks.includes(deck.id)) {
        state.masteredVocabDecks.push(deck.id);
        save();
      }
      return {
        mode: "vocab",
        deckTitle: deck.title,
        correct,
        total,
        pct: Math.round(accuracy * 100),
        passed,
        nextStageExists: false
      };
    }

    if (state.currentMode === "graduation") {
      const passed = accuracy >= 0.8;
      if (passed) {
        grantBeltsUpTo(totalStages);
        state.unlockedStage = totalStages;
        save();
      }
      return {
        mode: "graduation",
        stageNum: totalStages,
        correct,
        total,
        pct: Math.round(accuracy * 100),
        passed,
        nextStageExists: false,
        belt: getBeltForStage(totalStages),
        newlyEarnedBelt: passed ? getBeltForStage(totalStages) : null
      };
    }

    const stage = getStage();
    const threshold = state.currentMode === "challenge" ? 0.75 : stage.unlock_threshold;
    const passed = accuracy >= threshold;
    const nextStageNum = stage.stage + 1;
    const nextStageExists = window.CURRICULUM.stages.some(s => s.stage === nextStageNum);

    let newlyEarnedBelt = null;
    if (passed) {
      if (!state.earnedBelts.includes(stage.stage)) {
        newlyEarnedBelt = getBeltForStage(stage.stage);
      }
      grantBeltsUpTo(stage.stage);
      if (nextStageExists && state.unlockedStage < nextStageNum) {
        state.unlockedStage = nextStageNum;
      }
      save();
    }

    return {
      mode: state.currentMode,
      stageNum: stage.stage,
      correct,
      total,
      pct: Math.round(accuracy * 100),
      passed,
      nextStageExists,
      nextStageNum,
      belt: getBeltForStage(stage.stage),
      newlyEarnedBelt
    };
  }

  return {
    state,
    getBeltForStage,
    getHighestBelt,
    isGraduated,
    load,
    resetProgress,
    getStage,
    getVocabDeck,
    getWord,
    selectStage,
    selectVocabDeck,
    startChallengeFor,
    startGraduationChallenge,
    initWord,
    placeTileAt,
    clearSlot,
    clearAllSlots,
    evaluate,
    completeSession
  };
})();