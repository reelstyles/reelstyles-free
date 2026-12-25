// =====================================================================
//  characters/cast.js: the STORY CAST. Four posable people in the pop-comic look (thick ink, flat inks + Ben-Day dots, boil),
//  fixed designs, every one driven by time. Load after engine/comic.js. Used by engine/story.js and templates/story-v.js;
//  callable by hand from any film too:  person({ who: 'kid', x, y, s, t, act: 'walk', emo: 'happy', face: 1 })
//
//  WHO (fixed designs, never restyle them inside a film; hero.js courier + robot.js still exist next to them):
//    kid    MIA, about 8: yellow tee, red dress, black pigtails with magenta bows. 0.66 of an adult + a bigger head (~212 units).
//    woman  ROSA, mum: green top, blue trousers, orange bob, gold earrings (~277 units).
//    man    SAM, dad: cyan shirt, navy trousers, brown hair + stubble, wide shoulders (~293 units).
//    elder  GRANDPA JO: purple cardigan, grey trousers, white side hair + moustache, round glasses, a slight stoop (~271 units).
//    Look: inked pop-comic figures: 9-10 px holdlines, big heads (1.4x adults, 1.9x the child), mitten fists, a halftone shade on
//    the back side, comic motion lines on run/fall and EMANATA around the head per emotion (emanata(); o.marks false = off).
//    Origin = between the feet on the ground. Units: 1 = 1 screen px at s 1 (adult ~280 tall); story-v uses s 2.3 for everyone.
//
//  ACTS (o.act, a string, or o.acts = [[t, 'act'], ...] in film seconds; each change blends in 0.28 s with the arms 0.05 s and the
//  head 0.09 s late and overshooting: overlap + follow-through, never a snap):
//    idle (breath + blinks + weight shift) · walk · run (legs follow the ground: phase = distance / stride, so feet never slide)
//    sit (on a seat at hip height 50; o.seat: true draws a crate) · fall (stumble -> hands and knees, from o.at) · getup (from o.at)
//    talk (mouth shapes A/E/O/M + hand beats + nods) · point (o.up: true points at the sky) · wave · cheer (jumps) · hug
//    hold (hand held out; story.js aims it at a partner's hand) · cry (hands to face, sobs) · laugh (leans back, bounces)
//    scared (cowers, shivers) · angry (fists, stamps) · think (hand at chin) · carry (arms out front, hold a prop) · reach (arm high)
//  EMO (face, o.emo or o.emos = [[t, 'emo'], ...]): neutral · happy · sad (tears run) · angry (red cheeks, gritted teeth) ·
//    surprised · scared (sweat drop, wavy mouth) · laughing (eyes shut, open mouth). Blinks run on their own; talk overrides the mouth.
//  Tracks itself for engine/safe.js: o.track 'hero' (default: whole body + 'face') | 'extra' | false.
// =====================================================================
const C_SKIN = L.skin, C_SKSH = L.skinSh;
const C_BROWN = [['m', 0.55], ['y', 1], ['k', 0.55]], C_DARK = [['k', 0.85], ['c', 0.3]];
const DESIGNS = {
  kid: { k: 0.66, head: 1.9, sw: 25, hw: 21, top: L.yellow, bottom: L.red, skirt: true, leg: C_SKIN, sock: L.white, shoe: L.red, hair: 'pigtails', hairC: C_DARK, id: 11 },
  woman: { k: 0.97, head: 1.42, sw: 27, hw: 25, top: L.green, bottom: L.blue, leg: L.blue, shoe: L.purple, hair: 'bob', hairC: L.orange, id: 13 },
  man: { k: 1.04, head: 1.38, sw: 34, hw: 26, top: L.cyan, bottom: L.navy, leg: L.navy, shoe: C_BROWN, hair: 'short', hairC: C_BROWN, id: 17 },
  elder: { k: 0.95, head: 1.42, sw: 30, hw: 27, top: L.purple, bottom: L.steel, leg: L.steel, shoe: C_BROWN, hair: 'bald', hairC: L.white, stoop: 7, glasses: true, id: 19 },
};
// bone lengths (adult units, scaled by design k)
const BONE = { thigh: 50, shin: 46, up: 42, fore: 40, hip: -100, sh: -176 };
const rad = (d) => d * Math.PI / 180;

