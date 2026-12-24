// Velocity tilt. A thing you drag swings with how fast you actually move it, like something hung from
// your fingertip: it trails behind the movement, and when you stop it swings through and settles.
// The point you grabbed stays under the finger the whole time.
Kit.fling = (el, { gain = 0.024, max = 36, rest = 0, slide = true, bounds, onGrab, onMove, onDrop, onTap } = {}) => {
  const s = { x: 0, y: 0, vx: 0, vy: 0, a: rest, w: 0, rest };
  const lift = new Kit.Spring(0, 320, 24, 0.002);
  let grab = null, home = null, limits = null, at = null, seen = 0, mx = 0, my = 0;

  const body = {
    step(dt) {
      let moving = lift.step(dt);
      if (grab) {
        // How fast the finger is going right now, smoothed a little. A finger that stops sends no events.
        if (performance.now() - seen > 45) mx = my = 0;
        const ease = 1 - Math.exp(-dt / 0.045);
        s.vx += (mx - s.vx) * ease; s.vy += (my - s.vy) * ease;
        swing(dt, Kit.clamp(s.vx * gain, -max, max) * grab.side, 95, 6.2);
        const c = Math.cos(s.a * Math.PI / 180), n = Math.sin(s.a * Math.PI / 180);
        s.x = at.x - (grab.x * c - grab.y * n) - grab.cx;
        s.y = at.y - (grab.x * n + grab.y * c) - grab.cy;
        return true;
      }
      if (home) {
        s.vx += (home.k * (home.x - s.x) - home.c * s.vx) * dt; s.vy += (home.k * (home.y - s.y) - home.c * s.vy) * dt;
      } else if (slide) {
        const drag = Math.exp(-dt * 5.5); s.vx *= drag; s.vy *= drag;
      } else { s.vx = s.vy = 0; }
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (!home && limits) keepIn();
      swing(dt, s.rest + Kit.clamp(s.vx * gain * 0.7, -max, max), 95, 6.2);
      const there = !home || Math.hypot(home.x - s.x, home.y - s.y) < 0.2;
      if (there && Math.hypot(s.vx, s.vy) < 4 && Math.abs(s.a - s.rest) < 0.05 && Math.abs(s.w) < 1) {
        s.vx = s.vy = s.w = 0; s.a = s.rest; if (home) { s.x = home.x; s.y = home.y; }
      } else moving = true;
      return moving;
    },
    settle() { if (grab) { s.x = at.x - grab.x - grab.cx; s.y = at.y - grab.y - grab.cy; } else if (home) { s.x = home.x; s.y = home.y; } s.a = s.rest; s.vx = s.vy = s.w = 0; lift.snap(); },
    draw() {
      el.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) rotate(${s.a.toFixed(2)}deg) scale(${(1 + lift.x * 0.05).toFixed(4)})`;
      onMove?.(s, !!grab);
    },
  };
  function swing(dt, to, k, c) { s.w += (k * (to - s.a) - c * s.w) * dt; s.a += s.w * dt; }
  function keepIn() {
    const b = limits;
    if (s.x < b.l) { s.x = b.l; s.vx *= -0.35; } else if (s.x > b.r) { s.x = b.r; s.vx *= -0.35; }
    if (s.y < b.t) { s.y = b.t; s.vy *= -0.35; } else if (s.y > b.b) { s.y = b.b; s.vy *= -0.35; }
  }
  // Where the middle of the element would be if it had never been moved, in page coordinates.
  const origin = () => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2 + scrollX - s.x, y: r.top + r.height / 2 + scrollY - s.y }; };

  el.addEventListener('pointerdown', (e) => {
    if (grab || e.button) return;
    const o = origin(), dx = e.pageX - o.x - s.x, dy = e.pageY - o.y - s.y;
    const c = Math.cos(-s.a * Math.PI / 180), n = Math.sin(-s.a * Math.PI / 180), gy = dx * n + dy * c;
    // Held by its top half it hangs and trails; held by its bottom half the top trails instead.
    grab = { id: e.pointerId, x: dx * c - dy * n, y: gy, cx: o.x, cy: o.y, side: gy > el.offsetHeight * 0.18 ? -0.8 : 1, from: [e.pageX, e.pageY], far: 0 };
    at = { x: e.pageX, y: e.pageY }; mx = my = 0; seen = performance.now(); home = null; lift.to = 1;
    try { el.setPointerCapture(e.pointerId); } catch {}
    el.classList.add('is-held');
    onGrab?.();
    Kit.wake(body);
  });
  el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== grab?.id) return;
    const now = performance.now(), dt = Math.max(4, now - seen) / 1000;
    mx = mx * 0.35 + ((e.pageX - at.x) / dt) * 0.65; my = my * 0.35 + ((e.pageY - at.y) / dt) * 0.65;
    at = { x: e.pageX, y: e.pageY }; seen = now;
    grab.far = Math.max(grab.far, Math.hypot(e.pageX - grab.from[0], e.pageY - grab.from[1]));
    Kit.wake(body);
  });
  const release = (e) => {
    if (e.pointerId !== grab?.id) return;
    const { far } = grab;
    grab = null; lift.to = 0; limits = bounds?.() || null;
    el.classList.remove('is-held');
    if (far < 6) { s.vx = s.vy = 0; onTap?.(s); } else onDrop?.(s);
    Kit.wake(body);
  };
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, release);
  el.addEventListener('dragstart', (e) => e.preventDefault());

  return {
    state: s,
    get held() { return !!grab; },
    goto(x, y, k = 170, c = 19) { home = { x, y, k, c }; Kit.wake(body); },
    free() { home = null; },
    put(x, y, a = s.rest) { home = null; Object.assign(s, { x, y, a, vx: 0, vy: 0, w: 0 }); body.draw(); },
    nudge(vx, vy, w = 0) { s.vx += vx; s.vy += vy; s.w += w; Kit.wake(body); },
  };
};
