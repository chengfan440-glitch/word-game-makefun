// Scoring: pure points math, no state and no DOM. A word is worth 10 points
// per letter plus 5 per combo step; a word in the current theme scores double,
// and while a storm rages everything scores double again.
export function basePoints(word, comboAfter) {
  return word.length * 10 + comboAfter * 5;
}

export function scoreForWord(word, comboAfter, inTheme, stormActive) {
  let points = basePoints(word, comboAfter);
  if (inTheme) points *= 2;
  if (stormActive) points *= 2;
  return points;
}
