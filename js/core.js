/*
 * core.js: shared helpers for every simulation.
 *
 * Each simulation file registers itself with TimeLab.register({...}).
 * One requestAnimationFrame loop (started at the end of index.html) calls
 * each simulation's tick(dt) while its canvas is on screen, so off-screen
 * simulations cost nothing.
 */
window.TimeLab = (() => {
  const $ = s => document.querySelector(s);

  // People who ask their OS for reduced motion get paused simulations.
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Canvas cannot read CSS variables, so we read resolved colours from
  // hidden swatch elements and refresh them in case the theme changes.
  const C = {};
  const readColours = () => { for (const s of $('#sw').children) C[s.dataset.c] = getComputedStyle(s).color; };
  readColours(); setInterval(readColours, 1000);

  // Size a canvas to its CSS box at device pixel ratio and clear it.
  // Returns [context, cssWidth, cssHeight].
  function fit(c) {
    const r = c.getBoundingClientRect(), d = devicePixelRatio || 1;
    const W = Math.max(1, Math.round(r.width * d)), H = Math.max(1, Math.round(r.height * d));
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const x = c.getContext('2d');
    x.setTransform(d, 0, 0, d, 0, 0);
    x.clearRect(0, 0, r.width, r.height);
    return [x, r.width, r.height];
  }

  const fmt = (n, d = 2) => n.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
  const pad = (n, l = 2) => String(n).padStart(l, '0');

  // Track which canvases are visible.
  const vis = new Set();
  const io = new IntersectionObserver(es => { for (const e of es) e.isIntersecting ? vis.add(e.target.id) : vis.delete(e.target.id); });

  // ---- Simulated "now" -------------------------------------------------
  // simNow() = anchorTime + (realElapsed × speed). Changing speed re-anchors
  // so the simulated clock never jumps.
  let speed = 1, aT = Date.now(), aP = performance.now();
  const clock = {
    now: () => aT + (performance.now() - aP) * speed,
    get speed() { return speed; },
    setSpeed(s) { aT = clock.now(); aP = performance.now(); speed = s; },
    reset() { aT = Date.now(); aP = performance.now(); speed = 1; }
  };

  // ---- Simulation registry and main loop -------------------------------
  // A simulation is { canvas?: id, always?: bool, every?: seconds, tick(dt), init?() }
  const sims = [];
  const register = s => sims.push(s);

  // A play/pause toggle button wired to an object with a boolean field.
  function toggle(btn, obj, key = 'run') {
    const show = () => { btn.setAttribute('aria-pressed', obj[key]); btn.textContent = obj[key] ? 'Running' : 'Paused'; };
    btn.addEventListener('click', () => { obj[key] = !obj[key]; show(); });
    show();
    return show;
  }

  function start() {
    // ?only=<section-id> shows that one section by itself (used to take the
    // README screenshots, and handy for linking to a single demo).
    const only = new URLSearchParams(location.search).get('only');
    if (only && document.getElementById(only))
      document.querySelectorAll('header, nav, main > section, footer').forEach(e => { if (e.id !== only) e.hidden = true; });
    for (const s of sims) {
      if (s.canvas) io.observe($('#' + s.canvas));
      try { s.init && s.init(); s.tick(0); } catch (e) { console.error(s.canvas || 'sim', e); }
    }
    let last = performance.now();
    function loop(now) {
      const dt = RM ? 0 : Math.min(0.05, (now - last) / 1000);
      last = now;
      for (const s of sims) {
        if (s.canvas && !s.always && !vis.has(s.canvas)) continue;
        if (s.every) { s.acc = (s.acc || 0) + (now - (s.lastT || now)) / 1000; s.lastT = now; if (s.acc < s.every) continue; s.acc = 0; }
        try { s.tick(dt); } catch (e) { console.error(s.canvas || 'sim', e); }
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  return { $, RM, C, fit, fmt, pad, clock, register, toggle, start };
})();
