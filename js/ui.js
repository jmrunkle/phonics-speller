window.SpellerUI = (() => {
  const els = {
    beltBadge: document.getElementById("beltBadge"),
    stagePills: document.getElementById("stagePills"),
    ruleView: document.getElementById("ruleView"),
    dojoView: document.getElementById("dojoView"),
    dojoSearch: document.getElementById("dojoSearch"),
    dojoDeckGrid: document.getElementById("dojoDeckGrid"),
    challengeView: document.getElementById("challengeView"),
    practiceView: document.getElementById("practiceView"),
    summaryView: document.getElementById("summaryView"),
    ruleStageBadge: document.getElementById("ruleStageBadge"),
    ruleTitle: document.getElementById("ruleTitle"),
    ruleExplanation: document.getElementById("ruleExplanation"),
    ruleExamples: document.getElementById("ruleExamples"),
    challengeTitle: document.getElementById("challengeTitle"),
    challengeDesc: document.getElementById("challengeDesc"),
    btnBeginChallenge: document.getElementById("btnBeginChallenge"),
    modeBadge: document.getElementById("modeBadge"),
    progressFill: document.getElementById("progressFill"),
    progressLabel: document.getElementById("progressLabel"),
    elkoninRow: document.getElementById("elkoninRow"),
    feedbackBox: document.getElementById("feedbackBox"),
    tileTray: document.getElementById("tileTray"),
    btnNext: document.getElementById("btnNext"),
    btnClear: document.getElementById("btnClear"),
    btnStartStage: document.getElementById("btnStartStage"),
    btnBackToPractice: document.getElementById("btnBackToPractice"),
    summaryTitle: document.getElementById("summaryTitle"),
    beltShowcase: document.getElementById("beltShowcase"),
    summaryText: document.getElementById("summaryText"),
    btnNextStage: document.getElementById("btnNextStage")
  };

  let draggedGrapheme = null;
  let pendingChallengeTarget = null;
  const loadedScriptPromises = {};

  function loadScriptOnce(src) {
    if (loadedScriptPromises[src]) return loadedScriptPromises[src];
    loadedScriptPromises[src] = new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
    return loadedScriptPromises[src];
  }

  async function ensureMcguffeyManifest() {
    if (!window.MCGUFFEY_INDEX) {
      await loadScriptOnce("data/mcguffey/index.js");
    }
    return window.MCGUFFEY_INDEX || [];
  }

  async function loadAndStartMcguffeyDeck(meta) {
    window.MCGUFFEY_CHUNKS = window.MCGUFFEY_CHUNKS || {};
    if (!window.MCGUFFEY_CHUNKS[meta.chunk]) {
      await loadScriptOnce(`data/mcguffey/${meta.chunk}`);
    }
    const chunkData = window.MCGUFFEY_CHUNKS[meta.chunk] || {};
    const words = chunkData[meta.id] || [];
    if (!words.length) return;

    window.CURRICULUM.vocabulary = window.CURRICULUM.vocabulary || [];
    if (!window.CURRICULUM.vocabulary.some(d => d.id === meta.id)) {
      window.CURRICULUM.vocabulary.push({
        id: meta.id,
        title: meta.title,
        description: meta.description,
        words
      });
    }

    SpellerEngine.selectVocabDeck(meta.id);
    renderStagePills();
    startWord();
  }

  function showView(name) {
    AudioEngine.stopAll();
    els.ruleView.classList.toggle("hidden", name !== "rule");
    if (els.dojoView) els.dojoView.classList.toggle("hidden", name !== "dojo");
    els.challengeView.classList.toggle("hidden", name !== "challenge");
    els.practiceView.classList.toggle("hidden", name !== "practice");
    els.summaryView.classList.toggle("hidden", name !== "summary");
  }

  function setFeedback(text, type) {
    els.feedbackBox.textContent = text;
    els.feedbackBox.className = `feedback-box feedback-${type}`;
  }

  function renderBeltHeader() {
    const belt = SpellerEngine.getHighestBelt();
    els.beltBadge.textContent = `🥋 ${belt.name}`;
    els.beltBadge.style.background = belt.color;
    els.beltBadge.style.borderColor = belt.border;
    els.beltBadge.style.color = belt.text;
  }

  function renderStagePills() {
    const { unlockedStage, currentStageNum, currentMode, earnedBelts } = SpellerEngine.state;
    els.stagePills.innerHTML = "";

    CURRICULUM.stages.forEach(st => {
      const locked = st.stage > unlockedStage;
      const mastered = earnedBelts.includes(st.stage);
      const belt = SpellerEngine.getBeltForStage(st.stage);

      const btn = document.createElement("button");
      btn.className = "stage-pill" +
        (currentMode === "stage" && st.stage === currentStageNum ? " active" : "") +
        (locked ? " locked" : "");

      const dot = `<span class="belt-dot" style="background:${belt.color};border-color:${belt.border}"></span>`;
      const icon = mastered ? "✓ " : (locked ? "🔒 " : "");
      btn.innerHTML = `${dot}${icon}${st.stage}`;
      btn.title = locked
        ? `Locked — click to take the Stage ${st.stage - 1} skip-ahead test and jump straight to Stage ${st.stage}!`
        : `Stage ${st.stage}: ${st.title} (${belt.name})`;

      btn.onclick = () => {
        if (!locked) {
          SpellerEngine.selectStage(st.stage);
          renderStagePills();
          openRuleCard(true);
        } else {
          openChallengePrompt(st.stage);
        }
      };
      els.stagePills.appendChild(btn);
    });

    const graduated = SpellerEngine.isGraduated();
    const gradBtn = document.createElement("button");
    gradBtn.className = "stage-pill" +
      (currentMode === "graduation" || currentMode === "vocab" ? " active" : "") +
      (!graduated ? " locked" : "");
    gradBtn.innerHTML = graduated ? "🎓 Dojo" : "🔒 🎓 Dojo";
    gradBtn.title = graduated
      ? "Post-Graduation Vocabulary Dojo"
      : "Take the 6-word Master Graduation Exam to unlock Master Gold Belt & the Dojo!";

    gradBtn.onclick = () => {
      if (graduated) {
        openDojoPicker(els.dojoSearch ? els.dojoSearch.value : "");
      } else {
        openGraduationPrompt();
      }
    };
    els.stagePills.appendChild(gradBtn);
  }

  async function openDojoPicker(filterText = "") {
    showView("dojo");
    if (!window.MCGUFFEY_INDEX && els.dojoDeckGrid) {
      els.dojoDeckGrid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--muted);padding:24px;">Loading McGuffey lessons...</div>`;
    }
    const shardedDecks = await ensureMcguffeyManifest();

    const builtinDecks = (window.CURRICULUM.vocabulary || [])
      .filter(d => !d.id.startsWith("mcguffey_"))
      .map(d => ({
        id: d.id,
        title: d.title,
        description: d.description,
        wordCount: d.words.length,
        chunk: null
      }));

    const allDecks = [...builtinDecks, ...shardedDecks];
    const mastered = SpellerEngine.state.masteredVocabDecks;
    const query = filterText.trim().toLowerCase();

    if (!els.dojoDeckGrid) return;
    els.dojoDeckGrid.innerHTML = "";

    const filtered = allDecks.filter(d =>
      !query ||
      d.title.toLowerCase().includes(query) ||
      (d.description && d.description.toLowerCase().includes(query))
    );

    if (!filtered.length) {
      els.dojoDeckGrid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--muted);padding:20px;">No matching lessons found.</div>`;
      return;
    }

    filtered.forEach(deck => {
      const isDone = mastered.includes(deck.id);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "dojo-card" + (isDone ? " mastered" : "");
      card.innerHTML = `
        <div class="dojo-card-title">${isDone ? "✓ " : ""}${deck.title}</div>
        <div class="dojo-card-meta">${deck.description || ""} • ${deck.wordCount} words</div>
      `;
      card.onclick = () => {
        if (deck.chunk) {
          loadAndStartMcguffeyDeck(deck);
        } else {
          SpellerEngine.selectVocabDeck(deck.id);
          renderStagePills();
          startWord();
        }
      };
      els.dojoDeckGrid.appendChild(card);
    });
  }

  function openChallengePrompt(targetStageNum) {
    pendingChallengeTarget = targetStageNum;
    const prereqNum = targetStageNum - 1;
    const prereqStage = SpellerEngine.getStage(prereqNum);
    const belt = SpellerEngine.getBeltForStage(prereqNum);

    els.challengeTitle.textContent = `Jump Straight to Stage ${targetStageNum}?`;
    els.challengeDesc.innerHTML = `Prove you already know <strong>Stage ${prereqNum} (${prereqStage.title})</strong>! Spell <strong>4 quick words</strong> with at least 3 right on the first try to earn your <strong>${belt.name}</strong> and unlock Stage ${targetStageNum} immediately.`;
    els.btnBeginChallenge.textContent = "Start 4-Word Skip Test ▶";
    showView("challenge");
  }

  function openGraduationPrompt() {
    pendingChallengeTarget = "graduation";
    els.challengeTitle.textContent = "Master Gold Belt & Dojo Exam";
    els.challengeDesc.innerHTML = `Ready to skip straight to the <strong>Post-Graduation Dojo</strong>? Spell <strong>6 advanced words</strong> (covering Bossy R, Vowel Teams, Diphthongs, Soft C/G, and Suffix Rules) with at least 5 right on the first try to earn your <strong>Master Gold Belt</strong>!`;
    els.btnBeginChallenge.textContent = "Start 6-Word Graduation Exam ▶";
    showView("challenge");
  }

  function handleNextWord() {
    if (SpellerEngine.state.wordIndex + 1 < SpellerEngine.state.sessionWords.length) {
      SpellerEngine.state.wordIndex++;
      startWord();
    } else {
      showSummary();
    }
  }

  function showPracticeView() {
    renderBoard();
    if (SpellerEngine.state.wordSolved) {
      const wordObj = SpellerEngine.getWord();
      setFeedback(`Awesome! You spelled "${wordObj.word}"!`, "success");
      els.btnClear.classList.add("hidden");
      const isLastWord = SpellerEngine.state.wordIndex + 1 >= SpellerEngine.state.sessionWords.length;
      els.btnNext.textContent = isLastWord ? "Finish ➔" : "Next Word ➔";
      els.btnNext.classList.remove("hidden");
    } else {
      els.btnClear.classList.remove("hidden");
      els.btnNext.classList.add("hidden");
    }
    showView("practice");
  }

  function openRuleCard(autoSpeak = false) {
    const st = SpellerEngine.getStage();
    const belt = SpellerEngine.getBeltForStage(st.stage);
    els.ruleStageBadge.textContent = `Stage ${st.stage} • ${belt.name}`;
    els.ruleTitle.textContent = st.title;
    els.ruleExplanation.textContent = st.rule_display;
    els.ruleExamples.innerHTML = st.examples.map(ex =>
      `<div class="example-chip">${ex.html}<div class="example-note">${ex.note}</div></div>`
    ).join("");

    if (SpellerEngine.state.sessionStarted) {
      if (SpellerEngine.state.wordSolved) {
        const isLastWord = SpellerEngine.state.wordIndex + 1 >= SpellerEngine.state.sessionWords.length;
        els.btnStartStage.textContent = isLastWord ? "Finish ➔" : "Next Word ➔";
        els.btnStartStage.onclick = handleNextWord;
        if (els.btnBackToPractice) {
          els.btnBackToPractice.classList.remove("hidden");
          els.btnBackToPractice.onclick = () => showPracticeView();
        }
      } else {
        els.btnStartStage.textContent = "Resume Practice ▶";
        els.btnStartStage.onclick = () => showPracticeView();
        if (els.btnBackToPractice) {
          els.btnBackToPractice.classList.add("hidden");
        }
      }
    } else {
      els.btnStartStage.textContent = "Start Practice ▶";
      els.btnStartStage.onclick = () => startWord();
      if (els.btnBackToPractice) {
        els.btnBackToPractice.classList.add("hidden");
      }
    }

    showView("rule");
    if (autoSpeak) AudioEngine.speak(st.rule_speech, 0.94);
  }

  function startWord() {
    SpellerEngine.initWord();
    const { wordIndex, sessionWords, currentMode, currentStageNum } = SpellerEngine.state;
    const btnShowRule = document.getElementById("btnShowRule");

    els.progressFill.style.width = `${(wordIndex / sessionWords.length) * 100}%`;
    els.progressLabel.textContent = `Word ${wordIndex + 1} / ${sessionWords.length}`;

    if (currentMode === "challenge") {
      btnShowRule.classList.add("hidden");
      els.modeBadge.textContent = `⚡ Stage ${currentStageNum} Skip Test`;
      els.modeBadge.classList.remove("hidden");
    } else if (currentMode === "graduation") {
      btnShowRule.classList.add("hidden");
      els.modeBadge.textContent = `🎓 Master Graduation Exam`;
      els.modeBadge.classList.remove("hidden");
    } else if (currentMode === "vocab") {
      btnShowRule.textContent = "← Lessons";
      btnShowRule.title = "Back to Dojo Lesson Picker";
      btnShowRule.classList.remove("hidden");
      const deck = SpellerEngine.getVocabDeck();
      els.modeBadge.textContent = `🎓 ${deck ? deck.title : "Dojo"}`;
      els.modeBadge.classList.remove("hidden");
    } else {
      btnShowRule.textContent = "❓ Rule";
      btnShowRule.title = "Review this stage's spelling rule";
      btnShowRule.classList.remove("hidden");
      els.modeBadge.classList.add("hidden");
    }

    setFeedback("Drag or tap tiles into the sound boxes.", "neutral");
    els.btnClear.classList.remove("hidden");
    els.btnNext.classList.add("hidden");

    renderBoard();
    showView("practice");
    AudioEngine.speakWord(SpellerEngine.getWord());
  }

  function handleDrop(grapheme, slotIdx) {
    if (!SpellerEngine.placeTileAt(grapheme, slotIdx)) return;
    renderBoard();
    if (!SpellerEngine.state.userSlots.includes(null)) {
      runCheck();
    }
  }

  function renderBoard(errorIndices = []) {
    const wordObj = SpellerEngine.getWord();
    const { userSlots, activeSlotIdx, wordSolved, tilePool } = SpellerEngine.state;

    // Clear any existing Magic-E arc before re-rendering
    const oldArc = document.querySelector(".magic-e-bridge");
    if (oldArc) oldArc.remove();

    const magicSlotIdx = wordObj.slots.findIndex(s => typeof s.magic_e_target === "number");
    const magicTargetIdx = magicSlotIdx !== -1 ? wordObj.slots[magicSlotIdx].magic_e_target : -1;

    els.elkoninRow.innerHTML = "";
    wordObj.slots.forEach((slot, idx) => {
      const col = document.createElement("div");
      col.className = "slot-col";

      const box = document.createElement("div");
      const val = userSlots[idx];
      box.className = "elkonin-box";
      box.dataset.slotIdx = idx;
      if (val) box.classList.add("filled");
      if (!wordSolved && idx === activeSlotIdx) box.classList.add("active-cursor");
      if (errorIndices.includes(idx)) box.classList.add("error");
      if (wordSolved) box.classList.add("correct");
      if (slot.silent) box.classList.add("silent-box");
      if (idx === magicSlotIdx || idx === magicTargetIdx) box.classList.add("magic-e-linked");
      box.textContent = val || "";

      box.onclick = () => {
        if (wordSolved) return;
        if (userSlots[idx]) {
          SpellerEngine.clearSlot(idx);
        } else {
          SpellerEngine.state.activeSlotIdx = idx;
        }
        renderBoard();
      };

      box.ondragover = (e) => {
        e.preventDefault();
        if (!wordSolved) box.classList.add("drag-over");
      };
      box.ondragleave = () => box.classList.remove("drag-over");
      box.ondrop = (e) => {
        e.preventDefault();
        box.classList.remove("drag-over");
        const g = e.dataTransfer.getData("text/plain") || draggedGrapheme;
        if (g) handleDrop(g, idx);
      };

      col.appendChild(box);

      if (slot.silent || !slot.phoneme_id) {
        const silentTag = document.createElement("div");
        silentTag.className = "silent-pill";
        silentTag.textContent = "🔇 silent";
        silentTag.title = "Silent letter — makes no sound of its own";
        col.appendChild(silentTag);
      } else {
        const earBtn = document.createElement("button");
        earBtn.className = "phoneme-ear";
        earBtn.textContent = `👂 ${slot.label}`;
        earBtn.onclick = () => AudioEngine.speakPhoneme(slot);
        col.appendChild(earBtn);
      }

      els.elkoninRow.appendChild(col);
    });

    // Draw a precise SVG curved arrow directly from the silent-e box back to its partner vowel box
    if (magicSlotIdx !== -1 && magicTargetIdx !== -1) {
      const bridge = document.createElement("div");
      bridge.className = "magic-e-bridge";
      els.elkoninRow.after(bridge);

      requestAnimationFrame(() => {
        const cols = els.elkoninRow.querySelectorAll(".slot-col");
        const vowelCol = cols[magicTargetIdx];
        const silentCol = cols[magicSlotIdx];
        if (!vowelCol || !silentCol) return;

        const bridgeRect = bridge.getBoundingClientRect();
        const vRect = vowelCol.getBoundingClientRect();
        const sRect = silentCol.getBoundingClientRect();

        const startX = sRect.left + sRect.width / 2 - bridgeRect.left;
        const endX = vRect.left + vRect.width / 2 - bridgeRect.left;
        const midX = (startX + endX) / 2;

        bridge.innerHTML = `
          <svg width="100%" height="44" style="overflow:visible;display:block;">
            <defs>
              <marker id="magicArrow" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
                <path d="M 0 1 L 7 4 L 0 7 z" fill="#7c3aed" />
              </marker>
            </defs>
            <path d="M ${startX} 4 Q ${midX} 36 ${endX} 8"
                  fill="none"
                  stroke="#7c3aed"
                  stroke-width="2.5"
                  stroke-dasharray="5,4"
                  marker-end="url(#magicArrow)" />
            <text x="${midX}" y="41" text-anchor="middle" fill="#6d28d9" font-size="12" font-weight="700">
              ✨ Magic E makes it long
            </text>
          </svg>
        `;
      });
    }

    els.tileTray.innerHTML = "";
    tilePool.forEach(grapheme => {
      const tile = document.createElement("button");
      tile.className = "tile";
      tile.textContent = grapheme;
      tile.draggable = true;

      tile.onclick = () => handleDrop(grapheme, null);

      tile.ondragstart = (e) => {
        draggedGrapheme = grapheme;
        tile.classList.add("dragging");
        e.dataTransfer.setData("text/plain", grapheme);
      };
      tile.ondragend = () => {
        draggedGrapheme = null;
        tile.classList.remove("dragging");
      };

      tile.ontouchend = (e) => {
        const touch = e.changedTouches[0];
        const targetEl = document.elementFromPoint(touch.clientX, touch.clientY);
        const boxEl = targetEl && targetEl.closest(".elkonin-box");
        if (boxEl && boxEl.dataset.slotIdx !== undefined) {
          e.preventDefault();
          handleDrop(grapheme, Number(boxEl.dataset.slotIdx));
        }
      };

      els.tileTray.appendChild(tile);
    });
  }

  function runCheck() {
    const res = SpellerEngine.evaluate();
    if (res.status === "incomplete") {
      setFeedback("Fill every sound box before checking!", "warn");
      return;
    }

    if (res.status === "correct") {
      renderBoard();
      setFeedback(`Awesome! You spelled "${res.word}"!`, "success");
      AudioEngine.speak(`Great job! ${res.word}.`, 0.95);
      els.btnClear.classList.add("hidden");
      const isLastWord = SpellerEngine.state.wordIndex + 1 >= SpellerEngine.state.sessionWords.length;
      els.btnNext.textContent = isLastWord ? "Finish ➔" : "Next Word ➔";
      els.btnNext.classList.remove("hidden");
    } else {
      renderBoard(res.errorIndices);
      setFeedback(`💡 ${res.hint.display}`, "warn");
      AudioEngine.speak(res.hint.speech, 0.95);
      setTimeout(() => {
        res.errorIndices.forEach(i => SpellerEngine.clearSlot(i));
        SpellerEngine.state.activeSlotIdx = res.errorIndices[0];
        renderBoard();
      }, 950);
    }
  }

  function showSummary() {
    const res = SpellerEngine.completeSession();
    els.progressFill.style.width = "100%";
    renderBeltHeader();
    renderStagePills();

    if (res.mode === "vocab") {
      els.beltShowcase.classList.add("hidden");
      els.summaryTitle.textContent = `${res.deckTitle} Complete! (${res.pct}%)`;
      els.summaryText.innerHTML = `You spelled <strong>${res.correct} out of ${res.total}</strong> vocabulary words right on the first try!`;
      els.btnNextStage.textContent = "Back to Dojo Lessons ➔";
      els.btnNextStage.classList.remove("hidden");
      showView("summary");
      AudioEngine.speak("Great job practicing your Dojo vocabulary words!", 0.95);
      return;
    }

    els.btnNextStage.textContent = "Start Next Stage ➔";

    if (res.passed) {
      els.summaryTitle.textContent = res.newlyEarnedBelt
        ? `🥋 Promoted to ${res.belt.name}!`
        : `Stage ${res.stageNum} Mastered! (${res.pct}%)`;

      const stripeHtml = res.belt.stripe
        ? `<div class="belt-stripe" style="background:${res.belt.stripe}"></div>`
        : "";
      els.beltShowcase.innerHTML = `
        <div class="belt-graphic" style="background:${res.belt.color};border-color:${res.belt.border};color:${res.belt.text}">
          <span>🥋 ${res.belt.name}</span>
          ${stripeHtml}
        </div>
      `;
      els.beltShowcase.classList.remove("hidden");

      if (res.mode === "graduation") {
        els.summaryText.innerHTML = `Graduation Exam passed with <strong>${res.correct} out of ${res.total}</strong>! You earned your <strong>Master Gold Belt</strong> and unlocked the <strong>Post-Graduation Dojo</strong>!`;
        els.btnNextStage.textContent = "Enter Post-Graduation Dojo ➔";
        els.btnNextStage.classList.remove("hidden");
      } else if (res.mode === "challenge") {
        els.summaryText.innerHTML = `Skip Test passed with <strong>${res.correct} out of ${res.total}</strong>! You earned your <strong>${res.belt.name}</strong> and unlocked Stage ${res.nextStageNum}!`;
        els.btnNextStage.classList.toggle("hidden", !res.nextStageExists);
      } else {
        els.summaryText.innerHTML = `You spelled <strong>${res.correct} out of ${res.total}</strong> words right on the very first try!`;
        els.btnNextStage.classList.toggle("hidden", !res.nextStageExists);
      }
    } else {
      els.beltShowcase.classList.add("hidden");
      els.btnNextStage.classList.add("hidden");
      els.summaryTitle.textContent = `Not Quite Yet (${res.pct}%)`;
      els.summaryText.innerHTML = res.mode === "graduation"
        ? `You got <strong>${res.correct} out of ${res.total}</strong> on the Graduation Exam. Practice any stage rules you missed and try again!`
        : `You got <strong>${res.correct} out of ${res.total}</strong> on the first try. Score <strong>80%</strong> or higher to earn your <strong>${res.belt.name}</strong>!`;
    }

    showView("summary");

    const spokenMsg = res.passed
      ? (res.newlyEarnedBelt ? `Congratulations! You earned your ${res.belt.name}!` : "Amazing work! You mastered this stage!")
      : "Good practice! Let's review the rule and try again.";
    AudioEngine.speak(spokenMsg, 0.95);
  }

  function setupVoiceSelector() {
    const select = document.getElementById("voiceSelect");
    const testBtn = document.getElementById("btnTestVoice");
    if (!select) return;

    AudioEngine.onVoicesReady((voices, activeVoice) => {
      select.innerHTML = "";
      voices.forEach(v => {
        const opt = document.createElement("option");
        opt.value = v.voiceURI;
        opt.textContent = v.name.replace(/\s*-\s*English.*$/i, "").replace(/Online \(Natural\)/i, "(Natural)");
        if (activeVoice && v.voiceURI === activeVoice.voiceURI) {
          opt.selected = true;
        }
        select.appendChild(opt);
      });
    });

    select.onchange = () => {
      AudioEngine.setVoice(select.value);
      AudioEngine.speak("Hello! Let's practice spelling together.", 0.94);
    };

    if (testBtn) {
      testBtn.onclick = () => {
        AudioEngine.speak("Hello! Let's practice spelling together.", 0.94);
      };
    }
  }

  function init() {
    SpellerEngine.load();
    SpellerEngine.selectStage(SpellerEngine.state.unlockedStage);
    setupVoiceSelector();
    renderBeltHeader();
    renderStagePills();
    openRuleCard(false);

    if (els.dojoSearch) {
      els.dojoSearch.oninput = () => openDojoPicker(els.dojoSearch.value);
    }

    document.getElementById("btnSpeakRule").onclick = () => AudioEngine.speak(SpellerEngine.getStage().rule_speech, 0.94);
    document.getElementById("btnShowRule").onclick = () => {
      if (SpellerEngine.state.currentMode === "vocab") {
        openDojoPicker(els.dojoSearch ? els.dojoSearch.value : "");
      } else {
        openRuleCard(true);
      }
    };
    document.getElementById("btnSpeakWord").onclick = () => AudioEngine.speakWord(SpellerEngine.getWord());
    document.getElementById("btnSpeakSentence").onclick = () => AudioEngine.speakSentence(SpellerEngine.getWord());

    els.btnBeginChallenge.onclick = () => {
      if (!pendingChallengeTarget) return;
      if (pendingChallengeTarget === "graduation") {
        SpellerEngine.startGraduationChallenge();
      } else {
        SpellerEngine.startChallengeFor(pendingChallengeTarget);
      }
      renderStagePills();
      startWord();
    };
    document.getElementById("btnCancelChallenge").onclick = () => {
      SpellerEngine.selectStage(SpellerEngine.state.unlockedStage);
      renderStagePills();
      openRuleCard(false);
    };

    els.btnClear.onclick = () => {
      SpellerEngine.clearAllSlots();
      setFeedback("Drag or tap tiles into the sound boxes.", "neutral");
      renderBoard();
    };
    els.btnNext.onclick = handleNextWord;

    document.getElementById("btnRetryStage").onclick = () => {
      if (SpellerEngine.state.currentMode === "vocab") {
        SpellerEngine.selectVocabDeck(SpellerEngine.state.currentVocabId);
        startWord();
      } else if (SpellerEngine.state.currentMode === "graduation") {
        SpellerEngine.startGraduationChallenge();
        startWord();
      } else {
        SpellerEngine.selectStage(SpellerEngine.state.currentStageNum);
        renderStagePills();
        openRuleCard(true);
      }
    };

    els.btnNextStage.onclick = () => {
      if (SpellerEngine.state.currentMode === "vocab" || SpellerEngine.state.currentMode === "graduation") {
        openDojoPicker(els.dojoSearch ? els.dojoSearch.value : "");
        return;
      }
      SpellerEngine.selectStage(SpellerEngine.state.currentStageNum + 1);
      renderStagePills();
      openRuleCard(true);
    };

    document.getElementById("btnResetProgress").onclick = () => {
      SpellerEngine.resetProgress();
      renderBeltHeader();
      renderStagePills();
      openRuleCard(false);
    };
  }

  return { init };
})();

document.addEventListener("DOMContentLoaded", () => SpellerUI.init());