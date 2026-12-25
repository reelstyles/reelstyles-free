// =====================================================================
//  characters/cast.js: the STORY CAST of the cel-anime-80s look. Four posable people in the kit's fixed 80s OVA design
//  (long egg faces, almond eyes with a thick upper lash line and an outward flick, tall layered irises with two highlights,
//  hair in sharp locks with an angel-ring highlight, flat cels with a HARD shadow crescent, hard highlight, neon rim, coloured
//  outlines), plus the acting library. Load after engine/cel.js. Used by engine/story.js; can be called by hand too:
//
//    person(who, x, gy, s, L, o)   draw one person, feet on the ground at (x, gy), scale s, local time L (s)
//        o.act   'idle' | [[0,'walk'],[1.2,'wave']] (acts switch with eased overlap; arms follow 0.08 s late)
//        o.ex    'calm' | [[0,'sad'],[0.8,'cry']] (faces), o.dir 1 right / -1 left, o.phase (walk cycle, from distance walked)
//        o.says  [{start,end}] word times (s, local) -> the mouth talks; o.with {x, dir} partner for hug / hands
//        o.kind 'hero' | 'extra' (layout tracking), o.track false (no tracking), o.reflect: draw a wet-ground reflection
//    CAST      the designs: child (Kai, 8), woman (Rei, the courier in her coral jacket), man (Goro, noodle cook), elder (Grandma Fumi)
//    ACT       acting: idle walk run sit fall getup talk point wave hug hands cry laugh scared surprised angry cheer lookup kneel
//    FACE      faces: calm happy sad cry angry surprised scared laugh firm
//  Poses are stepped on twos (12 fps) like real cels; blinks on threes. Every act is a pure function of time.
// =====================================================================
const CAST = {
  child: { name: 'Kai', h: 400, headRx: 37, headRy: 44, neck: 10, torso: 112, thigh: 82, shin: 80, upper: 66, fore: 62, sw: 34, hip: 20,
    skin: PAL.skin, skinSh: PAL.skinSh, skinLn: PAL.skinLn, top: '#18b8c8', topSh: '#0f6f8f', topHi: '#9ff4ff', topLn: '#0a3550',
    pants: '#2c2a6e', pantsSh: '#1a174a', shoe: '#ff5a4e', hair: '#3a1e2a', hairSh: '#1e0e18', hairHi: '#a86a8a', hairLn: '#12060c', iris: ['#3a1a10', '#a5562a', '#ffb36a'], style: 'spiky', eyeK: 1.25, legK: 1.2, armK: 1.15, handK: 1.1, cuff: '#0f6f8f' },
  woman: { name: 'Rei', h: 600, headRx: 34, headRy: 45, neck: 20, torso: 170, thigh: 140, shin: 138, upper: 108, fore: 100, sw: 46, hip: 30,
    skin: PAL.skin, skinSh: PAL.skinSh, skinLn: PAL.skinLn, top: PAL.coral, topSh: PAL.coralSh, topHi: PAL.coralHi, topLn: PAL.coralLn,
    pants: '#2c2a6e', pantsSh: '#1a174a', shoe: '#241f4e', hair: PAL.hair, hairSh: PAL.hairSh, hairHi: PAL.hairHi, hairLn: PAL.hairLn, iris: ['#2a1a86', '#6a45f0', '#2fd2ff'], style: 'pony', eyeK: 1, waist: 0.6, cuff: PAL.cream },
  man: { name: 'Goro', h: 640, headRx: 37, headRy: 46, neck: 22, torso: 190, thigh: 150, shin: 148, upper: 118, fore: 108, sw: 60, hip: 36,
    skin: '#e9a782', skinSh: '#c07070', skinLn: '#6a2e2e', top: '#3b3a9a', topSh: '#24206a', topHi: '#7a78e8', topLn: '#100c3a', apron: '#b89c7c', apronSh: '#8a6a9e',
    pants: '#24204e', pantsSh: '#120f30', shoe: '#1a1430', hair: '#1a1238', hairSh: '#0c0820', hairHi: '#5e4cc0', hairLn: '#06041a', iris: ['#201040', '#5a3a2a', '#d68a4a'], style: 'band', eyeK: 0.9, rolled: true, armK: 1.15, legK: 1.1, waist: 0.7 },
  elder: { name: 'Fumi', h: 540, headRx: 34, headRy: 42, neck: 14, torso: 160, thigh: 122, shin: 120, upper: 98, fore: 92, sw: 42, hip: 32, hunch: 0.14,
    skin: '#eeb294', skinSh: '#c98278', skinLn: '#73383a', top: '#7a3a8e', topSh: '#4a1e62', topHi: '#c07ad8', topLn: '#2a0a3a',
    pants: '#3a2a5e', pantsSh: '#22163e', shoe: '#2a1a30', hair: '#cfc4e8', hairSh: '#8f80b8', hairHi: '#ffffff', hairLn: '#4a3a70', iris: ['#2a1a40', '#6a5a8a', '#b8a8e8'], style: 'bun', eyeK: 0.85, glasses: true, cane: true, skirt: true, pantsHi: '#6a58a8', waist: 0.7, hem: 0.9 },
};
const standH = (who) => CAST[who].h;
const CAST_NOTRACK_G = () => false;

// ---------------- poses: numbers that blend. angles in radians, 0 = limb hangs straight down, + swings forward (toward dir)
const P0 = { lean: 0, bob: 0, rot: 0, dx: 0, dy: 0, head: 0, aB: 0.12, eB: 0.18, aF: 0.12, eF: 0.18, lB: 0, kB: 0, lF: 0, kF: 0, sit: 0, shake: 0, hug: 0, hand: 0, cane: 1 };
const sn = Math.sin;
const ACT = {
  idle: (L) => ({ bob: sn(L * 2.4) * 2.5, head: sn(L * 0.9) * 0.04, aB: 0.1 + sn(L * 2.4) * 0.03, eB: 0.3, aF: 0.08 - sn(L * 2.4 + 0.4) * 0.03, eF: 0.38, lF: 0.1, kF: 0.2, lB: -0.04, kB: 0.02 }),
  walk: (L, ph) => { const p = (ph ?? L * 0.9) * TAU; return { lean: 0.05, bob: -Math.abs(sn(p)) * 8, head: sn(p * 2) * 0.03,
    lF: sn(p) * 0.5, kF: Math.max(0, -sn(p - 0.9)) * 0.75, lB: -sn(p) * 0.5, kB: Math.max(0, sn(p - 0.9)) * 0.75,
    aF: -sn(p) * 0.45, eF: 0.25 + Math.max(0, -sn(p)) * 0.3, aB: sn(p) * 0.45, eB: 0.25 + Math.max(0, sn(p)) * 0.3 }; },
  run: (L, ph) => { const p = (ph ?? L * 1.5) * TAU; return { lean: 0.22, bob: -Math.abs(sn(p)) * 18 + 6, head: -0.08,
    lF: sn(p) * 0.62, kF: 0.5 + Math.max(0, -sn(p - 0.6)) * 1.2, lB: -sn(p) * 0.62, kB: 0.4 + Math.max(0, sn(p - 0.6)) * 1.3,
    aF: -sn(p) * 1.0, eF: 1.5, aB: sn(p) * 1.0, eB: 1.5 }; },
  sit: (L) => ({ sit: 1, lF: 1.5, kF: 1.5 + Math.sin(L * 5) * 0.15, lB: 1.45, kB: 1.45 - Math.sin(L * 5 + 1) * 0.15, aF: 0.5, eF: 0.9, aB: 0.45, eB: 0.9, bob: sn(L * 2.2) * 2, head: sn(L * 0.8) * 0.05 }),
  fall: (L) => { const u = EZ.i2(seg(L, 0, 0.5)), land = seg(L, 0.5, 0.7); return { rot: 1.42 * u, lean: -0.2 * u, aF: 2.4 * u, eF: 0.4, aB: 2.2 * u, eB: 0.5, lF: 0.6 * u, kF: 0.5 * u, lB: -0.2 * u, kB: 0.6, dy: -10 * sn(land * Math.PI), head: -0.3 * u }; },
  getup: (L) => { const u = EZ.io(seg(L, 0, 0.9)); return { rot: 1.42 * (1 - u), sit: 0, lF: 1.2 * (1 - u) * sn(u * Math.PI + 0.3), kF: 1.4 * sn(u * Math.PI), lB: 0, kB: 0.6 * (1 - u), aF: 1.0 * (1 - u), eF: 0.8, aB: 0.6 * (1 - u), eB: 0.6, head: 0.2 * (1 - u) }; },
  kneel: (L) => ({ sit: 0.8, lF: 1.4, kF: 1.6, lB: 0.1, kB: 1.6, aF: 0.6, eF: 0.8, aB: 0.2, eB: 0.4, bob: sn(L * 2) * 2 }),
  talk: (L) => ({ bob: sn(L * 2.4) * 2, aF: 0.55 + sn(L * 3.1) * 0.25, eF: 1.3 + sn(L * 2.3) * 0.25, head: sn(L * 3.3) * 0.06 }),
  point: (L) => { const u = EZ.back(seg(L, 0, 0.35)); return { lean: 0.04, aF: 1.5 * u, eF: 0.1, aB: 0.1, head: -0.08 * u, hand: 1 }; },
  pointup: (L) => { const u = EZ.back(seg(L, 0, 0.35)); return { aF: 2.5 * u, eF: 0.1, head: -0.18 * u, hand: 1 }; },
  wave: (L) => { const u = EZ.back(seg(L, 0, 0.3)); return { aF: 2.6 * u, eF: (0.35 + sn(L * 13) * 0.45) * u, bob: sn(L * 6) * 2, head: sn(L * 3) * 0.05 }; },
  hug: (L) => { const u = EZ.o3(seg(L, 0, 0.45)); return { lean: 0.1 * u, aF: 1.3 * u, eF: 0.55 * u, aB: 1.2 * u, eB: 0.65 * u, hug: u, bob: sn(L * 2) * 2 * u, head: 0.12 * u }; },
  hands: (L, ph) => Object.assign(ACT.walk(L, ph), { aF: 0.55, eF: 0.15, hand: 1 }),
  holdhands: (L) => ({ bob: sn(L * 2.4) * 2, aF: 0.55, eF: 0.15, hand: 1 }),
  cry: (L) => ({ lean: 0.12, head: 0.22, aF: 1.0, eF: 2.5, aB: 0.9, eB: 2.4, shake: 1, bob: sn(L * 14) * 2 }),
  laugh: (L) => ({ lean: -0.1 + sn(L * 11) * 0.03, head: -0.16, aF: 0.5, eF: 1.5, aB: 0.35, eB: 1.4, bob: -Math.abs(sn(L * 11)) * 7 }),
  scared: (L) => ({ lean: -0.12, head: -0.06, aF: 0.9, eF: 2.1, aB: 0.8, eB: 2.0, shake: 1, bob: 4 }),
  surprised: (L) => { const u = EZ.back(seg(L, 0, 0.25)); return { lean: -0.1 * u, dy: -14 * sn(seg(L, 0, 0.35) * Math.PI), aF: 1.0 * u, eF: 1.4 * u, aB: 0.9 * u, eB: 1.3 * u, head: -0.1 * u }; },
  angry: (L) => ({ lean: 0.12, aF: 0.3, eF: 1.9, aB: 0.25, eB: 1.9, shake: 0.6, head: 0.08, bob: sn(L * 9) * 2 }),
  cheer: (L) => { const u = EZ.back(seg(L, 0, 0.3)); return { aF: 2.7 * u, eF: 0.2, aB: 2.6 * u, eB: 0.2, dy: -26 * Math.abs(sn(L * 5)) * u, head: -0.12 * u }; },
  lookup: (L) => ({ head: -0.22, lean: -0.05, aF: 0.15, aB: 0.12, bob: sn(L * 2) * 2 }),
  give: (L) => { const u = EZ.o3(seg(L, 0, 0.4)); return { aF: 0.85 * u, eF: 0.75 * u, aB: 0.75 * u, eB: 0.8, lean: 0.08 * u, hand: 1 }; },
};
const FACE = {   // eye open, brow angle (+ = inner end down = angry), brow lift, mouth, extras
  calm: { open: 1, brow: 0, lift: 0, mouth: 'line' }, happy: { open: 0.9, brow: -0.1, lift: 2, mouth: 'smile', blush: 0.6 },
  sad: { open: 0.7, brow: -0.45, lift: 3, mouth: 'frown' }, cry: { open: 0.55, brow: -0.55, lift: 4, mouth: 'wail', tears: 1, blush: 0.8 },
  angry: { open: 0.85, brow: 0.55, lift: -3, mouth: 'grit' }, surprised: { open: 1.3, brow: -0.15, lift: 8, mouth: 'o', small: true },
  scared: { open: 1.25, brow: -0.5, lift: 7, mouth: 'wobble', small: true, sweat: 1 }, laugh: { open: 0, brow: -0.15, lift: 3, mouth: 'laugh', blush: 0.9 },
  firm: { open: 0.85, brow: 0.25, lift: -1, mouth: 'line' },
};
const atTime = (spec, L) => { if (!Array.isArray(spec)) return [spec, 0, null, 0]; let cur = spec[0], prev = null;
  for (const e of spec) if (L >= e[0]) { prev = cur === e ? prev : cur; cur = e; } return [cur[1], cur[0], prev ? prev[1] : null, cur[0]]; };
