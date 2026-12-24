# Skid Rogue

A 3D rally roguelike. Sideways is forwards.

Play: https://skysiu.github.io/skid-rogue/

On Android, open the link in Chrome and tap the corner arrows for full screen,
or use the Chrome menu, "Add to Home screen", to open it full screen like an app.
Once it has been played online it also opens offline.

**Playing:** one thumb. Point where the nose should go on the screen; the car drives itself. Its path bends towards the
nose, so swing early, and swing wide to brake. There is no button: a slide saves up nitro, shown in the bar round
the rev counter, and letting go fires it. When the bar is on fire, it is full. Gutters, jumps, rams and near misses save some up too. Keyboard: WASD or arrows point the
nose, let go or press SPACE to fire, 1 to 4 pick a card. Gamepads work too. AUTO lets the car drive itself.

**On the road:** steer at the gutter inside a tight corner. It is a real channel, and it works like the slot of a slot
car: it takes hold of your inside wheels, leads you round as fast as you like while the tail swings where you point, and
slings you out at the end. Point away to let go early. Go from one into the next, or pass somebody through one. White
chevrons mean a jump: across the road it is a cliff everybody leaps, on a fork it is a short cut that skips a whole
bend. Behind another car you ride its slipstream. In rain, puddles form and spread, and take most of your grip.

**What the road is made of:** tarmac, gravel, mud, sand, snow, ice, cobbles, planks. It changes on the way, always on a
straight, and the co-driver calls it. Every ground has its own grip, its own spray, its own tracks and its own sound, and
some of it sticks to the car. Slides start later and last longer on snow and ice, and save up nitro faster. Some bodies
were built for dirt, others were not. On a day of snow everything is covered, whatever the region.

**Machines in the road:** the blue belt with the white arrows runs your way. Drive onto it and it throws you forward. The
green slab lies on one big coil, wound tight and held by four hooks: drive onto it and it hurls you nine metres up and 40 to 60 metres on, over
whatever is in the way, and goes on wobbling behind you. The coins in the air show the way. Heavy cars fly lower, and a
boss only squashes it.

**Loops and corkscrews:** the belts in front push you into them, and nobody falls off. Draw one full circle with your thumb
while you are up there: the ring round the stick shows how far you are, and a closed circle shoots you out at the end.

**Off the road?** If you stay out for more than a moment or get stuck, a yellow helicopter with a magnet picks you up,
swings you back and lets you go already rolling. Find back by yourself and it turns round.

**In the water** the car goes under, comes up, floats for a moment, fills up from the front and sinks, while the helicopter
comes in from the side, lets its magnet down and pulls it out dripping. Rivers and lakes that are frozen do not hold a car
either: it breaks through, and the hole stays.

**Health** is the bar at the top left, and for a moment after every knock there is a small one over the car as well. While it is green, a knock only
leaves a dent. Amber: the bumper hangs down and drags, the windscreen is cracked, and the car rocks and weaves a little. Red: soot, fire and black
smoke, one wheel is buckled, and the car staggers from side to side, swings past its mark, pulls to the side that was hit and is slower. The two notches
in the bar show where that begins. A white box with a red cross mends it on the way, the workshop between stages. The same goes for everybody: ram a
rival often enough, and it is he who wobbles.

**At zero** it blows up, and that costs a heart. As long as you have one left, the breakdown crew is on its way at once: a yellow van comes flying down the
road to the very spot where the wreck lies, over the rail if need be, throws its tail round, hooks it with its crane, and two mechanics put the wheels back on and knock out the dents while your
driver sails down into his seat. Four seconds after the bang they push you off again, with most of your health back.

**Rivals** adapt to you, but only by driving better or worse. Their cars are exactly as fast as what is bolted onto them.
Sunglasses: he takes it easy, brakes early, misses bends and shows off for the crowd. A headband: now he means it, late
on the brakes, clean lines, nitro at the right moment, slipstreams, and the very best of them have learnt your gutter
trick. The better you are, the more of them fall behind.

**Your car:** there is one, and it stays. The first time you pick one of six, name it and give it a number. It keeps its
scars, a star for every boss, a diary and, after each trip, one part that is welded on for good. Trust grows with every
kilometre and makes room for more. At home you can pat it, hammer out its dents, tune it, repaint it in one of ten patterns, choose who drives
and which of its parts stay behind.

**Weight:** every part weighs something. A heavy car pulls away and turns later, but hits harder and takes more. Leave a
part at home, take one off at a pit stop, or drill holes in everything.

