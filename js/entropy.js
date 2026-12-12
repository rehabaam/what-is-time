/*
 * entropy.js: the arrow of time in a box of gas.
 *
 * Particles fly in straight lines and bounce off the walls. They never collide
 * with each other, so the motion is exactly reversible: negate every velocity
 * and each particle retraces its path.
 *
 * Entropy is measured by coarse-graining: split the box into 50 cells, find
 * the fraction p of particles in each, and compute S = −Σ p ln p, scaled so
 * an even spread is 100%.
 */
{
  const { $, C, fit, toggle } = TimeLab;
  const N = 420, GX = 10, GY = 5, E = { p: [], dir: 1, step: 0, run: !TimeLab.RM, H: [] };

  function reset() {
    E.p = [];
    for (let i = 0; i < N; i++) {
      const a = Math.random() * Math.PI * 2, v = .12 + Math.random() * .25;
      E.p.push([.02 + Math.random() * .18, .05 + Math.random() * .4, Math.cos(a) * v, Math.sin(a) * v]);   // x, y, vx, vy
    }
    E.dir = 1; E.step = 0; E.H = []; $('#ed').textContent = 'forward';
  }
  // Fixed time step: needed for exact reversal.
  function step() {
    const dt = 1 / 60;
    for (const q of E.p) {
      q[0] += q[2] * dt; q[1] += q[3] * dt;
      if (q[0] < 0) { q[0] = -q[0]; q[2] = -q[2]; } if (q[0] > 1) { q[0] = 2 - q[0]; q[2] = -q[2]; }
      if (q[1] < 0) { q[1] = -q[1]; q[3] = -q[3]; } if (q[1] > 1) { q[1] = 2 - q[1]; q[3] = -q[3]; }
    }
    E.step += E.dir;
  }
  function entropy() {
    const c = new Array(GX * GY).fill(0);
    for (const q of E.p) c[Math.min(GX - 1, Math.floor(q[0] * GX)) + GX * Math.min(GY - 1, Math.floor(q[1] * GY))]++;
    let S = 0; for (const n of c) if (n) { const p = n / N; S -= p * Math.log(p); }
    return S / Math.log(GX * GY);
  }
  function reverse() {
    for (const q of E.p) { q[2] = -q[2]; q[3] = -q[3]; }
    E.dir = -E.dir; $('#ed').textContent = E.dir > 0 ? 'forward' : 'backward';
  }

  toggle($('#ep'), E);
  $('#er').addEventListener('click', reverse);
  $('#ez').addEventListener('click', reset);

  TimeLab.register({
    canvas: 'ec', init: reset,
    tick() {
      if (E.run) { step(); if (E.dir < 0 && E.step <= 0) reverse(); }   // back at the start: go forward again
      const S = entropy(); E.H.push(S); if (E.H.length > 900) E.H.shift();
      $('#es').textContent = E.step; $('#ee').textContent = Math.round(S * 100) + '%';
      const [x, w, h] = fit($('#ec')), bh = h - 110, bw = w - 2;
      x.strokeStyle = C.ink; x.lineWidth = 2; x.strokeRect(1, 1, bw, bh);
      x.fillStyle = C.acc2; for (const q of E.p) x.fillRect(2 + q[0] * (bw - 4) - 2, 2 + q[1] * (bh - 4) - 2, 4, 4);
      const top = bh + 24, ch = h - top - 6;
      x.fillStyle = C.mute; x.font = '13px Inter,sans-serif'; x.fillText('Entropy over time', 0, top - 6);
      x.strokeStyle = C.line; x.lineWidth = 1; x.strokeRect(0, top, w, ch);
      x.strokeStyle = C.acc; x.lineWidth = 2; x.beginPath();
      E.H.forEach((v, i) => { const px = i / 900 * w, py = top + ch - v * ch; i ? x.lineTo(px, py) : x.moveTo(px, py); });
      x.stroke();
    }
  });
}
