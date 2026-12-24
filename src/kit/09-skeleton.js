// Skeleton handoff. One bar of light keeps passing over the empty cards while their photos load.
// The first pass that finds a photo ready leaves the photo behind it, so nothing is ever swapped:
// what the light has passed is the picture, what it has not reached is still the skeleton.
Kit.handoff = (stage, cards) => {
  const SPEED = 1.15;                                         // seconds for one pass
  const TILT = 0.24;                                          // how far the light leans
  const all = cards.map(({ el, ready, onShown }) => {
    const c = { el, onShown, body: Kit.$('.sk-body', el), light: Kit.$('.sk-light', el), ok: false, failed: false, reveal: false, shown: false };
    el.classList.remove('is-shown'); el.classList.add('is-loading');
    c.body.style.clipPath = 'inset(0 100% 0 0)';
    ready.then(() => { c.ok = true; }, () => { c.ok = c.failed = true; });
    return c;
  });
  if (Kit.calm()) { Promise.all(cards.map((c) => c.ready.catch(() => {}))).then(() => all.forEach(finish)); return { stop() {} }; }

  let t = -0.12, stopped = false, left, wide;
  const measure = () => {
    const s = stage.getBoundingClientRect(), r = all.map((c) => c.el.getBoundingClientRect());
    all.forEach((c, i) => { c.w = c.el.offsetWidth; c.h = c.el.offsetHeight; c.lw = c.light.offsetWidth; c.at = r[i].left + r[i].width / 2 - c.w / 2 - s.left; });
    left = Math.min(...all.map((c) => c.at)); wide = Math.max(...all.map((c) => c.at + c.w)) - left;
  };
  const passBegins = () => { measure(); for (const c of all) if (!c.shown) c.reveal = c.ok; };
  passBegins();

  const body = {
    step(dt) {
      if (stopped) return false;
      const before = t;
      t += dt / SPEED;
      if (before < 0 && t >= 0) passBegins();
      if (t > 1.12) { for (const c of all) if (c.reveal && !c.shown) finish(c); if (all.every((c) => c.shown)) return false; t = -0.1; }
      return true;
    },
    draw() {
      if (stopped) return;
      const pad = wide * 0.24, x = left - pad + Kit.clamp(t, 0, 1) * (wide + pad * 2);
      for (const c of all) {
        if (c.shown) continue;
        const here = x - c.at, lean = c.h * TILT / 2;
        if (c.ok && here + lean + c.lw / 2 < 0) c.reveal = true;   // arrived just before the light got here: this pass will do
        c.light.style.transform = `translateX(${(here - c.lw / 2).toFixed(1)}px) skewX(${(-Math.atan(TILT) * 180 / Math.PI).toFixed(2)}deg)`;
        c.light.style.opacity = c.reveal ? 1 : 0.42;
        if (c.reveal) {
          c.body.style.clipPath = `polygon(-2px -2px, ${(here + lean).toFixed(1)}px -2px, ${(here - lean).toFixed(1)}px ${c.h + 2}px, -2px ${c.h + 2}px)`;
          if (here - lean - c.lw * 0.8 > c.w) finish(c);
        }
      }
    },
  };
  function finish(c) {
    if (c.shown) return;
    c.shown = true;
    c.body.style.clipPath = '';
    c.light.style.opacity = 0;
    c.el.classList.remove('is-loading'); c.el.classList.add('is-shown'); c.el.classList.toggle('is-failed', c.failed);
    c.onShown?.();
  }
  Kit.wake(body);
  return { stop() { stopped = true; }, cards: all, get t() { return t; } };
};
