/*
 * lightclock.js: special-relativity time dilation with two light clocks.
 *
 * A light clock is a photon bouncing between two mirrors; one round trip is
 * one tick. Light has the same speed c for every observer, so in a clock moving
 * at speed v the photon's path is a longer diagonal. Its vertical speed is
 * c·√(1 − v²/c²), so each tick takes γ = 1/√(1 − v²/c²) times longer.
 */
{
  const { $, C, fit, fmt } = TimeLab;
  const S = { a: 0, b: 0, x: 0, trail: [] };   // a, b: photon travel in mirror-gaps

  const inputs = () => {
    const b = +$('#lb').value, g = 1 / Math.sqrt(1 - b * b);
    $('#lbv').textContent = b.toFixed(3) + ' c';
    $('#lg').textContent = g.toFixed(3);
    // Twin paradox: a round trip of 4.24 light years each way.
    const earth = 2 * 4.24 / (b || 1e-9), ship = earth / g;
    $('#twin').innerHTML = b > 0
      ? `A round trip to Proxima Centauri (4.24 light years) at this speed takes <b>${fmt(earth, 1)} years</b> on Earth but only <b>${fmt(ship, 1)} years</b> for the travelling twin.`
      : 'At rest, both clocks tick together.';
    return { b, g };
  };
  $('#lb').addEventListener('input', () => { inputs(); S.trail = []; });

  // Triangle wave 0→1→0 over a phase of 2 gaps.
  const tri = p => { const m = p % 2; return m < 1 ? m : 2 - m; };

  TimeLab.register({
    canvas: 'lc',
    tick(dt) {
      const { b, g } = inputs();
      const [x, w, h] = fit($('#lc'));
      const lane = h / 2, gap = lane - 70, c = 0.9;   // c in mirror-gaps per second
      S.a += dt * c;
      S.b += dt * c / g;                               // the moving photon climbs slower
      S.x = (S.x + b * c * gap * dt) % (w + 80);
      $('#lt1').textContent = Math.floor(S.a / 2);
      $('#lt2').textContent = Math.floor(S.b / 2);

      const drawClock = (cx, top, ph, label) => {
        x.strokeStyle = C.ink; x.lineWidth = 3; x.beginPath();
        x.moveTo(cx - 24, top); x.lineTo(cx + 24, top); x.moveTo(cx - 24, top + gap); x.lineTo(cx + 24, top + gap); x.stroke();
        const py = top + gap - tri(ph) * gap;
        x.fillStyle = C.acc; x.beginPath(); x.arc(cx, py, 6, 0, 7); x.fill();
        x.fillStyle = C.mute; x.font = '13px Inter,sans-serif'; x.fillText(label, 12, top - 14);
        return py;
      };
      drawClock(w / 2, 40, S.a, 'Clock at rest: photon goes straight up and down');
      x.strokeStyle = C.line; x.lineWidth = 1; x.beginPath(); x.moveTo(0, lane); x.lineTo(w, lane); x.stroke();
      const cx = S.x - 40;
      const py = drawClock(cx, lane + 40, S.b, `Clock moving right at ${b.toFixed(2)} c: photon zig-zags, ticks ${g.toFixed(2)}× slower`);
      S.trail.push([cx, py]); if (S.trail.length > 160) S.trail.shift();
      x.strokeStyle = C.acc; x.globalAlpha = .5; x.lineWidth = 1.5; x.beginPath();
      S.trail.forEach((p, i) => { const q = S.trail[i - 1]; (!q || p[0] < q[0]) ? x.moveTo(p[0], p[1]) : x.lineTo(p[0], p[1]); });
      x.stroke(); x.globalAlpha = 1;
    }
  });
}
