// Every portrait in one row. Opening one takes its width from the others; a team opens all of its members.
(() => {
  const { $, $$, clamp } = Kit, { data, state } = Page, root = $('#members'), frieze = $('.frieze', root);
  const strips = $$('.strip', frieze), wide = matchMedia('(min-width: 900px)');
  const all = strips.map((el, i) => ({ el, id: el.dataset.id, name: $('.strip-name > span', el), focus: data.members.list[i].focus, x: new Kit.Spring(0, 150, 22), w: new Kit.Spring(0, 150, 22) }));
  let open = state.bias || all[0].id, team = null, over = null, full = 0;

  const body = Kit.group(all.flatMap((s) => [s.x, s.w]), () => {
    for (const s of all) {
      const w = clamp(s.w.x, 0, full), cut = clamp(s.focus * full - w / 2, 0, full - w);
      s.el.style.transform = `translateX(${(s.x.x - cut).toFixed(2)}px)`;
      const over = s === all.at(-1) ? 0 : 0.7;               // a hair of overlap, so that no line shows between two portraits
      s.el.style.clipPath = `inset(0 ${Math.max(0, full - w - cut - over).toFixed(2)}px 0 ${cut.toFixed(2)}px)`;
      s.name.style.transform = `translateX(${cut.toFixed(2)}px)`;
      s.name.style.opacity = clamp((w - s.need) / 14, 0, 1);
    }
  });
  function place(snap) {
    frieze.classList.toggle('is-live', wide.matches);
    if (!wide.matches) { for (const s of all) { s.el.style.transform = s.el.style.clipPath = s.name.style.transform = s.name.style.opacity = ''; s.el.classList.toggle('is-out', !!team && !team.who.includes(s.id)); } return; }
    const room = frieze.clientWidth, big = all.filter((s) => (team ? team.who.includes(s.id) : s.id === open)), rest = all.length - big.length;
    full = strips[0].offsetWidth;
    const each = Math.min(full, (room - rest * 46) / big.length), other = (room - each * big.length) / rest;
    const more = over && !big.some((s) => s.id === over) ? Math.min(44, other * 0.4) : 0;
    let x = 0;
    for (const s of all) {
      s.need ||= s.name.offsetWidth + 18;
      s.x.to = x; s.w.to = big.includes(s) ? each : s.id === over ? other + more : other - more / (rest - 1);
      x += s.w.to;
    }
    if (snap) { body.settle(); body.draw(); } else Kit.wake(body);
  }

  // Hold to confirm
  const said = $('[data-bias-said]', root);
  const hold = Kit.hold($('[data-hold]', root), { onDone() { Page.set('bias', open); said.textContent = `${Page.member(open).name} is now your bias.`; } });
  const label = (roll) => {
    const { name } = Page.member(open), mine = state.bias === open;
    hold.show(mine ? `${name} is your bias` : state.bias ? `Hold to switch to ${name}` : `Hold to make ${name} your bias`, mine, roll);
  };
  const HEART = '<svg class="mine" viewBox="0 0 48 44" aria-hidden="true"><path fill="currentColor" d="M24 42.4C10 32 2 23.6 2 13.6 2 7.1 7 2 13.300 2c4.300 0 8.300 2.300 10.700 6 2.400-3.700 6.400-6 10.700-6C41 2 46 7.100 46 13.600c0 10-8 18.400-22 28.800Z"/></svg>';
  const mark = () => { for (const s of all) { const mine = s.id === state.bias; $('.mine', s.el)?.remove(); if (mine) s.name.insertAdjacentHTML('beforeend', HEART); s.el.classList.toggle('is-bias', mine); s.need = 0; } };

  function show(id) {
    open = id;
    for (const s of all) s.el.setAttribute('aria-pressed', s.id === id);
    for (const w of $$('.who-one', root)) w.classList.toggle('is-on', w.dataset.id === id);
    label();
    place();
  }
  for (const s of all) {
    s.el.addEventListener('click', () => { over = null; if (team && !team.who.includes(s.id)) unit.set('all'); show(s.id); });
    s.el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { over = s.id; place(); } });
  }
  frieze.addEventListener('pointerleave', () => { over = null; place(); });

  const note = $('.unit-note', root), tabs = $('[data-pill=unit]', root);
  const unit = tabs ? Kit.pill(tabs, (id) => {
    team = data.members.units.find((u) => u.id === id) || null;
    note.textContent = (team || data.members.all).note;
    show(team && !team.who.includes(open) ? team.who[0] : open);
  }) : { set() {} };
  Page.on('bias', () => { mark(); label(true); place(); });
  new ResizeObserver(() => place(true)).observe(frieze);
  document.fonts?.ready.then(() => { all.forEach((s) => { s.need = 0; }); place(true); });
  mark(); show(open); place(true);
  Page.members = { show(id) { if (team && !team.who.includes(id)) unit.set('all'); show(id); }, unit: (id) => unit.set(id), all, hold };
})();
