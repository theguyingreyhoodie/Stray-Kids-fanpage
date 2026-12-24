// One clock and one kind of spring for every interaction on the page.
// Physics always runs at 240 steps a second, whatever the screen does, and stops when nothing moves.
(() => {
  const Kit = (window.Kit = {});
  const STEP = 1 / 240;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const awake = new Set();
  let last = 0, running = false;

  Kit.calm = () => calm.matches;
  Kit.fine = () => fine.matches;
  Kit.clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  Kit.$ = (s, el = document) => el.querySelector(s);
  Kit.$$ = (s, el = document) => [...el.querySelectorAll(s)];

  // A body has step(dt), which returns true while it still moves, and draw().
  // With reduced motion asked for, a body that has settle() jumps straight to where it was going.
  Kit.wake = (body) => {
    if (body.settle && calm.matches) { body.settle(); body.draw(); return; }
    body.poked = true;
    awake.add(body);
    if (!running) { running = true; last = 0; requestAnimationFrame(frame); }
  };

  function frame(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    for (const body of [...awake]) {
      body.poked = false;
      body.debt = (body.debt || 0) + dt;
      let moving = true;
      while (moving && body.debt >= STEP) { moving = body.step(STEP); body.debt -= STEP; }
      body.draw();
      if (!moving && !body.poked) { body.debt = 0; awake.delete(body); }
    }
    if (awake.size) requestAnimationFrame(frame); else running = false;
  }

  // k: how hard it pulls. c: how much it is held back. Critical damping is c = 2 * sqrt(k).
  Kit.Spring = class {
    constructor(x, k = 300, c = 30, eps = 0.05) { this.x = this.to = x; this.v = 0; this.k = k; this.c = c; this.eps = eps; }
    step(dt) {
      this.v += (this.k * (this.to - this.x) - this.c * this.v) * dt;
      this.x += this.v * dt;
      if (Math.abs(this.to - this.x) < this.eps && Math.abs(this.v) < this.eps * 20) { this.snap(); return false; }
      return true;
    }
    snap(x = this.to) { this.x = this.to = x; this.v = 0; }
    feel(k, c) { this.k = k; this.c = c; }
  };

  // Several springs that make up one thing.
  Kit.group = (springs, draw) => ({
    step: (dt) => { let moving = false; for (const s of springs) if (s.step(dt)) moving = true; return moving; },
    settle: () => springs.forEach((s) => s.snap()),
    draw,
  });
})();
