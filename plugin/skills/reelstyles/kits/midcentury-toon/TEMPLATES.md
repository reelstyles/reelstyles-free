# Mid-century cartoon: starter files

Write these files into the film folder in the user's project, from this page, before you build a film.

16:9: write `index.html` and `film.js`. 9:16: write `vertical.html` as `index.html` and `film-v.js` as `film.js`.

They call helper functions that `STYLE.md` describes. Write the ones you need as small plain functions with the same names and arguments.
Scripts under `engine/`, `characters/` or `sets/` are not part of this plugin. The kind `'focus'` marks the main object of a shot.

### `templates/index.html`

````html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>mid-century film</title>
  <style>
    @font-face { font-family: "Oleo"; font-weight: 400; font-display: block; src: url("fonts/OleoScript-Regular.ttf") format("truetype"); }
    @font-face { font-family: "Oleo"; font-weight: 700; font-display: block; src: url("fonts/OleoScript-Bold.ttf") format("truetype"); }
    @font-face { font-family: "Slab"; font-weight: 400; font-display: block; src: url("fonts/AlfaSlabOne-Regular.ttf") format("truetype"); }
    @font-face { font-family: "Jost"; font-weight: 100 900; font-display: block; src: url("fonts/Jost.ttf") format("truetype"); }
    html, body { margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #F3E8D0; }
    #c { display: block; width: 1920px; height: 1080px; }
  </style>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <script>window.__timelines = window.__timelines || {};</script>
</head>
<body>
  <!-- data-duration must equal DUR in film.js -->
  <div id="root" data-composition-id="main" data-start="0" data-duration="10" data-width="1920" data-height="1080">
    <canvas id="c" width="1920" height="1080"></canvas>
    <!-- sound: add an <audio> clip here, see STYLE.md Files -->
  </div>
  <script src="engine/runtime.js"></script>
  <script src="engine/toon.js"></script>
  <script src="engine/manual.js"></script>
  <script src="engine/look.js"></script>
  <script src="characters/icons.js"></script>
  <script src="characters/presenter.js"></script>
  <script src="sets/sets.js"></script>
  <script src="sets/recipes.js"></script>
  <script src="film.js"></script>
</body>
</html>
````

### `templates/vertical.html`

````html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>mid-century film, vertical 9:16</title>
  <style>
    @font-face { font-family: "Oleo"; font-weight: 400; font-display: block; src: url("fonts/OleoScript-Regular.ttf") format("truetype"); }
    @font-face { font-family: "Oleo"; font-weight: 700; font-display: block; src: url("fonts/OleoScript-Bold.ttf") format("truetype"); }
    @font-face { font-family: "Slab"; font-weight: 400; font-display: block; src: url("fonts/AlfaSlabOne-Regular.ttf") format("truetype"); }
    @font-face { font-family: "Jost"; font-weight: 100 900; font-display: block; src: url("fonts/Jost.ttf") format("truetype"); }
    html, body { margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #F3E8D0; }
    #c { display: block; width: 1080px; height: 1920px; }
  </style>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <script>window.__timelines = window.__timelines || {};</script>
  <script>window.FRAME = { w: 1080, h: 1920 };   // engine/runtime.js reads this: the whole frame is 9:16</script>
</head>
<body>
  <!-- data-duration must equal DUR in film-v.js (copy this file to index.html and film-v.js to film.js) -->
  <div id="root" data-composition-id="main" data-start="0" data-duration="34" data-width="1080" data-height="1920">
    <canvas id="c" width="1080" height="1920"></canvas>
    <!-- sound: add an <audio> clip here, see STYLE.md Files -->
  </div>
  <script src="engine/runtime.js"></script>
  <script src="engine/safe.js"></script>   <!-- vertical layout guard: auto label placement (labelY), end card, layout QA (tools/layout-check.mjs) -->
  <script src="engine/toon.js"></script>
  <script src="engine/manual.js"></script>
  <script src="engine/look.js"></script>
  <script src="characters/icons.js"></script>
  <script src="characters/presenter.js"></script>
  <script src="sets/sets.js"></script>
  <script src="sets/recipes.js"></script>
  <script src="film.js"></script>
</body>
</html>
````

### `templates/film.js`

````js
// =====================================================================
//  templates/film.js: a 10 s sample, "brew day in 2 steps", in 16:9. Copy it next to index.html and replace the shots.
//  Pattern per shot: set (room + props) → product → presenter (held body, moving hands) → manual furniture (header, tag, callout).
//  The look: every fill is printed a few px off its ink line, poses change on twos, the camera and wipes run at full rate.
// =====================================================================
const DUR = 10.0;
const FY = 880;                                   // floor line shared by the kitchen shots
const POT = { x: 1330, y: FY - 60 };              // the percolator's foot position on the counter

// 1. POSTER (0 - 3.4 s): sunburst + script kicker + slab title, the product pops in, a slow push
shot(0, 3.4, (g) => {
  room(g, { wall: PAL.paper, floor: PAL.rose, fy: 940, ticks: true });
  curtainBurst(g, 1360, 640, 560, TT, PAL.mustard);
  rugBand(g, -400, 2400, 960, 140, PAL.rose, TT);
  const k = pop(TT, 0.5, 0.45, 1.6);
  g.save(); g.translate(1360, 860); g.scale(k * 1.55, k * 1.55); drawPercolator(g, 0, 0, 1, 0, { light: TT > 2.2 ? 1 : 0, lid: 0 }); g.restore();
  star(g, 1700, 330, 34, { n: 8, inner: 0.42, fill: PAL.coral, rot: TT * 0.5 }); sparkle(g, 1020, 420, 28, { fill: PAL.teal, rot: TT });
  title(g, TT, 0.3, 'Brew day.', 'Perfect Coffee', 'IN 2 EASY STEPS', 960, 220);
  const j = pop(TT, 0.9, 0.4);
  drawPresenter(g, { x: 330, y: 1010, s: 0.9 * j, dir: 1, view: 'q', face: 'happy', outfit: OUTFITS.june, handF: 'open', armF: { a1: -0.7 + Math.sin(twos(TT) * 5) * 0.12, a2: -1.2 }, blink: blinkAt(TT, [2.6]) });
}, 'poster', (t) => [960, 540, lerp(1.0, 1.05, ss(seg(t, 0, 3.4)))]);

// 2. STEP 1 (3.4 - 6.6 s): June points at the line while the call-out shows the water
shot(3.4, 6.6, (g) => {
  const u = TT - 3.4;
  room(g, { wall: '#CFE0E6', floor: PAL.paperDD, fy: FY, dots: '#FFFFFF' });
  windowPlane(g, 1380, 130, 340, 300, TT);
  atomicArt(g, 760, 300, 0.9, TT); wallClock(g, TT, 1700, 600, 56);
  counterTop(g, 960, FY - 120, 840, { col: PAL.kraft, colD: PAL.kraftD });
  drawPercolator(g, POT.x, POT.y - 4, 1.05, 0, { lid: seg(u, 0.5, 0.9) * (1 - seg(u, 1.9, 2.2)) });
  const pt = ss(seg(twos(u), 0.3, 0.8));
  drawPresenter(g, { x: 560, y: FY + 70, s: 1.05, dir: 1, view: 'q', face: u > 1.6 ? 'happy' : 'focus', outfit: OUTFITS.june,
    armF: { a1: lerp(1.3, -0.35, pt), a2: lerp(1.52, -0.2, pt) }, handF: pt > 0.5 ? 'point' : 'open', blink: blinkAt(TT, [5.6]), look: [pt * 3, 0] });
  const tg = tag(g, TT, 4.4, 'Fill to the line', 800, 640, { maxW: 420 });
  callout(g, TT, 4.0, 1130, 400, 120, (c) => icon(c, 'water', 0, 6, 190, { main: PAL.sky, dark: PAL.skyD }), PAL.paper, [POT.x - 10, POT.y - 150]);
  stepHeader(g, TT, 3.5, 1, 2, 'Add water');
}, 'step 1', (t) => [960, 540, lerp(1.0, 1.05, eio(seg(t, 3.4, 6.6)))]);

// 3. STEP 2 (6.6 - 8.6 s): Walt presses the power button, the lamp lights, steam rises
shot(6.6, 8.6, (g) => {
  const u = TT - 6.6;
  room(g, { wall: PAL.mustardL, floor: PAL.kraftL, fy: FY });
  lampStd(g, 300, FY + 20, 1.1); plant(g, 1840, FY + 20, 1.1, TT);
  counterTop(g, 880, FY - 120, 900, { col: PAL.rose, colD: PAL.pinkD });
  const on = u > 0.9 ? 1 : 0;
  drawPercolator(g, POT.x - 40, POT.y - 4, 1.05, 0, { light: on, dial: on ? 0.4 : -0.8 });
  drawMug(g, 1620, FY - 118, 0.62, on ? seg(u, 1.0, 1.5) : 0);
  const pr = ss(seg(twos(u), 0.2, 0.7)), rel = ss(seg(twos(u), 1.3, 1.6));
  drawPresenter(g, { x: 520, y: FY + 70, s: 1.05, dir: 1, view: 'q', face: on ? 'wow' : 'focus', outfit: OUTFITS.walt,
    armF: { a1: lerp(1.3, 0.15, pr * (1 - rel)), a2: lerp(1.52, 0.1, pr * (1 - rel)) }, handF: pr > 0.5 ? 'point' : 'open', blink: blinkAt(TT, [7.9]), look: [pr * 3, 1] });
  tag(g, TT, 7.5, 'Press power once', 700, 270, { maxW: 560 });
  callout(g, TT, 7.2, 1500, 340, 124, (c) => icon(c, 'power', 0, 2, 180, { main: PAL.coral }), PAL.paper, [POT.x - 40, POT.y - 90]);
  stepHeader(g, TT, 6.95, 2, 2, 'Press start');   // header starts after the transition has finished (tc + 0.36 + 0.15)
}, 'step 2', (t) => [960, 540, lerp(1.04, 1.0, eio(seg(t, 6.6, 8.6)))]);

// 4. END CARD (8.6 - 10 s): both presenters, a tip banner, held still for the screenshot
shot(8.6, DUR, (g) => {
  room(g, { wall: PAL.paper, floor: PAL.pink, fy: 930, dots: PAL.paperD });
  curtainBurst(g, 960, 470, 520, TT, PAL.mustard);
  medallion(g, TT, 8.8, 700, 400, 0, 120, 'water'); medallion(g, TT, 9.0, 1220, 400, 1, 120, 'power');
  arrow(g, [830, 330], [1090, 330], { u: eo(seg(TT, 9.1, 9.5)), bend: -0.35, fill: PAL.coral, dashedShaft: true });
  drawMug(g, 960, 640, 0.9, 1);
  drawPresenter(g, { x: 250, y: 1010, s: 0.95, dir: 1, view: 'front', face: 'happy', outfit: OUTFITS.june, handF: 'open', armF: { a1: 0.5 + Math.sin(twos(TT) * 6) * 0.1, a2: -0.6 } });
  drawPresenter(g, { x: 1670, y: 1010, s: 0.95, dir: -1, view: 'front', face: 'wink', outfit: OUTFITS.walt });
  title(g, TT, 8.7, 'All done', null, null, 960, 150);   // end card: script kicker + product + one tip line, held still
  banner(g, TT, 9.2, 560, 760, 800, 'TIP', 'Rinse the pot between brews.');
}, 'end', (t) => [960, 540, 1]);

transition(3.4, 'iris', { at: [POT.x - 20, POT.y - 120], label: 1, dur: 0.6 });
transition(6.6, 'iris', { at: [POT.x - 40, POT.y - 120], label: 2, dur: 0.6 });   // every step change is an iris through its numbered medallion
transition(8.6, 'wipe', { dir: 'up', dur: 0.4 });

overlay((g, t) => {
  caption(g, t, 0.8, 3.2, 'Meet your new percolator.');
  caption(g, t, 4.4, 6.4, 'Fill it to the line.');
  caption(g, t, 7.2, 8.4, 'Press power. Done.');
});

mountFilm(DUR);
````

### `templates/film-v.js`

````js
// =====================================================================
//  templates/film-v.js: a 34 s vertical Short, "Perfect coffee in 4 steps", composed for 1080 x 1920 (Shorts / Reels / TikTok).
//  Copy it to film.js next to vertical.html (as index.html). World = the 1080 x 1920 frame, camera ~ [540, 960, 1.0-1.05].
//  Layout guard (engine/safe.js): the presenter tracks hero + face (characters/presenter.js), the close-up prop is the key object
//  (icon(..., { key: true }), drawPercolator(..., { key: true })); vSay() labels land above the head by themselves (labelY);
//  every beat is keys(t0, 2.0, [...]) so a new picture appears every 2 s; endCard() over the running payoff shot.
//  Framing (owner 11-02: wide, not a crop): MED s 1.55, feet y 1700 (whole hero on the floor, ~46%: the room reads) · CLOSE s 2.5, feet y 1990 (a short beat).
//  Sets: POSTER (paper + mustard rays) · KITCHEN (blue wall, window, counter) · DEN (rose wall, atomic art, lamp)
//        CLOCK WALL (avocado, sunburst clock, plant) · DO/DON'T (planeSplit) · close-up grounds (sky, mustard, coral, teal, pink)
//  Run tools/vcheck.sh out.mp4 after the render; fix every line it prints.
// =====================================================================
const DUR = 34.0;
const CX = 540, CY = 960;

// ---- vertical furniture
// vSay: the one label of a shot. Lands above the tracked hero's head (labelY) inside x 108-918, >= 60 px (84 wanted), complete from its first frame.
function vSay(g, t, t0, t1, str) {
  if (t < t0 || t >= t1) return;
  const f = fit(g, str, `600 {px}px ${FAMS.sans}`, 84, 600, 1, 60);
  const w = Math.min(VSAFE.lx1 - VSAFE.lx0, measure(g, f.lines[0], f.font) + 150), h = 130, cx = (VSAFE.lx0 + VSAFE.lx1) / 2, cy = labelY(h), x = cx - w / 2, y = cy - h / 2;
  const k = 1 + 0.05 * Math.max(0, 1 - (t - t0) / 0.2) * Math.sin((t - t0) * 40);   // a tiny pop, no fade or typing in
  g.save(); g.translate(cx, cy); g.scale(k, k); g.translate(-cx, -cy);
  shape(g, rrect(x, y, w, h, 14), { fill: PAL.paper, line: 3.6, seed: 901, grain: 0.15, breaks: 0.08, off: [6, 6] });
  star(g, x + 40, cy, 16, { n: 8, inner: 0.4, fill: LOOK.accent, off: [0, 0], rot: t * 0.8 });
  star(g, x + w - 40, cy, 16, { n: 8, inner: 0.4, fill: LOOK.accent, off: [0, 0], rot: -t * 0.8 });
  text(g, f.lines[0], cx, cy + f.px * 0.34, { font: f.font, fill: PAL.ink, align: 'center' });
  g.restore();
  LAYOUT.push({ kind: 'label', name: str, x0: x, y0: y, x1: x + w, y1: y + h });
}
function steam(g, x, y, h, t, a = 1) {                       // tall rising steam
  for (let i = 0; i < 4; i++) {
    const u = (twos(t * 0.7) + i / 4) % 1, yy = y - u * h;
    ink(g, spline([[x - 30 + i * 22, yy], [x - 62 + i * 22, yy - 70], [x - 22 + i * 22, yy - 140], [x - 54 + i * 22, yy - 210]], false, 6), 9, { seed: 960 + i, color: PAL.inkSoft, alpha: a * Math.sin(Math.PI * u) });
  }
}
const cam = (t0, z0 = 1.0, z1 = 1.05, y0 = 970, y1 = 950) => (t) => { const k = eio(seg(t, t0, t0 + 2)); return [CX, lerp(y0, y1, k), lerp(z0, z1, k)]; };
// arms on twos: rest → anticipation → point / hold, so the pose changes inside every 2 s picture
const pointUp = (u) => { const p = ss(seg(twos(u), 0.1, 0.6)); return { armF: { a1: lerp(1.3, -0.6, p), a2: lerp(1.52, -0.4, p) }, handF: p > 0.5 ? 'point' : 'open' }; };
const wave = (u) => ({ armF: { a1: -0.9 + Math.sin(twos(u) * 7) * 0.25, a2: -1.4 + Math.sin(twos(u) * 7 + 1) * 0.3 }, handF: 'open' });
function MED(o, u) { drawPresenter(G, { x: 400, y: 1700 + idle(TT, 2), s: 1.55, dir: 1, view: 'q', blink: blinkAt(TT, [TT0(u) + 1.3]), look: [3, -1], ...o }); }
function CLOSE(o, u) { drawPresenter(G, { x: 540, y: 1990 + idle(TT, 2), s: 2.5, dir: -1, view: 'q', blink: blinkAt(TT, [TT0(u) + 1.1]), look: [3, -1], ...o }); }
const TT0 = (u) => TT - u;

// ---- sets
const KITCHEN = (g) => { room(g, { wall: '#CFE0E6', floor: PAL.paperDD, fy: 1640, dots: '#FFFFFF' }); windowPlane(g, 620, 470, 360, 420, TT); counterTop(g, -100, 1380, 1300, { col: PAL.kraft, colD: PAL.kraftD }); drawPercolator(g, 860, 1376, 0.9, 0, { lid: 0 }); };
const DEN = (g) => { room(g, { wall: PAL.rose, floor: PAL.kraftL, fy: 1640, dots: PAL.pink }); atomicArt(g, 820, 640, 1.0, TT); lampStd(g, 960, 1660, 1.7); rugBand(g, -400, 1500, 1640, 160, PAL.mustard, TT); };
const CLOCKWALL = (g) => { room(g, { wall: PAL.avocadoL, floor: PAL.olive, fy: 1660, ticks: true }); wallClock(g, TT * 8, 820, 620, 110); plant(g, 960, 1680, 1.8, TT); };
const DODONT = (g) => { planeSplit(g, { split: 0.62, left: PAL.blueL, right: PAL.mustardL }); star(g, 880, 560, 70, { n: 8, inner: 0.42, fill: PAL.coral, rot: TT * 0.6 }); shape(g, rect(-200, 1660, 1500, 400), { fill: PAL.paperDD, line: 0, off: [0, 0], grain: 0.3 }); };
function ground(g, wall, ray) { room(g, { wall, floor: wall, fy: 2400, dots: PAL.white }); curtainBurst(g, CX, 1050, 1500, TT, ray, 28); }
// a close-up: one huge prop (the key object) that keeps moving; sparkles drift around it
function prop(g, u, wall, ray, draw) {
  ground(g, wall, ray);
  const b = Math.sin(twos(u) * 3) * 14;
  draw(b);
  sparkle(g, 170, 760 + b, 34, { fill: PAL.white, rot: TT * 2 }); sparkle(g, 900, 1500 - b, 40, { fill: PAL.white, rot: -TT * 2 });
  star(g, 190, 1450, 30, { n: 8, inner: 0.42, fill: PAL.coral, rot: TT });
}

// ---- 0-2 POSTER: rays, the percolator pops up mid-bounce (frame 0 already moving), the title stacks on top
shot(0, 2, (g) => {
  room(g, { wall: PAL.paper, floor: PAL.rose, fy: 1640, ticks: true, dots: PAL.paperD });
  curtainBurst(g, CX, 1100, 1500, TT * 3, PAL.mustard, 28);
  rugBand(g, -400, 1500, 1640, 200, PAL.rose, TT);
  const k = 0.6 + 0.4 * back(seg(TT, 0, 0.5), 1.8);
  drawPercolator(g, CX - 20, 1640, 2.2 * k, Math.sin(TT * 6) * 0.04, { light: TT > 1.0 ? 1 : 0, lid: 0.5 + 0.5 * Math.sin(TT * 8), key: true });
  steam(g, CX - 10, 900, 260, TT, seg(TT, 0.6, 1.0));
  star(g, 900, 860, 54, { n: 8, inner: 0.42, fill: PAL.coral, rot: TT * 1.5 }); sparkle(g, 170, 900, 40, { fill: PAL.teal, rot: TT * 2 });
  title(g, TT, -0.3, 'Perfect', 'Coffee', 'IN 4 EASY STEPS', 520, 440);
}, 'poster', cam(0, 1.0, 1.05, 990, 950));

// ---- STEP 1 (2-8): June points up in the kitchen · the water close-up · June close
shot(2, 8, (g) => keys(2, 2.0, [
  () => { KITCHEN(g); MED({ outfit: OUTFITS.june, face: 'focus', ...pointUp(TT - 2) }, TT - 2); },
  () => prop(g, TT - 4, PAL.sky, PAL.blueL, (b) => { icon(g, 'water', CX, 1040 + b, 660, { main: PAL.blue, dark: PAL.blueD, key: true });
    for (let i = 0; i < 5; i++) { const v = (twos(TT * 0.9) + i / 5) % 1; shape(g, ellipse(260 + i * 140, 500 + v * 1100, 16, 24, 14), { fill: PAL.blueD, line: 3, seed: 600 + i, grain: 0 }); } }),
  () => { KITCHEN(g); CLOSE({ outfit: OUTFITS.june, face: 'happy', ...wave(TT - 6) }, TT - 6); },
])(), 'step 1', (t) => keys(2, 2.0, [cam(2), cam(4, 1.0, 1.06, 960, 960), cam(6, 1.0, 1.04, 960, 945)])(t));

// ---- STEP 2 (8-14): Walt in the den · the beans close-up · Walt close
shot(8, 14, (g) => keys(8, 2.0, [
  () => { DEN(g); MED({ outfit: OUTFITS.walt, view: 'front', face: 'neutral', ...pointUp(TT - 8) }, TT - 8); },
  () => prop(g, TT - 10, PAL.mustard, PAL.mustardL, (b) => { icon(g, 'beans', CX, 1040 + b, 660, { main: PAL.brown, light: PAL.brownL, dark: PAL.ink, key: true });
    for (let i = 0; i < 6; i++) { const v = (twos(TT * 0.7) + i / 6) % 1; shape(g, ellipse(200 + i * 130, 480 + v * 1150, 22, 15, 14, 0, TAU, 0.6), { fill: PAL.brown, line: 3, seed: 620 + i, grain: 0.2 }); } }),
  () => { DEN(g); CLOSE({ outfit: OUTFITS.walt, face: 'wow', dir: 1, x: 520, ...pointUp(TT - 12) }, TT - 12); },
])(), 'step 2', (t) => keys(8, 2.0, [cam(8, 1.0, 1.05, 950, 970), cam(10, 1.0, 1.06, 960, 960), cam(12, 1.0, 1.04, 960, 945)])(t));

// ---- STEP 3 (14-22): June at the clock wall · power on, steam climbs · June close · the clock close-up
shot(14, 22, (g) => keys(14, 2.0, [
  () => { CLOCKWALL(g); MED({ outfit: OUTFITS.june, face: 'neutral', x: 380, ...pointUp(TT - 14) }, TT - 14); },
  () => prop(g, TT - 16, PAL.coral, PAL.coralL, (b) => { const on = TT > 16.6; drawPercolator(g, CX - 20, 1560 + b, 2.1, 0, { light: on ? 1 : 0, dial: on ? 0.4 : -0.8, key: true });
    if (on) steam(g, CX, 860, 300, TT, seg(TT, 16.6, 17.0)); }),
  () => { CLOCKWALL(g); CLOSE({ outfit: OUTFITS.june, face: 'focus', ...pointUp(TT - 18) }, TT - 18); },
  () => prop(g, TT - 20, PAL.teal, PAL.tealL, (b) => icon(g, 'clock', CX, 1040 + b, 660, { main: PAL.mustard, light: PAL.white, dark: PAL.ink, key: true })),
])(), 'step 3', (t) => keys(14, 2.0, [cam(14), cam(16, 1.0, 1.05, 960, 960), cam(18, 1.0, 1.04, 960, 945), cam(20, 1.0, 1.06, 960, 950)])(t));

// ---- STEP 4 (22-30): Walt on the do / don't split · the cup close-up · Walt close · the check medal
shot(22, 30, (g) => keys(22, 2.0, [
  () => { DODONT(g); MED({ outfit: OUTFITS.walt, face: 'happy', x: 380, prop: { kind: 'pot', hand: 'F', s: 0.55, rot: lerp(0, 0.5, ss(seg(TT, 22.4, 23.2))) }, armF: { a1: 0.4, a2: -0.2 }, handF: 'grip' }, TT - 22); },
  () => prop(g, TT - 24, PAL.pink, PAL.rose, (b) => { drawMug(g, CX - 30, 1450 + b, 3.0, 1); if (typeof track === 'function') track('focus', CX - 240, 1450 + b - 410, CX + 315, 1450 + b, 'mug'); }),
  () => { DODONT(g); CLOSE({ outfit: OUTFITS.walt, face: 'wink', dir: 1, x: 520, ...wave(TT - 26) }, TT - 26); },
  () => prop(g, TT - 28, PAL.mustardL, PAL.mustard, (b) => icon(g, 'check', CX, 1040 + b, 680, { main: PAL.teal, dark: PAL.tealD, key: true })),
])(), 'step 4', (t) => keys(22, 2.0, [cam(22, 1.0, 1.05, 950, 970), cam(24, 1.0, 1.05, 960, 960), cam(26, 1.0, 1.04, 960, 945), cam(28, 1.0, 1.06, 960, 950)])(t));

// ---- 30-34 PAYOFF: June with her mug on the rays; the end card dims it from 32 s, the shot keeps running under it
shot(30, DUR, (g) => {
  room(g, { wall: PAL.paper, floor: PAL.pink, fy: 1700, dots: PAL.paperD });
  curtainBurst(g, CX, 1000, 1500, TT * 2, PAL.mustard, 28);
  sparkle(g, 170, 1000, 34, { fill: PAL.coral, rot: TT * 2 }); star(g, 920, 1100, 40, { n: 8, inner: 0.42, fill: PAL.teal, rot: -TT });
  MED({ outfit: OUTFITS.june, view: 'front', face: 'happy', x: 540, y: 1840, prop: { kind: 'mug', hand: 'F', s: 0.55, steam: 1 }, armF: { a1: 1.0 + Math.sin(twos(TT) * 3) * 0.1, a2: -0.9 }, handF: 'grip' }, TT - 30);
}, 'end', cam(30, 1.0, 1.05, 960, 950));

// iris through the step medallion at each step (0.3 s, the whole-second frame shows both shots, never an empty one)
transition(2, 'iris', { at: [CX - 20, 1200], label: 1, dur: 0.3 });
transition(8, 'iris', { at: [CX, 1000], label: 2, dur: 0.3 });
transition(14, 'iris', { at: [CX, 1000], label: 3, dur: 0.3 });
transition(22, 'iris', { at: [CX, 1000], label: 4, dur: 0.3 });

overlay((g, t) => {
  vSay(g, t, 2.15, 3.95, '1 · Add water');
  vSay(g, t, 4.0, 5.95, 'Fill to the line');
  vSay(g, t, 6.0, 7.95, 'Cold water only');
  vSay(g, t, 8.15, 9.95, '2 · Add beans');
  vSay(g, t, 10.0, 11.95, '2 spoons a cup');
  vSay(g, t, 14.15, 15.95, '3 · Heat it');
  vSay(g, t, 16.0, 17.95, 'Low and slow');
  vSay(g, t, 20.0, 21.95, 'Wait 5 minutes');
  vSay(g, t, 22.15, 23.95, '4 · Pour');
  vSay(g, t, 24.0, 25.95, 'Pour it slow');
  vSay(g, t, 28.0, 29.95, 'Done!');
  vSay(g, t, 30.1, 31.95, 'Enjoy.');
});
endCard(DUR - 2, DUR);

mountFilm(DUR);
````

### `templates/film-look.js`

````js
// Look-layer template (copy as film.js): every shot is a recipe from sets/recipes.js, so frame 0 is already a full, lit set.
// One subject per shot (lit by the scene light, 30-55% of the frame height), one light, one air layer, a camera move, a grade turn.
const DUR = 9;   // = data-duration in index.html
gradeTrack([[0, 'cool', 0], [6, 'gold', 1.2]]);   // cold first, warm at the payoff
const tpPose = (o) => Object.assign({ view: 'q', outfit: OUTFITS.june, face: 'focus', blink: blinkAt(TT, [1.6, 4.4, 7.7]) }, o);
shot(0, 3, (g) => {
  const wave = Math.sin(twos(TT) * 5) * 0.25;
  setStreet(g, { mood: 'cool', light: { kind: 'sun', x: 1500, y: 220, s: 0.8 }, air: 'leaves', props: [['lamppost', 260, 1], ['mailbox', 1420, 1.1, 840], ['bench', 1660, 1.1, 840]],
    subject: (c, L) => lit(c, L, [900, 960, 540], (d) => drawPresenter(d, tpPose({ x: 900, y: 960, s: 0.95, armF: { a1: -0.9 + wave, a2: -1.4 }, handF: 'open' }))) });
  label(g, TT, 0.2, 2.9, 'Main Street', 1380, 140);
}, 'street', camMove('pan', 0, 3, { x: 960, y: 560, z: 1.05, amt: 0.5 }));
shot(3, 6, (g) => {
  setRoom(g, { mood: 'night', light: { kind: 'lamp', x: 1500, y: 420, s: 1 }, paper: 'atoms', wallProps: [['clock', 520, 330, 1], ['frame', 1000, 300, 1]], props: [['lamp', 1500, 1, 840], ['chair', 1250, 1.1, 840], ['shelf', 300, 1.1]],
    subject: (c, L) => lit(c, L, [860, 960, 540], (d) => drawPresenter(d, tpPose({ x: 860, y: 960, s: 0.95, dir: 1, prop: { kind: 'phone' }, armF: { a1: 0.6, a2: -1.3 }, handF: 'grip' }))) });
}, 'room', camMove('push', 3, 3, { x: 960, y: 580, z: 1.05 }));
shot(6, DUR, (g) => {
  setLand(g, { mood: 'gold', far: 'hills', light: { kind: 'sun', x: 1400, y: 420, s: 1.2 }, air: 'dust', props: [['tree', 300, 1.1], ['fence', 1400, 1, 830], ['house', 1700, 0.9, 790]],
    subject: (c, L) => lit(c, L, [880, 960, 540], (d) => drawPresenter(d, tpPose({ x: 880, y: 960, s: 0.95, face: 'happy', armF: { a1: -0.6, a2: -1.2 }, handF: 'open' }))) });
}, 'land', camMove('crane', 6, 3, { x: 960, y: 560, z: 1.05 }));
transition(3, 'iris', { at: [860, 640], label: 2, dur: 0.5 });
transition(6, 'iris', { at: [880, 640], label: 3, dur: 0.5 });
mountFilm(DUR);
````
