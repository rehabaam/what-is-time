/*
 * lamport.js: Lamport logical clocks (Lamport, 1978).
 *
 * Rules for each process:
 *   1. Before each local event or send, add 1 to your counter.
 *   2. Stamp every message with your counter.
 *   3. On receive, set counter = max(own, received) + 1.
 * Then if event a could have caused event b, L(a) < L(b).
 */
{
  const { $, C, fit, toggle } = TimeLab;
  const K = { ev: [], col: 0, L: [0, 0, 0], pend: [], run: !TimeLab.RM, acc: 0 };
  const names = ['Server A', 'Server B', 'Server C'];

  function step() {
    K.col++;
    const busy = new Set();
    // Deliver messages that have arrived (rule 3).
    K.pend = K.pend.filter(m => {
      if (m.at <= K.col && !busy.has(m.to)) {
        busy.add(m.to);
        K.L[m.to] = Math.max(K.L[m.to], m.L) + 1;
        const r = { p: m.to, c: K.col, L: K.L[m.to], k: 'r' };
        K.ev.push(r); m.s.to = r;
        return false;
      }
      return true;
    });
    // Random local events and sends (rules 1 and 2). Sometimes a server does
    // extra hidden work, so the counters drift apart.
    for (let p = 0; p < 3; p++) {
      if (busy.has(p) || Math.random() < .45) continue;
      K.L[p] += 1 + (Math.random() < .15 ? 2 : 0);
      const e = { p, c: K.col, L: K.L[p], k: 'l' };
      K.ev.push(e);
      if (Math.random() < .6) {
        e.k = 's';
        K.pend.push({ to: (p + 1 + Math.floor(Math.random() * 2)) % 3, at: K.col + 1 + Math.floor(Math.random() * 3), L: e.L, s: e });
      }
    }
    K.ev = K.ev.filter(e => e.c > K.col - 16);
  }

  function draw() {
    const [x, w, h] = fit($('#kc'));
    const lx = 84, cols = 12, cw = (w - lx - 20) / cols, X = c => lx + (c - (K.col - cols + 1)) * cw, Y = p => 40 + p * (h - 80) / 2;
    x.font = '13px Inter,sans-serif';
    for (let p = 0; p < 3; p++) {
      x.strokeStyle = C.line; x.lineWidth = 2; x.beginPath(); x.moveTo(lx - 10, Y(p)); x.lineTo(w - 6, Y(p)); x.stroke();
      x.fillStyle = C.mute; x.fillText(names[p], 4, Y(p) + 4);
    }
    x.save(); x.beginPath(); x.rect(lx - 14, 0, w, h); x.clip();
    for (const e of K.ev) if (e.k === 's' && e.to) {
      const a = [X(e.c), Y(e.p)], b = [X(e.to.c), Y(e.to.p)], an = Math.atan2(b[1] - a[1], b[0] - a[0]);
      x.strokeStyle = C.acc; x.lineWidth = 1.5; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke();
      x.fillStyle = C.acc; x.beginPath();
      x.moveTo(b[0] - Math.cos(an) * 12, b[1] - Math.sin(an) * 12);
      x.lineTo(b[0] - Math.cos(an - .4) * 22, b[1] - Math.sin(an - .4) * 22);
      x.lineTo(b[0] - Math.cos(an + .4) * 22, b[1] - Math.sin(an + .4) * 22); x.fill();
    }
    for (const m of K.pend) {   // messages still in flight
      x.strokeStyle = C.acc; x.setLineDash([3, 4]); x.beginPath();
      x.moveTo(X(m.s.c), Y(m.s.p)); x.lineTo(X(K.col) + cw * .4, (Y(m.s.p) + Y(m.to)) / 2); x.stroke(); x.setLineDash([]);
    }
    for (const e of K.ev) {
      const px = X(e.c), py = Y(e.p);
      x.fillStyle = e.k === 'r' ? C.acc : C.acc2; x.beginPath(); x.arc(px, py, 11, 0, 7); x.fill();
      x.fillStyle = '#fff'; x.font = '600 12px Inter,sans-serif'; x.textAlign = 'center'; x.fillText(e.L, px, py + 4); x.textAlign = 'start';
    }
    x.restore();
    x.fillStyle = C.mute; x.font = '13px Inter,sans-serif';
    x.fillText('Blue: local event or send. Red: receive. Arrows: messages.', lx - 10, h - 10);
  }

  for (let i = 0; i < 10; i++) step();
  toggle($('#lp'), K);
  $('#ls').addEventListener('click', () => { step(); draw(); });
  const ro = new ResizeObserver(draw); ro.observe($('#kc'));
  TimeLab.register({
    canvas: 'kc',
    tick(dt) { if (K.run) { K.acc += dt; if (K.acc > .9) { K.acc = 0; step(); } } draw(); }
  });
}
