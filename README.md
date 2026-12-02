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

## Files

- `index.html`: the home page with a card for each game
- `play.html?g=<id>`: loads one game (`ttt`, `c4`, `chess`, `checkers`, `durak`, `ludo`, `battleship`)
- `nav.js`: shared navigation for every page: top bar, bottom sheets, confirm dialog, and screen steps kept in browser history (so the phone Back button goes back one screen)
- `shell.js` / `shell.css`: shared setup screen (vs computer / invite / join), online lobby, status line and end screen
- `chat.js`: room chat in online games. Each player keeps their last 15 messages in their room presence, so it uses the same relays and needs no server
- `net.js`: online rooms over public MQTT relays (EMQX, HiveMQ, Mosquitto)
- `games/*.js`: one file per game (`init`, `actors`, `apply`, `result`, `bot`, `status`, `render`)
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