function poseAt(spec, L, ph) {
  const [name, t0, prevName] = atTime(spec, L), f = ACT[name] || ACT.idle, cur = Object.assign({}, P0, f(L - t0, ph));
  if (!prevName || L - t0 > 0.5) return cur;
  const pv = Object.assign({}, P0, (ACT[prevName] || ACT.idle)(L, ph)), kb = EZ.io((L - t0) / 0.28), ka = EZ.io((L - t0 - 0.06) / 0.36), out = {};   // arms overlap: they settle after the body
  for (const k in cur) out[k] = lerp(pv[k], cur[k], /^[ae][BF]$/.test(k) ? ka : kb);
  return out;
}
// a limb with a width per point (thigh -> knee -> calf -> ankle): real tapers and a knee, never a tube
function limbW(pts, ws) {
  const Lp = [], Rp = [], n = pts.length;
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const w = ws[i] / 2; Lp.push([pts[i][0] - dy * w, pts[i][1] + dx * w]); Rp.push([pts[i][0] + dy * w, pts[i][1] - dx * w]); }
  return smooth([...Lp, ...Rp.reverse()]);
}
const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const add = (p, v) => [p[0] + v[0], p[1] + v[1]];
const down = (len, a) => [Math.sin(a) * len, Math.cos(a) * len];   // a limb segment hanging at angle a (0 = down, + = forward)

