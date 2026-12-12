/*
 * scales.js: a logarithmic ladder of durations, from the Planck time
 * (5.39 × 10⁻⁴⁴ s) to the age of the universe (4.35 × 10¹⁷ s).
 */
{
  const { $ } = TimeLab;
  const lo = -44, hi = 18;
  const ladder = [
    ['Planck time', 'smallest meaningful time', 5.39e-44], ['Light crosses a proton', '', 3e-24],
    ['Electron circles a hydrogen atom', '', 1.5e-16], ['One cesium oscillation', 'defines the second', 1.09e-10],
    ['One 3 GHz CPU cycle', '', 3.3e-10], ['Hummingbird wingbeat', '', .02], ['Blink of an eye', '', .3],
    ['Heartbeat', '', .85], ['One day', 'Earth turns once', 86400], ['One year', 'Earth orbits the Sun', 3.156e7],
    ['Human lifetime', 'about 80 years', 2.5e9], ['Recorded history', 'about 5,000 years', 1.6e11],
    ['Homo sapiens', 'about 300,000 years', 9.5e12], ['Since the dinosaurs died', '66 million years', 2.08e15],
    ['Age of Earth', '4.54 billion years', 1.43e17], ['Age of the universe', '13.8 billion years', 4.35e17]
  ];
  const sup = n => String(n).replace(/-/g, '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  $('#lad').innerHTML = ladder.map(l => {
    const e = Math.log10(l[2]), p = (e - lo) / (hi - lo) * 100;
    const tag = p > 70 ? `right:${100 - p + 2}%` : `left:calc(${p}% + 12px)`;
    return `<div class="r"><div class="n">${l[0]}${l[1] ? `<small>${l[1]}</small>` : ''}</div>
      <div class="t"><b style="left:${p}%"></b><em style="${tag}">10${sup(Math.round(e))} s</em></div></div>`;
  }).join('');
}
