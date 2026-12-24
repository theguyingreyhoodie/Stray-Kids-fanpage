// Three photocards at a time. They can be thrown around the table, and every new photo goes into the binder.
(() => {
  const { $, $$ } = Kit, { data, state } = Page, root = $('#cards');
  if (!root) return;
  const table = $('.table', root), slots = $$('.pc', table), button = $('[data-pull]', root), said = $('[data-pull-said]', root);
  const HOME = [[0, 0, -6], [0, -8, 2], [0, 0, 7]], wait = (ms) => new Promise((r) => setTimeout(r, Kit.calm() ? 0 : ms));
  const pockets = Object.fromEntries($$('.pocket', root).map((p) => [p.dataset.card, p]));
  let now = [...data.first], sweep = null, busy = false, top = 3;

  const flings = slots.map((el, i) => {
    const f = Kit.fling(el, {
      rest: HOME[i][2], gain: 0.022, max: 32,
      bounds() {
        const s = root.getBoundingClientRect(), b = el.getBoundingClientRect(), w = el.offsetWidth / 2, h = el.offsetHeight / 2;
        const cx = b.left + b.width / 2 - f.state.x, cy = b.top + b.height / 2 - f.state.y;
        return { l: s.left + w * 0.7 - cx, r: s.right - w * 0.7 - cx, t: s.top + h + 40 - cy, b: s.bottom - h - cy };
      },
      onGrab() { el.style.zIndex = ++top; },
    });
    f.put(...HOME[i]);
    return f;
  });

  function own(ids, quiet) {
    ids.forEach((id, i) => { pockets[id].style.setProperty('--wait', quiet ? '0ms' : `${i * 90}ms`); pockets[id].classList.add('has'); });
    $('[data-have]', root).textContent = state.cards.length;
    $('[data-full]', root).textContent = state.cards.length === data.cards.length ? 'and your binder is full' : 'in your binder';
  }
  own(state.cards, true);

  const dim = (el) => { const sk = $('.sk', el); sk.classList.remove('is-shown'); sk.classList.add('is-loading'); $('.sk-body', el).style.clipPath = 'inset(0 100% 0 0)'; };
  function reveal(ready) {
    sweep?.stop();
    sweep = Kit.handoff(table, slots.map((el, i) => ({
      el: $('.sk', el), ready: ready[i],
      onShown() {
        const id = now[i];
        if (!state.cards.includes(id)) { Page.set('cards', [...state.cards, id]); own([id]); }
        if (slots.every((s) => $('.is-shown', s))) {
          busy = false; button.removeAttribute('aria-disabled');
          said.textContent = `You have ${now.map((c) => data.cards.find((x) => x.id === c).name).join(', ')} on the table. ${state.cards.length} of ${data.cards.length} in your binder.`;
        }
      },
    })));
    Page.cards.sweep = sweep;
  }

  // At least one card you are missing; your bias counts double.
  function draw() {
    const pick = (list) => { const bag = list.flatMap((c) => (c.who === state.bias ? [c, c] : [c])); return bag[Math.floor(Math.random() * bag.length)]; };
    const missing = data.cards.filter((c) => !state.cards.includes(c.id)), out = missing.length ? [pick(missing)] : [];
    while (out.length < 3) { const rest = data.cards.filter((c) => !out.includes(c)), fresh = rest.filter((c) => !now.includes(c.id)); out.push(pick(fresh.length ? fresh : rest)); }
    return out.sort(() => Math.random() - 0.5);
  }
  async function pull() {
    if (busy) return;
    busy = true; button.setAttribute('aria-disabled', 'true');
    const next = draw(), away = root.clientWidth;
    const loading = next.map((c) => { const im = new Image(); im.src = `${data.base}photos/${data.slug}/card-${c.id}.webp`; const p = im.decode().then(() => im); p.catch(() => {}); return p; });
    flings.forEach((f, i) => setTimeout(() => f.goto(away * 0.95, -40 + i * 30, 46, 11), Kit.calm() ? 0 : (2 - i) * 55));
    await wait(400);
    now = next.map((c) => c.id); top = 3;
    slots.forEach((el, i) => {
      dim(el);
      const c = next[i], im = $('.sk-body', el), [x, y, a] = HOME[i], f = flings[i];
      im.src = `${data.base}photos/${data.slug}/card-${c.id}.webp`; im.alt = `${c.name}, ${c.when}`;
      $('.pc-name', el).textContent = c.name; $('.pc-when', el).textContent = c.label;
      el.style.zIndex = i;
      f.state.rest = a + (Math.random() - 0.5) * 6;
      f.put(-away * 0.75, 60, f.state.rest);
      setTimeout(() => f.goto(x, y, 88, 14.5), Kit.calm() ? 0 : (2 - i) * 95);
    });
    await wait(430);
    reveal(loading);
  }
  button.addEventListener('click', pull);

  // The first three load when the table comes into view, and are revealed the same way.
  Page.cards = { pull, flings, slots, get busy() { return busy; }, sweep: null };
  slots.forEach(dim);
  busy = true;
  new IntersectionObserver((hits, io) => {
    if (!hits.some((h) => h.isIntersecting)) return;
    io.disconnect();
    reveal(slots.map((el) => { const im = $('.sk-body', el); im.loading = 'eager'; return im.decode(); }));
  }, { rootMargin: '0px 0px -18% 0px' }).observe(table);
})();
