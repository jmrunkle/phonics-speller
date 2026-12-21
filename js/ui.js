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
    btnNextStage: document.getElementById("btnNextStage"),
    collectionView: document.getElementById("collectionView"),
    collectionGrid: document.getElementById("collectionGrid"),
    collectionProgressText: document.getElementById("collectionProgressText"),
    collectionPercentText: document.getElementById("collectionPercentText"),
    collectionProgressFill: document.getElementById("collectionProgressFill"),
    collectionSearch: document.getElementById("collectionSearch"),
    filterAll: document.getElementById("filterAll"),
    filterCollected: document.getElementById("filterCollected"),
    filterLocked: document.getElementById("filterLocked"),
    btnOpenCollection: document.getElementById("btnOpenCollection"),
    btnBackFromCollection: document.getElementById("btnBackFromCollection"),
    dojoCollectionCount: document.getElementById("dojoCollectionCount"),
    btnViewCollectionSummary: document.getElementById("btnViewCollectionSummary"),
    btnProfilePicker: document.getElementById("btnProfilePicker"),
    profileModal: document.getElementById("profileModal"),
    btnCloseProfileModal: document.getElementById("btnCloseProfileModal"),
    profileList: document.getElementById("profileList"),
    createProfileForm: document.getElementById("createProfileForm"),
    avatarPicker: document.getElementById("avatarPicker"),
    newProfileName: document.getElementById("newProfileName"),
    profileFormError: document.getElementById("profileFormError")
  };

  let draggedGrapheme = null;
  let pendingChallengeTarget = null;
  let selectedNewAvatar = SpellerEngine.AVATAR_CHOICES[0];
  let editingProfileId = null;
  let editingProfileAvatar = null;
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
    if (els.collectionView) els.collectionView.classList.toggle("hidden", name !== "collection");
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

  function renderProfileHeader() {
    if (!els.btnProfilePicker) return;
    const active = SpellerEngine.getActiveProfile();
    if (active.isGuest) {
      els.btnProfilePicker.textContent = "🌿 Guest (Untracked) ▾";
      els.btnProfilePicker.classList.add("guest");
    } else {
      els.btnProfilePicker.textContent = `${active.avatar} ${active.name} ▾`;
      els.btnProfilePicker.classList.remove("guest");
    }
  }

  function setProfileFormError(msg) {
    if (!els.profileFormError) return;
    if (msg) {
      els.profileFormError.textContent = msg;
      els.profileFormError.classList.remove("hidden");
    } else {
      els.profileFormError.textContent = "";
      els.profileFormError.classList.add("hidden");
    }
  }

  function renderAvatarPicker() {
    if (!els.avatarPicker) return;
    els.avatarPicker.innerHTML = "";
    SpellerEngine.AVATAR_CHOICES.forEach(emoji => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "avatar-option" + (emoji === selectedNewAvatar ? " selected" : "");
      btn.textContent = emoji;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", emoji === selectedNewAvatar ? "true" : "false");
      btn.setAttribute("aria-label", `Select avatar ${emoji}`);
      btn.onclick = () => {
        selectedNewAvatar = emoji;
        renderAvatarPicker();
      };
      els.avatarPicker.appendChild(btn);
    });
  }

  function applyProfileSwitchUI() {
    AudioEngine.stopAll();
    renderProfileHeader();
    renderBeltHeader();
    renderStagePills();
    openRuleCard(false);
  }

  function renderProfileModal() {
    if (!els.profileList) return;
    const profiles = SpellerEngine.listProfiles();
    const active = SpellerEngine.getActiveProfile();
    els.profileList.innerHTML = "";

    profiles.forEach(p => {
      const isActive = !active.isGuest && active.id === p.id;
      const row = document.createElement("div");
      row.className = "profile-row" + (isActive ? " active" : "");

      if (editingProfileId === p.id) {
        const form = document.createElement("form");
        form.className = "profile-edit-form";

        const editAvatarPicker = document.createElement("div");
        editAvatarPicker.className = "avatar-picker";
        editAvatarPicker.setAttribute("role", "radiogroup");
        editAvatarPicker.setAttribute("aria-label", `Choose avatar for ${p.name}`);

        const editAvatarButtons = [];
        SpellerEngine.AVATAR_CHOICES.forEach(emoji => {
          const avatarBtn = document.createElement("button");
          avatarBtn.type = "button";
          const isSelected = emoji === editingProfileAvatar;
          avatarBtn.className = "avatar-option" + (isSelected ? " selected" : "");
          avatarBtn.textContent = emoji;
          avatarBtn.setAttribute("role", "radio");
          avatarBtn.setAttribute("aria-checked", isSelected ? "true" : "false");
          avatarBtn.setAttribute("aria-label", `Select avatar ${emoji}`);
          avatarBtn.onclick = () => {
            editingProfileAvatar = emoji;
            editAvatarButtons.forEach(({ btn, value }) => {
              const selected = value === editingProfileAvatar;
              btn.classList.toggle("selected", selected);
              btn.setAttribute("aria-checked", selected ? "true" : "false");
            });
          };
          editAvatarButtons.push({ btn: avatarBtn, value: emoji });
          editAvatarPicker.appendChild(avatarBtn);
        });

        const nameRow = document.createElement("div");
        nameRow.className = "profile-rename-row";

        const input = document.createElement("input");
        input.type = "text";
        input.maxLength = 32;
        input.value = p.name;
        input.setAttribute("aria-label", `Edit name for ${p.name}`);

        const saveBtn = document.createElement("button");
        saveBtn.type = "submit";
        saveBtn.className = "btn btn-primary btn-small";
        saveBtn.textContent = "Save";

        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.className = "btn btn-secondary btn-small";
        cancelBtn.textContent = "Cancel";
        cancelBtn.onclick = () => {
          editingProfileId = null;
          editingProfileAvatar = null;
          setProfileFormError("");
          renderProfileModal();
        };

        input.onkeydown = (e) => {
          if (e.key === "Escape") {
            e.stopPropagation();
            editingProfileId = null;
            editingProfileAvatar = null;
            setProfileFormError("");
            renderProfileModal();
          }
        };

        form.onsubmit = (e) => {
          e.preventDefault();
          const res = SpellerEngine.renameProfile(p.id, input.value, editingProfileAvatar);
          if (!res.ok) {
            setProfileFormError(res.error);
            return;
          }
          editingProfileId = null;
          editingProfileAvatar = null;
          setProfileFormError("");
          renderProfileHeader();
          renderProfileModal();
        };

        nameRow.appendChild(input);
        nameRow.appendChild(saveBtn);
        nameRow.appendChild(cancelBtn);
        form.appendChild(editAvatarPicker);
        form.appendChild(nameRow);
        row.appendChild(form);
        els.profileList.appendChild(row);
        requestAnimationFrame(() => input.focus());
        return;
      }

      const selectBtn = document.createElement("button");
      selectBtn.type = "button";
      selectBtn.className = "profile-select-btn";
      const avatarSpan = document.createElement("span");
      avatarSpan.className = "profile-avatar";
      avatarSpan.setAttribute("aria-hidden", "true");
      avatarSpan.textContent = p.avatar;

      const infoDiv = document.createElement("div");
      infoDiv.className = "profile-info";

      const nameDiv = document.createElement("div");
      nameDiv.className = "profile-name";
      nameDiv.textContent = p.name;
      if (isActive) {
        const tag = document.createElement("span");
        tag.className = "profile-active-tag";
        tag.textContent = "Active";
        nameDiv.appendChild(tag);
      }

      const metaDiv = document.createElement("div");
      metaDiv.className = "profile-meta";
      const animalLabel = p.earnedAnimalsCount === 1 ? "animal" : "animals";
      metaDiv.textContent = `${p.highestBelt.name} • ${p.earnedAnimalsCount} ${animalLabel}`;

      infoDiv.appendChild(nameDiv);
      infoDiv.appendChild(metaDiv);
      selectBtn.appendChild(avatarSpan);
      selectBtn.appendChild(infoDiv);
      selectBtn.onclick = () => {
        if (!isActive) {
          SpellerEngine.switchProfile(p.id);
          applyProfileSwitchUI();
        }
        closeProfileModal();
      };

      const actionsDiv = document.createElement("div");
      actionsDiv.className = "profile-row-actions";

      const renameBtn = document.createElement("button");
      renameBtn.type = "button";
      renameBtn.className = "profile-icon-btn";
      renameBtn.textContent = "✏️";
      renameBtn.title = `Edit ${p.name}`;
      renameBtn.setAttribute("aria-label", `Edit ${p.name}`);
      renameBtn.onclick = () => {
        editingProfileId = p.id;
        editingProfileAvatar = p.avatar;
        setProfileFormError("");
        renderProfileModal();
      };

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "profile-icon-btn";
      deleteBtn.textContent = "🗑️";
      deleteBtn.title = `Delete ${p.name}`;
      deleteBtn.setAttribute("aria-label", `Delete ${p.name}`);
      deleteBtn.onclick = () => {
        if (!window.confirm(`Delete profile "${p.name}" and all of its saved progress?`)) {
          return;
        }
        const wasActive = isActive;
        SpellerEngine.deleteProfile(p.id);
        if (wasActive) {
          applyProfileSwitchUI();
        } else {
          renderProfileHeader();
        }
        renderProfileModal();
      };

      actionsDiv.appendChild(renameBtn);
      actionsDiv.appendChild(deleteBtn);
      row.appendChild(selectBtn);
      row.appendChild(actionsDiv);
      els.profileList.appendChild(row);
    });

    // Guest Mode row
    const guestRow = document.createElement("div");
    guestRow.className = "profile-row" + (active.isGuest ? " active" : "");

    const guestBtn = document.createElement("button");
    guestBtn.type = "button";
    guestBtn.className = "profile-select-btn";

    const guestAvatar = document.createElement("span");
    guestAvatar.className = "profile-avatar";
    guestAvatar.setAttribute("aria-hidden", "true");
    guestAvatar.textContent = "🌿";

    const guestInfo = document.createElement("div");
    guestInfo.className = "profile-info";

    const guestName = document.createElement("div");
    guestName.className = "profile-name";
    guestName.textContent = "Guest Mode";
    if (active.isGuest) {
      const tag = document.createElement("span");
      tag.className = "profile-active-tag";
      tag.textContent = "Active";
      guestName.appendChild(tag);
    }

    const guestMeta = document.createElement("div");
    guestMeta.className = "profile-meta";
    guestMeta.textContent = "Untracked session • progress is not saved";

    guestInfo.appendChild(guestName);
    guestInfo.appendChild(guestMeta);
    guestBtn.appendChild(guestAvatar);
    guestBtn.appendChild(guestInfo);
    guestBtn.onclick = () => {
      SpellerEngine.switchProfile(SpellerEngine.GUEST_PROFILE_ID);
      applyProfileSwitchUI();
      closeProfileModal();
    };

    guestRow.appendChild(guestBtn);
    els.profileList.appendChild(guestRow);

    renderAvatarPicker();
  }

  function openProfileModal() {
    if (!els.profileModal) return;
    AudioEngine.stopAll();
    editingProfileId = null;
    editingProfileAvatar = null;
    setProfileFormError("");
    renderProfileModal();
    els.profileModal.classList.remove("hidden");
  }

  function closeProfileModal() {
    if (!els.profileModal) return;
    els.profileModal.classList.add("hidden");
    editingProfileId = null;
    editingProfileAvatar = null;
    setProfileFormError("");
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

    if (graduated) {
      const earnedCount = SpellerEngine.getEarnedAnimalsCount();
      const collBtn = document.createElement("button");
      collBtn.className = "stage-pill" + (currentMode === "collection" ? " active" : "");
      collBtn.innerHTML = `🐾 ${earnedCount}`;
      collBtn.title = `Animal Collection (${earnedCount} / 123 collected)`;
      collBtn.onclick = () => openCollectionView();
      els.stagePills.appendChild(collBtn);
    }
  }

  async function openDojoPicker(filterText = "") {
    showView("dojo");
    const earnedCount = SpellerEngine.getEarnedAnimalsCount();
    const totalAnimals = (window.DOJO_ANIMALS || []).length || 123;
    if (els.dojoCollectionCount) {
      els.dojoCollectionCount.textContent = `${earnedCount} / ${totalAnimals}`;
    }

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
      const animal = SpellerEngine.getAnimalReward(deck.id);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "dojo-card" + (isDone ? " mastered" : "");
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
          <div class="dojo-card-title">${isDone ? "✓ " : ""}${deck.title}</div>
          <span class="dojo-animal-pill ${isDone ? 'earned' : 'locked'}" title="${isDone ? 'Earned: ' + animal.name : 'Reward: ' + animal.name}">
            ${animal.emoji} <span style="font-size:0.75rem;font-weight:700;">${isDone ? '✓' : ''}</span>
          </span>
        </div>
        <div class="dojo-card-meta">${deck.description || ""} • ${deck.wordCount} words</div>
        <div class="dojo-card-reward-label">
          ${isDone ? `<span style="color:var(--success);font-weight:700;">🐾 ${animal.name} (Collected)</span>` : `<span style="color:var(--muted);">Reward: ${animal.emoji} ${animal.name}</span>`}
        </div>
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

  let currentCollectionFilter = "all";

  async function openCollectionView(filter = currentCollectionFilter, searchText = "") {
    showView("collection");
    currentCollectionFilter = filter;
    renderStagePills();
    await ensureMcguffeyManifest();

    const allRewards = SpellerEngine.getAllAnimalRewards();
    const total = allRewards.length;
    const earnedCount = SpellerEngine.getEarnedAnimalsCount();
    const pct = total > 0 ? Math.round((earnedCount / total) * 100) : 0;

    if (els.collectionProgressText) {
      els.collectionProgressText.textContent = `${earnedCount} of ${total}`;
    }
    if (els.collectionPercentText) {
      els.collectionPercentText.textContent = `(${pct}%)`;
    }
    if (els.collectionProgressFill) {
      els.collectionProgressFill.style.width = `${pct}%`;
    }

    if (els.filterAll) els.filterAll.textContent = `All (${total})`;
    if (els.filterCollected) els.filterCollected.textContent = `Collected (${earnedCount})`;
    if (els.filterLocked) els.filterLocked.textContent = `Locked (${total - earnedCount})`;

    [els.filterAll, els.filterCollected, els.filterLocked].forEach(btn => {
      if (btn) btn.classList.toggle("active", btn.dataset.filter === currentCollectionFilter);
    });

    if (!els.collectionGrid) return;
    els.collectionGrid.innerHTML = "";

    const query = (searchText || (els.collectionSearch ? els.collectionSearch.value : "")).trim().toLowerCase();

    const filtered = allRewards.filter(item => {
      if (currentCollectionFilter === "collected" && !item.unlocked) return false;
      if (currentCollectionFilter === "locked" && item.unlocked) return false;
      if (query) {
        const matchesName = item.name.toLowerCase().includes(query);
        const matchesDeck = item.deckTitle.toLowerCase().includes(query);
        if (!matchesName && !matchesDeck) return false;
      }
      return true;
    });

    if (!filtered.length) {
      els.collectionGrid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--muted);padding:30px;">No animals found matching your search.</div>`;
      return;
    }

    filtered.forEach(item => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "collection-card " + (item.unlocked ? "unlocked" : "locked");
      card.setAttribute("title", item.unlocked ? `${item.name} (Collected from ${item.deckTitle})` : `${item.name} (Locked: Complete ${item.deckTitle})`);

      card.innerHTML = `
        <div class="collection-card-emoji">${item.unlocked ? item.emoji : '🔒'}</div>
        <div class="collection-card-name">${item.unlocked ? item.name : '???'}</div>
        <div class="collection-card-lesson" title="${item.deckTitle}">${item.deckTitle}</div>
        <span class="collection-card-status">${item.unlocked ? '✓ Earned' : 'Practice ▶'}</span>
      `;

      card.onclick = async () => {
        if (item.unlocked) {
          AudioEngine.speak(`${item.name}! Collected from ${item.deckTitle}!`, 0.95);
        } else {
          AudioEngine.speak(`${item.name}! Practice ${item.deckTitle} to collect!`, 0.95);
          await startLessonByDeckId(item.deckId);
        }
      };

      els.collectionGrid.appendChild(card);
    });
  }

  async function startLessonByDeckId(deckId) {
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
    const target = allDecks.find(d => d.id === deckId);
    if (!target) return;
    if (target.chunk) {
      loadAndStartMcguffeyDeck(target);
    } else {
      SpellerEngine.selectVocabDeck(target.id);
      renderStagePills();
      startWord();
    }
  }

  function openChallengePrompt(targetStageNum) {
    pendingChallengeTarget = targetStageNum;
    const prereqNum = targetStageNum - 1;
    const prereqStage = SpellerEngine.getStage(prereqNum);
    const belt = SpellerEngine.getBeltForStage(prereqNum);

    els.challengeTitle.textContent = `Jump Straight to Stage ${targetStageNum}?`;
    els.challengeDesc.innerHTML = `Prove you already know <strong>Stage ${prereqNum} (${prereqStage.title})</strong>! Spell <strong>6 quick words</strong> (4 stage rule words + 2 review words), getting 100% on the rule words to earn your <strong>${belt.name}</strong> and unlock Stage ${targetStageNum} immediately.`;
    els.btnBeginChallenge.textContent = "Start 6-Word Skip Test ▶";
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
      els.btnStartStage.textContent = SpellerEngine.state.isRetake ? "Start 6-Word Review ▶" : "Start Practice ▶";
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
      if (SpellerEngine.state.isRetake) {
        els.modeBadge.textContent = `🔄 Stage ${currentStageNum} Review`;
        els.modeBadge.classList.remove("hidden");
      } else {
        els.modeBadge.classList.add("hidden");
      }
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
    const { userSlots, activeSlotIdx, wordSolved, tilePool, revealedPhonemeSlots } = SpellerEngine.state;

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
        const isRevealed = revealedPhonemeSlots && revealedPhonemeSlots.has(idx);
        const earBtn = document.createElement("button");
        earBtn.className = "phoneme-ear";
        earBtn.textContent = isRevealed ? `🔊 ${slot.label}` : "🔊";
        earBtn.title = isRevealed ? `Hear sound ${slot.label}` : "Hear this sound";
        earBtn.setAttribute("aria-label", isRevealed ? `Hear sound ${slot.label}` : `Hear sound ${idx + 1}`);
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
      const animal = res.animal;
      let animalHtml = "";
      if (res.passed) {
        if (res.newlyEarnedAnimal) {
          animalHtml = `
            <div class="reward-celebration-box">
              <div class="reward-sparkle">✨ 🐾 ✨</div>
              <div class="reward-emoji-large">${animal.emoji}</div>
              <div class="reward-congrats">NEW ANIMAL REWARD UNLOCKED!</div>
              <div class="reward-animal-name">${animal.name}</div>
              <div class="reward-animal-sub">Added to your Animal Collection!</div>
            </div>
          `;
          AudioEngine.speak(`Awesome job! You earned the ${animal.name} reward!`, 0.95);
        } else {
          animalHtml = `
            <div class="reward-badge-pill">
              <span style="font-size:1.8rem;">${animal.emoji}</span>
              <div>
                <strong style="font-size:1.05rem;">${animal.name}</strong>
                <div style="font-size:0.8rem;color:var(--success);font-weight:700;">✓ Already in your collection</div>
              </div>
            </div>
          `;
          AudioEngine.speak("Great job practicing your Dojo vocabulary words!", 0.95);
        }
      } else {
        animalHtml = `
          <div class="reward-badge-pill locked">
            <span style="font-size:1.8rem;opacity:0.4;">${animal.emoji}</span>
            <div>
              <strong style="font-size:1.05rem;color:var(--muted);">${animal.name}</strong>
              <div style="font-size:0.8rem;color:var(--warn);font-weight:700;">Score 80% or higher to collect this animal!</div>
            </div>
          </div>
        `;
        AudioEngine.speak("Good practice! Try again to earn this animal reward!", 0.95);
      }

      els.summaryTitle.textContent = `${res.deckTitle} Complete! (${res.pct}%)`;
      els.summaryText.innerHTML = `
        <p style="margin-top:0;">You spelled <strong>${res.correct} out of ${res.total}</strong> vocabulary words right on the first try!</p>
        ${animalHtml}
      `;
      els.btnNextStage.textContent = "Back to Dojo Lessons ➔";
      els.btnNextStage.classList.remove("hidden");
      if (els.btnViewCollectionSummary) {
        els.btnViewCollectionSummary.classList.remove("hidden");
      }
      showView("summary");
      return;
    }

    if (els.btnViewCollectionSummary) {
      els.btnViewCollectionSummary.classList.add("hidden");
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
      if (res.mode === "graduation") {
        els.summaryText.innerHTML = `You got <strong>${res.correct} out of ${res.total}</strong> on the Graduation Exam. Practice any stage rules you missed and try again!`;
      } else if (res.mode === "challenge") {
        els.summaryText.innerHTML = `You got <strong>${res.correct} out of ${res.total}</strong> (${res.ruleWordsCorrect}/${res.ruleWordsTotal} rule words). Skip tests require <strong>100%</strong> on the stage rule words. Review the lesson and try again!`;
      } else if (res.isRetake) {
        els.summaryText.innerHTML = `You got <strong>${res.correct} out of ${res.total}</strong> (${res.ruleWordsCorrect}/${res.ruleWordsTotal} rule words). Re-takes require <strong>100%</strong> on the stage rule words to earn your <strong>${res.belt.name}</strong>!`;
      } else {
        els.summaryText.innerHTML = `You got <strong>${res.correct} out of ${res.total}</strong> on the first try. Score <strong>80%</strong> (at least 8 of 10) to earn your <strong>${res.belt.name}</strong>! Your next attempt will be a 6-word review challenge.`;
      }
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
    renderProfileHeader();
    renderBeltHeader();
    renderStagePills();
    openRuleCard(false);

    if (els.btnProfilePicker) {
      els.btnProfilePicker.onclick = () => openProfileModal();
    }
    if (els.btnCloseProfileModal) {
      els.btnCloseProfileModal.onclick = () => closeProfileModal();
    }
    if (els.profileModal) {
      els.profileModal.onclick = (e) => {
        if (e.target === els.profileModal) closeProfileModal();
      };
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && els.profileModal && !els.profileModal.classList.contains("hidden")) {
        closeProfileModal();
      }
    });
    if (els.createProfileForm) {
      els.createProfileForm.onsubmit = (e) => {
        e.preventDefault();
        const res = SpellerEngine.createProfile(els.newProfileName.value, selectedNewAvatar);
        if (!res.ok) {
          setProfileFormError(res.error);
          return;
        }
        els.newProfileName.value = "";
        setProfileFormError("");
        closeProfileModal();
        applyProfileSwitchUI();
      };
    }

    if (els.dojoSearch) {
      els.dojoSearch.oninput = () => openDojoPicker(els.dojoSearch.value);
    }

    if (els.btnOpenCollection) {
      els.btnOpenCollection.onclick = () => openCollectionView();
    }
    if (els.btnBackFromCollection) {
      els.btnBackFromCollection.onclick = () => openDojoPicker(els.dojoSearch ? els.dojoSearch.value : "");
    }
    if (els.btnViewCollectionSummary) {
      els.btnViewCollectionSummary.onclick = () => openCollectionView();
    }
    if (els.filterAll) {
      els.filterAll.onclick = () => openCollectionView("all");
    }
    if (els.filterCollected) {
      els.filterCollected.onclick = () => openCollectionView("collected");
    }
    if (els.filterLocked) {
      els.filterLocked.onclick = () => openCollectionView("locked");
    }
    if (els.collectionSearch) {
      els.collectionSearch.oninput = () => openCollectionView(currentCollectionFilter, els.collectionSearch.value);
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
      const active = SpellerEngine.getActiveProfile();
      if (!window.confirm(`Reset all saved progress for ${active.name}?`)) {
        return;
      }
      SpellerEngine.resetProgress();
      renderProfileHeader();
      renderBeltHeader();
      renderStagePills();
      openRuleCard(false);
    };
  }

  return { init };
})();

document.addEventListener("DOMContentLoaded", () => SpellerUI.init());