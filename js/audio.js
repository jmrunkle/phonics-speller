window.AudioEngine = (() => {
  const VOICE_STORAGE_KEY = "phonics_speller_voice";
  let selectedVoice = null;
  let activePlaybackId = 0;
  let voicesReadyCallback = null;

  const PHONEME_FALLBACKS = {
    short_a: "ah",
    short_e: "eh",
    short_i: "ih",
    short_o: "aw",
    short_u: "uh",
    k: "k",
    t: "t",
    d: "d",
    p: "p",
    b: "b",
    l: "lll",
    r: "rrr",
    s: "sss",
    z: "zzz",
    n: "nnn",
    m: "mmm"
  };

  function getEnglishVoices() {
    if (!("speechSynthesis" in window)) return [];
    const all = window.speechSynthesis.getVoices();
    const en = all.filter(v => /^en[-_]/i.test(v.lang));
    return en.length ? en : all;
  }

  function pickBestVoice() {
    const voices = getEnglishVoices();
    if (!voices.length) return;

    // 1. Check if the user previously picked a specific voice
    const savedURI = localStorage.getItem(VOICE_STORAGE_KEY);
    if (savedURI) {
      const savedMatch = voices.find(v => v.voiceURI === savedURI);
      if (savedMatch) {
        selectedVoice = savedMatch;
        if (voicesReadyCallback) voicesReadyCallback(voices, selectedVoice);
        return;
      }
    }

    // 2. Otherwise auto-select the highest-quality natural voice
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

    if (!selectedVoice) selectedVoice = voices[0];
    if (voicesReadyCallback) voicesReadyCallback(voices, selectedVoice);
  }

  function setVoice(voiceURI) {
    const voices = getEnglishVoices();
    const match = voices.find(v => v.voiceURI === voiceURI);
    if (match) {
      selectedVoice = match;
      localStorage.setItem(VOICE_STORAGE_KEY, match.voiceURI);
    }
  }

  function onVoicesReady(cb) {
    voicesReadyCallback = cb;
    const voices = getEnglishVoices();
    if (voices.length) {
      if (!selectedVoice) pickBestVoice();
      else cb(voices, selectedVoice);
    }
  }

  if ("speechSynthesis" in window) {
    pickBestVoice();
    window.speechSynthesis.onvoiceschanged = pickBestVoice;
  }

  function stopAll() {
    activePlaybackId++;
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  function playTtsSegment(text, rate, playbackId) {
    return new Promise((resolve) => {
      if (!("speechSynthesis" in window) || !text.trim() || playbackId !== activePlaybackId) {
        resolve();
        return;
      }
      if (!selectedVoice) pickBestVoice();

      const utter = new SpeechSynthesisUtterance(text.trim());
      if (selectedVoice) utter.voice = selectedVoice;
      utter.lang = "en-US";
      utter.rate = rate;
      utter.onend = () => resolve();
      utter.onerror = () => resolve();
      window.speechSynthesis.speak(utter);
    });
  }

  function playPhonemeSegment(phonemeId, rate, playbackId) {
    return new Promise((resolve) => {
      if (playbackId !== activePlaybackId) {
        resolve();
        return;
      }
      const audio = new Audio(`audio/phonemes/${phonemeId}.mp3`);
      audio.onended = () => resolve();
      audio.onerror = () => {
        const fallback = PHONEME_FALLBACKS[phonemeId] || phonemeId;
        playTtsSegment(fallback, rate, playbackId).then(resolve);
      };
      audio.play().catch(() => {
        const fallback = PHONEME_FALLBACKS[phonemeId] || phonemeId;
        playTtsSegment(fallback, rate, playbackId).then(resolve);
      });
    });
  }

  async function speak(text, rate = 0.92) {
    stopAll();
    const playbackId = activePlaybackId;
    const parts = text.split(/(\{phoneme:[a-z0-9_]+\})/gi);

    for (const part of parts) {
      if (playbackId !== activePlaybackId) break;
      if (!part) continue;

      const match = part.match(/^\{phoneme:([a-z0-9_]+)\}$/i);
      if (match) {
        await playPhonemeSegment(match[1], rate, playbackId);
      } else {
        await playTtsSegment(part, rate, playbackId);
      }
    }
  }

  function speakPhoneme(slot) {
    stopAll();
    const playbackId = activePlaybackId;
    playPhonemeSegment(slot.phoneme_id, 0.85, playbackId);
  }

  return {
    stopAll,
    speak,
    speakWord(wordObj) {
      speak(wordObj.word, 0.86);
    },
    speakSentence(wordObj) {
      speak(`${wordObj.word}. ${wordObj.sentence}`, 0.94);
    },
    speakPhoneme,
    setVoice,
    onVoicesReady
  };
})();
