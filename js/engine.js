window.SpellerEngine = (() => {
  const STORAGE_KEY = "phonics_speller_v3";

  const BELT_RANKS = [
    { stage: 1,  name: "White Belt",      color: "#f8fafc", border: "#94a3b8", text: "#1e293b", stripe: null },
    { stage: 2,  name: "Yellow Belt",     color: "#facc15", border: "#ca8a04", text: "#422006", stripe: null },
    { stage: 3,  name: "Orange Belt",     color: "#fb923c", border: "#c2410c", text: "#431407", stripe: null },
    { stage: 4,  name: "Green Belt",      color: "#22c55e", border: "#15803d", text: "#052e16", stripe: null },
    { stage: 5,  name: "Blue Belt",       color: "#3b82f6", border: "#1d4ed8", text: "#ffffff", stripe: null },
    { stage: 6,  name: "Purple Belt",     color: "#a855f7", border: "#6b21a8", text: "#ffffff", stripe: null },
    { stage: 7,  name: "Brown Belt",      color: "#92400e", border: "#451a03", text: "#ffffff", stripe: null },
    { stage: 8,  name: "Red Belt",        color: "#ef4444", border: "#991b1b", text: "#ffffff", stripe: null },
    { stage: 9,  name: "Red-Black Belt",  color: "#ef4444", border: "#0f172a", text: "#ffffff", stripe: "#0f172a" },
    { stage: 10, name: "1st Dan Black",   color: "#1e293b", border: "#000000", text: "#facc15", stripe: "#facc15" },
    { stage: 11, name: "2nd Dan Black",   color: "#0f172a", border: "#000000", text: "#facc15", stripe: "#ef4444" },
    { stage: 12, name: "Master Gold Belt",color: "#eab308", border: "#854d0e", text: "#ffffff", stripe: "#0f172a" }
  ];

  const state = {
    unlockedStage: 1,
    earnedBelts: [], // array of mastered stage numbers
    currentStageNum: 1,
    isChallengeMode: false,
    challengeTargetStage: null,
    sessionWords: [],
    wordIndex: 0,
    activeSlotIdx: 0,
    userSlots: [],
    tilePool: [],
    firstTryCorrectCount: 0,
    hadErrorOnCurrentWord: false,
    wordSolved: false
  };

  function getBeltForStage(stageNum) {
    return BELT_RANKS[Math.min(stageNum - 1, BELT_RANKS.length - 1)];
  }

  function getHighestBelt() {
    if (!state.earnedBelts.length) {
      return { name: "Novice (No Belt Yet)", color: "#e2e8f0", border: "#cbd5e1", text: "#475569", stripe: null };
    }
    const maxMastered = Math.max(...state.earnedBelts);
    return getBeltForStage(maxMastered);
  }

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved) {
        if (saved.unlockedStage) state.unlockedStage = saved.unlockedStage;
        if (Array.isArray(saved.earnedBelts)) state.earnedBelts = saved.earnedBelts;
        state.currentStageNum = state.unlockedStage;
      }
    } catch (_) {}
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      unlockedStage: state.unlockedStage,
      earnedBelts: state.earnedBelts
    }));
  }

  function resetProgress() {
    localStorage.removeItem(STORAGE_KEY);
    state.unlockedStage = 1;
    state.earnedBelts = [];
    selectStage(1);
  }

  function getStage(stageNum = state.currentStageNum) {
    return window.CURRICULUM.stages.find(s => s.stage === stageNum);
  }

  function getWord() {
    return state.sessionWords[state.wordIndex];
  }

  function selectStage(stageNum) {
    state.currentStageNum = stageNum;
    state.isChallengeMode = false;
    state.challengeTargetStage = null;
    state.sessionWords = [...getStage(stageNum).words];
    state.wordIndex = 0;
    state.firstTryCorrectCount = 0;
  }

  // Start a quick 4-word test-out quiz on (targetStage - 1) to unlock targetStage
  function startChallengeFor(targetStageNum) {
    const prereqStageNum = targetStageNum - 1;
    const prereqStage = getStage(prereqStageNum);
    const shuffled = [...prereqStage.words].sort(() => Math.random() - 0.5);
    const sampleCount = Math.min(4, shuffled.length);

    state.currentStageNum = prereqStageNum;
    state.isChallengeMode = true;
    state.challengeTargetStage = targetStageNum;
    state.sessionWords = shuffled.slice(0, sampleCount);
    state.wordIndex = 0;
    state.firstTryCorrectCount = 0;
  }

  function initWord() {
    const wordObj = getWord();
    state.userSlots = new Array(wordObj.slots.length).fill(null);
    state.activeSlotIdx = 0;
    state.hadErrorOnCurrentWord = false;
    state.wordSolved = false;

    const tileSet = new Set();
    wordObj.slots.forEach(s => {
      tileSet.add(s.grapheme);
      (s.distractors || []).forEach(d => tileSet.add(d));
    });
    state.tilePool = Array.from(tileSet).sort(() => Math.random() - 0.5);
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
    if (state.userSlots.includes(null)) {
      return { status: "incomplete" };
    }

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
        state.firstTryCorrectCount++;
      }
      return { status: "correct", word: wordObj.word };
    } else {
      state.hadErrorOnCurrentWord = true;
      return { status: "incorrect", errorIndices, hint: hintObj };
    }
  }

  function completeSession() {
    const stage = getStage();
    const total = state.sessionWords.length;
    const accuracy = state.firstTryCorrectCount / total;
    const threshold = state.isChallengeMode ? 0.75 : stage.unlock_threshold;
    const passed = accuracy >= threshold;
    const nextStageNum = stage.stage + 1;
    const nextStageExists = window.CURRICULUM.stages.some(s => s.stage === nextStageNum);

    let newlyEarnedBelt = null;
    if (passed) {
      if (!state.earnedBelts.includes(stage.stage)) {
        state.earnedBelts.push(stage.stage);
        newlyEarnedBelt = getBeltForStage(stage.stage);
      }
      if (nextStageExists && state.unlockedStage < nextStageNum) {
        state.unlockedStage = nextStageNum;
      }
      save();
    }

    return {
      stageNum: stage.stage,
      isChallengeMode: state.isChallengeMode,
      correct: state.firstTryCorrectCount,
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
    load,
    resetProgress,
    getStage,
    getWord,
    selectStage,
    startChallengeFor,
    initWord,
    placeTileAt,
    clearSlot,
    clearAllSlots,
    evaluate,
    completeSession
  };
})();