window.CURRICULUM = {
  hints: {
    k_before_eiy: {
      display: "Use 'k' instead of 'c' when the next letter is e, i, or y (like kid or kept).",
      speech: "Use K instead of C when the next letter is E, I, or Y, like kid or kept."
    },
    c_before_aou: {
      display: "Use 'c' before a, o, u, or a consonant (like cat or cup).",
      speech: "Use C before A, O, U, or a consonant, like cat or cup."
    },
    ck_after_short: {
      display: "Listen right before /k/ - it is a single short vowel, so use 'ck'!",
      speech: "Listen right before {phoneme:k}. It is a single short vowel, so use C K!"
    },
    k_after_consonant: {
      display: "There is another consonant right before /k/, so use 'k' alone (not 'ck').",
      speech: "There is another consonant right before {phoneme:k}, so use K alone, not C K."
    }
  },
  stages: [
    {
      stage: 1,
      title: "Initial /k/: c vs. k",
      rule_display: "Both 'c' and 'k' can spell the /k/ sound at the start of a word. Use 'k' before e, i, or y. Use 'c' before a, o, u, or another consonant.",
      rule_speech: "Both C and K can spell the {phoneme:k} sound at the start of a word. Use K before E, I, or Y. Use C before A, O, U, or another consonant.",
      examples: [
        { html: "<span>k</span>id", note: "before i" },
        { html: "<span>k</span>ept", note: "before e" },
        { html: "<span>c</span>at", note: "before a" },
        { html: "<span>c</span>up", note: "before u" }
      ],
      unlock_threshold: 0.8,
      words: [
        {
          id: "cat_01",
          word: "cat",
          sentence: "The black cat curled up on the rug.",
          slots: [
            { phoneme_id: "k", label: "/k/", grapheme: "c", distractors: ["k"], hint_key: "c_before_aou" },
            { phoneme_id: "short_a", label: "/ă/", grapheme: "a", distractors: ["o", "e"] },
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] }
          ]
        },
        {
          id: "kid_01",
          word: "kid",
          sentence: "The happy kid rode a red bike.",
          slots: [
            { phoneme_id: "k", label: "/k/", grapheme: "k", distractors: ["c"], hint_key: "k_before_eiy" },
            { phoneme_id: "short_i", label: "/ĭ/", grapheme: "i", distractors: ["e", "a"] },
            { phoneme_id: "d", label: "/d/", grapheme: "d", distractors: ["b"] }
          ]
        },
        {
          id: "cup_01",
          word: "cup",
          sentence: "Please put your cup on the table.",
          slots: [
            { phoneme_id: "k", label: "/k/", grapheme: "c", distractors: ["k"], hint_key: "c_before_aou" },
            { phoneme_id: "short_u", label: "/ŭ/", grapheme: "u", distractors: ["o", "a"] },
            { phoneme_id: "p", label: "/p/", grapheme: "p", distractors: ["b"] }
          ]
        },
        {
          id: "kept_01",
          word: "kept",
          sentence: "She kept her shells in a glass jar.",
          slots: [
            { phoneme_id: "k", label: "/k/", grapheme: "k", distractors: ["c"], hint_key: "k_before_eiy" },
            { phoneme_id: "short_e", label: "/ĕ/", grapheme: "e", distractors: ["i", "a"] },
            { phoneme_id: "p", label: "/p/", grapheme: "p", distractors: ["b"] },
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] }
          ]
        },
        {
          id: "clap_01",
          word: "clap",
          sentence: "Clap your hands at the end of the song.",
          slots: [
            { phoneme_id: "k", label: "/k/", grapheme: "c", distractors: ["k"], hint_key: "c_before_aou" },
            { phoneme_id: "l", label: "/l/", grapheme: "l", distractors: ["r"] },
            { phoneme_id: "short_a", label: "/ă/", grapheme: "a", distractors: ["o"] },
            { phoneme_id: "p", label: "/p/", grapheme: "p", distractors: ["b"] }
          ]
        },
        {
          id: "skin_01",
          word: "skin",
          sentence: "An apple has smooth red skin.",
          slots: [
            { phoneme_id: "s", label: "/s/", grapheme: "s", distractors: ["z"] },
            { phoneme_id: "k", label: "/k/", grapheme: "k", distractors: ["c"], hint_key: "k_before_eiy" },
            { phoneme_id: "short_i", label: "/ĭ/", grapheme: "i", distractors: ["e"] },
            { phoneme_id: "n", label: "/n/", grapheme: "n", distractors: ["m"] }
          ]
        }
      ]
    },
    {
      stage: 2,
      title: "Final /k/: ck vs. k",
      rule_display: "At the end of a short word, use 'ck' right after a single short vowel. Use 'k' alone if another consonant comes before the /k/ sound.",
      rule_speech: "At the end of a short word, use C K right after a single short vowel. Use K alone if another consonant comes before the {phoneme:k} sound.",
      examples: [
        { html: "du<span>ck</span>", note: "after short u" },
        { html: "sti<span>ck</span>", note: "after short i" },
        { html: "mil<span>k</span>", note: "after consonant l" },
        { html: "des<span>k</span>", note: "after consonant s" }
      ],
      unlock_threshold: 0.8,
      words: [
        {
          id: "duck_01",
          word: "duck",
          sentence: "The yellow duck splashed in the pond.",
          slots: [
            { phoneme_id: "d", label: "/d/", grapheme: "d", distractors: ["b"] },
            { phoneme_id: "short_u", label: "/ŭ/", grapheme: "u", distractors: ["a", "o"] },
            { phoneme_id: "k", label: "/k/", grapheme: "ck", distractors: ["k", "c"], hint_key: "ck_after_short" }
          ]
        },
        {
          id: "milk_01",
          word: "milk",
          sentence: "Pour cold milk onto your cereal.",
          slots: [
            { phoneme_id: "m", label: "/m/", grapheme: "m", distractors: ["n"] },
            { phoneme_id: "short_i", label: "/ĭ/", grapheme: "i", distractors: ["e"] },
            { phoneme_id: "l", label: "/l/", grapheme: "l", distractors: ["r"] },
            { phoneme_id: "k", label: "/k/", grapheme: "k", distractors: ["ck"], hint_key: "k_after_consonant" }
          ]
        },
        {
          id: "stick_01",
          word: "stick",
          sentence: "The dog carried a long stick.",
          slots: [
            { phoneme_id: "s", label: "/s/", grapheme: "s", distractors: ["z"] },
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] },
            { phoneme_id: "short_i", label: "/ĭ/", grapheme: "i", distractors: ["e"] },
            { phoneme_id: "k", label: "/k/", grapheme: "ck", distractors: ["k"], hint_key: "ck_after_short" }
          ]
        },
        {
          id: "desk_01",
          word: "desk",
          sentence: "Keep your pencils neat on your desk.",
          slots: [
            { phoneme_id: "d", label: "/d/", grapheme: "d", distractors: ["b"] },
            { phoneme_id: "short_e", label: "/ĕ/", grapheme: "e", distractors: ["i", "a"] },
            { phoneme_id: "s", label: "/s/", grapheme: "s", distractors: ["z"] },
            { phoneme_id: "k", label: "/k/", grapheme: "k", distractors: ["ck"], hint_key: "k_after_consonant" }
          ]
        },
        {
          id: "clock_01",
          word: "clock",
          sentence: "The clock on the wall ticked loudly.",
          slots: [
            { phoneme_id: "k", label: "/k/", grapheme: "c", distractors: ["k"], hint_key: "c_before_aou" },
            { phoneme_id: "l", label: "/l/", grapheme: "l", distractors: ["r"] },
            { phoneme_id: "short_o", label: "/ŏ/", grapheme: "o", distractors: ["a", "u"] },
            { phoneme_id: "k", label: "/k/", grapheme: "ck", distractors: ["k"], hint_key: "ck_after_short" }
          ]
        },
        {
          id: "pink_01",
          word: "pink",
          sentence: "She painted a bright pink flower.",
          slots: [
            { phoneme_id: "p", label: "/p/", grapheme: "p", distractors: ["b"] },
            { phoneme_id: "short_i", label: "/ĭ/", grapheme: "i", distractors: ["e"] },
            { phoneme_id: "n", label: "/n/", grapheme: "n", distractors: ["m"] },
            { phoneme_id: "k", label: "/k/", grapheme: "k", distractors: ["ck"], hint_key: "k_after_consonant" }
          ]
        }
      ]
    }
  ]
};