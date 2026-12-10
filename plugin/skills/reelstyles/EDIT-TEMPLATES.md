# Edit templates

Starter files for graphics on a talking-head video (see `EDIT.md`). Write them to an `edit-templates/` folder in the project. The Inter font is not included: use any clean sans-serif system font.

### `edit-templates/index.html`

````html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>edit insert</title>
  <!-- edit-templates/index.html: every insert kind once (35 s, 1920x1080). For one insert: copy this folder, keep one
       scene div + one E.scene line, set data-duration and dur to the insert's seconds. 9:16: set --W:1080;--H:1920 and the
       stage data-width/height. Render "lower" inserts with --format mov (transparent) and place them with mode "over". -->
  <link rel="stylesheet" href="edit.css">
  <link rel="stylesheet" href="look.css">
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <script src="edit.js"></script>
</head>
<body>
  <div id="stage" style="--W:1920;--H:1080" data-composition-id="main" data-width="1920" data-height="1080" data-start="0" data-duration="35">
    <div id="s1" class="clip" data-start="0" data-duration="4" data-track-index="1"></div>
    <div id="s2" class="clip" data-start="4" data-duration="6" data-track-index="1"></div>
    <div id="s3" class="clip" data-start="10" data-duration="7" data-track-index="1"></div>
    <div id="s4" class="clip" data-start="17" data-duration="5" data-track-index="1"></div>
    <div id="s5" class="clip" data-start="22" data-duration="6" data-track-index="1"></div>
    <div id="s6" class="clip" data-start="28" data-duration="3" data-track-index="1"></div>
    <div id="s7" class="clip" data-start="31" data-duration="4" data-track-index="1"></div>
  </div>
  <script>
    const tl = gsap.timeline({ paused: true }), $ = id => document.getElementById(id);
    E.scene(tl, $("s1"), { kind: "chapter", start: 0, dur: 4, n: 1, title: "Cut the [mistakes]", sub: "Retakes, restarts, long pauses" });
    E.scene(tl, $("s2"), { kind: "point", start: 4, dur: 6, eyebrow: "The rule", text: "The [last take] always stays" });
    E.scene(tl, $("s3"), { kind: "list", start: 10, dur: 7, title: "Three steps", items: ["Transcribe", "Cut", "Place the graphics"] });
    E.scene(tl, $("s4"), { kind: "stat", start: 17, dur: 5, value: 53, suffix: "%", label: "of the raw take removed", source: "this edit, cuts.json" });
    E.scene(tl, $("s5"), { kind: "quote", start: 22, dur: 6, text: "Ideas are expensive. [Choosing] is cheap.", by: "the look board" });
    E.scene(tl, $("s6"), { kind: "lower", start: 28, dur: 3, name: "Maya", role: "AI presenter" });
    E.scene(tl, $("s7"), { kind: "end", start: 31, dur: 4, title: "Thanks for [watching]", sub: "See you next time" });
    tl.set({}, {}, 35);
    window.__timelines = window.__timelines || {}; window.__timelines["main"] = tl;
  </script>
</body>
</html>
````

### `edit-templates/edit.js`

````js
/* edit-templates/edit.js: E.scene(tl, el, spec) builds one long-form insert (EDIT.md step 5). Kinds:
     chapter {n, title, sub}         full card: chapter number + title (a chapter turn; 3-4 s)
     point   {eyebrow, text}         one statement, [marker] on 1-2 words (side; 5-7 s)
     list    {title, items: [..3]}   up to 3 short points, revealed one by one (side; 6-9 s)
     stat    {value, prefix, suffix, decimals, label, source}  one number that counts up (side; 5-7 s)
     quote   {text, by}              a line worth repeating (side; 6-8 s)
     lower   {name, role}            name + role on top of the speaker, transparent (over; 4-5 s)
     end     {title, sub}            last card: the next video / the one action (full; 4-6 s)
   Common: start, dur (s). Text in [brackets] gets the marker. A text that leaves the safe area or is set below 54 px
   (at 1080 px on the short side; 34 px once side mode shrinks the card to 64%) paints a red bar with the reason on every frame: shorten the words, never shrink. */
