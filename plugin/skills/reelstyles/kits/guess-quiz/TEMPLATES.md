# Countdown guessing quiz: starter files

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
  <title>countdown guessing quiz 16:9</title>
  <!-- templates/index.html: 16:9 (1920 x 1080, 30 fps). Copy to the kit root (or vertical.html for 9:16), then edit film.js. -->
  <link rel="stylesheet" href="fonts/fonts.css">
  <style>
    html, body { margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #000; }
    #c { display: block; width: 1920px; height: 1080px; }
  </style>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <script>window.__timelines = window.__timelines || {};</script>
</head>
<body>
  <!-- data-duration must equal the sum of the beats in film.js (4 x (1.3 + 5.1) = 25.6) -->
  <div id="root" data-composition-id="main" data-start="0" data-duration="25.6" data-width="1920" data-height="1080">
    <canvas id="c" width="1920" height="1080"></canvas>
    <!-- sound: add an <audio> clip here, see RENDER.md -->
  </div>
  <script src="engine/runtime.js"></script>
  <script src="sets/look.js"></script>
  <script src="sets/items.js"></script>
  <script src="sets/scenes.js"></script>
  <script src="sets/stage.js"></script>
  <script src="characters/cast.js"></script>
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
  <title>countdown guessing quiz 9:16</title>
  <!-- templates/vertical.html: 9:16 (1080 x 1920, 30 fps). cp templates/vertical.html index.html && cp templates/film-v.js film.js, then edit film.js. -->
  <link rel="stylesheet" href="fonts/fonts.css">
  <style>
    html, body { margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #000; }
    #c { display: block; width: 1080px; height: 1920px; }
  </style>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <script>window.__timelines = window.__timelines || {};</script>
</head>
<body>
  <!-- data-duration must equal DUR in film.js (the sum of the beats) -->
  <div id="root" data-composition-id="main" data-start="0" data-duration="36.8" data-width="1080" data-height="1920">
    <canvas id="c" width="1080" height="1920"></canvas>
    <!-- sound: add an <audio> clip here, see STYLE.md -->
  </div>
  <script src="engine/runtime.js"></script>
  <script src="engine/safe.js"></script>   <!-- vertical layout guard: label band, end card, layout QA (tools/layout-check.mjs) -->
  <script src="sets/items.js"></script>
  <script src="sets/stage.js"></script>
  <script src="characters/cast.js"></script>   <!-- the hero: the round's item, fitted big (Hero) -->
  <script src="film.js"></script>
</body>
</html>
````

### `templates/film.js`

````js
// templates/film.js: the sample film (about 25 s): four difficulty bands, one round each.
// Edit: band order, items, prompts. Total = sum of beat lengths = data-duration in the html.
const TOTAL = 4;
const PLAN = [
  { band: 'easy', item: 'apple', prompt: 'WHAT FRUIT IS IT?' },
  { band: 'medium', item: 'elephant', prompt: 'WHICH ANIMAL?' },
  { band: 'hard', item: 'pineapple', prompt: 'NAME THE SHADOW!' },
  { band: 'impossible', item: 'sweden', prompt: 'WHICH FLAG?' },
];
PLAN.forEach((p, i) => {
  beat(1.3, (L, d) => titleCard(L, d, { band: p.band, level: i + 1, sub: '3 SECONDS PER ROUND' }));
  beat(ROUND_LEN, (L) => quizRound(L, { ...p, n: i + 1, score: i, total: TOTAL }));
});
mountFilm(PLAN.length * (1.3 + ROUND_LEN));
````

### `templates/film-v.js`

````js
// =====================================================================
//  templates/film-v.js: the 36.8 s VERTICAL (1080x1920) quiz Short. Copy it to the project root as film.js next to
//  templates/vertical.html (as index.html). The 16:9 sample stays templates/film.js.
//  7 rounds of 4.6 s (easy x2, medium x2, hard x2, impossible x1), a 1.0 s title card before medium, hard and impossible.
//  Frame 0 is round 1 mid-drop (no opening title). Every round shows 4 sets: calm, burst, danger, win (sets/stage.js quizRoundV),
//  so a new picture lands every <= 1.3 s. The last round's payoff keeps playing under the end card (DUR - 2).
//  Edit: PLAN ({ band, item, prompt, pose }); DUR = sum of the beats = data-duration in index.html.
// =====================================================================
const PLAN = [
  { band: 'easy', item: 'banana', prompt: 'WHAT FRUIT IS IT?', pose: 'walk' },
  { band: 'easy', item: 'fish', prompt: 'NAME THIS ANIMAL', pose: 'idle' },
  { band: 'medium', item: 'cat', prompt: 'WHO IS THIS?', pose: 'walk' },
  { band: 'medium', item: 'elephant', prompt: 'WHICH ANIMAL?', pose: 'idle' },
  { band: 'hard', item: 'strawberry', prompt: 'WHAT IS THIS?', pose: 'walk' },
  { band: 'hard', item: 'pineapple', prompt: 'WHAT FRUIT IS IT?', pose: 'idle' },
  { band: 'impossible', item: 'sweden', prompt: 'WHICH FLAG?', pose: 'idle' },
];
const TAIL = 1.6, TITLE = 1.0, levels = ['easy', 'medium', 'hard', 'impossible'];
PLAN.forEach((p, i) => {
  if (i > 0 && p.band !== PLAN[i - 1].band) beat(TITLE, (L, d) => titleCard(L, d, { band: p.band, level: levels.indexOf(p.band) + 1, sub: '3 SECONDS EACH' }));
  beat(ROUND_LEN + (i === PLAN.length - 1 ? TAIL : 0), (L) => quizRound(L, { ...p, n: i + 1, score: i, total: PLAN.length }));
});
const DUR = Math.round(_t * 100) / 100;   // 36.8
endCard(DUR - 2, DUR, ['Made by Claude Code', 'No video model']);
mountFilm(DUR);
````