// ---------------- the head: an 80s OVA 3/4 view (centre 0,0; rx, ry = half width / half height of the skull; +x = the way he looks)
// The rules of the period, each one drawn on purpose: big tall eyes low in the face under a heavy upper lash with an outward flick,
// iris dark at the top and lit at the bottom with one large and one small highlight, a nose that is only a tick and its shadow, a
// small mouth, a cheek that cuts in to a pointed chin, and two flat tones with a hard edge: fringe shadow on the brow, a shadow
// plane down the near cheek, light from the front. Hair is a few big curved locks with a broken highlight band, never thin spikes.
const HEAD_K = 1.2;   // heads are drawn 20% over the body scale: the look sits at 6 heads tall, and the face has to read on a phone
const G2 = (p, a, b, k = 0.16) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; p.quadraticCurveTo(mx - (b[1] - a[1]) * k, my + (b[0] - a[0]) * k, b[0], b[1]); };
// a closed outline through pts in units of rx, ry; [x, y, k] = how far the edge INTO this point bows (0 straight, + left, - right)
function curl(rx, ry, pts) { const q = pts.map((a) => [a[0] * rx, a[1] * ry]), p = new Path2D(); p.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) G2(p, q[i - 1], q[i], pts[i][2] ?? 0.16); G2(p, q[q.length - 1], q[0], pts[0][2] ?? 0.16); p.closePath(); return p; }
function celEye(x, y, a, b, F, D, out, L) {   // a, b = half width, half height; out = -1 | 1: the side of the outer corner
  const c = ctx, op = clamp(F.open, 0, 1.3), ink = '#170a30'; c.save(); c.translate(x, y); c.scale(out, 1); c.lineCap = 'round'; c.lineJoin = 'round';
  if (op < 0.14) {   // shut: an arch when he laughs, a heavy lid with lashes when he blinks
    const up = F.mouth === 'laugh' || F.mouth === 'smile', p = new Path2D(), s = up ? -1 : 1, y0 = b * (up ? 0.35 : 0.15);
    p.moveTo(-a * 1.02, y0); p.quadraticCurveTo(0, y0 + s * b * 1.15, a * 1.12, y0 - b * 0.05); p.quadraticCurveTo(0, y0 + s * b * (up ? 0.72 : 1.6), -a * 1.02, y0); c.fillStyle = ink; c.fill(p); c.strokeStyle = ink; c.lineWidth = b * 0.1; c.stroke(p); c.restore(); return; }
  const T = b * Math.min(1.12, 0.35 + op * 0.65), sock = new Path2D();
  sock.moveTo(-a, b * 0.2); sock.bezierCurveTo(-a * 0.75, -T * 0.95, a * 0.45, -T * 1.25, a, -T * 0.2); sock.bezierCurveTo(a * 0.95, b * 0.45, a * 0.55, b * 0.92, a * 0.05, b * 0.92); sock.bezierCurveTo(-a * 0.5, b * 0.92, -a * 0.85, b * 0.62, -a, b * 0.2); sock.closePath();
  c.fillStyle = '#fffaf4'; c.fill(sock); c.save(); c.clip(sock);
  c.fillStyle = '#c9b8e0'; c.beginPath(); c.moveTo(-a * 1.1, -b * 1.3); c.lineTo(a * 1.2, -b * 1.3); c.lineTo(a * 1.2, -T * 0.28); c.quadraticCurveTo(0, -T * 0.78, -a * 1.1, b * 0.1); c.fill();   // lid shadow on the white: one flat tone
  const k = F.small ? 0.68 : 1, ix = a * (out < 0 ? -0.06 : -0.12), iy = b * 0.04, iw = a * 0.62 * k, ih = b * 0.9 * k;
  c.fillStyle = D.iris[0]; c.fill(ell(ix, iy, iw, ih));
  c.save(); c.clip(ell(ix, iy, iw * 0.86, ih * 0.9)); c.fillStyle = D.iris[1]; c.fillRect(ix - iw, iy - ih * 0.12, iw * 2, ih * 1.2); c.fillStyle = D.iris[2]; c.fill(ell(ix, iy + ih * 0.78, iw * 0.78, ih * 0.52)); c.restore();   // three flat bands: dark top, colour, lit bottom
  c.fillStyle = '#0c0520'; c.fill(ell(ix, iy - ih * 0.02, iw * 0.4, ih * 0.44));
  const hx = out < 0 ? 1 : -1; c.fillStyle = '#ffffff'; c.fill(ell(ix - hx * iw * -0.34, iy - ih * 0.42, iw * 0.34, ih * 0.27)); c.fill(ell(ix - hx * iw * 0.36, iy + ih * 0.44, iw * 0.17, ih * 0.13));
  if (F.tears) { c.fillStyle = 'rgba(184,236,255,0.95)'; const wob = Math.sin(L * 9) * b * 0.05; c.beginPath(); c.moveTo(-a, b); c.lineTo(-a, b * 0.62 + wob); c.quadraticCurveTo(0, b * 0.42 - wob, a, b * 0.5); c.lineTo(a, b); c.fill(); }   // water standing on the lower lid
  c.restore();
  const lash = new Path2D();   // the upper lash: thin at the nose, heavy outside, two flicks
  lash.moveTo(-a * 1.06, b * 0.3); lash.bezierCurveTo(-a * 0.78, -T * 1.12, a * 0.4, -T * 1.52, a * 1.06, -T * 0.42); lash.lineTo(a * 1.46, -T * 0.66); lash.lineTo(a * 1.2, -T * 0.14); lash.lineTo(a * 1.34, -T * 0.06); lash.lineTo(a * 1.0, b * 0.14);
  lash.bezierCurveTo(a * 0.72, -T * 0.86, -a * 0.4, -T * 1.02, -a * 1.06, b * 0.3); lash.closePath(); c.fillStyle = ink; c.fill(lash);
  c.strokeStyle = ink; c.lineWidth = Math.max(1.1, b * 0.09); c.beginPath(); c.moveTo(a * 0.98, b * 0.2); c.quadraticCurveTo(a * 0.8, b * 0.85, a * 0.2, b * 0.98); c.stroke();
  c.strokeStyle = D.skinLn; c.lineWidth = Math.max(1, b * 0.07); c.beginPath(); c.moveTo(-a * 0.45, -T * 1.38); c.quadraticCurveTo(a * 0.35, -T * 1.68, a * 0.95, -T * 0.95); c.stroke();   // the fold over the lid
  c.restore();
}
function drawFace(D, F, L, o) {
  const c = ctx, rx = D.headRx, ry = D.headRy, tq = q8(L), man = D.style === 'band', old = D.style === 'bun', kid = D.style === 'spiky';
  const chin = man ? 1.14 : kid ? 1.0 : 1.1, jaw = man ? 0.12 : kid ? 0.06 : 0;
  const face = new Path2D(), X = (v) => v * rx, Y = (v) => v * ry;
  face.moveTo(X(-0.9), Y(-0.5)); face.bezierCurveTo(X(-0.98), Y(0.05), X(-0.86), Y(0.42), X(-0.64 - jaw), Y(0.62)); face.quadraticCurveTo(X(-0.3 - jaw), Y(0.94), X(man ? 0.12 : 0.24), Y(chin)); face.quadraticCurveTo(X(0.42), Y(chin + 0.02), X(man ? 0.62 : 0.52), Y(chin - 0.12));
  face.quadraticCurveTo(X(0.82 + jaw), Y(0.62), X(0.9 + (kid ? 0.05 : 0)), Y(0.32)); face.quadraticCurveTo(X(0.95), Y(0.14), X(0.86), Y(-0.02)); face.quadraticCurveTo(X(0.98), Y(-0.24), X(0.96), Y(-0.5)); face.bezierCurveTo(X(0.9), Y(-1.2), X(-0.85), Y(-1.2), X(-0.9), Y(-0.5)); face.closePath();
  cel(face, { fill: D.skin, line: D.skinLn, lw: Math.max(2, rx * 0.07), paint: (k) => { k.fillStyle = D.skinSh;
    k.beginPath(); k.moveTo(X(-1.2), Y(-1.2)); k.lineTo(X(-0.52), Y(-0.4)); k.lineTo(X(-0.6), Y(0.18)); k.lineTo(X(-0.36), Y(0.46)); k.lineTo(X(-0.46), Y(0.62)); k.quadraticCurveTo(X(-0.1), Y(0.9), X(0.3), Y(1.3)); k.lineTo(X(-1.3), Y(1.3)); k.fill();   // the near cheek and jaw turn from the light: one hard plane
    k.beginPath(); k.moveTo(X(-1), Y(-1.3)); k.lineTo(X(1.2), Y(-1.3)); k.lineTo(X(1.2), Y(-0.3)); for (const [u, v] of [[0.78, -0.42], [0.66, -0.2], [0.42, -0.42], [0.24, -0.16], [0, -0.4], [-0.22, -0.14], [-0.46, -0.36], [-1, -0.1]]) k.lineTo(X(u), Y(v)); k.fill();   // the fringe throws its own shape on the brow
    if (man) { k.save(); k.globalAlpha = 0.45; k.beginPath(); k.moveTo(X(-0.7), Y(0.55)); k.quadraticCurveTo(X(0), Y(0.62), X(0.8), Y(0.5)); k.lineTo(X(0.8), Y(1.3)); k.lineTo(X(-0.7), Y(1.3)); k.fill(); k.restore(); } } });   // a cook's five o'clock shadow
  // the near ear, two tones with an inner line
  const ear = curl(rx, ry, [[-0.8, -0.12], [-1.12, -0.22, -0.3], [-1.12, 0.12, -0.25], [-0.84, 0.36, -0.2]]);
  if (D.style !== 'pony') { cel(ear, { fill: D.skin, line: D.skinLn, lw: Math.max(1.6, rx * 0.055) }); c.strokeStyle = D.skinLn; c.lineWidth = Math.max(1.2, rx * 0.04); c.beginPath(); c.moveTo(X(-1.02), Y(-0.06)); c.quadraticCurveTo(X(-0.86), Y(-0.02), X(-0.94), Y(0.16)); c.stroke(); }
  const blinkPh = (tq + (o.seed || 0)) % 3.3, open = blinkPh > 3.14 && F.open > 0.2 ? 0 : F.open, Fe = Object.assign({}, F, { open }), K = D.eyeK || 1, ey = Y(kid ? 0.16 : 0.1);
  if (F.blush) { c.save(); c.globalAlpha = 0.75 * F.blush; c.strokeStyle = '#e8506a'; c.lineCap = 'round'; c.lineWidth = Math.max(1.2, rx * 0.045); for (const bx of [-0.26, 0.7]) for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(X(bx + i * 0.1), Y(0.44)); c.lineTo(X(bx - 0.07 + i * 0.1), Y(0.54)); c.stroke(); } c.restore(); }   // slanted cheek strokes
  celEye(X(-0.13), ey, rx * 0.35 * Math.min(1.12, K), ry * 0.27 * K, Fe, D, -1, L);
  celEye(X(0.63), ey, rx * 0.25 * Math.min(1.12, K), ry * 0.26 * K, Fe, D, 1, L);
  // brows: tapered, bent by the feeling (+ = the inner end drops: anger)
  const by = ey - ry * (0.46 + 0.02 * (F.lift || 0)) * (0.7 + 0.3 * K); c.fillStyle = D.hairLn; if (old) c.fillStyle = D.hairSh;
  for (const [bx, w, s] of [[-0.15, 0.36, -1], [0.64, 0.24, 1]]) { const a = (F.brow || 0) * ry * 0.34, t0 = ry * (man ? 0.13 : 0.075), x0 = X(bx - s * w), x1 = X(bx + s * w * 1.1), yi = by + a, yo = by - a * 0.45 + ry * 0.05;
    c.beginPath(); c.moveTo(x0, yi - t0 * 0.6); c.quadraticCurveTo(X(bx), (yi + yo) / 2 - ry * 0.13 - t0 * 0.5, x1, yo); c.quadraticCurveTo(X(bx), (yi + yo) / 2 - ry * 0.13 + t0 * 0.7, x0, yi + t0 * 0.6); c.closePath(); c.fill(); }
  if (D.glasses) { c.strokeStyle = '#5a3a1e'; c.lineWidth = Math.max(2, rx * 0.07); for (const [gx, gw] of [[-0.14, 0.43], [0.65, 0.31]]) { c.fillStyle = 'rgba(200,240,255,0.16)'; const g = ell(X(gx), ey + ry * 0.05, X(gw), ry * 0.34); c.fill(g); c.stroke(g); c.save(); c.clip(g); c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.moveTo(X(gx - 0.2), ey - ry * 0.4); c.lineTo(X(gx - 0.06), ey - ry * 0.4); c.lineTo(X(gx - 0.3), ey + ry * 0.3); c.lineTo(X(gx - 0.44), ey + ry * 0.3); c.fill(); c.restore(); }
    c.beginPath(); c.moveTo(X(0.29), ey); c.lineTo(X(0.35), ey); c.moveTo(X(-0.57), ey - ry * 0.02); c.lineTo(X(-0.92), ey - ry * 0.06); c.stroke(); }
  if (old) { c.strokeStyle = D.skinLn; c.globalAlpha = 0.7; c.lineWidth = Math.max(1.1, rx * 0.035); for (const [x0, y0, x1, y1, x2, y2] of [[0.1, 0.5, 0.0, 0.62, 0.06, 0.74], [0.72, 0.5, 0.8, 0.58, 0.76, 0.68], [-0.5, 0.44, -0.4, 0.5, -0.24, 0.48]]) { c.beginPath(); c.moveTo(X(x0), Y(y0)); c.quadraticCurveTo(X(x1), Y(y1), X(x2), Y(y2)); c.stroke(); } c.globalAlpha = 1; }   // smile lines
  // nose: the tick and its hard shadow
  const ny = kid ? 0.44 : 0.42, nl = man ? 1.35 : 1; c.fillStyle = D.skinSh; c.beginPath(); c.moveTo(X(0.42), Y(ny - 0.16 * nl)); c.lineTo(X(0.57), Y(ny + 0.03)); c.lineTo(X(0.36), Y(ny + 0.05)); c.fill();
  c.strokeStyle = D.skinLn; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = Math.max(1.5, rx * 0.05); c.beginPath(); if (man) { c.moveTo(X(0.46), Y(ny - 0.24)); } else c.moveTo(X(0.52), Y(ny - 0.06)); c.lineTo(X(0.58), Y(ny + 0.02)); c.lineTo(X(0.46), Y(ny + 0.05)); c.stroke();
  // mouth: small, off to the facing side; talking swaps the shape
  const my = Y(kid ? 0.7 : 0.74), mx = X(0.36), mw = rx * (man ? 0.3 : 0.25), m = o.talk || F.mouth; c.lineWidth = Math.max(1.8, rx * 0.058); c.fillStyle = '#5a1230';
  const hole = (w, h, teeth) => { const p = new Path2D(); p.moveTo(mx - w, my - h * 0.35); p.quadraticCurveTo(mx, my - h * 0.62, mx + w * 0.86, my - h * 0.4); p.quadraticCurveTo(mx + w * 0.7, my + h, mx, my + h); p.quadraticCurveTo(mx - w * 0.75, my + h, mx - w, my - h * 0.35); p.closePath(); c.fill(p); c.save(); c.clip(p); c.fillStyle = '#ff8090'; c.fill(ell(mx, my + h * 0.95, w * 0.7, h * 0.5)); if (teeth) { c.fillStyle = '#ffffff'; c.fillRect(mx - w, my - h, w * 2, h * 0.86); } c.restore(); c.stroke(p); };
  if (m === 'smile') { c.beginPath(); c.moveTo(mx - mw, my - ry * 0.05); c.quadraticCurveTo(mx, my + ry * 0.13, mx + mw * 0.85, my - ry * 0.07); c.stroke(); c.beginPath(); c.moveTo(mx - mw * 0.3, my + ry * 0.13); c.lineTo(mx + mw * 0.2, my + ry * 0.125); c.stroke(); }
  else if (m === 'frown') { c.beginPath(); c.moveTo(mx - mw * 0.8, my + ry * 0.05); c.quadraticCurveTo(mx, my - ry * 0.1, mx + mw * 0.7, my + ry * 0.05); c.stroke(); }
  else if (m === 'wail') hole(mw * 1.05, ry * (0.19 + 0.03 * Math.sin(L * 16)), false);
  else if (m === 'laugh') hole(mw * 1.25, ry * 0.24, true);
  else if (m === 'A') hole(mw * 0.95, ry * 0.17, true);
  else if (m === 'o' || m === 'O') { const p = ell(mx, my + ry * 0.03, mw * 0.42, ry * 0.11); c.fill(p); c.stroke(p); }
  else if (m === 'E') hole(mw * 0.9, ry * 0.09, true);
  else if (m === 'wobble') { c.beginPath(); c.moveTo(mx - mw * 0.75, my + 2); for (let i = 1; i <= 4; i++) { const u = mx - mw * 0.75 + i * mw * 0.36; c.quadraticCurveTo(u - mw * 0.18, my + (i % 2 ? -1 : 1) * ry * 0.07, u, my + 2); } c.stroke(); }
  else if (m === 'grit') { const p = new Path2D(); p.moveTo(mx - mw, my - ry * 0.05); p.lineTo(mx + mw * 0.85, my - ry * 0.08); p.lineTo(mx + mw * 0.7, my + ry * 0.08); p.lineTo(mx - mw * 0.8, my + ry * 0.1); p.closePath(); c.fillStyle = '#ffffff'; c.fill(p); c.stroke(p); c.lineWidth *= 0.6; c.beginPath(); c.moveTo(mx - mw * 0.9, my + ry * 0.02); c.lineTo(mx + mw * 0.8, my); c.stroke(); }
  else { c.beginPath(); c.moveTo(mx - mw * 0.6, my); c.quadraticCurveTo(mx, my + ry * 0.03, mx + mw * 0.6, my - ry * 0.015); c.stroke(); }
  // tears: they gather, run round the cheek and fall from the jaw as one drop
  if (F.tears) for (const [tx, w] of [[-0.2, 0.1], [0.68, 0.075]]) { const x0 = X(tx), y0 = ey + ry * 0.24, x1 = X(tx + (tx < 0 ? 0.02 : -0.06)), y1 = Y(0.88), tw = X(w);
    c.fillStyle = '#c4f0ff'; c.strokeStyle = '#4a86c8'; c.lineWidth = Math.max(1, rx * 0.03); const p = new Path2D(); p.moveTo(x0 - tw, y0); p.bezierCurveTo(x0 - tw * 1.5, Y(0.5), x1 - tw * 1.1, Y(0.7), x1 - tw * 0.5, y1); p.quadraticCurveTo(x1, y1 + tw, x1 + tw * 0.5, y1); p.bezierCurveTo(x1 + tw * 0.9, Y(0.7), x0 + tw * 1.4, Y(0.5), x0 + tw, y0); p.closePath(); c.fill(p); c.stroke(p);
    const gl = mod(q12(L) * 1.3 + tx, 1); c.fillStyle = '#ffffff'; c.fill(ell(lerp(x0, x1, gl), lerp(y0, y1, gl), tw * 0.32, ry * 0.07));
    const u = mod(q12(L) * 1.4 + (tx > 0 ? 0.45 : 0), 1), dy = y1 + u * u * ry * 0.9, dr = rx * 0.08; c.globalAlpha = 1 - u * 0.5; c.fillStyle = '#c4f0ff'; const d = new Path2D(); d.moveTo(x1, dy - dr * 1.8); d.quadraticCurveTo(x1 + dr * 1.4, dy + dr, x1, dy + dr); d.quadraticCurveTo(x1 - dr * 1.4, dy + dr, x1, dy - dr * 1.8); c.fill(d); c.stroke(d); c.globalAlpha = 1; }
  if (F.sweat) { const sx = X(-0.66), sy = Y(-0.12) + mod(q12(L) * 0.8, 1) * ry * 0.22, r = rx * 0.13; c.fillStyle = '#c4f0ff'; c.strokeStyle = '#3a78b8'; c.lineWidth = Math.max(1.4, rx * 0.04); const d = new Path2D(); d.moveTo(sx, sy - r * 2); d.quadraticCurveTo(sx + r * 1.5, sy + r, sx, sy + r); d.quadraticCurveTo(sx - r * 1.5, sy + r, sx, sy - r * 2); c.fill(d); c.stroke(d); }
}
// hair: big curved locks. hairBack goes under the face, hairFront over it; both sway late (follow-through)
const hairCel = (D, p, o = {}) => cel(p, Object.assign({ fill: D.hair, sh: D.hairSh, line: D.hairLn, lw: Math.max(2, D.headRx * 0.065), d: D.headRx * 0.2, lx: 0.5, ly: -0.8 }, o));
function hairBack(D, L) {
  const rx = D.headRx, ry = D.headRy, tq = q12(L), s = Math.sin(tq * 2.1) * 0.05, s2 = Math.sin(tq * 2.1 - 0.9) * 0.09, far = { fill: D.hairSh, sh: D.hairLn };
  if (D.style === 'pony') {   // a high full tail that swings, and long hair behind the neck
    hairCel(D, curl(rx, ry, [[-0.7, -0.95], [-1.5, -1.12, -0.25], [-2.05 + s2, -0.5, -0.22], [-2.2 + s2 * 2, 0.5, -0.12], [-2.55 + s2 * 3, 1.2, 0.18], [-2.02 + s2 * 2.4, 1.02, 0.1], [-1.98 + s2 * 2.6, 1.55, 0.12], [-1.66 + s2 * 1.6, 0.9, 0.1], [-1.52 + s2 * 1.4, 1.2, 0.1], [-1.4 + s2, 0.2, 0.12], [-1.05, -0.4, 0.2]]), { paint: (k) => { k.fillStyle = D.hairHi; k.fill(curl(rx, ry, [[-1.62 + s2, -0.72], [-1.9 + s2, -0.28, -0.1], [-1.78 + s2, -0.34, 0], [-1.76 + s2, -0.1, 0], [-1.6 + s2, -0.36, 0], [-1.42, -0.62, 0.1]])); } });
    hairCel(D, curl(rx, ry, [[-0.4, -0.6], [-1.12, 0.1, -0.2], [-1.2 + s, 1.1, -0.1], [-0.86 + s, 0.86, 0], [-0.8 + s, 1.34, 0], [-0.5 + s, 0.9, 0.1], [-0.2, 0.7, 0]]), far);
    cel(curl(rx, ry, [[-0.62, -1.16], [-0.98, -1.02, -0.2], [-1.12, -0.62, 0], [-0.8, -0.72, -0.1]]), { fill: PAL.coral, sh: PAL.coralSh, line: PAL.coralLn, lw: 2, d: 3 });   // the band that holds it
  } else if (D.style === 'bun') { hairCel(D, circ(-rx * 0.86, -ry * 0.92, rx * 0.54), { d: rx * 0.26 }); c0Bun(D); hairCel(D, curl(rx, ry, [[0.2, -0.9], [-1.25, -0.5, -0.35], [-1.16, 0.42, -0.2], [-0.7, 0.62, 0], [-0.5, 0.1, 0]]), far); }
  else if (D.style === 'band') hairCel(D, curl(rx, ry, [[0.2, -0.9], [-1.26, -0.5, -0.35], [-1.28, 0.3, -0.12], [-1.38, 0.72, 0.1], [-1.06, 0.56, 0], [-1.02, 0.92, 0.1], [-0.72, 0.6, 0], [-0.4, 0, 0]]), far);
  else hairCel(D, curl(rx, ry, [[0.2, -0.9], [-1.3, -0.55, -0.3], [-1.62 + s, -0.12, 0.12], [-1.22, -0.02, 0], [-1.55 + s, 0.48, 0.1], [-1.1, 0.4, 0], [-1.18 + s, 0.84, 0.1], [-0.72, 0.6, 0], [-0.4, 0, 0]]), far);
}
function c0Bun(D) { const c = ctx, rx = D.headRx, ry = D.headRy; c.strokeStyle = D.hairLn; c.lineWidth = Math.max(1.4, rx * 0.045); for (const r of [0.2, 0.36]) { c.beginPath(); c.arc(-rx * 0.86, -ry * 0.92, rx * r, 2.4, 5.2); c.stroke(); } }
function hairFront(D, L) {
  const c = ctx, rx = D.headRx, ry = D.headRy, tq = q12(L), s = Math.sin(tq * 2.3 - 0.5) * 0.035;
  // the broken highlight band: a row of hard zigzag teeth that follows the skull, the mark of the period
  const band = (y0, x0, x1, h, n) => (k) => { k.fillStyle = D.hairHi; k.beginPath(); const at = (u) => [lerp(x0, x1, u) * rx, (y0 - 0.26 * Math.sin(u * Math.PI)) * ry]; for (let i = 0; i <= n; i++) { const p = at(i / n); i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1]); } for (let i = n * 2; i >= 0; i--) { const p = at(i / (n * 2)); k.lineTo(p[0], p[1] + (i % 2 ? h : h * 0.25) * ry); } k.fill(); };
  if (D.style === 'spiky') {   // a boy's thick mop: five big locks up and back, four down over the brow
    hairCel(D, curl(rx, ry, [[-0.98, 0.08], [-1.32, -0.42, -0.15], [-1.62 + s, -0.86, 0.14], [-1.12, -0.96, -0.1], [-1.16 + s, -1.52, 0.16], [-0.58, -1.26, -0.1], [-0.2 + s * 2, -1.86, 0.18], [0.12, -1.34, -0.14], [0.78 + s * 2, -1.62, 0.12], [0.72, -1.14, -0.12], [1.34 + s, -1.0, 0.1], [1.06, -0.62, -0.14], [1.16, -0.18, 0.1],
      [0.86, -0.46, 0.1], [0.72 + s, 0.0, -0.14], [0.46, -0.44, 0.12], [0.2 + s, 0.02, -0.16], [-0.02, -0.4, 0.12], [-0.4 + s, 0.02, -0.16], [-0.56, -0.34, 0.12], [-0.8, 0.16, -0.12]]), { d: rx * 0.24, paint: band(-0.72, -1.05, 0.95, 0.2, 7) });
  } else if (D.style === 'pony') {   // swept-back crown, a heavy parted fringe and two long side locks
    hairCel(D, curl(rx, ry, [[-0.92, 0.2], [-1.24, -0.6, -0.12], [-0.2, -1.44, -0.24], [1.08, -0.86, -0.26], [1.12, -0.1, -0.1], [0.94, -0.36, 0.06], [0.86 + s, 0.02, -0.12], [0.6, -0.46, 0.12], [0.42 + s, 0.0, -0.14], [0.14, -0.6, 0.12], [-0.1 + s, -0.04, -0.18], [-0.34, -0.5, 0.14], [-0.54 + s, 0.04, -0.12], [-0.66, -0.36, 0.1]]), { d: rx * 0.24, paint: band(-0.66, -1.0, 0.98, 0.22, 7) });
    hairCel(D, curl(rx, ry, [[-0.66, -0.5], [-1.08, 0.0, -0.1], [-1.0 + s, 0.66, -0.06], [-0.74 + s * 2, 1.36, 0.1], [-0.7 + s, 0.62, 0.1], [-0.6, 0.0, 0.06]]), { d: rx * 0.14 });   // the near side lock frames the face
    hairCel(D, curl(rx, ry, [[0.94, -0.5], [1.14, 0.0, -0.1], [1.02 + s, 0.74, -0.12], [0.92, 0.1, 0.08]]), { d: rx * 0.1 });
  } else if (D.style === 'bun') hairCel(D, curl(rx, ry, [[-0.94, 0.2], [-1.2, -0.6, -0.14], [-0.1, -1.36, -0.24], [1.02, -0.82, -0.24], [1.02, -0.2, -0.1], [0.74, -0.62, 0.16], [0.24, -0.78, 0.08], [-0.3, -0.62, -0.1], [-0.66, -0.2, -0.12]]), { d: rx * 0.22, paint: (k) => { band(-0.8, -0.95, 0.85, 0.12, 6)(k); k.strokeStyle = D.hairSh; k.lineWidth = Math.max(1.4, rx * 0.045); for (const u of [-0.5, -0.05, 0.4]) { k.beginPath(); k.moveTo(X0(u), -ry * 0.7); k.quadraticCurveTo(X0(u - 0.25), -ry * 1.1, X0(u - 0.7), -ry * 1.1); k.stroke(); } function X0(v) { return v * rx; } } });
  else {   // the cook: cropped hair pushed up by a twisted headband, sideburns
    hairCel(D, curl(rx, ry, [[-0.9, -0.36], [-1.24, -0.7, -0.1], [-1.1 + s, -1.18, 0.12], [-0.72, -1.14, -0.1], [-0.4 + s, -1.56, 0.14], [0.0, -1.24, -0.12], [0.48 + s, -1.5, 0.12], [0.62, -1.12, -0.12], [1.12 + s, -1.06, 0.1], [1.0, -0.5, -0.14]]), { d: rx * 0.22, paint: band(-0.84, -0.95, 0.9, 0.16, 6) });
    hairCel(D, curl(rx, ry, [[-0.94, -0.5], [-0.9, 0.34, 0], [-0.7, 0.12, 0.1], [-0.66, -0.4, 0]]), { d: 2 });
    cel(curl(rx, ry, [[-1.1, -0.34], [-1.12, -0.62, 0], [0.98, -0.72, 0.14], [1.02, -0.42, 0]]), { fill: '#ff2e5a', sh: '#a8143e', hi: '#ff9ab0', line: '#5a0a22', lw: Math.max(2, rx * 0.06), d: rx * 0.12, paint: (k) => { k.strokeStyle = '#a8143e'; k.lineWidth = rx * 0.05; for (let i = 0; i < 7; i++) { k.beginPath(); k.moveTo((-0.95 + i * 0.3) * rx, -ry * 0.3); k.lineTo((-0.78 + i * 0.3) * rx, -ry * 0.86); k.stroke(); } } });
    for (const a of [0.78, 0.94]) cel(limb(ribbonPts(-rx * 1.08, -ry * 0.48, Math.PI * a, rx * 0.95, 5, tq, 8, a * 5), rx * 0.2, rx * 0.06), { fill: '#ff2e5a', sh: '#a8143e', line: '#5a0a22', lw: 2, d: 3 }); }
}