(function () {
  const LIMIT = { chapter: 6, point: 14, list: 5, quote: 22, end: 10, lower: 6 };   // max words per text field
  const ITEM = 5, BY = 6;   // max words per list item / quote author
  const esc = v => String(v ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = s => (+s.value || 0).toFixed(s.decimals ?? 0);
  const mk = s => String(s ?? "").replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])).replace(/\[([^\]]+)\]/g, '<span class="mk">$1</span>');
  const words = s => String(s ?? "").replace(/[\[\]]/g, "").split(/\s+/).filter(Boolean).length;
  const h = (tag, cls, html, style) => `<${tag} class="${cls}"${style ? ` style="${style}"` : ""}>${html}</${tag}>`;
  const size = (base, n, min) => `font-size:calc(${Math.max(min, Math.round(base - Math.max(0, n - 4) * (base - min) / 10))} * var(--u))`;

  function build(s) {
    switch (s.kind) {
      case "chapter": return { solid: true, html: `<div class="safe">${h("div", "eyebrow e-in", `Chapter ${esc(s.n)}`)}${h("h1", "head e-in", mk(s.title), size(150, words(s.title), 100))}${s.sub ? h("p", "body e-in", mk(s.sub)) : ""}</div>` };
      case "point": return { solid: true, html: `<div class="safe"><div class="card e-in">${s.eyebrow ? h("div", "eyebrow", mk(s.eyebrow)) : ""}${h("h2", "head", mk(s.text), size(124, words(s.text), 84))}</div></div>` };
      case "list": return { solid: true, html: `<div class="safe">${h("h2", "head e-in", mk(s.title), "font-size:calc(96 * var(--u))")}${(s.items || []).slice(0, 3).map((t, i) => `<div class="card row e-in">${h("div", "dot", i + 1)}${h("div", "item", mk(t))}</div>`).join("")}</div>` };
      case "stat": return { solid: true, html: `<div class="safe"><div class="card e-in" style="text-align:center">${h("div", "num", `${esc(s.prefix)}<span class="e-count">0</span>${esc(s.suffix)}`)}${h("p", "body", mk(s.label), "font-size:calc(68 * var(--u));color:var(--text)")}${s.source ? h("p", "body", mk(s.source), "font-size:calc(56 * var(--u))") : ""}</div></div>` };
      case "quote": return { solid: true, html: `<div class="safe"><div class="card e-in">${h("div", "qmark", "&ldquo;")}${h("div", "quote", mk(s.text), size(96, words(s.text), 70))}${s.by ? h("p", "body", `&mdash; ${mk(s.by)}`, "margin-top:calc(24 * var(--u))") : ""}</div></div>` };
      case "lower": return { solid: false, html: `<div class="lower">${h("div", "name e-in", mk(s.name))}${s.role ? h("div", "role e-in", mk(s.role)) : ""}</div>` };
      case "end": return { solid: true, html: `<div class="safe" style="align-items:center;text-align:center">${h("h1", "head e-in", mk(s.title), size(140, words(s.title), 96))}${s.sub ? h("p", "body e-in", mk(s.sub)) : ""}</div>` };
    }
    throw new Error(`edit.js: unknown kind ${s.kind}`);
  }

  function check(el, s) {
    const bad = [];
    for (const k of ["title", "text", "name", "label"]) if (s[k] && LIMIT[s.kind] && words(s[k]) > LIMIT[s.kind]) bad.push(`${k} has ${words(s[k])} words, max ${LIMIT[s.kind]}`);
    (s.kind === "list" ? s.items || [] : []).forEach((t, i) => { if (words(t) > ITEM) bad.push(`item ${i + 1} has ${words(t)} words, max ${ITEM}`); });
    if (s.by && words(s.by) > BY) bad.push(`by has ${words(s.by)} words, max ${BY}`);
    const c = el.querySelector(".e-count"), was = c && c.textContent;
    if (c) c.textContent = fmt(s);   // measure the number the counter ends on, not its 0
    const st = el.closest("#stage").getBoundingClientRect(), u = Math.min(st.width, st.height) / 1080, m = Math.min(st.width, st.height) * 0.05;
    el.querySelectorAll(".head,.body,.item,.eyebrow,.num,.quote,.name,.role").forEach(t => {
      const r = t.getBoundingClientRect(), fs = parseFloat(getComputedStyle(t).fontSize);
      if (r.left < st.left + m - 1 || r.top < st.top + m - 1 || r.right > st.right - m + 1 || r.bottom > st.bottom - m + 1) bad.push(`"${t.textContent.slice(0, 30)}" leaves the safe area`);
      if (fs < 54 * u - 0.5) bad.push(`"${t.textContent.slice(0, 30)}" is ${Math.round(fs / u)} px, under 54 (34 after the side layout shrinks it to 64%)`);
      if (t.scrollWidth > t.clientWidth + 1) bad.push(`"${t.textContent.slice(0, 30)}" overflows its box`);
    });
    if (c) c.textContent = was;
    if (bad.length) { el.insertAdjacentHTML("beforeend", `<div class="e-bad">FIX: ${bad.join("; ")}</div>`); console.error("edit.js:", bad.join("; ")); }
  }

  function scene(tl, el, s) {
    const b = build(s), start = s.start ?? 0, dur = s.dur ?? 5;
    el.classList.add("e-scene"); if (b.solid) el.classList.add("solid");
    el.innerHTML = b.html;
    document.fonts.ready.then(() => check(el, s));   // measure with the real font, not the fallback
    const ins = el.querySelectorAll(".e-in"), out = Math.max(start + 0.6, start + dur - 0.35);
    // enter: rise + fade, staggered so one new thing appears at a time; list items 0.5 s apart
    tl.fromTo(ins, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out", stagger: s.kind === "list" ? 0.5 : 0.12 }, start + 0.05);
    const c = el.querySelector(".e-count");
    if (c) { const o = { v: 0 }; tl.to(o, { v: +s.value || 0, duration: Math.min(1.6, dur * 0.35), ease: "power2.out", onUpdate: () => { c.textContent = o.v.toFixed(s.decimals ?? 0); } }, start + 0.2); }
    if (b.solid) tl.fromTo(el.querySelector(".safe"), { scale: 1 }, { scale: 1.025, duration: dur, ease: "none" }, start);   // slow push: the frame never sits dead
    tl.to(ins, { opacity: 0, y: -20, duration: 0.3, ease: "power2.in" }, out);
  }
  window.E = { scene, words };
})();
````

