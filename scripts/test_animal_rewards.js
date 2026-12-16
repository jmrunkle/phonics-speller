const assert = require('assert');

// Mock browser globals
global.window = {};
global.localStorage = {
    _data: {},
    getItem(k) { return this._data[k] || null; },
    setItem(k, v) { this._data[k] = String(v); },
    removeItem(k) { delete this._data[k]; }
};

// Load dependencies
require('../data/curriculum.js');
require('../data/animals.js');
require('../data/mcguffey/index.js');
require('../js/engine.js');

const engine = global.window.SpellerEngine;
assert(engine, 'SpellerEngine should be defined');
assert(global.window.DOJO_ANIMALS, 'window.DOJO_ANIMALS should be defined');
assert.strictEqual(global.window.DOJO_ANIMALS.length, 123, 'Should have 123 animal rewards');

// Test 1: Initial state
engine.resetProgress();
assert.strictEqual(engine.getEarnedAnimalsCount(), 0, 'Initially 0 earned animals');
const all = engine.getAllAnimalRewards();
assert.strictEqual(all.length, 123, 'All animal rewards count');
assert.strictEqual(all.every(a => a.unlocked === false), true, 'All initially locked');

// Test 2: Lesson 1 (Part A) mapping
const firstReward = engine.getAnimalReward('mcguffey_001_a');
assert.strictEqual(firstReward.emoji, '🐶', 'First reward emoji is puppy dog');
assert.strictEqual(firstReward.name, 'Puppy Dog');

// Test 3: Complete a vocab deck with passing score
// Inject a mock vocab deck into CURRICULUM
window.CURRICULUM.vocabulary.push({
    id: 'mcguffey_001_a',
    title: 'Lesson 1 (Part A)',
    words: [
        { word: 'cat', slots: [{ grapheme: 'c', phoneme: 'k' }, { grapheme: 'a', phoneme: 'short_a' }, { grapheme: 't', phoneme: 't' }] }
    ]
});

engine.selectVocabDeck('mcguffey_001_a');
assert.strictEqual(engine.state.currentMode, 'vocab');
assert.strictEqual(engine.state.currentVocabId, 'mcguffey_001_a');

// Simulate first try correct
engine.state.firstTryCorrectCount = 1;
engine.state.sessionWords = [{ word: 'cat' }];
const res1 = engine.completeSession();

assert.strictEqual(res1.passed, true);
assert.strictEqual(res1.mode, 'vocab');
assert(res1.animal, 'res1 has animal');
assert.strictEqual(res1.animal.emoji, '🐶');
assert(res1.newlyEarnedAnimal, 'res1 has newlyEarnedAnimal');
assert.strictEqual(res1.newlyEarnedAnimal.emoji, '🐶');
assert.strictEqual(engine.getEarnedAnimalsCount(), 1, 'Earned count is now 1');
assert.strictEqual(engine.getAllAnimalRewards().find(a => a.deckId === 'mcguffey_001_a').unlocked, true);

// Test 4: Retaking already mastered deck does not mark newlyEarnedAnimal
engine.selectVocabDeck('mcguffey_001_a');
engine.state.firstTryCorrectCount = 1;
engine.state.sessionWords = [{ word: 'cat' }];
const res2 = engine.completeSession();
assert.strictEqual(res2.passed, true);
assert.strictEqual(res2.newlyEarnedAnimal, null, 'Not newly earned when retaking');
assert.strictEqual(res2.animal.emoji, '🐶', 'Animal is still returned');
assert.strictEqual(engine.getEarnedAnimalsCount(), 1, 'Count remains 1');

// Test 5: Failing a vocab deck (< 80%) does not earn reward
window.CURRICULUM.vocabulary.push({
    id: 'mcguffey_001_b',
    title: 'Lesson 1 (Part B)',
    words: [
        { word: 'dog' }, { word: 'fog' }
    ]
});
engine.selectVocabDeck('mcguffey_001_b');
engine.state.firstTryCorrectCount = 0;
engine.state.sessionWords = [{ word: 'dog' }, { word: 'fog' }];
const res3 = engine.completeSession();
assert.strictEqual(res3.passed, false);
assert.strictEqual(res3.newlyEarnedAnimal, null);
assert.strictEqual(res3.animal.emoji, '🐱', 'Animal is Kitty Cat');
assert.strictEqual(engine.getEarnedAnimalsCount(), 1, 'Count still 1 after failing');
assert.strictEqual(engine.getAllAnimalRewards().find(a => a.deckId === 'mcguffey_001_b').unlocked, false);

// Test 6: Passing second deck unlocks second animal
engine.selectVocabDeck('mcguffey_001_b');
engine.state.firstTryCorrectCount = 2;
engine.state.sessionWords = [{ word: 'dog' }, { word: 'fog' }];
const res4 = engine.completeSession();
assert.strictEqual(res4.passed, true);
assert(res4.newlyEarnedAnimal);
assert.strictEqual(res4.newlyEarnedAnimal.emoji, '🐱');
assert.strictEqual(engine.getEarnedAnimalsCount(), 2, 'Count is now 2');

// Test 7: Persistence via save and load
engine.load();
assert.strictEqual(engine.getEarnedAnimalsCount(), 2, 'Loaded state retains 2 animals');

// Test 8: Reset progress
engine.resetProgress();
assert.strictEqual(engine.getEarnedAnimalsCount(), 0, 'Reset progress restores to 0 animals');

console.log('All animal reward tests passed successfully!');
