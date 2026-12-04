// The rules, with no DOM in sight: a round is a word chain against the clock.
//
// - The chain starts with one word. Every word you play must start with the
//   last letter of the previous word, be at least 3 letters, be in the
//   dictionary, and not repeat within the round.
// - Points: 10 per letter, plus 5 per combo step. A word in the current theme
//   scores double and fills the Storm Meter; 3 theme words trigger a storm:
//   +15 seconds and 10 seconds of double points on everything.
// - The theme changes every 4 accepted words, so the double-score target keeps
//   moving. A wrong guess breaks the combo but costs no time.
// - Dead end: if no unused dictionary word starts with the required letter
//   (words ending in X), the storm drops a fresh starter word for free.
// - Hints cost 25 points and show the first three letters of a word that fits.
//   Skipping drops a fresh starter word and resets the combo.
import {
  HINT_COST, MIN_WORD_LEN, ROUND_SECONDS, STORM_BONUS_SECONDS,
  STORM_DOUBLE_SECONDS, STORM_NEED, THEMES, THEME_EVERY_WORDS,
} from './config.js';
import { isWord, randomStartWord, randomWordStartingWith, themeOf } from './words.js';
import { pick, shuffled } from './random.js';
import { scoreForWord } from './scoring.js';

export function createGame(rng, mode = 'daily') {
  const themeOrder = shuffled(rng, THEMES);
  const starter = randomStartWord(rng);
  return {
    mode,
    status: 'play',
    score: 0,
    combo: 0,
    bestCombo: 0,
    chain: [starter],
    chainTheme: [false],
    used: new Set([starter]),
    themeOrder,
    themeIndex: 0,
    acceptedSinceTheme: 0,
    storm: 0,
    stormTimeLeft: 0,
    storms: 0,
    timeLeft: ROUND_SECONDS,
    hintsUsed: 0,
    skipsUsed: 0,
    accepted: 0,
    themeHits: 0,
    longest: starter,
    feedback: { kind: 'info', text: `Chain starts with ${starter.toUpperCase()} — your word must start with ${starter.slice(-1).toUpperCase()}.` },
    deadEnd: false,
    freshStart: false,
  };
}

export function currentTheme(game) {
  return game.themeOrder[game.themeIndex % game.themeOrder.length];
}

export function requiredLetter(game) {
  return game.chain[game.chain.length - 1].slice(-1);
}

function acceptWord(game, word, rng) {
  const comboAfter = game.combo + 1;
  game.combo = comboAfter;
  if (comboAfter > game.bestCombo) game.bestCombo = comboAfter;
  const inTheme = themeOf(word) === currentTheme(game);
  const points = scoreForWord(word, comboAfter, inTheme, game.stormTimeLeft > 0);
  if (inTheme) {
    game.themeHits += 1;
    game.storm += 1;
  }
  let stormTriggered = false;
  if (game.storm >= STORM_NEED) {
    game.storm = 0;
    game.stormTimeLeft = STORM_DOUBLE_SECONDS;
    game.storms += 1;
    game.timeLeft = Math.min(game.timeLeft + STORM_BONUS_SECONDS, ROUND_SECONDS + 60);
    stormTriggered = true;
  }
  game.score += points;
  game.accepted += 1;
  game.chain.push(word);
  game.chainTheme.push(inTheme);
  game.used.add(word);
  if (word.length > game.longest.length) game.longest = word;
  game.acceptedSinceTheme += 1;
  if (game.acceptedSinceTheme >= THEME_EVERY_WORDS) {
    game.acceptedSinceTheme = 0;
    game.themeIndex += 1;
  }
  game.deadEnd = false;
  game.freshStart = false;
  const themeNote = inTheme ? ` Theme word ×2! Storm ${game.storm}/${STORM_NEED}.` : '';
  const stormNote = stormTriggered ? ' ⛈️ STORM! +15s and 10s of double points!' : '';
  const themeChange = game.acceptedSinceTheme === 0
    ? ` New theme: ${currentTheme(game)}.` : '';
  game.feedback = {
    kind: 'good',
    text: `+${points} for ${word.toUpperCase()}! Combo ×${comboAfter}.${themeNote}${stormNote}${themeChange}`,
  };
  // A chain that ends in a letter no unused word starts with is a dead end:
  // the storm drops a fresh starter instead of ending the round.
  const letter = requiredLetter(game);
  if (randomWordStartingWith(rng, letter, game.used) === null) {
    const fresh = randomStartWord(rng);
    game.chain.push(fresh);
    game.chainTheme.push(false);
    game.used.add(fresh);
    game.deadEnd = true;
    game.feedback.text += ` Dead end on ${letter.toUpperCase()} — the storm drops a fresh word: ${fresh.toUpperCase()}!`;
  }
  return { ok: true, points, inTheme, stormTriggered };
}

