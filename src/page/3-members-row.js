// The members as one row of portraits, for a group without a cut-out photo. Opening one takes its width from the
// others; a team opens all of its members and the rest lose their colour.
Page.row = (el, pick) => {
  const { $, $$, clamp } = Kit, list = Page.data.members.list, strips = $$('.strip', el), wide = matchMedia('(min-width: 900px)');
  const all = strips.map((s, i) => ({ el: s, id: s.dataset.id, name: $('.strip-name > span', s), focus: list[i].focus, x: new Kit.Spring(0, 150, 22), w: new Kit.Spring(0, 150, 22) }));
  let open = all[0].id, team = null, over = null, full = 0;

  const body = Kit.group(all.flatMap((s) => [s.x, s.w]), () => {
    for (const s of all) {
      const w = clamp(s.w.x, 0, full), cut = clamp(s.focus * full - w / 2, 0, full - w);
      s.el.style.transform = `translateX(${(s.x.x - cut).toFixed(2)}px)`;
      const lap = s === all.at(-1) ? 0 : 0.7;                   // a hair of overlap, so that no line shows between two portraits
      s.el.style.clipPath = `inset(0 ${Math.max(0, full - w - cut - lap).toFixed(2)}px 0 ${cut.toFixed(2)}px)`;
      s.name.style.transform = `translateX(${cut.toFixed(2)}px)`;
      s.name.style.opacity = clamp((w - s.need) / 14, 0, 1);
    }
  });
  function place(snap) {
    el.classList.toggle('is-live', wide.matches);
    for (const s of all) s.el.classList.toggle('is-out', !!team && !team.who.includes(s.id));
    if (!wide.matches) { for (const s of all) s.el.style.transform = s.el.style.clipPath = s.name.style.transform = s.name.style.opacity = ''; return; }
    const room = el.clientWidth, big = all.filter((s) => (team ? team.who.includes(s.id) : s.id === open)), rest = all.length - big.length;
    full = strips[0].offsetWidth;
    const each = Math.min(full, (room - rest * 46) / big.length), other = rest ? (room - each * big.length) / rest : 0;
    const more = over && !big.some((s) => s.id === over) ? Math.min(44, other * 0.4) : 0;
    let x = 0;
    for (const s of all) {
      s.need ||= s.name.offsetWidth + 18;
      s.x.to = x; s.w.to = big.includes(s) ? each : s.id === over ? other + more : other - more / Math.max(1, rest - 1);
      x += s.w.to;
    }
    if (snap) { body.settle(); body.draw(); } else Kit.wake(body);
  }
  for (const s of all) {
    s.el.addEventListener('click', () => { over = null; pick(s.id); });
    s.el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { over = s.id; place(); } });
  }
  el.addEventListener('pointerleave', () => { over = null; place(); });
  new ResizeObserver(() => place(true)).observe(el);
  document.fonts?.ready.then(() => { all.forEach((s) => { s.need = 0; }); place(true); });
  return {
    el,
    show(id, unit) { open = id; team = unit; for (const s of all) s.el.setAttribute('aria-pressed', s.id === id); place(); },
    mark(id, heart) { for (const s of all) { $('.mine', s.el)?.remove(); if (s.id === id) s.name.insertAdjacentHTML('beforeend', heart); s.need = 0; } place(); },
  };
};
