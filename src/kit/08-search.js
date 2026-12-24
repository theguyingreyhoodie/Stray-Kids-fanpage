// Search expand. The magnifier rolls to the far side like a wheel and the field unrolls behind it.
// It turns exactly as far as a wheel that size would, so it comes to rest upright.
Kit.search = (el, { index, hints, onPick }) => {
  const box = Kit.$('.search-box', el), icon = Kit.$('.search-icon', el), input = Kit.$('input', el), list = Kit.$('.search-list', el), shut = Kit.$('.search-shut', el), say = Kit.$('.search-say', el);
  const SIZE = 44;
  let open = false, width = 320, turns = 2, active = -1, found = [];
  const roll = new Kit.Spring(0, 300, 33, 0.0008);

  const measure = () => {
    const right = el.getBoundingClientRect().right, edge = parseFloat(getComputedStyle(Kit.$('.head')).paddingLeft);
    width = Math.min(innerWidth >= 700 ? 340 : 420, right - edge);
    turns = Math.max(1, Math.round((width - SIZE) / (Math.PI * SIZE)));
    box.style.width = `${width}px`;
    const phone = innerWidth < 700;                            // on a phone the results take the whole width under the bar
    list.style.width = `${phone ? innerWidth - 2 * edge : width}px`;
    list.style.right = `${phone ? right - (innerWidth - edge) : 0}px`;
  };
  const body = Kit.group([roll], () => {
    const t = roll.x, far = width - SIZE;
    box.style.clipPath = `inset(0 0 0 ${Math.max(0, far * (1 - t)).toFixed(2)}px round 22px)`;
    icon.style.transform = `translateX(${(far * (1 - t)).toFixed(2)}px) rotate(${((1 - t) * turns * 360).toFixed(2)}deg)`;
    input.style.opacity = shut.style.opacity = Kit.clamp((t - 0.55) / 0.4, 0, 1);
    el.classList.toggle('is-open', open);
  });

  const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'“”".:]/g, '').replace(/&/g, 'and').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const items = index.map((i) => ({ ...i, key: plain(i.title), more: plain(`${i.detail} ${i.also || ''}`) }));
  const score = (i, q) => (i.key === q ? 0 : i.key.startsWith(q) ? 1 : i.key.includes(` ${q}`) ? 2 : i.key.includes(q) && q.length > 2 ? 3 : i.more.startsWith(q) || i.more.includes(` ${q}`) ? 4 : 9);

  function show() {
    const q = plain(input.value);
    found = q ? items.map((i, n) => [score(i, q), n, i]).filter((x) => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 7).map((x) => x[2]) : hints.map((h) => items.find((i) => i.title === h)).filter(Boolean);
    active = q && found.length ? 0 : -1;
    list.replaceChildren(...found.map((i, n) => {
      const b = document.createElement('div');
      b.className = 'search-item'; b.id = `search-${n}`; b.setAttribute('role', 'option');
      const t = document.createElement('span'), d = document.createElement('span');
      t.className = 'search-title'; t.textContent = i.title; d.className = 'search-detail'; d.textContent = i.detail;
      b.append(t, d);
      b.addEventListener('pointerdown', (e) => e.preventDefault());
      b.addEventListener('click', () => pick(i));
      return b;
    }));
    if (q && !found.length) { const p = document.createElement('p'); p.className = 'search-none'; p.textContent = `Nothing for “${input.value.trim().slice(0, 24)}”. Try a song, a city or a member.`; list.append(p); }
    say.textContent = q ? `${found.length} ${found.length === 1 ? 'result' : 'results'}` : '';
    mark();
  }
  function mark() {
    [...list.children].forEach((c, n) => c.setAttribute?.('aria-selected', n === active));
    if (active >= 0) { input.setAttribute('aria-activedescendant', `search-${active}`); list.children[active]?.scrollIntoView({ block: 'nearest' }); } else input.removeAttribute('aria-activedescendant');
  }
  function pick(i) { set(false); onPick(i); }
  function set(next, refocus) {
    if (next === open) return;
    open = next;
    measure();
    icon.setAttribute('aria-expanded', open); input.setAttribute('aria-expanded', open);
    icon.setAttribute('aria-label', open ? 'Search' : 'Open search');
    input.tabIndex = shut.tabIndex = open ? 0 : -1;
    if (open) { Kit.closeMenu?.(); input.focus({ preventScroll: true }); show(); } else { input.value = ''; found = []; say.textContent = ''; if (refocus) icon.focus({ preventScroll: true }); else if (el.contains(document.activeElement)) document.activeElement.blur(); }
    roll.to = open ? 1 : 0;
    Kit.wake(body);
  }
  icon.addEventListener('click', () => { if (!open) set(true); else if (active >= 0) pick(found[active]); else input.focus(); });
  shut.addEventListener('click', () => set(false, true));
  input.addEventListener('input', show);
  el.addEventListener('submit', (e) => { e.preventDefault(); if (found.length) pick(found[Math.max(0, active)]); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); set(false, true); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (found.length) { active = (active + (e.key === 'ArrowDown' ? 1 : -1) + found.length + (active < 0 && e.key === 'ArrowUp' ? 1 : 0)) % found.length; mark(); } }
  });
  addEventListener('pointerdown', (e) => { if (open && !el.contains(e.target)) set(false); });
  addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return;
    e.preventDefault(); set(true);
  });
  el.addEventListener('focusout', (e) => { if (open && e.relatedTarget && !el.contains(e.relatedTarget)) set(false); });
  addEventListener('resize', () => { measure(); body.draw(); });
  measure(); body.draw();
  return { open: () => set(true), close: () => set(false), query(q) { set(true); input.value = q; show(); }, get found() { return found; } };
};
