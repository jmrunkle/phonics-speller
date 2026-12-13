window.AudioEngine = (() => {
  let selectedVoice = null;

  // Phonetic approximations for TTS fallback (never single letter names)
  const PHONEME_FALLBACKS = {
    short_a: "ah",
    short_e: "eh",
    short_i: "ih",
    short_o: "aw",
    short_u: "uh",
    k: "kuh",
    t: "tuh",
    d: "duh",
    p: "puh",
    b: "buh",
    l: "lll",
    r: "rrr",
    s: "sss",
    z: "zzz",
    n: "nnn",
    m: "mmm"
  };

  function pickBestVoice() {
    if (!("speechSynthesis" in window)) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return;

    const preferredPatterns = [
      /Google US English/i,
      /Microsoft Aria.*Natural/i,
      /Microsoft Jenny.*Natural/i,
      /Samantha/i,
      /en-US/i,
      /en_US/i
    ];

    for (const pattern of preferredPatterns) {
      const match = voices.find(v => pattern.test(v.name) || pattern.test(v.lang));
      if (match) {
        selectedVoice = match;
        break;
      }
    }
  }

  if ("speechSynthesis" in window) {
    pickBestVoice();
    window.speechSynthesis.onvoiceschanged = pickBestVoice;
  }

  function sanitizeForSpeech(text) {
    // Convert any leftover "/k/" notation to spoken form just in case
    return text.replace(/\/([a-z]+)\//gi, (_, sound) => PHONEME_FALLBACKS[sound.toLowerCase()] || sound);
  }

  function speak(text, rate = 0.92) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    if (!selectedVoice) pickBestVoice();

    const utter = new SpeechSynthesisUtterance(sanitizeForSpeech(text));
    if (selectedVoice) utter.voice = selectedVoice;
    utter.lang = "en-US";
    utter.rate = rate;
    window.speechSynthesis.speak(utter);
  }

  function speakPhoneme(slot) {
    // 1. Try pre-recorded MP3 in audio/phonemes/<phoneme_id>.mp3 first
    const audioPath = `audio/phonemes/${slot.phoneme_id}.mp3`;
    const audio = new Audio(audioPath);
    audio.play().catch(() => {
      // 2. Fallback to clipped phonetic TTS approximation
      const approx = PHONEME_FALLBACKS[slot.phoneme_id] || slot.grapheme;
      speak(approx, 0.85);
    });
  }

  return {
    speak,
    speakWord(wordObj) {
      speak(wordObj.word, 0.86);
    },
    speakSentence(wordObj) {
      speak(`${wordObj.word}. ${wordObj.sentence}`, 0.94);
    },
    speakPhoneme
  };
})();