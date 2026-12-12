# Pop comic panels: starter files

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
  <title>pop comic panels film</title>
  <style>
    @font-face { font-family: "Bangers"; font-weight: 400; font-display: block; src: url("fonts/Bangers-Regular.ttf") format("truetype"); }
    html, body { margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #0d0a08; }
    #c { display: block; width: 1920px; height: 1080px; }
  </style>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <script>window.__timelines = window.__timelines || {};   // HyperFrames lint wants the registry declared in the page</script>
</head>
<body>
  <!-- data-duration must equal DUR in film.js -->
  <div id="root" data-composition-id="main" data-start="0" data-duration="15.2" data-width="1920" data-height="1080">
    <canvas id="c" width="1920" height="1080"></canvas>
    <!-- sound: add an <audio> clip here, see RENDER.md -->
  </div>
  <script src="engine/runtime.js"></script>
  <script src="engine/comic.js"></script>
  <script src="characters/hero.js"></script>
  <script src="characters/robot.js"></script>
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
  <title>pop comic panels film (vertical 9:16)</title>
  <style>
    @font-face { font-family: "Bangers"; font-weight: 400; font-display: block; src: url("fonts/Bangers-Regular.ttf") format("truetype"); }
    html, body { margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #0d0a08; }
    #c { display: block; width: 1080px; height: 1920px; }
  </style>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <script>window.__timelines = window.__timelines || {};   // HyperFrames lint wants the registry declared in the page</script>
</head>
<body>
  <!-- data-duration must equal DUR in film.js -->
  <div id="root" data-composition-id="main" data-start="0" data-duration="34" data-width="1080" data-height="1920">
    <canvas id="c" width="1080" height="1920"></canvas>
    <!-- sound: add an <audio> clip here, see RENDER.md -->
  </div>
  <script src="engine/runtime.js"></script>
  <script src="engine/safe.js"></script>   <!-- vertical layout guard: auto label placement, end card, layout QA (tools/layout-check.mjs) -->
  <script src="engine/comic.js"></script>
  <script src="characters/hero.js"></script>
  <script src="characters/robot.js"></script>
  <script src="sets/sets.js"></script>
  <script src="film.js"></script>
</body>
</html>
````

### `templates/film.js`

````js
// =====================================================================
//  film.js: a 15 s sample page. Panels (quads on a 1920 x 1080 page), one scene function per panel, a camera path that pushes
//  into each panel until it fills the frame, an overlay for things that break the border, then a page turn to the end card.
//  Edit the PANELS (scene functions + view), SHOTS (arrive/leave times) and the end card; the engine does the print look.
// =====================================================================
const DUR = 15.2, TURN0 = 13.3, TURN1 = 13.72;

// ---------- panels: pts = the quad on the page, ox/oy/w/h = its bounding box (scene coordinates are local to it),
//            view = where the camera looks (world) and the part of the panel that is guaranteed on screen (iw x ih)
const PANELS = {
  A: { pts: [[40, 40], [760, 40], [744, 520], [40, 520]], ox: 40, oy: 40, w: 720, h: 480, view: [400, 280, 700, 470] },
  B: { pts: [[788, 40], [1880, 40], [1880, 520], [772, 520]], ox: 772, oy: 40, w: 1108, h: 480, view: [1330, 280, 1060, 470] },
  C: { pts: [[40, 548], [620, 548], [636, 1040], [40, 1040]], ox: 40, oy: 548, w: 596, h: 492, view: [330, 794, 570, 480] },
  D: { pts: [[648, 548], [1320, 548], [1304, 1040], [664, 1040]], ox: 648, oy: 548, w: 672, h: 492, view: [986, 794, 650, 480] },
  E: { pts: [[1348, 548], [1880, 548], [1880, 1040], [1332, 1040]], ox: 1332, oy: 548, w: 548, h: 492, view: [1612, 794, 530, 480] },
};
const cover = (v) => Math.max(W / v[2], H / v[3]);
// shots: arrive (camera has landed) / leave (camera starts moving to the next). z0 -> z1 is a slow push during the hold.
const SHOTS = [
  { id: 'page', a: 0, d: 1.5, cx: 960, cy: 540, z0: 1.0, z1: 1.05 },
  { id: 'A', a: 1.95, d: 3.6 }, { id: 'B', a: 4.05, d: 5.9 }, { id: 'C', a: 6.35, d: 7.9 }, { id: 'D', a: 8.35, d: 10.3 }, { id: 'E', a: 10.75, d: 11.9 },
  { id: 'page2', a: 12.35, d: TURN1 + 1, cx: 960, cy: 540, z0: 1.0, z1: 1.04 },
];
SHOTS.forEach((s, i) => {
  const P = PANELS[s.id];
  if (P) { const z = cover(P.view); s.cx = P.view[0]; s.cy = P.view[1]; s.z0 = z * 0.93; s.z1 = z * 1.03; s.pan = [(i % 2 ? -1 : 1) * 14, 6]; P.arr = s.a; P.z1 = s.z1; }
  const v = P ? P.view : null;
  if (P) { const hw = W / 2 / s.z1 - 22, hh = H / 2 / s.z1 - 22; P.safe = { x0: P.view[0] - P.ox - hw, x1: P.view[0] - P.ox + hw, y0: P.view[1] - P.oy - hh, y1: P.view[1] - P.oy + hh }; }
  s.pan = s.pan || [0, 0];
});
function hold(s, u) { return { cx: s.cx + s.pan[0] * u, cy: s.cy + s.pan[1] * u, z: lerp(s.z0, s.z1, u) }; }
function camAt(t) {
  for (let i = 0; i < SHOTS.length; i++) {
    const s = SHOTS[i];
    if (t >= s.a && t <= s.d) return { ...hold(s, (t - s.a) / (s.d - s.a)), rot: 0, mv: 0 };
    const n = SHOTS[i + 1];
    if (n && t > s.d && t < n.a) {
      const u = (t - s.d) / (n.a - s.d), e = EZ.io(u), A = hold(s, 1), B = hold(n, 0);
      return { cx: lerp(A.cx, B.cx, e), cy: lerp(A.cy, B.cy, e), z: Math.exp(lerp(Math.log(A.z), Math.log(B.z), e)), rot: Math.sin(u * Math.PI) * 0.012 * (B.cx > A.cx ? 1 : -1), mv: Math.sin(u * Math.PI), dx: B.cx - A.cx, dy: B.cy - A.cy };
    }
  }
  return { ...hold(SHOTS[SHOTS.length - 1], 1), rot: 0, mv: 0 };
}
// impacts shake the camera (stepped on twos)
const SHAKES = [{ t: PANELS.B.arr + 0.45, amp: 5, dur: 0.3 }, { t: PANELS.D.arr + 0.5, amp: 15, dur: 0.45 }];
function shakeAt(t) {
  let x = 0, y = 0; const f = Math.floor(t * 12 + 1e-6);
  for (const s of SHAKES) if (t >= s.t && t < s.t + s.dur) { const k = (1 - (t - s.t) / s.dur) ** 2; x += (hash(f * 1.7) - 0.5) * 2 * s.amp * k; y += (hash(f * 2.9) - 0.5) * 2 * s.amp * k; }
  return [x, y];
}

// ---------- scenes (local coordinates; t = film time, lt = time since the camera landed on this panel)
function sceneA(t, lt) {
  nightSky(720, 480, 360, 1);
  // moon with a dotted halo
  grp(20); shape(ell(560, 118, 96), [['y', 0.22]], 0, { fill: false });
  shape(ell(560, 118, 58), L.yellow, 6); shape(ell(540, 104, 12), [['y', 1], ['m', 0.35]], 0); shape(ell(580, 134, 8), [['y', 1], ['m', 0.35]], 0);
  skyline(720, 368, 2, L.dusk, 60, 150, true, 5);
  skyline(720, 420, 5, L.deep, 40, 110, true, 6);
  // rooftop
  grp(40); shape(poly([[0, 404], [720, 404], [720, 480], [0, 480]]), L.deep, 7);
  shape(poly([[0, 404], [720, 404]], false), [], 8, { fill: false });
  shape(rect(40, 350, 56, 56), L.black, 6); shape(rect(48, 372, 40, 6), L.yellow, 0, { fill: false });
  hero({ x: 508, y: 404, s: 1.05, flip: true, t, id: 41 });
  caption({ s: 'Midnight. Neon City.', x: 24, y: 96, size: 34, t0: 0.4, lt: t, maxW: 330, id: 1 });
}
function sceneB(t, lt) {
  grp(50); shape(rect(0, 0, 1108, 480), L.purple);
  sunburst(690, 220, 1200, 40, [['m', 0.45]], t * 0.02, true);
  skyline(1108, 480, 7, L.deep, 50, 150, false, 6);
  const lunge = EZ.o3(lt / 0.5);                                              // the brute leans in at the camera
  robotHead({ x: 690, y: 250, s: 1.12 * (0.84 + 0.16 * lunge) + Math.sin(t * 2) * 0.01, t, id: 51, mad: 1 });
  hero({ x: 160, y: 478, s: 0.8, t, id: 52 });
  burst({ s: 'CLANK!', x: 962, y: 110, r: 100, n: 11, seed: 3, t0: 0.5, lt, size: 56, rot: 8 });
  balloon({ s: 'Surrender, hero!', x: 330, y: 120, tail: [560, 200], size: 38, maxW: 300, t0: 0.95, lt, id: 1 });
}
function sceneC(t, lt) {
  grp(60); shape(rect(0, 0, 596, 492), L.skin);
  // helmet above the eyes and a cheek shadow below
  shape(poly([[-10, -10], [606, -10], [606, 170], [300, 140], [-10, 175]]), L.blue, 7);
  shape(poly([[-10, 330], [606, 345], [606, 500], [-10, 500]]), L.skinSh, 0, { fill: false });
  shape(poly([[-10, 200], [606, 200], [606, 318], [-10, 318]]), L.navy, 7);               // the mask band
  const look = Math.sin(t * 1.1) * 7, rp = 1 + Math.sin(t * 7) * 0.12;
  for (const ex of [168, 428]) {
    const dir = ex > 300 ? -1 : 1;
    grp(61 + ex);
    shape(blob([[ex - 78, 262], [ex - 40, 222], [ex + 40, 222], [ex + 78, 258], [ex + 30, 296], [ex - 40, 296]]), L.white, 6);
    shape(ell(ex + 6 + look, 258, 30, 30), L.cyan, 5); shape(ell(ex + 6 + look, 258, 14), L.black, 0);
    shape(ell(ex + 20 + look, 244, 7), L.white, 0);
    shape(ell(ex + 2 + look, 262, 7 * rp), L.red, 0);                                        // the robot's eye, mirrored
    shape(poly([[ex - 90 * dir, 176], [ex + 84 * dir, 220], [ex + 86 * dir, 200], [ex - 88 * dir, 158]]), L.black, 4);
  }
  // glint sweeps across the mask forever
  const gx = -140 + 900 * ((t / 1.8) % 1);
  grp(64); shape(poly([[gx, 190], [gx + 38, 190], [gx - 52, 330], [gx - 90, 330]]), L.white, 0);
  speedLines({ x: 298, y: 258, r0: 300, r1: 470, n: 26, seed: 7, w: 14 });
  balloon({ s: 'Not today.', x: 300, y: 112, tail: [300, 232], size: 42, maxW: 300, t0: 0.5, lt, id: 2 });
}
function sceneD(t, lt) {
  grp(70); shape(rect(0, 0, 672, 492), L.cyan);
  sunburst(380, 250, 900, 36, [['c', 0.3]], -t * 0.03, true);
  const hit = 0.5, post = lt - hit;
  // fist flies in on twos, then leans into the jaw
  const fx = lt < 0.34 ? -230 : lt < hit ? lerp(-230, 214, EZ.o2((q12(lt) - 0.34) / (hit - 0.34 - 0.04))) : 214 + Math.min(post, 1.5) * 10;
  const rx = post < 0 ? 0 : EZ.o3(post / 0.35) * 55 + Math.max(0, post) * 6;
  robotHead({ x: 470 + rx, y: 248 - Math.sin(post * 4) * 2, s: 0.98, rot: post < 0 ? 0 : 14 * EZ.o3(post / 0.25), t, id: 71, mad: post < 0 ? 1 : 0 });
  streaks({ x: 0, y: 60, w: 340, h: 380, dir: 1, n: 12, seed: 4 });
  fist({ x: fx, y: 262, s: 1.0, t, id: 72 });
  if (post > 0.02 && post < 0.1) shape(rect(0, 0, 672, 492), L.yellow, 0);                  // impact frame: the panel blanks for 3 frames
  sparks({ x: 360, y: 190, n: 9, r: 230, lt: post - 0.1, seed: 2 });
}
function sceneE(t, lt) {
  nightSky(548, 492, 400, 3);
  grp(80); shape(ell(110, 96, 40), L.yellow, 5);
  skyline(548, 492, 9, L.deep, 60, 130, true, 6);
  const u = clamp(lt / 1.6), px = lerp(120, 450, EZ.o2(u)) + lt * 8, py = lerp(380, 110, EZ.o2(u)) - lt * 6;
  streaks({ x: 60, y: 120, w: 300, h: 260, dir: 1, n: 10, seed: 6, paper: true });
  robotHead({ x: px, y: py, s: 0.34 * (1 - 0.25 * u), rot: lt * 240, t, id: 81, mad: 0 });
  burst({ s: 'ZOOM!', x: 190, y: 190, r: 92, n: 10, seed: 8, t0: 0.15, lt, size: 52, rot: -10 });
  caption({ s: 'Case closed.', x: 20, y: 400, size: 34, t0: 0.55, lt, maxW: 300, id: 3 });
}
PANELS.A.scene = sceneA; PANELS.B.scene = sceneB; PANELS.C.scene = sceneC; PANELS.D.scene = sceneD; PANELS.E.scene = sceneE;
const ORDER = ['A', 'B', 'C', 'D', 'E'];

// ---------- things that break the panel border (world coordinates, drawn unclipped after all panels)
function overlay(t) {
  kBegin(0, 0, t); K.safe = null;
  const B = PANELS.B, D = PANELS.D;
  // the claw reaches out of panel B over the gutter into E
  const lb = t - B.arr - 0.3;
  if (lb > 0) { const e = EZ.o3(lb / 0.5); kPush(); kTr(1790, 360, 128); kTr(-170 * (1 - e), 0); claw({ x: 0, y: 0, s: 0.72, t, curl: 0.4 + 0.3 * Math.sin(t * 2.4), id: 91 }); kPop(); }
  // BAM breaks out of the top of panel D
  burst({ s: 'BAM!', x: D.ox + 372, y: D.oy + 150, r: 200, n: 15, seed: 5, t0: D.arr + 0.55, lt: t, size: 150, rot: -7 });
}

// ---------- page
function clipQuad(c, pts) { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); }
function drawPanel(c, P, i, t) {
  const pop = spring((t - (i * 0.09 - 0.12)) / 0.35, 8, 0.5);
  if (pop <= 0.002) return;
  const cx = P.ox + P.w / 2, cy = P.oy + P.h / 2;
  c.save(); c.translate(cx, cy); c.scale(pop, pop); c.rotate((1 - pop) * 0.05 * (i % 2 ? 1 : -1)); c.translate(-cx, -cy);
  clipQuad(c, P.pts); c.save(); c.clip();
  c.fillStyle = PAPER; c.fillRect(P.ox, P.oy, P.w, P.h);
  kBegin(P.ox, P.oy, t); K.safe = P.safe; P.scene(t, t - P.arr); flush(c, t);
  c.restore();
  clipQuad(c, P.pts); c.lineWidth = 12; c.lineJoin = 'miter'; c.strokeStyle = INK.k; c.stroke();
  c.restore();
}
function drawPage1(c, t) {
  c.fillStyle = '#0d0a08'; c.fillRect(0, 0, W, H);
  ORDER.forEach((id, i) => drawPanel(c, PANELS[id], i, t));
  overlay(t); flush(c, t);
}
function drawPage2(c, t) {
  const u = t - TURN0;
  c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
  kBegin(0, 0, t); K.safe = { x0: 40, x1: W - 40, y0: 40, y1: H - 40 };
  sunburst(960, 500, 1500, 48, [['c', 0.55]], t * 0.05);
  grp(95); shape(rect(0, 0, W, 120), L.black, 0); shape(rect(0, H - 120, W, 120), L.black, 0);
  burst({ s: 'To be continued!', x: 960, y: 520, r: 420, n: 18, seed: 9, t0: TURN0 + 0.22, lt: t, size: 150, rot: -4 });
  caption({ s: 'Next: the brute returns', x: 730, y: 880, size: 44, t0: TURN0 + 0.9, lt: t, maxW: 800, id: 4 });
  flush(c, t);
}
function frame(t) {
  const c = G; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over';
  c.fillStyle = '#0d0a08'; c.fillRect(0, 0, W, H);
  const cam = camAt(Math.min(t, SHOTS[SHOTS.length - 1].a + 0.01)), [sx, sy] = shakeAt(t);
  if (t >= TURN0) drawPage2(c, t);
  if (t < TURN1) {
    const p = seg(t, TURN0, TURN1), e = EZ.i2(p), off = -W * 1.2 * e;
    if (p > 0) {                                                                   // shadow the turning page throws
      const g = c.createLinearGradient(W + off, 0, W + off + 140, 0); g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(W + off, 0, 140, H);
    }
    c.save(); c.translate(off, -40 * e); c.rotate(-0.07 * e);
    c.translate(W / 2 + sx, H / 2 + sy); c.rotate(cam.rot); c.scale(cam.z, cam.z); c.translate(-cam.cx, -cam.cy);
    drawPage1(c, t);
    c.restore();
  }
  // whoosh streaks while the camera travels between panels
  if (cam.mv > 0.05) {
    const f = Math.floor(t * 12), ang = Math.atan2(cam.dy || 0, cam.dx || 1) + Math.PI;
    c.save(); c.translate(W / 2, H / 2); c.rotate(ang); c.fillStyle = 'rgba(21,17,14,0.55)';
    for (let i = 0; i < 16; i++) { const y = (hash(i * 3.3) - 0.5) * H * 1.2, len = 300 + hash(i + f * 0.3) * 700, x = (hash(i * 1.1 + f * 0.17) - 0.5) * W * 1.3, th = (2 + hash(i * 7) * 7) * cam.mv; c.fillRect(x - len / 2, y, len, th); }
    c.restore();
  }
  paperPost(c, t);
}
mountFilm(DUR, frame);
````

### `templates/film-v.js`

````js
// =====================================================================
//  templates/film-v.js: 34 s VERTICAL 9:16 sample (1080x1920), "Brains beat brawn". Seventeen 2-second panels, each its own full-frame
//  picture (a new set, side, pose or framing every 2 s), six sets (street, roof, sky, pop, plant, dawn). Copy to film.js next to vertical.html (as index.html).
//  Scenes draw in SCREEN units (the set bleeds BL px past every edge); each panel's cam(lt) -> [cx, cy, zoom] pushes in a little (zoom 1.0-1.25).
//  HOUSE NUMBERS (they pass tools/vcheck.sh): ground g 1560-1640, hero s 2.2-2.6 = the whole hero at 25-45% of the frame on >= 70% of the film (owner 12-11: smaller, the place shows),
//    hero x 220-820 so the face stays inside x 65-940; the robot s 1.2-1.5 (it is the brute: bigger than him), tracked as the 'focus' object when it is whole.
//  Labels: vlabel() in screen space after the scene, y 400 (the label band 270-500), lettering 76 px; bursts (sound effects) are art, keep them off faces.
//  HOOK: frame 0 is mid-stomp with the fact label on it ("Never punch a steel robot"), never a title. Hard cuts with a small panel slam, no wipes.
//  1 HOOK (0-4) the brute lands, the hero shrugs   2 TRY (4-12) run, leap, CLANK, OUCH   3 LOW (12-16) it laughs, he slumps
//  4 IDEA (16-26) the cable, the plant, the plug, YANK   5 PAYOFF (26-34) it powers down, he cheers, end card over the running payoff
// =====================================================================
const DUR = 34;
const PANELS = [];   // { t0, t1, draw(t, lt), cam(lt) }
const panel = (t0, draw, cam = () => [540, 960, 1]) => PANELS.push({ t0, t1: t0 + 2, draw, cam });
const push = (cx, cy, z0, z1, dx = 0, dy = 0) => (lt) => { const u = EZ.io(lt / 2); return [cx + dx * u, cy + dy * u, lerp(z0, z1, u)]; };
const SHAKES = [{ t: 0.25, amp: 18, dur: 0.4 }, { t: 8.3, amp: 22, dur: 0.45 }, { t: 24.35, amp: 14, dur: 0.35 }];
function shakeAt(t) {
  let x = 0, y = 0; const f = Math.floor(t * 12 + 1e-6);
  for (const s of SHAKES) if (t >= s.t && t < s.t + s.dur) { const k = (1 - (t - s.t) / s.dur) ** 2; x += (hash(f * 1.7) - 0.5) * 2 * s.amp * k; y += (hash(f * 2.9) - 0.5) * 2 * s.amp * k; }
  return [x, y];
}
// props
function bulb(x, y, lt) {   // idea bulb pops above the head
  const p = spring(lt / 0.4, 8, 0.4); if (lt < 0) return;
  kPush(); kTr(x, y, Math.sin(K.t * 6) * 3, p); grp(310);
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.2; shape(limb(Math.cos(a) * 110, Math.sin(a) * 110, Math.cos(a) * (150 + 10 * Math.sin(K.t * 12 + i)), Math.sin(a) * (150 + 10 * Math.sin(K.t * 12 + i)), 9), L.yellow, 5); }
  shape(ell(0, -10, 86, 92), L.yellow, 9); shape(ell(-30, -40, 18, 26), L.white, 0);
  shape(rrect(-42, 72, 84, 52, 10), L.steel, 8); shape(poly([[-42, 92], [42, 92]], false), [], 5, { fill: false });
  kPop();
}
function plug(x, y, rot, s = 1, cable = null) {   // side view: body, two brass prongs pointing +x; cable out of the back to [x, y] local
  kPush(); kTr(x, y, rot, s); grp(320);
  if (cable) shape((p) => { p.moveTo(-70, 0); p.bezierCurveTo(-200, 10, cable[0] * 0.4, cable[1], cable[0], cable[1]); }, [], 30, { fill: false });
  shape(rect(40, -40, 70, 22), L.yellow, 6); shape(rect(40, 18, 70, 22), L.yellow, 6);
  shape(rrect(-80, -66, 130, 132, 24), L.navy, 9); shape(rect(-58, -48, 22, 96), L.blue, 0);
  kPop();
}
function zzz(x, y, t) {
  for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; txt(fitText('Z', 200, 70 + 30 * u), x + u * 90, y - u * 220, { fill: INK.c, stroke: INK.k, sw: 10 }); }
}

