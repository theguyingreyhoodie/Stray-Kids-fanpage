// Hold to confirm. Pressing pours the button full. Let go early and it drains back the way a tank does:
// quickly while it is full, slower as it empties. Press again and it carries on from where it got to.
Kit.hold = (el, { ms = 1100, onDone }) => {
  const over = Kit.$('.hold-over', el), labels = Kit.$$('.hold-label', el);
  let p = 0, held = false, done = false, byKey = false;

  const body = {
    step(dt) {
      if (held) p = Math.min(1, p + (dt * 1000) / ms);
      else if (!done) p = Math.max(0, p - 3.2 * Math.sqrt(p) * dt);
      if (held && p === 1) { finish(); return false; }
      return held || (!done && p > 0);
    },
    draw() { over.style.clipPath = `inset(0 ${(1 - p) * 100}% 0 0)`; el.classList.toggle('is-held', held); },
  };
  const start = () => { if (done || held) return; held = true; Kit.wake(body); };
  const stop = () => { if (!held) return; held = false; Kit.wake(body); };
  const finish = () => { held = false; done = true; p = 1; body.draw(); navigator.vibrate?.(14); onDone(); };

  el.addEventListener('pointerdown', (e) => { if (e.button) return; try { el.setPointerCapture(e.pointerId); } catch {} start(); });
  el.addEventListener('pointermove', (e) => {
    if (!held || byKey) return;
    const r = el.getBoundingClientRect();
    if (e.clientX < r.left - 24 || e.clientX > r.right + 24 || e.clientY < r.top - 24 || e.clientY > r.bottom + 24) stop();
  });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) el.addEventListener(t, stop);
  el.addEventListener('contextmenu', (e) => { if (held) e.preventDefault(); });
  el.addEventListener('keydown', (e) => { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); if (!e.repeat) { byKey = true; start(); } });
  el.addEventListener('keyup', (e) => { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); byKey = false; stop(); });
  // A click with no pointer behind it comes from a screen reader or voice control, which cannot hold.
  el.addEventListener('click', (e) => { if (e.detail === 0 && !done) finish(); });

  return {
    // Shows a label and whether it is already confirmed. `roll` rolls the new label in.
    show(text, isDone, roll) {
      done = isDone; held = false; p = done ? 1 : 0;
      el.classList.toggle('is-done', done);
      if (done) el.setAttribute('aria-disabled', 'true'); else el.removeAttribute('aria-disabled');
      for (const l of labels) {
        if (l.textContent === text) continue;
        l.textContent = text;
        if (roll && !Kit.calm()) l.animate([{ transform: 'translateY(90%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
      }
      body.draw();
    },
    get level() { return p; },
  };
};
