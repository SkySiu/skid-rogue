# Skid Rogue

A 3D rally roguelike. Sideways is forwards.

Play: https://skysiu.github.io/skid-rogue/

On Android, open the link in Chrome and tap the corner arrows for full screen,
or use the Chrome menu, "Add to Home screen", to open it full screen like an app.
Once it has been played online it also opens offline.

**Playing:** one thumb. Point where the nose should go on the screen; the car drives itself. Its path bends towards the
nose, so swing early, and swing wide to brake. There is no button: a slide saves up nitro, shown in the bar over the
car, and letting go fires it. Gutters, jumps, rams and near misses save some up too. Keyboard: WASD or arrows point the
nose, let go or press SPACE to fire, 1 to 4 pick a card. Gamepads work too. AUTO lets the car drive itself.

**On the road:** drop your inside wheels into the gutter of a tight corner. It is a real channel: the wheels go down
into it, the car tips over, its concrete holds you to the bend and whips you round. Point away to climb out. White
chevrons mean a jump: across the road it is a cliff everybody leaps, on a fork it is a short cut that skips a whole
bend. Behind another car you ride its slipstream. In rain, puddles form and spread, and take most of your grip.

**A run:** three regions, each with three stages and a boss. Stages are rallies, grudge matches, police getaways and
CROSSROADS, laps on a circuit that runs through itself. After every stage you bolt on one of 25 parts, and so do the
same nine rivals, who watch how much you have. Finish too low or get wrecked and you lose a spare car; with none left
the run is over. Coins go to the garage, which has seven drivers and four upgrades. A run you leave half way can be
continued.

**Changing it:** the code is in `src/`, joined by `node build.mjs` into the one `index.html`. Every push to `main` goes
live at the address above within a minute or two.

- Driving: `06-phys.js` is Drifting Tofu's car model, step for step. `SHEET` holds the car sheets in its own units.
- Camera: `camera()` in `14-race.js`, Drifting Tofu's fixed view.
- Roads, cliffs, short cuts, circuits, gutters: `05-track.js`. How many a stage gets: `sets()` in `18-run.js`. How deep
  a gutter is: `GUTD` there; how hard it holds: `GWALL`, `GLIPF` and `GTURN` in `06-phys.js`.
- How far the body leans in a slide: `leanTick()` in `04-rig.js` and its call in `show()` in `14-race.js`.
- Sound: every effect is built from scratch in `13-1-synth.js`, one line each, and played through `13-2-sound.js`
  (`SXV` is how loud the road is). Music: instruments and songs in `13-3-music.js` (`MUV` is how loud the band is). A song
  has four acts that follow how far you are through the race.
- Difficulty: `CUTS` and `G.dm` in `18-run.js`, rivals' health, pace and shopping in `field()` and `gearUp()` in
  `16-foes.js`, how hard they chase in `sim()` in `14-race.js`.

Adding `#dev` to the address gives a `DEV` object in the console, for example `DEV.go('boss','coast',1,3)` or
`DEV.go('laps','meadow',1,1,'rain')`.

The look and the outline drawing come from Walled City Brawl. The driving, camera and gutters come from Drifting Tofu
in Roguelike Everything. Lettering: Lilita One by Juan Montoreano, SIL Open Font License 1.1
(LICENSE-lilita-one-font.txt). 3D library: three.js r128, MIT licence.
