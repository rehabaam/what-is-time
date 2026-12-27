# What is time?

An interactive explainer of time in all its forms. Each section explains one idea in plain language and runs a live simulation of it, in the browser, with no build step and no dependencies.

**Live demo:** https://rehabaam.github.io/what-is-time/

![The ring clock: progress through the current minute, hour, day, month and year, with controls to speed time up or run it backwards](docs/screenshots/hero.png)

## The short answer

Time is what clocks measure, and a clock is anything that repeats, counted. The SI second is exactly 9,192,631,770 oscillations of a cesium-133 atom. Physics adds three surprises:

1. **Time is relative.** Clocks tick slower when they move fast or sit deep in gravity.
2. **Time is a dimension.** Space and time form one spacetime, and observers disagree about what "now" means far away.
3. **Time has a direction because of entropy.** The laws of motion run equally well backwards.

## What's inside

| Section | What it shows | Simulation | Key formula |
|---|---|---|---|
| Clocks | Every clock counts a repeating process | Pendulum with adjustable length, angle and gravity | `T = 2π √(L/g)` |
| Names of now | One instant in many systems | Unix, UTC, TAI, GPS, Julian Day, Mars time, moon phase, 8 calendars, world time zones, first and last places on Earth to start each date | `JD = unix_ms / 86 400 000 + 2 440 587.5` |
| Speed | Moving clocks run slow | Two light clocks, one moving; twin paradox | `γ = 1/√(1 − v²/c²)` |
| Gravity | Clocks in gravity run slow | Clocks near a black hole and far away; losses on Earth, GPS, Sun, white dwarf, neutron star | `rate = √(1 − 2GM/(rc²))` |
| Spacetime | Time is one axis; "now" is relative | Minkowski diagram with a Lorentz boost | `t′ = γ(t − βx)` |
| Arrow | Direction of time comes from entropy | Gas in a box you can run backwards | `S = −Σ p ln p` |
| Chaos | A determined future can be unpredictable | Two double pendulums diverging | `gap ≈ gap₀ · e^(λt)` |
| Decay | Radioactive atoms as clocks of chance | 400 atoms decaying; carbon-dating calculator | `N = N₀ · 2^(−t/t½)` |
| Logical time | Computers order events, not instants | Lamport clocks on three servers | `L = max(L, L_msg) + 1` |
| Mind | Felt time is constructed | Time-estimation game; why years speed up | `felt ≈ ln(age)` (hypothesis) |
| Scales | 61 orders of magnitude | Log ladder from Planck time to age of universe | |
| Cosmic calendar | All history squeezed into one year | Event timeline and converter | `date = (1 − years_ago / 13.8 × 10⁹) × 365 days` |
| Theories | What time might ultimately be | Newton, Leibniz, Kant, McTaggart, block universe, Boltzmann, Wheeler–DeWitt | |

Every section has four kinds of explanation: the **formula** with each symbol named, an **everyday example**, a **"try this"** experiment for the simulation, and a **common misconception**.

## Screenshots

| | |
|---|---|
| ![Light clocks](docs/screenshots/speed.png) | ![Black hole clocks](docs/screenshots/gravity.png) |
| **Speed:** a light clock moving at 0.8 c ticks 1.67× slower than one at rest. | **Gravity:** a clock near a black hole runs slow next to a far-away clock. |
| ![Spacetime diagram](docs/screenshots/spacetime.png) | ![Entropy box](docs/screenshots/arrow.png) |
| **Spacetime:** change the observer's speed and the order of distant events changes. | **Arrow:** gas spreads out from a corner; press *Reverse time* and it gathers back. |
| ![Double pendulums](docs/screenshots/chaos.png) | ![Radioactive decay](docs/screenshots/decay.png) |
| **Chaos:** two pendulums a billionth of a radian apart end up completely different. | **Decay:** random atoms follow the half-life law; a calculator dates carbon samples. |
| ![Names of now](docs/screenshots/names.png) | ![Cosmic calendar](docs/screenshots/cosmic.png) |
| **Names of now:** one instant in 22 systems, plus the first and last places on Earth to start each date. | **Cosmic calendar:** the universe's history squeezed into one year. |

## Examples to try

- **Speed up history.** Press *1 day/s* on the ring clock, then watch the Julian Day, moon phase and world calendars change together.
- **Run time backwards.** In *Arrow*, let the gas spread, then press *Reverse time*: it gathers back into the corner because every particle retraces its path.
- **Feel chaos.** In *Chaos*, change the starting difference from 10⁻⁹ to 10⁻¹² radians. A thousand times more precision buys only a few extra seconds of agreement.
- **Date the iceman.** In *Decay*, set the sample to 52.7% carbon-14: about 5,300 years, the age of Ötzi.
- **Flip "now".** In *Spacetime*, move the observer from +0.5 c to −0.5 c and see which lamp flashes first.
- **Near a black hole.** In *Gravity*, drag the near clock to 1.005 × the event horizon: it runs at about 7% of the far clock's rate.

## Run it locally

No install needed. Because the page loads several script files, serve the folder rather than opening the file directly:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

To show a single section on its own, add `?only=<section-id>`, for example http://localhost:8000/?only=chaos. Section ids are the ones in the page's section links: `clocks`, `names`, `speed`, `gravity`, `spacetime`, `arrow`, `chaos`, `decay`, `logical`, `mind`, `scales`, `cosmic`, `ideas`.

## How the code is organised

```
index.html        all text and the page structure
css/styles.css    layout, colours (light and dark), typography
js/core.js        shared helpers, simulated clock, one animation loop
js/ring.js        hero ring clock and speed controls
js/names.js       one instant in many systems, time zones, date-line edges
js/pendulum.js    simple pendulum (semi-implicit Euler)
js/lightclock.js  special relativity light clocks
js/gravity.js     gravitational time dilation
js/spacetime.js   Minkowski diagram and Lorentz boost
js/entropy.js     reversible gas and coarse-grained entropy
js/chaos.js       double pendulums (4th-order Runge–Kutta)
js/decay.js       stochastic radioactive decay and carbon dating
js/lamport.js     Lamport logical clocks
js/mind.js        time-estimation game and age model
js/scales.js      logarithmic ladder of durations
js/calendar.js    cosmic calendar
js/start.js       starts the loop; loaded last
docs/screenshots/ images used in this README
```

Each simulation registers itself with `TimeLab.register({ canvas, tick(dt) })`. A single `requestAnimationFrame` loop in `core.js` calls `tick` only while that simulation is on screen. Each file starts with a comment explaining the physics and the formula it implements. If your system asks for reduced motion, simulations start paused.

## Adding a simulation

1. Add a `<section class="band" id="your-id">` to `index.html` with the text, controls and a `<canvas id="xc">`.
2. Create `js/your-sim.js`:

   ```js
   {
     const { $, C, fit } = TimeLab;
     TimeLab.register({
       canvas: 'xc',
       tick(dt) {
         const [x, w, h] = fit($('#xc'));   // sized, cleared 2D context
         // advance your model by dt seconds, then draw with colours from C
       }
     });
   }
   ```

3. Add `<script src="js/your-sim.js"></script>` before `js/start.js` and a link in the section nav.

## Sources and accuracy

Physical constants and durations are standard reference values (CODATA, IERS, NASA). Values marked approximate in the page are rounded. The logarithmic "felt time" model in the Mind section is a popular hypothesis, not settled science.

## License

[MIT](LICENSE)
