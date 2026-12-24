// Liquid heart. The heart is a glass: the liquid is a row of columns that push on their neighbours,
// so a pour runs from side to side, bounces off the walls and settles. Emptying drains like a tank.
(() => {
  const N = 16, TOP = 2, FLOOR = 42.5, WIDE = 48;
  const SHAPE = 'M24 42.4C10 32 2 23.6 2 13.6 2 7.1 7 2 13.3 2c4.3 0 8.3 2.3 10.7 6 2.4-3.7 6.4-6 10.7-6C41 2 46 7.1 46 13.6c0 10-8 18.4-22 28.8Z';
  let defs = false;

  Kit.heart = (svg, { level = 0, tempo = 1 } = {}) => {
    if (!defs) {
      document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><clipPath id="heart-glass"><path d="${SHAPE}"/></clipPath></svg>`);
      defs = true;
    }
    svg.setAttribute('viewBox', '0 0 48 44');
    svg.innerHTML = `<path class="heart-empty" d="${SHAPE}"/><g clip-path="url(#heart-glass)"><path class="heart-back"/><path class="heart-front"/></g><path class="heart-shine" d="M9 14.2c0-3.2 2-5.2 4.8-5.4M9.5 18.8v.01"/><path class="heart-rim" d="${SHAPE}"/>`;
    const front = Kit.$('.heart-front', svg), back = Kit.$('.heart-back', svg);
    const h = new Float64Array(N), v = new Float64Array(N), full = new Kit.Spring(level, 46, 9, 0.0008);
    const PUSH = 2500 * tempo * tempo;                        // how hard a column pushes on the next one: sets the speed of the slosh
    let draining = false, pour = 0;

    const surface = (flip, lift) => {
      const y = FLOOR - full.x * (FLOOR - TOP), pts = [];
      for (let i = 0; i < N; i++) pts.push([(i / (N - 1)) * WIDE, y + (flip ? h[N - 1 - i] * 0.7 : h[i]) - lift]);
      let d = `M-2 60V${pts[0][1].toFixed(2)}L0 ${pts[0][1].toFixed(2)}`;
      for (let i = 1; i < N; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i]; d += `Q${ax.toFixed(2)} ${ay.toFixed(2)} ${((ax + bx) / 2).toFixed(2)} ${((ay + by) / 2).toFixed(2)}`; }
      return `${d}L50 ${pts[N - 1][1].toFixed(2)}V60Z`;
    };
    const body = {
      step(dt) {
        let moving = false;
        if (draining) {
          full.x = Math.max(full.to, full.x - 2.6 * Math.sqrt(Math.max(0, full.x - full.to) + 0.0004) * dt);
          if (full.x - full.to < 0.002) { full.snap(); draining = false; } else moving = true;
        } else if (full.step(dt)) moving = true;
        if (pour > 0) { pour -= dt; for (let i = 0; i < 3; i++) v[4 + i] += 420 * dt * Math.sin(pour * 34 + i); moving = true; }
        let mean = 0;
        for (let i = 0; i < N; i++) {
          const a = h[Math.max(0, i - 1)], b = h[Math.min(N - 1, i + 1)];
          v[i] += (PUSH * (a + b - 2 * h[i]) - 2.6 * tempo * v[i]) * dt;
        }
        for (let i = 0; i < N; i++) { h[i] += v[i] * dt; mean += h[i] / N; }
        for (let i = 0; i < N; i++) { h[i] -= mean; if (Math.abs(h[i]) > 0.03 || Math.abs(v[i]) > 0.4) moving = true; }
        if (!moving) { h.fill(0); v.fill(0); }
        return moving;
      },
      settle() { full.snap(); h.fill(0); v.fill(0); pour = 0; draining = false; },
      draw() { const dry = full.x < 0.004; front.setAttribute('d', dry ? '' : surface(false, 0)); back.setAttribute('d', dry ? '' : surface(true, 1.1)); },
    };
    body.draw();
    return {
      // Fill to a level from 0 to 1. A rise is poured in and sloshes; a fall drains out.
      fill(to, quiet) {
        if (quiet) { full.snap(to); body.draw(); return; }
        draining = to < full.x; full.to = to; if (!draining) { full.v += 1.4; pour = 0.42; }
        this.slosh(draining ? -26 : 74);
      },
      // Push the whole glass sideways.
      slosh(force) { if (full.to < 0.01 && full.x < 0.01) return; for (let i = 0; i < N; i++) v[i] += force * tempo * ((i / (N - 1)) * 2 - 1); Kit.wake(body); },
      get level() { return full.x; },
      get wave() { return Math.max(...h) - Math.min(...h); },
    };
  };
})();