// props held in a hand (o.hold): 'bowl' (steaming noodles), 'tape' (a cassette), 'flower'. Big and bold (about 22% of the figure height)
function heldProp(kind, p, H, L, rim) {
  const c = ctx, r = H * 0.1, x = p[0] + r * 0.15, y = p[1] - r * 0.5;
  if (kind === 'bowl') {
    for (let i = 0; i < 3; i++) { const sx = x - r * 0.5 + i * r * 0.5, ph = L * 3 + i * 1.7; c.save(); c.globalAlpha = 0.75; c.strokeStyle = PAL.cream; c.lineWidth = r * 0.09; c.lineCap = 'round'; c.beginPath();
      c.moveTo(sx, y - r * 0.35); c.bezierCurveTo(sx + Math.sin(ph) * r * 0.25, y - r * 0.8, sx - Math.sin(ph) * r * 0.25, y - r * 1.1, sx + Math.sin(ph + 1) * r * 0.15, y - r * 1.5); c.stroke(); c.restore(); }   // steam
    cel(ell(x, y - r * 0.32, r * 1.02, r * 0.26), { fill: '#f2c46a', sh: '#c88a3a', hi: '#fff0c0', line: '#6a3a12', lw: r * 0.06, d: r * 0.1 });   // noodles + broth
    c.save(); c.strokeStyle = '#fff4d8'; c.lineWidth = r * 0.05; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x - r * 0.45 + i * r * 0.3, y - r * 0.3, r * 0.14, Math.PI, 0); c.stroke(); } c.restore();
    const bowl = new Path2D(); bowl.moveTo(x - r * 1.05, y - r * 0.32); bowl.quadraticCurveTo(x - r * 0.95, y + r * 0.62, x, y + r * 0.66); bowl.quadraticCurveTo(x + r * 0.95, y + r * 0.62, x + r * 1.05, y - r * 0.32); bowl.quadraticCurveTo(x, y - r * 0.12, x - r * 1.05, y - r * 0.32); bowl.closePath();
    cel(bowl, { fill: '#ff2e5a', sh: '#a8143e', hi: '#ff9ab0', rim, line: '#4a0a20', lw: r * 0.07, d: r * 0.28, paint: (k) => { k.fillStyle = PAL.cream; k.fillRect(x - r, y + r * 0.05, r * 2, r * 0.1); } });
    c.save(); c.strokeStyle = '#d8a050'; c.lineWidth = r * 0.07; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + r * 0.3, y - r * 0.4); c.lineTo(x + r * 1.1, y - r * 1.1); c.moveTo(x + r * 0.45, y - r * 0.35); c.lineTo(x + r * 1.25, y - r * 0.98); c.stroke(); c.restore();   // chopsticks
  } else if (kind === 'tape') {
    const w = r * 1.5, h = r * 0.95; cel(poly([[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y], [x - w / 2, y]]), { fill: '#1b1535', sh: '#0b0820', hi: '#4a3d8a', rim, line: '#08051a', lw: r * 0.06, d: r * 0.15,
      paint: (k) => { k.fillStyle = PAL.magenta; k.fillRect(x - w * 0.42, y - h * 0.88, w * 0.84, h * 0.3); k.fillStyle = PAL.cream; k.fillRect(x - w * 0.3, y - h * 0.5, w * 0.6, h * 0.3); k.fillStyle = '#1b1535'; for (const s2 of [-1, 1]) { k.beginPath(); k.arc(x + s2 * w * 0.17, y - h * 0.35, h * 0.1, 0, TAU); k.fill(); } } });
  } else if (kind === 'flower') {
    c.save(); c.strokeStyle = '#2a8a4a'; c.lineWidth = r * 0.08; c.beginPath(); c.moveTo(x, y + r * 0.3); c.lineTo(x + r * 0.1, y - r * 1.1); c.stroke(); c.restore();
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + L; cel(circ(x + r * 0.1 + Math.cos(a) * r * 0.32, y - r * 1.2 + Math.sin(a) * r * 0.32, r * 0.26), { fill: PAL.pink, sh: '#d4608f', hi: '#ffe0ee', line: '#8a2a56', lw: r * 0.05, d: r * 0.08 }); }
    cel(circ(x + r * 0.1, y - r * 1.2, r * 0.18), { fill: PAL.gold, sh: '#c88a3a', line: '#6a3a12', lw: r * 0.05, d: r * 0.06 });
  }
}
function ik(S, T, a, b) {
  let dx = T[0] - S[0], dy = T[1] - S[1], dd = Math.hypot(dx, dy); const m = (a + b) * 0.995; if (dd > m) { dx *= m / dd; dy *= m / dd; dd = m; }
  const th = Math.atan2(dy, dx), al = Math.acos(clamp((a * a + dd * dd - b * b) / (2 * a * dd), -1, 1)), sg = dx >= 0 ? 1 : -1;
  const E = [S[0] + Math.cos(th + al * sg) * a, S[1] + Math.sin(th + al * sg) * a];
  return [S, E, [S[0] + dx, S[1] + dy]];
}
// ---------------- the body
function person(who, x, gy, s, L, o = {}) {
  const D = CAST[who], c = ctx, Lq = q12(L), dir = o.dir || 1;
  const P = poseAt(o.act || 'idle', Lq, o.phase);
  const [exName] = atTime(o.ex || 'calm', Lq), F = FACE[exName] || FACE.calm;
  if (o.with && P.hug > 0.01) { P.aF = lerp(P.aF, 1.35, P.hug); P.aB = lerp(P.aB, 1.25, P.hug);
    if (CAST[o.with.who].h < D.h * 0.8) { const k = P.hug; P.sit = 0.8 * k; P.lF = lerp(P.lF, 1.4, k); P.kF = lerp(P.kF, 1.6, k); P.lB = lerp(P.lB, 0.1, k); P.kB = lerp(P.kB, 1.6, k); P.aF = lerp(P.aF, 1.0, k); P.aB = lerp(P.aB, 0.95, k); } }   // hugging a smaller one: kneel down to them
  const shake = P.shake ? Math.sin(Lq * 60) * 2.5 * P.shake : 0;
  const legLen = D.thigh + D.shin, hunch = D.hunch || 0;
  // contact shadow on the ground (soft, coloured), never floating: it shrinks only when the body lifts
  c.save(); c.translate(x, gy); c.scale(s, s);
  c.fillStyle = 'rgba(8,4,26,0.5)'; c.beginPath(); c.ellipse(P.rot ? dir * legLen * 0.6 * Math.sin(P.rot) : 0, 4, D.h * (0.16 + 0.35 * Math.sin(P.rot || 0)), D.h * 0.025, 0, 0, TAU); c.fill();
  c.scale(dir, 1); c.rotate(P.rot);
  const hipY = (o.seat && P.sit > 0.5 ? -o.seat - D.hip * 0.4 : -legLen * (1 - P.sit * 0.62)) + P.bob + P.dy;
  const pelvis = [P.dx + shake, hipY], lean = P.lean + hunch;
  const chest = add(pelvis, rot(0, -D.torso, lean)), neck = add(chest, rot(0, -D.neck, lean + P.head * 0.5));
  const headC = add(neck, rot(0, -D.headRy * 0.94 * HEAD_K, lean + P.head));
  const shF = add(chest, rot(D.sw * 0.78, D.torso * 0.1, lean)), shB = add(chest, rot(-D.sw * 0.7, D.torso * 0.1, lean));
  const hipF = add(pelvis, [D.hip * 0.45, 0]), hipB = add(pelvis, [-D.hip * 0.45, 0]);
  const legPts = (h, a, k) => { const kn = add(h, down(D.thigh, a)), ft = add(kn, down(D.shin, a - k)); return [h, kn, ft]; };
  const armPts = (sh, a, e) => { const el = add(sh, down(D.upper, a + lean)), hd = add(el, down(D.fore, a + e + lean)); return [sh, el, hd]; };
  let LB = legPts(hipB, P.lB, P.kB), LF = legPts(hipF, P.lF, P.kF);
  if (!P.rot && !P.sit && P.dy >= -1) {   // planted feet stay on the ground (the lower one touches y 0): no hovering
    const low = Math.max(LB[2][1], LF[2][1]), dy = -low; if (Math.abs(dy) < 40) { const sh = (p) => p.map((q) => [q[0], q[1] + dy]); LB = sh(LB); LF = sh(LF); pelvis[1] += dy; chest[1] += dy; neck[1] += dy; headC[1] += dy; shF[1] += dy; shB[1] += dy; } }
  let AB = armPts(shB, P.aB, P.eB), AF = armPts(shF, P.aF, P.eF);
  if (o.with && P.hug > 0.05) {   // hug: both arms wrap round the partner's back (IK to points behind their torso); the one drawn later covers the other's arms, so they read as round the back
    const pd = CAST[o.with.who], rel = (o.with.x - x) / s * dir, k = EZ.io(P.hug);
    const theirChest = -(pd.thigh + pd.shin) - pd.torso * 0.7;
    const hy = clamp(theirChest, Math.min(shF[1], shB[1]) - D.upper * 0.2, Math.max(shF[1], shB[1]) + D.upper * 0.9);
    const tF = [rel + pd.sw * 0.55, hy + pd.torso * 0.12], tB = [rel + pd.sw * 0.35, hy - pd.torso * 0.08];
    const aF2 = ik(shF, tF, D.upper, D.fore), aB2 = ik(shB, tB, D.upper, D.fore), mix = (A0, A1) => A0.map((p, i) => [lerp(p[0], A1[i][0], k), lerp(p[1], A1[i][1], k)]);
    AF = mix(AF, aF2); AB = mix(AB, aB2);
  }
  if (o.with && P.hand > 0.5 && P.hug < 0.05) {   // hold hands: two-bone IK to a hand point halfway to the partner
    const pd = CAST[o.with.who], rel = (o.with.x - x) / s * dir, fwd = rel >= 0, S = fwd ? shF : shB;
    const theirSh = -(pd.thigh + pd.shin + pd.torso * 0.94), reach = Math.min(D.upper + D.fore, pd.upper + pd.fore);
    const T = [rel / 2, (S[1] + theirSh) / 2 + reach * 0.62], arm = ik(S, T, D.upper, D.fore);
    if (fwd) AF = arm; else AB = arm;
  }
  const tr = o.track !== false && !CAST_NOTRACK_G() && typeof track === 'function';
  if (tr) { const top = Math.min(headC[1] - D.headRy * 1.9, AF[2][1] - 14, AB[2][1] - 14), xs = [headC[0] - D.headRx * 1.4, headC[0] + D.headRx * 1.4, AF[2][0], AB[2][0], LF[2][0], LB[2][0], pelvis[0] - D.sw];
    track(o.kind || 'hero', Math.min(...xs) - 10, top, Math.max(...xs, pelvis[0] + D.sw) + 10, Math.max(LF[2][1], LB[2][1], 0) + 8, D.name);
    track('face', headC[0] - D.headRx * 1.2, headC[1] - D.headRy * 1.35, headC[0] + D.headRx * 1.2, headC[1] + D.headRy * 1.1); }
  const rim = o.rim || PAL.cyan, H = D.h, actNow = atTime(o.act || 'idle', Lq)[0];
  // 12-11 art review: no capsules, no stick limbs. Shaped torso (shoulders, chest, waist, hem), tapered sleeves and trousers with a
  // knee, real hands (palm, thumb, fingers) and shoes, every piece a cel: flat fill, HARD shadow crescent, hard highlight, neon rim
  // on the lit side, coloured outline. Widths come from the design's height so every person keeps one fixed build.
  const lw = Math.max(2.6, H * 0.0062), legW = [H * 0.078 * (D.legK || 1), H * 0.048 * (D.legK || 1)], armW = [H * 0.07 * (D.armK || 1), H * 0.044 * (D.armK || 1)];
  const cloth = { fill: D.top, sh: D.topSh, hi: D.topHi, rim, line: D.topLn, lw, d: H * 0.028 };
  const clothFar = { fill: D.topSh, sh: D.topLn, hi: D.top, rim: null, line: D.topLn, lw, d: H * 0.02 };
  const pants = { fill: D.pants, sh: D.pantsSh, hi: D.pantsHi || '#5a55c8', line: '#0e0c30', lw, d: H * 0.02 };
  const skin = { fill: D.skin, sh: D.skinSh, hi: '#ffe0c8', line: D.skinLn, lw: lw * 0.85, d: H * 0.012 };
  const shoe = (p, far) => { const L2 = H * 0.05, sh = smooth([[p[0] - L2 * 0.45, p[1] - L2 * 0.62], [p[0] + L2 * 0.35, p[1] - L2 * 0.66], [p[0] + L2 * 1.05, p[1] - L2 * 0.36], [p[0] + L2 * 1.25, p[1] - L2 * 0.05], [p[0] + L2 * 0.9, p[1] + 1], [p[0] - L2 * 0.5, p[1] + 1]]);
    cel(sh, { fill: far ? D.shoeSh || '#0b0826' : D.shoe, sh: '#0b0826', hi: D.shoeHi || '#ff9a80', line: '#08051a', lw, d: L2 * 0.28 });
    c.save(); c.fillStyle = 'rgba(255,241,214,0.85)'; c.fillRect(p[0] - L2 * 0.5, p[1] - L2 * 0.14, L2 * 1.6, L2 * 0.13); c.restore(); };   // a cream sole stripe: the 80s sneaker
  const leg = (P3, near) => {
    if (D.skirt) { cel(limb(P3, legW[0] * 0.55, legW[1] * 0.7), { fill: near ? '#3a2850' : '#22163a', sh: '#140c26', hi: '#5a4878', line: '#0e0820', lw, d: 4 }); shoe(P3[2], !near); return; }
    const kn = P3[1], mid = [lerp(P3[0][0], kn[0], 0.5), lerp(P3[0][1], kn[1], 0.5)], cf = [lerp(kn[0], P3[2][0], 0.45), lerp(kn[1], P3[2][1], 0.45)];
    const W0 = legW[0], an = [lerp(kn[0], P3[2][0], 0.9), lerp(kn[1], P3[2][1], 0.9)];
    cel(limbW([P3[0], mid, kn, cf, an, P3[2]], [W0 * 1.08, W0 * 0.9, W0 * 0.66, W0 * 0.7, W0 * 0.62, W0 * 0.66]), Object.assign({}, pants, near ? { rim } : { fill: D.pantsSh, sh: '#0b0826', hi: D.pants }));
    c.save(); c.strokeStyle = 'rgba(8,4,30,0.55)'; c.lineWidth = lw * 0.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(kn[0] - legW[0] * 0.2, kn[1] - 4); c.quadraticCurveTo(kn[0], kn[1] + 6, kn[0] + legW[0] * 0.25, kn[1] - 2); c.stroke(); c.restore();   // knee crease
    shoe(P3[2], !near); };
  // a hand: palm + thumb + fingers, oriented along the forearm. kind: 'rest' (curled), 'open' (wave, give), 'point', 'fist'
  const hand = (A, near, kind) => {
    const e = A[1], w = A[2], ang = Math.atan2(w[1] - e[1], w[0] - e[0]), hs = H * 0.04 * (D.handK || 1);
    c.save(); c.translate(w[0], w[1]); c.rotate(ang);
    const sk = Object.assign({}, skin, near ? { rim } : { fill: D.skinSh, sh: D.skinLn, hi: D.skin });
    if (kind === 'open') for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 0.28; cel(limb([[hs * 0.9, (i - 1.5) * hs * 0.32], [hs * 0.9 + Math.cos(a) * hs * 1.05, (i - 1.5) * hs * 0.32 + Math.sin(a) * hs * 1.05]], hs * 0.32, hs * 0.24), sk); }
    if (kind === 'point') cel(limb([[hs * 0.9, -hs * 0.25], [hs * 2.3, -hs * 0.3]], hs * 0.34, hs * 0.26), sk);
    const palm = smooth([[-hs * 0.15, -hs * 0.55], [hs * 0.7, -hs * 0.62], [hs * (kind === 'open' ? 1.15 : 1.25), -hs * 0.2], [hs * (kind === 'open' ? 1.1 : 1.2), hs * 0.45], [hs * 0.6, hs * 0.7], [-hs * 0.15, hs * 0.5]]);
    cel(palm, Object.assign({}, sk, { paint: kind === 'open' ? null : (k) => { k.strokeStyle = D.skinLn; k.lineWidth = Math.max(1.2, lw * 0.5); for (let i = 0; i < 3; i++) { k.beginPath(); k.moveTo(hs * 0.7, -hs * 0.3 + i * hs * 0.32); k.lineTo(hs * 1.25, -hs * 0.3 + i * hs * 0.32); k.stroke(); } } }));
    cel(limb([[hs * 0.25, -hs * 0.45], [hs * 0.75, -hs * 0.95]], hs * 0.36, hs * 0.26), sk);   // thumb
    c.restore(); };
  const handKind = (near) => (/wave|cheer/.test(actNow) ? 'open' : /point/.test(actNow) && near ? 'point' : /give|surprised|scared/.test(actNow) ? 'open' : /angry/.test(actNow) ? 'fist' : 'rest');
  const arm = (A, near) => {
    const el = A[1], m1 = [lerp(A[0][0], el[0], 0.5), lerp(A[0][1], el[1], 0.5)], wr = [lerp(el[0], A[2][0], 0.86), lerp(el[1], A[2][1], 0.86)];
    if (D.rolled) {   // rolled sleeves (the cook): cloth to the elbow, skin forearm
      cel(limb([el, A[2]], armW[1] * 1.05, armW[1] * 0.9), Object.assign({}, skin, near ? { rim } : { fill: D.skinSh }));
      cel(limb([A[0], m1, el], armW[0], armW[0] * 0.85), near ? cloth : clothFar);
      cel(limb([[lerp(m1[0], el[0], 0.75), lerp(m1[1], el[1], 0.75)], el], armW[0] * 1.02, armW[0] * 0.92), Object.assign({}, near ? cloth : clothFar, { fill: D.topHi, sh: D.top }));
    } else {
      cel(limbW([A[0], m1, el, wr], [armW[0] * 1.05, armW[0] * 0.88, armW[0] * 0.74, armW[1] * 1.05]), near ? cloth : clothFar);
      cel(limb([[lerp(el[0], wr[0], 0.7), lerp(el[1], wr[1], 0.7)], wr], armW[1] * 1.12, armW[1] * 1.12), Object.assign({}, near ? cloth : clothFar, { fill: D.cuff || D.topSh, sh: D.topLn }));   // cuff
    }
    hand(A, near, handKind(near)); };
  // cane (elder): stands on the ground beside the far hand
  if (D.cane && !P.rot && !P.sit) { const hx = AB[2][0] + H * 0.03, hy = AB[2][1]; cel(limb([[hx, hy - 8], [hx - 4, -2]], H * 0.018, H * 0.016), { fill: '#a8642a', sh: '#6a3612', hi: '#e0a060', line: '#3a1a06', lw, d: 3 });
    cel(limb([[hx, hy - 8], [hx + H * 0.035, hy - 14]], H * 0.02, H * 0.02), { fill: '#a8642a', sh: '#6a3612', hi: '#e0a060', line: '#3a1a06', lw, d: 3 }); }
  if (D.style === 'spiky' && P.hug < 0.5) { const hb = add(chest, rot(-D.sw * 0.35, -D.torso * 0.04, lean)); cel(ell(hb[0], hb[1], D.sw * 0.62, D.torso * 0.14, lean - 0.2), { fill: D.topSh, sh: D.topLn, hi: D.top, line: D.topLn, lw, d: 5 }); }   // the hood behind the neck
  arm(AB, false); leg(LB, false);
  if (!D.skirt) leg(LF, true);
  // torso: a shaped jacket / hoodie / cardigan, never a capsule
  const tq = (dx, dy) => add(chest, rot(dx, dy, lean)), sw = D.sw * 1.22, T = D.torso;
  const waist = D.waist || 0.62, hem = D.hem || 1.04;
  if (D.skirt) {   // the elder's long skirt over the legs: sways with the walk, hem just above the shoes
    const kx = (LF[1][0] + LB[1][0]) / 2, fy = Math.min(LF[2][1], LB[2][1]), sway = Math.sin(Lq * 5) * 4 + (LF[2][0] - LB[2][0]) * 0.18;
    const sk = smooth([add(pelvis, [-D.hip * 1.2, -T * 0.08]), add(pelvis, [D.hip * 1.25, -T * 0.08]), [kx + D.hip * 2.6 + sway, fy - H * 0.075], [kx + D.hip * 1.4 + sway, fy - H * 0.06], [kx - D.hip * 1.2 + sway, fy - H * 0.06], [kx - D.hip * 2.4 + sway, fy - H * 0.08], [pelvis[0] - D.hip * 1.7, pelvis[1] + T * 0.3]]);
    cel(sk, { fill: D.pants, sh: D.pantsSh, hi: D.pantsHi || '#6a58a8', rim, line: '#160c2e', lw, d: H * 0.03,
      paint: (k) => { k.strokeStyle = 'rgba(10,4,30,0.45)'; k.lineWidth = lw; for (let i = -1; i <= 1; i++) { k.beginPath(); k.moveTo(pelvis[0] + i * D.hip * 0.6, pelvis[1] + 10); k.lineTo(kx + i * D.hip * 1.1 + sway, fy - H * 0.08); k.stroke(); } } });
    shoe(LF[2], false);
  }
  cel(limb([chest, add(neck, rot(0, -D.headRy * 0.35, lean))], D.headRx * 0.58, D.headRx * 0.46), Object.assign({}, skin, { paint: (k) => { k.fillStyle = D.skinSh; k.beginPath(); k.moveTo(neck[0] - D.headRx, neck[1] - D.headRy * 0.3); k.lineTo(neck[0] + D.headRx, neck[1] - D.headRy * 0.3); k.lineTo(neck[0] + D.headRx * 0.2, neck[1] + D.neck * 0.55 + D.headRx * 0.25); k.lineTo(neck[0] - D.headRx * 0.6, neck[1] + D.neck * 0.8 + D.headRx * 0.3); k.fill(); } }));   // hard jaw shadow cast on the neck (a slanted cel plane)
  // each build has its own cut: Rei a cropped flight jacket with 80s shoulders and a nipped waist over a hip band, Goro a straight
  // happi coat, Kai a loose hoodie that bags over its hem, Fumi a soft cardigan (three identical tubes read as three of the same doll)
  const CUT = who === 'woman' ? { sh: 1.1, ch: 0.98, chy: 0.34, wa: 0.6, way: 0.68, he: 0.8, bag: 0 } : who === 'man' ? { sh: 1.08, ch: 1.0, chy: 0.32, wa: 0.84, way: 0.68, he: 0.9, bag: 0 } : who === 'child' ? { sh: 0.92, ch: 0.96, chy: 0.4, wa: 1.0, way: 0.78, he: 0.78, bag: 0.12 } : { sh: 0.9, ch: 0.92, chy: 0.36, wa: 0.8, way: 0.66, he: 0.96, bag: 0 };
  const bust = who === 'woman' ? 0.1 : 0;
  const bodyPts = [tq(-sw * 0.22, -T * 0.05), tq(sw * 0.2, -T * 0.06), tq(sw * 0.78 * CUT.sh, -T * 0.03), tq(sw * CUT.sh, T * 0.08), tq(sw * (CUT.ch + bust), T * CUT.chy * 0.8), tq(sw * (CUT.ch - 0.04 + bust), T * CUT.chy), tq(sw * CUT.wa, T * CUT.way), tq(sw * (CUT.he + CUT.bag), T * hem * 0.93), tq(sw * CUT.he, T * hem), tq(sw * CUT.he, T * hem), tq(0, T * hem * 1.03),
    tq(-sw * CUT.he, T * hem), tq(-sw * CUT.he, T * hem), tq(-sw * (CUT.he + CUT.bag), T * hem * 0.93), tq(-sw * CUT.wa * 1.02, T * CUT.way), tq(-sw * CUT.ch, T * CUT.chy), tq(-sw * CUT.sh, T * 0.06), tq(-sw * 0.74 * CUT.sh, -T * 0.03)];
  const body = smooth(bodyPts);
  cel(body, Object.assign({}, cloth, { d: sw * 0.42, paint: (k) => {
    k.fillStyle = D.topSh; k.beginPath(); const a = tq(-sw * 1.1, T * 0.12), b = tq(-sw * 0.25, T * 0.2), e = tq(-sw * 0.1, T * 1.1), f = tq(-sw * 1.1, T * 1.1); k.moveTo(a[0], a[1]); k.lineTo(b[0], b[1]); k.lineTo(e[0], e[1]); k.lineTo(f[0], f[1]); k.fill();   // hard form shadow on the back half
    for (const [u0, v0, u1, v1, u2, v2] of [[0.95, 0.3, 0.45, 0.4, 0.3, 0.52], [0.8, 0.78, 0.4, 0.7, 0.1, 0.8], [0.75, 0.9, 0.5, 0.82, 0.36, 0.86], [-0.2, 0.6, 0.1, 0.7, 0.24, 0.66]]) { const p = tq(sw * u0, T * v0), q = tq(sw * u1, T * v1), r = tq(sw * u2, T * v2), q2 = tq(sw * u1, T * (v1 + 0.07)); k.beginPath(); k.moveTo(p[0], p[1]); k.quadraticCurveTo(q[0], q[1], r[0], r[1]); k.quadraticCurveTo(q2[0], q2[1], p[0], p[1]); k.fill(); }   // cloth folds: pulled from the armpit and gathered at the waist
    if (who === 'woman') { k.save(); const s0 = tq(-sw * 1.2, T * 0.36); k.translate(s0[0], s0[1]); k.rotate(lean); k.fillStyle = PAL.cream; k.fillRect(0, 0, sw * 2.5, T * 0.07); k.fillStyle = '#24184e'; k.fillRect(0, T * 0.09, sw * 2.5, T * 0.03); k.restore();
      k.fillStyle = PAL.cyan; const p1 = tq(sw * 0.3, -T * 0.06), p2 = tq(sw * 1.05, T * 0.06), p3 = tq(sw * 0.95, T * 0.22), p4 = tq(sw * 0.2, T * 0.12); k.beginPath(); k.moveTo(p1[0], p1[1]); k.lineTo(p2[0], p2[1]); k.lineTo(p3[0], p3[1]); k.lineTo(p4[0], p4[1]); k.fill();   // the courier's cyan shoulder panel
      k.strokeStyle = D.topLn; k.lineWidth = lw; const z0 = tq(sw * 0.3, T * 0.05), z1 = tq(sw * 0.22, T * hem); k.beginPath(); k.moveTo(z0[0], z0[1]); k.lineTo(z1[0], z1[1]); k.stroke(); }   // zip line
    if (who === 'child') { k.fillStyle = D.topSh; const p = tq(-sw * 0.25, T * 0.6); k.beginPath(); k.ellipse(p[0] + sw * 0.35, p[1], sw * 0.62, T * 0.16, lean, 0, TAU); k.fill();   // kangaroo pocket
      k.fillStyle = PAL.gold; k.beginPath(); const z = [[-0.9, 0.26], [-0.45, 0.2], [-0.1, 0.32], [0.3, 0.2], [0.7, 0.3], [1.1, 0.22], [1.1, 0.33], [0.7, 0.41], [0.3, 0.31], [-0.1, 0.43], [-0.45, 0.31], [-0.9, 0.37]];
      z.forEach(([u, v], i) => { const q = tq(sw * u, T * v); i ? k.lineTo(q[0], q[1]) : k.moveTo(q[0], q[1]); }); k.fill();   // the 80s zig-zag stripe
      k.strokeStyle = PAL.cream; k.lineWidth = lw; for (const u of [0.05, 0.35]) { const q0 = tq(sw * u, T * 0.02), q1 = tq(sw * (u + 0.05), T * 0.2); k.beginPath(); k.moveTo(q0[0], q0[1]); k.lineTo(q1[0], q1[1]); k.stroke(); } }   // drawstrings
    if (who === 'elder') { k.fillStyle = D.topHi; const s0 = tq(sw * 0.12, -T * 0.05), s1 = tq(sw * 0.4, T * 0.95), s2 = tq(sw * 0.1, T * 0.95), s3 = tq(-sw * 0.1, -T * 0.04); k.beginPath(); k.moveTo(s0[0], s0[1]); k.lineTo(s1[0], s1[1]); k.lineTo(s2[0], s2[1]); k.lineTo(s3[0], s3[1]); k.fill();   // cardigan placket
      k.fillStyle = PAL.gold; for (let i = 0; i < 4; i++) { const a2 = tq(sw * 0.24, T * (0.2 + i * 0.2)); k.beginPath(); k.arc(a2[0], a2[1], H * 0.008, 0, TAU); k.fill(); } }
    if (who === 'man') { k.fillStyle = '#ffffff22'; for (let i = 0; i < 3; i++) { const a2 = tq(-sw * 0.8 + i * sw * 0.6, 0); k.fillRect(a2[0], a2[1], sw * 0.12, T); } }   // shirt stripes
  } }));
  // collar: a popped jacket collar, a cardigan shawl, a shirt collar
  const colO = { fill: who === 'woman' ? PAL.coralHi : who === 'child' ? D.top : D.topHi, sh: D.topSh, rim, line: D.topLn, lw, d: sw * 0.16 };
  if (who === 'child') { cel(smooth([tq(-sw * 0.72, -T * 0.02), tq(-sw * 0.5, -T * 0.16), tq(sw * 0.3, -T * 0.13), tq(sw * 0.62, -T * 0.03), tq(sw * 0.3, T * 0.13), tq(-sw * 0.35, T * 0.12)]), colO); const c2 = tq(sw * 0.06, -T * 0.035); c.fillStyle = D.topLn; c.fill(ell(c2[0], c2[1], sw * 0.38, T * 0.055, lean)); }   // a soft hood neck with a dark opening
  else {   // an open neck: skin in the V, then two pointed collar wings
    const v = poly([tq(-sw * 0.2, -T * 0.1), tq(sw * 0.42, -T * 0.09), tq(sw * 0.24, T * (who === 'man' ? 0.26 : 0.14))]); cel(v, who === 'man' ? { fill: PAL.cream, sh: '#b9a4d0', line: D.topLn, lw, d: sw * 0.14 } : Object.assign({}, skin, { fill: D.skinSh }));
    cel(poly([tq(-sw * 0.34, -T * 0.15), tq(-sw * 0.08, -T * 0.11), tq(sw * 0.22, T * (who === 'man' ? 0.28 : 0.16)), tq(-sw * 0.2, T * (who === 'elder' ? 0.2 : 0.17)), tq(-sw * 0.62, T * 0.01)]), colO);
    cel(poly([tq(sw * 0.4, -T * 0.13), tq(sw * 0.66, -T * 0.02), tq(sw * 0.6, T * 0.13), tq(sw * 0.26, T * (who === 'man' ? 0.28 : 0.16))]), colO);
  }
  if (who === 'man') {   // the cook's half apron: tied at the waist, two hard folds, a towel tucked in the string
    const kx = (LF[1][0] + LB[1][0]) / 2, ap = smooth([tq(-sw * 0.86, T * 0.7), tq(-sw * 0.86, T * 0.7), tq(sw * 0.86, T * 0.7), tq(sw * 0.86, T * 0.7), [pelvis[0] * 0.4 + kx * 0.6 + D.hip * 1.75, pelvis[1] + D.thigh * 0.74], [kx + D.hip * 1.5, pelvis[1] + D.thigh * 0.82], [kx - D.hip * 1.1, pelvis[1] + D.thigh * 0.84], [kx - D.hip * 1.4, pelvis[1] + D.thigh * 0.76]]);
    cel(ap, { fill: '#d8c4a0', sh: D.apronSh, rim, line: '#4a2e5a', lw, d: sw * 0.3, paint: (k) => { k.fillStyle = D.apronSh; for (const u of [-0.35, 0.3]) { const p = tq(sw * u, T * 0.8); k.beginPath(); k.moveTo(p[0], p[1]); k.lineTo(kx + sw * (u + 0.16), pelvis[1] + D.thigh); k.lineTo(kx + sw * (u - 0.08), pelvis[1] + D.thigh); k.fill(); } } });
    cel(poly([tq(-sw * 0.9, T * 0.66), tq(sw * 0.88, T * 0.66), tq(sw * 0.88, T * 0.75), tq(-sw * 0.9, T * 0.75)]), { fill: '#d8c4a0', sh: D.apronSh, line: '#4a2e5a', lw, d: 4 });
    cel(poly([tq(sw * 0.36, T * 0.7), tq(sw * 0.72, T * 0.7), tq(sw * 0.76, T * 1.12), tq(sw * 0.42, T * 1.14)]), { fill: '#fff6ea', sh: '#b9a4d0', line: '#4a2e5a', lw: lw * 0.8, d: 5 }); }
  if (who === 'woman') { const sc = ribbonPts(neck[0] - 4, neck[1] + 6, Math.PI * 0.9, T * 0.9, 10, Lq, 9); cel(limb(sc, H * 0.04, 0), { fill: PAL.pink, sh: '#d4608f', hi: '#ffe0ee', line: '#8a2a56', lw, d: 5 }); }
  // head
  c.save(); c.translate(headC[0], headC[1]); c.rotate(lean * 0.3 + P.head); c.scale(HEAD_K, HEAD_K);
  hairBack(D, Lq);
  let talk = null;
  if (o.says) { const w = o.says.find((q) => Lq >= q.start && Lq < q.end); if (w) talk = ['A', 'E', 'O', 'A', 'line'][Math.floor((Lq - w.start) * 9) % 5]; }
  drawFace(D, F, Lq, { talk, seed: D.h * 0.01 });
  hairFront(D, Lq);
  c.restore();
  arm(AF, true);
  if (o.hold || actNow === 'give') heldProp(o.hold || 'bowl', AF[2], H, Lq, rim);   // a key prop sits in the front hand (give: a steaming bowl)
  c.restore();
  return { head: [x + dir * headC[0] * s, gy + headC[1] * s] };
}
