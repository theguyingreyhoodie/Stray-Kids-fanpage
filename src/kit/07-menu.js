// Origin-aware menu. The menu is the button getting bigger: it opens over the button that was pressed,
// starts out exactly its size and shape, and folds back into it. It grows up or left when there is no room.
(() => {
  let open = null;
  Kit.closeMenu = (instant) => open?.close(instant);

  Kit.menu = (trigger, build, { width = 264 } = {}) => {
    trigger.setAttribute('aria-haspopup', 'true');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.addEventListener('click', (e) => { if (open?.trigger === trigger) open.close(); else show(e.detail === 0); });

    function show(byKey) {
      Kit.closeMenu(true);
      const host = trigger.closest('.head') || document.body;
      const panel = document.createElement('div');
      panel.className = 'menu';
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-label', trigger.dataset.menuLabel || trigger.getAttribute('aria-label') || trigger.textContent.trim());
      panel.tabIndex = -1;
      panel.style.width = `min(${width}px, calc(100vw - 2 * var(--m)))`;
      if (host === document.body) panel.style.setProperty('--menu', getComputedStyle(trigger).getPropertyValue('--menu'));   // in the bar it follows the chapter
      const inner = document.createElement('div');
      inner.className = 'menu-in';
      build(inner, () => close());
      panel.append(inner);
      host.append(panel);

      // Line the panel up so that the button sits in one of its corners.
      const t = trigger.getBoundingClientRect(), base = host === document.body ? { left: -scrollX, top: -scrollY } : host.getBoundingClientRect();
      const w = panel.offsetWidth, h = panel.offsetHeight, edge = parseFloat(getComputedStyle(Kit.$('.head')).paddingLeft);
      const right = t.left + w > document.documentElement.clientWidth - edge && t.right - w >= edge - 1;
      const up = t.top + h > innerHeight - 12 && t.bottom - h > 72;
      const x = right ? t.right - w : Math.max(edge, Math.min(t.left, document.documentElement.clientWidth - edge - w)), y = up ? t.bottom - h : t.top;
      panel.style.left = `${x - base.left}px`;
      panel.style.top = `${y - base.top}px`;
      panel.classList.toggle('is-up', up);
      panel.classList.toggle('is-right', right);
      const from = [t.top - y, x + w - t.right, y + h - t.bottom, t.left - x].map((v) => Math.max(0, v));

      const across = new Kit.Spring(0, 620, 50, 0.001), down = new Kit.Spring(0, 430, 41, 0.001);
      let closing = false;
      const body = Kit.group([across, down], () => {
        const gone = (i) => (from[i] * (1 - Kit.clamp(i % 2 ? across.x : down.x, 0, 1))).toFixed(2);
        panel.style.clipPath = `inset(${gone(0)}px ${gone(1)}px ${gone(2)}px ${gone(3)}px round 22px)`;
        inner.style.opacity = Kit.clamp((down.x - 0.25) / 0.5, 0, 1);
        if (closing && across.x < 0.02 && down.x < 0.02) panel.remove();
      });
      body.draw();
      across.to = down.to = 1;
      Kit.wake(body);
      trigger.setAttribute('aria-expanded', 'true');
      const items = () => Kit.$$('a, button', panel);
      if (byKey) items()[0]?.focus(); else panel.focus({ preventScroll: true });

      function close(instant, refocus) {
        if (closing) return;
        closing = true; open = null;
        trigger.setAttribute('aria-expanded', 'false');
        removeEventListener('pointerdown', outside, true);
        if (refocus) trigger.focus({ preventScroll: true });
        panel.inert = true;
        if (instant) { panel.remove(); return; }
        across.feel(900, 60); down.feel(900, 60);              // leaving is quicker than arriving
        across.to = down.to = 0;
        Kit.wake(body);
      }
      const outside = (e) => { if (!panel.contains(e.target) && !trigger.contains(e.target)) close(); };
      addEventListener('pointerdown', outside, true);
      panel.addEventListener('keydown', (e) => {
        const list = items(), i = list.indexOf(document.activeElement);
        if (e.key === 'Escape') { e.stopPropagation(); close(false, true); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); list[(i + 1) % list.length]?.focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); list[(i - 1 + list.length) % list.length]?.focus(); }
      });
      panel.addEventListener('focusout', (e) => { if (!closing && e.relatedTarget && !panel.contains(e.relatedTarget) && e.relatedTarget !== trigger) close(); });
      open = { trigger, panel, close };
    }
  };
})();
