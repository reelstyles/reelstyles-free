# Whiteboard explainer: starter files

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
  <title>whiteboard film</title>
  <style>
    @font-face { font-family: "Architects Daughter"; font-weight: 400; font-display: block; src: url("fonts/ArchitectsDaughter-Regular.ttf") format("truetype"); }
    html, body { margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #f7f6f1; }
    #c { display: block; width: 1920px; height: 1080px; }
  </style>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <script>window.__timelines = window.__timelines || {};   // HyperFrames lint wants the registry declared in the page</script>
</head>
<body>
  <!-- data-duration must equal DUR in film.js -->
  <div id="root" data-composition-id="main" data-start="0" data-duration="11" data-width="1920" data-height="1080">
    <canvas id="c" width="1920" height="1080"></canvas>
    <!-- sound: add an <audio> clip here, see RENDER.md -->
  </div>
  <script src="fonts/ems-tech.js"></script>
  <script src="engine/wb.js"></script>
  <script src="engine/look.js"></script>
  <script src="engine/safe.js"></script>
  <script src="characters/cast.js"></script>
  <script src="sets/sets.js"></script>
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
  <title>whiteboard film (vertical 9:16)</title>
  <style>
    @font-face { font-family: "Architects Daughter"; font-weight: 400; font-display: block; src: url("fonts/ArchitectsDaughter-Regular.ttf") format("truetype"); }
    html, body { margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #f7f6f1; }
    #c { display: block; width: 1080px; height: 1920px; }
  </style>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <script>window.__timelines = window.__timelines || {};   // HyperFrames lint wants the registry declared in the page</script>
</head>
<body>
  <!-- data-duration must equal DUR in film.js -->
  <div id="root" data-composition-id="main" data-start="0" data-duration="32" data-width="1080" data-height="1920">
    <canvas id="c" width="1080" height="1920"></canvas>
    <!-- sound: add an <audio> clip here, see RENDER.md -->
  </div>
  <script src="fonts/ems-tech.js"></script>
  <script src="engine/wb.js"></script>
  <script src="engine/look.js"></script>
  <script src="engine/safe.js"></script>   <!-- vertical layout guard: label placement, end card, layout QA (tools/layout-check.mjs) -->
  <script src="characters/cast.js"></script>   <!-- Max, the marker-drawn hero -->
  <script src="sets/sets.js"></script>   <!-- scene recipes: full places for any story -->
  <script src="film.js"></script>
</body>
</html>
````

### `templates/film.js`

````js
// =====================================================================
//  templates/film.js: an 11 s whiteboard demo. Copy it to the project root next to index.html and replace the content.
//  Pattern: register everything with times (write / draw / highlight / erase / magnet / caption), set the camera keys,
//  then mount(DUR) last. World = pixels; region A is the title board, region B (x + 2200) holds the diagram.
// =====================================================================
const DUR = 11;
const OX = 2200;                       // region B offset: distance on the board = distance in the argument

ghosts(-300, -200, 2000, 1400, 14, 3);   // faint leftovers of old lessons, region A
ghosts(OX - 200, -200, 2300, 1400, 14, 9);

// ---- A: title (0 - 3.2 s) ----
const a = write('SNOWBALL', 960, 450, { size: 175, anchor: 'c', t0: 0.25, dur: 1.5 });
draw(underline(a.x0, a.x1, 520), 1.8, 0.45, { col: 'hot', w: 12 });
write('how money grows on its own', 960, 660, { size: 74, anchor: 'c', t0: 2.0, dur: 1.2, col: 'ink' });

// ---- B: the graph (3.6 - 9 s) ----
const gx = OX, gy = 800;                    // graph origin
draw(axes(gx, gy, 1100, 560), 3.7, 0.9, { col: 'ink', w: 9 });
write('years', gx + 1100, gy + 70, { size: 46, anchor: 'r', t0: 4.5, dur: 0.5 });
write('€', gx - 40, gy - 560, { size: 56, anchor: 'r', t0: 4.6, dur: 0.3 });
const saving = (x) => gy - 30 - (x - gx) * 0.28;
const growth = (x) => gy - 30 - 14 * (Math.exp((x - gx) / 285) - 1);
draw(fn(saving, gx + 20, gx + 1000, 12), 5.0, 1.0, { col: 'ink', w: 9 });
draw(fn(growth, gx + 20, gx + 1000, 40), 5.4, 1.9, { col: 'sig', w: 10 });
write('saving', gx + 700, saving(gx + 700) + 70, { size: 42, t0: 6.1, dur: 0.5, col: 'ink' });
write('investing', gx + 560, growth(gx + 560) - 130, { size: 50, anchor: 'r', t0: 7.0, dur: 0.7, col: 'sig' });
// a magnet coin rides the curve, drops with a clack
magnet({ col: 'hot', r: 40, label: '€', keys: [[5.4, gx + 20, growth(gx + 20) - 10, 1], [5.9, gx + 20, growth(gx + 20) - 10, 0], [6.1, gx + 20, growth(gx + 20) - 10, 0], [7.3, gx + 640, growth(gx + 640) - 10, 0.35], [7.5, gx + 640, growth(gx + 640) - 10, 0], [8.4, gx + 1000, growth(gx + 1000) - 14, 0]] });
// the gap: highlighter + a circled answer
highlight(gx + 900, growth(gx + 1000), 110, saving(gx + 1000) - growth(gx + 1000), 7.7, 0.6);
draw(circle(gx + 955, (growth(gx + 1000) + saving(gx + 1000)) / 2, 120, 165), 8.2, 0.7, { col: 'hot', w: 9 });
write('the gap', gx + 700, growth(gx + 1000) + 40, { size: 56, anchor: 'c', t0: 8.7, dur: 0.6, col: 'hot' });
// the eraser rubs out the title region's subtitle at the end, seen from the pulled-back full-board view (a faint ghost stays)
erase(9.9, 10.7, 330, 600, 1260, 100);

// ---- subtitles ----
caption('Money can grow in two very different ways.', 0.3, 3.3);
caption('Saving adds a little. Investing multiplies.', 4.4, 7.8);
caption('The gap between them is time.', 8.0, 10.8);

// ---- camera: hold, whip to B, push to the curve, pull back to the whole board ----
cam([[0, 960, 540, 1, -0.006], [2.9, 980, 550, 1.05, 0], [3.7, OX + 560, 520, 1.0, 0.012], [5.2, OX + 560, 520, 1.0, 0], [7.6, OX + 700, 560, 1.28, 0], [8.9, OX + 760, 560, 1.28, 0], [9.9, OX / 2 + 700, 540, 0.62, 0], [11, OX / 2 + 700, 540, 0.62, 0]]);

mount(DUR);
````

### `templates/film-v.js`

````js
// =====================================================================
//  templates/film-v.js: the 32 s VERTICAL (1080x1920) whiteboard Short, VS proverb format: "Save first, spend the rest".
//  Copy it to the project root as film.js next to templates/vertical.html (as index.html). The 16:9 sample stays templates/film.js.
//  One hero (Max, characters/cast.js, s 0.82 = ~700 px, 35-40% of the frame: owner 12-11, wide not zoomed) and six board sets drawn in marker around him:
//  payday desk · shop · jar shelf · rain street · chart · house. Every picture is 2 s in its own spot on the board
//  (PIC_X apart, so no picture sees another), a hard cut with a 0.3 s slide-in (shot()), a new pose, and one label above his head.
//    0-4 payday · 4-8 shop · 8-12 jar · 12-16 rain · 16-20 chart · 20-24 house · 24-28 payday + shop again · 28-32 house (end card 30)
//  Picture-local px: camera centre (540, 1000) at zoom 1 → screen = local - (0, 40); floor y 1540 (screen ~1500), head top ~ y 600.
//  The set sits on the side Max faces: side 'R' = x 600-1000 (Max at x 380, dir 1), 'L' = x 80-480 (Max at x 700, dir -1).
// =====================================================================
const DUR = 32, PIC_X = 1700, FLOOR = 1540;
const O = (k) => [k * PIC_X, 0];
const mv = (o, shapes) => shapes.map((p) => p.map((v, i) => v + o[i % 2]));
const D = (o, shapes, t0, dur, opt = {}) => draw(mv(o, shapes), t0, dur, opt);
const Wr = (o, str, x, y, opt) => write(str, o[0] + x, o[1] + y, opt);
const HL = (o, x, y, w, h, t0, dur, col = PAL.hi, nopen = false) => highlight(o[0] + x, o[1] + y, w, h, t0, dur, col, nopen);
const coin = (o, keys, r = 54) => magnet({ col: '#e0a020', r, label: '$', keys: keys.map(([t, x, y, l]) => [t, o[0] + x, o[1] + y, l]) });
const sx = (side, x) => (side === 'R' ? 600 + x : 80 + x);   // set x (0-400) on the side Max faces
const pre = (T) => ({ t0: T - 1.3, dur: 1.0 });               // the set is drawn before the camera arrives (no pen)
function room(o, T, seed) {                                   // floor line + hatch, faint old lessons on the board
  ghosts(o[0] - 60, 60, 1200, 1500, 6, seed);
  D(o, [[-140, FLOOR, 300, FLOOR + 3, 700, FLOOR - 2, 1220, FLOOR + 2]], T - 1.3, 0.3, { nopen: true, w: 12 });
  HL(o, -140, FLOOR + 14, 1360, 420, T - 1.2, 0.3, '#d9dde4', true);   // the floor is a soft grey wash: no empty white band under the feet
  D(o, [[60, FLOOR + 70, 200, FLOOR + 70], [420, FLOOR + 110, 640, FLOOR + 110], [820, FLOOR + 60, 980, FLOOR + 60]], T - 1.0, 0.3, { nopen: true, col: PAL.ghost, w: 9 });
}
// ---- the six sets (strokes; fills are highlighter swipes)
function payday(o, T, side) {
  const p = pre(T), x = (v) => sx(side, v);
  D(o, box(x(60), 640, 290, 300, 16), p.t0, 0.3, { nopen: true });                       // wall calendar
  HL(o, x(66), 646, 278, 70, p.t0 + 0.2, 0.2, PAL.hot, true);
  Wr(o, 'PAY', x(205), 700, { size: 56, anchor: 'c', t0: p.t0 + 0.3, dur: 0.2, nopen: true });
  for (let r = 0; r < 3; r++) D(o, [[x(95), 790 + r * 55, x(315), 790 + r * 55]], p.t0 + 0.4 + r * 0.05, 0.1, { nopen: true, col: PAL.ghost, w: 8 });
  D(o, [[x(0), 1180, x(400), 1180], [x(30), 1180, x(30), FLOOR], [x(370), 1180, x(370), FLOOR]], p.t0 + 0.5, 0.4, { nopen: true });   // desk
}
function shop(o, T, side) {
  const p = pre(T), x = (v) => sx(side, v);
  D(o, box(x(10), 760, 390, 780, 6), p.t0, 0.3, { nopen: true });                         // shop front
  for (let i = 0; i < 4; i++) HL(o, x(14 + i * 98), 700, 50, 110, p.t0 + 0.2 + i * 0.05, 0.1, PAL.hot, true);   // striped awning
  D(o, [[x(-10), 700, x(420), 700], [x(-10), 810, x(420), 810]], p.t0 + 0.3, 0.2, { nopen: true });
  D(o, box(x(50), 880, 300, 210, 10), p.t0 + 0.45, 0.2, { nopen: true });                // window
  Wr(o, 'SALE', x(200), 1010, { size: 84, anchor: 'c', t0: p.t0 + 0.6, dur: 0.3, col: 'hot', nopen: true });
}
function jarShelf(o, T, side) {
  const p = pre(T), x = (v) => sx(side, v);
  D(o, [[x(-10), 1250, x(410), 1250], [x(40), 1250, x(40), FLOOR], [x(360), 1250, x(360), FLOOR]], p.t0, 0.3, { nopen: true });   // table
  D(o, [[x(80), 860, x(70), 1230, x(330), 1230, x(320), 860], [x(70), 860, x(330), 860]], p.t0 + 0.3, 0.3, { nopen: true });   // jar
  D(o, box(x(100), 800, 200, 60, 12), p.t0 + 0.6, 0.2, { nopen: true, col: 'sig' });    // lid
  HL(o, x(104), 804, 192, 52, p.t0 + 0.7, 0.15, PAL.sig, true);
}
function rainStreet(o, T, side) {
  const p = pre(T), x = (v) => sx(side, v);
  D(o, curve([x(40), 820, x(30), 740, x(100), 690, x(160), 640, x(250), 610, x(330), 650, x(370), 710, x(410), 760, x(390), 820, x(40), 820], 8), p.t0, 0.5, { nopen: true, w: 14 });   // cloud
  HL(o, x(50), 660, 340, 150, p.t0 + 0.5, 0.25, '#9fb2c8', true);
  D(o, [[x(30), 1380, x(30), FLOOR], ...circle(x(30), 1360, 26)], p.t0 + 0.6, 0.2, { nopen: true });   // a bollard
  D(o, circle(x(250), FLOOR - 10, 150, 22), p.t0 + 0.8, 0.2, { nopen: true, col: 'sig' });   // puddle
}
function chart(o, T, side) {
  const p = pre(T), x = (v) => sx(side, v);
  D(o, box(x(-10), 780, 420, 660, 12), p.t0, 0.3, { nopen: true, col: PAL.ghost, w: 9 });   // the sheet
  D(o, axes(x(50), 1380, 330, 520), p.t0 + 0.3, 0.3, { nopen: true });
  Wr(o, '$', x(80), 900, { size: 90, t0: p.t0 + 0.6, dur: 0.2, nopen: true, col: 'hot' });
  Wr(o, 'years', x(390), 1440, { size: 60, anchor: 'r', t0: p.t0 + 0.7, dur: 0.2, nopen: true });
}
function house(o, T, side) {
  const p = pre(T), x = (v) => sx(side, v);
  D(o, [[x(30), 1130, x(30), FLOOR], [x(370), 1130, x(370), FLOOR]], p.t0, 0.2, { nopen: true });
  D(o, [[x(-10), 1150, x(200), 900, x(410), 1150, x(-10), 1150]], p.t0 + 0.2, 0.3, { nopen: true, col: 'hot', w: 14 });   // roof
  HL(o, x(60), 1060, 280, 80, p.t0 + 0.4, 0.2, PAL.hot, true);
  D(o, box(x(150), 1320, 100, 220, 8), p.t0 + 0.5, 0.2, { nopen: true });                // door
  D(o, box(x(60), 1200, 80, 80, 6), p.t0 + 0.6, 0.1, { nopen: true });
  D(o, box(x(260), 1200, 80, 80, 6), p.t0 + 0.65, 0.1, { nopen: true });
  HL(o, x(64), 1204, 72, 72, p.t0 + 0.75, 0.1, PAL.hi, true); HL(o, x(264), 1204, 72, 72, p.t0 + 0.8, 0.1, PAL.hi, true);
}
// ---- one picture: set + action + Max + label + camera key
const SH = [];
function pic(k, set, side, o) {
  const T = k * 2, B = O(k), t1 = o.t1 ?? T + 2, hx = side === 'R' ? 380 : 700;
  room(B, T, 3 + k * 7); set(B, T, side);
  if (o.act) o.act(B, T, (v) => sx(side, v));
  hero(T, t1, { x: B[0] + hx, y: FLOOR, s: 0.82, dir: side === 'R' ? 1 : -1, pose: o.pose, ex: o.ex, hold: o.hold });
  label(o.label, T + (k === 0 ? -0.2 : 0.05), Math.min(t1, DUR - 2), { col: o.col || 'ink' });
  const z = o.z ?? (k % 2 ? 1.04 : 0.98);
  SH.push([T, B[0] + 540 + (o.dx || 0), 1000, z, k % 2 ? 0.01 : -0.01, side === 'R' ? 170 : -170, z * 1.045]);   // slides in from the side away from Max
}
const P = (name) => () => name;

// 0-4 PAYDAY: spend first vs save first
pic(0, payday, 'R', { label: 'SPEND FIRST', col: 'hot', ex: 'happy', pose: (u) => (Math.floor(u * 3) % 2 ? 'cheer' : mixPose('cheer', 'reach', 0.4)),
  act: (o, T, x) => {
    [[330, 640, 120, 1180], [430, 600, 760, FLOOR - 40], [300, 620, -40, 900], [470, 660, 980, 1300]].forEach(([a, b, c, d], i) =>
      coin(o, [[T - 0.4 + i * 0.25, a, b, 1], [T + 0.5 + i * 0.25, (a + c) / 2, b - 140, 1], [T + 1.1 + i * 0.25, c, d, 0.6], [T + 1.4 + i * 0.25, c, d + 30, 0]], 46));
    D(o, [[260, 560, 220, 500], [520, 560, 560, 500], [390, 520, 390, 470]], T + 0.1, 0.4, { col: 'hot', w: 11 });   // flung lines
  } });
pic(1, payday, 'L', { label: 'SAVE FIRST', col: 'sig', ex: 'firm', pose: blend('reach', 'point', 0.6, 1.0),
  act: (o, T, x) => {
    D(o, [[x(130), 1000, x(120), 1170, x(290), 1170, x(280), 1000], [x(120), 1000, x(290), 1000]], T - 1.0, 0.3, { nopen: true, col: 'sig', w: 14 });   // jar on the desk
    Wr(o, 'SAVE', x(205), 1120, { size: 54, anchor: 'c', t0: T - 0.6, dur: 0.2, nopen: true, col: 'sig' });
    coin(o, [[T, x(205), 860, 1], [T + 0.7, x(205), 1080, 0], [T + 2, x(205), 1080, 0]], 46);
    HL(o, x(126), 1130, 160, 36, T + 0.8, 0.4);
    D(o, check(x(205), 820, 90), T + 1.0, 0.4, { col: 'sig', w: 14 });
  } });
// 4-8 SHOP: buy it all vs buy the rest
pic(2, shop, 'R', { label: 'BUY IT ALL', col: 'hot', ex: 'happy', pose: 'push', dx: 20,
  act: (o, T, x) => {
    D(o, [[x(-150), 980, x(-60), 1060, x(20), 1360, x(330), 1360, x(360), 1110, x(-30), 1110], ...circle(x(60), 1470, 34), ...circle(x(290), 1470, 34), [x(20), 1360, x(60), 1436], [x(330), 1360, x(290), 1436]], T - 1.0, 0.4, { nopen: true });   // cart
    [[0, 1000, 140, 110], [150, 960, 120, 150], [60, 880, 110, 120], [200, 860, 110, 100]].forEach(([bx, by, bw, bh], i) => { D(o, box(x(bx), by, bw, bh, 6), T + 0.1 + i * 0.3, 0.25, { col: i % 2 ? 'hot' : 'ink' }); HL(o, x(bx) + 6, by + 6, bw - 12, bh - 12, T + 0.3 + i * 0.3, 0.12, i % 2 ? PAL.hot : PAL.hi); });
  } });
pic(3, shop, 'L', { label: 'BUY THE REST', col: 'sig', ex: 'happy', pose: (u) => walk(u), hold: 'bag',
  act: (o, T, x) => { D(o, box(x(240), 1180, 140, 90, 10), T + 0.2, 0.3, { col: 'sig' }); Wr(o, '$5', x(310), 1248, { size: 64, anchor: 'c', t0: T + 0.5, dur: 0.3, col: 'sig' }); D(o, check(x(120), 1240, 100), T + 0.9, 0.4, { col: 'sig', w: 14 }); } });
// 8-12 JAR: empty vs full
pic(4, jarShelf, 'R', { label: 'EMPTY JAR', col: 'hot', ex: 'sad', pose: blend('idle', 'slump', 0, 0.6), z: 1.0,
  act: (o, T, x) => { Wr(o, '$0', x(200), 1110, { size: 150, anchor: 'c', t0: T + 0.2, dur: 0.7, col: 'hot' }); D(o, [[x(80), 880, x(160), 960], [x(160), 880, x(100), 960], [x(120), 875, x(130), 960]], T + 1.0, 0.5, { col: PAL.ghost, w: 7 }); } });
pic(5, jarShelf, 'L', { label: 'FULL JAR', col: 'sig', ex: 'happy', pose: blend('reach', 'cheer', 0.9, 1.3),
  act: (o, T, x) => {
    HL(o, x(82), 900, 238, 320, T - 0.9, 0.5, PAL.hi, true);
    [0, 1, 2].forEach((i) => coin(o, [[T + i * 0.35, x(130 + i * 70), 640, 1], [T + 0.45 + i * 0.35, x(130 + i * 70), 1000 - i * 40, 0], [T + 2, x(130 + i * 70), 1000 - i * 40, 0]], 44));
    Wr(o, '$$$', x(200), 1170, { size: 90, anchor: 'c', t0: T + 0.9, dur: 0.6, col: 'ink' });
  } });
// 12-16 RAIN: no fund vs a fund
const rain = (o, T, xs, y0, y1, n) => { for (let i = 0; i < n; i++) { const xx = xs[0] + (xs[1] - xs[0]) * ((i * 0.618) % 1), yy = y0 + ((i * 137) % (y1 - y0)); D(o, [[xx, yy, xx - 26, yy + 90]], T + 0.05 + (i % 6) * 0.2, 0.15, { col: 'sig', w: 9, nopen: i % 2 === 0 }); } };
pic(6, rainStreet, 'R', { label: 'NO FUND: SOAKED', col: 'hot', ex: 'shock', pose: blend('shrug', 'slump', 0.8, 1.4),
  act: (o, T) => { rain(o, T, [140, 1000], 860, 1420, 26); D(o, [[300, 600, 290, 640], [470, 610, 480, 650]], T + 1.2, 0.3, { col: 'sig', w: 10 }); } });
pic(7, rainStreet, 'L', { label: 'FUND: DRY', col: 'sig', ex: 'firm', pose: 'umbrella', hold: 'umbrella', z: 1.0,
  act: (o, T) => { rain(o, T, [80, 470], 860, 1420, 12); rain(o, T, [940, 1040], 880, 1400, 4); Wr(o, 'FUND', 560, 1700, { size: 80, anchor: 'c', t0: T + 0.3, dur: 0.5, col: 'hot' }); } });
// 16-20 CHART: spent = flat vs saved = grows
pic(8, chart, 'R', { label: 'SPENT: FLAT', col: 'hot', ex: 'sad', pose: 'shrug',
  act: (o, T, x) => { D(o, [[x(60), 1330, x(200), 1325, x(370), 1332]], T + 0.1, 0.9, { col: 'hot', w: 14 }); Wr(o, '$0', x(300), 1260, { size: 84, anchor: 'c', t0: T + 1.0, dur: 0.4, col: 'hot' }); } });
pic(9, chart, 'L', { label: 'SAVED: GROWS', col: 'sig', ex: 'happy', pose: blend('idle', 'point', 0, 0.4),
  act: (o, T, x) => {
    const g = (v) => 1340 - 34 * (Math.exp((v - x(60)) / 95) - 1);
    D(o, fn(g, x(60), x(370), 30), T + 0.1, 1.2, { col: 'sig', w: 15 });
    coin(o, [[T + 0.1, x(60), g(x(60)) - 10, 1], [T + 0.4, x(60), g(x(60)) - 10, 0], [T + 1.3, x(330), g(x(330)) - 10, 0]], 42);
    D(o, circle(x(345), g(x(350)) + 60, 70, 110), T + 1.4, 0.4, { col: 'hot', w: 12 });
  } });
// 20-24 HOUSE: a year later
pic(10, house, 'R', { label: 'A YEAR LATER', col: 'ink', ex: 'happy', pose: (u) => walk(u, 1.1), z: 1.0,
  act: (o, T, x) => { D(o, dashed(80, FLOOR - 20, x(150), FLOOR - 20, 30, 24), T + 0.1, 0.8, { col: 'sig', w: 10 }); D(o, [[x(320), 900, x(320), 1060], ...box(x(300), 880, 120, 70, 8)], T + 0.6, 0.4, {}); Wr(o, 'SOLD', x(360), 935, { size: 40, anchor: 'c', t0: T + 1.0, dur: 0.4, col: 'hot' }); } });
pic(11, house, 'L', { label: 'SAVE FIRST', col: 'sig', ex: 'happy', pose: 'reach', hold: 'focus', z: 1.06,
  act: (o, T, x) => { HL(o, x(156), 1326, 88, 208, T + 0.2, 0.4); D(o, [...circle(x(232), 1440, 14)], T + 0.7, 0.2, {}); D(o, [[x(270), 1250, x(320), 1220], [x(270), 1290, x(330), 1290]], T + 1.0, 0.3, { col: 'hot', w: 10 }); } });
// 24-28 callbacks: payday saves, shop spends what is left
pic(12, payday, 'R', { label: 'EVERY PAYDAY', col: 'ink', ex: 'firm', pose: 'point',
  act: (o, T, x) => {
    D(o, [[x(130), 1000, x(120), 1170, x(290), 1170, x(280), 1000], [x(120), 1000, x(290), 1000]], T - 1.0, 0.3, { nopen: true, col: 'sig', w: 14 });
    HL(o, x(126), 1060, 160, 106, T - 0.7, 0.3, PAL.hi, true);
    D(o, circle(x(205), 830, 70, 50), T + 0.1, 0.5, { col: 'hot', w: 13 });
    coin(o, [[T + 0.3, x(205), 880, 1], [T + 1.0, x(205), 1060, 0], [T + 2, x(205), 1060, 0]], 46);
  } });
pic(13, shop, 'L', { label: 'THEN SPEND', col: 'hot', ex: 'happy', pose: (u) => (u < 0.9 ? walk(u, 1.2) : 'cheer'), hold: 'bag', z: 1.0,
  act: (o, T, x) => { D(o, check(x(200), 1240, 120), T + 0.3, 0.4, { col: 'sig', w: 16 }); D(o, [[x(140), 1360, x(260), 1360]], T + 0.8, 0.3, { col: 'hot', w: 12 }); } });
// 28-32 payoff: home, the sun comes out (end card from 30, the picture keeps playing under it)
pic(14, house, 'L', { label: 'SAVE FIRST', col: 'sig', ex: 'happy', pose: (u) => (Math.floor(u * 2.5) % 2 ? 'cheer' : mixPose('cheer', 'idle', 0.5)), t1: DUR, z: 0.98,
  act: (o, T) => {
    const sx0 = 880, sy0 = 760; D(o, circle(sx0, sy0, 70), T + 0.1, 0.4, { col: 'hot', w: 14 }); HL(o, sx0 - 50, sy0 - 50, 100, 100, T + 0.4, 0.3);
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.5; D(o, [[sx0 + Math.cos(a) * 100, sy0 + Math.sin(a) * 100, sx0 + Math.cos(a) * 150, sy0 + Math.sin(a) * 150]], T + 0.7 + i * 0.12, 0.12, { col: 'hot', w: 12 }); }
    Wr(o, 'home', 280, 1700, { size: 90, anchor: 'c', t0: T + 1.2, dur: 0.6, col: 'sig' });
  } });

shot(SH);
endCard(DUR - 2, DUR, ['Made by Claude Code', 'No video model']);
mount(DUR);
````

### `templates/film-look.js`

````js
//  templates/film-look.js: a 10 s 16:9 model of the look layer (grade turn, three scenes from sets/sets.js, one light each,
//  depth layers, snow, a live story object with track('focus'), 5 cuts with push + pan). Copy as film.js next to templates/index.html (data-duration 10).
// look-test: "Why your phone dies in the cold", 10 s, 5 shots, no voice.
//  0-2.2 night street, snow: Max under the street lamp, his phone at 20% and falling
//  2.2-4.4 closer, other side: 2%, Max shocked, it is -10 °C
//  4.4-6.6 home, cold grade: the board on the wall shows inside the battery: cold ions crawl
//  6.6-8.4 closer: the room warms, the ions race
//  8.4-10 wide payoff: the phone is back to 18%, Max cheers
const DUR = 10, X0 = 0, X1 = 5000, F = 900;

grade([[0, 'night'], [4.4, 'cold', 0.01], [7.2, 'warm', 0.8], [8.4, 'gold', 0.01]]);
street(X0, F, { mood: 'night' });
air('snow', { x: X0 - 1300, y: F - 1100, w: 2600, h: 1500, n: 140 });
interior(X1, F, { mood: 'warm', light: 'lamp', lx: -720, wallProps: [] });

// ---- the phone: a story object, drawn live so its number and bar can change
function lt_phone(x, y, s, pct, t0, t1) {   // (x, y) = bottom centre, board px
  live(t0, t1, (g, t) => {
    const p = Math.round(pct(t)), w = 170 * s, h = 300 * s;
    g.save(); g.translate(x, y);
    g.fillStyle = 'rgba(20,22,30,0.35)'; g.beginPath(); g.ellipse(0, 6, w * 0.6, 14, 0, 0, TAU); g.fill();
    g.fillStyle = '#20242b'; g.beginPath(); g.roundRect(-w / 2, -h, w, h, 22 * s); g.fill();
    const sc = p <= 5 ? '#3a1f22' : '#d7eef2'; g.fillStyle = sc; g.beginPath(); g.roundRect(-w / 2 + 12 * s, -h + 26 * s, w - 24 * s, h - 52 * s, 10 * s); g.fill();
    const bw = 104 * s, bh = 48 * s, by = -h * 0.62;   // battery icon
    g.strokeStyle = p <= 5 ? '#e0523b' : '#20242b'; g.lineWidth = 7 * s; g.strokeRect(-bw / 2, by, bw, bh); g.fillStyle = g.strokeStyle; g.fillRect(bw / 2, by + bh * 0.3, 10 * s, bh * 0.4);
    g.fillStyle = p <= 20 ? '#e0523b' : '#2a9d5c'; g.fillRect(-bw / 2 + 6 * s, by + 6 * s, (bw - 12 * s) * Math.max(0.04, p / 100), bh - 12 * s);
    g.fillStyle = p <= 5 ? '#ff8a73' : '#20242b'; g.font = `bold ${Math.round(70 * s)}px ${HAND}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`${p}%`, 0, -h * 0.3);
    g.strokeStyle = PAL.ink; g.lineWidth = 6; g.beginPath(); g.roundRect(-w / 2, -h, w, h, 22 * s); g.stroke();
    ctx.setTransform(g.getTransform()); track('focus', -w / 2, -h, w / 2, 0, 'phone'); ctx.setTransform(1, 0, 0, 1, 0, 0);
    g.restore();
  });
}
// ---- inside the battery: ions crossing, speed by temperature
function lt_battery(cx, cy, t0) {
  wash(rectW(cx - 330, cy - 230, 660, 420), '#fbf7ef', t0 - 1.2, 0.2, { a: 0.96 });                 // a board on the wall
  draw(box(cx - 330, cy - 230, 660, 420, 10), t0 - 1.2, 0.2, { nopen: true, w: 9, col: PAL.ghost });
  draw([...box(cx - 240, cy - 110, 440, 220, 18), ...box(cx + 200, cy - 40, 34, 80, 6)], t0 - 1.1, 0.3, { w: 14, nopen: true });   // the battery is there when the shot opens
  write('-', cx - 190, cy + 165, { size: 80, t0: t0 - 0.8, dur: 0.1, col: 'sig', nopen: true });
  write('+', cx + 150, cy + 165, { size: 80, t0: t0 - 0.8, dur: 0.1, col: 'hot', nopen: true });
  live(t0 + 0.6, DUR, (g, t) => {
    const warm = clamp((t - 6.9) / 1.0), sp = lerp(0.12, 1.4, warm), col = warm > 0.5 ? '#e0523b' : '#177f8c';
    for (let i = 0; i < 9; i++) {
      const lane = (i % 3) - 1, u = ((i * 0.37 + (t - t0) * sp * (0.8 + (i % 4) * 0.12)) % 1);
      const x = cx - 210 + u * 380, y = cy + lane * 55 + Math.sin(t * 4 + i) * 6;
      g.fillStyle = col; g.beginPath(); g.arc(x, y, 17, 0, TAU); g.fill(); g.strokeStyle = PAL.ink; g.lineWidth = 4; g.stroke();
      if (warm > 0.5) { g.strokeStyle = col; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 26, y); g.lineTo(x - 60, y); g.stroke(); }
    }
    ctx.setTransform(g.getTransform()); track('focus', cx - 240, cy - 110, cx + 234, cy + 110, 'battery'); ctx.setTransform(1, 0, 0, 1, 0, 0);
  });
}

// ---- 0-4.4 street
const pct1 = (t) => lerp(20, 2, EZ.io(seg(t, 0, 3.4)));
hero(0, 2.2, { x: X0 - 200, y: F, s: 0.55, dir: 1, pose: blend('point', 'reach', 0.2, 1.4), ex: 'firm', hold: 'phone' });
draw(dashed(X0 - 90, F - 400, X0 + 60, F - 330, 16, 12), -1, 0.1, { nopen: true, col: PAL.ghost, w: 7 });   // the callout of the phone in his hand
lt_phone(X0 + 170, F - 120, 1, pct1, 0, 2.2);
hero(2.2, 4.4, { x: X0 - 200, y: F, s: 0.55, dir: 1, pose: blend('point', 'slump', 0.3, 1.2), ex: 'shock', hold: 'phone' });
lt_phone(X0 + 170, F - 120, 1, pct1, 2.2, 4.4);

// ---- 4.4-10 home
lt_battery(X1 - 150, F - 420, 4.4);
hero(4.4, 6.6, { x: X1 + 330, y: F, s: 0.55, dir: -1, pose: blend('idle', 'point', 0, 0.5), ex: (u) => (u < 2.6 ? 'firm' : 'happy') });
write('slow', X1 - 420, F - 560, { size: 64, t0: 5.0, dur: 0.5, col: 'sig' });
write('fast!', X1 - 130, F - 560, { size: 64, t0: 7.3, dur: 0.5, col: 'hot' });
draw(underline(X1 - 140, X1 + 30, F - 540), 7.8, 0.3, { col: 'hot', w: 10 });
hero(8.4, DUR, { x: X1 + 250, y: F, s: 0.55, dir: 1, pose: (u) => (Math.floor(u * 3) % 2 ? 'cheer' : mixPose('cheer', 'idle', 0.4)), ex: 'happy' });
lt_phone(X1 + 560, F - 230, 0.95, (t) => lerp(2, 18, EZ.o2(seg(t, 8.4, 8.9))), 8.4, DUR);

caption('-10°C outside', 2.4, 4.3);
caption('cold ions crawl', 4.7, 6.5);
caption('warm it back up', 8.6, 9.9);

// ---- camera: 5 pictures, each a new angle that moves
shot([
  [0, X0 - 60, F - 300, 1.0, -0.006, 0, 1.12, 120, 0],
  [2.2, X0 + 60, F - 290, 1.3, 0.008, 0, 1.36, -70, 10],
  [4.4, X1 + 20, F - 330, 1.02, 0, 0, 1.08, -60, 0],
  [6.6, X1 - 260, F - 420, 1.45, -0.008, 0, 1.55, 60, 0],
  [8.4, X1 + 140, F - 320, 1.0, 0, 0, 1.06, 40, 0],
]);
mount(DUR);
````

### `templates/story-v.js`

````js
// =====================================================================
//  templates/story-v.js: a 35 s VERTICAL (1080x1920) STORY film from ONE shot list, "The Second Kite".
//  Copy it to the project root as film.js next to templates/story.html (as index.html). Read STORY.md first.
//  Lily's kite (Grandpa Gus made it) snaps loose into a tree; Gus draws a new one, they build it at night, it flies the next
//  morning, Gus falls, laughs, and ends up holding the string. Four people (lily, nora, gus, max), five places, six feelings.
//    hook 0-3.4 (the string snaps) · build 3.4-16 (loss, anger, the new plan) · turn 16-26.6 (the build, the wind wins, Gus
//    falls) · payoff 26.6-30.6 (it flies, the hug) · ending beat 30.6-35 (Gus will not let go; a pinned credit note from 33)
//  Every shot names a set, an action, a feeling and a camera move; the cut says how it comes in. Change the SHOTS, keep the rules (SHOTLIST, not SHOTS: engine/wb.js owns that name):
//  wides carry the film (main character 25-40% of the frame, standing height), close-ups are 1-2 short beats, a new picture every <= 2 s.
// =====================================================================
const DUR = 35;

// ---- this film's story objects, drawn live in the kit's marker line (paintOps = the same boiling ink as the cast)
const INKC = PAL.ink;
function kite(g, t, x, y, o = {}) {   // a diamond kite: paper, cross sticks, a tail with bows that sways; o = { s, ang, col, name, nameK, torn }
  const s = o.s ?? 1, col = o.col || PAL.hot, sw = (i) => 14 * Math.sin(t * 5 + i * 0.9) * (i / 6);
  g.save(); g.translate(x, y); g.rotate(o.ang ?? 0); g.scale(s, s); g.lineCap = 'round'; g.lineJoin = 'round';
  const tail = []; for (let i = 0; i <= 7; i++) tail.push([sw(i) + (o.torn ? i * 6 : 0), 175 + i * 42]);
  const ops = [{ pts: tail, w: 6, col: INKC },
    { pts: [[0, -150], [104, -30], [0, 180], [-104, -30], [0, -150]], w: 11, col: INKC, fill: col },
    { pts: [[0, -150], [104, -30], [0, -30], [0, -150]], w: 0, fill: 'rgba(255,255,255,0.28)', flat2: true },
    { pts: [[0, -150], [0, 180]], w: 8, col: '#6b4a2e' }, { pts: [[-104, -30], [104, -30]], w: 8, col: '#6b4a2e' }];
  for (const i of [2, 4, 6]) { const [bx, by] = tail[i]; ops.push({ pts: [[bx - 22, by - 14], [bx + 22, by + 14], [bx + 22, by - 14], [bx - 22, by + 14], [bx - 22, by - 14]], w: 5, col: INKC, fill: i === 4 ? PAL.hi : '#fbf7ef' }); }
  if (o.torn) ops.push({ pts: [[-40, -60], [-10, -20], [-30, 20], [10, 60]], w: 7, col: INKC });
  paintOps(g, ops, t, 9);
  if (o.name) {   // the name written on it with the marker (nameK 0-1 = how much is written; the pen rides the tip)
    const size = 46, S = subStrokes(o.name, size, 5150), tw = textWidth(o.name, size), k = o.nameK ?? 1, tot = S.reduce((a, q) => a + Math.max(q.L, 30), 0);
    g.save(); g.translate(-tw / 2, 40); let acc = 0, tip = null;
    for (const q of S) { const a = acc / tot, b = (acc += Math.max(q.L, 30)) / tot; if (k > a) { const kk = hand(clamp((k - a) / (b - a))); tracePath(g, q, kk, '#fbf7ef', 1); if (kk < 1) tip = strokeTip({ ...q, t0: 0, t1: 1 }, kk); } }
    if (tip && k < 1) { const m = g.getTransform(); g.setTransform(1, 0, 0, 1, 0, 0); drawMarker(g, m.a * tip[0] + m.c * tip[1] + m.e, m.b * tip[0] + m.d * tip[1] + m.f, 0.8, 0, PAL.ink, Math.sin(t * 9) * 0.03); }
    g.restore();
  }
  g.restore();
}
function kiteString(g, t, a, b, sag = 40) {   // the line from a hand to the kite, a little sag and flutter
  const mx = (a[0] + b[0]) / 2 + 6 * Math.sin(t * 7), my = (a[1] + b[1]) / 2 + sag;
  g.save(); g.strokeStyle = INKC; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(mx, my, b[0], b[1]); g.stroke(); g.restore();
}
function snapBurst(g, t, x, y, u) {   // the moment the string breaks: hot marker spikes that pop and fade
  if (u < 0 || u > 0.45) return; const k = EZ.o3(u / 0.45);
  g.save(); g.strokeStyle = PAL.hot; g.lineWidth = 10; g.lineCap = 'round'; g.globalAlpha = 1 - k * 0.7;
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.3, r0 = 20 + 40 * k, r1 = 60 + 90 * k; g.beginPath(); g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); g.stroke(); }
  g.restore();
}
const OLD_KITE = (g, t, P) => kite(g, t, P.x(-410), STORY.F - 760, { s: 0.55, ang: -0.5, col: PAL.sig, torn: true });   // stuck in the park tree
const F = STORY.F;

// ---- THE SHOT LIST: set · cast (who, x, act, ex) · size · move · cut · sub. Times come from len.
const SHOTLIST = [
  // HOOK: mid-run, the kite already pulling (frame 0 is action)
  { len: 1.8, set: 'park', time: 'day', size: 'establish', frame: 'L', move: 'truck', cut: 'hard', sub: "Lily's kite pulled hard.",
    cast: [{ who: 'lily', x: -320, to: 60, act: 'run', ex: 'happy', hold: 'spool' }],
    over: (g, t, P) => { const h = P.hand(0), k = [h[0] + 290 + 30 * Math.sin(t * 3), F - 840 + 40 * Math.sin(t * 2.2)]; kiteString(g, t, h, [k[0], k[1] + 20], 30); kite(g, t, k[0], k[1], { s: 0.62, ang: 0.25 * Math.sin(t * 2.6), col: PAL.sig }); } },
  { len: 1.6, set: 'park', time: 'day', size: 'medium', frame: 'L', move: 'shake', cut: 'smash', sub: 'Then the string snapped!',
    cast: [{ who: 'lily', x: 0, act: [[0, 'reach'], [0.45, 'surprised']], ex: [[0, 'happy'], [0.42, 'surprised']], hold: 'spool', target: [0, 0] }],
    fx: (P) => { P.cast[0].target = [P.x(260), F - 560]; },
    over: (g, t, P) => { const h = P.hand(0), u = P.u, sp = [h[0] + 190, h[1] - 230];
      if (u < 0.45) kiteString(g, t, h, [h[0] + 420, h[1] - 520], 10);
      else { const k = EZ.o3(seg(u, 0.45, 0.9)); kiteString(g, t, h, [lerp(sp[0], h[0] + 60, k), lerp(sp[1], h[1] + 120, k)], 30 + 60 * k); }
      snapBurst(g, t, sp[0], sp[1], u - 0.45); } },
  { len: 1.8, set: 'park', time: 'day', size: 'establish', frame: 'R', move: 'pull', cut: 'whip', sub: 'It flew into the old tree.',
    cast: [{ who: 'lily', x: -150, act: 'reach', ex: 'sad', hold: 'spool' }],
    fx: (P) => { P.cast[0].target = [P.x(-300), F - 640]; },
    over: (g, t, P) => { OLD_KITE(g, t, P); const h = P.hand(0); kiteString(g, t, h, [h[0] + 40, h[1] + 140], 40); } },
  { len: 1.6, set: 'park', time: 'day', mood: 'cold', size: 'close', move: 'push', cut: 'hard', sub: 'Grandpa made that kite.', mark: ['tears', 170, -20], erase: true,
    cast: [{ who: 'lily', x: -150, act: 'cry', ex: 'sad' }] },
  // BUILD: home in silence, anger, Grandpa's answer, the plan
  { len: 2.0, set: 'street', time: 'dusk', mood: 'cold', size: 'full', move: 'truck', cut: 'dip', sub: 'She walked home without a word.',
    cast: [{ who: 'nora', x: -380, to: 120, act: 'hand', ex: 'firm', partner: 1 }, { who: 'lily', x: -160, to: 340, act: 'hand', ex: 'sad', partner: 0 }] },
  { len: 1.8, set: 'home', time: 'dusk', size: 'wide', zoom: 0.9, move: 'push', cut: 'hard', sub: 'It is gone, Grandpa!', mark: ['anger', 120, -90], erase: true,
    cast: [{ who: 'lily', x: -40, act: 'stomp', ex: 'angry', talk: true, dir: 1 }, { who: 'gus', x: 330, act: 'sit', seat: 198, ex: [[0, 'neutral'], [0.5, 'surprised']], dir: -1 }] },
  { len: 1.8, set: 'home', time: 'dusk', size: 'ots', move: 'push', cut: 'hard', sub: 'Then we make a better one.',
    cast: [{ who: 'gus', x: 330, act: [[0, 'sit+talk'], [1.0, 'sit+point']], seat: 198, ex: 'happy', talk: [0, 1.0], dir: -1 }, { who: 'lily', x: 0, act: 'idle', ex: 'sad', dir: 1 }] },
  { len: 1.8, set: 'home', time: 'dusk', size: 'establish', at: 40, move: 'push', cut: 'hard', sub: 'He drew it, line by line.',
    cast: [{ who: 'lily', x: -210, act: 'idle', ex: 'surprised', dir: 1 }, { who: 'gus', x: -40, act: 'point', ex: 'happy', dir: 1 }],
    fx: (P) => {   // an easel with a sheet; the plan is drawn live by the floating marker (the kit's native move)
      const x0 = P.x(80), x1 = P.x(350), y0 = F - 820, y1 = F - 480;
      draw([[x0 + 30, y1, x0 - 10, F], [x1 - 30, y1, x1 + 10, F], [(x0 + x1) / 2, y0, (x0 + x1) / 2, F - 40]], P.T - 1, 0.2, { nopen: true, w: 12, col: '#6b4a2e' });
      wash(rectW(x0, y0, x1 - x0, y1 - y0), '#fbfaf5', P.T - 1, 0.2, {}); draw(box(x0, y0, x1 - x0, y1 - y0, 6), P.T - 1, 0.2, { nopen: true, w: 10 });
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 - 10;
      draw([[cx, cy - 130, cx + 85, cy - 25, cx, cy + 140, cx - 85, cy - 25, cx, cy - 130]], P.T + 0.15, 0.6, { col: 'hot', w: 12 });
      draw([[cx, cy - 130, cx, cy + 140], [cx - 85, cy - 25, cx + 85, cy - 25]], P.T + 0.8, 0.4, { col: 'ink', w: 10 });
      draw(curve([cx, cy + 140, cx + 30, cy + 170, cx - 10, cy + 200, cx + 40, cy + 230], 6), P.T + 1.25, 0.35, { col: 'sig', w: 9 });
    } },
  { len: 1.8, set: 'shop', time: 'day', size: 'establish', move: 'still', cut: 'match', sub: 'Red paper. Strong string.',
    cast: [{ who: 'lily', x: -230, act: 'cheer', ex: 'happy', hold: 'paper', dir: 1 }, { who: 'nora', x: 20, act: 'idle', ex: 'happy', hold: 'bag', dir: -1 }, { who: 'max', x: 230, act: 'wave', ex: 'happy', talk: true, dir: -1 }] },
  // TURN: the build at night, the name, the windy morning, the fall
  { len: 2.0, set: 'night', time: 'night', size: 'wide', move: 'focus', cut: 'dip', sub: 'They built it under the porch light.', mark: ['spark', -150, -120],
    cast: [{ who: 'gus', x: 150, act: 'sit+reach', seat: 133, ex: 'happy', dir: -1 }, { who: 'lily', x: -90, act: 'sit+reach', seat: 133, ex: 'happy', dir: 1 }],
    fx: (P) => { P.cast[0].target = [P.x(60), F - 300]; P.cast[1].target = [P.x(-20), F - 290]; },
    over: (g, t, P) => kite(g, t, P.x(25), F - 330, { s: 0.6, ang: 1.25, col: PAL.hot }) },
  { len: 1.6, set: 'night', time: 'night', size: 'wide', move: 'push', cut: 'hard', sub: 'Lily wrote her name on it.',
    cast: [{ who: 'lily', x: -150, act: 'reach', ex: 'laugh', dir: 1 }, { who: 'gus', x: 170, act: 'sit+laugh', seat: 133, ex: 'laugh', dir: -1 }],
    fx: (P) => { P.cast[0].target = [P.x(-60), F - 380]; },
    over: (g, t, P) => kite(g, t, P.x(-10), F - 430, { s: 0.72, ang: 0.08, name: 'LILY', nameK: seg(P.u, 0.15, 1.3) }) },
  { len: 1.8, set: 'park', time: 'morning', size: 'establish', move: 'panr', cut: 'card', card: 'NEXT MORNING',
    cast: [{ who: 'lily', x: -260, to: 40, act: 'walk', ex: 'happy' }, { who: 'gus', x: -500, to: -260, act: 'walk', ex: 'happy', hold: 'cane' }],
    over: (g, t, P) => { OLD_KITE(g, t, P); const h = P.hand(0); kite(g, t, h[0] + 120, h[1] - 90, { s: 0.45, ang: 0.5, name: 'LILY' }); } },
  { len: 1.6, set: 'park', time: 'morning', size: 'wide', frame: 'L', move: 'shake', cut: 'hard', sub: 'The wind pulled too hard.', mark: ['bang', -130, -80], erase: true,
    cast: [{ who: 'lily', x: 0, act: 'reach', ex: 'scared', hold: 'spool', dir: 1 }],
    fx: (P) => { P.cast[0].target = [P.x(200), F - 560]; },
    over: (g, t, P) => { const h = P.hand(0), k = [h[0] + 300 + 40 * Math.sin(t * 6), F - 470 + 70 * Math.sin(t * 4.3)]; kiteString(g, t, h, k, 0); kite(g, t, k[0], k[1], { s: 0.55, ang: 0.9 * Math.sin(t * 5), name: 'LILY' }); } },
  { len: 1.8, set: 'park', time: 'morning', size: 'establish', move: 'shake', cut: 'smash', sub: 'Grandpa grabbed it and fell!', mark: ['shock', 0, -150],
    cast: [{ who: 'lily', x: 60, act: [[0, 'reach'], [0.4, 'surprised']], ex: [[0, 'scared'], [0.4, 'surprised']], dir: 1 }, { who: 'gus', x: -40, act: [[0, 'reach'], [0.3, 'fall']], ex: [[0, 'firm'], [0.3, 'surprised']], dir: -1 }],
    fx: (P) => { P.cast[0].target = [P.x(160), F - 500]; P.cast[1].target = [P.x(-160), F - 700]; },
    over: (g, t, P) => { const h = P.hand(1), k = [P.x(-200) + 30 * Math.sin(t * 5), F - 880]; kiteString(g, t, h, k, 20); kite(g, t, k[0], k[1], { s: 0.55, ang: 0.4 * Math.sin(t * 4), name: 'LILY' }); } },
  { len: 1.8, set: 'park', time: 'morning', size: 'establish', move: 'push', cut: 'hard', sub: 'He laughed and laughed.', mark: ['spark', 140, -90], erase: true,
    cast: [{ who: 'lily', x: 120, act: 'laugh', ex: 'laugh', dir: 1 }, { who: 'gus', x: -40, act: [[0, 'lying'], [0.9, 'getup']], ex: 'laugh', dir: -1 }],
    over: (g, t, P) => { const h = P.hand(1), k = [P.x(-120) + 30 * Math.sin(t * 5), F - 840]; kiteString(g, t, h, k, 30); kite(g, t, k[0], k[1], { s: 0.5, ang: 0.3 * Math.sin(t * 3), name: 'LILY' }); } },
  // PAYOFF: it flies, the hug
  { len: 2.0, set: 'park', time: 'morning', mood: 'gold', size: 'establish', move: 'tilt', cut: 'whip', sub: 'Up, up it went!',
    cast: [{ who: 'lily', x: -260, to: 80, act: 'run', ex: 'laugh', hold: 'spool' }],
    over: (g, t, P) => { const h = P.hand(0), u = P.u / 2, k = [h[0] + 260, F - 700 - 330 * EZ.io(u)]; kiteString(g, t, h, k, 40); kite(g, t, k[0], k[1], { s: 0.6, ang: 0.2 * Math.sin(t * 2.5), name: 'LILY' }); } },
  { len: 2.0, set: 'park', time: 'morning', mood: 'gold', size: 'wide', move: 'push', cut: 'hard', sub: 'Higher than the old one.', mark: ['heart', 0, -170],
    cast: [{ who: 'lily', x: -40, act: 'hug', ex: 'content', partner: 1, dir: 1 }, { who: 'gus', x: 80, act: 'hug', ex: 'content', partner: 0, dir: -1 }, { who: 'nora', x: -300, act: 'cheer', ex: 'laugh', dir: 1 }] },
  // ENDING BEAT: Grandpa holds the string and will not let go (a credit note pinned by magnets from 33 s)
  { len: 4.4, set: 'park', time: 'morning', mood: 'gold', size: 'wide', move: 'pull', cut: 'flash', sub: 'Now Grandpa never lets go.',
    cast: [{ who: 'gus', x: 60, act: 'reach', ex: 'laugh', hold: 'spool', dir: 1 }, { who: 'lily', x: -190, act: 'cheer', ex: 'laugh', dir: 1 }],
    fx: (P) => { P.cast[0].target = [P.x(150), F - 560]; },
    over: (g, t, P) => { OLD_KITE(g, t, P); const h = P.hand(0), k = [P.x(250) + 25 * Math.sin(t * 1.7), F - 860 + 30 * Math.sin(t * 2.1)]; kiteString(g, t, h, k, 50); kite(g, t, k[0], k[1], { s: 0.62, ang: 0.15 * Math.sin(t * 2), name: 'LILY' }); } },
];

// words: paste your voice's word timings here ([{ word, start, end }, ...] from Whisper / ElevenLabs) to time the subtitles to it
const WORDS = typeof window !== 'undefined' && window.WORDS ? window.WORDS : [];
story(SHOTLIST, { words: WORDS, end: ['The End'] });
mount(DUR);
````

### `templates/story.html`

````html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>whiteboard STORY film (vertical 9:16)</title>
  <style>
    @font-face { font-family: "Architects Daughter"; font-weight: 400; font-display: block; src: url("fonts/ArchitectsDaughter-Regular.ttf") format("truetype"); }
    html, body { margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #f7f6f1; }
    #c { display: block; width: 1080px; height: 1920px; }
  </style>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <script>window.__timelines = window.__timelines || {};   // HyperFrames lint wants the registry declared in the page</script>
</head>
<body>
  <!-- data-duration must equal DUR in film.js -->
  <div id="root" data-composition-id="main" data-start="0" data-duration="35" data-width="1080" data-height="1920">
    <canvas id="c" width="1080" height="1920"></canvas>
    <!-- SOUND (STORY.md "Sound"): put audio/voice.wav, audio/music.mp3, audio/sfx.wav here as audio clips, class "clip",
         data-start 0, data-duration = DUR, data-track-index 0 / 1 / 2, data-volume 1 / 0.14 / 0.6 (copy the lines in STORY.md "Sound") -->
  </div>
  <script src="fonts/ems-tech.js"></script>
  <script src="engine/wb.js"></script>
  <script src="engine/look.js"></script>
  <script src="engine/safe.js"></script>   <!-- vertical layout guard: label placement, end card, layout QA (tools/layout-check.mjs) -->
  <script src="characters/cast.js"></script>   <!-- Max, the marker-drawn hero -->
  <script src="characters/actors.js"></script>   <!-- the story cast: lily, nora, max, gus (acting + faces) -->
  <script src="sets/sets.js"></script>   <!-- scene recipes + generic props -->
  <script src="sets/places.js"></script>   <!-- the story places: home street park school night shop bus -->
  <!-- <script src="audio/words.js"></script>   word timings for the subtitles: window.WORDS = [{word, start, end}, ...] -->
  <script src="engine/story.js"></script>   <!-- shot list → places, cast, camera, cuts, subtitles -->
  <script src="film.js"></script>
</body>
</html>
````
