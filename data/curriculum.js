window.CURRICULUM = {
  hints: {
    // Stage 1: Initial c vs k
    k_before_eiy: {
      display: "Use 'k' instead of 'c' when the next letter is e, i, or y (like kid or kept).",
      speech: "Use K instead of C when the next letter is E, I, or Y, like kid or kept."
    },
    c_before_aou: {
      display: "Use 'c' before a, o, u, or a consonant (like cat or cup).",
      speech: "Use C before A, O, U, or a consonant, like cat or cup."
    },

    // Stage 2: Final ck vs k
    ck_after_short: {
      display: "Listen right before /k/—it is a single short vowel, so use 'ck'!",
      speech: "Listen right before {phoneme:k}. It is a single short vowel, so use C K!"
    },
    k_after_consonant: {
      display: "There is another consonant right before /k/, so use 'k' alone (not 'ck').",
      speech: "There is another consonant right before {phoneme:k}, so use K alone, not C K."
    },

    // Stage 3: FLOSS rule (ff, ll, ss, zz)
    floss_double: {
      display: "Short word, one short vowel, ending in /f/, /l/, /s/, or /z/—double the last letter!",
      speech: "This is a short word with one short vowel ending in {phoneme:f}, {phoneme:l}, {phoneme:s}, or {phoneme:z}. Double the final letter!"
    },
    floss_no_double: {
      display: "Only double f, l, s, or z at the end—other consonants stay single.",
      speech: "Only double F, L, S, or Z at the end of a short vowel word. Other consonants stay single."
    },

    // Stage 4: Digraphs (sh, ch, th, wh, ng)
    digraph_sh_vs_ch: {
      display: "Listen closely: /sh/ is a quiet continuous breath, while /ch/ is a sharp pop.",
      speech: "Listen closely. {phoneme:sh} is a quiet steady sound, while {phoneme:ch} is a sharp pop."
    },
    digraph_th: {
      display: "Put your tongue gently between your teeth for the /th/ sound.",
      speech: "Put your tongue gently between your teeth for the {phoneme:th_unvoiced} sound."
    },
    digraph_ng: {
      display: "That ring-bell sound at the end is spelled 'ng' in one box.",
      speech: "That {phoneme:ng} sound at the end is spelled N G in one sound box."
    },

    // Stage 5: Consonant Blends (2 sounds = 2 boxes)
    blend_two_boxes: {
      display: "Blends keep both sounds! Put one consonant in each box.",
      speech: "Blends keep both sounds. Put one consonant in each sound box."
    },

    // Stage 6: Silent E (VCe)
    vce_long_vowel: {
      display: "The vowel says its long name because Silent E jumps over one consonant!",
      speech: "The vowel says its long name because Silent E jumps over one consonant. Choose the vowel dash E tile."
    },
    vce_k_not_ck: {
      display: "The vowel is long, not short—so use 'k' with Silent E, never 'ck'.",
      speech: "The vowel is long, not short, so use K with Silent E, never C K."
    },

    // Stage 7: Final ch vs tch
    tch_after_short: {
      display: "Right after a single short vowel, spell final /ch/ with 'tch'!",
      speech: "Right after a single short vowel, spell final {phoneme:ch} with T C H!"
    },
    ch_after_consonant_or_team: {
      display: "There is a consonant or vowel team before /ch/, so use 'ch' alone.",
      speech: "There is a consonant or vowel team before {phoneme:ch}, so use C H alone."
    },

    // Stage 8: Final ge vs dge
    dge_after_short: {
      display: "English words never end in 'j'. Right after a single short vowel, spell /j/ with 'dge'!",
      speech: "English words never end in J. Right after a single short vowel, spell {phoneme:j} with D G E!"
    },
    ge_after_long_or_consonant: {
      display: "After a long vowel or a consonant, spell final /j/ with 'ge' (not 'dge').",
      speech: "After a long vowel or a consonant, spell final {phoneme:j} with G E, not D G E."
    },

    // Stage 9: R-Controlled Vowels (ar, or, er, ir, ur)
    r_controlled_ar_or: {
      display: "Listen for /ar/ as in star versus /or/ as in fork.",
      speech: "Listen for {phoneme:ar} as in star, versus {phoneme:or} as in fork."
    },
    r_controlled_er: {
      display: "Bossy R makes e, i, and u all say /er/. Check which vowel team fits this word.",
      speech: "Bossy R makes E, I, and U all say {phoneme:er}. Check which spelling fits this word."
    },

    // Stage 10: Long Vowel Teams (ai/ay, ee/ea, oa/ow, igh)
    ai_middle_ay_end: {
      display: "Use 'ai' in the middle of a word, and 'ay' at the end of a word for /ā/.",
      speech: "Use A I in the middle of a word, and A Y at the end of a word for {phoneme:long_a}."
    },
    oa_middle_ow_end: {
      display: "Use 'oa' in the middle of a word, and 'ow' at the end for /ō/.",
      speech: "Use O A in the middle of a word, and O W at the end for {phoneme:long_o}."
    },
    vowel_team_long_e: {
      display: "Both 'ee' and 'ea' spell /ē/—think about which team belongs in this word.",
      speech: "Both E E and E A spell {phoneme:long_e}. Think about which team belongs in this word."
    },
    igh_long_i: {
      display: "Three letters 'igh' work together in one box to spell /ī/!",
      speech: "Three letters I G H work together in one box to spell {phoneme:long_i}!"
    },

    // Stage 11: Diphthongs & Complex Vowels (oi/oy, ou/ow, au/aw)
    oi_middle_oy_end: {
      display: "Use 'oi' in the middle of a word, and 'oy' at the end for /oi/.",
      speech: "Use O I in the middle of a word, and O Y at the end for {phoneme:oi}."
    },
    ou_middle_ow_end_or_nl: {
      display: "Use 'ou' in the middle, and 'ow' at the end (or before a single n or l) for /ou/.",
      speech: "Use O U in the middle, and O W at the end, or before a single N or L, for {phoneme:ou}."
    },
    au_middle_aw_end: {
      display: "Use 'au' in the middle of a word, and 'aw' at the end (or before n/l) for /aw/.",
      speech: "Use A U in the middle of a word, and A W at the end for {phoneme:aw}."
    },

    // Stage 12: Soft C & Soft G (ce/ci/cy, ge/gi/gy)
    soft_c_before_eiy: {
      display: "When C is followed by e, i, or y, it softens to the /s/ sound!",
      speech: "When C is followed by E, I, or Y, it softens to the {phoneme:s} sound!"
    },
    soft_g_before_eiy: {
      display: "When G is followed by e, i, or y, it often softens to the /j/ sound!",
      speech: "When G is followed by E, I, or Y, it often softens to the {phoneme:j} sound!"
    }
  },

  stages: [
    // =========================================================================
    // STAGE 1: White Belt — Initial /k/: c vs. k
    // =========================================================================
    {
      stage: 1,
      title: "Initial /k/: c vs. k",
      unlock_threshold: 0.8,
      rule_display: "Both c and k spell /k/ at the start of a word. Use k before e, i, or y. Use c before a, o, u, or another consonant.",
      rule_speech: "Both C and K can spell the {phoneme:k} sound at the start of a word. Use K before E, I, or Y. Use C before A, O, U, or another consonant.",
      examples: [
        { html: "<span>c</span>at", note: "c before a" },
        { html: "<span>k</span>id", note: "k before i" },
        { html: "<span>c</span>up", note: "c before u" },
        { html: "<span>k</span>ept", note: "k before e" }
      ],
      words: [
        {
          word: "cat",
          sentence: "The black cat curled up on the rug.",
          slots: [
            { phoneme_id: "k", label: "/k/", grapheme: "c", distractors: ["k"], hint_key: "c_before_aou" },
            { phoneme_id: "short_a", label: "/ă/", grapheme: "a", distractors: ["o", "u"] },
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d", "p"] }
          ]
        },
        {
          word: "kid",
          sentence: "Every kid in the class got a sticker.",
          slots: [
            { phoneme_id: "k", label: "/k/", grapheme: "k", distractors: ["c"], hint_key: "k_before_eiy" },
            { phoneme_id: "short_i", label: "/ĭ/", grapheme: "i", distractors: ["e", "a"] },
            { phoneme_id: "d", label: "/d/", grapheme: "d", distractors: ["t", "b"] }
          ]
        },
        {
          word: "cup",
          sentence: "Fill the blue cup with cold water.",
          slots: [
            { phoneme_id: "k", label: "/k/", grapheme: "c", distractors: ["k"], hint_key: "c_before_aou" },
            { phoneme_id: "short_u", label: "/ŭ/", grapheme: "u", distractors: ["o", "a"] },
            { phoneme_id: "p", label: "/p/", grapheme: "p", distractors: ["b", "t"] }
          ]
        },
        {
          word: "kit",
          sentence: "We packed a first aid kit for camping.",
          slots: [
            { phoneme_id: "k", label: "/k/", grapheme: "k", distractors: ["c"], hint_key: "k_before_eiy" },
            { phoneme_id: "short_i", label: "/ĭ/", grapheme: "i", distractors: ["a", "e"] },
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d", "p"] }
          ]
        },
        {
          word: "cob",
          sentence: "We ate sweet corn on the cob.",
          slots: [
            { phoneme_id: "k", label: "/k/", grapheme: "c", distractors: ["k"], hint_key: "c_before_aou" },
            { phoneme_id: "short_o", label: "/ŏ/", grapheme: "o", distractors: ["a", "u"] },
            { phoneme_id: "b", label: "/b/", grapheme: "b", distractors: ["d", "p"] }
          ]
        },
        {
          word: "ken",
          sentence: "Our neighbor Ken waved from his porch.",
          slots: [
            { phoneme_id: "k", label: "/k/", grapheme: "k", distractors: ["c"], hint_key: "k_before_eiy" },
            { phoneme_id: "short_e", label: "/ĕ/", grapheme: "e", distractors: ["i", "a"] },
            { phoneme_id: "n", label: "/n/", grapheme: "n", distractors: ["m", "t"] }
          ]
        },
        {
          word: "cap",
          sentence: "Put on your baseball cap before going outside.",
          slots: [
            { phoneme_id: "k", label: "/k/", grapheme: "c", distractors: ["k"], hint_key: "c_before_aou" },
            { phoneme_id: "short_a", label: "/ă/", grapheme: "a", distractors: ["o", "e"] },
            { phoneme_id: "p", label: "/p/", grapheme: "p", distractors: ["b", "t"] }
          ]
        },
        {
          word: "kin",
          sentence: "All of our friends and kin gathered for dinner.",
          slots: [
            { phoneme_id: "k", label: "/k/", grapheme: "k", distractors: ["c"], hint_key: "k_before_eiy" },
            { phoneme_id: "short_i", label: "/ĭ/", grapheme: "i", distractors: ["e", "u"] },
            { phoneme_id: "n", label: "/n/", grapheme: "n", distractors: ["m", "d"] }
          ]
        }
      ]
    },

    // =========================================================================
    // STAGE 2: Yellow Belt — Final /k/: ck vs. k
    // =========================================================================
    {
      stage: 2,
      title: "Final /k/: ck vs. k",
      unlock_threshold: 0.8,
      rule_display: "At the end of a short word, use ck right after a single short vowel. Use k alone if another consonant comes right before /k/.",
      rule_speech: "At the end of a short word, use C K right after a single short vowel. Use K alone if another consonant comes before the {phoneme:k} sound.",
      examples: [
        { html: "du<span>ck</span>", note: "short u → ck" },
        { html: "mi<span>lk</span>", note: "consonant l → k" },
        { html: "so<span>ck</span>", note: "short o → ck" },
        { html: "de<span>sk</span>", note: "consonant s → k" }
      ],
      words: [
        {
          word: "duck",
          sentence: "A yellow duck swam across the pond.",
          slots: [
            { phoneme_id: "d", label: "/d/", grapheme: "d", distractors: ["b", "t"] },
            { phoneme_id: "short_u", label: "/ŭ/", grapheme: "u", distractors: ["o", "a"] },
            { phoneme_id: "k", label: "/k/", grapheme: "ck", distractors: ["k", "c"], hint_key: "ck_after_short" }
          ]
        },
        {
          word: "milk",
          sentence: "Pour cold milk over your cereal.",
          slots: [
            { phoneme_id: "m", label: "/m/", grapheme: "m", distractors: ["n"] },
            { phoneme_id: "short_i", label: "/ĭ/", grapheme: "i", distractors: ["e", "a"] },
            { phoneme_id: "l", label: "/l/", grapheme: "l", distractors: ["r"] },
            { phoneme_id: "k", label: "/k/", grapheme: "k", distractors: ["ck", "c"], hint_key: "k_after_consonant" }
          ]
        },
        {
          word: "sock",
          sentence: "I found my missing striped sock under the bed.",
          slots: [
            { phoneme_id: "s", label: "/s/", grapheme: "s", distractors: ["z"] },
            { phoneme_id: "short_o", label: "/ŏ/", grapheme: "o", distractors: ["a", "u"] },
            { phoneme_id: "k", label: "/k/", grapheme: "ck", distractors: ["k", "c"], hint_key: "ck_after_short" }
          ]
        },
        {
          word: "desk",
          sentence: "Keep your pencils neat on top of your desk.",
          slots: [
            { phoneme_id: "d", label: "/d/", grapheme: "d", distractors: ["b"] },
            { phoneme_id: "short_e", label: "/ĕ/", grapheme: "e", distractors: ["i", "a"] },
            { phoneme_id: "s", label: "/s/", grapheme: "s", distractors: ["z"] },
            { phoneme_id: "k", label: "/k/", grapheme: "k", distractors: ["ck", "c"], hint_key: "k_after_consonant" }
          ]
        },
        {
          word: "back",
          sentence: "Please put the book back on the shelf.",
          slots: [
            { phoneme_id: "b", label: "/b/", grapheme: "b", distractors: ["d", "p"] },
            { phoneme_id: "short_a", label: "/ă/", grapheme: "a", distractors: ["o", "e"] },
            { phoneme_id: "k", label: "/k/", grapheme: "ck", distractors: ["k", "c"], hint_key: "ck_after_short" }
          ]
        },
        {
          word: "pink",
          sentence: "The sunset turned the clouds bright pink.",
          slots: [
            { phoneme_id: "p", label: "/p/", grapheme: "p", distractors: ["b"] },
            { phoneme_id: "short_i", label: "/ĭ/", grapheme: "i", distractors: ["e", "a"] },
            { phoneme_id: "n", label: "/n/", grapheme: "n", distractors: ["m"] },
            { phoneme_id: "k", label: "/k/", grapheme: "k", distractors: ["ck", "c"], hint_key: "k_after_consonant" }
          ]
        },
        {
          word: "neck",
          sentence: "A giraffe has a very long neck.",
          slots: [
            { phoneme_id: "n", label: "/n/", grapheme: "n", distractors: ["m"] },
            { phoneme_id: "short_e", label: "/ĕ/", grapheme: "e", distractors: ["i", "a"] },
            { phoneme_id: "k", label: "/k/", grapheme: "ck", distractors: ["k", "c"], hint_key: "ck_after_short" }
          ]
        },
        {
          word: "task",
          sentence: "Feeding the dog is my morning task.",
          slots: [
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] },
            { phoneme_id: "short_a", label: "/ă/", grapheme: "a", distractors: ["o", "u"] },
            { phoneme_id: "s", label: "/s/", grapheme: "s", distractors: ["z"] },
            { phoneme_id: "k", label: "/k/", grapheme: "k", distractors: ["ck", "c"], hint_key: "k_after_consonant" }
          ]
        }
      ]
    },

    // =========================================================================
    // STAGE 3: Orange Belt — The FLOSS Rule (ff, ll, ss, zz)
    // =========================================================================
    {
      stage: 3,
      title: "The FLOSS Rule: ff, ll, ss, zz",
      unlock_threshold: 0.8,
      rule_display: "In a short one-syllable word with one short vowel, double the final f, l, s, or z.",
      rule_speech: "In a short one-syllable word with one short vowel, double the final {phoneme:f}, {phoneme:l}, {phoneme:s}, or {phoneme:z}.",
      examples: [
        { html: "be<span>ll</span>", note: "short e + l → ll" },
        { html: "pu<span>ff</span>", note: "short u + f → ff" },
        { html: "mi<span>ss</span>", note: "short i + s → ss" },
        { html: "bu<span>zz</span>", note: "short u + z → zz" }
      ],
      words: [
        {
          word: "bell",
          sentence: "Ring the brass bell to call everyone inside.",
          slots: [
            { phoneme_id: "b", label: "/b/", grapheme: "b", distractors: ["d"] },
            { phoneme_id: "short_e", label: "/ĕ/", grapheme: "e", distractors: ["i", "a"] },
            { phoneme_id: "l", label: "/l/", grapheme: "ll", distractors: ["l"], hint_key: "floss_double" }
          ]
        },
        {
          word: "puff",
          sentence: "A little puff of smoke rose from the candle.",
          slots: [
            { phoneme_id: "p", label: "/p/", grapheme: "p", distractors: ["b"] },
            { phoneme_id: "short_u", label: "/ŭ/", grapheme: "u", distractors: ["o", "a"] },
            { phoneme_id: "f", label: "/f/", grapheme: "ff", distractors: ["f"], hint_key: "floss_double" }
          ]
        },
        {
          word: "miss",
          sentence: "Hurry so we do not miss the train.",
          slots: [
            { phoneme_id: "m", label: "/m/", grapheme: "m", distractors: ["n"] },
            { phoneme_id: "short_i", label: "/ĭ/", grapheme: "i", distractors: ["e", "a"] },
            { phoneme_id: "s", label: "/s/", grapheme: "ss", distractors: ["s"], hint_key: "floss_double" }
          ]
        },
        {
          word: "buzz",
          sentence: "We heard a honeybee buzz near the flowers.",
          slots: [
            { phoneme_id: "b", label: "/b/", grapheme: "b", distractors: ["p"] },
            { phoneme_id: "short_u", label: "/ŭ/", grapheme: "u", distractors: ["o", "a"] },
            { phoneme_id: "z", label: "/z/", grapheme: "zz", distractors: ["z", "s"], hint_key: "floss_double" }
          ]
        },
        {
          word: "hill",
          sentence: "We rode our sleds down the snowy hill.",
          slots: [
            { phoneme_id: "h", label: "/h/", grapheme: "h", distractors: ["w"] },
            { phoneme_id: "short_i", label: "/ĭ/", grapheme: "i", distractors: ["e", "a"] },
            { phoneme_id: "l", label: "/l/", grapheme: "ll", distractors: ["l"], hint_key: "floss_double" }
          ]
        },
        {
          word: "toss",
          sentence: "Toss the beanbag into the basket.",
          slots: [
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] },
            { phoneme_id: "short_o", label: "/ŏ/", grapheme: "o", distractors: ["a", "u"] },
            { phoneme_id: "s", label: "/s/", grapheme: "ss", distractors: ["s"], hint_key: "floss_double" }
          ]
        },
        {
          word: "off",
          sentence: "Please turn off the kitchen light.",
          slots: [
            { phoneme_id: "short_o", label: "/ŏ/", grapheme: "o", distractors: ["a", "u"] },
            { phoneme_id: "f", label: "/f/", grapheme: "ff", distractors: ["f"], hint_key: "floss_double" }
          ]
        },
        {
          word: "jazz",
          sentence: "The band played lively jazz music.",
          slots: [
            { phoneme_id: "j", label: "/j/", grapheme: "j", distractors: ["g"] },
            { phoneme_id: "short_a", label: "/ă/", grapheme: "a", distractors: ["o", "e"] },
            { phoneme_id: "z", label: "/z/", grapheme: "zz", distractors: ["z", "s"], hint_key: "floss_double" }
          ]
        }
      ]
    },

    // =========================================================================
    // STAGE 4: Green Belt — Consonant Digraphs (sh, ch, th, wh, ng)
    // =========================================================================
    {
      stage: 4,
      title: "Consonant Digraphs: sh, ch, th, wh, ng",
      unlock_threshold: 0.8,
      rule_display: "Two letters team up to make ONE brand-new sound in a single box: sh, ch, th, wh, and ng.",
      rule_speech: "Two letters team up to make one brand-new sound in a single box: {phoneme:sh}, {phoneme:ch}, {phoneme:th_unvoiced}, {phoneme:w}, and {phoneme:ng}.",
      examples: [
        { html: "<span>sh</span>ip", note: "sh = /sh/" },
        { html: "<span>ch</span>in", note: "ch = /ch/" },
        { html: "pa<span>th</span>", note: "th = /th/" },
        { html: "ri<span>ng</span>", note: "ng = /ng/" }
      ],
      words: [
        {
          word: "ship",
          sentence: "A tall sailing ship crossed the harbor.",
          slots: [
            { phoneme_id: "sh", label: "/sh/", grapheme: "sh", distractors: ["ch", "s"], hint_key: "digraph_sh_vs_ch" },
            { phoneme_id: "short_i", label: "/ĭ/", grapheme: "i", distractors: ["e", "a"] },
            { phoneme_id: "p", label: "/p/", grapheme: "p", distractors: ["b"] }
          ]
        },
        {
          word: "chin",
          sentence: "Rest your chin in your hands while you think.",
          slots: [
            { phoneme_id: "ch", label: "/ch/", grapheme: "ch", distractors: ["sh", "t"], hint_key: "digraph_sh_vs_ch" },
            { phoneme_id: "short_i", label: "/ĭ/", grapheme: "i", distractors: ["e", "a"] },
            { phoneme_id: "n", label: "/n/", grapheme: "n", distractors: ["m"] }
          ]
        },
        {
          word: "path",
          sentence: "Follow the stone path through the garden.",
          slots: [
            { phoneme_id: "p", label: "/p/", grapheme: "p", distractors: ["b"] },
            { phoneme_id: "short_a", label: "/ă/", grapheme: "a", distractors: ["o", "u"] },
            { phoneme_id: "th_unvoiced", label: "/th/", grapheme: "th", distractors: ["f", "s"], hint_key: "digraph_th" }
          ]
        },
        {
          word: "ring",
          sentence: "She wore a silver ring on her finger.",
          slots: [
            { phoneme_id: "r", label: "/r/", grapheme: "r", distractors: ["l"] },
            { phoneme_id: "short_i", label: "/ĭ/", grapheme: "i", distractors: ["e", "a"] },
            { phoneme_id: "ng", label: "/ng/", grapheme: "ng", distractors: ["n", "nk"], hint_key: "digraph_ng" }
          ]
        },
        {
          word: "whip",
          sentence: "Use a whisk to whip the cream until fluffy.",
          slots: [
            { phoneme_id: "w", label: "/wh/", grapheme: "wh", distractors: ["w", "h"] },
            { phoneme_id: "short_i", label: "/ĭ/", grapheme: "i", distractors: ["e", "a"] },
            { phoneme_id: "p", label: "/p/", grapheme: "p", distractors: ["b"] }
          ]
        },
        {
          word: "chop",
          sentence: "Help me chop the carrots for soup.",
          slots: [
            { phoneme_id: "ch", label: "/ch/", grapheme: "ch", distractors: ["sh", "c"], hint_key: "digraph_sh_vs_ch" },
            { phoneme_id: "short_o", label: "/ŏ/", grapheme: "o", distractors: ["a", "u"] },
            { phoneme_id: "p", label: "/p/", grapheme: "p", distractors: ["b"] }
          ]
        },
        {
          word: "moth",
          sentence: "A fuzzy white moth fluttered near the porch lamp.",
          slots: [
            { phoneme_id: "m", label: "/m/", grapheme: "m", distractors: ["n"] },
            { phoneme_id: "short_o", label: "/ŏ/", grapheme: "o", distractors: ["a", "u"] },
            { phoneme_id: "th_unvoiced", label: "/th/", grapheme: "th", distractors: ["f", "sh"], hint_key: "digraph_th" }
          ]
        },
        {
          word: "song",
          sentence: "We sang our favorite song in the car.",
          slots: [
            { phoneme_id: "s", label: "/s/", grapheme: "s", distractors: ["z"] },
            { phoneme_id: "short_o", label: "/ŏ/", grapheme: "o", distractors: ["a", "u"] },
            { phoneme_id: "ng", label: "/ng/", grapheme: "ng", distractors: ["n", "nk"], hint_key: "digraph_ng" }
          ]
        }
      ]
    },

    // =========================================================================
    // STAGE 5: Blue Belt — Initial & Final Consonant Blends
    // =========================================================================
    {
      stage: 5,
      title: "Consonant Blends (4-Sound Words)",
      unlock_threshold: 0.8,
      rule_display: "In a consonant blend, each letter keeps its own sound—so every sound gets its own box.",
      rule_speech: "In a consonant blend, each letter keeps its own sound, so every sound gets its own box. For example, frog has four sounds: {phoneme:f}, {phoneme:r}, {phoneme:short_o}, {phoneme:g}.",
      examples: [
        { html: "<span>fr</span>og", note: "f + r = 2 boxes" },
        { html: "<span>st</span>op", note: "s + t = 2 boxes" },
        { html: "ha<span>nd</span>", note: "n + d = 2 boxes" },
        { html: "ju<span>mp</span>", note: "m + p = 2 boxes" }
      ],
      words: [
        {
          word: "frog",
          sentence: "A green frog leaped onto the lily pad.",
          slots: [
            { phoneme_id: "f", label: "/f/", grapheme: "f", distractors: ["v"], hint_key: "blend_two_boxes" },
            { phoneme_id: "r", label: "/r/", grapheme: "r", distractors: ["l"], hint_key: "blend_two_boxes" },
            { phoneme_id: "short_o", label: "/ŏ/", grapheme: "o", distractors: ["a", "u"] },
            { phoneme_id: "g", label: "/g/", grapheme: "g", distractors: ["k"] }
          ]
        },
        {
          word: "stop",
          sentence: "Always stop and look both ways before crossing.",
          slots: [
            { phoneme_id: "s", label: "/s/", grapheme: "s", distractors: ["z"], hint_key: "blend_two_boxes" },
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"], hint_key: "blend_two_boxes" },
            { phoneme_id: "short_o", label: "/ŏ/", grapheme: "o", distractors: ["a", "u"] },
            { phoneme_id: "p", label: "/p/", grapheme: "p", distractors: ["b"] }
          ]
        },
        {
          word: "hand",
          sentence: "Raise your hand when you know the answer.",
          slots: [
            { phoneme_id: "h", label: "/h/", grapheme: "h", distractors: ["w"] },
            { phoneme_id: "short_a", label: "/ă/", grapheme: "a", distractors: ["e", "o"] },
            { phoneme_id: "n", label: "/n/", grapheme: "n", distractors: ["m"], hint_key: "blend_two_boxes" },
            { phoneme_id: "d", label: "/d/", grapheme: "d", distractors: ["t"], hint_key: "blend_two_boxes" }
          ]
        },
        {
          word: "jump",
          sentence: "How high can you jump on the trampoline?",
          slots: [
            { phoneme_id: "j", label: "/j/", grapheme: "j", distractors: ["g"] },
            { phoneme_id: "short_u", label: "/ŭ/", grapheme: "u", distractors: ["o", "a"] },
            { phoneme_id: "m", label: "/m/", grapheme: "m", distractors: ["n"], hint_key: "blend_two_boxes" },
            { phoneme_id: "p", label: "/p/", grapheme: "p", distractors: ["b"], hint_key: "blend_two_boxes" }
          ]
        },
        {
          word: "clap",
          sentence: "Everyone began to clap at the end of the play.",
          slots: [
            { phoneme_id: "k", label: "/k/", grapheme: "c", distractors: ["k"], hint_key: "c_before_aou" },
            { phoneme_id: "l", label: "/l/", grapheme: "l", distractors: ["r"] },
            { phoneme_id: "short_a", label: "/ă/", grapheme: "a", distractors: ["o", "e"] },
            { phoneme_id: "p", label: "/p/", grapheme: "p", distractors: ["b"] }
          ]
        },
        {
          word: "swim",
          sentence: "We love to swim in the pool during summer.",
          slots: [
            { phoneme_id: "s", label: "/s/", grapheme: "s", distractors: ["z"] },
            { phoneme_id: "w", label: "/w/", grapheme: "w", distractors: ["r"] },
            { phoneme_id: "short_i", label: "/ĭ/", grapheme: "i", distractors: ["e", "a"] },
            { phoneme_id: "m", label: "/m/", grapheme: "m", distractors: ["n"] }
          ]
        },
        {
          word: "nest",
          sentence: "Three tiny blue eggs rested in the bird nest.",
          slots: [
            { phoneme_id: "n", label: "/n/", grapheme: "n", distractors: ["m"] },
            { phoneme_id: "short_e", label: "/ĕ/", grapheme: "e", distractors: ["i", "a"] },
            { phoneme_id: "s", label: "/s/", grapheme: "s", distractors: ["z"] },
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] }
          ]
        },
        {
          word: "drum",
          sentence: "He tapped a steady beat on the snare drum.",
          slots: [
            { phoneme_id: "d", label: "/d/", grapheme: "d", distractors: ["b"] },
            { phoneme_id: "r", label: "/r/", grapheme: "r", distractors: ["l"] },
            { phoneme_id: "short_u", label: "/ŭ/", grapheme: "u", distractors: ["o", "a"] },
            { phoneme_id: "m", label: "/m/", grapheme: "m", distractors: ["n"] }
          ]
        }
      ]
    },

    // =========================================================================
    // STAGE 6: Purple Belt — Silent E (VCe Long Vowels)
    // =========================================================================
    {
      stage: 6,
      title: "Magic Silent E (a-e, i-e, o-e, u-e)",
      unlock_threshold: 0.8,
      rule_display: "A silent e at the end jumps over one consonant to make the vowel say its long name!",
      rule_speech: "A silent E at the end jumps over one consonant to make the vowel say its long name: {phoneme:long_a}, {phoneme:long_i}, {phoneme:long_o}, or {phoneme:long_u}.",
      examples: [
        { html: "c<span>a</span>k<span>e</span>", note: "a-e = /ā/" },
        { html: "b<span>i</span>k<span>e</span>", note: "i-e = /ī/" },
        { html: "h<span>o</span>m<span>e</span>", note: "o-e = /ō/" },
        { html: "fl<span>u</span>t<span>e</span>", note: "u-e = /ū/" }
      ],
      words: [
        {
          word: "cake",
          sentence: "We lit seven candles on the birthday cake.",
          slots: [
            { phoneme_id: "k", label: "/k/", grapheme: "c", distractors: ["k"], hint_key: "c_before_aou" },
            { phoneme_id: "long_a", label: "/ā/", grapheme: "a-e", distractors: ["a"], hint_key: "vce_long_vowel" },
            { phoneme_id: "k", label: "/k/", grapheme: "k", distractors: ["ck"], hint_key: "vce_k_not_ck" }
          ]
        },
        {
          word: "bike",
          sentence: "She rode her red bike down the driveway.",
          slots: [
            { phoneme_id: "b", label: "/b/", grapheme: "b", distractors: ["d"] },
            { phoneme_id: "long_i", label: "/ī/", grapheme: "i-e", distractors: ["i"], hint_key: "vce_long_vowel" },
            { phoneme_id: "k", label: "/k/", grapheme: "k", distractors: ["ck"], hint_key: "vce_k_not_ck" }
          ]
        },
        {
          word: "home",
          sentence: "After the park, we walked straight home.",
          slots: [
            { phoneme_id: "h", label: "/h/", grapheme: "h", distractors: ["w"] },
            { phoneme_id: "long_o", label: "/ō/", grapheme: "o-e", distractors: ["o"], hint_key: "vce_long_vowel" },
            { phoneme_id: "m", label: "/m/", grapheme: "m", distractors: ["n"] }
          ]
        },
        {
          word: "flute",
          sentence: "The silver flute plays high, clear notes.",
          slots: [
            { phoneme_id: "f", label: "/f/", grapheme: "f", distractors: ["v"] },
            { phoneme_id: "l", label: "/l/", grapheme: "l", distractors: ["r"] },
            { phoneme_id: "long_u", label: "/ū/", grapheme: "u-e", distractors: ["u"], hint_key: "vce_long_vowel" },
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] }
          ]
        },
        {
          word: "kite",
          sentence: "A breezy afternoon is perfect for flying a kite.",
          slots: [
            { phoneme_id: "k", label: "/k/", grapheme: "k", distractors: ["c"], hint_key: "k_before_eiy" },
            { phoneme_id: "long_i", label: "/ī/", grapheme: "i-e", distractors: ["i"], hint_key: "vce_long_vowel" },
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] }
          ]
        },
        {
          word: "rope",
          sentence: "Tie the boat tightly with a thick rope.",
          slots: [
            { phoneme_id: "r", label: "/r/", grapheme: "r", distractors: ["l"] },
            { phoneme_id: "long_o", label: "/ō/", grapheme: "o-e", distractors: ["o"], hint_key: "vce_long_vowel" },
            { phoneme_id: "p", label: "/p/", grapheme: "p", distractors: ["b"] }
          ]
        },
        {
          word: "gate",
          sentence: "Close the backyard gate so the puppy stays safe.",
          slots: [
            { phoneme_id: "g", label: "/g/", grapheme: "g", distractors: ["j"] },
            { phoneme_id: "long_a", label: "/ā/", grapheme: "a-e", distractors: ["a"], hint_key: "vce_long_vowel" },
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] }
          ]
        },
        {
          word: "tune",
          sentence: "She hummed a cheerful tune while painting.",
          slots: [
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] },
            { phoneme_id: "long_u", label: "/ū/", grapheme: "u-e", distractors: ["u"], hint_key: "vce_long_vowel" },
            { phoneme_id: "n", label: "/n/", grapheme: "n", distractors: ["m"] }
          ]
        }
      ]
    },

    // =========================================================================
    // STAGE 7: Brown Belt — Final /ch/: tch vs. ch
    // =========================================================================
    {
      stage: 7,
      title: "Final /ch/: tch vs. ch",
      unlock_threshold: 0.8,
      rule_display: "At the end of a short word, use tch right after a single short vowel. Use ch after a consonant or vowel team.",
      rule_speech: "At the end of a short word, use T C H right after a single short vowel. Use C H after a consonant or vowel team for the {phoneme:ch} sound.",
      examples: [
        { html: "ca<span>tch</span>", note: "short a → tch" },
        { html: "be<span>nch</span>", note: "consonant n → ch" },
        { html: "pi<span>tch</span>", note: "short i → tch" },
        { html: "lu<span>nch</span>", note: "consonant n → ch" }
      ],
      words: [
        {
          word: "catch",
          sentence: "Reach up with both hands to catch the ball.",
          slots: [
            { phoneme_id: "k", label: "/k/", grapheme: "c", distractors: ["k"], hint_key: "c_before_aou" },
            { phoneme_id: "short_a", label: "/ă/", grapheme: "a", distractors: ["o", "e"] },
            { phoneme_id: "ch", label: "/ch/", grapheme: "tch", distractors: ["ch"], hint_key: "tch_after_short" }
          ]
        },
        {
          word: "bench",
          sentence: "We sat on a wooden bench under the oak tree.",
          slots: [
            { phoneme_id: "b", label: "/b/", grapheme: "b", distractors: ["d"] },
            { phoneme_id: "short_e", label: "/ĕ/", grapheme: "e", distractors: ["i", "a"] },
            { phoneme_id: "n", label: "/n/", grapheme: "n", distractors: ["m"] },
            { phoneme_id: "ch", label: "/ch/", grapheme: "ch", distractors: ["tch"], hint_key: "ch_after_consonant_or_team" }
          ]
        },
        {
          word: "pitch",
          sentence: "The pitcher threw a fast pitch over home plate.",
          slots: [
            { phoneme_id: "p", label: "/p/", grapheme: "p", distractors: ["b"] },
            { phoneme_id: "short_i", label: "/ĭ/", grapheme: "i", distractors: ["e", "a"] },
            { phoneme_id: "ch", label: "/ch/", grapheme: "tch", distractors: ["ch"], hint_key: "tch_after_short" }
          ]
        },
        {
          word: "lunch",
          sentence: "We packed sandwiches and apples for lunch.",
          slots: [
            { phoneme_id: "l", label: "/l/", grapheme: "l", distractors: ["r"] },
            { phoneme_id: "short_u", label: "/ŭ/", grapheme: "u", distractors: ["o", "a"] },
            { phoneme_id: "n", label: "/n/", grapheme: "n", distractors: ["m"] },
            { phoneme_id: "ch", label: "/ch/", grapheme: "ch", distractors: ["tch"], hint_key: "ch_after_consonant_or_team" }
          ]
        },
        {
          word: "match",
          sentence: "Find two socks that match each other.",
          slots: [
            { phoneme_id: "m", label: "/m/", grapheme: "m", distractors: ["n"] },
            { phoneme_id: "short_a", label: "/ă/", grapheme: "a", distractors: ["o", "e"] },
            { phoneme_id: "ch", label: "/ch/", grapheme: "tch", distractors: ["ch"], hint_key: "tch_after_short" }
          ]
        },
        {
          word: "ranch",
          sentence: "Horses grazed across the wide green ranch.",
          slots: [
            { phoneme_id: "r", label: "/r/", grapheme: "r", distractors: ["l"] },
            { phoneme_id: "short_a", label: "/ă/", grapheme: "a", distractors: ["o", "u"] },
            { phoneme_id: "n", label: "/n/", grapheme: "n", distractors: ["m"] },
            { phoneme_id: "ch", label: "/ch/", grapheme: "ch", distractors: ["tch"], hint_key: "ch_after_consonant_or_team" }
          ]
        },
        {
          word: "fetch",
          sentence: "Our golden retriever loves to play fetch.",
          slots: [
            { phoneme_id: "f", label: "/f/", grapheme: "f", distractors: ["v"] },
            { phoneme_id: "short_e", label: "/ĕ/", grapheme: "e", distractors: ["i", "a"] },
            { phoneme_id: "ch", label: "/ch/", grapheme: "tch", distractors: ["ch"], hint_key: "tch_after_short" }
          ]
        },
        {
          word: "torch",
          sentence: "The explorer carried a bright torch into the cave.",
          slots: [
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] },
            { phoneme_id: "or", label: "/or/", grapheme: "or", distractors: ["ar", "er"] },
            { phoneme_id: "ch", label: "/ch/", grapheme: "ch", distractors: ["tch"], hint_key: "ch_after_consonant_or_team" }
          ]
        }
      ]
    },

    // =========================================================================
    // STAGE 8: Red Belt — Final /j/: dge vs. ge
    // =========================================================================
    {
      stage: 8,
      title: "Final /j/: dge vs. ge",
      unlock_threshold: 0.8,
      rule_display: "English words never end in j. Use dge right after a single short vowel, and ge after a long vowel or consonant.",
      rule_speech: "English words never end in J. Use D G E right after a single short vowel, and G E after a long vowel or consonant for the {phoneme:j} sound.",
      examples: [
        { html: "bri<span>dge</span>", note: "short i → dge" },
        { html: "ca<span>ge</span>", note: "long a → ge" },
        { html: "fu<span>dge</span>", note: "short u → dge" },
        { html: "la<span>rge</span>", note: "consonant r → ge" }
      ],
      words: [
        {
          word: "bridge",
          sentence: "We walked across the wooden bridge over the creek.",
          slots: [
            { phoneme_id: "b", label: "/b/", grapheme: "b", distractors: ["d"] },
            { phoneme_id: "r", label: "/r/", grapheme: "r", distractors: ["l"] },
            { phoneme_id: "short_i", label: "/ĭ/", grapheme: "i", distractors: ["e", "a"] },
            { phoneme_id: "j", label: "/j/", grapheme: "dge", distractors: ["ge", "j"], hint_key: "dge_after_short" }
          ]
        },
        {
          word: "cage",
          sentence: "The parakeet hopped onto the swing inside its cage.",
          slots: [
            { phoneme_id: "k", label: "/k/", grapheme: "c", distractors: ["k"], hint_key: "c_before_aou" },
            { phoneme_id: "long_a", label: "/ā/", grapheme: "a", distractors: ["o", "e"] },
            { phoneme_id: "j", label: "/j/", grapheme: "ge", distractors: ["dge", "j"], hint_key: "ge_after_long_or_consonant" }
          ]
        },
        {
          word: "fudge",
          sentence: "Grandma made rich chocolate fudge for the holidays.",
          slots: [
            { phoneme_id: "f", label: "/f/", grapheme: "f", distractors: ["v"] },
            { phoneme_id: "short_u", label: "/ŭ/", grapheme: "u", distractors: ["o", "a"] },
            { phoneme_id: "j", label: "/j/", grapheme: "dge", distractors: ["ge", "j"], hint_key: "dge_after_short" }
          ]
        },
        {
          word: "large",
          sentence: "An elephant is a very large mammal.",
          slots: [
            { phoneme_id: "l", label: "/l/", grapheme: "l", distractors: ["r"] },
            { phoneme_id: "ar", label: "/ar/", grapheme: "ar", distractors: ["or", "er"] },
            { phoneme_id: "j", label: "/j/", grapheme: "ge", distractors: ["dge", "j"], hint_key: "ge_after_long_or_consonant" }
          ]
        },
        {
          word: "badge",
          sentence: "The park ranger wore a shiny gold badge.",
          slots: [
            { phoneme_id: "b", label: "/b/", grapheme: "b", distractors: ["d"] },
            { phoneme_id: "short_a", label: "/ă/", grapheme: "a", distractors: ["o", "e"] },
            { phoneme_id: "j", label: "/j/", grapheme: "dge", distractors: ["ge", "j"], hint_key: "dge_after_short" }
          ]
        },
        {
          word: "page",
          sentence: "Turn to the next page in your storybook.",
          slots: [
            { phoneme_id: "p", label: "/p/", grapheme: "p", distractors: ["b"] },
            { phoneme_id: "long_a", label: "/ā/", grapheme: "a", distractors: ["e", "o"] },
            { phoneme_id: "j", label: "/j/", grapheme: "ge", distractors: ["dge", "j"], hint_key: "ge_after_long_or_consonant" }
          ]
        },
        {
          word: "edge",
          sentence: "Do not set your glass too close to the edge of the table.",
          slots: [
            { phoneme_id: "short_e", label: "/ĕ/", grapheme: "e", distractors: ["i", "a"] },
            { phoneme_id: "j", label: "/j/", grapheme: "dge", distractors: ["ge", "j"], hint_key: "dge_after_short" }
          ]
        },
        {
          word: "hinge",
          sentence: "The squeaky door hinge needed a drop of oil.",
          slots: [
            { phoneme_id: "h", label: "/h/", grapheme: "h", distractors: ["w"] },
            { phoneme_id: "short_i", label: "/ĭ/", grapheme: "i", distractors: ["e", "a"] },
            { phoneme_id: "n", label: "/n/", grapheme: "n", distractors: ["m"] },
            { phoneme_id: "j", label: "/j/", grapheme: "ge", distractors: ["dge", "j"], hint_key: "ge_after_long_or_consonant" }
          ]
        }
      ]
    },

    // =========================================================================
    // STAGE 9: Red-Black Belt — R-Controlled Vowels (ar, or, er, ir, ur)
    // =========================================================================
    {
      stage: 9,
      title: "Bossy R Vowels: ar, or, er, ir, ur",
      unlock_threshold: 0.8,
      rule_display: "When r follows a vowel, it takes control: ar says /ar/, or says /or/, and er, ir, ur all say /er/.",
      rule_speech: "When R follows a vowel, it takes control: A R says {phoneme:ar}, O R says {phoneme:or}, and E R, I R, and U R all say {phoneme:er}.",
      examples: [
        { html: "st<span>ar</span>", note: "ar = /ar/" },
        { html: "f<span>or</span>k", note: "or = /or/" },
        { html: "b<span>ir</span>d", note: "ir = /er/" },
        { html: "t<span>ur</span>n", note: "ur = /er/" }
      ],
      words: [
        {
          word: "star",
          sentence: "The first bright star appeared in the evening sky.",
          slots: [
            { phoneme_id: "s", label: "/s/", grapheme: "s", distractors: ["z"] },
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] },
            { phoneme_id: "ar", label: "/ar/", grapheme: "ar", distractors: ["or", "er"], hint_key: "r_controlled_ar_or" }
          ]
        },
        {
          word: "fork",
          sentence: "Use a fork to eat your salad.",
          slots: [
            { phoneme_id: "f", label: "/f/", grapheme: "f", distractors: ["v"] },
            { phoneme_id: "or", label: "/or/", grapheme: "or", distractors: ["ar", "er"], hint_key: "r_controlled_ar_or" },
            { phoneme_id: "k", label: "/k/", grapheme: "k", distractors: ["ck"], hint_key: "k_after_consonant" }
          ]
        },
        {
          word: "fern",
          sentence: "A green fern grew beside the shady trail.",
          slots: [
            { phoneme_id: "f", label: "/f/", grapheme: "f", distractors: ["v"] },
            { phoneme_id: "er", label: "/er/", grapheme: "er", distractors: ["ir", "ur"], hint_key: "r_controlled_er" },
            { phoneme_id: "n", label: "/n/", grapheme: "n", distractors: ["m"] }
          ]
        },
        {
          word: "bird",
          sentence: "A blue bird perched on the garden fence.",
          slots: [
            { phoneme_id: "b", label: "/b/", grapheme: "b", distractors: ["d"] },
            { phoneme_id: "er", label: "/er/", grapheme: "ir", distractors: ["er", "ur"], hint_key: "r_controlled_er" },
            { phoneme_id: "d", label: "/d/", grapheme: "d", distractors: ["t"] }
          ]
        },
        {
          word: "turn",
          sentence: "It is your turn to roll the dice.",
          slots: [
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] },
            { phoneme_id: "er", label: "/er/", grapheme: "ur", distractors: ["er", "ir"], hint_key: "r_controlled_er" },
            { phoneme_id: "n", label: "/n/", grapheme: "n", distractors: ["m"] }
          ]
        },
        {
          word: "shark",
          sentence: "A hammerhead shark glided through the ocean.",
          slots: [
            { phoneme_id: "sh", label: "/sh/", grapheme: "sh", distractors: ["ch"] },
            { phoneme_id: "ar", label: "/ar/", grapheme: "ar", distractors: ["or", "er"], hint_key: "r_controlled_ar_or" },
            { phoneme_id: "k", label: "/k/", grapheme: "k", distractors: ["ck"], hint_key: "k_after_consonant" }
          ]
        },
        {
          word: "storm",
          sentence: "Dark clouds rolled in before the rain storm.",
          slots: [
            { phoneme_id: "s", label: "/s/", grapheme: "s", distractors: ["z"] },
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] },
            { phoneme_id: "or", label: "/or/", grapheme: "or", distractors: ["ar", "er"], hint_key: "r_controlled_ar_or" },
            { phoneme_id: "m", label: "/m/", grapheme: "m", distractors: ["n"] }
          ]
        },
        {
          word: "shirt",
          sentence: "She wore a yellow cotton shirt to the picnic.",
          slots: [
            { phoneme_id: "sh", label: "/sh/", grapheme: "sh", distractors: ["ch"] },
            { phoneme_id: "er", label: "/er/", grapheme: "ir", distractors: ["er", "ur"], hint_key: "r_controlled_er" },
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] }
          ]
        }
      ]
    },

    // =========================================================================
    // STAGE 10: 1st Dan Black Belt — Long Vowel Teams (ai/ay, ee/ea, oa/ow, igh)
    // =========================================================================
    {
      stage: 10,
      title: "Long Vowel Teams: ai/ay, ee/ea, oa/ow, igh",
      unlock_threshold: 0.8,
      rule_display: "Two or three letters team up to spell one long vowel: ai/ay for /ā/, ee/ea for /ē/, oa/ow for /ō/, and igh for /ī/.",
      rule_speech: "Vowel teams spell long vowel sounds in a single box: A I and A Y for {phoneme:long_a}, E E and E A for {phoneme:long_e}, O A and O W for {phoneme:long_o}, and I G H for {phoneme:long_i}.",
      examples: [
        { html: "r<span>ai</span>n / pl<span>ay</span>", note: "ai middle, ay end" },
        { html: "tr<span>ee</span> / t<span>ea</span>m", note: "ee & ea = /ē/" },
        { html: "b<span>oa</span>t / sn<span>ow</span>", note: "oa middle, ow end" },
        { html: "n<span>igh</span>t", note: "igh = /ī/" }
      ],
      words: [
        {
          word: "rain",
          sentence: "Bring an umbrella in case it starts to rain.",
          slots: [
            { phoneme_id: "r", label: "/r/", grapheme: "r", distractors: ["l"] },
            { phoneme_id: "long_a", label: "/ā/", grapheme: "ai", distractors: ["ay", "a"], hint_key: "ai_middle_ay_end" },
            { phoneme_id: "n", label: "/n/", grapheme: "n", distractors: ["m"] }
          ]
        },
        {
          word: "play",
          sentence: "Let's play a board game after dinner.",
          slots: [
            { phoneme_id: "p", label: "/p/", grapheme: "p", distractors: ["b"] },
            { phoneme_id: "l", label: "/l/", grapheme: "l", distractors: ["r"] },
            { phoneme_id: "long_a", label: "/ā/", grapheme: "ay", distractors: ["ai", "a"], hint_key: "ai_middle_ay_end" }
          ]
        },
        {
          word: "tree",
          sentence: "A squirrel climbed up the tall pine tree.",
          slots: [
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] },
            { phoneme_id: "r", label: "/r/", grapheme: "r", distractors: ["l"] },
            { phoneme_id: "long_e", label: "/ē/", grapheme: "ee", distractors: ["ea", "e"], hint_key: "vowel_team_long_e" }
          ]
        },
        {
          word: "team",
          sentence: "Our soccer team cheered after scoring a goal.",
          slots: [
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] },
            { phoneme_id: "long_e", label: "/ē/", grapheme: "ea", distractors: ["ee", "e"], hint_key: "vowel_team_long_e" },
            { phoneme_id: "m", label: "/m/", grapheme: "m", distractors: ["n"] }
          ]
        },
        {
          word: "boat",
          sentence: "We paddled our wooden boat across the lake.",
          slots: [
            { phoneme_id: "b", label: "/b/", grapheme: "b", distractors: ["d"] },
            { phoneme_id: "long_o", label: "/ō/", grapheme: "oa", distractors: ["ow", "o"], hint_key: "oa_middle_ow_end" },
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] }
          ]
        },
        {
          word: "snow",
          sentence: "Fresh white snow covered the mountain peaks.",
          slots: [
            { phoneme_id: "s", label: "/s/", grapheme: "s", distractors: ["z"] },
            { phoneme_id: "n", label: "/n/", grapheme: "n", distractors: ["m"] },
            { phoneme_id: "long_o", label: "/ō/", grapheme: "ow", distractors: ["oa", "o"], hint_key: "oa_middle_ow_end" }
          ]
        },
        {
          word: "night",
          sentence: "Owls wake up to hunt at night.",
          slots: [
            { phoneme_id: "n", label: "/n/", grapheme: "n", distractors: ["m"] },
            { phoneme_id: "long_i", label: "/ī/", grapheme: "igh", distractors: ["i", "ie"], hint_key: "igh_long_i" },
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] }
          ]
        },
        {
          word: "light",
          sentence: "Sunlight streamed through the bedroom window.",
          slots: [
            { phoneme_id: "l", label: "/l/", grapheme: "l", distractors: ["r"] },
            { phoneme_id: "long_i", label: "/ī/", grapheme: "igh", distractors: ["i", "ie"], hint_key: "igh_long_i" },
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] }
          ]
        }
      ]
    },

    // =========================================================================
    // STAGE 11: 2nd Dan Black Belt — Diphthongs (oi/oy, ou/ow, au/aw)
    // =========================================================================
    {
      stage: 11,
      title: "Gliding Diphthongs: oi/oy, ou/ow, au/aw",
      unlock_threshold: 0.8,
      rule_display: "Use oi, ou, and au inside a word, and oy, ow, and aw at the end (or before n/l).",
      rule_speech: "Use O I, O U, and A U inside a word, and O Y, O W, and A W at the end for the {phoneme:oi}, {phoneme:ou}, and {phoneme:aw} sounds.",
      examples: [
        { html: "c<span>oi</span>n / t<span>oy</span>", note: "oi middle, oy end" },
        { html: "cl<span>ou</span>d / c<span>ow</span>", note: "ou middle, ow end" },
        { html: "h<span>au</span>l / s<span>aw</span>", note: "au middle, aw end" }
      ],
      words: [
        {
          word: "coin",
          sentence: "Flip a shiny gold coin to decide who goes first.",
          slots: [
            { phoneme_id: "k", label: "/k/", grapheme: "c", distractors: ["k"], hint_key: "c_before_aou" },
            { phoneme_id: "oi", label: "/oi/", grapheme: "oi", distractors: ["oy"], hint_key: "oi_middle_oy_end" },
            { phoneme_id: "n", label: "/n/", grapheme: "n", distractors: ["m"] }
          ]
        },
        {
          word: "joy",
          sentence: "The puppy jumped for joy when we came home.",
          slots: [
            { phoneme_id: "j", label: "/j/", grapheme: "j", distractors: ["g"] },
            { phoneme_id: "oi", label: "/oi/", grapheme: "oy", distractors: ["oi"], hint_key: "oi_middle_oy_end" }
          ]
        },
        {
          word: "cloud",
          sentence: "A fluffy white cloud floated across the blue sky.",
          slots: [
            { phoneme_id: "k", label: "/k/", grapheme: "c", distractors: ["k"], hint_key: "c_before_aou" },
            { phoneme_id: "l", label: "/l/", grapheme: "l", distractors: ["r"] },
            { phoneme_id: "ou", label: "/ou/", grapheme: "ou", distractors: ["ow"], hint_key: "ou_middle_ow_end_or_nl" },
            { phoneme_id: "d", label: "/d/", grapheme: "d", distractors: ["t"] }
          ]
        },
        {
          word: "town",
          sentence: "We rode our bikes to the library in town.",
          slots: [
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] },
            { phoneme_id: "ou", label: "/ou/", grapheme: "ow", distractors: ["ou"], hint_key: "ou_middle_ow_end_or_nl" },
            { phoneme_id: "n", label: "/n/", grapheme: "n", distractors: ["m"] }
          ]
        },
        {
          word: "saw",
          sentence: "We saw three dolphins swimming near the pier.",
          slots: [
            { phoneme_id: "s", label: "/s/", grapheme: "s", distractors: ["z"] },
            { phoneme_id: "aw", label: "/aw/", grapheme: "aw", distractors: ["au", "o"], hint_key: "au_middle_aw_end" }
          ]
        },
        {
          word: "haul",
          sentence: "The red dump truck can haul heavy rocks.",
          slots: [
            { phoneme_id: "h", label: "/h/", grapheme: "h", distractors: ["w"] },
            { phoneme_id: "aw", label: "/aw/", grapheme: "au", distractors: ["aw", "o"], hint_key: "au_middle_aw_end" },
            { phoneme_id: "l", label: "/l/", grapheme: "l", distractors: ["r"] }
          ]
        },
        {
          word: "boil",
          sentence: "Wait for the water to boil before adding pasta.",
          slots: [
            { phoneme_id: "b", label: "/b/", grapheme: "b", distractors: ["d"] },
            { phoneme_id: "oi", label: "/oi/", grapheme: "oi", distractors: ["oy"], hint_key: "oi_middle_oy_end" },
            { phoneme_id: "l", label: "/l/", grapheme: "l", distractors: ["r"] }
          ]
        },
        {
          word: "shout",
          sentence: "Use an indoor voice so you do not shout.",
          slots: [
            { phoneme_id: "sh", label: "/sh/", grapheme: "sh", distractors: ["ch"] },
            { phoneme_id: "ou", label: "/ou/", grapheme: "ou", distractors: ["ow"], hint_key: "ou_middle_ow_end_or_nl" },
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] }
          ]
        }
      ]
    },

    // =========================================================================
    // STAGE 12: Master Gold Belt — Soft C & Soft G (ce/ci/cy, ge/gi/gy)
    // =========================================================================
    {
      stage: 12,
      title: "Master Belt: Soft C & Soft G",
      unlock_threshold: 0.8,
      rule_display: "When c or g is followed by e, i, or y, c softens to /s/ and g softens to /j/!",
      rule_speech: "When C or G is followed by E, I, or Y, C softens to {phoneme:s}, and G softens to {phoneme:j}!",
      examples: [
        { html: "<span>c</span>ent / <span>c</span>ity", note: "ce, ci = /s/" },
        { html: "<span>g</span>em / <span>g</span>iant", note: "ge, gi = /j/" },
        { html: "prin<span>c</span>e / sta<span>g</span>e", note: "silent e softens c & g" }
      ],
      words: [
        {
          word: "cent",
          sentence: "One copper penny is worth one cent.",
          slots: [
            { phoneme_id: "s", label: "/s/", grapheme: "c", distractors: ["s"], hint_key: "soft_c_before_eiy" },
            { phoneme_id: "short_e", label: "/ĕ/", grapheme: "e", distractors: ["i", "a"] },
            { phoneme_id: "n", label: "/n/", grapheme: "n", distractors: ["m"] },
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] }
          ]
        },
        {
          word: "gem",
          sentence: "The crown sparkled with a bright blue gem.",
          slots: [
            { phoneme_id: "j", label: "/j/", grapheme: "g", distractors: ["j"], hint_key: "soft_g_before_eiy" },
            { phoneme_id: "short_e", label: "/ĕ/", grapheme: "e", distractors: ["i", "a"] },
            { phoneme_id: "m", label: "/m/", grapheme: "m", distractors: ["n"] }
          ]
        },
        {
          word: "city",
          sentence: "Tall skyscrapers towered over the busy city.",
          slots: [
            { phoneme_id: "s", label: "/s/", grapheme: "c", distractors: ["s"], hint_key: "soft_c_before_eiy" },
            { phoneme_id: "short_i", label: "/ĭ/", grapheme: "i", distractors: ["e", "a"] },
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] },
            { phoneme_id: "long_e", label: "/ē/", grapheme: "y", distractors: ["ee", "e"] }
          ]
        },
        {
          word: "gym",
          sentence: "We played basketball inside the school gym.",
          slots: [
            { phoneme_id: "j", label: "/j/", grapheme: "g", distractors: ["j"], hint_key: "soft_g_before_eiy" },
            { phoneme_id: "short_i", label: "/ĭ/", grapheme: "y", distractors: ["i", "e"] },
            { phoneme_id: "m", label: "/m/", grapheme: "m", distractors: ["n"] }
          ]
        },
        {
          word: "prince",
          sentence: "The young prince rode a white horse to the castle.",
          slots: [
            { phoneme_id: "p", label: "/p/", grapheme: "p", distractors: ["b"] },
            { phoneme_id: "r", label: "/r/", grapheme: "r", distractors: ["l"] },
            { phoneme_id: "short_i", label: "/ĭ/", grapheme: "i", distractors: ["e", "a"] },
            { phoneme_id: "n", label: "/n/", grapheme: "n", distractors: ["m"] },
            { phoneme_id: "s", label: "/s/", grapheme: "ce", distractors: ["se", "s"], hint_key: "soft_c_before_eiy" }
          ]
        },
        {
          word: "stage",
          sentence: "The actors bowed together on the theater stage.",
          slots: [
            { phoneme_id: "s", label: "/s/", grapheme: "s", distractors: ["z"] },
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] },
            { phoneme_id: "long_a", label: "/ā/", grapheme: "a", distractors: ["e", "o"] },
            { phoneme_id: "j", label: "/j/", grapheme: "ge", distractors: ["dge", "j"], hint_key: "soft_g_before_eiy" }
          ]
        },
        {
          word: "face",
          sentence: "Wash your face with warm water and soap.",
          slots: [
            { phoneme_id: "f", label: "/f/", grapheme: "f", distractors: ["v"] },
            { phoneme_id: "long_a", label: "/ā/", grapheme: "a", distractors: ["e", "o"] },
            { phoneme_id: "s", label: "/s/", grapheme: "ce", distractors: ["se", "s"], hint_key: "soft_c_before_eiy" }
          ]
        },
        {
          word: "giant",
          sentence: "A giant oak tree shaded the entire playground.",
          slots: [
            { phoneme_id: "j", label: "/j/", grapheme: "g", distractors: ["j"], hint_key: "soft_g_before_eiy" },
            { phoneme_id: "long_i", label: "/ī/", grapheme: "i", distractors: ["e", "a"] },
            { phoneme_id: "schwa", label: "/ə/", grapheme: "a", distractors: ["e", "u"] },
            { phoneme_id: "n", label: "/n/", grapheme: "n", distractors: ["m"] },
            { phoneme_id: "t", label: "/t/", grapheme: "t", distractors: ["d"] }
          ]
        }
      ]
    }
  ]
};