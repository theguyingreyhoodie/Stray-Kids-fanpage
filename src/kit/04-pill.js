// Tab pill glide. The edge facing the new tab leaves first and the other edge catches up,
// so the pill reaches across before it lets go. Built on real radio inputs: arrow keys just work.
Kit.pill = (el, onChange) => {
  const inputs = Kit.$$('input', el), row = Kit.$('.pill-row', el), labels = inputs.map((i) => i.closest('label'));
  const on = document.createElement('div');                   // the same labels in the active colours, seen only through the pill
  on.className = 'pill-on';
  on.setAttribute('aria-hidden', 'true');
  for (const l of labels) { const s = document.createElement('span'); s.innerHTML = Kit.$('span', l).innerHTML; on.append(s); }
  row.append(on);
  el.classList.add('is-live');

  const left = new Kit.Spring(0), right = new Kit.Spring(0);
  let width = 0;
  const body = Kit.group([left, right], () => {
    const reach = Math.max(0, right.x - left.x - (right.to - left.to));
    const thin = Math.min(5, reach * 0.045);                  // it thins a little while it is stretched
    on.style.clipPath = `inset(${thin}px ${width - right.x}px ${thin}px ${left.x}px round 99px)`;
  });
  const place = (snap) => {
    const b = labels[inputs.findIndex((i) => i.checked)];
    if (!b || !row.clientWidth) return;
    width = row.clientWidth;
    const l = b.offsetLeft, r = l + b.offsetWidth, goesRight = l > left.x;
    const [front, back] = goesRight ? [right, left] : [left, right];
    front.feel(560, 44); back.feel(150, 23);
    left.to = l; right.to = r;
    if (snap) { left.snap(); right.snap(); body.draw(); } else Kit.wake(body);
  };
  el.addEventListener('change', (e) => { place(); onChange(e.target.value); });
  new ResizeObserver(() => place(true)).observe(row);
  document.fonts?.ready.then(() => place(true));
  place(true);
  return { value: () => inputs.find((i) => i.checked).value, set(v) { const i = inputs.find((x) => x.value === v); if (i && !i.checked) { i.checked = true; place(); onChange(v); } } };
};
