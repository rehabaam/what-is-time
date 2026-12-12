/*
 * calendar.js: the cosmic calendar (popularised by Carl Sagan).
 * The 13.8-billion-year history of the universe is squeezed into one year:
 * the Big Bang is midnight on 1 January, today is midnight on 31 December.
 * One calendar day ≈ 37.8 million years; one second ≈ 437 years.
 */
{
  const { $ } = TimeLab;
  const AGE = 13.8e9, YEAR_MS = 365 * 864e5;
  const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  // Year 2023 is just a convenient non-leap year to hang dates on.
  const when = ago => f.format(new Date(Date.UTC(2023, 0, 1) + (1 - ago / AGE) * YEAR_MS - (ago <= 0 ? 1 : 0)));
  const yrs = v => v >= 1e9 ? (v / 1e9).toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' billion years ago'
    : v >= 1e6 ? (v / 1e6).toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' million years ago'
    : Math.round(v).toLocaleString('en-US') + ' years ago';

  // [event, years ago]: approximate, standard reference values.
  const events = [
    ['Big Bang', 13.8e9], ['First stars', 13.6e9], ['Milky Way disk forms', 8.8e9], ['Sun and planets form', 4.6e9],
    ['Earliest life on Earth', 3.7e9], ['Oxygen fills the air', 2.4e9], ['Complex (eukaryotic) cells', 1.8e9],
    ['Cambrian explosion of animals', 538e6], ['First land plants', 470e6], ['First dinosaurs', 233e6],
    ['Dinosaurs wiped out', 66e6], ['First human ancestors', 7e6], ['Homo sapiens', 3e5], ['Farming begins', 12000],
    ['Writing invented', 5200], ['Moon landing', 57]
  ];
  $('#months').innerHTML = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map(m => `<span>${m}</span>`).join('')
    + events.map(e => `<i style="left:calc(${(1 - e[1] / AGE) * 100}% - 1.5px)" title="${e[0]}"></i>`).join('');
  $('#calrows').innerHTML = events.map(e => `<div class="row"><span>${e[0]}</span><span class="v">${when(e[1])}</span><span class="when">${yrs(e[1])}</span></div>`).join('');

  // Converter: any number of years ago to its cosmic-calendar moment.
  function convert() {
    const v = Math.max(0, Math.min(AGE, +$('#cy').value || 0));
    $('#co').textContent = when(v);
  }
  $('#cy').addEventListener('input', convert);
  convert();
}
