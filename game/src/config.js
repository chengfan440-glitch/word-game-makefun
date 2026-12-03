// Every tuning number and label in one place. One round is a race against the
// clock: build the longest word chain you can before the timer runs out.
export const ROUND_SECONDS = 150;
export const MIN_WORD_LEN = 3;
/** Theme words needed to fill the Storm Meter and trigger a storm. */
export const STORM_NEED = 3;
/** Bonus seconds a storm adds to the clock. */
export const STORM_BONUS_SECONDS = 15;
/** Seconds of double points while a storm rages. */
export const STORM_DOUBLE_SECONDS = 10;
/** Points a hint costs. */
export const HINT_COST = 25;
/** Accepted words before the theme card changes to a new category. */
export const THEME_EVERY_WORDS = 4;

export const THEMES = [
  'ANIMALS', 'FOOD', 'NATURE', 'PLACES', 'THINGS',
  'PEOPLE', 'SPORT', 'BODY', 'CLOTHES', 'ACTION',
];

export const THEME_EMOJI = {
  ANIMALS: '🐾', FOOD: '🍎', NATURE: '🌿', PLACES: '🏰', THINGS: '🔑',
  PEOPLE: '🧑', SPORT: '⚽', BODY: '✋', CLOTHES: '👕', ACTION: '🏃',
};

export const BEST_KEY = 'word-chain-storm.best.v1';
export const BOARD_KEY = 'word-chain-storm.board.v1';

export const PALETTE = {
  bg: '#101623', panel: '#1a2233', panel2: '#222d45', line: '#31405e',
  text: '#f2f5fa', muted: '#9aa7bd', accent: '#ffd166', good: '#4ade80',
  bad: '#f87171', storm: '#7dd3fc', combo: '#fb923c',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
