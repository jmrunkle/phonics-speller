window.SpellerEngine = (() => {
  const LEGACY_STORAGE_KEY = "phonics_speller_v4";
  const PROFILES_STORAGE_KEY = "phonics_speller_profiles_v1";
  const GUEST_PROFILE_ID = "guest";
  const MAX_PROFILE_NAME_LEN = 32;
  const AVATAR_CHOICES = ["🦊", "🦉", "🐼", "🦁", "🐸", "🦄", "🐙", "🐝"];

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
    stageHistory: {}, // { [stageNum]: { firstPassCompleted: boolean } }
    isRetake: false,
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
    sessionStarted: false,
    revealedPhonemeSlots: new Set()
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

  function createEmptyProgress() {
    return {
      unlockedStage: 1,
      earnedBelts: [],
      masteredVocabDecks: [],
      stageHistory: {}
    };
  }

  function normalizeProgress(raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    const unlockedStage = Number.isFinite(Number(src.unlockedStage)) && Number(src.unlockedStage) >= 1
      ? Math.floor(Number(src.unlockedStage))
      : 1;
    const earnedBelts = Array.isArray(src.earnedBelts) ? [...src.earnedBelts] : [];
    const masteredVocabDecks = Array.isArray(src.masteredVocabDecks) ? [...src.masteredVocabDecks] : [];
    const stageHistory = src.stageHistory && typeof src.stageHistory === "object" && !Array.isArray(src.stageHistory)
      ? { ...src.stageHistory }
      : {};
    return {
      unlockedStage,
      earnedBelts,
      masteredVocabDecks,
      stageHistory
    };
  }

  function cleanProfileName(raw) {
    if (typeof raw !== "string") return "";
    return raw.replace(/\s+/g, " ").trim().slice(0, MAX_PROFILE_NAME_LEN);
  }

  function generateProfileId() {
    return `profile-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  let profileStore = null;
  let guestProgress = createEmptyProgress();

  function persistStore() {
    if (!profileStore) return;
    try {
      localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profileStore));
    } catch (_) { }
  }

  function ensureStore() {
    if (!profileStore) {
      profileStore = {
        version: 1,
        activeProfileId: "profile-default",
        profiles: [
          {
            id: "profile-default",
            name: "Learner 1",
            avatar: AVATAR_CHOICES[0],
            createdAt: Date.now(),
            progress: createEmptyProgress()
          }
        ]
      };
    }
    return profileStore;
  }

  function applyProgressToState(progress) {
    const normalized = normalizeProgress(progress);
    state.unlockedStage = normalized.unlockedStage;
    state.earnedBelts = [...normalized.earnedBelts];
    state.masteredVocabDecks = [...normalized.masteredVocabDecks];
    state.stageHistory = { ...normalized.stageHistory };
    state.currentStageNum = Math.min(state.unlockedStage, window.CURRICULUM.stages.length);
  }

  function snapshotStateProgress() {
    return {
      unlockedStage: state.unlockedStage,
      earnedBelts: [...state.earnedBelts],
      masteredVocabDecks: [...state.masteredVocabDecks],
      stageHistory: { ...state.stageHistory }
    };
  }

  function countAnimalsForMasteredDecks(masteredDecks) {
    const list = window.DOJO_ANIMALS || [];
    const mastered = new Set(masteredDecks || []);
    return list.filter(a => mastered.has(a.deckId)).length;
  }

  function buildProfileSummary(profileObj) {
    const progress = normalizeProgress(profileObj.progress);
    const highestBelt = progress.earnedBelts.length
      ? getBeltForStage(Math.max(...progress.earnedBelts))
      : { name: "Novice (No Belt Yet)", color: "#e2e8f0", border: "#cbd5e1", text: "#475569", stripe: null };
    return {
      id: profileObj.id,
      name: profileObj.name,
      avatar: profileObj.avatar,
      createdAt: profileObj.createdAt,
      isGuest: false,
      unlockedStage: progress.unlockedStage,
      earnedBeltsCount: progress.earnedBelts.length,
      highestBelt,
      earnedAnimalsCount: countAnimalsForMasteredDecks(progress.masteredVocabDecks)
    };
  }

  function isGuestMode() {
    return ensureStore().activeProfileId === GUEST_PROFILE_ID;
  }

  function listProfiles() {
    return ensureStore().profiles.map(buildProfileSummary);
  }

  function getActiveProfile() {
    const store = ensureStore();
    if (store.activeProfileId === GUEST_PROFILE_ID) {
      const highestBelt = guestProgress.earnedBelts.length
        ? getBeltForStage(Math.max(...guestProgress.earnedBelts))
        : { name: "Novice (No Belt Yet)", color: "#e2e8f0", border: "#cbd5e1", text: "#475569", stripe: null };
      return {
        id: GUEST_PROFILE_ID,
        name: "Guest Mode",
        avatar: "🌿",
        createdAt: null,
        isGuest: true,
        unlockedStage: guestProgress.unlockedStage,
        earnedBeltsCount: guestProgress.earnedBelts.length,
        highestBelt,
        earnedAnimalsCount: countAnimalsForMasteredDecks(guestProgress.masteredVocabDecks)
      };
    }
    const found = store.profiles.find(p => p.id === store.activeProfileId);
    if (!found) {
      store.activeProfileId = GUEST_PROFILE_ID;
      return getActiveProfile();
    }
    return buildProfileSummary(found);
  }

  function createProfile(name, avatar = AVATAR_CHOICES[0]) {
    const clean = cleanProfileName(name);
    if (!clean) {
      return { ok: false, error: "Please enter a learner name." };
    }
    const store = ensureStore();
    const chosenAvatar = AVATAR_CHOICES.includes(avatar) ? avatar : AVATAR_CHOICES[0];
    const profileObj = {
      id: generateProfileId(),
      name: clean,
      avatar: chosenAvatar,
      createdAt: Date.now(),
      progress: createEmptyProgress()
    };
    store.profiles.push(profileObj);
    store.activeProfileId = profileObj.id;
    applyProgressToState(profileObj.progress);
    state.isRetake = false;
    selectStage(1);
    persistStore();
    return { ok: true, profile: buildProfileSummary(profileObj) };
  }

  function switchProfile(profileId) {
    const store = ensureStore();
    if (profileId === GUEST_PROFILE_ID) {
      store.activeProfileId = GUEST_PROFILE_ID;
      guestProgress = createEmptyProgress();
      applyProgressToState(guestProgress);
      state.isRetake = false;
      selectStage(1);
      persistStore();
      return { ok: true, profile: getActiveProfile() };
    }
    const target = store.profiles.find(p => p.id === profileId);
    if (!target) {
      return { ok: false, error: "Profile not found." };
    }
    store.activeProfileId = target.id;
    applyProgressToState(target.progress);
    state.isRetake = false;
    selectStage(Math.min(state.unlockedStage, window.CURRICULUM.stages.length));
    persistStore();
    return { ok: true, profile: buildProfileSummary(target) };
  }

  function renameProfile(profileId, newName, newAvatar) {
    const clean = cleanProfileName(newName);
    if (!clean) {
      return { ok: false, error: "Please enter a learner name." };
    }
    const store = ensureStore();
    const target = store.profiles.find(p => p.id === profileId);
    if (!target) {
      return { ok: false, error: "Profile not found." };
    }
    target.name = clean;
    if (newAvatar && AVATAR_CHOICES.includes(newAvatar)) {
      target.avatar = newAvatar;
    }
    persistStore();
    return { ok: true, profile: buildProfileSummary(target) };
  }

  function deleteProfile(profileId) {
    const store = ensureStore();
    const idx = store.profiles.findIndex(p => p.id === profileId);
    if (idx === -1) {
      return { ok: false, error: "Profile not found." };
    }
    store.profiles.splice(idx, 1);
    if (store.activeProfileId === profileId) {
      if (store.profiles.length > 0) {
        const next = store.profiles[0];
        store.activeProfileId = next.id;
        applyProgressToState(next.progress);
      } else {
        store.activeProfileId = GUEST_PROFILE_ID;
        guestProgress = createEmptyProgress();
        applyProgressToState(guestProgress);
      }
      state.isRetake = false;
      selectStage(Math.min(state.unlockedStage, window.CURRICULUM.stages.length));
    }
    persistStore();
    return { ok: true, activeProfile: getActiveProfile() };
  }

  function load() {
    let loadedStore = null;
    try {
      const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && Array.isArray(parsed.profiles)) {
          const seen = new Set();
          const profiles = [];
          for (const item of parsed.profiles) {
            if (!item || typeof item !== "object") continue;
            const id = typeof item.id === "string" && item.id.trim() && item.id !== GUEST_PROFILE_ID
              ? item.id.trim()
              : generateProfileId();
            if (seen.has(id)) continue;
            seen.add(id);
            const name = cleanProfileName(item.name) || "Learner";
            const avatar = typeof item.avatar === "string" && item.avatar.trim()
              ? item.avatar.trim()
              : AVATAR_CHOICES[0];
            const createdAt = Number.isFinite(Number(item.createdAt)) ? Number(item.createdAt) : Date.now();
            profiles.push({
              id,
              name,
              avatar,
              createdAt,
              progress: normalizeProgress(item.progress)
            });
          }
          const activeProfileId =
            parsed.activeProfileId === GUEST_PROFILE_ID ||
            profiles.some(p => p.id === parsed.activeProfileId)
              ? parsed.activeProfileId
              : (profiles[0]?.id || GUEST_PROFILE_ID);
          loadedStore = {
            version: 1,
            activeProfileId,
            profiles
          };
        }
      }
    } catch (_) { }

    if (loadedStore) {
      profileStore = loadedStore;
    } else {
      let migratedProgress = createEmptyProgress();
      let didMigrate = false;
      try {
        const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
        if (legacyRaw) {
          const legacyParsed = JSON.parse(legacyRaw);
          if (legacyParsed && typeof legacyParsed === "object") {
            migratedProgress = normalizeProgress(legacyParsed);
            didMigrate = true;
          }
        }
      } catch (_) { }

      profileStore = {
        version: 1,
        activeProfileId: "profile-default",
        profiles: [
          {
            id: "profile-default",
            name: "Learner 1",
            avatar: AVATAR_CHOICES[0],
            createdAt: Date.now(),
            progress: migratedProgress
          }
        ]
      };
      if (didMigrate) {
        persistStore();
      }
    }

    if (profileStore.activeProfileId === GUEST_PROFILE_ID) {
      applyProgressToState(guestProgress);
    } else {
      const active = profileStore.profiles.find(p => p.id === profileStore.activeProfileId);
      applyProgressToState(active ? active.progress : createEmptyProgress());
    }
  }

  function save() {
    const store = ensureStore();
    if (store.activeProfileId === GUEST_PROFILE_ID) {
      guestProgress = snapshotStateProgress();
      return;
    }
    const active = store.profiles.find(p => p.id === store.activeProfileId);
    if (active) {
      active.progress = snapshotStateProgress();
      persistStore();
    }
  }

  function resetProgress() {
    const store = ensureStore();
    const empty = createEmptyProgress();
    if (store.activeProfileId === GUEST_PROFILE_ID) {
      guestProgress = empty;
    } else {
      const active = store.profiles.find(p => p.id === store.activeProfileId);
      if (active) {
        active.progress = empty;
        persistStore();
      }
    }
    applyProgressToState(empty);
    state.isRetake = false;
    selectStage(1);
  }

  function getStage(stageNum = state.currentStageNum) {
    return window.CURRICULUM.stages.find(s => s.stage === stageNum);
  }

  function getVocabDeck(deckId = state.currentVocabId) {
    return (window.CURRICULUM.vocabulary || []).find(d => d.id === deckId);
  }

  function getAnimalReward(deckId) {
    if (!deckId) return null;
    const list = window.DOJO_ANIMALS || [];
    const found = list.find(a => a.deckId === deckId);
    if (found) return found;

    if (list.length > 0) {
      let hash = 0;
      for (let i = 0; i < deckId.length; i++) {
        hash = ((hash << 5) - hash) + deckId.charCodeAt(i);
        hash |= 0;
      }
      const idx = Math.abs(hash) % list.length;
      return {
        deckId,
        deckTitle: deckId,
        emoji: list[idx].emoji,
        name: list[idx].name
      };
    }
    return { deckId, deckTitle: deckId, emoji: "🐾", name: "Dojo Animal" };
  }

  function getAllAnimalRewards() {
    const list = window.DOJO_ANIMALS || [];
    const mastered = new Set(state.masteredVocabDecks || []);
    return list.map(a => ({
      ...a,
      unlocked: mastered.has(a.deckId)
    }));
  }

  function getEarnedAnimalsCount() {
    const list = window.DOJO_ANIMALS || [];
    const mastered = new Set(state.masteredVocabDecks || []);
    return list.filter(a => mastered.has(a.deckId)).length;
  }

  function getWord() {
    return state.sessionWords[state.wordIndex];
  }

  function sampleBalancedStageWords(stage, count = 4) {
    const distractors = stage.words.filter(w => !!w.is_distractor);
    const nonDistractors = stage.words.filter(w => !w.is_distractor);

    if (distractors.length > 0 && nonDistractors.length > 0) {
      const half = Math.floor(count / 2);
      const pickedRule = shuffle(nonDistractors).slice(0, half);
      const pickedDist = shuffle(distractors).slice(0, count - half);
      return shuffle([...pickedRule, ...pickedDist]);
    }

    if (stage.stage === 1) { // c vs k
      const cWords = stage.words.filter(w => w.slots[0]?.grapheme === "c");
      const kWords = stage.words.filter(w => w.slots[0]?.grapheme === "k");
      if (cWords.length && kWords.length) {
        return shuffle([...shuffle(cWords).slice(0, 2), ...shuffle(kWords).slice(0, 2)]);
      }
    }
    if (stage.stage === 2) { // ck vs k
      const ckWords = stage.words.filter(w => w.slots.some(s => s.grapheme === "ck"));
      const kWords = stage.words.filter(w => !w.slots.some(s => s.grapheme === "ck"));
      if (ckWords.length && kWords.length) {
        return shuffle([...shuffle(ckWords).slice(0, 2), ...shuffle(kWords).slice(0, 2)]);
      }
    }
    if (stage.stage === 7) { // tch vs ch
      const tchWords = stage.words.filter(w => w.slots.some(s => s.grapheme === "tch"));
      const chWords = stage.words.filter(w => w.slots.some(s => s.grapheme === "ch"));
      if (tchWords.length && chWords.length) {
        return shuffle([...shuffle(tchWords).slice(0, 2), ...shuffle(chWords).slice(0, 2)]);
      }
    }
    if (stage.stage === 8) { // dge vs ge
      const dgeWords = stage.words.filter(w => w.slots.some(s => s.grapheme === "dge"));
      const geWords = stage.words.filter(w => w.slots.some(s => s.grapheme === "ge"));
      if (dgeWords.length && geWords.length) {
        return shuffle([...shuffle(dgeWords).slice(0, 2), ...shuffle(geWords).slice(0, 2)]);
      }
    }
    if (stage.stage === 12) { // ar vs or
      const arWords = stage.words.filter(w => w.slots.some(s => s.grapheme === "ar"));
      const orWords = stage.words.filter(w => w.slots.some(s => s.grapheme === "or"));
      if (arWords.length && orWords.length) {
        return shuffle([...shuffle(arWords).slice(0, 2), ...shuffle(orWords).slice(0, 2)]);
      }
    }

    return shuffle(stage.words).slice(0, Math.min(count, stage.words.length));
  }

  function sampleRetakeWords(stageNum) {
    const stage = getStage(stageNum);
    const pickedRuleWords = sampleBalancedStageWords(stage, 4).map(w => ({ ...w, _mustPass: true }));

    // Pick 2 review words from earlier stages (1 to stageNum - 1)
    const priorWords = [];
    for (let s = 1; s < stageNum; s++) {
      const st = getStage(s);
      if (st && st.words) {
        priorWords.push(...st.words);
      }
    }

    let pickedReviewWords = [];
    if (priorWords.length > 0) {
      pickedReviewWords = shuffle(priorWords).slice(0, 2).map(w => ({ ...w, _mustPass: false, _isReview: true }));
    } else {
      // Stage 1 has no prior stages: sample 2 other words from Stage 1
      const ruleWordKeys = new Set(pickedRuleWords.map(w => w.word));
      const remaining = stage.words.filter(w => !ruleWordKeys.has(w.word));
      pickedReviewWords = shuffle(remaining).slice(0, 2).map(w => ({ ...w, _mustPass: true }));
    }

    return shuffle([...pickedRuleWords, ...pickedReviewWords]);
  }

  function selectStage(stageNum, forceFull = false) {
    state.currentMode = "stage";
    state.currentStageNum = stageNum;
    state.currentVocabId = null;
    state.challengeTargetStage = null;

    const hasAttemptedFirstPass = !!(state.stageHistory && state.stageHistory[stageNum]?.firstPassCompleted);

    if (!hasAttemptedFirstPass || forceFull) {
      state.isRetake = false;
      state.sessionWords = shuffle(getStage(stageNum).words).map(w => ({ ...w, _mustPass: true }));
    } else {
      state.isRetake = true;
      state.sessionWords = sampleRetakeWords(stageNum);
    }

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
    state.isRetake = false;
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

    state.currentMode = "challenge";
    state.currentStageNum = prereqStageNum;
    state.currentVocabId = null;
    state.challengeTargetStage = targetStageNum;
    state.isRetake = false;
    state.sessionWords = sampleRetakeWords(prereqStageNum);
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
    state.revealedPhonemeSlots = new Set();

    const tileSet = new Set();
    wordObj.slots.forEach(s => {
      tileSet.add(s.grapheme);
      (s.distractors || []).forEach(d => tileSet.add(d));
    });
    Array.from(tileSet).forEach(tile => {
      if (tile.length > 1 && /^[a-z]+$/i.test(tile)) {
        for (const ch of tile) {
          tileSet.add(ch);
        }
      }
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
        state.revealedPhonemeSlots.add(idx);
        if (!hintObj) {
          if (slot.hint_key && window.CURRICULUM.hints[slot.hint_key]) {
            hintObj = window.CURRICULUM.hints[slot.hint_key];
          } else {
            hintObj = {
              display: `Listen closely to sound #${idx + 1} (${slot.label}). Tap 🔊 under that box to hear it again.`,
              speech: `Listen closely to sound number ${idx + 1}. Tap the sound button under that box to hear it again.`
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
      const wasAlreadyMastered = state.masteredVocabDecks.includes(deck.id);
      let newlyEarnedAnimal = null;
      if (passed && !wasAlreadyMastered) {
        state.masteredVocabDecks.push(deck.id);
        newlyEarnedAnimal = getAnimalReward(deck.id);
        save();
      }
      return {
        mode: "vocab",
        deckId: deck.id,
        deckTitle: deck.title,
        correct,
        total,
        pct: Math.round(accuracy * 100),
        passed,
        nextStageExists: false,
        animal: getAnimalReward(deck.id),
        newlyEarnedAnimal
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
    const isRetakeOrChallenge = state.currentMode === "challenge" || state.isRetake;

    let passed = false;
    let ruleWordsTotal = 0;
    let ruleWordsCorrect = 0;

    if (isRetakeOrChallenge) {
      ruleWordsTotal = state.sessionWords.filter(w => w._mustPass).length;
      ruleWordsCorrect = state.sessionWords.filter((w, idx) => w._mustPass && state.firstTryIndices.has(idx)).length;
      const ruleWordsPassed = ruleWordsTotal > 0 && ruleWordsCorrect === ruleWordsTotal;
      passed = ruleWordsPassed && correct >= Math.max(ruleWordsTotal, total - 1);
    } else {
      passed = accuracy >= stage.unlock_threshold;
    }

    if (state.currentMode === "stage") {
      state.stageHistory = state.stageHistory || {};
      state.stageHistory[stage.stage] = state.stageHistory[stage.stage] || {};
      state.stageHistory[stage.stage].firstPassCompleted = true;
    }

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
    }
    save();

    return {
      mode: state.currentMode,
      isRetake: state.isRetake,
      stageNum: stage.stage,
      correct,
      total,
      ruleWordsTotal,
      ruleWordsCorrect,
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
    AVATAR_CHOICES,
    GUEST_PROFILE_ID,
    isGuestMode,
    listProfiles,
    getActiveProfile,
    createProfile,
    switchProfile,
    renameProfile,
    deleteProfile,
    getBeltForStage,
    getHighestBelt,
    isGraduated,
    load,
    resetProgress,
    getStage,
    getVocabDeck,
    getAnimalReward,
    getAllAnimalRewards,
    getEarnedAnimalsCount,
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