// ---------- poses: { hy (hip y), lean, legs [[thigh, knee] back, front], arms [[up, elbow] back, front], head (tilt), bob, tw (arm targets) }
// legs: angle from straight down, + = forward (toward the facing side); knee is the shin's extra angle (- = bends back).
// arms: angle from straight down, rotating OUT from its own side (back arm out = backwards); a negative back-arm angle crosses forward.
const POSE0 = { hy: BONE.hip, lean: 0, legs: [[-4, 0], [5, 0]], arms: [[14, -10], [14, -10]], head: 0, bob: 0 };
function actPose(name, at, o, dist) {
  const P = { hy: BONE.hip, lean: 0, legs: [[-4, 0], [5, 0]], arms: [[14, -10], [14, -10]], head: 0, bob: 0 };
  const br = Math.sin(at * 2.4 + (o.seed || 0));
  P.arms[0][0] += br * 2; P.arms[1][0] += br * 2; P.bob = br * 1.2;
  switch (name) {
    case 'walk': case 'run': {
      const run = name === 'run', stride = run ? 96 : 64, ph = (dist / stride) * Math.PI, A = run ? 38 : 24;
      const s0 = Math.sin(ph), s1 = Math.sin(ph + Math.PI);
      P.legs = [[A * s0, -Math.max(0, Math.cos(ph)) * (run ? 80 : 40) - 6], [A * s1, -Math.max(0, Math.cos(ph + Math.PI)) * (run ? 80 : 40) - 6]];
      P.arms = run ? [[-38 * s0 + 20, -85], [38 * s0 + 20, -85]] : [[-20 * s0 + 10, -18], [20 * s0 + 10, -18]];
      P.lean = run ? 13 : 3; P.bob = -Math.abs(Math.cos(ph)) * (run ? 12 : 5); P.hy = BONE.hip + (run ? 6 : 2);
      break;
    }
    case 'sit': P.hy = -52; P.legs = [[84, -86], [88, -90]]; P.arms = [[22, -70], [26, -74]]; P.lean = -2; break;
    case 'kneel': {   // kneeling, upright, hands to the face, sobbing
      const sob = Math.max(0, Math.sin(at * 9)) * 3;
      P.hy = -50; P.lean = 6; P.legs = [[-4, -88], [6, -92]]; P.arms = [[-120, 120], [120, -120]]; P.head = 10; P.bob = sob; break;
    }
    case 'fall': {
      const u = EZ.o3((at - (o.at || 0)) / 0.55), st = name === 'kneel' ? 0 : Math.sin(clamp((at - (o.at || 0)) / 0.3) * Math.PI);
      P.hy = lerp(BONE.hip, -50, u); P.lean = lerp(18, 34, u) + st * 12;
      P.legs = [[lerp(-25, -4, u), lerp(-20, -88, u)], [lerp(30, 6, u), lerp(-10, -92, u)]];
      P.arms = [[lerp(130, -32, u), lerp(20, 8, u)], [lerp(130, 36, u), lerp(20, -8, u)]]; P.head = lerp(-10, 14, u); P.bob = 0;
      if (name === 'fall') {   // she lands flat on hands and knees, holds the hit, then sinks back on her heels
        const v = at - (o.at || 0), w = clamp((v - 1.15) / 0.5), k = u * (1 - w * w * (3 - 2 * w)); P.lean += 26 * k; P.arms[0][0] -= 26 * k; P.arms[1][0] += 36 * k; P.arms[1][1] -= 34 * k; P.head -= 38 * k;
      }
      break;
    }
    case 'getup': {
      const u = EZ.back(clamp((at - (o.at || 0)) / 0.7));
      P.hy = lerp(-50, BONE.hip, clamp(u, 0, 1.03)); P.lean = lerp(34, 0, u); P.legs = [[lerp(-4, -4, u), lerp(-88, 0, u)], [lerp(6, 5, u), lerp(-92, 0, u)]];
      P.arms = [[lerp(-32, 14, u), lerp(8, -10, u)], [lerp(36, 14, u), lerp(-8, -10, u)]]; P.head = lerp(14, 0, u);
      break;
    }
    case 'talk': { const b = Math.sin(at * 5.3), b2 = Math.sin(at * 3.1 + 1); P.arms[1] = [42 + 16 * b, -70 + 20 * b2]; P.head = 3 * Math.sin(at * 4.2); P.lean = 2 + b2; break; }
    case 'point': { const u = EZ.back(clamp((at - (o.at || 0)) / 0.35)); P.arms[1] = [lerp(14, o.up ? 152 : 98, u), lerp(-10, -4, u)]; P.lean = o.up ? -4 : 5; P.head = o.up ? -14 : 0; break; }
    case 'wave': P.arms[1] = [150 + 6 * Math.sin(at * 3), 22 * Math.sin(at * 11)]; P.head = 4 * Math.sin(at * 3); break;
    case 'cheer': { const j = Math.abs(Math.sin(at * 6)); P.arms = [[158 + 8 * Math.sin(at * 12), 14], [158 + 8 * Math.sin(at * 12 + 1), 14]]; P.bob = -j * 22; P.legs = [[-8 - j * 10, -j * 30], [8 + j * 10, -j * 30]]; break; }
    case 'hug': P.arms = [[-78, 52 + 4 * Math.sin(at * 3)], [74, -58 - 4 * Math.sin(at * 3)]]; P.lean = 9; P.head = 6; break;
    case 'hold': P.arms[1] = [34, -4]; break;
    case 'cry': { const sob = Math.max(0, Math.sin(at * 9)) * 3; P.arms = [[-120, 120], [120, -120]]; P.head = 12; P.lean = 8; P.bob = sob; break; }
    case 'laugh': { const h = Math.abs(Math.sin(at * 10)); P.lean = -7 - h * 3; P.head = -10 - h * 4; P.arms = [[20, -10], [30, -100]]; P.bob = -h * 4; break; }
    case 'scared': { const sh = Math.sin(at * 40) * 1.5; P.hy = BONE.hip + 10; P.legs = [[-12, -18], [14, -20]]; P.arms = [[-60 + sh, 110], [60 + sh, -110]]; P.lean = -6; P.head = 8 + sh; break; }
    case 'angry': { const st = Math.max(0, Math.sin(at * 7)); P.arms = [[24, -30], [24, -30]]; P.lean = 7; P.legs[1] = [5 + st * 18, -st * 30]; P.bob = st * 3; P.head = 6; break; }
    case 'think': P.arms[1] = [28, -150]; P.head = -6; break;
    case 'carry': P.arms = [[-58, 40], [58, -40]]; P.lean = -2; break;
    case 'reach': { const u = EZ.back(clamp((at - (o.at || 0)) / 0.35)); P.arms[1] = [lerp(14, 162, u), lerp(-10, 4, u)]; P.arms[0] = [lerp(14, 40, u), -20]; P.head = -12 * u; P.bob = -6 * u; break; }
  }
  return P;
}
const mixP = (A, B, u) => ({
  hy: lerp(A.hy, B.hy, u), lean: lerp(A.lean, B.lean, u), head: lerp(A.head, B.head, u), bob: lerp(A.bob, B.bob, u),
  legs: A.legs.map((l, i) => [lerp(l[0], B.legs[i][0], u), lerp(l[1], B.legs[i][1], u)]),
  arms: A.arms.map((l, i) => [lerp(l[0], B.arms[i][0], u), lerp(l[1], B.arms[i][1], u)]),
});
// the act list at time t: [[t0, act], ...] -> { prev, cur, since }
function actAt(list, t) { let i = 0; for (let k = 0; k < list.length; k++) if (t >= list[k][0]) i = k; return { prev: list[Math.max(0, i - 1)], cur: list[i], since: t - list[i][0], first: i === 0 }; }
// pose at time t with blending (overlap: arms late, head later; follow-through: eased back overshoot)
function poseAt(o, t, dist) {
  const L0 = o.acts || [[-99, o.act || 'idle']], A = actAt(L0, t);
  const cur = actPose(A.cur[1], t, { ...o, at: A.cur[0] }, dist);
  if (A.first || A.since > 0.45) return cur;
  const prv = actPose(A.prev[1], t, { ...o, at: A.prev[0] }, dist);
  const body = mixP(prv, cur, EZ.io(A.since / 0.28)), arm = mixP(prv, cur, EZ.back(clamp((A.since - 0.05) / 0.3))), hd = mixP(prv, cur, EZ.back(clamp((A.since - 0.09) / 0.32)));
  return { ...body, arms: arm.arms, head: hd.head };
}
const emoAt = (o, t) => (o.emos ? actAt(o.emos, t).cur[1] : o.emo || 'neutral');

