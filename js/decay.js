/*
 * decay.js: radioactive decay, time measured by chance.
 *
 * Each atom has the same probability of decaying in any instant, regardless of
 * its age. In a short step dt that probability is 1 − e^(−λ dt), with
 * λ = ln 2 / half-life. No single decay can be predicted, yet the count left
 * follows N(t) = N₀ · 2^(−t / half-life) very closely. That is how
 * radiocarbon dating turns a ratio of atoms into an age:
 *   age = −half-life · log₂(fraction remaining).
 */
{
  const { $, C, fit, fmt, toggle } = TimeLab;
  // [name, half-life, unit]
  const iso = { c14: ['Carbon-14', 5730, 'years'], u238: ['Uranium-238', 4.468e9, 'years'], i131: ['Iodine-131', 8.02, 'days'], rn222: ['Radon-222', 3.82, 'days'] };
  const N = 400, COLS = 25, SEC_PER_HALF = 4;   // one half-life plays in 4 seconds
  const D = { alive: [], t: 0, hist: [], run: !TimeLab.RM };

  function reset() { D.alive = new Array(N).fill(true); D.t = 0; D.hist = [[0, N]]; }
  const count = () => D.alive.reduce((n, a) => n + a, 0);
  const unitText = v => { const [, hl, unit] = iso[$('#di').value]; return fmt(v * hl, v * hl < 100 ? 1 : 0) + ' ' + unit; };

  function step(dt) {
    const halves = dt / SEC_PER_HALF, p = 1 - Math.pow(2, -halves);   // decay chance this frame
    D.t += halves;
    for (let i = 0; i < N; i++) if (D.alive[i] && Math.random() < p) D.alive[i] = false;
    D.hist.push([D.t, count()]);
    if (D.t > 6) reset();   // start again after six half-lives
  }

  // Short axis labels such as "11K years".
  const compact = v => { const [, hl, unit] = iso[$('#di').value]; return Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(v * hl) + ' ' + unit; };

  function draw() {
    const [x, w, h] = fit($('#dc'));
    // Atom grid on top.
    const cell = Math.min(w / COLS, 9), rows = N / COLS;
    for (let i = 0; i < N; i++) {
      const cx = (i % COLS) * cell + cell / 2, cy = Math.floor(i / COLS) * cell + cell / 2;
      x.fillStyle = D.alive[i] ? C.acc : C.line; x.beginPath(); x.arc(cx, cy, cell * .38, 0, 7); x.fill();
    }
    x.fillStyle = C.mute; x.font = '13px Inter,sans-serif';
    x.fillText('Each dot is an atom. Red: not yet decayed.', COLS * cell + 14, 14);
    // Chart below: actual count (accent) against the exponential law (dashed).
    const gx = 0, gw = w - 2, gy = rows * cell + 20, gh = h - gy - 44, X = t => gx + t / 6 * gw, Y = n => gy + gh - n / N * gh;
    x.strokeStyle = C.line; x.lineWidth = 1; x.strokeRect(gx, gy, gw, gh);
    for (let k = 1; k <= 5; k++) { x.beginPath(); x.moveTo(X(k), gy); x.lineTo(X(k), gy + gh); x.stroke(); }
    x.strokeStyle = C.mute; x.setLineDash([4, 4]); x.beginPath();
    for (let t = 0; t <= 6; t += .05) { const y = Y(N * Math.pow(2, -t)); t ? x.lineTo(X(t), y) : x.moveTo(X(t), y); }
    x.stroke(); x.setLineDash([]);
    x.strokeStyle = C.acc; x.lineWidth = 2; x.beginPath();
    D.hist.forEach(([t, n], i) => i ? x.lineTo(X(t), Y(n)) : x.moveTo(X(t), Y(n))); x.stroke();
    // Gridlines are one half-life apart; label every second one.
    x.fillStyle = C.mute;
    for (let k = 0; k <= 6; k += 2) { x.textAlign = k === 0 ? 'start' : k === 6 ? 'end' : 'center'; x.fillText(k ? compact(k) : '0', X(k), gy + gh + 18); }
    x.textAlign = 'start'; x.fillText('Gridlines: one half-life apart. Dashed: the exponential law.', gx, gy + gh + 36);
    const n = count();
    $('#dn').textContent = n + ' of ' + N;
    $('#dt').textContent = unitText(D.t);
    $('#dh').textContent = fmt(iso[$('#di').value][1], 2).replace(/\.00$/, '') + ' ' + iso[$('#di').value][2];
  }

  // Radiocarbon dating calculator.
  function dating() {
    const f = +$('#df').value / 100, age = -5730 * Math.log2(f);
    $('#dfv').textContent = (f * 100).toFixed(1) + '% of the original carbon-14';
    $('#da').textContent = fmt(age, 0) + ' years old';
  }

  $('#di').addEventListener('change', reset);
  $('#dr').addEventListener('click', reset);
  $('#df').addEventListener('input', dating);
  toggle($('#dp'), D);
  TimeLab.register({ canvas: 'dc', init() { reset(); dating(); }, tick(dt) { if (D.run) step(dt); draw(); } });
}
