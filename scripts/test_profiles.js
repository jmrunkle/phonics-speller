const assert = require('assert');

// Mock browser globals
global.window = {};
const storeData = {};
global.localStorage = {
  getItem(k) { return Object.prototype.hasOwnProperty.call(storeData, k) ? storeData[k] : null; },
  setItem(k, v) { storeData[k] = String(v); },
  removeItem(k) { delete storeData[k]; }
};

function clearStorage() {
  for (const k of Object.keys(storeData)) delete storeData[k];
}

// Load dependencies
require('../data/curriculum.js');
require('../data/animals.js');
require('../data/mcguffey/index.js');
require('../js/engine.js');

const engine = global.window.SpellerEngine;
assert(engine, 'SpellerEngine should be defined');
assert(Array.isArray(engine.AVATAR_CHOICES) && engine.AVATAR_CHOICES.length > 0, 'AVATAR_CHOICES should be defined');

// Test 1: Legacy phonics_speller_v4 migration
clearStorage();
localStorage.setItem('phonics_speller_v4', JSON.stringify({
  unlockedStage: 4,
  earnedBelts: [1, 2, 3],
  masteredVocabDecks: ['mcguffey_001_a'],
  stageHistory: { 1: { firstPassCompleted: true } }
}));
engine.load();
assert.strictEqual(engine.listProfiles().length, 1, 'Migration creates 1 default profile');
assert.strictEqual(engine.state.unlockedStage, 4, 'Migrated unlockedStage');
assert.deepStrictEqual(engine.state.earnedBelts, [1, 2, 3], 'Migrated earnedBelts');
assert.deepStrictEqual(engine.state.masteredVocabDecks, ['mcguffey_001_a'], 'Migrated masteredVocabDecks');
assert.strictEqual(engine.state.stageHistory[1].firstPassCompleted, true, 'Migrated stageHistory');
assert.strictEqual(engine.getEarnedAnimalsCount(), 1, 'Migrated animal reward count');

// Confirm persisted under new profiles key
assert(localStorage.getItem('phonics_speller_profiles_v1'), 'Migrated store should be persisted');

// Test 2: Creating profiles & validation
const badCreate = engine.createProfile('   ');
assert.strictEqual(badCreate.ok, false, 'Blank profile name rejected');

const p1 = engine.getActiveProfile();
const resAlice = engine.createProfile('Alice', '🦉');
assert.strictEqual(resAlice.ok, true, 'Alice profile created');
assert.strictEqual(resAlice.profile.name, 'Alice');
assert.strictEqual(resAlice.profile.avatar, '🦉');
assert.strictEqual(engine.listProfiles().length, 2, 'Now 2 profiles');
assert.strictEqual(engine.state.unlockedStage, 1, 'New profile starts at stage 1');
assert.deepStrictEqual(engine.state.earnedBelts, [], 'New profile has no belts');
assert.strictEqual(engine.getEarnedAnimalsCount(), 0, 'New profile has no animals');

// Test 3: Complete progress isolation between profiles
window.CURRICULUM.vocabulary.push({
  id: 'mcguffey_001_b',
  title: 'Lesson 1 (Part B)',
  words: [{ word: 'dog' }]
});
engine.selectVocabDeck('mcguffey_001_b');
engine.state.firstTryCorrectCount = 1;
engine.state.sessionWords = [{ word: 'dog' }];
const aliceVocab = engine.completeSession();
assert.strictEqual(aliceVocab.passed, true);
assert.strictEqual(engine.getEarnedAnimalsCount(), 1, 'Alice has 1 animal');

// Switch back to default profile and confirm isolation
const sw1 = engine.switchProfile(p1.id);
assert.strictEqual(sw1.ok, true);
assert.strictEqual(engine.state.unlockedStage, 4, 'Default profile still at stage 4');
assert.deepStrictEqual(engine.state.earnedBelts, [1, 2, 3], 'Default profile still has belts 1-3');
assert.deepStrictEqual(engine.state.masteredVocabDecks, ['mcguffey_001_a'], 'Default profile still has mcguffey_001_a only');