### `edit-templates/edit.css`

````css
/* edit-templates/edit.css: long-form talking-head inserts (EDIT.md). One look per video: set the variables in look.css.
   Every size is in --u (1 px at 1080 px on the short side), so one file serves 1920x1080 and 1080x1920.
   Everything sits inside .safe: 7% from every edge, so nothing is cut at the frame or under a player's buttons. */
@font-face{font-family:"Inter";font-weight:500;font-display:block;src:url("fonts/Inter-500.woff2") format("woff2");}
@font-face{font-family:"Inter";font-weight:800;font-display:block;src:url("fonts/Inter-800.woff2") format("woff2");}
:root { --bg: #0d1117; --panel: #161c26; --text: #f2f4f8; --dim: rgba(242,244,248,.72); --accent: #ffc247; --ink: #1a1305;
  --f-head: "Inter", Arial, sans-serif; --f-body: "Inter", Arial, sans-serif; --head-weight: 800; --radius: 28; --card: 1; }
html, body { margin: 0; overflow: hidden; background: transparent; }
#stage { position: relative; overflow: hidden; --u: calc(min(var(--W), var(--H)) / 1080 * 1px); width: calc(var(--W) * 1px); height: calc(var(--H) * 1px); }
.e-scene { position: absolute; inset: 0; font-family: var(--f-body); color: var(--text); }
.e-scene.solid { background: radial-gradient(120% 90% at 30% 20%, color-mix(in srgb, var(--accent) 14%, var(--bg)), var(--bg) 70%); }
.safe { position: absolute; inset: 7%; display: flex; flex-direction: column; justify-content: center; gap: calc(28 * var(--u)); }
.card { background: color-mix(in srgb, var(--panel) calc(var(--card) * 100%), transparent); border-radius: calc(var(--radius) * var(--u));
  box-shadow: 0 calc(24 * var(--u)) calc(60 * var(--u)) rgba(0,0,0,calc(var(--card) * .35)); padding: calc(44 * var(--u)) calc(56 * var(--u)); }
