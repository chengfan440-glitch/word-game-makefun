[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/chengfan440-glitch/word-game-makefun/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/chengfan440-glitch/word-game-makefun/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Word Chain Storm ⛈

An original word game built for the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

Link words letter-to-letter against the clock — and chase the storm.

## The twist

Every word must start with the **last letter of the previous word**
(OCEAN → NACHOS → SCAR…), but a **theme card** (ANIMALS, FOOD, SPORT…)
doubles the points of words in that theme. Three theme words summon a
**storm**: +15 seconds and 10 seconds of double points on everything.
The theme changes every 4 words, so the target keeps moving — you are
always torn between the easy chain word and the theme word that pays double.

## Rules

- One round lasts **150 seconds**. Play as many words as you can.
- Each word must be at least 3 letters, in the dictionary, start with the
  required letter, and not repeat within the round.
- **Score:** 10 points per letter + 5 per combo step. Theme words ×2.
  During a storm everything is ×2 again.
- **Combo:** every correct word in a row grows the combo. Any wrong word
  breaks it — but costs no time.
- **Dead end:** a word ending in X has no follow-up in the dictionary, so
  the storm drops a fresh starter word for free instead of ending the round.
- **Hint (−25 points):** reveals the first 3 letters of a word that fits.
  **Skip:** drops a fresh starter word and resets the combo.
- **Daily Challenge:** today's date is the seed, so everyone gets the same
  starter word and theme order. **Random Run:** a fresh game each time.
- Best scores and a top-5 leaderboard are kept in the browser (localStorage).

## Controls

- Type a word and press **Enter** (or click Play Word).
- **💡 Hint** and **⏭ Skip** buttons beside the word box.
- **Esc** shows or hides the rules. Mouse and keyboard both work.

## Play it

No install, no network, no build step. Serve `game/` with any static
server and open `index.html`, for example:

```sh
node serve.ts        # serves game/ on http://localhost:8080 (dev only)
# or: python3 -m http.server --directory game 8080
```

## Files

```
game/index.html        page, layout and styling
game/src/config.js     tuning numbers, themes, palette
game/src/words.js      1,276-word dictionary in 10 themes
game/src/random.js     seeded RNG (daily seed, repeatable shots)
game/src/engine.js     the rules: chain, storm, hints, skips, dead ends
game/src/scoring.js    pure points math: letters, combo, theme, storm
game/src/render.js     title / play / game-over screens
game/src/input.js      keyboard and button input
game/src/shots.js      ?shot=start|play|end screenshot scenes
game/src/main.js       boot, clock loop, best scores
main.ts                hands game/ + screenshots/ in (writes dossier.json)
vendor/makefun-game.ts make.fun dossier library (unchanged, from the kit)
screenshots/          1-start.jpg, 2-play.jpg, 3-end.jpg
```

## License

MIT — see [LICENSE](LICENSE).