// ---------- drawing helpers
function bone(x0, y0, x1, y1, w0, w1, layers, ink = 6) {   // tapered limb
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  shape(poly([[x0 + nx * w0, y0 + ny * w0], [x1 + nx * w1, y1 + ny * w1], [x1 - nx * w1, y1 - ny * w1], [x0 - nx * w0, y0 - ny * w0]]), layers, ink);
  shape(ell(x1, y1, w1 * 0.98), layers, 0);
}
// a whole arm or leg: both bones and the joint get their ink first, then the colour goes over all of it, so no line cuts the elbow or knee.
// A black feathered shadow runs down the side away from the light, the way a brush inker spots a sleeve.
function limb2(p0, p1, p2, w0, w1, w2, layers, side = -1) {
  const seg = (a, b, A, B) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], M = (A + B) / 2 * 1.08; return poly([[a[0] + nx * A, a[1] + ny * A], [m[0] + nx * M, m[1] + ny * M], [b[0] + nx * B, b[1] + ny * B], [b[0] - nx * B, b[1] - ny * B], [m[0] - nx * M, m[1] - ny * M], [a[0] - nx * A, a[1] - ny * A]]); };
  const all = [seg(p0, p1, w0, w1), seg(p1, p2, w1, w2), ell(p1[0], p1[1], w1, w1), ell(p0[0], p0[1], w0 * 0.96, w0 * 0.96)];
  for (const q of all) shape(q, layers, 9); for (const q of all) shape(q, layers, 0);
  for (const [a, b, A, B] of [[p0, p1, w0, w1], [p1, p2, w1, w2]]) { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; let nx = -dy / l, ny = dx / l; if (nx * side < 0) { nx = -nx; ny = -ny; }
    shape(poly([[a[0] + nx * A, a[1] + ny * A], [a[0] + dx * 0.5 + nx * A * 0.42, a[1] + dy * 0.5 + ny * A * 0.42], [b[0] + nx * B, b[1] + ny * B]]), [['k', 0.4]], 0, { fill: false }); }
  const u = [p0[0] - p1[0], p0[1] - p1[1]], v = [p2[0] - p1[0], p2[1] - p1[1]], lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1, m = [u[0] / lu + v[0] / lv, u[1] / lu + v[1] / lv], ml = Math.hypot(...m);
  if (ml > 0.35) for (const q of [-0.35, 0.3]) { const k = [m[0] / ml, m[1] / ml]; shape(poly([[p1[0] + k[0] * w1 * 0.95 - k[1] * w1 * q, p1[1] + k[1] * w1 * 0.95 + k[0] * w1 * q], [p1[0] - k[1] * w1 * q * 1.8, p1[1] + k[0] * w1 * q * 1.8]], false), [], 3, { fill: false }); }   // creases in the crook
}
// a drawn hand on the end of a forearm: palm, thumb, finger lines; open when the arm is flung out, a fist otherwise
function handC(e, h, open, skin) {
  const a = Math.atan2(h[1] - e[1], h[0] - e[0]) * 180 / Math.PI; kPush(); kTr(h[0], h[1], a);
  if (open) { for (const [y, r, L2] of [[-8, -24, 17], [-2.6, -7, 20], [3, 7, 19], [8, 22, 15]]) { kPush(); kTr(7, y, r); shape(blob([[0, -4], [L2, -3.4], [L2 + 3, 0], [L2, 3.4], [0, 4]]), skin, 5); kPop(); } kPush(); kTr(-1, -9, -62); shape(blob([[0, -4], [13, -3.6], [15, 0], [13, 3.6], [0, 4]]), skin, 5); kPop(); shape(blob([[-9, -9], [6, -11], [12, -6], [12, 7], [5, 11], [-9, 9]]), skin, 0); shape(poly([[-8, 9.5], [4, 11.5]], false), [], 5, { fill: false }); }
  else { shape(blob([[-8, -10], [6, -13], [16, -8], [18, 3], [12, 12], [-7, 10]]), skin, 7); for (const y of [-5, 0.5, 6]) shape(poly([[9, y], [17, y + 0.8]], false), [], 2.6, { fill: false }); shape(blob([[-3, -11], [8, -14], [13, -8], [5, -5]]), skin, 5); }
  kPop();
}
// two-bone IK: shoulder (sx, sy) -> target, returns elbow + hand (elbow bends down / backwards)
function ik2(sx, sy, tx, ty, l1, l2, bendSign = 1) {
  let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy); const mx = l1 + l2 - 0.5;
  if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; }
  const a = Math.atan2(dy, dx), b = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) * bendSign;
  const ex = sx + Math.cos(a + b) * l1, ey = sy + Math.sin(a + b) * l1;
  return [[ex, ey], [sx + dx, sy + dy]];
}

