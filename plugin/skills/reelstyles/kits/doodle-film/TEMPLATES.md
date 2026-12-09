# Doodle film: starter files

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
  <title>doodle film</title>
  <style>
    @font-face { font-family: "Caveat"; font-weight: 400 700; font-display: block; src: url("fonts/Caveat.ttf") format("truetype"); }
    html, body { margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #F4EEDF; }
    #c { display: block; width: 1920px; height: 1080px; }
  </style>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <script>window.__timelines = window.__timelines || {};   // HyperFrames lint wants the registry declared in the page</script>
</head>
<body>
  <!-- data-duration must equal DUR in film.js -->
  <div id="root" data-composition-id="main" data-start="0" data-duration="10" data-width="1920" data-height="1080">
    <canvas id="c" width="1920" height="1080"></canvas>
    <audio id="score" class="clip" data-start="0" data-duration="10" data-track-index="0" src="audio/score.wav" data-volume="1"></audio>
  </div>
  <script src="engine/runtime.js"></script>
  <script src="engine/safe.js"></script>
  <script src="engine/doodle.js"></script>
  <script src="engine/look.js"></script>
  <script src="characters/pip.js"></script>
  <script src="sets/sets.js"></script>
  <script src="sets/scenes.js"></script>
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
  <title>doodle film (vertical 9:16)</title>
  <style>
    @font-face { font-family: "Caveat"; font-weight: 400 700; font-display: block; src: url("fonts/Caveat.ttf") format("truetype"); }
    html, body { margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #F4EEDF; }
    #c { display: block; width: 1080px; height: 1920px; }
  </style>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <script>window.__timelines = window.__timelines || {};   // HyperFrames lint wants the registry declared in the page</script>
</head>
<body>
  <!-- data-duration must equal DUR in film-v.js; the canvas size sets W/H in engine/runtime.js -->
  <div id="root" data-composition-id="main" data-start="0" data-duration="8" data-width="1080" data-height="1920">
    <canvas id="c" width="1080" height="1920"></canvas>
    <audio id="score" class="clip" data-start="0" data-duration="8" data-track-index="0" src="audio/score.wav" data-volume="1"></audio>
  </div>
  <script src="engine/runtime.js"></script>
  <script src="engine/safe.js"></script>   <!-- vertical layout guard: auto label placement, end card, layout QA (tools/layout-check.mjs) -->
  <script src="engine/doodle.js"></script>
  <script src="engine/look.js"></script>
  <script src="characters/pip.js"></script>
  <script src="sets/sets.js"></script>
  <script src="sets/scenes.js"></script>
  <script src="film.js"></script>
</body>
</html>
````

### `templates/film.js`

````js
// =====================================================================
//  templates/film.js: a 10 s scored mini story, "Pip and the small spark", in 16:9. Copy it next to index.html and swap the shots.
//  Pattern per shot: a scene recipe (lit set, grade, depth, air) → halo → cast → say() text. say() is drawn in screen space after the shot.
//  Beats of the score (audio/score.wav, see tools/score.sh): whoosh 2.9 · landing pop 3.9 · pick-up chime 4.9 · swell 5.6 · footsteps 8.0+
// =====================================================================
const DUR = 10.0;
const gy = groundY;

const HS = 1.3;   // hero scale: Pip about 440 px, 40-55% of the frame at zoom 1.0-1.2
// every shot starts from a scene recipe (sets/scenes.js): full lit set, 3 depth layers, one light, air. Swap grade/props per story.
const meadow = (grade, hero, o = {}) => setOutdoor({ x0: 0, x1: 3400, grade, hero, props: [['tree', 380], ['fence', 760], ['rock', 1900], ['tree', 2500], ['bush', 2950]], ...o });

// 1. WIDE (0 - 2.8 s): Pip and Dot walk across the meadow, camera trucks with them and eases in
shot(0, 2.8, () => {
  const px = lerp(900, 1500, TT / 2.8);
  meadow('day', px, { light: [2000, 250] });
  dot({ x: px - 270, s: 1.0, face: 1, ph: TT * 11 });
  pip({ x: px, s: HS, face: 1, ph: TT * 9, armL: Math.sin(TT * 9) * 0.5, armR: -Math.sin(TT * 9) * 0.5, look: [0.5, -0.2] });
  say('Pip & the small spark', { x: 960, y: 100, size: 84, rot: -0.02, maxW: 1200 });
}, 'meadow walk', camPan(1050, 1450, 560, 1.0, 0, 2.8));

// 2. MEDIUM (2.8 - 5.4 s): a spark falls, Pip startles, crouches, picks it up
const P2 = { x: 1300 };
shot(2.8, 5.4, () => {
  meadow('dusk', P2.x, { light: [1700, 260] });
  const g = gy(P2.x), tt = TT - 2.8;
  const fall = seg(tt, 0.1, 1.05), land = spring(tt - 1.05, 8, 0.4), landed = tt > 1.05;
  const pick = EZ.io(seg(tt, 1.7, 2.3)), picked = tt > 2.3;
  const sx = lerp(1480, 1560, EZ.i2(fall)), sy = lerp(-60, g - 40, EZ.i2(fall));
  const hand = [P2.x + 87 * HS, g - 237 * HS];                              // where the raised right hand is
  const startle = spring(tt - 1.0, 9, 0.35), crouch = Math.sin(clamp(seg(tt, 1.5, 2.0)) * Math.PI) * 0.12;
  dot({ x: P2.x - 300, s: 1.0, face: 1, sit: true, look: [0.7, tt > 0.2 ? -0.5 : 0] });
  pip({ x: P2.x, s: HS, face: 1, hop: tt > 1.0 && tt < 1.5 ? startle * 0.25 : 0, lean: crouch, armL: lerp(0.25, 1.1, startle), armR: lerp(-0.25, 2.4, pick), look: tt < 1.0 ? [0.6, -0.8] : [lerp(0.7, 0.6, pick), 0.3],
    mouth: tt < 1.0 ? 'flat' : picked ? 'smile' : 'o', brow: tt > 1.0 && !picked ? 1 : 0, hold: picked ? (hx, hy) => spark(hx + 0, hy - 30, 34, TT * 0.8, { glowA: 0.55 }) : null });
  if (!picked) {
    const x = lerp(sx, hand[0], pick), y = lerp(landed ? g - 40 + land * 0 : sy, hand[1], pick);
    const dropSpark = () => spark(x, landed ? lerp(g - 40, hand[1], pick) : y, 30 + (landed ? Math.sin(tt * 14) * 2 : 0), TT * 1.6, { glowA: 0.5, tail: landed ? 0 : 150 });
    landed ? dropSpark() : unmeasured(dropSpark);   // while it falls it enters through the top edge on purpose
  }
  if (tt > 1.0 && tt < 2.0) say('whoa!', { x: 960, y: 100, size: 90, pop: EZ.back(seg(tt, 1.0, 1.25)), rot: 0.05, maxW: 400 });
}, 'the spark lands', camPush(1400, 600, 1.12, 1.2, 2.8, 5.4, 60, 0));

// 3. CLOSE (5.4 - 7.9 s): the spark hums, doodles pop out of it one after another
const P3 = { x: 1300 };
shot(5.4, 7.9, () => {
  meadow('dusk', P3.x, { light: [1560, 300] }); const g = gy(P3.x), tt = TT - 5.4, rise = EZ.o3(seg(tt, 0, 0.5));
  const sp = [P3.x + 87 * HS, g - 267 * HS];
  pip({ x: P3.x, s: HS, face: 1, armL: 0.5 + Math.sin(TT * 3) * 0.08, armR: 2.4, look: [0.7, 0.1], mouth: tt > 0.3 ? 'grin' : 'smile', brow: 0.3 * (1 - rise),
    hold: (hx, hy) => { unmeasured(() => rays(hx, hy - 30, 54, 120, 12, seg(tt, 0.2, 0.9), TT * 0.6)); spark(hx, hy - 30, 34 + Math.sin(TT * 9) * 3, TT * 0.8, { glowA: 0.4 + 0.2 * Math.sin(TT * 6) }); } });
  const orb = (k, t0, f) => { const a = TT * 1.5 + k * 2.1, r = 150 + Math.sin(TT * 3 + k) * 14, q = EZ.back(seg(tt, t0, t0 + 0.4)); return [sp[0] + Math.cos(a) * r * 1.2, sp[1] - 30 + Math.sin(a) * r * 0.7, q]; };
  let [x, y, q] = orb(0, 0.7); if (q > 0) heart(x, y, q * 1.1, PAL.coral, 1);
  [x, y, q] = orb(1, 1.0); if (q > 0) note(x, y, q * 1.2, 2);
  [x, y, q] = orb(2, 1.3); if (q > 0) swirl(x, y, 36 * q, TT, 1);
  if (tt > 0.9) say('a small idea hums', { x: 960, y: 100, size: 84, maxW: 1300 });
}, 'it hums', camPush(1420, 560, 1.25, 1.4, 5.4, 7.9, 0, -20));

// 4. WIDE (7.9 - 10 s): dusk; Pip carries the spark on, lighting the path; the closing line lands
shot(7.9, DUR, () => {
  const tt = TT - 7.9, px = lerp(1700, 2160, EZ.io(tt / 2.1) * 0.6 + tt / 2.1 * 0.4);
  meadow('night', px, { light: [2700, 260], air: 'fireflies' });   // night: the spark is the warm light on the path, the moon the source
  halo(px + 100 * HS, gy(px) - 330, 300, 0.6);
  dot({ x: px - 280, s: 1.0, face: 1, ph: TT * 11 });
  pip({ x: px, s: HS, face: 1, ph: TT * 9, armL: Math.sin(TT * 9) * 0.5, armR: 1.2, look: [0.6, 0.0], mouth: 'smile', hold: (hx, hy) => spark(hx + 4, hy - 30, 34, TT * 0.8, { glowA: 0.7 }) });
  say('keep it.', { x: 960, y: 110, size: 110, color: PAL.glow, plate: PAL.night, pop: EZ.back(seg(tt, 0.7, 1.2)), rot: 0.02, maxW: 800 });
}, 'on we go', camPan(1900, 2250, 560, 1.02, 7.9, DUR));

// a scribble wipe over each cut (screen space, drawn over both shots): a fat marker zig-zag sweeps across and off again
function wipe(tc, d, c) {
  const a = seg(TT, tc - d, tc), b = seg(TT, tc, tc + d); if (a <= 0 || b >= 1) return;
  const pts = []; for (let i = 0; i <= 14; i++) pts.push([(i / 14) * (W + 300) - 150, 80 + (i % 2) * (H - 160)]);
  ctx.save(); ctx.beginPath(); ctx.rect(b * (W + 200) - 100, 0, W + 400, H); ctx.clip();
  unmeasured(() => ink(cut(pts, a), { c, w: 260, seed: 3, amp: 6, dbl: false, a: 0.96 })); ctx.restore();   // a wipe crosses every edge
}
// hard cuts between shots (11-14): the wipe stays for a chapter change only, e.g. trans(() => wipe(5.4, 0.22, PAL.coral));

mountFilm(DUR);
````

### `templates/film-v.js`

````js
// =====================================================================
//  templates/film-v.js: the vertical 9:16 (1080x1920) twin of film.js: "Pip and the small spark", 8 s, composed for a tall frame.
//  Copy it as film.js next to vertical.html. Camera zoom 2.45-2.75 on the wides (Pip whole, ~45% of the frame, ground under his feet), one 3.2 close-up beat; the sky is stacked (sun, clouds, a spark
//  that falls the whole height of the frame, doodles that rise in a column). Safe area: text and faces inside x 90-940, y 250-1470.
//  Beats of the score (audio/score.wav): whoosh 2.9 · landing pop 3.9 · pick-up chime 4.9 · swell 5.6 (footsteps after 8 s are cut).
// =====================================================================
const DUR = 8.0;
const gy = groundY;
const SAFE = { x0: 90, x1: 940, y0: 250, y1: 1470 };
const FEET = 1640;                                   // screen y of Pip's feet: whole figure with ground below him (wide framing, owner 11-02)
const camY = (wy, z, feet = FEET) => wy - (feet - H / 2) / z;   // world y at frame centre so a point on the ground lands at `feet`

function sceneryV(dusk, p = 1, sunP = 0, treeXs = [[560, 1.25, PAL.mint], [1010, 1.35, PAL.teal], [1560, 1.2, PAL.mint], [1900, 1.3, PAL.teal]]) {
  const night = dusk === PAL.night;
  wash(-300, -300, 3800, 1300, dusk, 3, night ? 0.96 : 0.5, !night);
  if (sunP > 0) sun(CAM[0] + 140 / CAM[2], CAM[1] - 600 / CAM[2], 60, sunP);   // the sun rides the camera: screen x ~680, left of the right UI strip
  // a stacked sky: three tiers of clouds so the tall frame has something in every band
  [[420, 120, 1.0], [900, 230, 0.8], [1350, 90, 0.9], [1750, 260, 0.7], [2150, 150, 1.0], [640, 380, 0.7], [1150, 400, 0.6], [1600, 420, 0.8], [2000, 420, 0.7]].forEach(([x, y, s]) => cloud(x, y, s, { c: night ? PAL.lilac : PAL.sky }));
  motes(300, 2300, 20, 820, 90, night ? PAL.glow : PAL.pencil);
  ground(-300, 3400, { c: night ? '#3F7F86' : PAL.mint, p });
  // a dirt path along the ground and three rows of bigger foreground tufts, flowers and pebbles so the lower third is a place, not a flat band
  const pth = []; for (let x = -300; x <= 3400; x += 60) pth.push([x, gy(x) + 55 + Math.sin(x * 0.004) * 14]);
  const pl = splineP(pth, 3), pb = splineP(pth.map(([x, y]) => [x, y + 85 + Math.sin(x * 0.006) * 18]), 3).reverse();
  fillLoose(pl.concat(pb), { c: PAL.paperD, seed: 12, hatch: false, a: 0.95, base: false, mult: false });
  ink(pl, { w: 4, seed: 13, a: 0.6, dbl: false }); ink(pb.slice().reverse(), { w: 4, seed: 14, a: 0.6, dbl: false });
  for (let x = 140; x < 3300; x += 170) { const yy = gy(x) + 70 + hash(x) * 80; ink(ellP(x, yy, 14 + hash(x * 2) * 10, 8, 12), { c: PAL.pencil, w: 4, seed: x, dbl: false, a: 0.7 }); }
  [1, 2, 3].forEach((r) => { for (let x = 60 + r * 40; x < 3300; x += 150 - r * 14) tuft(x + hash(x + r) * 60, gy(x) + 190 + r * 105 + hash(x * 2 + r) * 40, 1.1 + r * 0.45 + hash(x * 3) * 0.4); });
  [[500, 0], [900, 1], [1250, 2], [1600, 3], [1950, 1], [2300, 0]].forEach(([x, k]) => flower(x, gy(x) + 330 + (k % 2) * 140, 1.9, [PAL.coral, PAL.lilac, PAL.mustard, PAL.coral][k % 4]));
  treeXs.forEach(([x, s, c]) => tree(x, gy(x) + 4, s, { c: night ? '#3F7F86' : c }));
  for (let x = 300; x < 3300; x += 330) { const fy = gy(x) + 300 + hash(x) * 60, sw = Math.sin(TT * 1.6 + x) * 10; ink([[x, fy + 420], [x + sw * 0.5, fy + 200], [x + sw, fy]], { w: 8, seed: x, dbl: false }); flower(x + sw, fy, 3.1, [PAL.coral, PAL.mustard, PAL.lilac][(x / 330 | 0) % 3]); }
  if (night || dusk === PAL.lilac) [[700, 150], [1000, 520], [1250, 260], [1500, 640], [1750, 180], [1400, 40], [900, 330]].forEach(([x, y], k) => twinkle(x + 200, y + 100, 26, k));
  for (let x = 120; x < 3300; x += 80) tuft(x + (hash(x) * 40), gy(x) + 20 + hash(x * 2) * 60, 0.9 + hash(x * 3) * 0.6);
  [[420, 0], [760, 1], [1180, 2], [1460, 3], [1800, 0], [2100, 1]].forEach(([x, k]) => flower(x, gy(x) + 50, 1.2, [PAL.coral, PAL.lilac, PAL.mustard, PAL.coral][k % 4]));
}

// the meadow is backdrop: it may bleed past any edge
sceneryV = ((f) => (...a) => unmeasured(() => f(...a)))(sceneryV);
// 1. WIDE-TALL (0 - 2.8 s): Pip and Dot walk through the meadow, camera leads him and pushes in; the title sits in the sky above
shot(0, 2.8, () => {
  sceneryV(PAL.sky, 1, Math.max(0.001, seg(TT, 0.0, 0.9)), [[330, 1.3, PAL.mint], [1650, 1.35, PAL.teal], [2000, 1.2, PAL.mint]]);
  const px = lerp(620, 1240, TT / 2.8);
  pip({ x: px, y: gy(px) + 10, s: 1, face: 1, ph: TT * 9, armL: Math.sin(TT * 9) * 0.5, armR: -Math.sin(TT * 9) * 0.5, look: [0.5, -0.2] });
  say('Pip & the small spark', { size: 100, pop: EZ.back(seg(TT, 0.15, 0.7)), rot: -0.02, maxW: 560 });   // vertical: lands above his head by itself (engine/safe.js)
}, 'meadow walk', (t) => { const z = lerp(2.45, 2.6, EZ.io(seg(t, 0, 2.8))), px = lerp(620, 1240, t / 2.8); return [px + 30, camY(gy(px) + 10, z), z]; });

// 2. MEDIUM-TALL (2.8 - 5.4 s): a spark falls the full height of the frame, Pip startles, crouches, picks it up
const P2 = { x: 1300 };
shot(2.8, 5.4, () => {
  sceneryV(PAL.lilac, 1, 0, [[900, 1.3, PAL.teal], [1760, 1.35, PAL.mint]]);
  const g = gy(P2.x), tt = TT - 2.8;
  const fall = seg(tt, 0.1, 1.05), land = spring(tt - 1.05, 8, 0.4), landed = tt > 1.05;
  const pick = EZ.io(seg(tt, 1.7, 2.3)), picked = tt > 2.3;
  const sx = lerp(P2.x + 150, P2.x + 100, EZ.i2(fall)), sy = lerp(60, g - 40, EZ.i2(fall));
  const hand = [P2.x + 87, g - 207 - 30];
  const startle = spring(tt - 1.0, 9, 0.35), crouch = Math.sin(clamp(seg(tt, 1.5, 2.0)) * Math.PI) * 0.12;
  pip({ x: P2.x, y: g + 10, s: 1, face: 1, hop: tt > 1.0 && tt < 1.5 ? startle * 0.25 : 0, lean: crouch, armL: lerp(0.25, 1.1, startle), armR: lerp(-0.25, 2.4, pick), look: tt < 1.0 ? [0.6, -0.8] : [lerp(0.7, 0.6, pick), 0.3],
    mouth: tt < 1.0 ? 'flat' : picked ? 'smile' : 'o', brow: tt > 1.0 && !picked ? 1 : 0, hold: picked ? (hx, hy) => spark(hx, hy - 30, 46, TT * 0.8, { glowA: 0.55 }) : null });
  if (!picked) {
    const x = lerp(sx, hand[0], pick);
    const dropSpark = () => spark(x, landed ? lerp(g - 40, hand[1], pick) : sy, 46 + (landed ? Math.sin(tt * 14) * 2 : 0), TT * 1.6, { glowA: 0.5, tail: landed ? 0 : 330 });
    landed ? dropSpark() : unmeasured(dropSpark);   // while it falls it enters through the top edge on purpose
  }
  if (tt > 1.0 && tt < 2.0) say('whoa!', { size: 130, pop: EZ.back(seg(tt, 1.0, 1.25)), rot: 0.05, maxW: 400 });
}, 'the spark lands', (t) => { const z = lerp(2.55, 2.75, EZ.io(seg(t, 2.8, 5.4))); return [lerp(1330, 1340, seg(t, 2.8, 5.4)), camY(gy(1300) + 10, z), z, lerp(-0.04, 0.02, seg(t, 2.8, 5.4))]; });

// 3. CLOSE-TALL (5.4 - 8 s, zoom 2.95: at 3.2 the scarf tail crossed the left edge, 11-09): the spark hums; hearts, notes and swirls rise out of it in a column up the frame
const P3 = { x: 1300 };
shot(5.4, DUR, () => {
  sceneryV(PAL.lilac, 1, 0, [[1080, 1.3, PAL.teal], [1900, 1.3, PAL.mint]]); const g = gy(P3.x), tt = TT - 5.4, rise = EZ.o3(seg(tt, 0, 0.5));
  const sp = [P3.x + 87, g - 237];
  pip({ x: P3.x, y: g + 10, s: 1, face: 1, armL: 0.5 + Math.sin(TT * 3) * 0.08, armR: 2.4, look: [0.7, 0.1], mouth: tt > 0.3 ? 'grin' : 'smile', brow: 0.3 * (1 - rise),
    hold: (hx, hy) => {
      unmeasured(() => { ctx.save(); ctx.beginPath(); ctx.rect(hx - 30, hy - 700, 4 * 120, 760); ctx.clip();      // rays fan up and out, never across Pip's face (an effect: not part of Pip's box)
      rays(hx, hy - 30, 50, 80, 12, seg(tt, 0.2, 0.9), TT * 0.6); ctx.restore(); });
      spark(hx, hy - 30, 46 + Math.sin(TT * 9) * 3, TT * 0.8, { glowA: 0.4 + 0.2 * Math.sin(TT * 6) });
    } });
  // doodles loop upward from the spark, staggered; each pops in, sways, shrinks away near the top
  [0, 1, 2].forEach((k) => {
    const u = ((tt - 0.7 - k * 0.55) / 1.65); if (u < 0) return; const v = u % 1, q = EZ.back(seg(v, 0, 0.18)) * (1 - ss(seg(v, 0.75, 1)));
    const x = sp[0] + Math.sin(v * 6 + k * 2) * 46 + (k - 1) * 40, y = sp[1] - 60 - v * 120;
    if (k === 0) heart(x, y, q * 2.3, PAL.coral, 1); else if (k === 1) sparkle(x, y, 30 * q, { c: PAL.mustard, w: 9, seed: 7 }); else swirl(x, y, 70 * q, TT, 1);
  });
  if (tt < 1.9) say('a small idea hums', { size: 100, pop: EZ.back(seg(tt, 0.85, 1.15)), maxW: 640 });
  else say('keep it.', { size: 130, color: PAL.glow, plate: PAL.night, pop: EZ.back(seg(tt, 1.9, 2.2)), rot: 0.02, maxW: 640 });
}, 'it hums', (t) => { const z = lerp(2.95, 3.05, EZ.io(seg(t, 5.4, DUR))); return [lerp(1335, 1345, seg(t, 5.4, DUR)), gy(1300) - 225, z]; });

// scribble wipe over each cut: a fat marker zig-zags down the tall frame (more rows than in 16:9) and sweeps off
function wipe(tc, d, c) {
  const a = seg(TT, tc - d, tc), b = seg(TT, tc, tc + d); if (a <= 0 || b >= 1) return;
  const pts = []; for (let i = 0; i <= 9; i++) pts.push([80 + (i % 2) * (W - 160), (i / 9) * (H + 300) - 150]);
  ctx.save(); ctx.beginPath(); ctx.rect(0, b * (H + 200) - 100, W, H + 400); ctx.clip();
  unmeasured(() => ink(cut(pts, a), { c, w: 150, seed: 3, amp: 6, dbl: false, a: 0.96 })); ctx.restore();   // a wipe crosses every edge
}
[2.8, 5.4].forEach((t, i) => trans(() => wipe(t, 0.22, [PAL.mustard, PAL.coral][i])));

mountFilm(DUR);
````
