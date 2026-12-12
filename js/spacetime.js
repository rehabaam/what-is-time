/*
 * spacetime.js: a Minkowski (spacetime) diagram with a Lorentz boost.
 *
 * Units: time in years, distance in light years, so light moves at 45°.
 * An observer moving at speed β (fraction of c) assigns each event
 *   t' = γ (t − β x),   x' = γ (x − β t),   γ = 1/√(1 − β²).
 * The interval s² = t² − x² is the same for every observer.
 */
{
  const { $, C, fit } = TimeLab;
  // [label, description, x, t] in the rest frame
  const events = [['O', 'Here, now', 0, 0], ['A', 'Lamp flashes left', -2.4, 1.6], ['B', 'Lamp flashes right', 2.4, 1.6],
    ['C', 'A future event', .6, 3.2], ['D', 'A past event', -1, -2.6]];
  const boost = (b, t, x) => { const g = 1 / Math.sqrt(1 - b * b); return [g * (t - b * x), g * (x - b * t)]; };

  function draw() {
    const b = +$('#mb').value;
    $('#mbv').textContent = (b < 0 ? '−' : '') + Math.abs(b).toFixed(2) + ' c ' + (b > 0 ? 'to the right' : b < 0 ? 'to the left' : '(at rest)');
    const [x, w, h] = fit($('#mc'));
    const s = Math.min(w, h) / 9, ox = w / 2, oy = h / 2, P = (t, xx) => [ox + xx * s, oy - t * s];

    // The rest frame's grid, as seen by the moving observer: it shears.
    x.strokeStyle = C.line; x.lineWidth = 1;
    for (let i = -6; i <= 6; i++) {
      let p = P(...boost(b, -8, i)); x.beginPath(); x.moveTo(...p); p = P(...boost(b, 8, i)); x.lineTo(...p); x.stroke();
      p = P(...boost(b, i, -8)); x.beginPath(); x.moveTo(...p); p = P(...boost(b, i, 8)); x.lineTo(...p); x.stroke();
    }
    // Light cone: identical for every observer.
    x.fillStyle = C.acc; x.globalAlpha = .08;
    x.beginPath(); x.moveTo(ox, oy); x.lineTo(ox - h, oy - h); x.lineTo(ox + h, oy - h); x.fill();
    x.beginPath(); x.moveTo(ox, oy); x.lineTo(ox - h, oy + h); x.lineTo(ox + h, oy + h); x.fill(); x.globalAlpha = 1;
    x.strokeStyle = C.acc; x.lineWidth = 2; x.beginPath();
    x.moveTo(ox - h, oy - h); x.lineTo(ox + h, oy + h); x.moveTo(ox + h, oy - h); x.lineTo(ox - h, oy + h); x.stroke();
    // This observer's axes.
    x.strokeStyle = C.ink; x.lineWidth = 1.5; x.beginPath(); x.moveTo(ox, 10); x.lineTo(ox, h - 10); x.moveTo(10, oy); x.lineTo(w - 10, oy); x.stroke();
    x.fillStyle = C.mute; x.font = '13px Inter,sans-serif';
    x.fillText('time (ct)', ox + 8, 22); x.textAlign = 'end'; x.fillText('space (x)', w - 12, oy - 8); x.textAlign = 'start';
    x.fillText('future', ox - 20, oy - s * 3.9); x.fillText('past', ox - 14, oy + s * 4.1); x.fillText('elsewhere', 12, oy - 8);

    const T = events.map(e => { const [t, xx] = boost(b, e[3], e[2]); return { e, t, xx }; });
    // Lines of "same time" through A and B for this observer.
    x.setLineDash([4, 4]); x.strokeStyle = C.acc2;
    [1, 2].forEach(i => { const y = P(T[i].t, 0)[1]; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); });
    x.setLineDash([]);
    T.forEach(o => {
      const [px, py] = P(o.t, o.xx);
      x.fillStyle = o.e[0] === 'O' ? C.ink : C.acc2; x.beginPath(); x.arc(px, py, 7, 0, 7); x.fill();
      x.fillStyle = C.ink; x.font = '600 14px Inter,sans-serif'; x.fillText(o.e[0], px + 10, py - 8);
    });
    const d = T[2].t - T[1].t;
    $('#mo').textContent = Math.abs(d) < .005 ? 'A and B are simultaneous'
      : (d > 0 ? 'A happens first' : 'B happens first') + `, by ${Math.abs(d).toFixed(2)} years`;
    $('#mev').innerHTML = T.slice(1).map(o => `<div><dt>${o.e[0]}: ${o.e[1]}</dt><dd>t = ${o.t.toFixed(2)}, x = ${o.xx.toFixed(2)}, s² = ${(o.t * o.t - o.xx * o.xx).toFixed(2)}</dd></div>`).join('');
  }
  $('#mb').addEventListener('input', draw);
  const ro = new ResizeObserver(draw); ro.observe($('#mc'));
  TimeLab.register({ init: draw, tick() {} });
}
