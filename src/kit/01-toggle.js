// Toggle squash. The front edge of the knob runs ahead and the back edge is dragged after it:
// the knob stretches on the way, squashes against the far end, then lands round.
Kit.toggle = (el, onChange) => {
  const W = 64, H = 36, PAD = 4, D = 28, FAR = W - PAD * 2 - D;
  const knobs = Kit.$$('.toggle-knob', el), fill = Kit.$('.toggle-fill', el);
  let on = el.getAttribute('aria-checked') === 'true', pressed = false;
  const left = new Kit.Spring(PAD + (on ? FAR : 0), 900, 60), right = new Kit.Spring(left.x + D, 900, 60);

  const body = Kit.group([left, right], () => {
    const l = left.x, r = right.x, w = Math.max(12, r - l);
    const h = Kit.clamp((D * D) / w, 19, 34);                 // same amount of knob, whatever its shape
    const y = (H - h) / 2;
    for (const k of knobs) k.style.clipPath = `inset(${y}px ${W - l - w}px ${y}px ${l}px round 99px)`;
    const along = ((l + r) / 2 - PAD - D / 2) / FAR;             // the track fills in behind the knob
    fill.style.clipPath = `inset(0 ${Kit.clamp(1 - along, 0, 1) * 100}% 0 0 round 99px)`;
  });
  const aim = () => {
    const lean = pressed ? 8 : 0;                             // a finger on it already pushes the front edge out
    left.to = PAD + (on ? FAR - lean : 0);
    right.to = PAD + D + (on ? FAR : lean);
    Kit.wake(body);
  };
  const set = (next, silent) => {
    if (next === on) return;
    on = next;
    el.setAttribute('aria-checked', on);
    const [front, back] = on ? [right, left] : [left, right];
    front.feel(1300, 66);
    back.feel(210, 15);                                        // loose: it arrives late and runs past its mark
    aim();
    if (!silent) onChange(on);
  };
  const press = (v) => { if (pressed === v) return; pressed = v; if (v) { left.feel(900, 60); right.feel(900, 60); } aim(); };
  el.addEventListener('pointerdown', (e) => { if (!e.button) press(true); });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(t, () => press(false));
  el.addEventListener('click', () => { pressed = false; set(!on); });
  body.draw();
  return { set, get on() { return on; } };
};
