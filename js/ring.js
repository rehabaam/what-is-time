/*
 * ring.js: the hero ring clock.
 * Each ring shows how far we are through the current minute, hour, day,
 * month and year of the simulated clock (TimeLab.clock).
 */
{
  const { $, clock, pad } = TimeLab;

  // Speed buttons: data-s is a multiplier of real time ("now" resets).
  $('#speeds').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.s === 'now') clock.reset(); else clock.setSpeed(+b.dataset.s);
    for (const x of $('#speeds').children)
      x.setAttribute('aria-pressed', x.dataset.s !== 'now' && +x.dataset.s === clock.speed ? 'true' : 'false');
  });

  // Fraction of the way from date a to date b.
  const frac = (d, a, b) => (d - a) / (b - a);
  const rings = [
    ['minute', d => (d.getSeconds() + d.getMilliseconds() / 1000) / 60],
    ['hour',   d => (d.getMinutes() + d.getSeconds() / 60) / 60],
    ['day',    d => (d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600) / 24],
    ['month',  d => frac(d, new Date(d.getFullYear(), d.getMonth(), 1), new Date(d.getFullYear(), d.getMonth() + 1, 1))],
    ['year',   d => frac(d, new Date(d.getFullYear(), 0, 1), new Date(d.getFullYear() + 1, 0, 1))]
  ];
  const R = [186, 158, 130, 102, 74];
  const lbl = 'font-size="13" fill="#fff" stroke="#1f3fd1" stroke-width="4" paint-order="stroke"';

  // Each ring is a circle with pathLength=100, so stroke-dasharray "p 100"
  // draws exactly p percent of it.
  $('#ring').innerHTML =
    rings.map((r, i) => `<circle cx="200" cy="200" r="${R[i]}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="20"/>
      <circle id="rg${i}" cx="200" cy="200" r="${R[i]}" fill="none" stroke="${i ? '#fff' : '#ff5a3c'}" stroke-width="20"
        pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 200 200)"/>`).join('') +
    rings.map((r, i) => `<text x="194" y="${200 - R[i] + 5}" text-anchor="end" ${lbl}>${r[0]}</text>
      <text id="rp${i}" x="206" y="${200 - R[i] + 5}" ${lbl}></text>`).join('') +
    `<text id="rt" x="200" y="208" text-anchor="middle" font-size="28" font-weight="600" fill="#fff" font-family="JetBrains Mono,monospace"></text>`;

  TimeLab.register({
    canvas: 'ring',
    tick() {
      const d = new Date(clock.now());
      rings.forEach((r, i) => {
        const p = Math.max(0, Math.min(1, r[1](d)));
        $('#rg' + i).setAttribute('stroke-dasharray', `${p * 100} 100`);
        $('#rp' + i).textContent = Math.floor(p * 100) + '%';
      });
      $('#rt').textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
      $('#simdate').textContent = d.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
        + (clock.speed === 1 ? '' : ' (simulated)');
    }
  });
}