// 1. HOOK: the brute lands mid-stomp on frame 0
panel(0, (t, lt) => {
  setStreet(1600, { lampX: 130 });
  robot({ x: 700, y: 1600, s: 1.35, t, stomp: 1 - EZ.i2(lt / 0.25), mad: 1 });
  hero({ x: 260, y: 1600, s: 2.3, t, pose: 'idle', ex: 'shock' });
  burst({ s: 'STOMP!', x: 820, y: 1700, r: 200, n: 14, seed: 3, t0: 0.2, lt, size: 100, rot: 6 });
}, push(540, 1080, 1.0, 1.07, 0, -20));
panel(2, (t, lt) => {
  setRoof(1560, { towerX: 210, moonX: 300 });
  hero({ x: 660, y: 1560, s: 2.7, t, pose: 'idle', ex: 'smirk', flip: true });
}, push(640, 1160, 1.02, 1.1, -20, 0));
// 2. TRY: run, leap, CLANK, OUCH
panel(4, (t, lt) => {
  setStreet(1600, { lampX: 980, seed: 12 });
  const x = lerp(220, 560, lt / 2);
  streaks({ x: x - 520, y: 1000, w: 420, h: 520, dir: 1, n: 12, seed: 4 });
  hero({ x, y: 1600, s: 2.4, t, pose: 'run', ex: 'smirk' });
}, (lt) => [lerp(440, 600, lt / 2), 1080, 1.05]);
panel(6, (t, lt) => {
  setSky();
  const u = EZ.o2(lt / 2), x = lerp(440, 680, u), y = lerp(1560, 1380, u);
  streaks({ x: x - 640, y: y - 640, w: 520, h: 600, dir: 1, n: 14, seed: 6, paper: false });
  kPush(); kTr(x, y, -14); hero({ x: 0, y: 0, s: 2.6, t, pose: 'punch', ex: 'smirk' }); kPop();
  burst({ s: 'HI-YAH!', x: 330, y: 720, r: 210, n: 12, seed: 2, t0: 0.15, lt, size: 92, rot: -8 });
}, push(540, 1100, 1.0, 1.06));
panel(8, (t, lt) => {
  setStreet(1600, { lampX: 1000, seed: 17 });
  const hit = 0.3, post = lt - hit, back = post > 0 ? EZ.o3(post / 0.4) * 70 : 0;
  robot({ x: 720, y: 1600, s: 1.35, t, mad: 1 });
  hero({ x: lerp(250, 340, EZ.o2(lt / hit)) - back, y: 1600, s: 2.4, t, pose: 'punch', ex: post > 0 ? 'shock' : 'smirk' });
  if (post > 0.0 && post < 0.07) { grp(330); shape(rect(-BL, -BL, W + 2 * BL, H + 2 * BL), L.yellow, 0); }   // impact frame
  burst({ s: 'CLANK!', x: 700, y: 1060, r: 210, n: 15, seed: 5, t0: hit, lt, size: 100, rot: -7 });
  sparks({ x: 640, y: 1150, n: 9, r: 260, lt: post, seed: 2 });
}, push(580, 1080, 1.0, 1.05, 0, 10));
panel(10, (t, lt) => {
  setPop(760, 1150, { layers: L.pink, rays: [['y', 1]] });
  hero({ x: 520, y: 1640, s: 3.0, t, pose: 'shake', ex: 'ouch' });
  burst({ s: 'OUCH!', x: 250, y: 720, r: 190, n: 13, seed: 8, t0: 0.1, lt, size: 100, rot: -10 });
}, push(540, 1120, 1.0, 1.06));
// 3. LOW: it laughs, he slumps
panel(12, (t, lt) => {
  setRoof(1600, { towerX: 930, moonX: 180, seed: 4 });
  kPush(); kTr(540, 1600, Math.sin(t * 18) * 1.5); robot({ x: 0, y: 0, s: 1.5, t, mad: 0.6 }); kPop();
}, push(540, 1100, 1.0, 1.06, 0, -10));
panel(14, (t, lt) => {
  setStreet(1600, { lampX: 140, seed: 21 });
  robot({ x: 980, y: 1600, s: 1.7, t, mad: 1, track: false, flip: true });
  hero({ x: 400, y: 1600, s: 2.5, t, pose: 'slump' });
}, push(500, 1100, 1.02, 1.08, 20, 0));
// 4. IDEA: the cable, the plant, the plug, YANK
panel(16, (t, lt) => {
  setPop(470, 640, { layers: L.sky, rays: [['y', 1]] });
  hero({ x: 470, y: 1640, s: 3.0, t, pose: 'think', ex: 'think' });
  bulb(470, 640, lt - 0.5);
}, push(500, 1120, 1.0, 1.05));
panel(18, (t, lt) => {
  setStreet(1600, { lampX: 640, seed: 25 });
  robot({ x: 360, y: 1600, s: 1.2, t, mad: 1, cable: [740, -4] });
  hero({ x: 800, y: 1600, s: 2.3, t, pose: lt < 0.6 ? 'idle' : 'reach', ex: 'happy', flip: true });
}, push(520, 1100, 1.0, 1.06, 0, -10));
const PLUG_CABLE = (g) => { grp(340); shape((p) => { p.moveTo(-BL, g - 14); p.lineTo(820, g - 14); p.quadraticCurveTo(840, g - 14, 840, g - 60); p.lineTo(840, 1090); }, [], 30, { fill: false }); };
panel(20, (t, lt) => {
  setPlant(1640, { sockX: 820, sockY: 960 });
  PLUG_CABLE(1640);
  grp(341); shape(rrect(745, 880, 170, 190, 30), L.navy, 10); shape(rect(770, 900, 24, 150), L.blue, 0);
  kTrack('focus', 690, 630, 950, 1110, 'socket');
  hero({ x: lerp(230, 420, lt / 2), y: 1640, s: 2.5, t, pose: 'walk', ex: 'smirk' });
}, (lt) => [lerp(520, 600, lt / 2), 1120, 1.02]);
panel(22, (t, lt) => {
  setPlant(1640, { sockX: 820, sockY: 960 });
  PLUG_CABLE(1640);
  grp(341); shape(rrect(745, 880, 170, 190, 30), L.navy, 10); shape(rect(770, 900, 24, 150), L.blue, 0);
  hero({ x: 560, y: 1640, s: 2.5, t, pose: 'reach', ex: 'shock' });
}, push(690, 1220, 1.2, 1.26, 0, -10));
panel(24, (t, lt) => {
  setPop(700, 900, { layers: L.red, rays: [['y', 1]] });
  const yank = EZ.back(lt / 0.35), x = 400 - 40 * yank;
  kPush(); kTr(x, 1640, -10 * yank); hero({ x: 0, y: 0, s: 2.7, t, pose: 'reach', ex: 'happy' }); kPop();
  plug(x + 300, 1150 - 30 * yank, -20 * yank, 1.3, [700, 600]);
  sparks({ x: x + 460, y: 1100, n: 10, r: 280, lt: lt - 0.3, seed: 4 });
  burst({ s: 'YANK!', x: 760, y: 700, r: 200, n: 14, seed: 11, t0: 0.3, lt, size: 104, rot: 8 });
}, push(540, 1100, 1.0, 1.05));
// 5. PAYOFF: it powers down, he cheers
panel(26, (t, lt) => {
  setStreet(1600, { lampX: 960, seed: 30 });
  robot({ x: 540, y: 1600, s: 1.45, t, mad: 0.4, power: 1 - EZ.io(seg(lt, 0.2, 1.4)) });
  burst({ s: 'WHIRRR...', x: 250, y: 620, r: 190, n: 16, seed: 13, t0: 0.6, lt, size: 80, rot: -6 });
}, push(540, 1080, 1.0, 1.06, 0, 10));
const DAWN = (t, lt, x, s, ex) => {
  setDawn(1600, { sunX: 700 });
  robot({ x: 820, y: 1600, s: 1.05, t, power: 0, track: false });
  zzz(860, 860, t);
  hero({ x, y: 1600, s, t, pose: 'cheer', ex });
};
panel(28, (t, lt) => DAWN(t, lt, 360, 2.6, 'happy'), push(520, 1100, 1.0, 1.06, 10, 0));
panel(30, (t, lt) => {
  setPop(560, 1100, { layers: L.cyan, rays: [['y', 1]] });
  hero({ x: 560, y: 1640, s: 3.0, t, pose: 'cheer', ex: 'happy' });
  burst({ s: 'WIN!', x: 840, y: 760, r: 170, n: 12, seed: 15, t0: 0.15, lt, size: 100, rot: 10 });
}, push(560, 1120, 1.0, 1.05));
panel(32, (t, lt) => DAWN(t, lt, 420, 2.4, 'happy'), push(560, 1060, 1.0, 1.04));
endCard(DUR - 2, DUR, ['Made by Claude Code', 'No video model']);

