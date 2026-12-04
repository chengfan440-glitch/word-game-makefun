// Boot and the one loop: the clock ticks every 100 ms while a round runs, the
// renderer paints what is there, and the round ends when the clock hits zero.
// ?seed=N fixes the game; ?shot=start|play|end (with &seed=N) stages that
// scene instead of running the loop and sets window.__shotReady for a shot.
import { BEST_KEY, BOARD_KEY } from './config.js';
import { createRandom, dailySeed } from './random.js';
import { createGame, hint, skipWord, stats, submitWord, tick } from './engine.js';
import { createInput } from './input.js';
import { renderOver, renderPlay, renderTitle } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

function $(id) {
  return document.getElementById(id);
}

const ui = {
  screens: { title: $('screen-title'), play: $('screen-play'), over: $('screen-over') },
  titleBest: $('title-best'),
  titleBoard: $('title-board'),
  score: $('score'),
  combo: $('combo'),
  clock: $('clock'),
  timerFill: $('timer-fill'),
  themeName: $('theme-name'),
  themeNote: $('theme-note'),
  stormFill: $('storm-fill'),
  stormLabel: $('storm-label'),
  stormBanner: $('storm-banner'),
  chain: $('chain'),
  promptLetter: $('prompt-letter'),
  promptText: $('prompt-text'),
  feedback: $('feedback'),
  statWords: $('stat-words'),
  statLongest: $('stat-longest'),
  statThemes: $('stat-themes'),
  statStorms: $('stat-storms'),
  statBestCombo: $('stat-best-combo'),
  modeBadge: $('mode-badge'),
  wordForm: $('word-form'),
  wordInput: $('word-input'),
  hintBtn: $('hint-btn'),
  skipBtn: $('skip-btn'),
  howtoBtn: $('howto-btn'),
  howto: $('howto'),
  finalScore: $('final-score'),
  finalNote: $('final-note'),
  overWords: $('over-words'),
  overLongest: $('over-longest'),
  overCombo: $('over-combo'),
  overThemes: $('over-themes'),
  overHints: $('over-hints'),
  overSkips: $('over-skips'),
  overChain: $('over-chain'),
  overBoard: $('over-board'),
  status: $('status'),
};

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function readBoard() {
  try {
    return JSON.parse(window.localStorage.getItem(BOARD_KEY) ?? '[]');
  } catch {
    return [];
  }
}

function saveBestAndBoard(score, words, mode) {
  let best = readBest();
  const isNewBest = score > best;
  if (isNewBest) {
    best = score;
    try {
      window.localStorage.setItem(BEST_KEY, String(best));
    } catch { /* storage off: the best lasts this visit only */ }
  }
  const board = readBoard();
  board.push({ score, words, mode, date: new Date().toISOString().slice(0, 10) });
  board.sort((a, b) => b.score - a.score);
  const top = board.slice(0, 5);
  try {
    window.localStorage.setItem(BOARD_KEY, JSON.stringify(top));
  } catch { /* storage off */ }
  return { best, isNewBest, board: top };
}

function announce(message) {
  ui.status.textContent = message;
}

function runShot(name) {
  const rng = createRandom(seed);
  const staged = stageShot(name, rng);
  if (staged.screen === 'title') {
    renderTitle(ui, readBest(), readBoard());
    announce('Word Chain Storm. Pick Daily Challenge or Random Run to start.');
  } else if (staged.screen === 'play') {
    renderPlay(ui, staged.game);
    announce(`Playing. Score ${staged.game.score}.`);
  } else {
    const s = stats(staged.game);
    const saved = saveBestAndBoard(s.score, s.words, staged.game.mode);
    renderOver(ui, staged.game, saved.best, saved.isNewBest, saved.board);
    announce(`Round over. Score ${s.score}.`);
  }
  // A staged scene is a photograph, not a live round: its Play Again buttons
  // reload the page without ?shot=, which starts a real game.
  document.querySelectorAll('[data-again]').forEach((btn) => {
    btn.addEventListener('click', () => {
      window.location.href = window.location.pathname;
    });
  });
  let painted = 0;
  function paint() {
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let game = null;
  let best = readBest();
  let timerId = null;
  let lastTick = 0;

  function stopClock() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function endGame() {
    stopClock();
    const s = stats(game);
    const saved = saveBestAndBoard(s.score, s.words, game.mode);
    best = saved.best;
    renderOver(ui, game, best, saved.isNewBest, saved.board);
    announce(`Round over. Score ${s.score}. Best ${best}.`);
  }

  function startClock() {
    stopClock();
    lastTick = performance.now();
    timerId = setInterval(() => {
      if (document.hidden || !game || game.status !== 'play') {
        lastTick = performance.now();
        return;
      }
      const now = performance.now();
      const dt = (now - lastTick) / 1000;
      lastTick = now;
      if (tick(game, dt)) {
        renderPlay(ui, game);
        endGame();
        return;
      }
      renderPlay(ui, game);
    }, 100);
  }

  function startGame(mode) {
    const rng = mode === 'daily'
      ? createRandom(dailySeed())
      : createRandom(Math.floor(Math.random() * 4294967296));
    game = createGame(rng, mode);
    ui.wordInput.value = '';
    ui.howto.classList.add('hidden');
    renderPlay(ui, game);
    announce(`Playing. ${game.feedback.text}`);
    startClock();
    ui.wordInput.focus();
  }

  createInput(ui, {
    onSubmit(value) {
      if (!game || game.status !== 'play') return;
      const rng = createRandom(Math.floor(Math.random() * 4294967296));
      submitWord(game, value, rng);
      renderPlay(ui, game);
      announce(game.feedback.text);
    },
    onHint() {
      if (!game || game.status !== 'play') return;
      const rng = createRandom(Math.floor(Math.random() * 4294967296));
      hint(game, rng);
      renderPlay(ui, game);
      announce(game.feedback.text);
    },
    onSkip() {
      if (!game || game.status !== 'play') return;
      const rng = createRandom(Math.floor(Math.random() * 4294967296));
      skipWord(game, rng);
      renderPlay(ui, game);
      announce(game.feedback.text);
      ui.wordInput.focus();
    },
  });

  document.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => startGame(btn.dataset.mode));
  });
  document.querySelectorAll('[data-again]').forEach((btn) => {
    btn.addEventListener('click', () => startGame(btn.dataset.again));
  });
  $('title-howto-btn').addEventListener('click', () => {
    $('title-howto').classList.toggle('hidden');
  });

  document.addEventListener('visibilitychange', () => {
    lastTick = performance.now();
  });

  renderTitle(ui, best, readBoard());
  announce('Word Chain Storm. Pick Daily Challenge or Random Run to start.');
}

if (shot) runShot(shot);
else runGame();
