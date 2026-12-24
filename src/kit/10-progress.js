// Button to progress. The face of the button flattens into a bar and runs back to the start,
// fills up with the real steps of the job, then grows back into the button. It is one object throughout.
Kit.progress = (el, { idle, done, job }) => {
  const face = Kit.$('.prog-face', el), track = Kit.$('.prog-track', el), text = Kit.$('.prog-label', el), say = Kit.$('.prog-say', el.parentElement) || el;
  const BAR = 14;
  const flat = new Kit.Spring(0, 420, 41, 0.001), fill = new Kit.Spring(1, 130, 23, 0.0008);
  let busy = false, arrived = null, timer = 0;

  const body = {
    step(dt) { const a = flat.step(dt), b = fill.step(dt); if (arrived && fill.x > 0.994) { arrived(); arrived = null; } return a || b; },
    settle() { flat.snap(); fill.snap(); if (arrived) { arrived(); arrived = null; } },
    draw() {
      const cut = (el.offsetHeight - BAR) / 2 * Kit.clamp(flat.x, 0, 1);
      track.style.clipPath = `inset(${cut}px 0 round 99px)`;
      face.style.clipPath = `inset(${cut}px ${((1 - Kit.clamp(fill.x, 0, 1)) * 100).toFixed(2)}% ${cut}px 0 round 99px)`;
      text.style.opacity = Kit.clamp(1 - flat.x * 2.4, 0, 1);
      text.style.transform = `scale(${1 - Kit.clamp(flat.x, 0, 1) * 0.12})`;
    },
  };
  const until = () => new Promise((r) => { arrived = r; Kit.wake(body); });
  const roll = (words) => {
    if (text.textContent === words) return;
    text.textContent = words;
    if (!Kit.calm()) text.animate([{ transform: 'translateY(80%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
  };
  body.draw();
  el.addEventListener('click', async () => {
    if (busy) return;
    busy = true; clearTimeout(timer);
    el.setAttribute('aria-disabled', 'true');
    say.textContent = 'Working on it';
    flat.to = 1; fill.feel(260, 32); fill.to = 0;
    Kit.wake(body);
    await new Promise((r) => setTimeout(r, Kit.calm() ? 0 : 240));   // let it become a bar before it starts to fill
    fill.feel(130, 23);
    let ok = true, last;                                      // the job may end with words of its own
    try { last = await job((p) => { fill.to = Math.max(fill.to, Kit.clamp(p, 0, 1)); Kit.wake(body); }); } catch (e) { ok = false; console.error(e); }
    fill.to = 1;
    await until();
    text.textContent = ok ? last || done : 'That did not work. Try again';
    say.textContent = text.textContent;
    flat.to = 0; Kit.wake(body);
    el.removeAttribute('aria-disabled');
    busy = false;
    timer = setTimeout(() => { if (!busy) roll(idle()); }, 2600);
  });
  return { get flat() { return flat.x; }, get fill() { return fill.x; }, get busy() { return busy; } };
};