// labels (screen space, the label band): the fact on frame 0, two beats, the proverb at the payoff
const LABELS = [
  { s: 'Never punch a steel robot.', t0: 0, t1: 2 },
  { s: 'Watch this!', t0: 2, t1: 4, kind: 'say', tail: [560, 760] },
  { s: 'Puny hero!', t0: 12.2, t1: 14, kind: 'shout' },
  { s: 'Steel 1. Fist 0.', t0: 14.1, t1: 16 },
  { s: 'Then he saw the cable.', t0: 16, t1: 20 },
  { s: 'Brains beat brawn.', t0: 28, t1: 32 },
];

function frame(t) {
  const c = G; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over';
  c.fillStyle = '#0d0a08'; c.fillRect(0, 0, W, H);
  const P = PANELS.find((p) => t >= p.t0 && t < p.t1) || PANELS[PANELS.length - 1], lt = t - P.t0;
  const [cx, cy, z] = P.cam(lt), [sx, sy] = shakeAt(t), slam = 1 + 0.035 * Math.max(0, 1 - lt / 0.12);   // each new panel lands with a small slam
  c.save(); c.translate(W / 2 + sx, H / 2 + sy); c.scale(z * slam, z * slam); c.translate(-cx, -cy);
  kBegin(0, 0, t); K.safe = null; P.draw(t, lt); flush(c, t);
  c.restore();
  c.setTransform(1, 0, 0, 1, 0, 0);
  kBegin(0, 0, t); for (const [i, l] of LABELS.entries()) vlabel({ ...l, t, y: l.y ?? 400, id: i }); flush(c, t);
  c.lineWidth = 26; c.strokeStyle = INK.k; c.strokeRect(13, 13, W - 26, H - 26);   // the panel border
  paperPost(c, t);
}
mountFilm(DUR, frame);
````

