/*
 * mind.js: felt time.
 * 1. A time-estimation game: guess when N seconds have passed.
 * 2. The "proportional" idea of why years seem to speed up: one year as a
 *    share of your life so far, and a logarithmic model of felt time.
 */
{
  const { $, C, fit } = TimeLab;
  let startedAt = null;
  const results = [];

  $('#eb').addEventListener('click', () => {
    const target = +$('#et').value;
    if (startedAt === null) { startedAt = performance.now(); $('#eb').textContent = 'Stop'; $('#eo').textContent = 'Counting…'; return; }
    const s = (performance.now() - startedAt) / 1000;
    startedAt = null; $('#eb').textContent = 'Start again';
    results.unshift([target, s]); if (results.length > 6) results.pop();
    const err = (s - target) / target * 100;
    $('#eo').textContent = `${s.toFixed(2)} s, ${err > 0 ? '+' : ''}${err.toFixed(0)}%`;
    // Bar: the accent tick at 50% is the target; the bar is your guess.
    $('#el').innerHTML = results.map(r => `<div class="row"><span>Aimed ${r[0]} s</span><span class="tr"><i style="width:${Math.min(100, r[1] / r[0] * 50)}%"></i><i style="left:50%;width:2px;background:var(--acc)"></i></span><span class="v">${r[1].toFixed(2)} s</span></div>`).join('');
  });

  // Logarithmic model: felt time lived by age a, out of an 80-year life, is ln(a)/ln(80).
  const felt = a => Math.log(a) / Math.log(80);
  function draw() {
    const a = +$('#ag').value;
    $('#agv').textContent = a + ' years';
    $('#ay').textContent = (100 / a).toFixed(1) + '% of your life';
    $('#al').textContent = Math.round(felt(a) * 100) + '%';
    const [x, w, h] = fit($('#ac')), X = v => 20 + v / 90 * (w - 40), Y = v => h - 24 - v * (h - 44);
    x.strokeStyle = C.line; x.beginPath(); x.moveTo(X(0), Y(0)); x.lineTo(X(90), Y(0)); x.stroke();
    x.strokeStyle = C.acc2; x.lineWidth = 2; x.beginPath();
    for (let v = 1; v <= 90; v += .5) { const y = Math.min(1.03, felt(v)); v === 1 ? x.moveTo(X(v), Y(y)) : x.lineTo(X(v), Y(y)); }
    x.stroke();
    x.strokeStyle = C.mute; x.setLineDash([3, 4]); x.lineWidth = 1; x.beginPath(); x.moveTo(X(1), Y(1 / 80)); x.lineTo(X(80), Y(1)); x.stroke(); x.setLineDash([]);
    x.fillStyle = C.acc; x.beginPath(); x.arc(X(a), Y(felt(a)), 7, 0, 7); x.fill();
    x.fillStyle = C.mute; x.font = '13px Inter,sans-serif';
    x.fillText('age 0', X(0), h - 6); x.textAlign = 'end'; x.fillText('90', X(90), h - 6);
    x.fillText('clock time (dashed)', X(90), Y(1) + 4); x.textAlign = 'start'; x.fillText('felt time', X(4), Y(.62));
  }
  $('#ag').addEventListener('input', draw);
  const ro = new ResizeObserver(draw); ro.observe($('#ac'));
  TimeLab.register({ init: draw, tick() {} });
}
