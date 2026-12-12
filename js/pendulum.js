/*
 * pendulum.js: a simple pendulum, integrated numerically.
 *
 * Equation of motion: θ'' = −(g/L)·sin θ.
 * For small angles sin θ ≈ θ and the period is T = 2π√(L/g), independent of
 * amplitude. At large angles the true period is longer, which the
 * "measured period" readout shows.
 */
{
  const { $, C, fit } = TimeLab;
  const P = { th: 0, w: 0, t: 0, last: null, per: null, ticks: 0 };

  const inputs = () => {
    const L = +$('#pl').value, a = +$('#pa').value, g = +$('#pg').value;
    $('#plv').textContent = L.toFixed(2) + ' m';
    $('#pav').textContent = a + '°';
    $('#pf').textContent = (2 * Math.PI * Math.sqrt(L / g)).toFixed(3) + ' s';
    return { L, a, g };
  };
  const reset = () => {
    const { a } = inputs();
    Object.assign(P, { th: a * Math.PI / 180, w: 0, last: null, per: null, ticks: 0 });
    $('#pm').textContent = '…'; $('#pt').textContent = '0';
  };
  ['#pl', '#pa', '#pg'].forEach(s => $(s).addEventListener('input', reset));

  // Semi-implicit Euler with 40 sub-steps per frame is accurate enough here.
  function step(dt) {
    const { L, g } = inputs(), n = 40, h = dt / n;
    for (let i = 0; i < n; i++) {
      const prev = P.th;
      P.w += -(g / L) * Math.sin(P.th) * h;
      P.th += P.w * h;
      P.t += h;
      // Each pass through the bottom is one "tick"; two ticks make a period.
      if ((prev < 0 && P.th >= 0) || (prev > 0 && P.th <= 0)) {
        P.ticks++;
        if (prev < 0) { if (P.last !== null) P.per = P.t - P.last; P.last = P.t; }
      }
    }
    $('#pt').textContent = P.ticks;
    if (P.per) $('#pm').textContent = P.per.toFixed(3) + ' s';
  }

  function draw() {
    const [x, w, h] = fit($('#pc'));
    const L = +$('#pl').value, s = (h * .62) / 4, ox = w / 2, oy = h * .3;
    x.strokeStyle = C.line; x.lineWidth = 1; x.setLineDash([3, 5]);
    x.beginPath(); x.arc(ox, oy, L * s, 0, Math.PI * 2); x.stroke(); x.setLineDash([]);
    x.fillStyle = C.mute; x.fillRect(ox - 50, oy - 4, 100, 4);
    const bx = ox + Math.sin(P.th) * L * s, by = oy + Math.cos(P.th) * L * s;
    x.strokeStyle = C.ink; x.lineWidth = 2; x.beginPath(); x.moveTo(ox, oy); x.lineTo(bx, by); x.stroke();
    x.fillStyle = C.acc; x.beginPath(); x.arc(bx, by, 14, 0, Math.PI * 2); x.fill();
    x.fillStyle = C.mute; x.font = '13px Inter,sans-serif'; x.fillText(P.ticks % 2 ? 'tock' : 'tick', 16, 24);
  }

  // Frequencies of real clocks, drawn as log-scaled bars.
  const freq = [['Pendulum, 1 m', 0.4985], ['Human heart', 1.2], ['Quartz watch', 32768], ['CPU core clock', 3e9],
    ['Cesium atomic clock', 9192631770], ['Optical lattice clock', 429228004229873]];
  $('#freq').innerHTML = freq.map(f => `<div class="row"><span>${f[0]}</span><span class="tr"><i style="width:${Math.max(2, (Math.log10(f[1]) + 1) / 16 * 100)}%"></i></span>
    <span class="v">${f[1] < 10 ? f[1] + ' Hz' : f[1].toExponential(2).replace('e+', ' × 10^') + ' Hz'}</span></div>`).join('');

  TimeLab.register({ canvas: 'pc', init: reset, tick(dt) { step(dt); draw(); } });
}