### `templates/story-v.js`

````js
// =====================================================================
//  templates/story-v.js: a 35 s VERTICAL 9:16 STORY film, "The Runaway Kite", driven by one SHOT LIST (engine/story.js reads it).
//  Copy to film.js next to templates/story.html (as index.html). To make your own film, keep the engine and REWRITE ONLY SHOTS
//  (STORY.md: write the shot list first, every shot names a place, an action, an emotion, a size and a move).
//  Arc: HOOK (0-4) the kite snaps loose · BUILD (4-12) the chase, the fall, tears, a hug · TURN (12-21) hand in hand, "we build a
//  new one", that night, dad brings paper · LOW (21-25) it rips, she's angry, grandpa laughs · PAYOFF (25-35) patched kite flies at
//  sunset, the family holds hands, grandpa and Mia hug under it (end card over the last 2 s).
//  Framing (owner 12-11): wides carry the film: 'wide' / 'mws' / 'ots' on >= 70% of it, 'close' only as 2 s beats.
// =====================================================================
// ---------- props (world units): the kite, its string, a roll of paper and sticks
function kite(x, y, rot, sc, o = {}) {
  kPush(); kTr(x, y, rot, sc); grp(400);
  const sw = Math.sin(K.t * 6) * 14, tail = [];
  for (let i = 0; i < 5; i++) tail.push([Math.sin(K.t * 5 + i * 0.9) * (10 + i * 5) + sw * i * 0.2, 110 + i * 46]);
  shape((p) => { p.moveTo(0, 100); for (const [tx, ty] of tail) p.lineTo(tx, ty); }, [], 4, { fill: false });
  for (const [tx, ty] of tail.slice(1)) shape(poly([[tx - 18, ty - 10], [tx, ty], [tx - 18, ty + 10]]), L.yellow, 4), shape(poly([[tx + 18, ty - 10], [tx, ty], [tx + 18, ty + 10]]), L.yellow, 4);
  shape(poly([[0, -110], [0, 0], [-80, -10]]), L.red, 0); shape(poly([[0, -110], [80, -10], [0, 0]]), L.yellow, 0);
  shape(poly([[-80, -10], [0, 0], [0, 100]]), L.yellow, 0); shape(poly([[80, -10], [0, 100], [0, 0]]), L.red, 0);
  if (o.torn) shape(poly([[10, -60], [50, -20], [30, 10], [60, 40], [20, 30]]), [], 0, { fill: true });   // the rip: bare paper
  shape(poly([[0, -110], [80, -10], [0, 100], [-80, -10]]), [], 8, { fill: false });
  shape(poly([[0, -110], [0, 100]], false), [], 5, { fill: false }); shape(poly([[-80, -10], [80, -10]], false), [], 5, { fill: false });
  if (o.patch) { shape(rect(20, -40, 46, 46), L.white, 5); shape(poly([[26, -34], [60, 0]], false), [], 3, { fill: false }); shape(poly([[60, -34], [26, 0]], false), [], 3, { fill: false }); }
  if (o.face) { shape(ell(-28, -30, 9), L.black, 0); shape(ell(28, -30, 9), L.black, 0); shape((p) => { p.moveTo(-30, 10); p.quadraticCurveTo(0, 40, 30, 10); }, [], 5, { fill: false }); }
  kPop();
}
function kiteString(x0, y0, x1, y1, sag = 60) { grp(401); shape((p) => { p.moveTo(x0, y0); p.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag, x1, y1); }, [], 4, { fill: false }); }
// where an actor's front hand is, roughly (world): for strings and props in fx
const handOf = (p, up) => { const sk = p.s * DESIGNS[p.a.who].k, f = p.a.face || 1; return up ? [p.x + f * 34 * sk, p.y - 262 * sk] : [p.x + f * 60 * sk, p.y - 150 * sk]; };
const paperRoll = () => { shape(rrect(-30, -150, 60, 190, 10), L.red, 6); shape(rect(-70, -40, 140, 14), WOOD, 4); shape(rect(-60, -70, 120, 12), WOOD, 4); };

