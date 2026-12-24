// The next show is worked out from today's date, so the page never announces a night that has been.
(() => {
  const { $, $$, clamp } = Kit, { data } = Page, root = $('#tour');
  if (!root) return;
  const { stops, name } = data.tour, wall = $('.wall', root), cells = $$('.stop', wall), today = Page.today();
  const day = (d) => { const [y, m, n] = d.split('-').map(Number); return Date.UTC(y, m - 1, n) / 864e5; };
  const next = stops.find((s) => s.dates.at(-1) >= today), last = stops.at(-1), h = $('h2 .up', root), say = $('[data-next-say]', root);
  cells.forEach((c, i) => { c.classList.toggle('is-played', stops[i].dates.at(-1) < today); c.classList.toggle('is-next', stops[i] === next); });
  if (next) {
    const night = next.dates.find((d) => d >= today), away = day(night) - day(today), left = stops.flatMap((s) => s.dates).filter((d) => d > next.dates.at(-1)).length;
    const when = away === 0 ? 'and it is tonight' : away === 1 ? 'starting tomorrow' : `${away} days from now`;
    h.textContent = `Next: ${next.city}`;
    say.textContent = `${name} plays ${next.venue} on ${next.on}, ${when}. ${left ? `After that there ${left === 1 ? 'is one more show' : `are ${left} more shows`}, ending in ${last.city} on ${last.on}.` : 'That is the last stop of the tour.'}`;
  } else {
    h.textContent = name;
    say.textContent = `The tour is over: ${stops.flatMap((s) => s.dates).length} shows, ending in ${last.city} on ${last.on}.`;
  }
  const tabs = $('[data-pill=region]', root);
  if (tabs) Kit.pill(tabs, (id) => { wall.classList.toggle('is-picking', id !== 'all'); for (const c of cells) c.classList.toggle('is-picked', c.dataset.region === id); });
  const played = Kit.toggle($('[data-played]', root), (on) => {
    const back = cells.filter((c) => c.classList.contains('is-played'));
    Page.glide(cells, () => wall.classList.toggle('has-played', on));
    if (on && !Kit.calm()) back.forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: getComputedStyle(c).opacity, transform: 'none' }], { duration: 560, delay: i * 40, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
  });

  // The one slow move on the page: the stadium drifts a little as you scroll past it.
  const pic = $('.stage-pic', root), img = pic && $('img', pic);
  let seen = false;
  if (pic) new IntersectionObserver(([hit]) => { seen = hit.isIntersecting; if (seen) drift(); }).observe(pic);
  const drift = () => { if (!seen || Kit.calm()) return; const r = pic.getBoundingClientRect(), t = clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1); img.style.transform = `translate3d(0, ${(-t * r.height * 0.12).toFixed(1)}px, 0)`; };
  addEventListener('scroll', () => requestAnimationFrame(drift), { passive: true });
  Page.tour = { reveal(id) { const c = $(`#stop-${id}`); if (c.classList.contains('is-played') && !played.on) played.set(true); return c; }, played, next };
})();
