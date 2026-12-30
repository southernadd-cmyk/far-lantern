# Far Lantern

An original, untimed space trading and exploration game for one or two switches, with optional speech. Inherit your aunt Ottoline's little ship, the Wren, and set off to trade, take jobs and meet the inhabitants of a vast galaxy. In development.

[Play Far Lantern](https://southernadd-cmyk.github.io/far-lantern/) · Play through the [Switch Game Hub](https://southernadd-cmyk.github.io/switch/) for shared access settings and individual local player progress.

## Your journey

- Visit a market and use **Where to sell** to compare prices and find a profitable route; buy fuel, improve equipment and trade up to new ships.
- Take parcel, passenger, search and pirate-hunting jobs from the Notice board. Use direct destination choices or the star map to plan a multi-jump course; your autopilot flies and docks for you.
- Explore settlements, earn permits, mine asteroid belts, smuggle cargo and build relationships with the powers. Choices, odds and consequences are presented before you act.
- Follow the authored story or travel freely. Keep mementos earned along the way; places can remember your actions. Fights pause after orders, and if you lose, a tow brings you home so the journey can continue.

## Switch access and saves

| Mode | Controls |
| --- | --- |
| One switch | Wait for the highlight, then press your switch to choose. |
| Two switches | Next switch moves the highlight; Select switch chooses. Holding Next to go backwards is optional. |
| Pointer / touch | Click or tap a choice. |

Use the title or Logbook → Settings to change scanning mode and speed, speech, music, sound effects and moving pictures. The Hub passes supported scan, speech and display preferences, including larger text, highlight colour, high contrast and reduced motion; an explicit in-game movement choice takes precedence over the inherited motion preference. For one-switch play, configure the switch to choose (Select) and verify it in Hub calibration. The game is untimed even when steering manually.

The journey and settings are saved locally. Choose **Carry on** to resume; starting a new journey asks before replacing the current one. From Logbook choose Title screen, then Exit game to return to the Hub. Hub profiles keep their journeys and game preferences separate; standalone progress is not automatically imported. These are local browser saves, not online accounts, and clearing browser storage can remove progress. The [Hub accessibility guide](https://github.com/southernadd-cmyk/switch/blob/main/accessibility.md) explains the shared control and save conventions. Browser tests use keyboard-equivalent switch presses; this documentation update does not establish physical-device access or WCAG conformance.

## The galaxy and source files

- About 67 billion star systems, each worked out from its address and the same on every visit. 65 real stars sit in their true places.
- 65 special jobs, one for every real star (`js/local.mjs`, `js/local-more.mjs`). Each can be done once, in one to three stops, with no last day.
- All 65 real stars have hand-written worlds and stations (`js/stars.mjs`, `js/systems.mjs`); the rest of the galaxy is generated (`js/galaxy.mjs`).
- Trading, fuel, ships, gear and saves: `js/rules.mjs`. Jobs, powers, law, permits, smuggling, mining, asteroid belts and fights: `js/adventure.mjs`. Steering by hand, one unhurried step at a time: `js/steer.mjs`. The story, its choices, footnotes and four endings: `js/story.mjs`. The keepsakes that jobs and the story leave on the galley shelf: `js/keepsakes.mjs`, with their shapes in `js/shelf-art.mjs`. What each place says once you have changed it: `js/after.mjs`. The pictures on the buttons: `js/icons.mjs`. Screens: `js/game.mjs`. Pictures: `js/scene.mjs`, with the stations in `js/stations.mjs` and space and the suns in `js/sky.mjs`. Music and sounds, made as they play with no recordings: `js/sound.mjs`. The classical set (Dvorak, Petzold, Grieg, Satie, Beethoven, Mozart) is out of copyright and arranged here; the other set was written for the game.
- The clay pictures were made for this game. Which world, station, town or person looks like what: `js/clay.mjs`. Rooms, towns and landing places: `js/room.mjs`. Flight, fights, the title and both maps: `js/sail.mjs`. They are cut from the originals by `tools/build_planets.py`, `build_space.py`, `build_stations.py` and `build_buttons.py`.

Play on your own computer: `node tools/serve.cjs 8162`, then open http://localhost:8162

Test: `npm test` for the rules. `PART=wide node tools/check-browser.cjs` plays in a hidden, silent browser; the parts are `wide`, `phone`, `one`, `wilds`, `life`, `gallery`, `sound`, `story`, `more`, `steer`, `places`, `places-far`, `docks`, `chore`, `chores-1` to `chores-5`, `shelf`, `straight`, `wide-map` and `phone-map`. `node tools/check-hub.cjs` starts the game from a copy of the Switch Game Hub, and `node tools/build_cover.cjs` makes the cover and icons. They borrow Playwright from a `switch` folder beside this one. On a computer short of memory, run one part at a time.

Frog folk are CrypToadz by Gremplin and TV-heads show Blitmap originals, both CC0 (`assets/folk/LICENCE.txt`, packed by `tools/build_folk.py`; who is who: `js/folk.mjs`).

People and visitors are from the Ultimate Modular Women, Ultimate Modular Men and Ultimate Space Kit packs by [Quaternius](https://quaternius.com/); houses, rovers and plants are from the Ultimate Space Kit; station walls and furniture are from the [Space Station Kit](https://kenney.nl/assets/space-station-kit) by Kenney. All CC0 (`assets/people/LICENCE.txt`, `assets/places/LICENCE.txt`; packed by `tools/build_people.py` and `tools/build_places.py`).

Credits: three.js (MIT), [Caprasimo](https://github.com/docrepair-fonts/caprasimo-fonts) and [Atkinson Hyperlegible Next](https://github.com/googlefonts/atkinson-hyperlegible-next) (both Open Font Licence; its zero is drawn here without a slash, by `tools/plain_zero.py`). Models: [5 space ships](https://opengameart.org/content/5-space-ships) by Viktor Hahn, CC BY-SA 3.0; [More Spaceships](https://opengameart.org/content/more-spaceships) by Viktor Hahn, CC BY 3.0; [Shipyard](https://opengameart.org/content/shipyard) by greyoxide, CC0; [Space transport](https://opengameart.org/content/space-transport) by nazzyc, CC BY 3.0; [Space Kit](https://opengameart.org/content/space-kit) by Kenney, CC0. All were converted, resized or repainted; each folder in `assets/` has its licence note, and the changed fighters stay under CC BY-SA 3.0.
