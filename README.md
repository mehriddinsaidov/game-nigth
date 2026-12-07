# Game Night

A small browser games hub. Every game runs in the browser with no build step and no server code:
play against the computer, or create an online game and send the 4-letter code to friends.

| Game | Players | Notes |
|---|---|---|
| Color Clash | 2–4 | Shedding card game with six rule sets (Classic, Flip, No Mercy, Pairs, All Wild, Flex) |
| Durak | 2–4 | Podkidnoy durak, 36-card deck |
| Chess | 2 | Full rules: castling, en passant, promotion, mate, stalemate, draws |
| Checkers | 2 | Russian draughts: flying kings, mandatory chain captures |
| Ludo | 2–4 | Classic 15×15 board, capture and safe squares |
| Tic-tac-toe | 2 | Perfect-play computer on Hard |
| Connect Four | 2 | Alpha-beta computer |
| Battleship | 2 | Classic 10-ship fleet, hunt-and-target computer |
| Pool | 2 | Eight-ball: solids and stripes, fouls with ball in hand, pot the 8 to win; aim guide, three computer levels or online (each device replays every shot) |
| Air Hockey | 2 | Real-time air hockey: drag your mallet (or arrow keys/WASD), first to 5, 7 or 10, three computer levels or online |
| Red Light, Green Light | 1–4 | Hold to run on green, let go on red or go back to the start; three levels with less warning and time, best run times, or a race on the same lights |
| Ink Trick | 1–4 | Stroop test: tap the ink colour, not the word. 30/60/90s time attack with a streak multiplier, or a race where the first right tap wins each word; optional words-only buttons |
| Speed Math | 1–4 | Pick the right answer to quick sums: three sum levels, 10–30 questions, 30s–2 min clock or none; solo best scores or a race on the same questions, best of 3 |
| Memory | 1–4 | Find the pairs: 12, 16 or 24 cards; solo for fewest moves and fastest time, or take turns with friends or the computer (whose memory fades by level) |
| Doubles | 1–4 | Slide-and-merge puzzle: daily game (same tiles for everyone, streak), free play on 4×4–6×6 with undo, or a live race on the same tiles |
| Dots and Boxes | 2–4 | 3×3, 5×5 or 7×7 boards, single game or best of 3/5, four computer levels up to Expert (double-dealing) |

## Files

- `index.html`: the home page with a card for each game
- `play.html?g=<id>`: loads one game (`ttt`, `c4`, `chess`, `checkers`, `durak`, `ludo`, `battleship`, `dots`, `merge`, `memory`, `math`, `ink`, `light`, `hockey`, `pool`)
- `nav.js`: shared navigation for every page: top bar, bottom sheets, confirm dialog, and screen steps kept in browser history (so the phone Back button goes back one screen)
- `shell.js` / `shell.css`: shared setup screen (vs computer / invite / join), online lobby, status line and end screen
- `chat.js`: room chat in online games. Each player keeps their last 15 messages in their room presence, so it uses the same relays and needs no server
- `net.js`: online rooms over public MQTT relays (EMQX, HiveMQ, Mosquitto)
- `games/*.js`: one file per game (`init`, `actors`, `apply`, `result`, `bot`, `status`, `render`; optional `levels` list, `opts` for extra setup choices such as board size, `optShow` to hide choices that don't apply, `record` for the line under the options, `simultaneous` for games where everyone moves at once, and `netRate` (ms) to limit how often the host shares a real-time game)
- `colorclash.html`: Color Clash, a self-contained page
- `i18n.js`: English and Russian. The EN/RU switch (home page bar, or the ⋯ menu before a game) saves the choice; the first visit follows the browser language.

## Languages

All text is written in English and goes through `T()` from `i18n.js`. The Russian strings live in the `RU` table there.
Game messages stay in English inside the game state and are translated when shown, so in an online game each player
sees their own language. Messages built from parts (like `@1 took 3 cards.`) are translated by the patterns in `PAT`.
When you add or change any player-facing text, add the Russian for it in `i18n.js`.

## Run locally

Any static server works:

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Tests

Needs Node.js.

```sh
node tests/perft.js                 # chess move generator against standard perft counts
node tests/sim.js chess 4 easy normal  # bot-vs-bot games: game, count, level A, level B, players
node tests/sim.js durak 100 normal normal 4
node tests/dk.js                    # Durak card-conservation check over 500 games
```

## Deploy

Static files only. On Vercel, import the repository with no framework preset and no build command.

## Known limits

- Online play uses public relays: anyone who knows or guesses a code can read or join that game.
- A page refresh during an online game loses your seat.