const SHOTS = [
  // 1 HOOK: mid-run, the string snaps (frame 0 = running with the kite)
  { d: 2, place: 'park', tod: 'day', size: 'wide', move: 'truck', cut: 'hard', hit: 1.1, sub: "Grandpa's kite broke free!",
    cast: [{ who: 'kid', x: [420, 640], ease: 'lin', acts: [[0, 'run'], [1.1, 'reach']], emos: [[0, 'happy'], [1.1, 'surprised']], s: 2.7 },
           { who: 'elder', x: [250, 380], ease: 'lin', acts: [[0, 'walk'], [1.15, 'point']], up: true, emos: [[0, 'happy'], [1.2, 'surprised']] }],
    fx: (t, lt, A) => { const k = A[0], h = handOf(k, lt > 1.1), u = Math.max(0, lt - 1.1), kx = k.x + 200 + u * 220, ky = k.y - 1000 - u * 260;
      if (lt < 1.1) kiteString(h[0], h[1], kx, ky + 90, 30); else kiteString(kx - 20 - u * 60, ky + 300, kx, ky + 90, -20);
      kite(kx, ky, 8 + Math.sin(K.t * 3) * 6 + u * 20, 1.05);
      burst({ s: 'SNAP!', x: k.x + 60, y: k.y - 840, r: 160, n: 12, seed: 3, t0: 1.1, lt, size: 84, rot: -8 }); } },
  // 2 the kite sails off over the trees; she reaches, too late
  { d: 2, place: 'park', tod: 'day', size: 'wide', s: 3, move: 'tiltup', tilt: 120, cut: 'hard', sub: 'Up, up and away.',
    cast: [{ who: 'kid', x: 360, acts: [[0, 'reach']], emo: 'surprised' }],
    fx: (t, lt, A) => kite(680 + lt * 60, A[0].y - 1040 - lt * 60, 20 + lt * 10, 1.05 - lt * 0.12) },
  // 3 whip-pan: the chase down the shop street
  { d: 2, place: 'street', tod: 'day', set: { lampX: 1100 }, size: 'wide', s: 3, move: 'truck', cut: 'whip', sub: 'Mia ran after it.',
    cast: [{ who: 'kid', x: [360, 680], ease: 'lin', act: 'run', emo: 'scared' }],
    fx: (t, lt, A) => { kite(860 + lt * 30, A[0].y - 1230, 24, 0.75); streaks({ x: A[0].x - 520, y: A[0].y - 520, w: 380, h: 420, dir: 1, n: 10, seed: 7 }); } },
  // 4 smash cut: she trips
  { d: 2, place: 'street', tod: 'day', set: { lampX: 120, hydrantX: 1180 }, size: 'wide', s: 3, move: 'shake+push', feet: 1500, beat: { dx: 120, feet: 1380, roll: 2.5 }, cut: 'smash', hit: 0.4, sub: 'Then... THUD.',
    cast: [{ who: 'kid', x: [460, 600], ease: 'o3', span: [0, 0.6], acts: [[0, 'run'], [0.15, 'fall']], emos: [[0, 'scared'], [0.5, 'sad']] }],
    fx: (t, lt, A) => burst({ s: 'THUD!', x: A[0].x + 230, y: A[0].y - 620, r: 170, n: 13, seed: 5, t0: 0.4, lt, size: 92, rot: 7 }) },
  // 5 close beat: tears
  { d: 2, place: 'street', tod: 'day', set: { lampX: 900 }, size: 'close', s: 3, feet: 1560, move: 'push', cut: 'hard', sub: 'It was gone.',
    cast: [{ who: 'kid', x: 520, act: 'kneel', emo: 'sad', face: -1 }] },
  // 6 grandpa arrives and hugs her
  { d: 2, place: 'street', tod: 'day', set: { lampX: 1150 }, size: 'mws', feet: 1580, beat: { feet: 1540 }, move: 'pull', cut: 'hard', sub: "Grandpa didn't scold her.",
    cast: [{ who: 'elder', x: [320, 450], span: [0, 0.8], acts: [[0, 'walk'], [0.8, 'hug']], emos: [[0, 'sad'], [1.0, 'happy']] },
           { who: 'kid', x: 600, face: -1, acts: [[0, 'kneel'], [0.7, 'getup'], [1.3, 'hug']], emos: [[0, 'sad'], [1.5, 'happy']], z: 1 }] },
  // 7 dip to magenta: hand in hand at dusk
  { d: 2, place: 'street', tod: 'dusk', set: { lampX: 980 }, size: 'wide', move: 'truck', cut: 'dip', dip: 'm', sub: 'He took her hand.',
    cast: [{ who: 'elder', x: [220, 470], ease: 'lin', act: 'walk', emo: 'happy', hold: 1 },
           { who: 'kid', x: [360, 610], ease: 'lin', act: 'walk', emo: 'neutral', hold: 0, arm: 'back' }] },
  // 8 on the bus home: the plan
  { d: 2, place: 'bus', tod: 'dusk', size: 'mws', move: 'pan', pan: 70, cut: 'hard', say: 0, sub: "We'll build a new one.",
    cast: [{ who: 'elder', x: 400, act: 'talk', emo: 'happy' }, { who: 'kid', x: 640, face: -1, act: 'idle', emos: [[0, 'surprised'], [1.0, 'happy']] }] },
  // 9 time-jump card
  { d: 1, cut: 'card', card: 'That night...', sub: '' },
  // 10 dad walks home under the lamp with paper and sticks, mum waves from the door
  { d: 2, place: 'night', set: { houseX: 680, lampX: 120 }, tod: 'night', size: 'wide', move: 'push', cut: 'hard', sub: 'Dad brought paper and sticks.',
    cast: [{ who: 'man', x: [260, 470], ease: 'lin', act: 'walk', emo: 'happy', prop: paperRoll }, { who: 'woman', x: 770, face: -1, act: 'wave', emo: 'happy' }] },
  // 11 match cut: dad lands in the living room, everyone builds
  { d: 2, place: 'home', tod: 'night', set: { table: 560 }, size: 'mws', beat: { size: 'medium', dx: -80 }, move: 'pan', pan: 60, cut: 'match', sub: 'Everyone helped.',
    cast: [{ who: 'man', x: 300, act: 'think', emo: 'neutral' }, { who: 'kid', x: 560, act: 'carry', emo: 'happy' }, { who: 'elder', x: 760, face: -1, act: 'point', emo: 'happy' }],
    fx: (t, lt, A) => kite(560, 1580 - 330, 0, 0.9, { face: true }) },
  // 12 handheld: RIP! she's furious
  { d: 2, place: 'home', tod: 'night', set: { table: 580 }, size: 'mws', move: 'hand', cut: 'hard', hit: 0.3, say: 1, shout: true, sub: 'Oh no! It ripped!',
    cast: [{ who: 'woman', x: 330, act: 'scared', emo: 'surprised' }, { who: 'kid', x: 620, face: -1, acts: [[0, 'carry'], [0.4, 'angry']], emos: [[0, 'surprised'], [0.4, 'angry']] }],
    fx: (t, lt, A) => { kite(580, 1580 - 330, -6, 0.9, { torn: lt > 0.3 }); burst({ s: 'RIP!', x: 760, y: 900, r: 150, n: 12, seed: 9, t0: 0.3, lt, size: 92, rot: -6 }); } },
  // 13 over her shoulder, background soft: grandpa laughs, mum laughs, so does she
  { d: 2, place: 'home', tod: 'night', set: { table: 900 }, size: 'ots', cx: 690, move: 'focus+push', blur: 6, cut: 'hard', sub: 'Grandpa laughed. So did she.',
    cast: [{ who: 'elder', x: 540, face: -1, act: 'laugh', emo: 'laughing' }, { who: 'woman', x: 700, face: -1, act: 'laugh', emo: 'laughing' },
           { who: 'kid', near: true, nearX: 0.27, nearH: 0.42, act: 'laugh' }] },
  // 14 close beat: patched, with a face
  { d: 2, place: 'home', tod: 'night', set: { table: 2000 }, size: 'close', s: 3, move: 'push', cut: 'hard', sub: 'Patched. Better than new.',
    cast: [{ who: 'kid', x: 460, act: 'carry', emo: 'happy' }],
    fx: (t, lt, A) => kite(A[0].x + 150, A[0].y - 330, -8, 1.15, { patch: true, face: true }) },
  // 15 flash cut: sunset, the family runs, the kite goes up
  { d: 2, place: 'park', tod: 'dusk', size: 'wide', move: 'truck', lead: 1, cut: 'flash', sub: 'At sunset they ran.',
    cast: [{ who: 'man', x: [150, 380], ease: 'lin', act: 'run', emo: 'happy' }, { who: 'kid', x: [340, 590], ease: 'lin', act: 'run', emo: 'laughing' }],
    fx: (t, lt, A) => { const h = handOf(A[1], false), kx = A[1].x + 160, ky = A[1].y - 700 - lt * 160; kiteString(h[0], h[1], kx, ky + 90, 30); kite(kx, ky, 10 + Math.sin(K.t * 4) * 8, 1.0, { patch: true, face: true }); } },
  // 16 pull out: four in a row holding hands, the kite high
  { d: 2, place: 'park', tod: 'dusk', size: 'wide', feet: 1580, beat: { feet: 1560 }, move: 'pull', cut: 'hard', say: 1, sub: 'Look, Grandpa! It flies!',
    cast: [{ who: 'elder', x: 280, act: 'idle', emo: 'happy', hold: 1 }, { who: 'kid', x: 440, acts: [[0, 'reach']], emo: 'laughing', hold: 0, arm: 'back' },
           { who: 'woman', x: 600, act: 'cheer', emo: 'happy' }, { who: 'man', x: 750, face: -1, act: 'wave', emo: 'happy' }],
    fx: (t, lt, A) => { const h = handOf(A[1], true); kiteString(h[0], h[1], 640, 1580 - 1060, 40); kite(640, 1580 - 1150, 6 + Math.sin(K.t * 3) * 8, 1.0, { patch: true, face: true }); } },
  // 17 payoff: grandpa and Mia hug under the kite
  { d: 2, place: 'park', tod: 'dusk', size: 'wide', move: 'push', cut: 'hard', say: 0, sub: 'Some things you fix together.',
    cast: [{ who: 'elder', x: 430, act: 'hug', emo: 'laughing' }, { who: 'kid', x: 570, face: -1, act: 'hug', emo: 'happy', z: 1 }],
    fx: (t, lt, A) => { kiteString(620, 1580 - 190, 680, 1580 - 840, 50); kite(680, 1580 - 930, Math.sin(K.t * 3) * 10, 0.95, { patch: true, face: true }); } },
  // 18 ending beat: the whole family cheers under the kite, the camera pulls back (end card over these 2 s)
  { d: 2, place: 'park', tod: 'dusk', set: { lampX: 120 }, size: 'wide', move: 'pull', cut: 'hard', sub: '',
    cast: [{ who: 'man', x: 300, act: 'cheer', emo: 'laughing' }, { who: 'elder', x: 470, act: 'wave', emo: 'happy' }, { who: 'kid', x: 610, act: 'cheer', emo: 'laughing' }, { who: 'woman', x: 770, face: -1, act: 'cheer', emo: 'happy' }],
    fx: (t, lt, A) => { const h = handOf(A[2], true); kiteString(h[0], h[1], 560, 1580 - 1010, 40); kite(560, 1580 - 1100, Math.sin(K.t * 3) * 10, 0.95, { patch: true, face: true }); } },
];
mountStory(SHOTS, { end: ['The End'] });
````

