// The headline: take the R out of STRAY and it closes up to STAY. Bring the R near again and the word makes room.
(() => {
  const { $, $$ } = Kit, { pull } = Page.data, hero = $('.hero');
  if (!hero) return;
  const frames = $$('.mast', hero), stacked = matchMedia('(max-width: 699px)');

  // The headline is set by its known width. If another face is showing, or a group's numbers are off, measure and correct.
  const fit = () => {
    const line = $('.mast-top .mast-in', hero), room = line.parentElement.clientWidth;
    if (!room) return;
    const words = $$('.word', line), gap = parseFloat(getComputedStyle(line).columnGap) || 0;
    const wide = stacked.matches ? Math.max(...words.map((w) => w.scrollWidth)) : words.reduce((a, w) => a + w.scrollWidth, gap * (words.length - 1));
    if (Math.abs(wide / room - 1) > 0.012) {
      const k = stacked.matches ? '--em2' : '--em', em = +(parseFloat(getComputedStyle(hero).getPropertyValue(k)) * wide / room).toFixed(3);
      hero.style.setProperty(k, em);
      console.info(`The headline did not fit its line, so it was set again. To have it right at once, put ${stacked.matches ? 'emStacked' : 'em'}: ${em} in this group's hero.`);
    }
  };
  document.fonts?.ready.then(fit);
  addEventListener('resize', fit);
  if (!pull) return;

  const ball = $('.ball', hero), said = $('[data-hero-said]', hero), after = $('.say-b', hero), before = $('.say-a', hero);
  const SLOT = 0.84;                                          // the R's place, in ems
  const shut = new Kit.Spring(0, 190, 21, 0.0008);            // 0: there is room for the R. 1: the word has closed up
  let out = false;
  document.fonts?.load(`1em ${getComputedStyle(frames[0]).fontFamily}`, pull.second);  // so that the second word is ready before it is needed
  const close = Kit.group([shut], () => {
    const by = `translateX(${(-SLOT * shut.x).toFixed(4)}em)`;
    for (const el of $$('.shift', hero)) el.style.transform = by;
    if (!stacked.matches) for (const el of $$('.word-2', hero)) el.style.transform = by;
  });
  const em = () => parseFloat(getComputedStyle(frames[0]).fontSize);
  const read = (now) => {
    if (now === out) return;
    out = now;
    if (out) for (const el of $$('.roll-b', hero)) el.textContent = pull.second;
    hero.classList.toggle('is-stay', out);
    ball.setAttribute('aria-pressed', out);
    ball.setAttribute('aria-label', out ? pull.back : pull.out);
    before.setAttribute('aria-hidden', out); after.setAttribute('aria-hidden', !out);
    said.textContent = out ? pull.said : pull.unsaid;
  };
  const make = (room) => { const to = room ? 0 : 1; if (shut.to !== to) { shut.to = to; Kit.wake(close); } };
  // Where the R is put aside when it is taken out without dragging: the space it leaves at the end of the line.
  // On a phone that is the end of the second line, so that nobody reads STAYR.
  const aside = () => { const r = hero.getBoundingClientRect(), g = $('.ghost', hero).getBoundingClientRect(); return { x: r.right - (g.left - r.left) - g.right - SLOT * em(), y: stacked.matches ? 0.9 * em() : 0 }; };
  const near = (s) => Math.hypot(s.x, s.y) < em() * 0.62;

  let parked = false;
  const fling = Kit.fling(ball, {
    gain: 0.03, max: 42,
    bounds() {
      const h = hero.getBoundingClientRect(), r = ball.offsetWidth / 2, b = ball.getBoundingClientRect(), s = fling.state;
      const cx = b.left + b.width / 2 - s.x, cy = b.top + b.height / 2 - s.y;
      return { l: h.left + r + 6 - cx, r: h.right - r - 6 - cx, t: h.top + r - cy, b: h.bottom - r - 6 - cy };
    },
    onGrab() { parked = false; },
    onMove(s, held) { if (held) make(near(s)); },
    onDrop(s) { if (near(s)) { make(true); read(false); fling.goto(0, 0); } else { make(false); read(true); } },
    onTap() { toggle(); },
  });
  const toggle = () => {
    if (out) { parked = false; make(true); read(false); fling.goto(0, 0, 120, 17); } else { const a = aside(); parked = true; make(false); read(true); fling.goto(a.x, a.y, 90, 15); }
  };
  ball.addEventListener('click', (e) => { if (e.detail === 0) toggle(); });      // keyboard and screen readers
  addEventListener('resize', () => { if (parked) { const a = aside(); fling.put(a.x, a.y); } });

  // The R arrives last, dropping into its place with a swing.
  if (!Kit.calm()) { fling.put(0, -em() * 1.6, -26); setTimeout(() => { if (!fling.held) { fling.goto(0, 0, 130, 13); fling.nudge(0, 0, 90); } }, 420); }
  Page.hero = { fling, toggle, get out() { return out; }, get shut() { return shut.x; } };
})();
