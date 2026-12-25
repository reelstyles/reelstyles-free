/* characters/figure.js: how the dark-keynote story cast is DRAWN. people.js owns the motion (joint angles, hands, cane, layout
   guard); this file turns one pose into a person on a canvas: tapered limbs, cloth with folds, hands with fingers, shoes, a
   three-quarter head with real eyes, brows and a mouth that act. Lit like a keynote stage: no ink outline, the body falls
   into navy on the far side and a thin cool rim draws the edge on the light side. Classic script, pure function of its input.
     DK.figure(ctx, D, p, o)   D = a design from DK.PEOPLE, p = pose (degrees, see people.js), o = { t, emo, talk, cane, light: 1 front | -1 back } */
(function () {
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), FIG = { INK: '#1A0F1C' };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const NIGHT = [12, 18, 38]; FIG.tone = (h, g, k) => { const c = hex(h); return c.map((v, i) => v + (NIGHT[i] - v) * k); };
const G = { shade: [14, 18, 52], rim: [196, 218, 255] }, tone = (h, k = 0) => rgb(FIG.tone(h, G, k));
// ---------- the head: three-quarter view toward +x, in units of the head radius (H scales a point list) ----------
const _blob = (c, R, P, k = 1) => { const n = P.length; c.beginPath(); for (let i = 0; i <= n; i++) { const a = P[i % n], b = P[(i + 1) % n], m = [(a[0] + b[0]) / 2 * R * k, (a[1] + b[1]) / 2 * R * k]; if (!i) c.moveTo(m[0], m[1]); else c.quadraticCurveTo(a[0] * R * k, a[1] * R * k, m[0], m[1]); } c.closePath(); };
const _SKULL = { child: [[0.84, -0.62], [0.95, -0.08], [0.96, 0.4], [0.62, 0.9], [0.16, 1.0], [-0.42, 0.84], [-0.86, 0.42], [-1.08, -0.2], [-0.92, -0.88], [-0.2, -1.12], [0.5, -1.04]],
  woman: [[0.82, -0.66], [0.9, -0.1], [0.9, 0.36], [0.62, 0.86], [0.32, 1.1], [-0.06, 1.02], [-0.6, 0.6], [-0.98, 0.0], [-0.98, -0.8], [-0.2, -1.14], [0.5, -1.06]],
  man: [[0.84, -0.66], [0.9, -0.1], [0.92, 0.42], [0.86, 0.94], [0.4, 1.14], [-0.12, 1.06], [-0.66, 0.68], [-0.98, 0.0], [-1.0, -0.8], [-0.2, -1.12], [0.52, -1.04]],
  elder: [[0.84, -0.66], [0.92, -0.1], [0.98, 0.38], [0.84, 0.88], [0.42, 1.08], [-0.12, 1.02], [-0.68, 0.7], [-0.98, 0.04], [-1.0, -0.8], [-0.2, -1.12], [0.52, -1.04]] };
// hair in front of the skull (h) and behind it (back); every point lies on or outside the skull so no scalp shows at the edge
const _HAIR = {
  pigtails: { h: [[0.94, -0.42], [0.86, -1.02], [0.2, -1.3], [-0.62, -1.18], [-1.16, -0.62], [-1.16, 0.1], [-0.86, 0.5], [-0.66, 0.3], [-0.6, -0.18], [-0.3, -0.52], [0.1, -0.42], [0.42, -0.62], [0.66, -0.42]] },
  long: { h: [[0.9, -0.3], [0.94, -0.86], [0.4, -1.28], [-0.5, -1.26], [-1.12, -0.7], [-1.14, 0.2], [-0.94, 0.72], [-0.6, 0.5], [-0.56, -0.1], [-0.24, -0.62], [0.2, -0.78], [0.6, -0.62]],
    back: [[0.3, -0.9], [-0.7, -1.16], [-1.26, -0.5], [-1.34, 0.6], [-1.44, 1.42], [-0.92, 1.72], [-0.3, 1.56], [0.1, 1.2], [0.2, 0.2]] },
  white: { h: [[0.86, -0.62], [0.8, -1.1], [0.24, -1.3], [-0.56, -1.22], [-1.12, -0.74], [-1.16, 0.06], [-0.92, 0.52], [-0.62, 0.3], [-0.6, -0.2], [-0.42, -0.62], [0.1, -0.86], [0.56, -0.8]] },
  puffs: { h: [[0.92, -0.42], [0.86, -0.96], [0.3, -1.22], [-0.5, -1.16], [-1.06, -0.7], [-1.06, -0.1], [-0.8, 0.24], [-0.62, 0], [-0.56, -0.4], [-0.1, -0.62], [0.4, -0.66], [0.7, -0.46]] },
  short: { h: [[0.92, -0.5], [0.88, -1.06], [0.3, -1.34], [-0.52, -1.24], [-1.1, -0.74], [-1.06, -0.08], [-0.76, 0.26], [-0.62, -0.02], [-0.56, -0.4], [-0.1, -0.6], [0.4, -0.66], [0.7, -0.5]] },
};
// eyes with a lid, a coloured iris and a catch light; brows and mouth do the acting. k = seconds since the face started
FIG.face = (c, d, kind, k, t, talk, blink, seed, X) => {
  const R = d.R, ink = FIG.INK, fx = R * 0.27, ey = R * 0.02, ex = R * 0.34, child = d.role === 'child';
  const big = kind === 'surprised' || kind === 'scared' ? 1.18 : 1, line = (w, col = ink) => { c.lineWidth = R * w; c.strokeStyle = col; };
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (kind === 'angry') { c.fillStyle = 'rgba(214,60,50,0.16)'; _blob(c, R, _SKULL[d.role]); c.fill(); }
  if (kind !== 'scared') for (const s of [-1, 1]) { c.fillStyle = `rgba(232,92,84,${kind === 'happy' || kind === 'laughing' ? 0.36 : 0.17})`; c.beginPath(); c.ellipse(fx + s * ex * 1.18 - (s > 0 ? R * 0.03 : 0), R * 0.33, R * 0.15 * (s > 0 ? 0.8 : 1), R * 0.09, 0, 0, TAU); c.fill(); }
  for (const s of [-1, 1]) {
    const x = fx + s * ex, w = R * (child ? 0.19 : 0.165) * (s > 0 ? 0.88 : 1) * (big > 1 ? 1.06 : 1), h = R * (child ? 0.235 : 0.19) * big;
    if (kind === 'laughing' || (kind === 'happy' && k > 0.25 && k < 0.5)) { line(0.075); c.beginPath(); c.moveTo(x - w, ey + R * 0.06); c.quadraticCurveTo(x, ey - R * 0.2, x + w, ey + R * 0.06); c.stroke(); continue; }
    if (blink) { line(0.07); c.beginPath(); c.moveTo(x - w, ey + R * 0.02); c.quadraticCurveTo(x, ey + R * 0.12, x + w, ey + R * 0.02); c.stroke(); continue; }
    c.save(); c.beginPath(); c.ellipse(x, ey, w, h, 0, 0, TAU); c.fillStyle = '#fffaf2'; c.fill(); c.clip();
    c.fillStyle = 'rgba(70,50,90,0.2)'; c.fillRect(x - w, ey - h, w * 2, h * 0.55);                                 // the lid's shadow on the eyeball
    const px = x + R * 0.045, py = ey + (kind === 'sad' ? R * 0.05 : R * 0.01), ir = R * (child ? 0.135 : 0.115) * (kind === 'scared' ? 0.66 : 1);
    c.fillStyle = d.eye; c.beginPath(); c.arc(px, py, ir, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.arc(px, py + ir * 0.35, ir * 0.62, 0, TAU); c.fill();
    c.fillStyle = '#120a10'; c.beginPath(); c.arc(px, py, ir * 0.56, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(px + ir * 0.34, py - ir * 0.42, ir * 0.32, 0, TAU); c.fill();
    const lid = { sad: [0.18, -0.34], angry: [0.3, 0.42], neutral: [0.16, 0], happy: [0.12, 0] }[kind];               // upper lid: how low, and how it slants (inner end down = anger)
    if (lid) { c.fillStyle = X.skinD; c.beginPath(); const inn = ey - h + h * 2 * (lid[0] + Math.max(0, lid[1]) * 0.55), out = ey - h + h * 2 * (lid[0] + Math.max(0, -lid[1]) * 0.6); c.moveTo(x - s * w * 1.2, ey - h * 1.3); c.lineTo(x - s * w * 1.2, inn); c.lineTo(x + s * w * 1.2, out); c.lineTo(x + s * w * 1.2, ey - h * 1.3); c.fill(); line(0.06); c.beginPath(); c.moveTo(x - s * w * 1.2, inn); c.lineTo(x + s * w * 1.2, out); c.stroke(); }
    c.restore();
    line(0.065); c.beginPath(); c.ellipse(x, ey, w, h, 0, Math.PI * 1.04, Math.PI * 1.96); c.stroke(); line(0.026, 'rgba(60,20,30,0.55)'); c.beginPath(); c.ellipse(x, ey, w, h, 0, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    if (d.role === 'woman') { line(0.055); c.beginPath(); c.moveTo(x + s * w * 0.85, ey - h * 0.55); c.lineTo(x + s * w * 1.45, ey - h * 0.95); c.stroke(); }
  }
  const br = { neutral: [0, 0], happy: [-0.05, 0.04], sad: [0.0, -0.36], angry: [0.1, 0.46], surprised: [-0.17, 0], scared: [-0.12, -0.34], laughing: [-0.08, 0] }[kind] || [0, 0];
  for (const s of [-1, 1]) { const x = fx + s * ex, y = ey - R * (child ? 0.36 : 0.33) + br[0] * R, w = R * 0.17, i = [x - s * w, y + br[1] * R * 0.3], o = [x + s * w, y - br[1] * R * 0.14 + R * 0.03];   // brows: inner end up (sad, scared) or down (angry)
    line(d.role === 'man' ? 0.1 : d.role === 'elder' ? 0.095 : 0.07, X.brow); c.beginPath(); c.moveTo(i[0], i[1]); c.quadraticCurveTo(x, Math.min(i[1], o[1]) - R * 0.05, o[0], o[1]); c.stroke(); }
  if (kind === 'angry') { line(0.035, 'rgba(90,30,30,0.6)'); c.beginPath(); c.moveTo(fx - R * 0.03, ey - R * 0.26); c.lineTo(fx - R * 0.01, ey - R * 0.14); c.stroke(); }
  // nose: a small wedge that points where the head looks, light on top and a shadow under it
  const nz = d.role === 'elder' ? 1.25 : child ? 0.75 : 1; c.fillStyle = X.skinD; c.beginPath(); c.moveTo(R * 0.4, R * 0.08); c.quadraticCurveTo(R * (0.5 + 0.14 * nz), R * 0.24, R * (0.46 + 0.1 * nz), R * 0.33); c.quadraticCurveTo(R * 0.42, R * 0.39, R * 0.32, R * 0.32); c.closePath(); c.fill();
  line(0.042, 'rgba(96,36,30,0.75)'); c.beginPath(); c.moveTo(R * (0.5 + 0.08 * nz), R * 0.24); c.quadraticCurveTo(R * (0.5 + 0.12 * nz), R * 0.36, R * 0.38, R * 0.35); c.stroke();
  const my = R * 0.6, mx = R * 0.3, mouth = (path) => { c.fillStyle = '#5a1622'; path(); c.fill(); c.save(); path(); c.clip(); c.fillStyle = '#d95a62'; c.beginPath(); c.ellipse(mx, my + R * 0.24, R * 0.2, R * 0.12, 0, 0, TAU); c.fill(); if (kind === 'laughing' || kind === 'happy') { c.fillStyle = '#fff6ea'; c.fillRect(mx - R * 0.4, my - R * 0.14, R * 0.8, R * 0.13); } c.restore(); line(0.05); path(); c.stroke(); };
  if (talk >= 0) { const q = [[0.17, 0.15], [0.1, 0.14], [0.21, 0.08], [0.14, 0.03]][talk]; mouth(() => { c.beginPath(); c.ellipse(mx, my + R * 0.03, R * q[0], R * q[1], 0, 0, TAU); }); }
  else if (kind === 'happy') { line(0.06); c.beginPath(); c.moveTo(mx - R * 0.25, my - R * 0.05); c.quadraticCurveTo(mx + R * 0.02, my + R * 0.24, mx + R * 0.27, my - R * 0.07); c.stroke(); line(0.035); c.beginPath(); c.moveTo(mx - R * 0.3, my - R * 0.09); c.lineTo(mx - R * 0.22, my - R * 0.03); c.stroke(); }
  else if (kind === 'laughing') mouth(() => { c.beginPath(); c.moveTo(mx - R * 0.3, my - R * 0.12); c.quadraticCurveTo(mx, my - R * 0.02, mx + R * 0.3, my - R * 0.14); c.quadraticCurveTo(mx + R * 0.2, my + R * 0.32, mx - R * 0.02, my + R * 0.3); c.quadraticCurveTo(mx - R * 0.25, my + R * 0.26, mx - R * 0.3, my - R * 0.12); c.closePath(); });
  else if (kind === 'sad') { line(0.06); c.beginPath(); c.moveTo(mx - R * 0.19, my + R * 0.1); c.quadraticCurveTo(mx, my - R * 0.1 + 1.5 * Math.sin(t * 18), mx + R * 0.2, my + R * 0.09); c.stroke(); line(0.035, 'rgba(90,30,30,0.5)'); c.beginPath(); c.moveTo(mx - R * 0.08, my + R * 0.18); c.lineTo(mx + R * 0.09, my + R * 0.18); c.stroke(); }
  else if (kind === 'angry') { line(0.065); c.beginPath(); c.moveTo(mx - R * 0.2, my + R * 0.09); c.quadraticCurveTo(mx, my - R * 0.03, mx + R * 0.21, my + R * 0.05); c.stroke(); }
  else if (kind === 'surprised') mouth(() => { c.beginPath(); c.ellipse(mx, my + R * 0.05, R * 0.12, R * 0.17 * Math.min(1, 0.4 + k * 4), 0, 0, TAU); });
  else if (kind === 'scared') { line(0.055); c.beginPath(); c.moveTo(mx - R * 0.2, my + R * 0.03); for (let i = 1; i <= 4; i++) c.lineTo(mx - R * 0.2 + i * R * 0.1, my + R * 0.03 + (i % 2 ? -1 : 1) * R * 0.045); c.stroke(); }
  else { line(0.055); c.beginPath(); c.moveTo(mx - R * 0.13, my + R * 0.01); c.quadraticCurveTo(mx, my + R * 0.04, mx + R * 0.15, my - R * 0.01); c.stroke(); }
  if (kind === 'sad') for (let i = 0; i < 2; i++) { const x = fx + ex * (i ? 1 : -1), u = (t * 0.7 + i * 0.5 + seed) % 1, y = ey + R * 0.24 + u * R * 0.62;   // the lower lid fills, then one drop runs down the cheek
    line(0.05, 'rgba(176,224,255,0.95)'); c.beginPath(); c.ellipse(x, ey + R * 0.02, R * 0.13, R * 0.19, 0, 0.25 * Math.PI, 0.75 * Math.PI); c.stroke();
    c.fillStyle = `rgba(166,218,255,${0.95 - 0.6 * u})`; c.beginPath(); c.moveTo(x, y - R * 0.11); c.quadraticCurveTo(x + R * 0.08, y + R * 0.03, x, y + R * 0.06); c.quadraticCurveTo(x - R * 0.08, y + R * 0.03, x, y - R * 0.11); c.fill(); }
  if (kind === 'scared') { c.fillStyle = 'rgba(180,226,255,0.95)'; const y = -R * 0.45 + ((t * 0.6) % 1) * R * 0.5; c.beginPath(); c.moveTo(-R * 0.4, y - R * 0.14); c.quadraticCurveTo(-R * 0.29, y + R * 0.04, -R * 0.4, y + R * 0.07); c.quadraticCurveTo(-R * 0.51, y + R * 0.04, -R * 0.4, y - R * 0.14); c.fill(); }
};
// skull, light, hair, ear, hat and glasses round the face. o = { t, g, tone, ldir, lag, blink, talk, kind, fu, pop }
FIG.head = (c, d, o) => {
  const R = d.R, { g, tone, ldir, lag } = o, ink = FIG.INK, hairC = tone(d.hair, 0.1), hairL = rgb(FIG.tone(d.hairHi || '#8fa6d8', g, 0.1), 0.55), skin = tone(d.skin, 0.08), skinD = tone(d.skin, 0.24), H = _HAIR[d.hairStyle], sk = _SKULL[d.role];
  const out = (P, fill) => { _blob(c, R, P); c.fillStyle = fill; c.fill(); c.lineWidth = R * 0.03; c.strokeStyle = 'rgba(205,222,255,0.3)'; c.stroke(); };
  // behind the skull: long hair, pigtails with a tie; they swing late (follow-through)
  if (H && H.back) { c.save(); c.rotate(lag * 0.8); out(H.back, tone(d.hair, 0.3)); c.strokeStyle = hairL; c.lineWidth = R * 0.05; for (const k of [0, 1, 2]) { c.beginPath(); c.moveTo(-R * (1.12 - k * 0.24), -R * 0.1); c.quadraticCurveTo(-R * (1.24 - k * 0.22), R * 0.7, -R * (1.1 - k * 0.26), R * 1.4); c.stroke(); } c.restore(); }
  if (d.hairStyle === 'puffs') for (const [px, py, r] of [[0.52, -1.12, 0.4], [-0.86, -0.92, 0.5]]) { c.save(); c.translate(px * R, py * R); c.rotate(lag * 1.6); c.fillStyle = hairC; for (let i = 0; i < 9; i++) { const q = i / 9 * TAU; c.beginPath(); c.arc(Math.cos(q) * R * r * 0.62, Math.sin(q) * R * r * 0.62, R * r * 0.46, 0, TAU); c.fill(); } c.strokeStyle = hairL; c.lineWidth = R * 0.035; for (let i = 0; i < 5; i++) { const q = -2.6 + i * 0.5; c.beginPath(); c.arc(Math.cos(q) * R * r * 0.6, Math.sin(q) * R * r * 0.6, R * r * 0.3, q - 0.8, q + 0.8); c.stroke(); } c.restore(); }
  out(sk, skin);
  c.save(); _blob(c, R, sk); c.clip();                                                                              // light: shade wraps the far side only, the face stays readable
  const sg = c.createLinearGradient(-ldir * R * 0.95, R * 0.3, ldir * R * 0.2, -R * 0.2); sg.addColorStop(0, rgb(g.shade, 0.5)); sg.addColorStop(0.45, rgb(g.shade, 0.18)); sg.addColorStop(1, rgb(g.shade, 0)); c.fillStyle = sg; c.fillRect(-R * 1.4, -R * 1.4, R * 2.8, R * 2.8);
  c.fillStyle = 'rgba(120,40,50,0.2)'; c.beginPath(); c.ellipse(R * 0.1, -R * 0.5, R * 1.1, R * 0.24, -0.05, 0, TAU); c.fill();   // the hair's shadow on the forehead
  _blob(c, R, sk); c.lineWidth = R * 0.14; c.strokeStyle = rgb(g.rim, 0.6); c.save(); c.beginPath(); c.rect(ldir > 0 ? R * 0.5 : -R * 1.4, -R * 1.4, R * 0.9, R * 2.2); c.clip(); _blob(c, R, sk); c.stroke(); c.restore();
  if (d.beard) { c.fillStyle = tone(d.hair, 0.05); _blob(c, R, [[-0.86, -0.1], [-0.96, 0.6], [-0.3, 1.2], [0.5, 1.26], [1.02, 0.86], [0.98, 0.34], [0.8, 0.5], [0.62, 0.44], [0.3, 0.4], [0.02, 0.46], [-0.2, 0.62], [-0.52, 0.34], [-0.6, -0.1]]); c.fill(); c.fillStyle = skin; _blob(c, R, [[0.08, 0.5], [0.52, 0.5], [0.62, 0.62], [0.48, 0.82], [0.14, 0.82], [0.0, 0.64]]); c.fill(); }
  c.restore();
  c.save(); c.scale(o.pop, o.pop); FIG.face(c, d, o.kind, o.fu, o.t, o.talk, o.blink, R * 0.01, { skinD, brow: d.role === 'elder' ? tone('#D4DAE8', 0.1) : tone(d.hair, 0.05) });
  if (d.tache) { c.lineWidth = R * 0.07; c.strokeStyle = 'rgba(60,40,50,0.6)'; const P = [[0.38, 0.38], [0.62, 0.4], [0.84, 0.56], [0.7, 0.62], [0.42, 0.54], [0.3, 0.54], [0.04, 0.64], [-0.1, 0.58], [0.1, 0.42]]; _blob(c, R, P); c.stroke(); c.fillStyle = tone(d.hair, 0.04); c.fill(); }
  if (d.glasses) { c.lineWidth = R * 0.05; c.strokeStyle = '#FFC46B'; for (const s of [-1, 1]) { c.beginPath(); c.roundRect(R * (0.27 + s * 0.36 - (s > 0 ? 0.2 : 0.23)), -R * 0.2, R * (s > 0 ? 0.4 : 0.46), R * 0.45, R * 0.17); c.fillStyle = 'rgba(220,240,255,0.1)'; c.fill(); c.stroke(); } c.beginPath(); c.moveTo(R * 0.14, 0); c.quadraticCurveTo(R * 0.28, -R * 0.08, R * 0.43, 0); c.moveTo(-R * 0.32, -R * 0.02); c.lineTo(-R * 0.6, -R * 0.06); c.stroke(); }
  c.restore();
  // hair over the skull, with a few strands of light
  if (H) { out(H.h, hairC); c.save(); _blob(c, R, H.h); c.clip(); c.strokeStyle = hairL; c.lineCap = 'round'; c.lineWidth = R * 0.05; for (const k of [0, 1, 2, 3]) { c.beginPath(); c.moveTo(R * (0.5 - k * 0.3), -R * 1.02); c.quadraticCurveTo(R * (0.2 - k * 0.36), -R * 0.98, R * (0.02 - k * 0.27), -R * (0.66 - k * 0.1)); c.stroke(); } c.restore(); }
  // ear
  c.fillStyle = skin; c.strokeStyle = 'rgba(30,14,30,0.55)'; c.lineWidth = R * 0.035; c.beginPath(); c.ellipse(-R * 0.5, R * 0.14, R * 0.15, R * 0.21, 0.12, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = 'rgba(110,40,40,0.55)'; c.lineWidth = R * 0.04; c.beginPath(); c.arc(-R * 0.48, R * 0.14, R * 0.08, -1.2, 1.8); c.stroke();
};

const R2 = (x, y, d) => { const a = d * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; }, add = (a, b) => [a[0] + b[0], a[1] + b[1]];
// one lit piece: fill, a shade that wraps from the far side, a rim on the light side
function lit(c, path, fill, x0, x1, L, k = 1) {
  path(); c.fillStyle = fill; c.fill(); c.save(); path(); c.clip();
  const g = c.createLinearGradient(L > 0 ? x0 : x1, 0, L > 0 ? x1 : x0, 0); g.addColorStop(0, rgb(G.shade, 0.62 * k)); g.addColorStop(0.55, rgb(G.shade, 0.12 * k)); g.addColorStop(1, 'rgba(210,226,255,0.13)'); c.fillStyle = g; c.fillRect(x0 - 60, -1400, x1 - x0 + 120, 1700);
  c.restore(); const e = c.createLinearGradient(L > 0 ? x0 : x1, 0, L > 0 ? x1 : x0, 0); e.addColorStop(0, rgb(G.rim, 0.1)); e.addColorStop(0.6, rgb(G.rim, 0.16)); e.addColorStop(1, rgb(G.rim, 0.85)); path(); c.lineWidth = 3; c.lineJoin = 'round'; c.strokeStyle = e; c.stroke();
}
// a sleeve or trouser leg: two tapered bones and round joints, drawn as ONE shape (rim under, cloth over it), so no line shows at the elbow
function limb(c, a, j, b, w, fill, L, far) {
  const X = [a[0], j[0], b[0]], x0 = Math.min(...X) - w / 2, x1 = Math.max(...X) + w / 2, r = [w * 0.57, w * 0.49, w * 0.38];
  const path = (g) => { c.beginPath(); for (let [p, q, A, B] of [[a, j, r[0], r[1]], [j, b, r[1], r[2]]]) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l; A += g; B += g; c.moveTo(p[0] + nx * A, p[1] + ny * A); c.lineTo(q[0] + nx * B, q[1] + ny * B); c.lineTo(q[0] - nx * B, q[1] - ny * B); c.lineTo(p[0] - nx * A, p[1] - ny * A); c.closePath(); }
    for (const [p, q] of [[a, r[0]], [j, r[1]], [b, r[2]]]) { c.moveTo(p[0] - q - g, p[1]); c.arc(p[0], p[1], q + g, Math.PI, -Math.PI, true); } };
  const e = c.createLinearGradient(L > 0 ? x0 : x1, 0, L > 0 ? x1 : x0, 0); e.addColorStop(0, rgb(FIG.tone('#5A6C9C', G, 0.6))); e.addColorStop(0.55, rgb(FIG.tone('#7E92C4', G, 0.4))); e.addColorStop(1, rgb(FIG.tone('#C4DAFF', G, far ? 0.45 : 0.1)));
  path(2.6); c.fillStyle = e; c.fill(); path(0); c.fillStyle = fill; c.fill(); c.save(); path(0); c.clip();
  const g = c.createLinearGradient(L > 0 ? x0 : x1, 0, L > 0 ? x1 : x0, 0); g.addColorStop(0, rgb(G.shade, far ? 0.75 : 0.55)); g.addColorStop(0.55, rgb(G.shade, 0.1)); g.addColorStop(1, 'rgba(210,226,255,0.12)'); c.fillStyle = g; c.fillRect(x0 - 40, -1500, x1 - x0 + 80, 2200);
  const u = [a[0] - j[0], a[1] - j[1]], v = [b[0] - j[0], b[1] - j[1]], lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1, m = [u[0] / lu + v[0] / lv, u[1] / lu + v[1] / lv], ml = Math.hypot(...m);
  if (ml > 0.35) { c.strokeStyle = 'rgba(4,6,18,0.42)'; c.lineWidth = 4; c.lineCap = 'round'; const k = [m[0] / ml, m[1] / ml], n = [-k[1], k[0]]; for (const q of [-0.3, 0, 0.3]) { c.beginPath(); c.moveTo(j[0] + k[0] * w * 0.6 + n[0] * w * q * 0.5, j[1] + k[1] * w * 0.6 + n[1] * w * q * 0.5); c.lineTo(j[0] - k[0] * w * 0.05 + n[0] * w * q, j[1] - k[1] * w * 0.05 + n[1] * w * q); c.stroke(); } }   // folds gather in the crook
  c.restore();
}
function hand(c, e, h, r, skin, L, o = {}) {
  c.save(); c.translate(h[0], h[1]); c.rotate(Math.atan2(h[1] - e[1], h[0] - e[0]));
  const palm = () => { c.beginPath(); c.moveTo(-r * 0.55, -r * 0.58); c.quadraticCurveTo(r * 0.7, -r * 0.95, r * (o.grip ? 1.1 : 1.5), -r * 0.5); c.quadraticCurveTo(r * (o.grip ? 1.4 : 1.95), 0, r * (o.grip ? 1.1 : 1.45), r * 0.6); c.quadraticCurveTo(r * 0.5, r * 0.95, -r * 0.55, r * 0.58); c.closePath(); };
  if (o.point) { c.fillStyle = skin; c.beginPath(); c.roundRect(r * 0.6, -r * 0.5, r * 2.1, r * 0.48, r * 0.24); c.fill(); }
  palm(); c.fillStyle = skin; c.fill(); c.strokeStyle = rgb(G.rim, 0.4); c.lineWidth = 2.5; c.stroke(); c.fillStyle = skin; c.beginPath(); c.ellipse(r * 0.5, -r * 0.86, r * 0.62, r * 0.29, -0.45, 0, TAU); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(50,16,30,0.45)'; c.lineWidth = r * 0.1; for (const k of [-0.2, 0.18]) { c.beginPath(); c.moveTo(r * 0.8, r * k); c.lineTo(r * (o.grip ? 1.15 : 1.5), r * k * 1.1); c.stroke(); }
  c.restore();
}
function shoe(c, k, f, w, D, L, air) {
  c.save(); c.translate(f[0], f[1]); c.rotate(clamp(Math.atan2(f[0] - k[0], f[1] - k[1]) * (air ? -0.7 : -0.4), -0.9, 0.9));
  lit(c, () => { c.beginPath(); c.moveTo(-w * 0.52, -w * 0.45); c.lineTo(w * 0.42, -w * 0.45); c.quadraticCurveTo(w * 0.8, -w * 0.12, w * 1.35, w * 0.04); c.quadraticCurveTo(w * 1.58, w * 0.42, w * 1.3, w * 0.5); c.lineTo(-w * 0.55, w * 0.5); c.quadraticCurveTo(-w * 0.75, w * 0.3, -w * 0.52, -w * 0.45); c.closePath(); }, tone(D.shoe, 0.1), -w, w * 1.5, L, 0.6);
  c.fillStyle = 'rgba(226,234,250,0.85)'; c.beginPath(); c.roundRect(-w * 0.62, w * 0.36, w * 2.06, w * 0.15, w * 0.07); c.fill(); c.restore();
}
DK.figure = function (c, D, p, o) {
  const L = D.leg[0] + D.leg[1], lb = D.limb, T = D.torso, tw = D.tw, li = o.light || 1, cloth = tone(D.wear, 0.12), clothF = tone(D.wear, 0.42), leg = tone(D.legs, 0.15), legF = tone(D.legs, 0.45), skin = tone(D.skin, 0.06), skinF = tone(D.skin, 0.36);
  c.save(); c.translate(p.dx, p.dy); c.rotate(p.rot * Math.PI / 180); c.scale(1 + (1 - p.sq) * 0.5, p.sq);
  const hip = [0, -L], onT = (x, y) => add(hip, R2(x, y, p.lean)), sx = [tw * 0.26, -tw * 0.26], shY = -T + lb * 0.7;
  const legs = [-0.1, 0.08].map((k, i) => { const a = [tw * k, -L + lb * 0.1], j = add(a, R2(0, D.leg[0], -p.hip[i])), f = add(j, R2(0, D.leg[1] - lb * 0.42, p.kn[i] - p.hip[i])); return [a, j, f]; });
  const arms = [0, 1].map((i) => { const a = onT(sx[i] * 0.86, shY), j = add(a, R2(0, D.arm[0], p.lean - p.sh[i])), h = add(j, R2(0, D.arm[1] + lb * 0.1, p.lean - p.sh[i] - p.el[i])); return [a, j, h]; });
  const air = p.dy < -12 || Math.abs(p.rot) > 20 || p.sit, armW = lb * 0.9, legW = lb * 1.02, hr = lb * 0.44;
  const drawArm = (i) => { const [a, j, h] = arms[i]; limb(c, a, j, h, armW, i ? cloth : clothF, li, !i); hand(c, j, h, hr, i ? skin : skinF, li, { point: i && p.point, grip: i && o.cane });
    const l = Math.hypot(h[0] - j[0], h[1] - j[1]) || 1, u = [(h[0] - j[0]) / l, (h[1] - j[1]) / l], q = [h[0] - u[0] * lb * 0.12, h[1] - u[1] * lb * 0.12], w = armW * 0.4; c.strokeStyle = tone(D.tone, i ? 0.1 : 0.5); c.lineWidth = 6; c.lineCap = 'butt'; c.beginPath(); c.moveTo(q[0] - u[1] * w, q[1] + u[0] * w); c.lineTo(q[0] + u[1] * w, q[1] - u[0] * w); c.stroke(); };
  drawArm(0);
  const drawLeg = (i) => { const [a, j, f] = legs[i]; limb(c, a, j, f, legW, i ? leg : legF, li, !i); shoe(c, j, f, lb * 0.84, D, li, air); };
  drawLeg(0);
  if (D.pack) { c.save(); c.translate(...hip); c.rotate(p.lean * Math.PI / 180); lit(c, () => { c.beginPath(); c.roundRect(-tw * 0.84, -T * 0.94, tw * 0.52, T * 0.74, 24); }, tone('#E0705A', 0.25), -tw * 0.84, -tw * 0.32, li); c.strokeStyle = 'rgba(8,8,24,0.4)'; c.lineWidth = 4; c.beginPath(); c.roundRect(-tw * 0.8, -T * 0.55, tw * 0.3, T * 0.26, 10); c.stroke(); c.restore(); }
  drawLeg(1);
  // torso: shoulders, waist and hem, turned a little toward the viewer; a skirt or a jacket on top
  c.save(); c.translate(...hip); c.rotate(p.lean * Math.PI / 180);
  const sw = tw * 0.5, ww = tw * (D.dress ? 0.33 : 0.42), hw = tw * (D.dress ? 0.4 : 0.44), body = () => { c.beginPath(); c.moveTo(-tw * 0.15, -T - 6); c.quadraticCurveTo(-sw * 0.92, -T + 2, -sw, -T * 0.8); c.quadraticCurveTo(-ww * 1.04, -T * 0.42, -hw, 16); c.quadraticCurveTo(0, 28, hw, 16); c.quadraticCurveTo(ww * 1.12, -T * 0.42, sw, -T * 0.8); c.quadraticCurveTo(sw * 0.92, -T + 2, tw * 0.15, -T - 6); c.closePath(); };
  if (D.dress) { const sway = (p.hip[0] - p.hip[1]) * 0.25, sit = clamp(Math.min(p.hip[0], p.hip[1]) / 80), len = D.leg[0] * 0.98; c.save(); c.rotate((-p.lean * 0.7 - sit * 62) * Math.PI / 180);
    lit(c, () => { c.beginPath(); c.moveTo(-hw * 0.95, -8); c.quadraticCurveTo(-hw * 1.3, len * 0.5, -tw * 0.62 - Math.abs(sway), len); c.quadraticCurveTo(sway, len + 16, tw * 0.62 + Math.abs(sway), len); c.quadraticCurveTo(hw * 1.3, len * 0.5, hw * 0.95, -8); c.closePath(); }, cloth, -tw * 0.62, tw * 0.62, li);
    c.strokeStyle = 'rgba(8,6,26,0.34)'; c.lineWidth = 5; for (const k of [-0.5, -0.05, 0.42]) { c.beginPath(); c.moveTo(hw * k, 20); c.quadraticCurveTo(hw * k * 1.4, len * 0.5, tw * k * 1.05 + sway * 0.4, len * 0.94); c.stroke(); } c.restore(); }
  lit(c, body, cloth, -sw, sw, li);
  c.save(); body(); c.clip(); const cg = c.createRadialGradient(tw * 0.05, -T, 0, tw * 0.05, -T, tw * 0.55); cg.addColorStop(0, 'rgba(6,8,28,0.6)'); cg.addColorStop(1, 'rgba(6,8,28,0)'); c.fillStyle = cg; c.fillRect(-tw, -T - 20, tw * 2, T * 0.7);
  const V = (y) => { c.beginPath(); c.moveTo(-tw * 0.16, -T - 8); c.lineTo(tw * 0.07, -T + y); c.lineTo(tw * 0.24, -T - 8); c.closePath(); };
  c.lineWidth = 5; c.lineCap = 'round';
  if (D.jacket) { V(T * 0.44); c.fillStyle = tone(D.shirt, 0.12); c.fill(); c.strokeStyle = 'rgba(6,8,26,0.55)'; c.stroke(); c.fillStyle = tone(D.wear, 0.02);   // open jacket: shirt, lapels, buttons
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(tw * (0.04 + s * 0.2), -T - 8); c.lineTo(tw * (0.07 + s * 0.29), -T + T * 0.2); c.lineTo(tw * (0.07 + s * 0.15), -T + T * 0.24); c.lineTo(tw * 0.07, -T + T * 0.45); c.closePath(); c.fill(); c.strokeStyle = 'rgba(200,216,250,0.2)'; c.lineWidth = 2.5; c.stroke(); }
    c.strokeStyle = 'rgba(6,8,26,0.5)'; c.lineWidth = 4; c.beginPath(); c.moveTo(tw * 0.07, -T * 0.55); c.quadraticCurveTo(tw * 0.1, -T * 0.25, tw * 0.05, 26); c.stroke(); c.fillStyle = D.tone; for (const y of [0.44, 0.24]) { c.beginPath(); c.arc(tw * 0.14, -T * y, 6, 0, TAU); c.fill(); } }
  else { V(T * 0.13); c.fillStyle = skinF; c.fill(); c.strokeStyle = tone(D.tone, 0.1); c.lineWidth = 8; c.stroke(); if (D.pack) { c.fillStyle = tone(D.tone, 0.15); c.fillRect(-tw, -T * 0.6, tw * 2, T * 0.13); c.strokeStyle = tone('#E0705A', 0.2); c.lineWidth = 15; c.beginPath(); c.moveTo(-tw * 0.26, -T); c.quadraticCurveTo(-tw * 0.1, -T * 0.6, -tw * 0.32, -T * 0.25); c.stroke(); } if (D.dress) { c.fillStyle = tone(D.tone, 0.2); c.fillRect(-tw, -T * 0.13, tw * 2, 16); } }
  c.strokeStyle = 'rgba(6,8,26,0.3)'; c.lineWidth = 4; for (const k of [0.3, 0.2]) { c.beginPath(); c.moveTo(-sw, -T * k); c.quadraticCurveTo(-sw * 0.6, -T * (k - 0.04), -sw * 0.3, -T * (k + 0.03)); c.stroke(); }
  c.restore();
  const up = p.sh[1] > 105; if (up) drawArm(1);   // a raised arm goes up behind the head, so a wave or a cheer never covers the face
  // neck and head
  const R = D.hh * 0.5, nod = p.head * Math.PI / 180; lit(c, () => { c.beginPath(); c.moveTo(-R * 0.3, -T - R * 0.35); c.lineTo(-R * 0.36, -T + 8); c.quadraticCurveTo(0, -T + 26, R * 0.38, -T + 6); c.lineTo(R * 0.28, -T - R * 0.35); c.closePath(); }, skinF, -R * 0.4, R * 0.4, li, 0.7);
  c.save(); c.translate(0, -T - 6); c.rotate(nod); c.translate(R * 0.06, -R * 0.98);
  const d = { R, role: D.role, skin: D.skin, hair: D.hairC, hairHi: D.hairHi, hairStyle: D.hair, eye: D.eye, beard: D.beard, tache: D.tache, glasses: D.glasses }, kind = o.emo === 'calm' || !o.emo ? 'neutral' : o.emo, t = o.t || 0;
  const open = typeof o.talk === 'number' && o.talk < 1 ? (o.talk > 0.06 ? (o.talk > 0.5 ? 0 : 2) : 3) : o.talk ? [0, 2, 1, 3][Math.floor(Math.abs(Math.sin(t * 5.3) * 2 + Math.sin(t * 13.7)) * 1.4) % 4] : -1;
  FIG.head(c, d, { t, g: G, tone, ldir: li, lag: (-p.head * 0.3 - p.lean * 0.25 + 2 * Math.sin(t * 2.4 - 1.2)) * Math.PI / 180, blink: ((t + D.hh * 0.013) % 2.9) < 0.11 && kind !== 'laughing', talk: kind === 'laughing' ? -1 : open, kind, fu: 1, pop: 1 });
  c.restore(); c.restore();
  if (o.cane) { const h = arms[1][2], g = c.createLinearGradient(h[0] - 8, 0, h[0] + 8, 0); g.addColorStop(0, '#7A4E1E'); g.addColorStop(0.6, '#C9873A'); g.addColorStop(1, '#FFD18A'); c.save(); c.strokeStyle = g; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 13; c.beginPath(); c.moveTo(h[0] + 6, -4 - p.dy); c.lineTo(h[0] + 6, h[1] + 6); c.quadraticCurveTo(h[0] + 6, h[1] - 16, h[0] - 20, h[1] - 12); c.stroke(); c.restore(); }
  if (!up) drawArm(1);
  c.restore();
};
})();
