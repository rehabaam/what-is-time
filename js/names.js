/*
 * names.js: one instant written many ways.
 * Every value is computed from the same millisecond count (TimeLab.clock).
 */
{
  const { $, clock, pad } = TimeLab;

  // ISO 8601 week: the week containing the year's first Thursday is week 1.
  const isoWeek = d => {
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const n = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - n);
    const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return t.getUTCFullYear() + '-W' + pad(Math.ceil(((t - y) / 864e5 + 1) / 7));
  };

  // World calendars come from the browser's Intl support.
  const cal = (c, d) => { try { return new Intl.DateTimeFormat('en-u-ca-' + c, { dateStyle: 'long' }).format(d); } catch (e) { return 'not supported'; } };

  // Julian Day: days since noon UTC on 1 January 4713 BCE.
  // Unix epoch (1970-01-01 00:00 UTC) is JD 2440587.5.
  const jd = d => d / 864e5 + 2440587.5;

  // Moon: a synodic month is 29.530588853 days; JD 2451550.1 was a new moon.
  const moon = j => {
    const P = 29.530588853, a = ((j - 2451550.1) % P + P) % P, lit = (1 - Math.cos(2 * Math.PI * a / P)) / 2;
    const n = ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'][Math.floor(a / P * 8 + .5) % 8];
    return `${n}, ${Math.round(lit * 100)}% lit, day ${a.toFixed(1)}`;
  };

  const reps = [
    ['Your local time', d => d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'medium' })],
    ['UTC, ISO 8601', d => d.toISOString().replace('.000', '')],
    // TAI has no leap seconds; it is 37 s ahead of UTC since 2017.
    ['TAI, atomic time', d => new Date(+d + 37000).toISOString().slice(0, 19) + ' TAI'],
    ['Unix time, seconds', d => Math.floor(d / 1000).toLocaleString('en-US')],
    ['Unix time in binary', d => Math.floor(d / 1000).toString(2)],
    ['Unix time in hex', d => '0x' + Math.floor(d / 1000).toString(16).toUpperCase()],
    // GPS epoch is 1980-01-06 (Unix 315964800); GPS is 18 s ahead of UTC.
    ['GPS week and second', d => { const g = Math.floor(d / 1000) - 315964800 + 18; return `week ${Math.floor(g / 604800)}, ${(g % 604800).toLocaleString('en-US')} s`; }],
    ['Julian Day', d => jd(d).toFixed(5)],
    ['Modified Julian Day', d => (jd(d) - 2400000.5).toFixed(5)],
    ['Day of year and ISO week', d => `day ${Math.floor((d - new Date(d.getFullYear(), 0, 1)) / 864e5) + 1}, ${isoWeek(d)}`],
    // French revolutionary time: 10 hours of 100 minutes of 100 seconds.
    ['Decimal time (French, 1793)', d => { const f = (d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds()) / 86400 * 1e5; return `${Math.floor(f / 1e4)}h ${pad(Math.floor(f / 100) % 100)}m ${pad(Math.floor(f) % 100)}s`; }],
    // Swatch Internet Time: 1000 beats per day, measured from UTC+1.
    ['Internet beats', d => '@' + ((((d.getUTCHours() * 3600 + d.getUTCMinutes() * 60 + d.getUTCSeconds() + 3600) % 86400) / 86.4).toFixed(2))],
    // Mars Sol Date (NASA GISS formula); a sol is 1.0274912517 Earth days.
    ['Mars sol date and time', d => { const m = (jd(d) + 69.184 / 86400 - 2405522.0028779) / 1.0274912517, h = (m % 1) * 24; return `sol ${Math.floor(m).toLocaleString('en-US')}, ${pad(Math.floor(h))}:${pad(Math.floor(h * 60) % 60)} MTC`; }],
    ['Moon phase', d => moon(jd(d))],
    ['Islamic calendar', d => cal('islamic-umalqura', d)],
    ['Hebrew calendar', d => cal('hebrew', d)],
    ['Chinese calendar', d => cal('chinese', d)],
    ['Persian calendar', d => cal('persian', d)],
    ['Buddhist calendar', d => cal('buddhist', d)],
    ['Japanese era', d => cal('japanese', d)],
    ['Indian national calendar', d => cal('indian', d)],
    ['Ethiopian calendar', d => cal('ethiopic', d)]
  ];
  $('#reps').innerHTML = reps.map((r, i) => `<div><dt>${r[0]}</dt><dd id="rv${i}"></dd></div>`).join('');

  const zones = [
    ['Los Angeles', 'America/Los_Angeles'], ['New York', 'America/New_York'], ['São Paulo', 'America/Sao_Paulo'],
    ['London', 'Europe/London'], ['Helsinki / Espoo', 'Europe/Helsinki'], ['Cairo', 'Africa/Cairo'],
    ['Kolkata', 'Asia/Kolkata'], ['Kathmandu', 'Asia/Kathmandu'], ['Beijing', 'Asia/Shanghai'],
    ['Tokyo', 'Asia/Tokyo'], ['Sydney', 'Australia/Sydney'], ['Chatham Islands', 'Pacific/Chatham']
  ];

  // The edges of the calendar: the first place on Earth to reach each new
  // date (UTC+14) and the last (UTC−12). They are 26 hours apart, so for two
  // hours every day (10:00–12:00 UTC) three different dates exist at once.
  const edges = [
    ['First to start each new date', 'Kiritimati, Kiribati (UTC+14)', 'Pacific/Kiritimati'],
    ['Last inhabited place to end it', 'Pago Pago, American Samoa (UTC−11)', 'Pacific/Pago_Pago'],
    ['Last place of all to end it', 'Baker Island, uninhabited (UTC−12)', 'Etc/GMT+12']
  ];
  $('#edges').innerHTML = edges.map((e, i) => `<div><small>${e[0]}</small><strong>${e[1]}</strong><span class="big" id="eg${i}"></span></div>`).join('');
  const egf = edges.map(e => { try { return new Intl.DateTimeFormat('en-GB', { timeZone: e[2], weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit' }); } catch (x) { return null; } });
  const dayf = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long' });
  $('#tz').innerHTML = zones.map((z, i) => `<div>${z[0]}<span id="tz${i}"></span></div>`).join('');
  const tzf = zones.map(z => { try { return new Intl.DateTimeFormat('en-GB', { timeZone: z[1], weekday: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit' }); } catch (e) { return null; } });

  TimeLab.register({
    always: true, every: 0.2,
    tick() {
      const d = new Date(clock.now());
      reps.forEach((r, i) => { let v; try { v = r[1](d); } catch (e) { v = '–'; } $('#rv' + i).textContent = v; });
      tzf.forEach((f, i) => { $('#tz' + i).textContent = f ? f.format(d) : '–'; });
      egf.forEach((f, i) => { $('#eg' + i).textContent = f ? f.format(d) : '–'; });
      // How many calendar dates are in use right now, from UTC−12 to UTC+14?
      const dates = new Set([-12, 0, 14].map(o => dayf.format(new Date(+d + o * 3600e3))));
      $('#edgen').textContent = dates.size === 3
        ? `Right now three dates are in use on Earth at once: ${[...dates].join(', ')}.`
        : `Right now two dates are in use on Earth: ${[...dates].join(' and ')}. Between 10:00 and 12:00 UTC there are three.`;
    }
  });
}
