# Refined Curriculum Architecture: Distractor Words, 10-Word Base Sets, and Spiral Retakes

## 1. Key Principles & User Clarifications

1. **Non-Exception Distractors (Not Rule Exceptions)**:
   - Do **not** use tricky exceptions (like `bus`, `gas`, `if`) to teach the rule.
   - For **FLOSS (Stage 3)**: Use standard CVC words ending in other consonants (e.g. `bet`, `pun`, `bug`, `cat`, `cup`) where the word does *not* end in /f/, /l/, /s/, or /z/. This explicitly teaches learners *why* the rule applies only to F, L, S, Z and stops overgeneralization (e.g. spelling `bett` or `punn`).
   - For **Stage 10 (Wild Old Words)**: Use 4-letter words with short vowels and standard closed endings from earlier stages (e.g. `kits`, `cots`, `mobs`, `tent`, `camp`, `help`, `milk`, `desk`) to contrast with long-vowel `-old`, `-ild`, `-ind`, `-olt`, `-ost`.
   - For **Stage 17 (1-1-1 Doubling)**: Contrast standard 1-1-1 doubling with base words that already have 2 consonants (e.g. `jumping`, `resting`, `hunting`, `standing`) where no doubling occurs.

2. **Spiral Review from Earlier Lessons**:
   - Rather than inventing artificial one-off distractors in every stage, leverage spiral review from earlier mastered lessons (Stages 1 to $N-1$).
   - This prevents pattern autopilot and continuously maintains phonics retention across all previously learned belts.

3. **10-Word Base Samples for First-Pass (80% Passing = Allows 2 Mistakes)**:
   - Expand the base curriculum stages to **10 words** (e.g. 5–6 rule target words + paired contrast/distractor words, or 10 staged words).
   - Scoring 80% on 10 words means $\ge 8/10$ correct, cleanly allowing **two mistakes** on first-pass attempts.

4. **Retakes and Bypasses (6 Words Total)**:
   - **4 rule-based words** sampled from the target stage.
   - **2 review/distractor words** randomly sampled from earlier stages (Stage 1 to $N-1$).
   - **Passing requirement**: Must score **100% on all 4 rule-based words** (4/4 on the current rule) and at least 5/6 (83%) overall, demonstrating both current rule mastery and retention of earlier rules.

---

## 2. Session Flow Architecture

```mermaid
flowchart TD
    Start[User Starts Stage Session] --> ModeCheck{Is First Pass or Retake/Bypass?}

    ModeCheck -- First Pass --> GenFirstPass[Select 10 Words: Rule Examples & Distractor Words]
    ModeCheck -- Retake / Bypass --> GenRetake[Sample 6 Words: 4 Rule Target Words + 2 Earlier Review Words]

    GenFirstPass --> PlayFirstPass[Play 10 Words Session]
    PlayFirstPass --> EvalFirstPass{Score >= 80% e.g. 8/10?}
    EvalFirstPass -- Yes --> BeltAwarded[Grant Belt & Unlock Next Stage]
    EvalFirstPass -- No --> FailFirstPass[Record First Pass Attempted. Offer Retake]

    GenRetake --> PlayRetake[Play 6 Words Session]
    PlayRetake --> EvalRetake{4/4 Rule Words Correct AND Total >= 5/6?}
    EvalRetake -- Yes --> RetakePass[Promote / Unlock Target Stage]
    EvalRetake -- No --> RetakeFail[Offer Another Retake Session]
```

---

## 3. Curriculum Audit & Word Set Plan

### Stage 1: Initial /k/ (`c` vs `k`) (10 Words)
- Rule words with `c` before a, o, u: `cat`, `cup`, `cob`, `cap`, `cut`
- Rule words with `k` before e, i, y: `kid`, `kit`, `ken`, `kin`, `keg`
- Perfect 50/50 balance (5 `c` and 5 `k`).

### Stage 2: Final /k/ (`ck` vs `k`) (10 Words)
- Short vowel + `ck`: `duck`, `sock`, `back`, `neck`, `lock`
- Consonant before `k`: `milk`, `desk`, `pink`, `task`, `mask`
- Perfect 50/50 balance (5 `ck` and 5 `k`).

### Stage 3: FLOSS Rule (10 Words: 5 FLOSS + 5 Distractor Words)
- **FLOSS Examples (5 words)**:
  - `bell` (ends in `ll`, distractor `l`)
  - `puff` (ends in `ff`, distractor `f`)
  - `miss` (ends in `ss`, distractor `s`)
  - `buzz` (ends in `zz`, distractor `z`)
  - `cuff` (ends in `ff`, distractor `f`)
