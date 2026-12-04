// Painting the DOM: three screens (title, play, over) and every live number a
// player watches — score, combo, clock, theme card, storm meter and the chain.
import { THEME_EMOJI } from './config.js';
import { currentTheme, requiredLetter, stats } from './engine.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

function show(ui, name) {
  for (const [key, el] of Object.entries(ui.screens)) {
    el.classList.toggle('hidden', key !== name);
  }
}

function boardHtml(board) {
  if (board.length === 0) return '<li class="muted">No rounds yet — be the first storm chaser.</li>';
  return board.map((e, i) => `<li><span class="rank">${i + 1}</span><b>${e.score}</b> pts · ${e.words} words · ${e.mode === 'daily' ? 'Daily' : 'Random'} · ${e.date}</li>`).join('');
}

function chainHtml(game) {
  return game.chain.map((word, i) => {
    const last = i === game.chain.length - 1;
    const first = i === 0;
    const themed = game.chainTheme ? game.chainTheme[i] : false;
    const cls = `tile${last ? ' tile-last' : ''}${first ? ' tile-first' : ''}${themed && !last ? ' tile-theme' : ''}`;
    return `<span class="${cls}">${word.toUpperCase()}</span>${last ? '' : '<span class="arrow">→</span>'}`;
  }).join('');
}

export function renderTitle(ui, best, board) {
  show(ui, SCREEN_TITLE);
  ui.titleBest.textContent = best > 0 ? `Best score: ${best}` : 'No rounds played yet — your best is waiting.';
  ui.titleBoard.innerHTML = boardHtml(board);
}

export function renderPlay(ui, game) {
  show(ui, SCREEN_PLAY);
  const s = stats(game);
  ui.score.textContent = game.score;
  ui.combo.textContent = game.combo > 1 ? `🔥 Combo ×${game.combo}` : game.combo === 1 ? 'Combo ×1' : 'No combo — play a word!';
  ui.combo.classList.toggle('hot', game.combo >= 3);
  const secs = Math.ceil(game.timeLeft);
  ui.clock.textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  ui.timerFill.style.width = `${Math.max(0, (game.timeLeft / 150) * 100)}%`;
  ui.timerFill.classList.toggle('low', game.timeLeft <= 30);
  const theme = currentTheme(game);
  ui.themeName.textContent = `${THEME_EMOJI[theme]} ${theme}`;
  ui.themeNote.textContent = `Theme words score ×2 and charge the storm. Next theme in ${4 - game.acceptedSinceTheme} word${4 - game.acceptedSinceTheme === 1 ? '' : 's'}.`;
  ui.stormFill.style.width = `${(game.storm / 3) * 100}%`;
  ui.stormLabel.textContent = game.stormTimeLeft > 0
    ? `⛈️ STORM! Double points — ${Math.ceil(game.stormTimeLeft)}s left`
    : `Storm meter: ${game.storm}/3 theme words`;
  ui.stormLabel.classList.toggle('storm-on', game.stormTimeLeft > 0);
  ui.stormBanner.classList.toggle('hidden', game.stormTimeLeft <= 0);
  if (game.stormTimeLeft > 0) {
    ui.stormBanner.textContent = `⛈ STORM RAGING — everything scores ×2! ${Math.ceil(game.stormTimeLeft)}s left`;
  }
  ui.chain.innerHTML = chainHtml(game);
  const letter = requiredLetter(game).toUpperCase();
  ui.promptLetter.textContent = letter;
  ui.promptText.textContent = `Your word must start with ${letter}`;
  ui.feedback.textContent = game.feedback.text;
  ui.feedback.className = `feedback ${game.feedback.kind}`;
  ui.statWords.textContent = s.words;
  ui.statLongest.textContent = s.longest.toUpperCase();
  ui.statThemes.textContent = s.themeHits;
  ui.statStorms.textContent = s.storms;
  ui.statBestCombo.textContent = s.bestCombo;
  ui.modeBadge.textContent = game.mode === 'daily' ? '📅 Daily Challenge' : '🎲 Random Run';
}

export function renderOver(ui, game, best, isNewBest, board) {
  show(ui, SCREEN_OVER);
  const s = stats(game);
  ui.finalScore.textContent = game.score;
  ui.finalNote.textContent = isNewBest
    ? '🏆 New personal best!'
    : `Best score: ${best}`;
  ui.overWords.textContent = s.words;
  ui.overLongest.textContent = s.longest.toUpperCase();
  ui.overCombo.textContent = `×${s.bestCombo}`;
  ui.overThemes.textContent = s.themeHits;
  ui.overHints.textContent = s.hintsUsed;
  ui.overSkips.textContent = s.skipsUsed;
  ui.overChain.innerHTML = chainHtml(game);
  ui.overBoard.innerHTML = boardHtml(board);
}
