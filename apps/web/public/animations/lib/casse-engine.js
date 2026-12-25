/*
 * Moteur commun des animations « Le casse du siècle » (une par chapitre).
 * Scène SVG 1920×1080, une timeline GSAP unique (donc « scrubbable »), lecteur
 * avec pièces, vitesse, mode présentateur, plein écran, voix off synchronisée.
 *
 * Usage (après gsap.min.js) :
 *   Casse.create({
 *     prefix: "CHAPITRE 1",                      // en-tête : « CHAPITRE 1 · 03 / 09 · AUTOPSIE »
 *     right: "LE CASSE DU SIÈCLE · SARAH KNAFO", // en-tête de droite
 *     back: { href: "/casse-du-siecle", label: "← Le livre" },
 *     audio: "chapitre-01/narration-fr.mp3",      // facultatif
 *     build(api) { api.scene("Titre", 20, (root, at, dur) => { ... }); },
 *   });
 *
 * Paramètres d'URL : ?chrome=0 (sans contrôles), ?autoplay=0, ?t=<s>,
 * ?scene=<n>, ?speed=<x>, ?presenter=1, ?voice=0.
 */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const W = 1920, H = 1080;
  const C = {
    bg: "#0F1A2E", navy: "#1B2A4E", navy2: "#2D4A7C", blue: "#4A7BC8",
    paper: "#F5F0E6", paperLine: "#D9D1C0", ink: "#1B2A4E", inkSoft: "#5B6478",
    red: "#E63946", redD: "#C41E2A", gold: "#D4AF37",
    white: "#FFFFFF", text: "#F5F0E6", muted: "#8A9BB8", line: "#2D3E60",
  };
  const F = {
    sans: "Inter, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif",
    serif: "'Playfair Display', Georgia, serif",
    mono: "'JetBrains Mono', ui-monospace, Menlo, monospace",
    type: "'Courier Prime', 'Courier New', monospace",
  };
  const nf = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
  const nf1 = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const nf2 = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const eur = (v) => nf.format(Math.round(v)) + " €";

  const CSS = `
  :root { --bg:#0F1A2E; --ink:#F5F0E6; --muted:#8A9BB8; --line:#2D3E60; --red:#E63946; --gold:#D4AF37; --panel:rgba(15,26,46,0.88); }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { height: 100%; background: var(--bg); color: var(--ink); overflow: hidden;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; }
  #stage { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; }
  #stage svg { width: 100%; height: 100%; display: block; }
  .hud { position: fixed; left: 50%; bottom: 16px; transform: translateX(-50%); width: min(1120px, calc(100vw - 24px));
    padding: 8px 12px; border-radius: 14px; background: var(--panel); border: 1px solid var(--line); backdrop-filter: blur(14px);
    box-shadow: 0 8px 30px rgba(0,0,0,0.35); display: flex; align-items: center; gap: 6px; transition: opacity .4s, transform .4s; z-index: 5; }
  .hud.hidden { opacity: 0; transform: translate(-50%, 8px); pointer-events: none; }
  .hud button, .pop button { background: none; border: 0; color: var(--ink); cursor: pointer; height: 32px; min-width: 32px;
    border-radius: 8px; display: grid; place-items: center; flex: none; font: 600 12px 'JetBrains Mono', ui-monospace, monospace; }
  .hud button:hover, .pop button:hover { background: rgba(212,175,55,.14); }
  .hud button:focus-visible, .pop button:focus-visible { outline: 2px solid var(--gold); }
  .hud button.on { background: var(--gold); color: var(--bg); }
  .hud .sep { width: 1px; height: 22px; background: var(--line); flex: none; margin: 0 2px; }
  .time { font: 500 12px 'JetBrains Mono', ui-monospace, monospace; color: var(--muted); flex: none; min-width: 86px; text-align: center; }
  .track { position: relative; flex: 1; height: 28px; cursor: pointer; touch-action: none; min-width: 80px; }
  .track .rail { position: absolute; left: 0; right: 0; top: 13px; height: 3px; background: #2A3A5A; border-radius: 2px; }
  .track .fill { position: absolute; left: 0; top: 13px; height: 3px; background: var(--gold); border-radius: 2px; }
  .track .mark { position: absolute; top: 8px; width: 2px; height: 13px; background: #4A5D82; border-radius: 1px; transform: translateX(-1px); }
  .track .knob { position: absolute; top: 8px; width: 13px; height: 13px; margin-left: -6.5px; border-radius: 50%; background: var(--gold); box-shadow: 0 0 0 3px var(--bg), 0 1px 6px rgba(0,0,0,.4); }
  .tipbar { position: absolute; bottom: 32px; transform: translateX(-50%); padding: 4px 8px; border-radius: 6px; white-space: nowrap;
    background: var(--ink); font: 500 11px 'JetBrains Mono', monospace; color: var(--bg); pointer-events: none; display: none; }
  .hud .chapter { font: 600 11px 'JetBrains Mono', ui-monospace, monospace; letter-spacing: .1em; text-transform: uppercase;
    color: var(--gold); width: 210px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-align: left; padding: 0 8px; display: block; }
  .pop { position: fixed; z-index: 6; background: #13213A; border: 1px solid var(--line); border-radius: 12px; padding: 6px;
    box-shadow: 0 12px 40px rgba(0,0,0,0.45); display: none; min-width: 260px; }
  .pop.open { display: block; }
  .pop button { width: 100%; justify-content: start; display: flex; gap: 10px; align-items: center; padding: 0 10px; font: 500 13px 'Inter', sans-serif; height: 34px; }
  .pop button .n { font: 600 11px 'JetBrains Mono', monospace; color: var(--gold); width: 22px; }
  .pop button.cur { background: rgba(212,175,55,.16); }
  .pop .title { font: 600 10.5px 'JetBrains Mono', monospace; letter-spacing: .14em; color: var(--muted); padding: 6px 10px 4px; text-transform: uppercase; }
  .back { position: fixed; top: 16px; right: 18px; z-index: 5; font: 500 12px 'Inter', sans-serif; color: var(--muted);
    text-decoration: none; padding: 6px 10px; border: 1px solid var(--line); border-radius: 8px; background: var(--panel); transition: opacity .4s; }
  .back:hover { color: var(--ink); }
  .back.hidden { opacity: 0; pointer-events: none; }
  .paused-hint { position: fixed; top: 16px; left: 50%; transform: translateX(-50%); z-index: 5; font: 500 12px 'JetBrains Mono', monospace;
    color: var(--bg); background: var(--gold); padding: 6px 12px; border-radius: 8px; display: none; }
  .paused-hint.show { display: block; }
  .voice-hint { position: fixed; top: 16px; left: 18px; z-index: 6; font: 600 13px 'Inter', sans-serif; color: var(--bg);
    background: var(--gold); border: 0; padding: 8px 14px; border-radius: 8px; cursor: pointer; box-shadow: 0 6px 20px rgba(0,0,0,.35); }
  .voice-hint[hidden], #voice[hidden] { display: none; }
  body.bare .hud, body.bare .back, body.bare .pop, body.bare .voice-hint { display: none !important; }
  body.embedded .back { display: none; }
  @media (max-width: 720px) {
    .hide-sm { display: none !important; }
    .hud { gap: 2px; padding: 6px 8px; bottom: 8px; }
    .hud .chapter { width: 110px; }
    .time { min-width: 70px; font-size: 11px; }
  }`;

  const HUD = `
  <div id="stage" role="img"></div>
  <div class="paused-hint" id="paused-hint">Fin de scène · Espace ou → pour continuer</div>
  <div class="hud" id="hud">
    <button id="prev" aria-label="Scène précédente" title="Scène précédente (←)"><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><rect x="2.5" y="3" width="2" height="10" rx="1"/><path d="M13 3v10L6 8z"/></svg></button>
    <button id="play" aria-label="Lecture / pause" title="Lecture / pause (Espace)"></button>
    <button id="next" aria-label="Scène suivante" title="Scène suivante (→)"><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><rect x="11.5" y="3" width="2" height="10" rx="1"/><path d="M3 3v10l7-5z"/></svg></button>
    <button id="restart" class="hide-sm" aria-label="Rejouer" title="Rejouer (R)"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 8a5 5 0 1 0 1.6-3.7M3 2.5v2.8h2.8"/></svg></button>
    <div class="time" id="time">0:00 / 0:00</div>
    <div class="track" id="track"><div class="rail"></div><div class="fill" id="fill"></div><div class="knob" id="knob"></div><div class="tipbar" id="tipbar"></div></div>
    <button class="chapter" id="chapter" title="Scènes (S)" aria-haspopup="true"></button>
    <span class="sep hide-sm"></span>
    <button id="speed" class="hide-sm" title="Vitesse (+ / −)">1×</button>
    <button id="presenter" class="hide-sm" title="Mode présentateur : pause à la fin de chaque scène (P)" aria-pressed="false"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="2" y="2.5" width="12" height="8" rx="1.2"/><path d="M8 10.5v3M5.5 13.5h5"/></svg></button>
    <button id="voice" aria-label="Voix off" aria-pressed="true" title="Voix off (V)" hidden></button>
    <button id="fs" aria-label="Plein écran" title="Plein écran (F)"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4"/></svg></button>
  </div>
  <div class="pop" id="scenes-pop"></div>
  <button class="voice-hint" id="voice-hint" hidden>🔊 Activer la voix off</button>
  <audio id="narration" preload="auto"></audio>`;

  function create(opts) {
    const style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    document.body.insertAdjacentHTML("afterbegin", HUD);
    if (opts.back) document.body.insertAdjacentHTML("beforeend", `<a class="back" href="${opts.back.href}">${opts.back.label}</a>`);
    const $ = (id) => document.getElementById(id);
    $("stage").setAttribute("aria-label", document.title);

    // ── outils SVG ─────────────────────────────────────────────────────────
    function el(tag, attrs, parent) {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(e);
      return e;
    }
    function txt(parent, x, y, str, o) {
      o = o || {};
      const t = el("text", { x, y, "font-family": o.font || F.sans, "font-size": o.size || 32, "font-weight": o.w || 500,
        fill: o.fill || C.text, "text-anchor": o.anchor || "start" }, parent);
      if (o.italic) t.setAttribute("font-style", "italic");
      if (o.ls) t.setAttribute("letter-spacing", o.ls);
      if (o.opacity != null) t.setAttribute("opacity", o.opacity);
      const lines = String(str).split("\n");
      if (lines.length === 1) t.textContent = str;
      else lines.forEach((ln, i) => { const s = el("tspan", { x, dy: i === 0 ? 0 : (o.lh || (o.size || 32) * 1.3) }, t); s.textContent = ln; });
      return t;
    }
    const rect = (p, x, y, w, h, o) => el("rect", Object.assign({ x, y, width: w, height: h }, o || {}), p);
    const g = (p, o) => el("g", o || {}, p);
    let seed = 7;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "xMidYMid meet" });
    $("stage").appendChild(svg);
    const defs = el("defs", {}, svg);
    defs.innerHTML = `
      <radialGradient id="vig" cx="50%" cy="45%" r="75%"><stop offset="0%" stop-color="#1D2E52"/><stop offset="100%" stop-color="#0A1222"/></radialGradient>
      <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0H0V60" fill="none" stroke="#FFFFFF" stroke-opacity=".035" stroke-width="1"/></pattern>
      <pattern id="tape" width="760" height="56" patternUnits="userSpaceOnUse"><rect width="760" height="56" fill="${C.gold}"/>
        <text x="0" y="37" font-family="${F.mono}" font-weight="700" font-size="24" letter-spacing="3" fill="#111">SCÈNE DE CRIME · NE PAS FRANCHIR · SCÈNE DE CRIME · NE PAS FRANCHIR ·</text></pattern>
      <linearGradient id="corridor" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#000" stop-opacity=".15"/><stop offset="50%" stop-color="#000" stop-opacity=".75"/><stop offset="100%" stop-color="#000" stop-opacity=".15"/></linearGradient>
      <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="14" stdDeviation="18" flood-color="#000" flood-opacity=".45"/></filter>`;
    rect(svg, 0, 0, W, H, { fill: "url(#vig)" });
    rect(svg, 0, 0, W, H, { fill: "url(#grid)" });
    const header = g(svg);
    const hdrLeft = txt(header, 120, 92, "", { font: F.mono, size: 20, w: 700, fill: C.gold, ls: 3 });
    txt(header, W - 120, 92, opts.right || "LE CASSE DU SIÈCLE · SARAH KNAFO", { font: F.mono, size: 18, w: 500, fill: C.muted, anchor: "end", ls: 3 });
    rect(header, 120, 112, W - 240, 1, { fill: C.line });

    // ── timeline et scènes ─────────────────────────────────────────────────
    const tl = gsap.timeline({ paused: true });
    const scenes = [], counters = [];
    let cursor = 0, clipN = 0;
    function scene(title, dur, build, keep) {
      const root = g(svg);
      gsap.set(root, { autoAlpha: 0 });
      const start = cursor, at = (t) => start + t;
      tl.to(root, { autoAlpha: 1, duration: 0.6, ease: "power1.out" }, start);
      build(root, at, dur);
      if (!keep) tl.to(root, { autoAlpha: 0, duration: 0.6, ease: "power1.in" }, start + dur - 0.6);
      scenes.push({ title, time: start, end: start + dur, n: scenes.length + 1 });
      cursor = start + dur;
    }
    function counter(node, from, to, t, dur, fmt, ease) {
      counters.push({ node, from, to, t, dur, fmt, ease: gsap.parseEase(ease || "power2.out") });
      node.textContent = fmt(from);
    }
    const show = (target, t, o) => tl.from(target, Object.assign({ opacity: 0, y: 24, duration: 0.7, ease: "power2.out" }, o || {}), t);
    const hide = (target, t, o) => tl.to(target, Object.assign({ opacity: 0, duration: 0.5 }, o || {}), t);
    const grow = (target, t, o) => tl.from(target, Object.assign({ scaleX: 0, transformOrigin: "0% 50%", duration: 0.9, ease: "power3.out" }, o || {}), t);
    const growY = (target, t, o) => tl.from(target, Object.assign({ scaleY: 0, transformOrigin: "50% 100%", duration: 0.9, ease: "power3.out" }, o || {}), t);
    function heading(root, at, title, sub) {
      const h = txt(root, 120, 196, title, { font: F.serif, size: 64, w: 900, fill: C.white });
      show(h, at(0.3));
      if (sub) { const s = txt(root, 122, 250, sub, { size: 28, w: 500, fill: C.muted }); show(s, at(0.7)); }
    }
    function stamp(root, x, y, label, rot, t, size, color) {
      const s = g(root, { transform: `translate(${x} ${y}) rotate(${rot})` });
      const inner = g(s), fs = size || 30, w = label.length * fs * 0.66 + 40, col = color || C.red;
      rect(inner, -w / 2, -fs * 0.95, w, fs * 1.6, { fill: "none", stroke: col, "stroke-width": 4, rx: 6 });
      txt(inner, 0, fs * 0.25, label, { font: F.mono, size: fs, w: 700, fill: col, anchor: "middle", ls: 2 });
      tl.from(inner, { scale: 2.4, opacity: 0, duration: 0.35, ease: "power4.in", transformOrigin: "50% 50%" }, t);
      return s;
    }
    function circleMark(root, cx, cy, rx, ry, t, o) {
      const e = el("ellipse", Object.assign({ cx, cy, rx, ry, fill: "none", stroke: C.red, "stroke-width": 4, pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1 }, o || {}), root);
      tl.to(e, { attr: { "stroke-dashoffset": 0 }, duration: 0.8, ease: "power2.inOut" }, t);
      return e;
    }
    function typeLine(parent, x, y, w, s, o, t, dur) {
      const id = "clip" + (++clipN);
      const cp = el("clipPath", { id }, defs);
      const cr = rect(cp, x - 10, y - 60, 0, 90);
      const tx = txt(parent, x, y, s, o);
      tx.setAttribute("clip-path", `url(#${id})`);
      tl.to(cr, { attr: { width: w + 20 }, duration: dur || 1.0, ease: "none" }, t);
      return tx;
    }
    function hbars(root, at, x, y, rows, o) {
      const scale = o.scale, rowH = o.rowH || 76, barX = x + (o.labelW || 260);
      rows.forEach((r, i) => {
        const yy = y + i * rowH, hi = !!r[2];
        const lab = txt(root, x, yy + 34, r[0], { size: o.size || 28, w: hi ? 800 : 500, fill: hi ? C.white : C.muted });
        const b = rect(root, barX, yy + 6, Math.max(2, r[1] * scale), 40, { fill: hi ? C.red : C.navy2, rx: 4 });
        const v = txt(root, barX + r[1] * scale + 14, yy + 36, "", { font: F.mono, size: o.size || 28, w: 700, fill: hi ? C.red : C.text });
        const t0 = at(o.t + i * (o.step || 0.25));
        show(lab, t0, { y: 0, x: -12 }); grow(b, t0);
        counter(v, 0, r[1], t0, 0.9, (n) => nf.format(Math.round(n)) + (o.unit || ""));
        show(v, t0 + 0.2, { y: 0 });
      });
    }

    const api = { W, H, C, F, nf, nf1, nf2, eur, el, txt, rect, g, rnd, svg, defs, tl, scene, counter, show, hide, grow, growY,
      heading, stamp, circleMark, typeLine, hbars };
    opts.build(api);
    tl.set({}, {}, cursor);
    const duration = cursor;

    // ── rendu ──────────────────────────────────────────────────────────────
    const sceneAt = (t) => scenes.filter((s) => s.time <= t + 0.01).pop() || scenes[0];
    function render() {
      const t = tl.time();
      counters.forEach((c) => { const p = Math.min(1, Math.max(0, (t - c.t) / c.dur)); c.node.textContent = c.fmt(c.from + (c.to - c.from) * c.ease(p)); });
      const s = sceneAt(t);
      const label = `${opts.prefix} · ${String(s.n).padStart(2, "0")} / ${scenes.length} · ${s.title.toUpperCase()}`;
      if (hdrLeft.textContent !== label) hdrLeft.textContent = label;
      hud();
    }
    tl.eventCallback("onUpdate", render);

    // ── lecteur ────────────────────────────────────────────────────────────
    const params = new URLSearchParams(location.search);
    if (params.get("chrome") === "0") document.body.classList.add("bare");
    try { if (window.self !== window.top) document.body.classList.add("embedded"); } catch (e) { document.body.classList.add("embedded"); }
    const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
    const ICON_PLAY = '<svg width="16" height="16" viewBox="0 0 16 16"><path d="M4 2.5v11l9-5.5z" fill="currentColor"/></svg>';
    const ICON_PAUSE = '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><rect x="3.5" y="2.5" width="3" height="11" rx="1"/><rect x="9.5" y="2.5" width="3" height="11" rx="1"/></svg>';
    const track = $("track");
    scenes.forEach((s) => { if (s.time <= 0) return; const m = document.createElement("div"); m.className = "mark"; m.style.left = (s.time / duration) * 100 + "%"; track.appendChild(m); });

    let lastPlaying = null, lastScene = null, audioReady = false;
    function hud() {
      const t = tl.time();
      $("time").textContent = `${fmt(t)} / ${fmt(duration)}`;
      const p = (t / duration) * 100;
      $("fill").style.width = p + "%"; $("knob").style.left = p + "%";
      const playing = !tl.paused() && t < duration;
      if (playing !== lastPlaying) { $("play").innerHTML = playing ? ICON_PAUSE : ICON_PLAY; lastPlaying = playing; }
      const s = sceneAt(t);
      if (s !== lastScene) { $("chapter").textContent = `${String(s.n).padStart(2, "0")} · ${s.title}`; lastScene = s; buildPop(); }
    }
    function seek(t) { tl.pause(); tl.seek(Math.max(0, Math.min(duration, t)), false); render(); $("paused-hint").classList.remove("show"); }
    function play() {
      if (tl.time() >= duration - 0.05) tl.seek(0);
      $("paused-hint").classList.remove("show");
      tl.play(); hud();
      if (audioReady) syncAudio(true);
    }
    function toggle() { tl.paused() || tl.time() >= duration ? play() : (tl.pause(), hud()); }
    function goScene(i) { const s = scenes[Math.max(0, Math.min(scenes.length - 1, i))]; const was = !tl.paused(); seek(s.time + 0.001); if (was) play(); }
    const cur = () => scenes.indexOf(sceneAt(tl.time()));
    $("play").onclick = toggle;
    $("restart").onclick = () => { seek(0); play(); };
    $("prev").onclick = () => { const i = cur(); goScene(tl.time() - scenes[i].time > 1.5 ? i : i - 1); };
    $("next").onclick = () => goScene(cur() + 1);

    const speeds = [0.75, 1, 1.25, 1.5, 2];
    let si = speeds.indexOf(parseFloat(params.get("speed")) || 1); if (si < 0) si = 1;
    const setSpeed = (i) => { si = Math.max(0, Math.min(speeds.length - 1, i)); tl.timeScale(speeds[si]); $("speed").textContent = speeds[si] + "×"; if (audioReady) syncAudio(true); };
    $("speed").onclick = () => setSpeed((si + 1) % speeds.length);
    setSpeed(si);

    // voix off
    const audio = $("narration"), vhint = $("voice-hint");
    const ICON_VOICE = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6h2.5l3.5-3v10L5 10H2.5z" fill="currentColor"/><path d="M11 5.5a3.5 3.5 0 0 1 0 5M12.8 3.6a6 6 0 0 1 0 8.8"/></svg>';
    const ICON_MUTE = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6h2.5l3.5-3v10L5 10H2.5z" fill="currentColor"/><path d="M11 6l4 4M15 6l-4 4"/></svg>';
    let voiceOn = !!opts.audio && params.get("voice") !== "0", blocked = false;
    try { if (!params.has("voice") && localStorage.getItem("casse-voice") === "0") voiceOn = false; } catch (e) {}
    function syncAudio(force) {
      if (!opts.audio) return;
      const t = tl.time();
      const live = voiceOn && !tl.paused() && t < duration && t < (audio.duration || Infinity);
      if (!live) { if (!audio.paused) audio.pause(); return; }
      audio.playbackRate = tl.timeScale();
      if (force || Math.abs(audio.currentTime - t) > 0.3) { try { audio.currentTime = t; } catch (e) {} }
      if (audio.paused && !blocked) { const pr = audio.play(); if (pr && pr.catch) pr.catch(() => { blocked = true; vhint.hidden = false; }); }
    }
    function setVoice(v, gesture) {
      voiceOn = v && !!opts.audio;
      $("voice").innerHTML = voiceOn ? ICON_VOICE : ICON_MUTE;
      $("voice").setAttribute("aria-pressed", String(voiceOn));
      try { localStorage.setItem("casse-voice", voiceOn ? "1" : "0"); } catch (e) {}
      if (gesture) { blocked = false; vhint.hidden = true; }
      syncAudio(true);
    }
    if (opts.audio) {
      audio.src = opts.audio;
      $("voice").hidden = false;
      $("voice").onclick = () => setVoice(!voiceOn, true);
      vhint.onclick = () => { blocked = false; vhint.hidden = true; setVoice(true, true); if (tl.paused()) play(); };
      setVoice(voiceOn, false);
    }
    audioReady = true;

    // mode présentateur
    let presenter = params.get("presenter") === "1";
    try { if (!params.has("presenter")) presenter = localStorage.getItem("casse-presenter") === "1"; } catch (e) {}
    const setPresenter = (v) => { presenter = v; $("presenter").classList.toggle("on", v); $("presenter").setAttribute("aria-pressed", String(v)); try { localStorage.setItem("casse-presenter", v ? "1" : "0"); } catch (e) {} };
    $("presenter").onclick = () => setPresenter(!presenter);
    setPresenter(presenter);
    let prevT = 0;
    gsap.ticker.add(() => {
      const t = tl.time();
      if (presenter && !tl.paused()) {
        const stop = scenes.find((s) => s.n < scenes.length && prevT < s.end - 0.7 && t >= s.end - 0.7);
        if (stop) { tl.pause(); tl.seek(stop.end - 0.7, false); render(); $("paused-hint").classList.add("show"); }
      }
      prevT = tl.time();
      syncAudio(false);
    });

    // piste
    const tip = $("tipbar");
    const tAt = (e) => { const r = track.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * duration; };
    let dragging = false, resume = false;
    track.addEventListener("pointerdown", (e) => { dragging = true; resume = !tl.paused(); track.setPointerCapture(e.pointerId); seek(tAt(e)); });
    track.addEventListener("pointermove", (e) => { const t = tAt(e), r = track.getBoundingClientRect(); tip.style.display = "block"; tip.style.left = (e.clientX - r.left) + "px"; tip.textContent = `${fmt(t)} · ${sceneAt(t).title}`; if (dragging) seek(t); });
    track.addEventListener("pointerleave", () => { tip.style.display = "none"; });
    track.addEventListener("pointerup", () => { dragging = false; if (resume) play(); });

    // menu des scènes
    const pop = $("scenes-pop");
    function buildPop() {
      const c = sceneAt(tl.time());
      pop.innerHTML = '<div class="title">Scènes</div>' + scenes.map((s, i) => `<button data-i="${i}" class="${s === c ? "cur" : ""}"><span class="n">${String(s.n).padStart(2, "0")}</span>${s.title}</button>`).join("");
    }
    pop.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; goScene(+b.dataset.i); pop.classList.remove("open"); });
    const openPop = () => { buildPop(); const r = $("chapter").getBoundingClientRect(); pop.classList.add("open"); pop.style.left = Math.max(8, Math.min(window.innerWidth - pop.offsetWidth - 8, r.left)) + "px"; pop.style.top = (r.top - pop.offsetHeight - 8) + "px"; };
    $("chapter").onclick = (e) => { e.stopPropagation(); pop.classList.contains("open") ? pop.classList.remove("open") : openPop(); };
    document.addEventListener("click", (e) => { if (!pop.contains(e.target)) pop.classList.remove("open"); });

    const fs = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); };
    $("fs").onclick = fs;

    // masquer les contrôles au repos
    let idle;
    const back = () => document.querySelector(".back");
    const wake = () => {
      $("hud").classList.remove("hidden"); back()?.classList.remove("hidden");
      clearTimeout(idle);
      idle = setTimeout(() => { if (!tl.paused() && !pop.classList.contains("open")) { $("hud").classList.add("hidden"); back()?.classList.add("hidden"); } }, 2600);
    };
    ["pointermove", "pointerdown", "touchstart"].forEach((ev) => document.addEventListener(ev, wake, { passive: true }));

    document.addEventListener("keydown", (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      if (k === " " || k === "k") { e.preventDefault(); toggle(); }
      else if (k === "ArrowRight") { if ($("paused-hint").classList.contains("show")) play(); else goScene(cur() + 1); }
      else if (k === "ArrowLeft") $("prev").click();
      else if (k === "r" || k === "R") $("restart").click();
      else if (k === "f" || k === "F") fs();
      else if (k === "s" || k === "S") $("chapter").click();
      else if (k === "p" || k === "P") setPresenter(!presenter);
      else if ((k === "v" || k === "V") && opts.audio) setVoice(!voiceOn, true);
      else if (k === "+" || k === "=") setSpeed(si + 1);
      else if (k === "-") setSpeed(si - 1);
      else if (k === "Escape") pop.classList.remove("open");
      else if (/^[1-9]$/.test(k)) goScene(+k - 1);
      else return;
      wake();
    });

    const fontsReady = Promise.race([
      Promise.all(["700 16px 'Playfair Display'", "900 16px 'Playfair Display'", "600 16px Inter", "700 16px 'JetBrains Mono'", "400 16px 'Courier Prime'"].map((f) => document.fonts.load(f))),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
    fontsReady.then(() => {
      let t0 = parseFloat(params.get("t")) || 0;
      const sc = parseInt(params.get("scene"), 10);
      if (sc >= 1 && sc <= scenes.length) t0 = scenes[sc - 1].time + 0.001;
      tl.seek(t0, false); render();
      if (params.get("autoplay") !== "0" && params.get("chrome") !== "0") play();
      wake();
      window.__casse = { tl, scenes, duration, seek, render, play };
      document.body.dataset.scenes = scenes.map((s) => s.time).join(",") + "|" + duration.toFixed(2);
      document.body.dataset.ready = "1";
    });
    return api;
  }

  window.Casse = { create };
})();
