# Kinetic type: starter files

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
  <title>kinetic type film</title>
  <style>
    @font-face { font-family: "Archivo Black"; font-weight: 400; font-display: block; src: url("fonts/ArchivoBlack-Regular.ttf") format("truetype"); }
    @font-face { font-family: "Inter"; font-weight: 800; font-display: block; src: url("fonts/Inter-800.woff2") format("woff2"); }
    @font-face { font-family: "Inter"; font-weight: 500; font-display: block; src: url("fonts/Inter-500.woff2") format("woff2"); }
    html, body { margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #0C0B16; }
    #c { display: block; width: 1920px; height: 1080px; }
  </style>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <script>window.__timelines = window.__timelines || {};</script>
</head>
<body>
  <!-- data-duration must equal DUR in film.js -->
  <div id="root" data-composition-id="main" data-start="0" data-duration="11" data-width="1920" data-height="1080">
    <canvas id="c" width="1920" height="1080"></canvas>
    <!-- sound: add an <audio> clip here, see STYLE.md Files -->
  </div>
  <script src="engine/runtime.js"></script>
  <script src="engine/kinetic.js"></script>
  <script src="engine/look.js"></script>
  <script src="characters/cast.js"></script>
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
  <title>kinetic type film (9:16)</title>
  <style>
    @font-face { font-family: "Archivo Black"; font-weight: 400 900; font-display: block; src: url("fonts/ArchivoBlack-Regular.ttf") format("truetype"); }
    @font-face { font-family: "Inter"; font-weight: 800; font-display: block; src: url("fonts/Inter-800.woff2") format("woff2"); }
    @font-face { font-family: "Inter"; font-weight: 500; font-display: block; src: url("fonts/Inter-500.woff2") format("woff2"); }
    html, body { margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #0C0B16; }
    #c { display: block; width: 1080px; height: 1920px; }
  </style>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <script>window.__timelines = window.__timelines || {};</script>
</head>
<body>
  <!-- 9:16 (1080x1920). data-duration must equal DUR in film.js; copy this file to index.html and film-v.js to film.js -->
  <div id="root" data-composition-id="main" data-start="0" data-duration="34" data-width="1080" data-height="1920">
    <canvas id="c" width="1080" height="1920"></canvas>
    <!-- sound: add an <audio> clip here, see RENDER.md -->
  </div>
  <script>window.FRAME_W = 1080; window.FRAME_H = 1920;</script>
  <script src="engine/runtime.js"></script>
  <script src="engine/safe.js"></script>   <!-- vertical layout guard: label band, end card, layout QA (tools/layout-check.mjs) -->
  <script src="engine/kinetic.js"></script>
  <script src="characters/cast.js"></script>   <!-- the hero: the word block (Hero) -->
  <script src="film.js"></script>
</body>
</html>
````

### `templates/film.js`

````js
// Sample film for kinetic-type: 11 s. Five beats: title slam → poster stack → flash-word ticker → slot-machine swap → logo reveal.
// Rules this file follows: one focal point per shot, every word keeps moving after it lands, text ≥ 28 px, shots tile 0..DUR.
const DUR = 11;

// ---- 1. title slam (0 - 2.2)
shot(0, 2.2, (t) => {
  small('STUDIO PRESENTS', W / 2, 330, t, { t0: 0.25, col: PAL.amber });
  echo('MOTION', W / 2, 520, 330, t, { anim: 'drop', t0: 0.75, stagger: 0.07, dur: 0.7, col: PAL.pink, alpha: 0.7, drift: 1.5 });
  word('MOTION', W / 2, 520, 330, t, { anim: 'drop', t0: 0.15, stagger: 0.07, dur: 0.7, shadow: PAL.violet, drift: 1.5 });
  small('WORDS ARE THE ACTORS', W / 2, 760, t, { t0: 1.0, size: 40 });
}, pushCam(0, 2.2, 1.0, 1.08, 40, 0, (t) => shake(t, 0.62, 16)));

// ---- 2. poster stack (2.2 - 4.2)
shot(2.2, 4.2, (t) => {
  stack([{ s: 'MAKE', col: PAL.cream }, { s: 'WORDS', col: PAL.violet }, { s: 'MOVE', col: PAL.mint }], 540, 330, t, { t0: 2.3, gap: 0.2, drift: 3 });
}, pushCam(2.2, 4.2, 1.0, 1.06, -50, 20), { base: PAL.ink, blobs: [[PAL.pink, 0.15, 0.2, 760], [PAL.violet, 0.85, 0.85, 700], [PAL.mint, 0.95, 0.1, 480]] });

// ---- 3. flash-word ticker (4.2 - 6.6): one hard-cut word per beat, each its own colour field
[['FAST', PAL.mint, PAL.ink], ['LOUD', PAL.pink, PAL.cream], ['CLEAR', PAL.amber, PAL.ink], ['BOLD', PAL.violet, PAL.cream]].forEach(([s, bg, fg], i) => {
  const a = 4.2 + i * 0.6;
  shot(a, a + 0.6, (t) => {
    word(s, W / 2, 540, 440, t, { cond: 0.82, anim: 'slam', t0: a, stagger: 0.025, dur: 0.26, col: fg, shadow: i % 2 ? PAL.ink : PAL.cream + '55', drift: 2 });
  }, (t) => { const k = seg(t, a, a + 0.6), e = shake(t, a, 18, 10); return [W / 2 + e[0], H / 2 + e[1], lerp(1.1, 1.0, EZ.o3(k * 1.6)) + k * 0.03, 0]; },
  { base: bg, blobs: [['#FFFFFF', 0.25, 0.2, 700], [PAL.ink, 0.9, 0.9, 600]] });
});

// ---- 4. slot swap (6.6 - 8.6): a static line + a window of rolling words, the last one lands and pops
const SLOT = ['SCROLL', 'SWIPE', 'SKIP', 'STAY'], SLOT_COL = [PAL.cream, PAL.pink, PAL.violet, PAL.amber];
shot(6.6, 8.6, (t) => {
  word('PEOPLE', W / 2, 250, 150, t, { cond: 0.9, t0: 6.7, anim: 'rise', mask: true, col: PAL.cream, drift: 1 });
  const step = 300, wy = 640;
  const pos = [6.95, 7.25, 7.55].reduce((a, ti) => a + EZ.back(seg(t, ti, ti + 0.24)), 0);
  ctx.save(); ctx.beginPath(); ctx.rect(0, wy - 175, W, 350); ctx.clip();
  SLOT.forEach((s, k) => {
    const y = wy + (k - pos) * step; if (Math.abs(y - wy) > step) return;
    word(s, W / 2, y, 300, t, { cond: 0.82, anim: 'fade', t0: -9, dur: 0.1, col: SLOT_COL[k], drift: 1.2 });
  });
  ctx.restore();
  const lk = 1 + Math.sin(t * 2.6) * 0.15;   // window hairlines breathe so the frame is never dead
  ctx.fillStyle = PAL.cream; ctx.globalAlpha = 0.8; ctx.fillRect(W / 2 - 520 * lk, wy - 182, 1040 * lk, 5); ctx.fillRect(W / 2 - 520 * lk, wy + 177, 1040 * lk, 5); ctx.globalAlpha = 1;
}, pushCam(6.6, 8.6, 1.0, 1.06, 0, -30), { base: PAL.ink2, blobs: [[PAL.blue, 0.8, 0.2, 760], [PAL.pink, 0.1, 0.9, 600]] });

// ---- 5. logo reveal (8.6 - 11): letters fly in and spin to place, dot pops, bracket + light line close, tagline
shot(8.6, 11, (t) => {
  const size = 340, name = 'orbit', tw = _layout(name, size, 1, 0).total, dot = 62, gap = 22;
  const total = tw + gap + dot, left = W / 2 - total / 2, cy = 500;
  brackets(t, 9.2, PAL.cream, 1240, 480, W / 2, 520);
  word(name, left + tw / 2, cy, size, t, { anim: 'spin', t0: 8.75, stagger: 0.07, dur: 0.6, drift: 0.4 });
  const dk = spring((t - 9.35) * 1.3, 6, 0.4);
  if (dk > 0) { ctx.fillStyle = PAL.amber; ctx.beginPath(); ctx.arc(left + tw + gap + dot / 2, cy + size * 0.30 - Math.sin(t * 3) * 4, dot / 2 * Math.max(0, dk), 0, TAU); ctx.fill(); }
  // light line: grows from the middle, then a bright glint loops along it
  const lk = EZ.o5(seg(t, 9.5, 10.1)), ly = 690, half = 520 * lk;
  if (lk > 0) {
    ctx.fillStyle = 'rgba(246,241,231,0.35)'; ctx.fillRect(W / 2 - half, ly, half * 2, 4);
    const gx = W / 2 - half + ((t * 0.9) % 1) * half * 2, g = ctx.createLinearGradient(gx - 140, 0, gx + 140, 0);
    g.addColorStop(0, 'rgba(255,181,52,0)'); g.addColorStop(0.5, PAL.amber); g.addColorStop(1, 'rgba(255,181,52,0)');
    ctx.fillStyle = g; ctx.fillRect(Math.max(W / 2 - half, gx - 140), ly - 2, Math.min(280, W / 2 + half - gx + 140), 8);
  }
  small('MOTION FOR EVERY WORD', W / 2, 760, t, { t0: 9.9, size: 36, col: PAL.cream });
}, pushCam(8.6, 11, 1.0, 1.05, 0, 0), { base: PAL.ink, blobs: [[PAL.violet, 0.2, 0.3, 760], [PAL.pink, 0.75, 0.85, 640], [PAL.mint, 0.92, 0.2, 520]] });

// transitions: slanted wipes on the cuts between beats (the ticker cuts hard on the beat)
wipeTo(2.2, 0.5, PAL.violet, PAL.pink);
wipeTo(4.2, 0.4, PAL.mint, PAL.amber);
wipeTo(6.6, 0.4, PAL.pink, PAL.violet);
wipeTo(8.6, 0.5, PAL.amber, PAL.violet);

mountFilm(DUR);
````

### `templates/film-v.js`

````js
// =====================================================================
//  templates/film-v.js: the 34 s VERTICAL (1080x1920) kinetic-type Short, VS proverb format: "Slow and steady wins the race".
//  Copy it to the project root as film.js next to templates/vertical.html (as index.html). The 16:9 sample stays templates/film.js.
//  The hero is the word block (Hero, characters/cast.js): 2-3 stacked lines, 33-52% of the frame, centre (515, 1010), that act
//  (walk, reach, cheer, slump) in a mood (calm, loud, sad). One label per picture above it (label(), 64-76 px on an ink plate).
//  A new picture every 2 s (keys), hard cuts on the beat, each picture on its own set; neighbours never share a dark or a light base:
//    stage (ink, blobs) · mint / pink / amber / violet / coral fields with a ghost outline word · track (lane rules racing past)
//    · slot (hairlines over and under the block) · brackets (corner brackets around the block)
//  Frame 0 is mid-slam; the last picture keeps playing under the end card (DUR - 2).
// =====================================================================
const DUR = 34, CX = 515, CY = 1010;

const FIELD = (base, ink) => ({ theme: { base, blobs: [['#FFFFFF', 0.25, 0.15, 900], [PAL.ink, 0.85, 0.92, 900]] }, ink, ghost: true });
const SETS = {
  stage: { theme: { base: PAL.ink, blobs: [[PAL.violet, 0.15, 0.2, 980], [PAL.pink, 0.85, 0.75, 940], [PAL.mint, 0.2, 0.95, 760]] }, ink: PAL.cream },
  mint: FIELD(PAL.mint, PAL.ink), pink: FIELD(PAL.pink, PAL.cream), amber: FIELD(PAL.amber, PAL.ink),
  violet: FIELD(PAL.violet, PAL.cream), coral: FIELD(PAL.coral, PAL.ink),
  track: { theme: { base: PAL.ink2, blobs: [[PAL.blue, 0.85, 0.2, 980], [PAL.mint, 0.1, 0.9, 820]] }, ink: PAL.cream, lanes: true },
  slot: { theme: { base: PAL.ink2, blobs: [[PAL.blue, 0.1, 0.15, 980], [PAL.pink, 0.9, 0.9, 860]] }, ink: PAL.cream, rules: true },
  brackets: { theme: { base: PAL.ink, blobs: [[PAL.violet, 0.85, 0.15, 980], [PAL.coral, 0.1, 0.85, 860]] }, ink: PAL.cream, brackets: true },
};
// one picture = 2 s: set, label, hero lines (string = the set's ink colour, or {s, col}), pose, mood, entrance
const PICS = [
  { set: 'stage', label: 'WHO WINS?', hero: [{ s: 'FAST', col: PAL.pink }, { s: 'VS', col: PAL.amber, size: 200 }, { s: 'STEADY', col: PAL.mint }], pose: 'cheer', mood: 'loud', anim: 'slam' },
  { set: 'mint', label: 'THIS ONE RUNS', hero: ['FAST', 'FAST', 'FAST'], pose: 'walk', mood: 'loud', anim: 'drop' },
  { set: 'track', label: 'THIS ONE WALKS', hero: ['STEP', { s: 'BY', col: PAL.amber, size: 220 }, 'STEP'], pose: 'walk', mood: 'calm', anim: 'rise' },
  { set: 'pink', label: 'FAST IS FAR AHEAD', hero: ['WAY', 'OUT', 'FRONT'], pose: 'reach', mood: 'loud', anim: 'slam' },
  { set: 'slot', label: 'STEADY KEEPS GOING', hero: ['KEEP', { s: 'ON', col: PAL.mint, size: 220 }, 'GOING'], pose: 'walk', mood: 'calm', anim: 'rise' },
  { set: 'amber', label: 'FAST GETS TIRED', hero: ['SO', 'TIRED'], pose: 'slump', mood: 'sad', anim: 'drop' },
  { set: 'violet', label: 'FAST TAKES A NAP', hero: [{ s: 'ZZZ', col: PAL.amber, size: 220 }, 'NAP', 'TIME'], pose: 'slump', mood: 'sad', anim: 'pop' },
  { set: 'track', label: 'STEADY WALKS PAST', hero: ['STILL', { s: 'WALK', col: PAL.mint }, 'ING'], pose: 'walk', mood: 'calm', anim: 'rise' },
  { set: 'coral', label: 'FAST WAKES UP', hero: ['WAIT', 'WHAT?'], pose: 'reach', mood: 'loud', anim: 'slam', dir: -1 },
  { set: 'brackets', label: 'THE FINISH LINE', hero: ['ONE', { s: 'MORE', col: PAL.amber }, 'STEP'], pose: 'walk', mood: 'calm', anim: 'drop' },
  { set: 'mint', label: 'STEADY WINS', hero: ['STEADY', 'WINS!'], pose: 'cheer', mood: 'loud', anim: 'slam' },
  { set: 'pink', label: 'FAST LOSES', hero: ['TOO', 'LATE'], pose: 'slump', mood: 'sad', anim: 'drop' },
  { set: 'stage', label: 'THE LESSON', hero: [{ s: 'SLOW', col: PAL.mint }, { s: 'AND', col: PAL.amber, size: 220 }, { s: 'STEADY', col: PAL.pink }], pose: 'idle', mood: 'calm', anim: 'rise' },
  { set: 'amber', label: 'WINS THE RACE', hero: ['WINS', 'THE', 'RACE'], pose: 'cheer', mood: 'loud', anim: 'slam' },
  { set: 'slot', label: 'EVERY SINGLE DAY', hero: ['SMALL', { s: 'STEPS', col: PAL.amber }], pose: 'walk', mood: 'calm', anim: 'rise' },
  { set: 'violet', label: 'JUST DON\'T STOP', hero: ['DON\'T', { s: 'STOP', col: PAL.amber }], pose: 'cheer', mood: 'loud', anim: 'slam' },
];
const pic = () => { const i = keys(0, 2.0, PICS.map((_, k) => k)); return { i, p: PICS[i], T: i * 2 }; };

// lane rules racing past (the track set): dashed lines scroll left, faster for the runner
function lanes(t, sp) {
  ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = PAL.cream;
  for (const [y, k] of [[700, 1], [1010, 1.4], [1330, 1.8]]) { const o = (t * 420 * sp * k) % 160; for (let x = -160 - o; x < W + 160; x += 160) ctx.fillRect(x, y, 96, 8); }
  ctx.restore();
}
shot(0, DUR, (t) => {
  const { i, p, T } = pic(), S = SETS[p.set], first = (typeof p.hero[0] === 'string' ? p.hero[0] : p.hero[0].s);
  if (S.ghost) {   // ghost word: outline copy of the hero's first line at 2.7x, bleeding past the edges (decor, not tracked)
    const k = seg(t, T, T + 2);
    ctx.save(); ctx.translate(CX, CY); ctx.scale(2.6 + k * 0.3, 2.6 + k * 0.3); ctx.translate(-CX, -CY); ctx.globalAlpha = 0.22;
    word(first, CX, CY, 340, t, { cond: 0.82, outline: 4, col: S.ink, anim: 'fade', t0: T - 1, idle: 0, drift: 0, free: true, maxW: 900 });
    ctx.restore(); ctx.globalAlpha = 1;
  }
  if (S.lanes) lanes(t, p.mood === 'loud' ? 1.6 : 0.7);
  const hero = p.hero.map((l) => (typeof l === 'string' ? { s: l, col: S.ink } : l));
  const sh = S.ghost ? (S.ink === PAL.ink ? 'rgba(255,255,255,0.35)' : PAL.ink) : PAL.ink2;
  if (t >= DUR - 2) ctx.globalAlpha = lerp(1, 0.45, EZ.o3(seg(t, DUR - 2, DUR - 1.6)));   // under the end card the block keeps playing, dimmed
  const b = Hero(hero, t, { cx: CX, cy: CY, t0: T - 0.12, pose: p.pose, mood: p.mood, anim: p.anim, dir: p.dir ?? 1, shadow: sh, echoCol: S.ghost ? S.ink : PAL.pink });
  ctx.globalAlpha = 1;
  if (S.rules) {   // slot hairlines over and under the block, full width, breathing
    const lk = 1 + Math.sin(t * 2.6) * 0.08; ctx.fillStyle = PAL.cream; ctx.globalAlpha = 0.85;
    ctx.fillRect(CX - 470 * lk, b.y0 - 26, 940 * lk, 7); ctx.fillRect(CX - 470 * lk, b.y1 + 26, 940 * lk, 7); ctx.globalAlpha = 1;
  }
  if (S.brackets) brackets(t, T + 0.1, PAL.amber, Math.min(900, b.x1 - b.x0 + 70), b.y1 - b.y0 + 90, (b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2);
  label(p.label, { t0: T + 0.05 });
}, (t) => {   // camera: a push in on even pictures, a pull out on odd ones, drifting up or down; loud pictures land with a shake
  const { i, p, T } = pic(), k = EZ.io(seg(t, T, T + 2)), z = i % 2 ? lerp(1.05, 1.0, k) : lerp(1.0, 1.05, k);
  const e = p.mood === 'loud' ? shake(t, T + 0.15, 16, 8) : [0, 0];
  return [W / 2 + e[0], H / 2 + (k - 0.5) * (i % 2 ? 50 : -50) + e[1], z, 0];
}, () => SETS[pic().p.set].theme);

endCard(DUR - 2, DUR, ['Made by Claude Code', 'No video model']);
mountFilm(DUR);
````

### `templates/film-look.js`

````js
// Look-layer template (copy as film.js, 16:9): every shot is a recipe from sets/recipes.js, so frame 0 is already a full, lit set.
// One acting word block per shot standing on the floor (30-55% of the frame height), one light, 3+ props, one air layer, a camera move.
const DUR = 8;   // = data-duration in index.html
gradeTrack([[0, 'night', 0], [5, 'gold', 0.6]]);   // cold first, warm at the payoff

setStreet(0, 2.6, { mood: 'night', light: { kind: 'moon', x: 1500, y: 190 }, far: ['CITY', 'NIGHT', 'HOME'], air: 'rain', near: 'GO',
  props: [['board', 360, 0.25, '23:58'], ['lamp', 1350, 0.3], ['sign', 1640, 0.5, 'EXIT']],
  cam: camMove('push', { t0: 0, d: 2.6 }),
  subject: (t, S) => {
    litWord('WAIT', 900, S.FY, 300, t, { anim: 'drop', t0: -0.35, col: PAL.cream, cond: 0.86 });
    litWord('STILL', 880, S.FY - 236, 220, t, { anim: 'drop', t0: -0.2, col: PAL.amber, cond: 0.86, cast: 0 });
  } });
setRoom(2.6, 5, { mood: 'cold', light: { kind: 'screen', x: 1560, y: 170 }, far: ['NEWS'], air: 'dust',
  props: [['board', 330, 0.3, 'LIVE'], ['plinth', 1560, 0.55, 'DESK 2', PAL.mint], ['lamp', 1780, 0.15]],
  cam: camMove('truck', { t0: 2.6, d: 2.4 }),
  subject: (t, S) => litWord('NOW', 900, S.FY, 440, t, { anim: 'slam', t0: 2.45, dur: 0.25, col: PAL.mint, pose: 'reach' }) });
setStage(5, 8, { mood: 'gold', light: { kind: 'lamp', x: 960, y: -40 }, air: 'confetti',
  props: [['block', 250, 0.3, '1', PAL.violet], ['sign', 1650, 0.15, 'ENCORE', PAL.amber], ['lamp', 1820, 0.3]],
  cam: camMove('pull', { t0: 5, d: 3 }),
  subject: (t, S) => litWord('YES', 960, S.FY, 460, t, { anim: 'drop', t0: 4.85, col: PAL.cream, pose: 'cheer' }) });

mountFilm(DUR);
````
