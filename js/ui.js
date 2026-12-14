window.SpellerUI = (() => {
  const els = {
    stagePills: document.getElementById("stagePills"),
    ruleView: document.getElementById("ruleView"),
    practiceView: document.getElementById("practiceView"),
    summaryView: document.getElementById("summaryView"),
    ruleStageBadge: document.getElementById("ruleStageBadge"),
    ruleTitle: document.getElementById("ruleTitle"),
    ruleExplanation: document.getElementById("ruleExplanation"),
    ruleExamples: document.getElementById("ruleExamples"),
    progressFill: document.getElementById("progressFill"),
    progressLabel: document.getElementById("progressLabel"),
    elkoninRow: document.getElementById("elkoninRow"),
    feedbackBox: document.getElementById("feedbackBox"),
    tileTray: document.getElementById("tileTray"),
    btnCheck: document.getElementById("btnCheck"),
    btnNext: document.getElementById("btnNext"),
    btnClear: document.getElementById("btnClear"),
    summaryTitle: document.getElementById("summaryTitle"),
    summaryText: document.getElementById("summaryText"),
    btnNextStage: document.getElementById("btnNextStage")
  };

  let draggedGrapheme = null;

  function showView(name) {
    els.ruleView.classList.toggle("hidden", name !== "rule");
    els.practiceView.classList.toggle("hidden", name !== "practice");
    els.summaryView.classList.toggle("hidden", name !== "summary");
  }

  function setFeedback(text, type) {
    els.feedbackBox.textContent = text;
    els.feedbackBox.className = `feedback-box feedback-${type}`;
  }

  function renderStagePills() {
    const { unlockedStage, currentStageNum } = SpellerEngine.state;
    els.stagePills.innerHTML = "";
    CURRICULUM.stages.forEach(st => {
      const locked = st.stage > unlockedStage;
      const btn = document.createElement("button");
      btn.className = "stage-pill" +
        (st.stage === currentStageNum ? " active" : "") +
        (locked ? " locked" : "");
      btn.textContent = `${locked ? "🔒 " : ""}Stage ${st.stage}`;
      btn.onclick = () => {
        if (locked) return;
        SpellerEngine.selectStage(st.stage);
        renderStagePills();
        openRuleCard(true);
      };
      els.stagePills.appendChild(btn);
    });
  }

  function openRuleCard(autoSpeak = false) {
    const st = SpellerEngine.getStage();
    els.ruleStageBadge.textContent = `Stage ${st.stage} of ${CURRICULUM.stages.length}`;
    els.ruleTitle.textContent = st.title;
    els.ruleExplanation.textContent = st.rule_display;
    els.ruleExamples.innerHTML = st.examples.map(ex =>
      `<div class="example-chip">${ex.html}<div class="example-note">${ex.note}</div></div>`
    ).join("");
    showView("rule");
    if (autoSpeak) AudioEngine.speak(st.rule_speech, 0.94);
  }

  function startWord() {
    SpellerEngine.initWord();
    const stage = SpellerEngine.getStage();
    const idx = SpellerEngine.state.wordIndex;

    els.progressFill.style.width = `${(idx / stage.words.length) * 100}%`;
    els.progressLabel.textContent = `Word ${idx + 1} / ${stage.words.length}`;

    setFeedback("Drag or tap tiles into the sound boxes.", "neutral");
    els.btnCheck.classList.remove("hidden");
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

    // 1. Elkonin Sound Boxes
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
      box.textContent = val || "";

      // Click empty box to focus cursor; click filled box to clear it
      box.onclick = () => {
        if (wordSolved) return;
        if (userSlots[idx]) {
          SpellerEngine.clearSlot(idx);
        } else {
          SpellerEngine.state.activeSlotIdx = idx;
        }
        renderBoard();
      };

      // HTML5 Drag-and-Drop targets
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

      const earBtn = document.createElement("button");
      earBtn.className = "phoneme-ear";
      earBtn.textContent = `👂 ${slot.label}`;
      earBtn.onclick = () => AudioEngine.speakPhoneme(slot);

      col.appendChild(box);
      col.appendChild(earBtn);
      els.elkoninRow.appendChild(col);
    });

    // 2. Draggable + Tappable Tile Tray
    els.tileTray.innerHTML = "";
    tilePool.forEach(grapheme => {
      const tile = document.createElement("button");
      tile.className = "tile";
      tile.textContent = grapheme;
      tile.draggable = true;

      // Tap support
      tile.onclick = () => handleDrop(grapheme, null);

      // Desktop drag support
      tile.ondragstart = (e) => {
        draggedGrapheme = grapheme;
        tile.classList.add("dragging");
        e.dataTransfer.setData("text/plain", grapheme);
      };
      tile.ondragend = () => {
        draggedGrapheme = null;
        tile.classList.remove("dragging");
      };

      // Touch drag support (tablets / touch Chromebooks)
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
      els.btnCheck.classList.add("hidden");
      els.btnClear.classList.add("hidden");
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
    const res = SpellerEngine.completeStage();
    els.progressFill.style.width = "100%";
    renderStagePills();

    els.summaryTitle.textContent = res.passed
      ? `Stage ${res.stageNum} Mastered! (${res.pct}%)`
      : `Stage ${res.stageNum} Practice (${res.pct}%)`;

    els.summaryText.innerHTML = res.passed
      ? `You spelled <strong>${res.correct} out of ${res.total}</strong> words right on the very first try!`
      : `You got <strong>${res.correct} out of ${res.total}</strong> on the first try. Score <strong>80%</strong> or higher to unlock the next stage!`;

    els.btnNextStage.classList.toggle("hidden", !(res.passed && res.nextStageExists));
    showView("summary");
    AudioEngine.speak(
      res.passed ? "Amazing work! You mastered this stage!" : "Good practice! Let's try again to unlock the next stage.",
      0.95
    );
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
        // Strip verbose "Microsoft ... Online (Natural) - English (United States)" clutter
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
    setupVoiceSelector();
    renderStagePills();
    openRuleCard(false);

    document.getElementById("btnSpeakRule").onclick = () => AudioEngine.speak(SpellerEngine.getStage().rule_speech, 0.94);
    document.getElementById("btnStartStage").onclick = () => startWord();
    document.getElementById("btnShowRule").onclick = () => openRuleCard(true);
    document.getElementById("btnSpeakWord").onclick = () => AudioEngine.speakWord(SpellerEngine.getWord());
    document.getElementById("btnSpeakSentence").onclick = () => AudioEngine.speakSentence(SpellerEngine.getWord());

    els.btnClear.onclick = () => {
      SpellerEngine.clearAllSlots();
      setFeedback("Drag or tap tiles into the sound boxes.", "neutral");
      renderBoard();
    };
    els.btnCheck.onclick = () => runCheck();
    els.btnNext.onclick = () => {
      const stage = SpellerEngine.getStage();
      if (SpellerEngine.state.wordIndex + 1 < stage.words.length) {
        SpellerEngine.state.wordIndex++;
        startWord();
      } else {
        showSummary();
      }
    };

    document.getElementById("btnRetryStage").onclick = () => {
      SpellerEngine.selectStage(SpellerEngine.state.currentStageNum);
      openRuleCard(true);
    };
    els.btnNextStage.onclick = () => {
      SpellerEngine.selectStage(SpellerEngine.state.currentStageNum + 1);
      renderStagePills();
      openRuleCard(true);
    };
    document.getElementById("btnResetProgress").onclick = () => {
      SpellerEngine.resetProgress();
      renderStagePills();
      openRuleCard(false);
    };
  }

  return { init };
})();

document.addEventListener("DOMContentLoaded", () => SpellerUI.init());