**A trip:** three regions, each with three stages and a boss. Stages are rallies, grudge matches, police getaways and
CROSSROADS, laps on a circuit that runs through itself. After every stage you bolt on one of 43 parts, and so do the
same nine rivals, who watch how much you have. You start with three hearts. A wreck or a missed cut costs one, and it is
always the same car that gets patched up. A trip you leave half way can be continued.

**Changing it:** the code is in `src/`, joined by `node build.mjs` into the one `index.html`. Every push to `main` goes
live at the address above within a minute or two.

- Driving: `06-phys.js` is Drifting Tofu's car model, step for step. `SHEET` holds the car sheets in its own units.
- Nothing jumps, pops in or blinks out. Two cars that end up inside each other slide apart (`apart()` in `06-phys.js`), helicopter and van start and leave out of sight, `away()` in `15-parts.js` says whom nothing can touch at the moment, and loose pieces shrink away (`TH.draw`).
- What a part throws leaves from the part itself: `deckAt(c, part, height)` in `15-parts.js` says where in the world it is. What has been fired is gone from the rack until it is reloaded, and what hits somebody has to reach him.
- The bed sheet: `GHOSTG` in `15-1-more.js` cuts it to fit each car. While it is on, only the wheels are drawn (`c.cov`). `inside()` says whether the car is in the same place as anything else; until it is not, the ghost stays.
- Patterns: `01-1-pattern.js`. Add a name to `PATN` and a line to `PATF`, and it shows up in the garage.
- Damage: `14-1-harm.js`. `DMG` in `01-2-dent.js` says below which share of its health a car is dented, and below which it falls apart. `LAME` is how
  badly it drives in each state, `weave()` what the buckled wheel does to the nose, `rocks()` and `waddle()` what the eye sees of it. What it costs in speed, grip and calm: `mood()`
  in `14-race.js`. Keep the nose under 12 degrees: from there on it counts as a slide, and nitro, smoke and tyre noise would flicker with every wobble.
- Dents, scrapes, cracked glass and soot are painted by the car's own shader (`DENTF` in `01-2-dent.js`), and so is the bumper that hangs by one end (`HANGF`): no extra models, no extra
  drawing calls. In a model, piece 3 is glass and piece 2 is whatever does not dent.
- Camera: `camera()` in `14-race.js`, Drifting Tofu's fixed view. In a jump the car may rise `RISE` metres in the picture,
  then the view goes with it, up and down.
- The finish: `arrive()` in `14-race.js` parks everybody behind the line. Nobody is taken away, so places stay right.
- What roads are made of: `05-0-surf.js`. `SURF` holds grip, drag and so on for each ground, `GROUND` says what each region
  is paved with, `GCOL` the colours. Tracks and spray: `SPRAY` in `14-race.js`, `SKID` in `10-fx.js`. How they are painted:
  `ROADM` in `09-world.js`; keep `fwidth` out of its branches, or a phone computes all eight grounds for every dot.
- Loops and corkscrews: `05-1-ride.js`. How many a stage gets: `sets()` and `plan()` in `18-run.js`.
- The belt and the spring: `11-2-pads.js`. `BLT.v` is how much faster the belt makes you, `SPR.v` how hard the coil throws,
  `SPR.n` and `SPR.r` how many turns it has and how thick the wire is. Where they stand: `springSpot()` there and
  `dress()` in `08-stage.js`. How a car is led along the road in the air: `glideRoad()`.
- Icons are drawn, not rendered: `16-2-pen.js` is the pen, in Walled City Brawl's manner. A drawing is a list of layers,
  `[colour, path, kind]`, on a sheet 100 units wide. The parts: `16-3-parts2d.js`. The drivers: `16-4-faces2d.js`. Cars,
  patterns and bosses: `16-5-cars2d.js`. Everything else, road signs too: `16-6-icons.js`. A new part needs an entry in
  `PART2D` under its own name, or its card stays empty.
- The helicopter: `11-1-lift.js`. It is for getting lost. When it comes: the end of `sim()` in `14-race.js`.
- The breakdown van: `11-3-crew.js`. It is for wrecks. When it comes: `RUN.tick()` in `18-run.js`. How long everything takes and how much health you get back: the numbers at the
  top (`COME`, `WORK`, `MEND`). Where they work: `spot()`, right where the wreck lies, or the nearest firm ground (`firm()`) if that is water or a gap. Its way there: `way()`. What the two mechanics do when: `man()`. The van itself is `CARS.van`, drawn like any other car.
