# pistemaker

My Ski Run: a puzzle game about making a ski run, on a mountain of hexagons, for children and grown-ups. Drive the piste basher
from the valley up to the hut, past coins, gems and stars. Then press GO, and a skier goes down the run you made.

- `beta/` is the test version. Every level is open. There is no main version yet.
- The game is one HTML file, `index.html`, with nothing to install and nothing sent over the network. The other files in the
  folder are only for adding it to a home screen and playing offline.
- Plain ES2015, so it runs on older iPhones and iPads.
- Names typed in on the Names screen, and progress, stay on the device. The first time, the game looks for names already typed in
  on the cable car game or My Railway, if they are on the same website. It only reads them.

## The rules

- The piste basher always starts at the bottom, and goes up or sideways, never down. Drag it, or tap where it should go. Drag back
  to take the run back.
- Skiers go fast down the mountain and slower with each hexagon sideways. The fourth hexagon sideways in a row stops them and
  loses the level. Going down even one hexagon starts the count again.
- A coin is 1 point, a gem 3 and a star 5. One to five stars are given, measured against the most points anyone could get. Five
  means exactly that many.
- **Jumps**: drag over one thing in the way, on a slant, to build a jump there. Each level that has jumps has only a few.
- **Fuel**: every hexagon of run uses one bit.
- **Ice**: nobody can turn on it. The run has to go straight on.

| Stage | What is new |
| --- | --- |
| 1 Nursery Slopes | Making a run, trees and rocks to go round, not going too flat |
| 2 Big Jumps | Jumps over streams, a railway, trees and rocks, and stars that only a jump can reach |
| 3 Mind the Fuel | Not enough fuel to go everywhere. Without a limit, the best run is mostly sweeping from side to side |
| 4 Slippery Ice | Ice, at night. Later on, with jumps and fuel as well |
| Super Mix | Everything all together, and it never runs out |

## How the code is laid out (`index.html`)

- Between `//#LOGIC-START` and `//#LOGIC-END`: the hexagon grid, the rules, finding the best run, and making mountains. It uses
  nothing from the page, so the tests can run it on its own.
- `LEVELS`: the 80 levels, a line each. The letters are explained above `readLevel`.
- After that: the drawing, what is kept on the device, sounds, driving the basher, skiing, the title screen and the menus.
- Hexagons have a point at the top. The six sides are numbered clockwise from the top right. Sizes and distances are in hexagon
  widths, flat side to flat side.
- Easy to change: `FLAT` (hexagons sideways that stop a skier), `TILES` (what things are worth), and `FAST`, `SLOW` and `AIR`
  (how quick the skiers are). Changing `FLAT` or `TILES` changes the best scores, so make the levels again afterwards with
  `tools/pick_levels.js`.

## Tests

See [tests/README.md](tests/README.md).
