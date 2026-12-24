// Magnetic buttons. Near the cursor the button leans towards it, and its label leans further.
// Mouse only: a finger has no "near".
Kit.magnets = (els) => {
  const REACH = 72;
  const all = els.map((el) => {
    const m = { el, label: Kit.$('.btn-label', el), x: new Kit.Spring(0, 210, 15), y: new Kit.Spring(0, 210, 15), lx: new Kit.Spring(0, 130, 11), ly: new Kit.Spring(0, 130, 11) };
    m.body = Kit.group([m.x, m.y, m.lx, m.ly], () => {
      el.style.translate = `${m.x.x.toFixed(2)}px ${m.y.x.toFixed(2)}px`;
      m.label.style.transform = `translate(${m.lx.x.toFixed(2)}px, ${m.ly.x.toFixed(2)}px)`;
    });
    return m;
  });
  const pull = (m, dx, dy) => {
    if (m.x.to === dx && m.y.to === dy) return;
    m.x.to = dx * 0.3; m.y.to = dy * 0.34; m.lx.to = dx * 0.17; m.ly.to = dy * 0.2;
    Kit.wake(m.body);
  };
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !Kit.fine() || Kit.calm()) return;
    for (const m of all) {
      const r = m.el.getBoundingClientRect(), w = r.width / 2, h = r.height / 2;
      if (r.bottom < -200 || r.top > innerHeight + 200) continue;
      const dx = e.clientX - (r.left + w - m.x.x), dy = e.clientY - (r.top + h - m.y.x);
      const away = Math.hypot(Math.max(0, Math.abs(dx) - w), Math.max(0, Math.abs(dy) - h));
      const grip = away >= REACH ? 0 : (1 - away / REACH) ** 1.5;
      if (grip || m.x.to || m.y.to) pull(m, dx * grip, dy * grip);
    }
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => all.forEach((m) => pull(m, 0, 0)));
  addEventListener('scroll', () => all.forEach((m) => { if (m.x.to || m.y.to) pull(m, 0, 0); }), { passive: true });
};
