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

### `templates/story-v.js`

````js
// =====================================================================
//  templates/story-v.js: a 35 s 9:16 STORY film driven by one SHOT LIST ("Nana's Big Guess").
//    cp templates/story.html index.html && cp templates/story-v.js film.js && cp templates/story-words.js words.js
//  Every shot names: a set (place), its cast with an action + an emotion, a shot size, a camera move, the cut into it.
//  Shape (STORY.md): hook in the first 2 s (action under way + the premise said) → build (practice, a failed try, a small win)
//  → turn (the night before: tears) → action (the final round, she freezes, the card) → payoff (the reveal, the hug) → ending beat.
//  Framing (owner 12-11): wide / mwide carry the film (whole figures 27-42% of the height, the place around them);
//  close + ecu are 3 single beats (13% of the film). A new picture every <= 2 s (every shot 1.4-1.9 s).
//  Subtitles: WORDS (words.js) → one line of up to 3 words in the band above the heads, the spoken word on the accent plate.
//  DUR = the sum of the shot lengths = data-duration in index.html.
// =====================================================================
const CARD_CAT = { kind: 'card', item: 'cat', sil: true, g: ['#46E39B', '#17A6D6'] };
const CARD_ELE = { kind: 'card', item: 'elephant', sil: true, g: ['#5C9BFF', '#9457FF'] };
const SHOTS = [
  // ---- HOOK: Pip bursts in with the letter, Nana jumps
  { len: 1.8, set: 'home', tod: 'day', size: 'wide', move: 'push', cut: 'hard', focus: 1, sx: 720,
    cast: [{ who: 'pip', x: 250, x1: 450, dur: 1.0, act: [[0, 'run'], [1.0, 'show']], face: 'happy', talk: [[0, 1], [1.7, 0]], prop: { kind: 'letter' } },
           { who: 'jo', x: 820, seat: true, act: [[0, 'sit'], [0.9, 'shrug']], face: [[0, 'calm'], [0.8, 'surprised']], dir: -1 }] },
  { len: 1.6, set: 'home', tod: 'day', size: 'close', move: 'push', cut: 'hard', focus: 0, sx: 620,
    cast: [{ who: 'jo', x: 820, seat: true, act: [[0, 'sit'], [0.5, 'shrug']], face: [[0, 'surprised'], [0.6, 'scared']], talk: [[0.1, 1], [1.5, 0]], dir: -1 }] },
  // ---- BUILD: the practice cards
  { len: 1.8, set: 'school', tod: 'day', size: 'mwide', move: 'truck', cut: 'whip', focus: 0,
    cast: [{ who: 'pip', x: 540, act: [[0, 'think'], [0.7, 'show']], face: [[0, 'calm'], [0.6, 'happy']], prop: CARD_CAT }] },
  { len: 1.8, set: 'park', tod: 'day', size: 'mwide', move: 'pan', cut: 'hard', focus: 0, sx: 330,
    cast: [{ who: 'jo', x: 360, seat: true, act: [[0, 'think'], [0.9, 'shrug']], face: [[0, 'calm'], [0.9, 'surprised']], talk: [[0.85, 1], [1.75, 0]] },
           { who: 'pip', x: 690, act: 'show', face: 'happy', talk: [[0, 1], [0.7, 0]], prop: CARD_CAT, dir: -1 }] },
  { len: 1.6, set: 'park', tod: 'day', size: 'ots', ots: 1, move: 'push', cut: 'hard', focus: 0, sx: 640,
    cast: [{ who: 'pip', x: 760, act: 'laugh', face: 'laugh', prop: CARD_CAT, dir: -1, talk: [[0, 0.6]] },
           { who: 'jo', x: 360, seat: true, act: 'shrug', face: 'sad', side: -1 }] },
  { len: 1.8, set: 'street', tod: 'day', size: 'wide', move: 'truck', cut: 'whip', focus: 0, follow: true, sx: 420,
    cast: [{ who: 'jo', x: 200, x1: 470, act: 'walk', face: 'happy', ease: (k) => k },
           { who: 'pip', x: 380, x1: 690, dur: 1.0, act: [[0, 'run'], [1.0, 'point']], face: 'happy' }] },
  { len: 1.8, set: 'bus', tod: 'dusk', size: 'wide', move: 'shake', cut: 'hard', focus: 0, sx: 355,
    cast: [{ who: 'jo', x: 330, y: 1600, seat: true, act: [[0, 'think'], [0.85, 'point']], face: [[0, 'calm'], [0.85, 'surprised'], [1.4, 'happy']], talk: [[0.85, 1], [1.4, 0]] },
           { who: 'pip', x: 700, y: 1600, seat: true, act: [[0, 'show'], [1.4, 'cheer']], face: [[0, 'calm'], [1.4, 'laugh']], prop: CARD_ELE, dir: -1 }] },
  // ---- TURN: the night before
  { len: 1.9, set: 'porch', tod: 'night', size: 'wide', move: 'push', cut: 'card', card: 'THE NIGHT BEFORE', focus: 0, fy: 1610,
    cast: [{ who: 'jo', x: 540, seat: true, act: 'cry', face: 'sad' }] },
  { len: 1.6, set: 'porch', tod: 'night', size: 'close', move: 'focus', cut: 'hard', focus: 0,
    cast: [{ who: 'jo', x: 540, seat: true, act: 'idle', face: 'sad', talk: [[0.1, 1], [1.4, 0]], look: 0.6 }] },
  { len: 1.8, set: 'porch', tod: 'night', size: 'mwide', move: 'truck', cut: 'hard', focus: 0, sx: 400,
    cast: [{ who: 'jo', x: 400, seat: true, act: 'hands', partner: 690, face: [[0, 'sad'], [1.0, 'happy']] },
           { who: 'pip', x: 690, seat: true, act: 'hands', partner: 400, dir: -1, face: 'happy', talk: [[0.1, 1], [1.6, 0]] }] },
  { len: 1.7, set: 'porch', tod: 'night', size: 'wide', move: 'pull', cut: 'hard', focus: 0,
    cast: [{ who: 'jo', x: 470, act: 'hug', face: 'happy', talk: [[0.2, 0]] },
           { who: 'pip', x: 640, act: 'hug', face: 'happy', dir: -1, talk: [[0.2, 1], [1.0, 0]] }] },
  // ---- ACTION: the final round
  { len: 1.8, set: 'studio', size: 'wide', move: 'push', cut: 'smash', band: 'hard', focus: 0, screen: { item: 'elephant', band: 'hard' },
    cast: [{ who: 'rosa', x: 600, act: [[0, 'wave'], [0.9, 'talk']], face: 'happy', talk: [[0.1, 1], [1.2, 0]], prop: { kind: 'mic' } }] },
  { len: 1.8, set: 'studio', size: 'mwide', move: 'shake', cut: 'hard', band: 'hard', focus: 0, sx: 230, screen: { item: 'elephant', band: 'hard', ring: [0, 3.4] },
    cast: [{ who: 'jo', x: 250, act: 'scared', face: 'scared', look: 0.8 }] },
  { len: 1.4, set: 'studio', size: 'ecu', move: 'push', cut: 'hard', band: 'hard', focus: 0, screen: { item: 'elephant', band: 'hard', ring: [-1.8, 1.6] },
    cast: [{ who: 'jo', x: 250, act: 'scared', face: 'scared', look: 0.9 }] },
  { len: 1.8, set: 'studio', size: 'wide', move: 'push', cut: 'whip', band: 'hard', focus: 0, sx: 320, screen: { item: 'elephant', band: 'hard', ring: [-3.2, 0.2] },
    cast: [{ who: 'pip', x: 320, act: [[0, 'jump'], [0.6, 'show']], face: 'happy', prop: CARD_ELE },
           { who: 'sam', x: 600, act: 'cheer', face: 'happy', dir: -1 }] },
  // ---- PAYOFF
  { len: 1.7, set: 'studio', size: 'wide', move: 'push', cut: 'match', band: 'hard', focus: 0, sx: 320, screen: { item: 'elephant', band: 'hard', reveal: 0.55 },
    cast: [{ who: 'jo', x: 320, act: 'point', face: [[0, 'surprised'], [0.6, 'happy']], talk: [[0.1, 1], [0.95, 0]] }] },
  { len: 1.8, set: 'studio', size: 'wide', move: 'pull', cut: 'flash', band: 'hard', focus: 0, sx: 360, confetti: 0, screen: { item: 'elephant', band: 'hard', reveal: -2 },
    cast: [{ who: 'jo', x: 360, act: 'cheer', face: 'laugh' },
           { who: 'rosa', x: 760, act: [[0, 'cheer'], [1.0, 'talk']], face: 'happy', dir: -1, prop: { kind: 'mic' }, talk: [[0.1, 1], [0.8, 0]] }] },
  { len: 1.8, set: 'studio', size: 'mwide', move: 'pull', cut: 'hard', band: 'hard', focus: 0, sx: 400, confetti: -1.8, screen: { item: 'elephant', band: 'hard', reveal: -4 },
    cast: [{ who: 'jo', x: 430, act: [[0, 'cheer'], [0.7, 'hug']], face: 'laugh', front: true },
           { who: 'pip', x: 760, x1: 610, dur: 0.6, act: [[0, 'run'], [0.6, 'hug']], face: 'happy', dir: -1 }] },
  // ---- ENDING BEAT: home, asleep, the trophy
  { len: 1.8, set: 'home', tod: 'night', size: 'wide', move: 'push', cut: 'dip', focus: 0, sx: 480, fy: 1610,
    cast: [{ who: 'jo', x: 420, seat: true, act: 'sleep', face: 'happy', prop: { kind: 'trophy' } },
           { who: 'pip', x: 700, seat: true, act: 'sleep', face: 'happy', dir: -1 }] },
  { len: 1.9, set: 'home', tod: 'night', size: 'mwide', move: 'pan', cut: 'hard', focus: 0, sx: 420, fy: 1640,
    cast: [{ who: 'jo', x: 420, seat: true, act: 'sleep', face: 'happy', prop: { kind: 'trophy' } },
           { who: 'pip', x: 700, seat: true, act: 'sleep', face: 'happy', dir: -1 }] },
];
const DUR = storyFilm(SHOTS, { words: WORDS });   // 35
endCard(DUR - 2, DUR, ['The End']);
mountFilm(DUR);
````