/**
 * Play `raw` as the next word. Returns { ok, reason? } — a rejection never
 * changes the score, it only breaks the combo and explains itself.
 */
export function submitWord(game, raw, rng) {
  if (game.status !== 'play') return { ok: false, reason: 'round-over' };
  const word = raw.trim().toLowerCase();
  const letter = requiredLetter(game);
  if (word.length === 0) return { ok: false, reason: 'empty' };
  if (word.length < MIN_WORD_LEN) {
    game.combo = 0;
    game.feedback = { kind: 'bad', text: `"${word.toUpperCase()}" is too short — words need at least ${MIN_WORD_LEN} letters. Combo lost.` };
    return { ok: false, reason: 'too-short' };
  }
  if (word[0] !== letter) {
    game.combo = 0;
    game.feedback = { kind: 'bad', text: `"${word.toUpperCase()}" must start with ${letter.toUpperCase()}. Combo lost.` };
    return { ok: false, reason: 'wrong-letter' };
  }
  if (game.used.has(word)) {
    game.combo = 0;
    game.feedback = { kind: 'bad', text: `"${word.toUpperCase()}" is already in this chain. Combo lost.` };
    return { ok: false, reason: 'repeat' };
  }
  if (!isWord(word)) {
    game.combo = 0;
    game.feedback = { kind: 'bad', text: `"${word.toUpperCase()}" is not in the dictionary. Combo lost.` };
    return { ok: false, reason: 'not-a-word' };
  }
  return acceptWord(game, word, rng);
}

/** Drop a fresh starter word; the combo resets. */
export function skipWord(game, rng) {
  if (game.status !== 'play') return null;
  const fresh = randomStartWord(rng);
  game.chain.push(fresh);
  game.chainTheme.push(false);
  game.used.add(fresh);
  game.combo = 0;
  game.skipsUsed += 1;
  game.freshStart = true;
  game.feedback = { kind: 'info', text: `Skipped — fresh word: ${fresh.toUpperCase()}. Your word must start with ${fresh.slice(-1).toUpperCase()}.` };
  return fresh;
}

/** Reveal the first three letters of a fitting word; costs points. */
export function hint(game, rng) {
  if (game.status !== 'play') return null;
  const letter = requiredLetter(game);
  const word = randomWordStartingWith(rng, letter, game.used);
  if (word === null) return null;
  game.score = Math.max(0, game.score - HINT_COST);
  game.hintsUsed += 1;
  game.feedback = { kind: 'info', text: `Hint (−${HINT_COST}): a word starting with ${letter.toUpperCase()} begins ${word.slice(0, 3).toUpperCase()}…` };
  return word.slice(0, 3);
}

/** Advance the clock; returns true the moment the round ends. */
export function tick(game, dtSeconds) {
  if (game.status !== 'play') return false;
  game.timeLeft -= dtSeconds;
  if (game.stormTimeLeft > 0) game.stormTimeLeft = Math.max(0, game.stormTimeLeft - dtSeconds);
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    game.status = 'over';
    return true;
  }
  return false;
}

export function stats(game) {
  return {
    score: game.score,
    words: game.accepted,
    bestCombo: game.bestCombo,
    longest: game.longest,
    themeHits: game.themeHits,
    storms: game.storms,
    hintsUsed: game.hintsUsed,
    skipsUsed: game.skipsUsed,
  };
}
