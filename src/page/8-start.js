// The bar, the menus, search, and things rising into place.
(() => {
  const { $, $$ } = Kit, { data } = Page, head = $('.head');

  // The bar takes the colours of whichever chapter is passing under it.
  const chapters = $$('main > .field, footer.field'), links = $$('.links a');
  const wear = () => {
    const line = head.offsetHeight / 2, now = chapters.findLast((c) => c.getBoundingClientRect().top <= line), look = now?.dataset.look || 'hero';
    if (head.dataset.look === look) return;
    head.dataset.look = look;
    for (const a of links) if (a.hash === `#${now?.id}`) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  };
  addEventListener('scroll', wear, { passive: true });
  addEventListener('resize', wear);
  wear();

  const link = (text, href) => { const a = document.createElement('a'); a.href = href; a.textContent = text; return a; };
  Kit.menu($('[data-groups]'), (inner, close) => {
    const p = document.createElement('p');
    inner.append(...data.groups.map((g) => {
      const a = link('', g.here ? '#top' : g.href), t = document.createElement('span'), s = document.createElement('span');
      a.className = 'menu-group'; t.className = 'menu-name'; t.textContent = g.name; s.className = 'small'; s.textContent = `${g.count} members${g.here ? ', you are here' : ''}`;
      a.append(t, s); if (g.here) a.setAttribute('aria-current', 'page'); a.addEventListener('click', () => close()); return a;
    }), p);
    p.textContent = data.groups.length > 1 ? 'More groups are on the way.' : 'First group on the site. More are on the way.';
  }, { width: 300 });
  Kit.menu($('[data-more]'), (inner, close) => { inner.append(...data.links.map(([id, text]) => { const a = link(text, `#${id}`); a.addEventListener('click', () => close()); return a; })); }, { width: 220 });

  // Goes to something on the page and points it out.
  Page.go = ({ go, id }) => {
    let el;
    if (go === 'member') { Page.members.show(id); el = Page.members.el; } else if (go === 'unit') { Page.members.unit(id); el = Page.members.el; } else if (go === 'release') el = Page.music.reveal(id); else if (go === 'stop') el = Page.tour.reveal(id); else if (go === 'word') { el = $(`#word-${id}`); el.open = true; }
    if (!el) return;
    if (el.hasAttribute('data-rise')) el.classList.add('is-in');
    el.scrollIntoView({ block: 'center' });
    if (go === 'release' || go === 'stop') { el.classList.remove('is-found'); void el.offsetWidth; el.classList.add('is-found'); setTimeout(() => el.classList.remove('is-found'), 2600); }
    const target = go === 'word' ? $('summary', el) : go === 'member' || go === 'unit' ? $('[aria-pressed=true]', el) : el;
    if (target === el) target.tabIndex = -1;
    target.focus({ preventScroll: true });
  };
  Page.search = Kit.search($('.search'), { index: data.index, hints: data.hints, onPick: Page.go });

  Kit.magnets($$('.magnet'));

  // Rows, cards and cities come in one after another; headings rise from behind their own line.
  if (!Kit.calm()) {
    for (const el of $$('.row, .stop, .pocket')) el.dataset.rise = '';
    const group = new Map(), io = new IntersectionObserver((hits) => {
      const now = performance.now();
      for (const h of hits) {
        if (!h.isIntersecting) continue;
        const el = h.target, box = el.parentElement;
        io.unobserve(el);
        const g = group.get(box), n = g && now - g.at < 90 ? g.n + 1 : 0;      // things that arrive together are staggered
        group.set(box, { at: now, n });
        el.style.setProperty('--wait', `${el.matches('.pocket') ? n * 20 : Math.min(n, 7) * 45}ms`);
        el.classList.add('is-in');
        if (el.dataset.rise !== undefined) setTimeout(() => { delete el.dataset.rise; el.classList.remove('is-in'); el.style.removeProperty('--wait'); }, 1900);
      }
    }, { rootMargin: '0px 0px -7% 0px' });
    for (const el of $$('[data-rise], .field h2')) io.observe(el);
  }
  document.documentElement.classList.add('is-ready');
})();
