/*
 * chaos.js: two double pendulums that start almost identically.
 *
 * The laws are fully deterministic, yet a tiny difference in starting angle
 * grows exponentially until the two motions have nothing in common. The
 * separation is drawn on a log scale, where exponential growth is a straight
 * line; its slope is the Lyapunov exponent.
 *
 * Equations of motion for equal masses m = 1 and arm lengths L = 1:
 *   d = θ1 − θ2, den = 3 − cos 2d
 *   θ1'' = (−3g sin θ1 − g sin(θ1 − 2θ2) − 2 sin d (ω2² + ω1² cos d)) / den
 *   θ2'' = 2 sin d (2ω1² + 2g cos θ1 + ω2² cos d) / den
 * integrated with 4th-order Runge–Kutta.
 */
{
  const { $, C, fit, toggle } = TimeLab;
  const g = 9.81;
  const H = { a: null, b: null, t: 0, sep: [], trails: [[], []], run: !TimeLab.RM, split: null };

  const deriv = ([t1, t2, w1, w2]) => {
    const d = t1 - t2, den = 3 - Math.cos(2 * d);
    return [w1, w2,
      (-3 * g * Math.sin(t1) - g * Math.sin(t1 - 2 * t2) - 2 * Math.sin(d) * (w2 * w2 + w1 * w1 * Math.cos(d))) / den,
      2 * Math.sin(d) * (2 * w1 * w1 + 2 * g * Math.cos(t1) + w2 * w2 * Math.cos(d)) / den];
  };
  const add = (s, k, h) => s.map((v, i) => v + k[i] * h);
  const rk4 = (s, h) => {
    const k1 = deriv(s), k2 = deriv(add(s, k1, h / 2)), k3 = deriv(add(s, k2, h / 2)), k4 = deriv(add(s, k3, h));
    return s.map((v, i) => v + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  };

  const offset = () => Math.pow(10, -+$('#hk').value);
  function reset() {
    const e = offset();
    $('#hkv').textContent = '10⁻' + $('#hk').value.replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]) + ' radians';
    H.a = [2.4, 2.0, 0, 0]; H.b = [2.4 + e, 2.0, 0, 0]; H.t = 0; H.sep = []; H.trails = [[], []]; H.split = null;
    $('#hs').textContent = '…';
  }
  function step(dt) {
    const n = 20, h = dt / n;
    for (let i = 0; i < n; i++) { H.a = rk4(H.a, h); H.b = rk4(H.b, h); }
    H.t += dt;
    const s = Math.hypot(H.a[0] - H.b[0], H.a[1] - H.b[1]) || 1e-16;
    H.sep.push([H.t, s]);
    if (H.split === null && s > 0.1) { H.split = H.t; $('#hs').textContent = H.t.toFixed(1) + ' s'; }
    if (H.t > 40) reset();
  }

  function draw() {
    const [x, w, h] = fit($('#hc'));
    const ph = h - 120, L = Math.min(w / 4.4, ph / 4.4), ox = w / 2, oy = ph / 2;
    const tip = s => {
      const x1 = ox + L * Math.sin(s[0]), y1 = oy + L * Math.cos(s[0]);
      return [x1, y1, x1 + L * Math.sin(s[1]), y1 + L * Math.cos(s[1])];
    };
    [[H.a, C.acc2], [H.b, C.acc]].forEach(([s, col], k) => {
      const [x1, y1, x2, y2] = tip(s), tr = H.trails[k];
      tr.push([x2, y2]); if (tr.length > 120) tr.shift();
      x.strokeStyle = col; x.globalAlpha = .35; x.lineWidth = 1.5; x.beginPath();
      tr.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.stroke(); x.globalAlpha = 1;
      x.lineWidth = 2.5; x.beginPath(); x.moveTo(ox, oy); x.lineTo(x1, y1); x.lineTo(x2, y2); x.stroke();
      x.fillStyle = col; x.beginPath(); x.arc(x1, y1, 7, 0, 7); x.arc(x2, y2, 9, 0, 7); x.fill();
    });
    x.fillStyle = C.ink; x.beginPath(); x.arc(ox, oy, 4, 0, 7); x.fill();
    // Separation on a log scale, 10⁻¹⁶ to 10¹.
    const top = ph + 20, ch = h - top - 22, Y = s => top + ch - (Math.log10(s) + 16) / 17 * ch, X = t => t / 40 * w;
    x.strokeStyle = C.line; x.lineWidth = 1; x.strokeRect(0, top, w, ch);
    x.strokeStyle = C.acc; x.lineWidth = 2; x.beginPath();
    H.sep.forEach(([t, s], i) => i ? x.lineTo(X(t), Y(s)) : x.moveTo(X(t), Y(s))); x.stroke();
    x.fillStyle = C.mute; x.font = '13px Inter,sans-serif';
    x.fillText('Gap between the two pendulums, log scale (each gridline ×10), over 40 s', 0, h - 4);
  }

  $('#hk').addEventListener('input', reset);
  $('#hr').addEventListener('click', reset);
  toggle($('#hp'), H);
  TimeLab.register({ canvas: 'hc', init: reset, tick(dt) { if (H.run && dt) step(Math.min(dt, 1 / 30)); draw(); } });
}
