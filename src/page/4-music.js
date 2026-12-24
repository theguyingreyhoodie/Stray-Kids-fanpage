// Every record with its own glass heart. Loving one also pours into the big heart and the one in the bar.
(() => {
  const { $, $$, clamp } = Kit, { data, state } = Page, root = $('#music');
  if (!root) return;
  const FULL = 0.74, rows = $$('.row', root), extras = rows.filter((r) => r.classList.contains('is-extra'));
  const title = Object.fromEntries(data.releases.map((r) => [r.id, r.title]));
  let shown = false;                                          // whether the extra (Japanese) records are in the list

  const hearts = $$('[data-love]', root).map((el) => {
    const id = el.dataset.love, heart = Kit.heart($('svg', el), { level: state.loved.includes(id) ? FULL : 0 });
    el.addEventListener('click', () => Page.set('loved', state.loved.includes(id) ? state.loved.filter((x) => x !== id) : [...state.loved, id]));
    el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') heart.slosh(clamp(e.movementX * 4, -30, 30)); });
    return { el, id, heart };
  });
  const vessel = $('.vessel-heart', root), big = Kit.heart($('svg', vessel), { tempo: 0.6 });
  const bar = $('[data-loved]'), small = Kit.heart($('svg', bar));
  vessel.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') big.slosh(clamp(e.movementX * 1.6, -16, 16)); });
  vessel.addEventListener('pointerdown', (e) => { const r = vessel.getBoundingClientRect(); big.slosh(e.clientX < r.left + r.width / 2 ? 46 : -46); });

  const count = () => { const list = data.releases.filter((r) => shown || !r.extra); return [list.filter((r) => state.loved.includes(r.id)).length, list.length]; };
  let last = -1;
  function paint(quiet) {
    for (const { el, id, heart } of hearts) {
      const on = state.loved.includes(id);
      if (quiet || (el.getAttribute('aria-pressed') === 'true') !== on) { el.setAttribute('aria-pressed', on); el.setAttribute('aria-label', `${on ? 'Stop loving' : 'Love'} ${title[id]}`); if (!quiet) heart.fill(on ? FULL : 0); }
    }
    const [n, of] = count(), level = n ? 0.08 + (n / of) * 0.76 : 0;
    big.fill(level, quiet); small.fill(level, quiet);
    $('[data-loved-of]', root).textContent = of;
    const num = $('[data-loved-n]', root), tally = $('.loved-count', bar);
    if (n !== last) for (const el of [num, tally]) {
      el.textContent = n;
      if (!quiet && !Kit.calm()) el.animate([{ transform: `translateY(${n > last ? 60 : -60}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
    }
    last = n;
    bar.setAttribute('aria-label', `Records you love: ${n || 'none yet'}`);
  }
  Page.on('loved', () => paint());

  const extra = $('[data-extra]', root) && Kit.toggle($('[data-extra]', root), (on) => showExtras(on));
  function showExtras(on) {
    Page.glide(rows, () => { shown = on; for (const r of extras) r.hidden = !on; });
    if (on && !Kit.calm()) extras.forEach((r, i) => r.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 620, delay: Math.min(i, 5) * 45, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
    paint();
  }
  for (const r of extras) r.hidden = true;
  paint(true);

  const out = data.nextRelease;
  if (out && Page.today() >= out.date) $('[data-next-release]', root).textContent = out.after;

  const places = [['Spotify', 'https://open.spotify.com/search/'], ['Apple Music', 'https://music.apple.com/us/search?term='], ['YouTube Music', 'https://music.youtube.com/search?q='], ['YouTube', 'https://www.youtube.com/results?search_query=']];
  for (const b of $$('[data-listen]', root)) {
    Kit.menu(b, (inner, close) => {
      const p = document.createElement('p');
      p.className = 'menu-head'; p.textContent = `Play ${b.dataset.listen} on`;
      inner.append(p, ...places.map(([name, to]) => { const a = document.createElement('a'); a.href = to + encodeURIComponent(`${data.name} ${b.dataset.listen}`); a.target = '_blank'; a.rel = 'noopener'; a.textContent = name; a.addEventListener('click', () => close()); return a; }));
    }, { width: 232 });
  }

  Kit.menu(bar, (inner, close) => {
    const loved = data.releases.filter((r) => state.loved.includes(r.id)), p = document.createElement('p');
    if (!loved.length) { p.textContent = 'Nothing here yet. Tap the heart next to a record and it pours in here.'; inner.append(p); return; }
    p.className = 'menu-head'; p.textContent = loved.length === 1 ? 'One record you love' : `${loved.length} records you love`;
    const list = document.createElement('div');
    list.className = 'menu-scroll';
    list.append(...loved.map((r) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = r.title; x.addEventListener('click', () => { close(); Page.go({ go: 'release', id: r.id }); }); return x; }));
    const wipe = document.createElement('button');
    wipe.type = 'button'; wipe.className = 'hold'; wipe.innerHTML = '<span class="hold-label"></span><span class="hold-over" aria-hidden="true"><span class="hold-label"></span></span>';
    inner.append(p, list, wipe);
    Kit.hold(wipe, { ms: 900, onDone() { close(); Page.set('loved', []); } }).show('Hold to clear them all', false);
  }, { width: 280 });

  Page.music = { reveal(id) { if (extras.some((r) => r.dataset.id === id) && !shown && extra) extra.set(true); return $(`#release-${id}`); }, hearts, big, small, extra };
})();
