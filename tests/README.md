# Tests

Run them from the repository folder with Node. The first needs `acorn`, and all but the first two need `playwright` and Chrome (set
`CHROME` to its path if it isn't found).

| Test | What it checks |
| --- | --- |
| `node tests/check_code.js` | The code is plain ES2015, every name in it exists, it asks the network for nothing, and it only saves its own things |
| `node tests/test_levels.js` | Every level can be finished, its best score is right (worked out a second way), everything on it can be collected by some run, and its jumps, fuel and ice matter |
| `node tests/play_levels.js` | A robot plays every level in a browser: dragging the best run, GO, and skiing down for all the points. Then runs at random, which must stop if they are too flat. Add stages, levels, a screen size and how shaky the finger is: `node tests/play_levels.js beta 2,4 1-20 1180 820 .1` |
| `node tests/test_drag.js` | Steady, shaky and quick fingers going up, across and on a slant; taking the run back; jumps, ice, fuel, messages, stars, and carrying on after a reload |
| `node tests/test_opening.js` | Every level is open in the test version. In the main version, each opens when the one before is finished, and holding "Pick a level" opens them all. Neither version changes the other's progress or names |
| `node tests/test_errors.js` | A mistake in the game shows a box saying so, which a tap closes. An error from outside the game, such as Safari's own or a browser extension's, shows nothing |
| `node tests/pwa_test.js` | It opens with no internet after one visit, and never clears the saved copies of the other version or the other games |

Each prints `bad 0` or `ok` when all is well. Each takes `beta` (the default), `main` or the path of any copy of the game, apart
from `pwa_test.js` and `test_errors.js`, which take only `beta` or `main`, and `test_opening.js`, which always plays both.
