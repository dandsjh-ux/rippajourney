# Rippa's Journey

A 2D cel-shaded action platformer for phones, tablets and computers. You cast
spells by writing three-letter words on the screen: write **ZAP** and lightning
strikes.

- 8 levels: forest, caves, marsh, castle, snow mountain, mines, haunted library, ink tower
- 2 bosses: Sir Thornwick (level 4) and King Blot (level 8)
- 12 spells with 3 levels each: ZAP, HOT, POP, AXE, ICE, HUG, BEE, FLY, BOO, COW, BIG, SUN
- Story, tutorial and tips in simple (B1) English

## Play

Open `index.html` in a browser. There is nothing to install or build. To play on
a phone, serve the folder (`python3 -m http.server`) and open the address.

| | Touch | Keyboard and mouse |
|---|---|---|
| Walk | Round pad | Arrow keys or A / D |
| Jump | Green button (hold to jump higher) | Space |
| Staff | Orange button | J or click |
| Cast | Write a word with your finger | Hold the mouse button and write |

Time slows down while you write. Capital letters, small letters and a capital
first letter all work (ZAP, zap, Zap), and the game learns your handwriting as
you play. The **Small letters** setting shows the words and lessons as zap. If writing is hard, turn on
**Easy spells** in Settings and tap the words instead.

## Files

| Path | What it does |
|---|---|
| `js/recog.js` | Handwriting recogniser |
| `js/spells.js` | Spells, ink and the spell lessons |
| `js/levels.js` | The levels, dialogue and tips |
| `js/game.js` | Movement, enemies, bosses |
| `js/world.js`, `js/art.js`, `js/render.js` | Scenery, characters, drawing |
| `js/audio.js` | Music and sounds, made in code |
| `js/ui.js` | Title, map, spell book, menus |
| `tools/cut_sprites.py` | Cuts Rippa out of `art/source/character-sheet.jpg` |
| `tools/check_levels.js` | Checks that every level can be finished (needs Playwright) |

The game saves in the browser's local storage.

## Fonts

Grandstander and Andika, both under the SIL Open Font License 1.1.
