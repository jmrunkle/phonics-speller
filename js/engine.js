window.SpellerEngine = (() => {
  const STORAGE_KEY = "phonics_speller_v2";

  const state = {
    unlockedStage: 1,
    currentStageNum: 1,
    wordIndex: 0,
    activeSlotIdx: 0,
    userSlots: [],
    tilePool: [],
    firstTryCorrectCount: 0,
    hadErrorOnCurrentWord: false,
    wordSolved: false
  };

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && saved.unlockedStage) {
        state.unlockedStage = saved.unlockedStage;
        state.currentStageNum = saved.unlockedStage;
      }
    } catch (_) {}
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      unlockedStage: state.unlockedStage
    }));
  }

  function resetProgress() {
    localStorage.removeItem(STORAGE_KEY);
    state.unlockedStage = 1;
    selectStage(1);
  }

  function getStage() {
    return window.CURRICULUM.stages.find(s => s.stage === state.currentStageNum);
  }

  function getWord() {
    return getStage().words[state.wordIndex];
  }

  function selectStage(stageNum) {
    state.currentStageNum = stageNum;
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
    // Advance cursor to next empty slot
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

  function completeStage() {
    const stage = getStage();
    const total = stage.words.length;
    const accuracy = state.firstTryCorrectCount / total;
    const passed = accuracy >= stage.unlock_threshold;
    const nextStageExists = window.CURRICULUM.stages.some(s => s.stage === stage.stage + 1);

    if (passed && nextStageExists && state.unlockedStage < stage.stage + 1) {
      state.unlockedStage = stage.stage + 1;
      save();
    }

    return {
      stageNum: stage.stage,
      correct: state.firstTryCorrectCount,
      total,
      pct: Math.round(accuracy * 100),
      passed,
      nextStageExists
    };
  }

  return {
    state,
    load,
    resetProgress,
    getStage,
    getWord,
    selectStage,
    initWord,
    placeTileAt,
    clearSlot,
    clearAllSlots,
    evaluate,
    completeStage
  };
})();