// Switch back to Alice and confirm persistence
const sw2 = engine.switchProfile(resAlice.profile.id);
assert.strictEqual(sw2.ok, true);
assert.strictEqual(engine.state.unlockedStage, 1, 'Alice still at stage 1');
assert.deepStrictEqual(engine.state.masteredVocabDecks, ['mcguffey_001_b'], 'Alice still has mcguffey_001_b');

// Test 4: Rename profile persists across load()
const badRename = engine.renameProfile(resAlice.profile.id, '  ');
assert.strictEqual(badRename.ok, false, 'Blank rename rejected');
const goodRename = engine.renameProfile(resAlice.profile.id, 'Alicia', '🦄');
assert.strictEqual(goodRename.ok, true);
assert.strictEqual(goodRename.profile.name, 'Alicia');
assert.strictEqual(goodRename.profile.avatar, '🦄');
engine.load();
assert.strictEqual(engine.getActiveProfile().name, 'Alicia', 'Rename persisted across load');
assert.strictEqual(engine.getActiveProfile().avatar, '🦄', 'Avatar rename persisted across load');

// Test 5: Guest Mode does not persist progress
const swGuest = engine.switchProfile(engine.GUEST_PROFILE_ID);
assert.strictEqual(swGuest.ok, true);
assert.strictEqual(engine.isGuestMode(), true);
assert.strictEqual(engine.state.unlockedStage, 1, 'Guest starts at stage 1');
assert.strictEqual(engine.getEarnedAnimalsCount(), 0, 'Guest starts with 0 animals');

engine.selectVocabDeck('mcguffey_001_b');
engine.state.firstTryCorrectCount = 1;
engine.state.sessionWords = [{ word: 'dog' }];
engine.completeSession();
assert.strictEqual(engine.getEarnedAnimalsCount(), 1, 'Guest session tracks in memory');

// Re-switching to Guest starts fresh
engine.switchProfile(engine.GUEST_PROFILE_ID);
assert.strictEqual(engine.getEarnedAnimalsCount(), 0, 'New guest session starts fresh');

// Earn again in Guest and reload from storage — must NOT persist
engine.selectVocabDeck('mcguffey_001_b');
engine.state.firstTryCorrectCount = 1;
engine.state.sessionWords = [{ word: 'dog' }];
engine.completeSession();
const rawSaved = JSON.parse(localStorage.getItem('phonics_speller_profiles_v1'));
assert.strictEqual(rawSaved.activeProfileId, 'guest');
assert.strictEqual(rawSaved.profiles.length, 2);
// Confirm neither saved profile gained guest data
assert.deepStrictEqual(rawSaved.profiles.find(p => p.id === p1.id).progress.masteredVocabDecks, ['mcguffey_001_a']);

// Test 6: resetProgress() only resets active profile
engine.switchProfile(resAlice.profile.id);
assert.strictEqual(engine.getEarnedAnimalsCount(), 1, 'Alicia still has 1 animal before reset');
engine.resetProgress();
assert.strictEqual(engine.getEarnedAnimalsCount(), 0, 'Alicia reset to 0 animals');
assert.strictEqual(engine.state.unlockedStage, 1, 'Alicia reset to stage 1');
engine.switchProfile(p1.id);
assert.strictEqual(engine.state.unlockedStage, 4, 'Default profile unaffected by Alicia reset');
assert.deepStrictEqual(engine.state.earnedBelts, [1, 2, 3], 'Default profile belts unaffected');

// Test 7: Delete active profile falls back to remaining profile, then Guest Mode
const del1 = engine.deleteProfile(p1.id);
assert.strictEqual(del1.ok, true);
assert.strictEqual(engine.listProfiles().length, 1);
assert.strictEqual(engine.getActiveProfile().id, resAlice.profile.id, 'Fell back to Alicia');

const del2 = engine.deleteProfile(resAlice.profile.id);
assert.strictEqual(del2.ok, true);
assert.strictEqual(engine.listProfiles().length, 0);
assert.strictEqual(engine.isGuestMode(), true, 'Deleting last profile falls back to Guest Mode');

console.log('All multi-profile tests passed successfully!');