### `templates/story.html`

````html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>pop comic panels story film (vertical 9:16)</title>
  <style>
    @font-face { font-family: "Bangers"; font-weight: 400; font-display: block; src: url("fonts/Bangers-Regular.ttf") format("truetype"); }
    html, body { margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #0d0a08; }
    #c { display: block; width: 1080px; height: 1920px; }
  </style>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <script>window.__timelines = window.__timelines || {};   // HyperFrames lint wants the registry declared in the page</script>
</head>
<body>
  <!-- data-duration must equal the sum of the shot lengths in film.js (35 here) -->
  <div id="root" data-composition-id="main" data-start="0" data-duration="35" data-width="1080" data-height="1920">
    <canvas id="c" width="1080" height="1920"></canvas>
    <!-- sound: paste the audio line from STORY.md step 7 here once audio/mix.wav exists (a line naming a missing file fails the lint) -->
  </div>
  <script src="engine/runtime.js"></script>
  <script src="engine/safe.js"></script>
  <script src="engine/comic.js"></script>
  <script src="characters/hero.js"></script>
  <script src="characters/cast.js"></script>
  <script src="sets/sets.js"></script>
  <script src="sets/places.js"></script>
  <script src="engine/story.js"></script>
  <!-- word timings for the subtitles (optional): node tools/timings.mjs words.json > audio/timings.js -->
  <script src="audio/timings.js"></script>
  <script src="film.js"></script>
</body>
</html>
````
