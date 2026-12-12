/*
 * gravity.js: gravitational time dilation.
 *
 * A clock at rest at distance r from a mass M ticks at rate √(1 − 2GM/(r c²))
 * compared with a clock far away. 2GM/c² is the Schwarzschild radius r_s, so
 * the rate is √(1 − r_s/r): zero at the event horizon.
 */
{
  const { $, C, fit, fmt } = TimeLab;
  const GMsun = 1.32712440018e20, c2 = 299792458 ** 2;

  // [name, GM in m³/s², radius in m]
  const bodies = [
    ['Earth surface', 3.986004e14, 6.371e6], ['GPS orbit', 3.986004e14, 2.656e7],
    ['Sun surface', GMsun, 6.957e8], ['White dwarf (Sirius B)', 1.02 * GMsun, 5.8e6],
    ['Neutron star', 1.4 * GMsun, 1.2e4]
  ];
  $('#grav').innerHTML = bodies.map(b => {
    const rate = Math.sqrt(1 - 2 * b[1] / (b[2] * c2)), lost = (1 - rate) * 86400;   // seconds lost per day
    const v = lost > 3600 ? fmt(lost / 3600, 1) + ' h' : lost > 1 ? fmt(lost, 1) + ' s' : lost > 1e-3 ? fmt(lost * 1e3, 1) + ' ms' : fmt(lost * 1e6, 1) + ' μs';
    return `<div class="row"><span>${b[0]}</span><span class="tr"><i style="width:${Math.max(2, (Math.log10(lost) + 6) / 10.5 * 100)}%"></i></span><span class="v">${v}</span></div>`;
  }).join('');

  const S = { far: 0, near: 0 };
  const inputs = () => {
    const r = +$('#bh').value, k = Math.sqrt(1 - 1 / r);
    $('#bhv').textContent = r.toFixed(3) + ' × event horizon radius';
    $('#bhr').textContent = (k * 100).toFixed(1) + '%';
    return { r, k };
  };

  function dial(x, cx, cy, r, t, label) {
    x.fillStyle = C.bg; x.strokeStyle = C.ink; x.lineWidth = 2;
    x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2;
      x.beginPath(); x.moveTo(cx + Math.sin(a) * r * .82, cy - Math.cos(a) * r * .82); x.lineTo(cx + Math.sin(a) * r * .95, cy - Math.cos(a) * r * .95); x.stroke();
    }
    const a = (t % 60) / 60 * Math.PI * 2;
    x.strokeStyle = C.acc; x.lineWidth = 3; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.sin(a) * r * .8, cy - Math.cos(a) * r * .8); x.stroke();
    x.fillStyle = C.ink; x.font = '600 14px Inter,sans-serif'; x.textAlign = 'center'; x.fillText(label, cx, cy + r + 22);
    x.font = '13px JetBrains Mono,monospace'; x.fillText(t.toFixed(1) + ' s', cx, cy + r + 40); x.textAlign = 'start';
  }

  TimeLab.register({
    canvas: 'gc',
    tick(dt) {
      const { r, k } = inputs();
      S.far += dt; S.near += dt * k;
      $('#bhf').textContent = S.far.toFixed(1) + ' s'; $('#bhn').textContent = S.near.toFixed(1) + ' s';
      const [x, w, h] = fit($('#gc'));
      const rs = Math.min(w * .09, 44), bx = rs + 16, by = h * .42, dr = Math.min(38, w * .08);
      for (let i = 8; i > 0; i--) { x.strokeStyle = C.line; x.lineWidth = 1; x.beginPath(); x.arc(bx, by, rs * (1 + i * .9), 0, 7); x.stroke(); }
      x.fillStyle = '#000'; x.strokeStyle = C.acc; x.lineWidth = 2; x.beginPath(); x.arc(bx, by, rs, 0, 7); x.fill(); x.stroke();
      x.fillStyle = C.mute; x.font = '13px Inter,sans-serif'; x.fillText('black hole', bx - rs, by + rs + 20);
      // The near clock's position is schematic, not to scale.
      const far = w - dr - 14, start = bx + rs + dr + 6, nx = start + (r - 1) / 11 * (far - 2 * dr - 24 - start);
      dial(x, nx, by, dr, S.near, 'Near clock');
      dial(x, far, by, dr, S.far, 'Far clock');
      x.fillStyle = C.mute; x.fillText('Each clock’s hand counts its own seconds.', 14, h - 14);
    }
  });
}