### `templates/story-words.js`

````js
// templates/story-words.js: the demo film's word timings, in the shape Whisper or ElevenLabs alignment gives ([{ word, start, end }], s).
// Your film: record or generate the voice, get its timings (STORY.md step 6), then node tools/words.mjs timings.json > words.js
const WORDS = [{"word":"Nana!","start":0.1,"end":0.47},{"word":"You","start":0.6,"end":0.75},{"word":"are","start":0.78,"end":0.93},{"word":"on","start":0.96,"end":1.07},{"word":"the","start":1.1,"end":1.25},{"word":"quiz","start":1.28,"end":1.47},{"word":"show!","start":1.5,"end":1.72},{"word":"Me?","start":1.95,"end":2.22},{"word":"I","start":2.4,"end":2.47},{"word":"cannot","start":2.5,"end":2.73},{"word":"guess","start":2.76,"end":2.96},{"word":"anything.","start":2.99,"end":3.32},{"word":"So","start":3.55,"end":3.68},{"word":"Pip","start":3.71,"end":3.88},{"word":"made","start":3.91,"end":4.11},{"word":"her","start":4.14,"end":4.31},{"word":"practice","start":4.34,"end":4.7},{"word":"cards.","start":4.73,"end":5.02},{"word":"What","start":5.3,"end":5.46},{"word":"is","start":5.49,"end":5.59},{"word":"this?","start":5.62,"end":5.82},{"word":"A...","start":6.1,"end":6.41},{"word":"teapot?","start":6.44,"end":6.92},{"word":"It","start":7.15,"end":7.38},{"word":"was","start":7.41,"end":7.7},{"word":"a","start":7.73,"end":7.89},{"word":"cat.","start":7.92,"end":8.27},{"word":"They","start":8.75,"end":9},{"word":"practised","start":9.03,"end":9.51},{"word":"everywhere.","start":9.54,"end":10.12},{"word":"On","start":10.5,"end":10.62},{"word":"the","start":10.65,"end":10.8},{"word":"bus.","start":10.83,"end":11.02},{"word":"Elephant?","start":11.25,"end":11.72},{"word":"Yes!","start":11.85,"end":12.12},{"word":"She","start":12.6,"end":12.82},{"word":"could","start":12.85,"end":13.17},{"word":"not","start":13.2,"end":13.42},{"word":"sleep.","start":13.45,"end":13.82},{"word":"I","start":14.2,"end":14.3},{"word":"am","start":14.33,"end":14.48},{"word":"too","start":14.51,"end":14.71},{"word":"old","start":14.74,"end":14.93},{"word":"for","start":14.96,"end":15.16},{"word":"this.","start":15.19,"end":15.47},{"word":"Then","start":15.85,"end":16.08},{"word":"watch","start":16.11,"end":16.37},{"word":"me.","start":16.4,"end":16.59},{"word":"I","start":16.62,"end":16.72},{"word":"will","start":16.75,"end":16.97},{"word":"help.","start":17,"end":17.27},{"word":"Deal,","start":17.7,"end":18.07},{"word":"Nana.","start":18.1,"end":18.47},{"word":"Final","start":19.35,"end":19.73},{"word":"question!","start":19.76,"end":20.37},{"word":"Three","start":21.2,"end":21.54},{"word":"seconds.","start":21.57,"end":22.07},{"word":"She","start":22.95,"end":23.17},{"word":"froze.","start":23.2,"end":23.57},{"word":"Then","start":24.35,"end":24.64},{"word":"she","start":24.67,"end":24.91},{"word":"saw","start":24.94,"end":25.18},{"word":"the","start":25.21,"end":25.45},{"word":"card.","start":25.48,"end":25.82},{"word":"Elephant!","start":26.15,"end":26.92},{"word":"Correct!","start":27.85,"end":28.47},{"word":"She","start":29.7,"end":29.92},{"word":"won.","start":29.95,"end":30.22},{"word":"Together.","start":30.45,"end":31.02},{"word":"Best","start":31.5,"end":31.83},{"word":"team","start":31.86,"end":32.2},{"word":"ever.","start":32.23,"end":32.62}];
````