- **Non-FLOSS Distractor Words (5 words with same onsets / short vowels, single consonant endings)**:
  - `bet` (starts like `bell`, ends in single `t`, distractors: `tt`, `d`)
  - `pun` (starts like `puff`, ends in single `n`, distractors: `nn`, `m`)
  - `bug` (starts like `buzz`, ends in single `g`, distractors: `gg`, `k`)
  - `mud` (short u, ends in single `d`, distractors: `dd`, `t`)
  - `cup` (starts like `cuff`, ends in single `p`, distractors: `pp`, `b`)
- **New Hint Key**:
  - `floss_single_consonant`:
    - display: "This word ends in a sound other than /f/, /l/, /s/, or /z/—so use a single consonant, not a double letter!"
    - speech: "This word ends in a sound other than F, L, S, or Z. Use a single consonant, not a double letter!"

### Stage 10: Wild Old Words (10 Words: 5 Wild Old + 5 Closed-Syllable Distractors)
- **Wild Old Words (5 words)**: `kind`, `cold`, `wild`, `most`, `gold`
- **Short-Vowel Distractors (5 words with 4 letters and closed endings)**:
  - `cots` (short o before `-ts`, distractors: `oa`, `o-e`)
  - `mobs` (short o before `-bs`, distractors: `oa`, `o-e`)
  - `tent` (short e before `-nt`, distractors: `ee`, `ea`)
  - `camp` (short a before `-mp`, distractors: `ai`, `a-e`)
  - `milk` (short i before `-lk`, distractors: `i-e`, `igh`)

### Stage 17: 1-1-1 Suffix Doubling (10 Words: 5 Doubling + 5 Distractor Non-Doubling)
- **Doubling Words (5 words)**: `hopping`, `runner`, `clapped`, `sitting`, `stopped`
- **Non-Doubling Words (5 words - 2 consonants after vowel)**:
  - `jumping` (base `jump` ends in `mp` $\rightarrow$ no double)
  - `resting` (base `rest` ends in `st` $\rightarrow$ no double)
  - `hunting` (base `hunt` ends in `nt` $\rightarrow$ no double)
  - `standing` (base `stand` ends in `nd` $\rightarrow$ no double)
  - `helping` (base `help` ends in `lp` $\rightarrow$ no double)

---

## 4. Engine Implementation Details ([`js/engine.js`](js/engine.js))

### Persistent State
```javascript
state.stageHistory = {
  // [stageNum]: { firstPassAttempted: boolean, firstPassPassed: boolean }
};
```

### Word Tagging
Words in [`data/curriculum.js`](data/curriculum.js) will have:
- `is_distractor: true` (or `is_rule_word: true`)
- Stage origin metadata if pulled from prior lessons.

### Retake & Bypass Sampling Function
```javascript
function sampleRetakeWords(stageNum) {
  const currentStage = getStage(stageNum);
  const ruleWords = currentStage.words.filter(w => !w.is_distractor);

  // Pick 4 rule words from the current stage
  const pickedRuleWords = shuffle(ruleWords).slice(0, Math.min(4, ruleWords.length));
  pickedRuleWords.forEach(w => w._mustPass = true);

  // Pick 2 review words from earlier stages (1 to stageNum - 1)
  const priorWords = [];
  for (let s = 1; s < stageNum; s++) {
    const st = getStage(s);
    if (st && st.words) priorWords.push(...st.words);
  }

  let pickedReviewWords = [];
  if (priorWords.length > 0) {
    pickedReviewWords = shuffle(priorWords).slice(0, 2);
    pickedReviewWords.forEach(w => w._mustPass = false);
  } else {
    // Stage 1 has no prior stages: sample 2 other words from Stage 1
    const remaining = currentStage.words.filter(w => !pickedRuleWords.includes(w));
    pickedReviewWords = shuffle(remaining).slice(0, 2);
    pickedReviewWords.forEach(w => w._mustPass = true);
  }

  return shuffle([...pickedRuleWords, ...pickedReviewWords]);
}
```

### Session Evaluation Logic in [`completeSession()`](js/engine.js:269)
```javascript
if (state.currentMode === "stage") {
  const isRetake = state.stageHistory[stage.stage]?.firstPassAttempted;
  if (!isRetake) {
    // First pass: 10 words, >= 80% (allows 2 mistakes)
    const passed = (correct / total) >= 0.8;
    ...
  } else {
    // Retake: 6 words (4 rule + 2 review).
    // Requires 100% on the 4 rule words AND >= 5/6 overall (allowing at most 1 mistake on review words)
    const ruleWordsSolved = state.sessionWords.every(
      (w, idx) => !w._mustPass || state.firstTryIndices.has(idx)
    );
    const passed = ruleWordsSolved && correct >= 5;
    ...
  }
}
```