.head { font-family: var(--f-head); font-weight: var(--head-weight); line-height: 1.06; letter-spacing: -.02em; margin: 0; }
.eyebrow { font-size: calc(54 * var(--u)); font-weight: 800; letter-spacing: .14em; text-transform: uppercase; color: var(--accent); }
.body { font-size: calc(56 * var(--u)); line-height: 1.3; color: var(--dim); margin: 0; }
.mk { background: var(--accent); color: var(--ink); padding: 0 .14em; border-radius: .12em; box-decoration-break: clone; -webkit-box-decoration-break: clone; }
.num { font-family: var(--f-head); font-weight: var(--head-weight); font-size: calc(280 * var(--u)); line-height: 1; color: var(--accent); font-variant-numeric: tabular-nums; }
.row { display: flex; align-items: center; gap: calc(30 * var(--u)); }
.dot { flex: none; width: calc(96 * var(--u)); height: calc(96 * var(--u)); border-radius: 50%; background: var(--accent); color: var(--ink);
  display: grid; place-items: center; font-weight: 800; font-size: calc(52 * var(--u)); }
.item { font-size: calc(76 * var(--u)); font-weight: 800; line-height: 1.15; }
.lower { position: absolute; left: 7%; bottom: 9%; max-width: 60%; display: flex; flex-direction: column; gap: calc(6 * var(--u)); }
.lower .name { font-family: var(--f-head); font-weight: var(--head-weight); font-size: calc(68 * var(--u)); background: var(--panel); padding: calc(12 * var(--u)) calc(30 * var(--u)); border-left: calc(10 * var(--u)) solid var(--accent); align-self: flex-start; }
.lower .role { font-size: calc(54 * var(--u)); background: var(--accent); color: var(--ink); font-weight: 800; padding: calc(8 * var(--u)) calc(30 * var(--u)); align-self: flex-start; }
.quote { font-family: var(--f-head); font-weight: var(--head-weight); font-size: calc(96 * var(--u)); line-height: 1.15; }
.qmark { font-family: Georgia, serif; font-size: calc(200 * var(--u)); line-height: .5; color: var(--accent); height: calc(80 * var(--u)); }
.e-bad { position: absolute; left: 0; right: 0; top: 0; z-index: 99; background: #e11; color: #fff; font: 800 calc(40 * var(--u)) Arial; padding: calc(16 * var(--u)); }
````

### `edit-templates/look.css`

````css
/* look.css: the one look of this video (EDIT.md step 3 writes it from look.json). Change only these values.
   Fonts: copy the kit's font files into fonts/ and add an @font-face here; never link Google Fonts. */
:root {
  --bg: #0d1117;        /* full-card background */
  --panel: #161c26;     /* card and lower-third surface */
  --text: #f2f4f8;
  --dim: rgba(242,244,248,.72);
  --accent: #ffc247;    /* marker, numbers, bullets */
  --ink: #1a1305;       /* text on the accent */
  --f-head: "Inter", Arial, sans-serif;
  --f-body: "Inter", Arial, sans-serif;
  --head-weight: 800;
  --radius: 28;         /* card corners, px at 1080 */
  --card: 1;            /* 1 = card surface with shadow, 0 = type on the background only */
}
````