// ---------- person(o): o {who, x, y, s, t, act | acts, emo | emos, face (1 right, -1 left), id, track, talk, seat, reachL:[x,y] local
//            target for the front hand (story.js sets it for hold), dist (distance walked, for the leg phase), rim (night backlight)}
function person(o) {
  const D = DESIGNS[o.who] || DESIGNS.man, tt = q12(o.t), s = (o.s || 1) * D.k, f = o.face || 1, id = o.id || D.id;
  const P = poseAt(o, tt, (o.dist || 0) / s), emo = emoAt(o, tt), pts = [];
  const lean = P.lean + (D.stoop || 0);
  kPush(); kTr(o.x, o.y, 0, f * s, s); grp(id);
  // contact shadow (halftone, on the ground) + seat
  shape(ell(4, 2, 46 + Math.abs(P.legs[1][0] - P.legs[0][0]) * 0.5, 8), [['k', 0.55]], 0, { fill: false });
  if (o.rim) shape(ell(0, -150, 120, 150), [['y', 0.35], ['m', 0.1]], 0, { fill: false });   // warm backlight halo (night): a halftone ring
  if (o.seat) { shape(rrect(-40, -52, 96, 52, 6), C_BROWN, 6); shape(poly([[-40, -30], [56, -30]], false), [], 4, { fill: false }); }
  const hipY = P.hy + P.bob;
  const curAct = (o.acts ? actAt(o.acts, tt).cur[1] : o.act) || 'idle';
  if (curAct === 'run' || curAct === 'fall') for (let k = 0; k < 5; k++) {   // comic motion lines behind a runner (on twos)
    const yy = hipY - 150 + k * 34 + (hash(k + Math.floor(tt * 12)) - 0.5) * 8, len = 70 + 60 * hash(k * 3.3 + Math.floor(tt * 12) * 0.7);
    shape(poly([[-60, yy - 3.5], [-60 - len, yy], [-60, yy + 3.5]]), L.black, 0);
  }
  // legs (back first). Hips at (±9, hipY).
  const feet = [];
  const legDraw = (i) => {
    const [a, kb] = P.legs[i], hx = (i ? 9 : -9), a1 = rad(a), a2 = rad(a + kb);
    const kx = hx + Math.sin(a1) * BONE.thigh, ky = hipY + Math.cos(a1) * BONE.thigh, ax = kx + Math.sin(a2) * BONE.shin, ay = ky + Math.cos(a2) * BONE.shin;
    limb2([hx, hipY], [kx, ky], [ax, ay - 2], D.skirt ? 11 : 15, D.skirt ? 9 : 11.5, D.skirt ? 7.5 : 9.5, D.leg);
    if (D.sock) shape(rect(ax - 10, ay - 13, 20, 11), D.sock, 6);
    shape(poly([[ax - 11, ay - 11], [ax + 9, ay - 11], [ax + 14, ay - 5], [ax + 27, ay - 1], [ax + 30, ay + 6], [ax - 13, ay + 6]]), D.shoe, 8); shape(rect(ax - 14, ay + 4, 45, 5), D.shoe === C_BROWN ? L.black : L.white, 4); shape(poly([[ax + 6, ay - 8], [ax + 13, ay - 3]], false), [], 3, { fill: false });
    pts.push([kx, ky], [ax - 12, ay + 8], [ax + 22, ay + 8]); feet.push([ax, ay]);
  };
  legDraw(0); legDraw(1);
  // upper body: rotate around the hips by lean
  kPush(); kTr(0, hipY, lean); kTr(0, -hipY);
  const shY = BONE.sh - BONE.hip + hipY, br = 1 + 0.014 * Math.sin(tt * 2.4 + (o.seed || 0)), sob = emo === 'sad' || P.act === 'cry' ? Math.max(0, Math.sin(tt * 9)) * 2 : 0;
  const shoulder = (i) => [(i ? 1 : -1) * (D.sw - 3), shY + 6 - sob];
  const armDraw = (i) => {
    const [sx, sy] = shoulder(i), sd = i ? 1 : -1;
    let el, hd;
    if (i === (o.reachArm ?? 1) && o.reachL) {   // IK to a local target (hold hands): convert into the leaned frame
      const c = Math.cos(rad(-lean)), sn = Math.sin(rad(-lean)), rx = o.reachL[0], ry = o.reachL[1] - hipY;
      [el, hd] = ik2(sx, sy, rx * c - ry * sn, rx * sn + ry * c + hipY, BONE.up, BONE.fore, -1);
    } else {
      const [a, e] = P.arms[i], a1 = rad(a), a2 = rad(a + e);
      el = [sx + sd * Math.sin(a1) * BONE.up, sy + Math.cos(a1) * BONE.up]; hd = [el[0] + sd * Math.sin(a2) * BONE.fore, el[1] + Math.cos(a2) * BONE.fore];
    }
    const bare = o.who === 'kid' || o.who === 'woman', SK = i ? C_SKIN : C_SKSH, mid = [lerp(sx, el[0], 0.72), lerp(sy, el[1], 0.72)];
    if (bare) { limb2([sx, sy], el, hd, 10, 9, 7.2, SK); limb2([sx, sy], [lerp(sx, el[0], 0.4), lerp(sy, el[1], 0.4)], mid, 12.5, 12.5, 13, D.top); }   // short sleeves, bare forearms
    else { limb2([sx, sy], el, hd, 13.5, 11.5, 9.5, D.top); const l = Math.hypot(hd[0] - el[0], hd[1] - el[1]) || 1, u = [(hd[0] - el[0]) / l, (hd[1] - el[1]) / l]; shape(poly([[hd[0] - u[0] * 8 - u[1] * 11, hd[1] - u[1] * 8 + u[0] * 11], [hd[0] - u[0] * 8 + u[1] * 11, hd[1] - u[1] * 8 - u[0] * 11], [hd[0] - u[0] * 1 + u[1] * 11, hd[1] - u[1] * 1 - u[0] * 11], [hd[0] - u[0] * 1 - u[1] * 11, hd[1] - u[1] * 1 + u[0] * 11]]), L.white, 4); }
    handC(el, hd, Math.abs(P.arms[i][0] + P.arms[i][1]) > 70 && !(o.prop && (o.propHand === 'back') === !i), SK);
    pts.push(el, [hd[0] - 10, hd[1] - 10], [hd[0] + 10, hd[1] + 10]);
    return hd;
  };
  const backHand = armDraw(0);
  // torso + skirt (breathing)
  kPush(); kTr(0, hipY, 0, 1, br); kTr(0, -hipY);
  if (D.skirt) shape(poly([[-D.hw + 2, hipY - 22], [D.hw - 2, hipY - 22], [D.hw + 16, hipY + 22], [-D.hw - 16, hipY + 22]]), D.bottom, 9);
  else shape(poly([[-D.hw, hipY - 18], [D.hw, hipY - 18], [D.hw + 2, hipY + 8], [-D.hw - 2, hipY + 8]]), D.bottom, 9);
  const wst = D.skirt || o.who === 'woman' ? D.hw * 0.74 : D.hw * 0.94, wy = lerp(shY, hipY, 0.66); shape((p) => { p.moveTo(-9, shY - 5); p.quadraticCurveTo(-D.sw * 0.8, shY - 3, -D.sw - 3, shY + 5); p.quadraticCurveTo(-D.sw, shY + 26, -wst, wy); p.lineTo(-D.hw - 2, hipY - 5); p.quadraticCurveTo(0, hipY - 1, D.hw + 2, hipY - 5); p.lineTo(wst, wy); p.quadraticCurveTo(D.sw, shY + 26, D.sw + 3, shY + 5); p.quadraticCurveTo(D.sw * 0.8, shY - 3, 9, shY - 5); p.closePath(); }, D.top, 10);
  shape(poly([[-9, shY - 5], [1, shY + 11], [11, shY - 5]]), C_SKSH, 5); for (const [x0, x1] of [[wst * 0.9, wst * 0.3], [-wst * 0.5, -wst * 0.05]]) shape(poly([[x0, wy - 4], [x1, wy + 5]], false), [], 3, { fill: false });
  shape(blob([[-D.sw + 2, shY + 6], [-D.sw + 16, shY + 8], [-D.hw + 12, hipY - 12], [-D.hw + 2, hipY - 10]]), [['k', 0.32]], 0, { fill: false });   // halftone shade on the back side
  if (o.who === 'elder') { shape(poly([[0, shY + 4], [0, hipY - 8]], false), [], 4, { fill: false }); for (const yy of [0.3, 0.55, 0.8]) shape(ell(5, lerp(shY, hipY, yy), 3.5), L.yellow, 2); }
  if (o.who === 'man') { shape(poly([[-13, shY - 6], [1, shY + 12], [-7, shY + 20], [-20, shY + 2]]), L.white, 5); shape(poly([[14, shY - 6], [1, shY + 12], [9, shY + 20], [21, shY + 2]]), L.white, 5); shape(poly([[1, shY + 14], [1, hipY - 8]], false), [], 3, { fill: false }); }
  if (o.who === 'kid') shape(ell(0, lerp(shY, hipY, 0.42), 9), [['m', 1]], 3);   // a heart badge, her one prop that never changes
  kPop();
  // head (late + overshoot): neck at (0, shY)
  const hs = D.head, hy = shY - 4;
  kPush(); kTr(0, hy, P.head + (emo === 'sad' ? 6 : 0), hs); kTr(0, -hy);
  shape(rect(-8, hy - 10, 16, 14), C_SKSH, 6);
  drawHair(D, hy, tt, 'back');
  const jw = o.who === 'man' ? 1 : o.who === 'elder' ? 0.85 : 0.6; shape((p) => { p.moveTo(-25, hy - 42); p.quadraticCurveTo(-25, hy - 66, 0, hy - 66); p.quadraticCurveTo(25, hy - 66, 25, hy - 44); p.quadraticCurveTo(27, hy - 28, 23 + jw, hy - 20); p.quadraticCurveTo(18 + jw * 3, hy - 7, 9, hy - 5); p.quadraticCurveTo(0, hy - 4, -9 - jw * 5, hy - 12); p.quadraticCurveTo(-24, hy - 24, -25, hy - 42); p.closePath(); }, C_SKIN, 8);
  if (!o.back) shape(blob([[-24, hy - 30], [-25, hy - 54], [-15, hy - 58], [-17, hy - 34], [-8, hy - 14], [-14, hy - 12]]), [['k', 0.3]], 0, { fill: false });   // halftone shade: back of the head
  shape(ell(-24, hy - 36, 6, 9), C_SKIN, 6);   // ear (on the facing side's back)
  if (o.back) shape(blob([[-26, hy - 30], [-26, hy - 58], [0, hy - 68], [26, hy - 58], [26, hy - 30], [12, hy - 12], [-12, hy - 12]]), D.hair === 'bald' ? C_SKSH : D.hairC, 6);   // seen from behind (over-shoulder)
  else { faceDraw(D, emo, tt, hy, o, P); drawHair(D, hy, tt, 'front'); }
  if (!o.back && o.marks !== false) emanata(emo, tt, hy, D.id);
  if (D.glasses && !o.back) { shape(ell(-2, hy - 38, 9), [], 5, { fill: false }); shape(ell(18, hy - 38, 9), [], 5, { fill: false }); shape(poly([[7, hy - 39], [9, hy - 39]], false), [], 3, { fill: false }); }
  if (o.who === 'woman') shape(ell(-22, hy - 24, 4), L.yellow, 3);
  if (o.track !== false && (o.track || 'hero') === 'hero') kTrack('face', -30, hy - 74, 32, hy - 2);
  kPop();
  pts.push([-30 * hs, hy - 74 * hs], [34 * hs, hy - 74 * hs], [0, hy + 2]);
  const frontHand = armDraw(1);
  kPop();   // lean
  if (o.prop) { const ph = o.propHand === 'back' ? backHand : frontHand; kPush(); kTr(0, hipY, lean); kTr(0, -hipY); kTr(ph[0], ph[1]); o.prop(); kPop(); }
  // track the whole body
  if (o.track !== false) {
    const c = Math.cos(rad(lean)), sn = Math.sin(rad(lean));
    const wp = pts.map(([x, y]) => { const yy = y - hipY; return [x * c - yy * sn, x * sn + yy * c + hipY]; });
    const xs = wp.map((p) => p[0]), ys = wp.map((p) => p[1]);
    kTrack(o.track || 'hero', Math.min(...xs) - 8, Math.min(...ys) - 8, Math.max(...xs) + 8, 6, o.name || o.who);
  }
  kPop();
}
// EMANATA: the comic signs around a head that make an emotion read at phone size (head-local, the face looks to +x)
function emanata(emo, tt, hy, id) {
  const f = Math.floor(tt * 12), j = (k) => (hash(k + f * 0.61 + id) - 0.5) * 3;
  if (emo === 'surprised') {   // pop lines fanned over the head + a big '!'
    for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.42, r0 = 82, r1 = 112 + (k % 2) * 14; shape(poly([[Math.cos(a - 0.05) * r0, hy - 38 + Math.sin(a - 0.05) * r0], [Math.cos(a) * r1 + j(k), hy - 38 + Math.sin(a) * r1], [Math.cos(a + 0.05) * r0, hy - 38 + Math.sin(a + 0.05) * r0]]), L.black, 0); }
    shape(poly([[46, hy - 120], [62, hy - 120], [57, hy - 86], [51, hy - 86]]), L.red, 4); shape(ell(54, hy - 76, 6), L.red, 4);
  } else if (emo === 'angry') {   // the cross-shaped vein + steam puffs
    kPush(); kTr(28, hy - 66, j(1) * 2); for (const r of [0, 90, 180, 270]) { kPush(); kTr(0, 0, r + 45); shape(blob([[3, 3], [16, 2], [10, 9], [2, 16]]), L.red, 4); kPop(); } kPop();
    for (const sd of [-1, 1]) { const u = (tt * 1.6 + (sd > 0 ? 0.5 : 0)) % 1; shape(ell(sd * 38 + sd * u * 18, hy - 74 - u * 40, 9 + u * 10, 7 + u * 7), L.white, 4); }
  } else if (emo === 'scared') {   // shiver lines on both sides
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) shape(poly([[sd * (40 + k * 9) + j(k), hy - 60 + k * 14], [sd * (46 + k * 9), hy - 52 + k * 14], [sd * (40 + k * 9), hy - 44 + k * 14], [sd * (46 + k * 9) + j(k + 4), hy - 36 + k * 14]], false), [], 4, { fill: false });
  } else if (emo === 'laughing') {   // bounce lines both sides of the open mouth
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const a = (sd > 0 ? 0 : Math.PI) + (k - 1) * 0.45, b = 1 + 0.1 * Math.abs(Math.sin(tt * 10)); shape(poly([[Math.cos(a) * 46 * b, hy - 30 + Math.sin(a) * 40], [Math.cos(a) * 66 * b, hy - 30 + Math.sin(a) * 52]], false), [], 5, { fill: false }); }
  } else if (emo === 'sad') {   // gloom lines down the forehead
    for (let k = 0; k < 4; k++) shape(poly([[-8 + k * 8, hy - 66], [-8 + k * 8, hy - 50 - (k % 2) * 4]], false), [['c', 0.6]], 3, { fill: false });
  }
}
// hair per design, drawn behind ('back') and over ('front') the face
function drawHair(D, hy, tt, part) {
  const c = D.hairC, sw = Math.sin(tt * 4) * 3;
  if (D.hair === 'pigtails') {
    if (part === 'back') for (const sd of [-1, 1]) { shape(blob([[sd * 22, hy - 52], [sd * 44 + sw, hy - 48], [sd * 50 + sw, hy - 26], [sd * 36 + sw * 1.4, hy - 18], [sd * 24, hy - 34]]), c, 8); shape(blob([[sd * 22, hy - 60], [sd * 34, hy - 70], [sd * 34, hy - 50]]), L.pink, 4); }
    else shape(blob([[-26, hy - 42], [-24, hy - 62], [0, hy - 70], [24, hy - 62], [27, hy - 44], [12, hy - 54], [-4, hy - 50], [-14, hy - 54]]), c, 8);
  } else if (D.hair === 'bob') {
    if (part === 'back') shape(blob([[-32, hy - 50], [-20, hy - 70], [16, hy - 72], [34, hy - 52], [34 + sw * 0.5, hy - 14], [14, hy - 16], [-14, hy - 16], [-34 + sw * 0.5, hy - 14]]), c, 8);
    else shape(blob([[-27, hy - 40], [-22, hy - 64], [4, hy - 72], [28, hy - 60], [28, hy - 42], [10, hy - 56], [-8, hy - 52]]), c, 8);
  } else if (D.hair === 'short') {
    if (part === 'front') shape(blob([[-26, hy - 44], [-22, hy - 66], [2, hy - 74], [24, hy - 66], [27, hy - 46], [18, hy - 58], [0, hy - 56], [-14, hy - 60]]), c, 8);
  } else if (D.hair === 'bald') {
    if (part === 'front') for (const sd of [-1, 1]) shape(blob([[sd * 25, hy - 52], [sd * 31, hy - 42], [sd * 28, hy - 28], [sd * 22, hy - 34]]), c, 5);
  }
}
// the face (head-local, the head is centred about (0, hy - 37)); eyes look a little toward the facing side
function faceDraw(D, emo, tt, hy, o, P) {
  const ey = hy - 38, ex = [-2, 18], blinkN = Math.floor((tt + (D.id * 0.37)) / 3.3), bt = (tt + D.id * 0.37) - blinkN * 3.3, blink = bt < 0.12;
  const big = emo === 'surprised' || emo === 'scared' ? 1.3 : 1, look = 2 + Math.round(Math.sin(tt * 0.7 + D.id) * 1.5);
  // brows
  const brow = { angry: [8, -8], sad: [-8, 8], surprised: [0, 0], scared: [-6, 6] }[emo] || [0, 0], by = ey - 15 - (emo === 'surprised' ? 6 : 0);
  for (let i = 0; i < 2; i++) { const x = ex[i], inner = i ? -1 : 1; shape(poly([[x - 8, by + (inner > 0 ? -brow[0] * 0.5 : brow[0] * 0.5)], [x + 8, by + (inner > 0 ? brow[0] * 0.5 : -brow[0] * 0.5)]], false), [], 6, { fill: false }); }
  // eyes
  if (emo === 'laughing' || (emo === 'happy' && blink)) { for (const x of ex) shape(poly([[x - 7, ey + 2], [x, ey - 5], [x + 7, ey + 2]], false), [], 5, { fill: false }); }
  else if (blink) { for (const x of ex) shape(poly([[x - 7, ey], [x + 7, ey]], false), [], 5, { fill: false }); }
  else for (let i = 0; i < 2; i++) { const x = ex[i], rx = (i ? 7.6 : 8.8) * big, ry = (emo === 'angry' ? 7.4 : 10.4) * big, inn = i ? -1 : 1;   // tall whites, a big spotted pupil with a glint, a thick inked upper lid
    shape(ell(x, ey, rx, ry), L.white, 3.6); shape(ell(x + look * 0.8, ey + (emo === 'sad' ? 3 : 1), emo === 'scared' ? 2.6 : 4.8, emo === 'scared' ? 3 : 6), L.black, 0); if (emo !== 'scared') shape(ell(x + look * 0.8 + 1.7, ey - 1.6, 1.6, 1.9), L.white, 0);
    const tl = emo === 'angry' ? 5 : emo === 'sad' ? -4 : 0; shape((p) => { p.moveTo(x - rx * 1.12, ey - ry * 0.42 - tl * inn * 0.5); p.quadraticCurveTo(x, ey - ry * 1.5, x + rx * 1.12, ey - ry * 0.42 + tl * inn * 0.5); }, [], 6, { fill: false });
    if ((D.id === 11 || D.id === 13) && big === 1) shape(poly([[x - inn * rx * 0.9, ey - ry * 0.6], [x - inn * rx * 1.6, ey - ry * 1.05]], false), [], 3.6, { fill: false }); }
  shape(poly([[10, ey + 3], [15.5, ey + 11.5], [9, ey + 13.5]], false), [], 3.6, { fill: false });   // nose
  // cheeks + tears + sweat
  if (emo === 'angry') for (const x of [-8, 26]) shape(ell(x, ey + 12, 7, 4), [['m', 0.6]], 0, { fill: false });
  if (emo === 'happy' || emo === 'laughing') for (const x of [-10, 28]) shape(ell(x, ey + 11, 6, 3.5), [['m', 0.45]], 0, { fill: false });
  if (emo === 'sad') for (let i = 0; i < 2; i++) {   // a stream down the cheek + a drop that falls on twos
    const sd = i ? 1 : -1, x = ex[i] + sd * 5, d = ((tt * 1.6 + i * 0.5) % 1), y1 = ey + 25;   // it wells up on the lid, runs round the cheek and ends in a bead
    shape((p) => { p.moveTo(x - 4, ey + 7); p.quadraticCurveTo(x, ey + 10, x + 4, ey + 7); p.quadraticCurveTo(x + sd * 5 + 2, ey + 15, x + sd * 4 + 2.6, y1); p.quadraticCurveTo(x + sd * 4, y1 + 5, x + sd * 4 - 2.6, y1); p.quadraticCurveTo(x + sd * 4 - 2, ey + 15, x - 4, ey + 7); p.closePath(); }, L.cyan, 2.2);
    const q = [x + sd * (5 + d * 4), y1 + 6 + d * 24]; shape((p) => { p.moveTo(q[0], q[1] - 7); p.quadraticCurveTo(q[0] + 6, q[1] + 2, q[0], q[1] + 5); p.quadraticCurveTo(q[0] - 6, q[1] + 2, q[0], q[1] - 7); p.closePath(); }, L.cyan, 2.2);
  }
  if (emo === 'scared') { const d = (tt * 2) % 1; shape(blob([[-26, ey - 16 + d * 8], [-21, ey - 6 + d * 8], [-26, ey - 1 + d * 8], [-31, ey - 6 + d * 8]]), L.cyan, 2.5); }
  if (o.who === 'elder') shape(blob([[-4, ey + 14], [8, ey + 10], [22, ey + 14], [20, ey + 20], [8, ey + 16], [-2, ey + 20]]), L.white, 4);   // moustache
  if (o.who === 'man') shape(blob([[-16, ey + 22], [26, ey + 22], [22, ey + 34], [-12, ey + 34]]), [['k', 0.25]], 0, { fill: false });     // stubble dots
  // mouth: talk shapes override the emotion
  const my = ey + 23, mx = 9, talkOn = (o.talk || (o.acts ? actAt(o.acts, tt).cur[1] : o.act) === 'talk');
  if (talkOn) {
    const m = 'AEOMAOEM'[Math.floor(hash(Math.floor(tt * 10) * 1.31 + D.id) * 8)];
    if (m === 'A') shape(ell(mx, my, 8, 7), L.red, 3.5); else if (m === 'O') shape(ell(mx, my, 5, 6), L.red, 3.5);
    else if (m === 'E') shape(ell(mx, my, 9, 3.5), L.red, 3.5); else shape(poly([[mx - 7, my], [mx + 7, my]], false), [], 5, { fill: false });
    return;
  }
  if (emo === 'happy') shape((p) => { p.moveTo(mx - 10, my - 2); p.quadraticCurveTo(mx, my + 10, mx + 10, my - 2); }, [], 5, { fill: false });
  else if (emo === 'laughing') { const o2 = 1 + 0.25 * Math.abs(Math.sin(tt * 10)); shape((p) => { p.moveTo(mx - 11, my - 3); p.lineTo(mx + 11, my - 3); p.quadraticCurveTo(mx, my + 16 * o2, mx - 11, my - 3); p.closePath(); }, L.red, 3.5); shape(rect(mx - 9, my - 3, 18, 4), L.white, 0); }
  else if (emo === 'sad') shape((p) => { p.moveTo(mx - 9, my + 4); p.quadraticCurveTo(mx, my - 6, mx + 9, my + 4); }, [], 5, { fill: false });
  else if (emo === 'angry') { shape(rect(mx - 10, my - 4, 20, 9), L.white, 3); shape(poly([[mx - 10, my + 0.5], [mx + 10, my + 0.5]], false), [], 2, { fill: false }); }
  else if (emo === 'surprised') shape(ell(mx, my + 2, 6, 8), L.black, 2.5);
  else if (emo === 'scared') shape(poly([[mx - 10, my], [mx - 5, my - 3], [mx, my], [mx + 5, my - 3], [mx + 10, my]], false), [], 3, { fill: false });
  else shape(poly([[mx - 7, my], [mx + 7, my + 1]], false), [], 5, { fill: false });
}
// height of a design at s 1 (for shot sizing)
const castH = (who) => { const D = DESIGNS[who] || DESIGNS.man; return D.k * (-BONE.sh + 4 + 74 * D.head) ; };
