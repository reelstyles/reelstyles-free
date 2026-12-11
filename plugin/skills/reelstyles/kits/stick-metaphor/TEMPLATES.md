# Stick-figure metaphor Short: starter files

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
  <title>stick metaphor Short 16:9</title>
  <!-- templates/index.html: 16:9 (1920 x 1080, 30 fps). Copy to the kit root, then edit film.js. -->
  <link rel="stylesheet" href="fonts/fonts.css">
  <style>
    html, body { margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #000; }
    #c { display: block; width: 1920px; height: 1080px; }
  </style>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <script>window.__timelines = window.__timelines || {};   // HyperFrames lint wants the registry declared in the page</script>
</head>
<body>
  <!-- data-duration must equal the sum of the beats in film.js -->
  <div id="root" data-composition-id="main" data-start="0" data-duration="28" data-width="1920" data-height="1080">
    <canvas id="c" width="1920" height="1080"></canvas>
    <!-- sound: add an <audio> clip here, see RENDER.md -->
  </div>
  <script src="engine/runtime.js"></script>
  <script src="engine/look.js"></script>   <!-- the cinematic layer: grades, light, depth, air, grain, captions, camera moves -->
  <script src="engine/safe.js"></script>   <!-- layout QA (tools/layout-check.mjs runs it before every render) -->
  <script src="characters/stick.js"></script>
  <script src="sets/props.js"></script>
  <script src="sets/scenes.js"></script>
  <script src="sets/metaphors.js"></script>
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
  <title>stick metaphor Short 9:16</title>
  <!-- templates/vertical.html: 9:16 (1080 x 1920, 30 fps). Copy to the kit root, then edit film.js. -->
  <link rel="stylesheet" href="fonts/fonts.css">
  <style>
    html, body { margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #000; }
    #c { display: block; width: 1080px; height: 1920px; }
  </style>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <script>window.__timelines = window.__timelines || {};   // HyperFrames lint wants the registry declared in the page</script>
</head>
<body>
  <!-- data-duration must equal the sum of the beats in film.js (vertical: copy templates/film-v.js to film.js) -->
  <div id="root" data-composition-id="main" data-start="0" data-duration="34" data-width="1080" data-height="1920">
    <canvas id="c" width="1080" height="1920"></canvas>
    <!-- sound: add an <audio> clip here, see RENDER.md -->
  </div>
  <script src="engine/runtime.js"></script>
  <script src="engine/look.js"></script>   <!-- the cinematic layer: grades, light, depth, air, grain, captions, camera moves -->
  <script src="engine/safe.js"></script>   <!-- vertical layout guard: label placement, keys(), end card, layout QA (tools/layout-check.mjs) -->
  <script src="characters/stick.js"></script>
  <script src="sets/props.js"></script>
  <script src="sets/scenes.js"></script>
  <script src="sets/metaphors.js"></script>
  <script src="sets/metaphors-v.js"></script>
  <script src="film.js"></script>
</body>
</html>
````

### `templates/film.js`

````js
// templates/film.js: the sample Short (each beat on the default lit stage, engine/look.js: a grade per beat, a camera move) (28 s, seven beats of 4 s). Shared by index.html (16:9) and vertical.html (9:16).
// Edit the words in A / the opts below, reorder or swap beats, keep: total = sum of beat lengths = data-duration in the html.
const A = { left: 'HARD WAY', right: 'SMART WAY' };
const Q = ['IS THE SMART WAY', 'JUST THE EASY ONE', '?'];
const still = (o) => (L, d) => M.split(L - d, d, o);       // end beat = beat one's scene, played on, so t = end loops into t = 0

// 1 hard vs smart: cold open, labels already up, no pop, wheels are the only yellow
beat(4, (L, d) => M.split(L, d, A), { pop: false, grade: 'night' });
// 2 growth row
beat(4, (L, d) => M.grow(L, d, { labels: ['TODAY', '1 MONTH', '1 YEAR'] }), { grade: 'cold', cam: CAMS.crane(520, 480, 1.02) });
// 3 stairs vs slope
beat(4, (L, d) => M.stairs(L, d, { a: 'STAIRS', b: 'SLOPE' }), { grade: 'night', cam: CAMS.pan(470, 530, 1.02, 500) });
// 4 drop what weighs
beat(4, (L, d) => M.drop(L, d, { words: ['PAST', 'DOUBT', 'NOISE'], goal: 'GOAL' }), { grade: 'dusk', cam: CAMS.push(1.0, 1.06, 500, 510) });
// 5 force vs door
beat(4, (L, d) => M.door(L, d, { force: 'FORCE IT', find: 'FIND THE DOOR' }), { grade: 'dawn', cam: CAMS.drift(1.03) });
// 6 domino
beat(4, (L, d) => M.domino(L, d, { tip: 'START SMALL' }), { grade: 'gold', cam: (L, d) => ({ z: 1 + 0.05 * EZ.io(L / d), x: 500 + 70 * EZ.io(L / d) }) });
// 7 reversal question over the looping scene; the push pulls back to 1.0 so the last frame equals frame one
beat(4, still({ ...A, question: Q }), { pop: false, grade: 'night', cam: (L, d) => ({ z: 1 + 0.045 * (1 - EZ.io(L / d)), x: 490 + 20 * (1 - EZ.io(L / d)) }) });

mountFilm(28);
````

### `templates/film-v.js`

````js
// =====================================================================
//  templates/film-v.js: the 34 s vertical Short (1080 x 1920), VS proverb format: "Small steps beat one giant leap".
//  Copy to the project root as film.js next to templates/vertical.html (as index.html). The 16:9 sample stays templates/film.js.
//  One hero (Pip, characters/stick.js, sc ~2 = 1300 px tall) and six metaphor sets (sets/metaphors-v.js) seen through a close
//  camera (zoom 2.2-2.4). Every beat is 4 s: picture A (0-2 s) = the weak way, picture B (2-4 s) = the strong way, each with its
//  own camera and pose (keys(t0, 2.0, ['A', 'B'])), a label above the head (labelV, after the figure).
//    0-4 wall/door · 4-8 stairs · 8-12 worry weight · 12-16 dominoes · 16-20 the gap · 20-24 wall again, then the summit
//    24-34 summit (payoff, end card from 32)
// =====================================================================
const DUR = 34;
const SC = 1.95, WIDE = 0.56;   // WIDE: every camera pulled back x0.56, Pip whole at ~38% (owner 12-11: wides <= 45%) with the metaphor set around him (owner 11-02: wide, not a crop)
// one beat: pics = [{ set, label, pose(L) → hero options, z0, z1 }]; set = MV name (picture-local L, side 'A'/'B')
function vbeat(pics) {
  const n = pics.length;
  beat(n * 2, (L) => {
    const i = keys(TT - L, 2.0, pics.map((_, k) => k)), p = pics[i], u = L - i * 2, side = p.side || (i % 2 ? 'B' : 'A'), M = MV[p.set];
    const at = M.at(u, side), o = { sc: SC, ...p.hero(u) };
    frameV(at, o, () => { M.draw(u, side); const J = heroV(at, o); if (M.top) M.top(u, side, J); });   // auto-framed: pose box centred, top at y ~525
    if (p.label) labelV(p.label, TT - u, TT - u + 2);
  }, { pop: false, cam: (L) => { const i = clamp(Math.floor(L / 2), 0, n - 1), p = pics[i], k = EZ.io((L - i * 2) / 2); return { z: WIDE * lerp(p.z0 ?? 2.2, p.z1 ?? 2.3, k), x: 500, y: 500 }; } });
}
const hv = (pose, ex, more = {}) => (u) => ({ pose: typeof pose === 'function' ? pose(u) : pose, ex: typeof ex === 'function' ? ex(u) : ex, ...more });
const blend = (a, b, t0, t1) => (u) => ({ from: a, to: b, k: seg(u, t0, t1) });

vbeat([
  { set: 'wall', label: 'FORCES THE WALL', hero: hv('push', 'shock', { ph: 0 }), z0: 2.2, z1: 2.3 },
  { set: 'wall', label: 'FINDS THE DOOR', hero: hv((u) => walk(u * 1.4), 'happy'), z0: 2.35, z1: 2.25 },
]);
vbeat([
  { set: 'stairs', label: 'ONE GIANT LEAP', hero: hv(blend('reach', 'recoil', 0, 0.4), 'shock'), z0: 2.2, z1: 2.3 },
  { set: 'stairs', label: 'ONE STEP A DAY', hero: hv((u) => walk(u), 'firm'), z0: 2.3, z1: 2.25 },
]);
vbeat([
  { set: 'weight', label: 'CARRIES EVERY WORRY', hero: hv('slump', 'sad'), z0: 2.2, z1: 2.3 },
  { set: 'weight', label: 'DROPS THE WEIGHT', hero: hv(blend('push', 'cheer', 0, 0.4), 'happy'), z0: 2.3, z1: 2.2 },
]);
vbeat([
  { set: 'domino', label: 'WAITS TO START BIG', hero: hv(blend('idle', 'slump', 0, 0.6), 'sad'), z0: 2.2, z1: 2.3 },
  { set: 'domino', label: 'STARTS SMALL', hero: hv(blend('idle', 'push', 0, 0.3), 'firm'), z0: 2.3, z1: 2.2 },
]);
vbeat([
  { set: 'gap', label: 'FEARS THE GAP', hero: hv(blend('idle', 'recoil', 0, 0.4), 'shock'), z0: 2.2, z1: 2.3 },
  { set: 'gap', label: 'BUILDS A BRIDGE', hero: hv((u) => walk(u * 1.3), 'firm'), z0: 2.3, z1: 2.2 },
]);
vbeat([
  { set: 'wall', side: 'A', label: 'STILL PUSHING', hero: hv('push', 'sad', { ph: 0 }), z0: 2.25, z1: 2.2 },
  { set: 'summit', side: 'B', label: 'SMALL STEPS', hero: hv(blend('walk', 'cheer', 0, 0.5), 'happy', { sc: 1.85 }), z0: 2.2, z1: 2.3 },
]);
vbeat([
  { set: 'summit', side: 'B', label: 'BEAT ONE', hero: hv('reach', 'happy'), z0: 2.3, z1: 2.4 },
  { set: 'summit', side: 'B', label: 'GIANT LEAP', hero: hv('cheer', 'happy', { dir: -1, sc: 1.85 }), z0: 2.4, z1: 2.3 },
  { set: 'summit', side: 'B', label: 'START SMALL', hero: hv(blend('idle', 'reach', 0, 0.4), 'firm'), z0: 2.25, z1: 2.35 },
  { set: 'summit', side: 'B', label: 'START TODAY', hero: hv('cheer', 'happy', { sc: 1.85 }), z0: 2.35, z1: 2.25 },
  { set: 'summit', side: 'B', hero: hv('cheer', 'happy', { dir: -1, sc: 1.85 }), z0: 2.25, z1: 2.3 },
]);
endCard(DUR - 2, DUR, ['Made by Claude Code', 'No video model']);
mountFilm(DUR);
````

### `templates/story-v.js`

````js
// =====================================================================
//  templates/story-v.js: a 35 s 9:16 STORY film, "The Lantern", driven by ONE shot list (engine/story.js, STORY.md).
//  Copy to the kit root as film.js next to templates/story.html (as index.html). Edit the SHOTS: one line of data per shot.
//  Hook (0-2 s: the lights die, Mia jumps) → build (Grandpa brings his lantern, they walk out, laugh under the stars) →
//  turn (20 years later: a call, Grandpa alone in a blackout, she runs, cries on the bus, runs to his door) → payoff (she walks in with the light,
//  his face, the hug) → ending beat (both on the porch, the lantern up; end card from 33 s).
//  Cast: child (Mia at 7), elder (Grandpa Abe), woman (Mia grown up). Places: home, yard, park, street, bus.
//  Every shot names a set, the cast with an act and a face, a size, a camera move, the cut into it and its words.
// =====================================================================
const flick = (L) => (L < 0.42 ? 0.55 + 0.45 * (Math.sin(L * 61) > -0.2 ? 1 : 0) * (Math.sin(L * 23) > -0.5 ? 1 : 0.2) : 0.12);   // the lamp dies
const open = (t0 = 0, t1 = 0.5) => (L) => EZ.o3(seg(L, t0, t1));
// the lantern standing on the bench between them (a prop on the subject plane; it is the light of the shot)
const benchLantern = (x) => (L, gy) => { lightAt(x, gy - 62 - 30, { r: 420, a: 1, color: '#ffc65a', key: true }); pool(x, gy, 300, 0.8, '#ffc65a'); lantern(x, gy - 62 - 71, 1, { light: false }); };
const tableLantern = (x) => (L, gy) => { lightAt(x, gy - 100 - 30, { r: 420, a: 1, color: '#ffc65a', key: true }); pool(x, gy, 320, 0.8, '#ffc65a'); lantern(x, gy - 100 - 71, 1, { light: false }); };

const SHOTS = [
  // ---- HOOK: frame 0 is already moving (the lamp flickers, Mia mid-step), the premise in the first words
  { beat: 'hook', set: 'home', time: 'night', setOpts: { lamp: flick, chairX: 780 }, dur: 1.6, size: 'full', screenX: 470, move: 'shake', cut: 'hard',
    cast: [{ who: 'child', x: [340, 440], move: [0, 0.55], act: [[0, 'walk'], [0.55, 'scared']], ex: [[0, 'calm'], [0.55, 'scared']] }],
    sub: 'The lights went out' },
  { beat: 'build', set: 'home', time: 'night', setOpts: { lamp: 0.12, tableX: 160, chairX: 760 }, dur: 1.5, size: 'medium', screenX: 560, move: 'push', cut: 'hard',
    cast: [{ who: 'child', x: 360, dir: 1, act: [[0, 'scared'], [0.5, 'crouch']], ex: [[0, 'scared'], [0.5, 'cry']] }],
    sub: 'Mia was scared' },
  { beat: 'build', set: 'home', time: 'night', setOpts: { lamp: 0.12, doorX: 660, door: open(0, 0.5), doorLight: open(0, 0.5), chairX: 1150 }, dur: 2.2, size: 'medium', feetY: 1560, move: [CAM.pan(-60, 0)], cut: 'hard',
    cast: [{ who: 'elder', x: [660, 590], move: [0.4, 2.2], act: 'walk', hold: 'lantern', ex: 'happy' }, { who: 'child', x: 470, dir: 1, act: [[0, 'crouch'], [1.0, 'lookup']], ex: [[0, 'cry'], [1.1, 'surprised']] }],
    sub: 'Then Grandpa came' },
  { beat: 'build', set: 'home', time: 'ember', setOpts: { lamp: 0.12, doorX: 860, door: 1, doorLight: 1, chairX: 1150 }, dur: 1.8, size: 'ots', move: 'push', cut: 'hard',
    cast: [{ who: 'elder', x: 560, dir: -1, act: [[0, 'kneel'], [0.6, 'give']], legs: 'kneel', hold: 'lantern', ex: 'happy', says: true }, { who: 'child', x: 420, dir: 1, act: 'idle', ex: 'sad' }],
    sub: 'Take my light, Mia' },
  { beat: 'build', set: 'home', time: 'ember', setOpts: { lamp: 0.12, tableX: 150, doorX: 1000, chairX: 800 }, dur: 1.6, size: 'medium', screenX: 500, move: 'pull', cut: 'hard',
    cast: [{ who: 'child', x: 470, dir: 1, act: [[0, 'hold'], [0.6, 'lookup']], hold: 'lantern', ex: [[0, 'surprised'], [0.6, 'happy']] }],
    sub: 'The dark was gone' },
  { beat: 'build', set: 'yard', time: 'night', setOpts: { lamp: 0.6, door: 1, doorLight: 1 }, dur: 2.0, size: 'wide', move: 'truck', cut: 'match',
    cast: [{ who: 'elder', x: [240, 420], act: 'hands', with: 1, ex: 'happy' }, { who: 'child', x: [340, 520], act: 'hands', with: 0, hold: 'lantern', holdHand: 1, ex: 'happy' }],
    sub: 'They walked into the night' },
  { beat: 'build', set: 'park', time: 'night', setOpts: { benchX: 505, lampX: 800, treeX: -260 }, dur: 1.9, size: 'two', move: 'pull', cut: 'whip',
    props: benchLantern(505),
    cast: [{ who: 'elder', x: 445, dir: 1, seat: 62, act: [[0, 'idle'], [0.3, 'pointup']], ex: 'happy', says: true }, { who: 'child', x: 568, dir: -1, seat: 62, act: [[0, 'idle'], [0.9, 'lookup']], ex: [[0, 'calm'], [0.9, 'surprised']] }],
    sub: 'Nothing to fear,' },
  { beat: 'build', set: 'park', time: 'night', setOpts: { benchX: 505, lampX: 160, treeX: 900, pondX: 200 }, dur: 1.4, size: 'full', feetY: 1580, screenX: 470, move: 'tilt', cut: 'hard',
    props: benchLantern(505),
    cast: [{ who: 'child', x: 568, dir: -1, seat: 62, act: [[0, 'lookup'], [0.5, 'laugh']], ex: [[0, 'happy'], [0.5, 'laugh']] }, { who: 'elder', x: 445, dir: 1, seat: 62, act: 'laugh', ex: 'laugh' }],
    sub: 'he said' },
  // ---- TURN: years later, the call
  { beat: 'turn', set: 'street', time: 'day', setOpts: { stopX: 780, benchX: 200 }, dur: 2.4, size: 'full', move: 'truck', cut: 'time', card: '20 years later',
    cast: [{ who: 'woman', x: [380, 560], act: 'walk', hold: 'phone', ex: [[0, 'calm'], [1.6, 'sad']], says: true }],
    sub: 'Then a call' },
  { beat: 'turn', set: 'street', time: 'day', setOpts: { stopX: 260, benchX: 800, binX: 120 }, dur: 1.5, size: 'medium', move: 'push+shake', cut: 'smash',
    cast: [{ who: 'woman', x: 520, dir: -1, act: 'scared', hold: 'phone', ex: 'scared' }],
    sub: "Grandpa's lights are out" },
  { beat: 'turn', set: 'street', time: 'dusk', setOpts: { stopX: 760, benchX: 140, lamps: [{ x: 420, on: 1 }], air: 'rain' }, dur: 2.0, size: 'wide', move: 'truck', cut: 'whip',
    cast: [{ who: 'woman', x: [320, 640], act: 'run', ex: 'firm' }],
    sub: 'She ran for the last bus' },
  { beat: 'turn', set: 'bus', time: 'sad', setOpts: { seats: [300, 560, 820] }, dur: 1.9, size: 'medium', move: 'focus', cut: 'dip',
    cast: [{ who: 'woman', x: 545, dir: -1, seat: 58, act: [[0, 'hold'], [0.9, 'lookup']], hold: 'lantern', lit: 0, ex: [[0, 'sad'], [0.9, 'cry']] }],
    sub: 'Holding his old lantern' },
  { beat: 'turn', set: 'home', time: 'night', setOpts: { lamp: 0, chairX: 590, chairDir: 1, doorX: 920, tableX: 180 }, dur: 1.8, size: 'full', feetY: 1580, move: 'tilt', cut: 'hard',
    cast: [{ who: 'elder', x: 604, dir: 1, seat: 58, act: [[0, 'idle'], [0.9, 'cry']], ex: [[0, 'sad'], [0.9, 'cry']] }],
    sub: 'Grandpa sat alone in the dark' },
  { beat: 'turn', set: 'yard', time: 'night', setOpts: { lamp: 0, windowLit: 0, door: 0 }, dur: 1.7, size: 'wide', move: 'truck', cut: 'whip',
    cast: [{ who: 'woman', x: [640, 340], act: 'run', hold: 'lantern', ex: 'firm' }],
    sub: 'She ran to his door' },
  // ---- PAYOFF
  { beat: 'payoff', set: 'home', time: 'ember', setOpts: { lamp: 0, chairX: 586, chairDir: 1, doorX: 800, door: open(0, 0.4), doorLight: open(0, 0.4) }, dur: 2.0, size: 'two', move: 'drift', cut: 'flash',
    cast: [{ who: 'woman', x: [800, 720], move: [0.2, 1.6], act: 'walk', dir: -1, hold: 'lantern', ex: 'happy' }, { who: 'elder', x: 600, dir: 1, seat: 58, act: [[0, 'idle'], [0.9, 'lookup']], ex: [[0, 'sad'], [0.9, 'surprised']] }],
    sub: 'She brought the light back' },
  { beat: 'payoff', set: 'home', time: 'ember', setOpts: { lamp: 0.5, chairX: 600, chairDir: 1, doorX: 1050, tableX: 200 }, dur: 1.5, size: 'close', screenX: 560, move: 'push', cut: 'hard',
    cast: [{ who: 'elder', x: 614, dir: 1, seat: 58, act: [[0, 'lookup'], [0.7, 'give']], ex: [[0, 'cry'], [0.7, 'happy']], says: true }],
    sub: 'My little Mia' },
  { beat: 'payoff', set: 'home', time: 'ember', setOpts: { lamp: 0.5, tableX: 330, chairX: 1150, doorX: 1050 }, dur: 2.2, size: 'two', move: 'pull', cut: 'hard',
    props: tableLantern(330),
    cast: [{ who: 'elder', x: 530, dir: 1, act: [[0, 'idle'], [0.2, 'hug']], with: 1, ex: 'happy' }, { who: 'woman', x: 655, dir: -1, act: [[0, 'idle'], [0.2, 'hug']], with: 0, ex: [[0, 'happy'], [1.0, 'laugh']] }],
    sub: 'He taught her not to fear' },
  // ---- ENDING BEAT: the last picture keeps moving under the end card
  { beat: 'end', set: 'yard', time: 'gold', setOpts: { lamp: 0.5, windowLit: 1, door: 1, doorLight: 0.6 }, dur: 4.0, size: 'wide', move: 'pull', cut: 'dip',
    cast: [{ who: 'elder', x: 430, dir: 1, act: [[0, 'idle'], [0.6, 'pointup']], ex: 'happy' }, { who: 'woman', x: 540, dir: -1, act: [[0, 'hold'], [1.4, 'wave']], hold: 'lantern', holdHand: 1, ex: 'happy' }],
    sub: 'Now she carries the light' },
];

const DUR = storyFilm(SHOTS, { end: ['The End'] });   // words: WORDS (tools/words.mjs) for a voice track
mountFilm(DUR);
````

### `templates/story.html`

````html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>stick metaphor story film 9:16</title>
  <!-- templates/story.html: a 9:16 STORY film (1080 x 1920, 30 fps) driven by one shot list. Copy to the kit root as index.html and
       templates/story-v.js as film.js (STORY.md). data-duration = the sum of the shot durations (storyFilm() returns it). -->
  <link rel="stylesheet" href="fonts/fonts.css">
  <style>
    html, body { margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #000; }
    #c { display: block; width: 1080px; height: 1920px; }
  </style>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <script>window.__timelines = window.__timelines || {};   // HyperFrames lint wants the registry declared in the page</script>
</head>
<body>
  <div id="root" data-composition-id="main" data-start="0" data-duration="35" data-width="1080" data-height="1920">
    <canvas id="c" width="1080" height="1920"></canvas>
    <!-- SOUND (STORY.md step 6): one mixed track, voice + music + sound effects, made with ffmpeg. Uncomment when audio/mix.wav exists:
    <audio id="mix" class="clip" data-start="0" data-duration="35" data-track-index="0" src="audio/mix.wav" data-volume="1"></audio> -->
  </div>
  <script src="engine/runtime.js"></script>
  <script src="engine/look.js"></script>   <!-- grades, light, depth layers, air, grain -->
  <script src="engine/safe.js"></script>   <!-- vertical layout guard (tools/layout-check.mjs) -->
  <script src="characters/stick.js"></script>
  <script src="characters/cast.js"></script>   <!-- the story cast + acting library -->
  <script src="sets/props.js"></script>
  <script src="sets/scenes.js"></script>
  <script src="sets/places.js"></script>       <!-- 7 story places -->
  <script src="engine/story.js"></script>      <!-- shot sizes, camera moves, cuts, subtitles, sound cues -->
  <script src="film.js"></script>
</body>
</html>
````
