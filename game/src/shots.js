// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh game with a simple autopilot (prefer a word in the
// current theme, else take the first word that fits), so every frame is what a
// real round looks like and the same seed always gives the same frame.
import { createGame, requiredLetter, submitWord, tick } from './engine.js';
import { themeOf, wordsStartingWith } from './words.js';
import { currentTheme } from './engine.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** One autopilot move: the best-looking legal word, theme word preferred. */
function autopilot(game, rng) {
  const letter = requiredLetter(game);
  const options = wordsStartingWith(letter).filter((w) => !game.used.has(w));
  if (options.length === 0) return false;
  const theme = currentTheme(game);
  const word = options.find((w) => themeOf(w) === theme) || options[0];
  return submitWord(game, word, rng).ok;
}

function playMoves(game, rng, count) {
  for (let i = 0; i < count; i += 1) {
    if (!autopilot(game, rng)) break;
  }
  return game;
}

/**
 * Stage the named scene (start, play or end) and return the screen to show
 * and the game to render. The play scene is mid-round with a live chain, a
 * combo and a storm raging, so the storm — the game's twist — is visible in
 * the frame; the end scene is a finished round.
 */
export function stageShot(name, rng, mode = 'daily') {
  if (name !== 'play' && name !== 'end') {
    return { screen: SCREEN_TITLE, game: createGame(rng, mode) };
  }
  const game = createGame(rng, mode);
  if (name === 'play') {
    playMoves(game, rng, 8);
    // Keep playing (theme words preferred) until a storm is raging, then
    // stop almost at once so the shot catches it mid-storm.
    let guard = 0;
    while (game.stormTimeLeft <= 0 && guard < 12) {
      if (!autopilot(game, rng)) break;
      guard += 1;
    }
    tick(game, 2);
    return { screen: SCREEN_PLAY, game };
  }
  playMoves(game, rng, 14);
  tick(game, 9999);
  return { screen: SCREEN_OVER, game };
}