### `templates/story.html`

````html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>guess-quiz story film 9:16</title>
  <!-- templates/story.html: the 9:16 STORY film (1080 x 1920, 30 fps). cp templates/story.html index.html && cp templates/story-v.js film.js
       && cp templates/story-words.js words.js, then write the shot list in film.js (STORY.md). -->
  <link rel="stylesheet" href="fonts/fonts.css">
  <style>
    html, body { margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #000; }
    #c { display: block; width: 1080px; height: 1920px; }
  </style>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <script>window.__timelines = window.__timelines || {};</script>
</head>
<body>
  <!-- data-duration must equal DUR in film.js (the sum of the shot lengths) -->
  <div id="root" data-composition-id="main" data-start="0" data-duration="35" data-width="1080" data-height="1920">
    <canvas id="c" width="1080" height="1920"></canvas>
    <!-- sound (STORY.md, Sound): add ONE audio line here: an audio element with id "mix", class "clip", data-start 0, data-duration = the film length, data-track-index 0, src audio/mix.wav -->
  </div>
  <script src="engine/runtime.js"></script>
  <script src="engine/safe.js"></script>   <!-- vertical layout guard: label band, end card, layout QA (tools/layout-check.mjs) -->
  <script src="sets/look.js"></script>
  <script src="sets/items.js"></script>
  <script src="sets/stage.js"></script>
  <script src="characters/cast.js"></script>
  <script src="characters/people.js"></script>   <!-- the story cast: pip, jo, sam, rosa + ACTS + faces -->
  <script src="sets/places.js"></script>         <!-- 7 places in 3 parallax layers + time of day -->
  <script src="engine/story.js"></script>        <!-- shot sizes, camera moves, cuts, subtitles, storyFilm() -->
  <script src="words.js"></script>               <!-- WORDS = [{ word, start, end }] from the voice (tools/words.mjs) -->
  <script src="film.js"></script>
</body>
</html>
````