- Where water lies and how high it stands: `waters()`, `rivers()`, `brook()` and `outlet()` in `08-stage.js`. Every waterfall is
  part of one way for the water: a spring in a pond, a brook, the rim, the fall, a pool that opens into the river, and on the
  coast the river goes over the edge into the sea. If there is no room for all of it, there is no waterfall. How it is painted:
  `WATF` (the water), `WATM` (its surface), `FALLM` (falls) and `FLOATS` (what is in it) in `09-world.js`. The land has real
  openings over water, but only the squares a shore runs through are cut (`land()`): cutting makes the graphics chip work harder.
  Lakes keep away from cliffs and rivers. To look for holes, set the clear colour to something loud and drive around.
- How a car swims: `swim()` in `06-phys.js`. `FLO` is how well it floats dry and full, `FILL` how fast it fills up, `DRG` how hard the
  water holds on. Splash, crown and breaking ice: the end of `11-things.js`.
- How good the rivals are: `14-0-form.js`. `reach()` is the least and the most each can do per stage, `par()` how good you
  have to be. What a form means on the road: `settle()` there and `drive()` in `06-phys.js`. No engine is ever touched.
- Snow as weather: `WX.snow` in `05-track.js`; `SNO` in `02-gl.js` puts it on everything that stands about.
- Roads, cliffs, short cuts, circuits, gutters: `05-track.js`. How many a stage gets: `sets()` in `18-run.js`. How deep
  a gutter is: `GUTD` there. How it catches, holds and slings: `slot()` in `06-phys.js` and the numbers `GMAG` to `GSLING`
  at the top.
- Parts: `15-parts.js`, and the second crate in `15-1-more.js`. `RIVP` lists what rivals may buy.
- Parts on the car: `MNT` in `15-parts.js` says where each body carries what, `pile()` how the load is stowed on the shelf.
- How far the body leans in a slide: `leanTick()` in `04-rig.js` and its call in `show()` in `14-race.js`.
- Weight: `kg` of every part and `tune()` in `15-parts.js`, the six bodies in `BODY` in `16-foes.js`.
- The car's face, scars, plates, trust and diary: `16-1-own.js`. The home screen: `18-1-home.js`.
- The rev counter, the little planet and the health bar: `17-0-dash.js`. They have a canvas of their own (`#ins`) with every dot the screen
  has. Every piece is a flat drawing at its own depth; the letters are a distance field, sharp at any size.
- The 3-2-1: `17-1-count.js`. Solid letters in the race itself that drop onto the road behind you.
- The line round the cars: `04-1-line.js`. It reads the depth of the picture, and phones only do that properly when asked
  for `highp`. A car's own line must never write depth where that car is, or it can swallow the whole car.
- Keeping the phone cool: `frame()` in `19-main.js` draws 60 pictures a second at most and none behind a pause or a road
  card. `DOTS` in `02-gl.js` is how many dots the race may have, whatever the screen. `RAW` there draws all the batches past
  the 3D library, with a third of the work; adding `#lib` to the address draws them the library's way, to compare. A phone
  that still struggles gets fewer dots or simpler shadows, depending on what holds it up.
- Rain, picture and sound: `13-4-rain.js`, as in Walled City Brawl.
- Sound: every effect is built from scratch in `13-1-synth.js`, one line each, and played through `13-2-sound.js`
  (`SXV` is how loud the road is). Whatever a car does is heard from where that car is, so hand `x, z` to every `SFX` call that is
  not meant for your own ear. `FAINT` lists the knocks that are left out when nobody can see them.
- Music: instruments and songs in `13-3-music.js` (`MUV` is how loud the band is). A song has four acts that follow how far you are
  through the race. `ORCH()` plays it in a worker, one bar ahead, and hands over up to three finished tracks: always, warm and hot.
  `MU` only says which bar comes next and how hot it is.
- Keeping the sound whole: the thread that plays sound must never be late, or it tears for a blink, a tiny tick beside everything.
  So whatever sounds costs as few nodes as possible: finished bars for the band, one source and one gain for an effect, only
  the two engine loops one can hear. Chrome counts the gaps: `AU.ctx.playbackStats.underrunEvents` should stand still.
- Difficulty: `CUTS` and `G.dm` in `18-run.js`, rivals' health and shopping in `field()` and `gearUp()` in `16-foes.js`,
  their driving in `14-0-form.js`.

Adding `#dev` to the address gives a `DEV` object in the console, for example `DEV.go('boss','coast',1,3)` or
`DEV.go('laps','meadow',1,1,'rain')`.

The look, the outline drawing and the rain come from Walled City Brawl. The driving, camera and gutters come from Drifting Tofu
in Roguelike Everything. Lettering: Lilita One by Juan Montoreano, SIL Open Font License 1.1
(LICENSE-lilita-one-font.txt). 3D library: three.js r128, MIT licence.
