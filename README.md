# Far Lantern

An original, untimed space trading and exploration game for one or two switches, with optional speech. Inherit your aunt Ottoline's little ship, the Wren, and set off to trade, take jobs and meet the inhabitants of a vast galaxy. In development.

[Play Far Lantern](https://southernadd-cmyk.github.io/far-lantern/) · Play through the [Switch Game Hub](https://southernadd-cmyk.github.io/switch/) for shared access settings and individual local player progress.

## Your journey

- Visit a market and use **Where to sell** to rank direct trades by estimated profit after fuel consumed (valued at the station price) and crew wages; buy fuel, improve equipment and trade up to new ships.
- Take parcel, passenger, search and pirate-hunting jobs from the Notice board. Use direct destination choices or the star map to plan a multi-jump course; your autopilot flies and docks for you. Before accepting parcel, passenger or quiet deliveries, select **Route forecast** for estimated jumps, arrival and deadline margin, fuel stops, expected payout and cash gain after planned fuel payments and crew wages. The estimate uses current permits, ship and reserves; it assumes clear sailing and excludes other jobs, equipment, repairs and encounters.
- Explore settlements, earn permits, mine asteroid belts, smuggle cargo and build relationships with the powers. Choices, odds and consequences are presented before you act.
- Follow the authored story or travel freely. Keep mementos earned along the way; places can remember your actions. Open **Logbook → Keepsakes** to inspect your collected objects. If WebGL is unavailable or is lost while viewing the shelf, still images of the original keepsakes provide a visual fallback; names, descriptions, inspection and switch controls remain available. Fights pause after orders, and if you lose, a tow brings you home so the journey can continue.

**My jobs:** Accepted jobs display their pay, distance, due day and remaining days directly on the switch-scanned list. The list marks jobs due today or past due, distinguishes late deliveries that pay half, and makes clear that special local jobs have no deadline. This is the journey's in-game calendar, not a real-time timer, and reviewing the list changes nothing.

**Ship comparison:** from a ship’s page in the Shipyard, choose **Compare with** your current ship. Three short pages compare cargo, effective jump range, fuel capacity, maximum hull, nimbleness, gear space, trade-in value and cash after the exchange. Kept cargo, crew and gear are included; a blocked exchange is explained. Looking changes nothing until you choose Swap ships on the ship’s page.

**Trade forecast:** recommendations reserve enough cash for the purchase, planned refill and wages before selling. Open a suggested cargo to see the planned amount, smaller purchase choices and an optional breakdown of today’s quotes, travel days, estimated profit, actual cash payments, and remaining reserves. It uses only current prices, excludes emergencies, other jobs and detours, and changes nothing until you buy or travel. Prices may change en route; fuel already in the tank is still an economic cost.

## Switch access and saves

| Mode | Controls |
| --- | --- |
| One switch | Wait for the highlight, then press your switch to choose. |
| Two switches | Next switch moves the highlight; Select switch chooses. Holding Next to go backwards is optional. |
| Pointer / touch | Click or tap a choice. |

Use the title or Logbook → Settings to change scanning mode and speed, speech, music, sound effects and moving pictures. The Hub passes supported scan, speech and display preferences, including larger text, highlight colour, high contrast and reduced motion; an explicit in-game movement choice takes precedence over the inherited motion preference. For one-switch play, configure the switch to choose (Select) and verify it in Hub calibration. The game is untimed even when steering manually.

The journey and settings are saved locally. Choose **Carry on** to resume; starting a new journey asks before replacing the current one. From Logbook choose Title screen, then Exit game to return to the Hub. Hub profiles keep their journeys and game preferences separate; standalone progress is not automatically imported. These are local browser saves, not online accounts, and clearing browser storage can remove progress. The [Hub accessibility guide](https://github.com/southernadd-cmyk/switch/blob/main/accessibility.md) explains the shared control and save conventions. Browser tests use keyboard-equivalent switch presses; this documentation update does not establish physical-device access or WCAG conformance.

### Optional offline play

When the Hub offers a download for Far Lantern, connect long enough to install the complete verified game first. This includes the same compressed clay pictures, all three-dimensional models and fonts as online play. The download stores game files, not your journey or profile. Offline speech temporarily uses an available local device voice, without changing the saved voice preference; if none works, the visible text and live region remain available. The browser may remove cached game files if it needs storage space. Normal online play is unchanged.

## The galaxy and source files

- About 67 billion star systems, each worked out from its address and the same on every visit. 65 real stars sit in their true places.
- 65 special jobs, one for every real star (`js/local.mjs`, `js/local-more.mjs`). Each can be done once, in one to three stops, with no last day.
- All 65 real stars have hand-written worlds and stations (`js/stars.mjs`, `js/systems.mjs`); the rest of the galaxy is generated (`js/galaxy.mjs`).
- Trading, fuel, ships, gear and saves: `js/rules.mjs`. Jobs, powers, law, permits, smuggling, mining, asteroid belts and fights: `js/adventure.mjs`. Steering by hand, one unhurried step at a time: `js/steer.mjs`. The story, its choices, footnotes and four endings: `js/story.mjs`. The keepsakes that jobs and the story leave on the galley shelf: `js/keepsakes.mjs`, with their shapes in `js/shelf-art.mjs`. What each place says once you have changed it: `js/after.mjs`. The pictures on the buttons: `js/icons.mjs`. Screens: `js/game.mjs`. Pictures: `js/scene.mjs`, with the stations in `js/stations.mjs` and space and the suns in `js/sky.mjs`. Music and sounds, made as they play with no recordings: `js/sound.mjs`. The classical set (Dvorak, Petzold, Grieg, Satie, Beethoven, Mozart) is out of copyright and arranged here; the other set was written for the game.
- The clay pictures were made for this game. Which world, station, town or person looks like what: `js/clay.mjs`. Rooms, towns and landing places: `js/room.mjs`. Flight, fights, the title and both maps: `js/sail.mjs`. They are cut from the originals by `tools/build_planets.py`, `build_space.py`, `build_stations.py` and `build_buttons.py`.

Play on your own computer: `node tools/serve.cjs 8162`, then open http://localhost:8162

Test: `npm test` for the rules. `PART=wide node tools/check-browser.cjs` plays in a hidden, silent browser; the parts are `wide`, `phone`, `one`, `wilds`, `life`, `gallery`, `sound`, `story`, `more`, `steer`, `places`, `places-far`, `docks`, `chore`, `chores-1` to `chores-5`, `shelf`, `straight`, `wide-map` and `phone-map`. `node tools/check-hub.cjs` starts the game from a copy of the Switch Game Hub, and `node tools/build_cover.cjs` makes the cover and icons. They borrow Playwright from a `switch` folder beside this one. On a computer short of memory, run one part at a time.

Everyone whose work is in the game is thanked in [CREDITS.md](CREDITS.md). The borrowed models are packed by `tools/build_people.py` and `tools/build_places.py`, and the TV-heads' and toads' small pictures by `tools/build_folk.py`; who is who: `js/folk.mjs`.

### Clay cockpit presentation

The original clay scenery, characters and ships remain unchanged. At roomy desktop sizes the scene sits in a framed viewport beside a single switch-scanned command console, with separate labelled instrument readings for fuel, cargo and combat. Short landscape and portrait use a compact console below the scene; enlarged text can reflow and scroll when required. The segmented instrument fills repeat the existing numeric readings and are not controls. Scan order, speech, rules, saves and action IDs are unchanged. The browser regression checks the real scene, map and market, screen fit, highlight behaviour and access presentation in addition to the route forecast journey.

### Playable art size

The Pages build keeps the repository's original clay artwork intact, then compresses station and room backdrops in the staged site. It retains the original when a candidate does not meet the display-size quality and savings checks. Character sprites, buttons, ship art and other assets are unchanged. Both ordinary online play and any offline release must use this same published asset set; an offline manifest must be generated after the artwork step, not from the source directory. Run `python -m pip install -r tools/art-requirements.txt` and `python tools/optimize-playable-art.py --stage site` after copying the original playable files into `site/` to reproduce the release step.

After compression, `node tools/build-offline.cjs site` creates the versioned offline manifest from that staged payload, and `node tools/check-offline-manifest.cjs site` verifies every runtime file (the social preview and README are not needed for play). `node tools/check-offline.cjs` tests genuine disconnected journeys, both switch modes, and saved profile continuity against the same staged release.
