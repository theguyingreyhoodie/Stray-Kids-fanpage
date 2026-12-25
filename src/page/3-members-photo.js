// The members, cut out of one group photo. Everyone gets an outline and a picture of their own, so a team can keep
// its colours while the others lose theirs. The page says where people stand, the styles place them; this builds the
// layers and switches them. An outline lies behind everyone, until its owner is pointed at or picked.
Page.photo = (el, pick) => {
  const { crew } = Page.data.members, stage = Kit.$('.crew-in', el), photo = Kit.$('.crew-all', el);
  const all = Kit.$$('.crew-one', el).map((button, n) => {
    const id = button.dataset.id, at = (k) => +button.style.getPropertyValue(k), x = at('--x'), y = at('--y'), w = at('--bw'), h = at('--bh'), rings = crew.shapes[id];
    const corner = (r, i) => `${(((r[i] - x) / w) * 100).toFixed(2)}% ${(((r[i + 1] - y) / h) * 100).toFixed(2)}%`;
    // One line through all the rings: out to each and back again, so a gap between arm and body stays open.
    const clip = rings.flatMap((r) => [...r.keys()].filter((i) => !(i % 2)).concat(0).map((i) => corner(r, i)).concat(corner(rings[0], 0)));
    const part = (kind, html) => {
      const s = document.createElement('span');
      s.className = `crew-part ${kind}`; s.style.cssText = button.style.cssText; s.style.setProperty('--n', n); s.innerHTML = html;
      return stage.appendChild(s);
    };
    return { id, button, parts: [
      part('crew-edge', `<svg viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${rings.map((r) => `M${r.join(' ')}Z`).join('')}"/></svg>`),
      part('crew-pic', `<i style="clip-path:polygon(evenodd,${clip.join()})"></i>`),
    ] };
  });
  // From here on the layers stand in for the plain photo. They use the size of it that the browser picked for this
  // screen, and follow along when it picks a sharper one.
  const live = () => { for (const i of Kit.$$('.crew-pic > i', stage)) i.style.backgroundImage = `url("${photo.currentSrc}")`; stage.classList.add('is-live'); };
  photo.addEventListener('load', live);
  if (photo.complete && photo.naturalWidth) live();
  const over = (p, on) => p.parts.forEach((s) => s.classList.toggle('is-over', on));
  for (const p of all) {
    p.button.addEventListener('click', () => pick(p.id));
    p.button.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') over(p, true); });
    p.button.addEventListener('pointerleave', () => over(p, false));
    p.button.addEventListener('focus', () => over(p, p.button.matches(':focus-visible')));
    p.button.addEventListener('blur', () => over(p, false));
  }
  let badge = null;
  return {
    el,
    show(open, team) {
      for (const p of all) {
        const on = p.id === open, out = !!team && !team.who.includes(p.id);
        p.button.setAttribute('aria-pressed', on);
        p.button.classList.toggle('is-out', out);
        for (const s of p.parts) { s.classList.toggle('is-on', on); s.classList.toggle('is-out', out); }
      }
    },
    mark(id, heart) {                                             // a sticker beside the head of your bias
      badge?.remove(); badge = null;
      const p = all.find((x) => x.id === id);
      if (!p) return;
      badge = document.createElement('span');
      badge.className = 'crew-badge'; badge.style.cssText = p.button.style.cssText; badge.innerHTML = heart;
      stage.append(badge);
    },
  };
};
