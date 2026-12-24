// What the page knows (from the group's data) and what the visitor has done (kept in this browser only).
(() => {
  const data = JSON.parse(document.getElementById('group').textContent), KEY = `fanpage:${data.slug}`;
  let old = {};
  try { old = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  const known = (list, ids) => (Array.isArray(list) ? [...new Set(list)].filter((x) => ids.some((i) => i.id === x)) : []);
  const state = {
    bias: known([old.bias], data.members.list)[0] || null,
    loved: known(old.loved, data.releases),
    cards: known([...(data.first || []), ...(Array.isArray(old.cards) ? old.cards : [])], data.cards),
    name: typeof old.name === 'string' ? old.name.slice(0, 18) : '',
    since: data.stay.years.includes(+old.since) ? +old.since : data.stay.years[2],
  };
  const ears = {};
  window.Page = {
    data, state,
    on(what, fn) { (ears[what] ||= []).push(fn); },
    set(what, value) {
      state[what] = value;
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
      for (const fn of ears[what] || []) fn(value);
    },
    member: (id) => data.members.list.find((m) => m.id === id),
    today() { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); },
    // Runs a layout change and lets everything in `els` glide from where it was to where it now is.
    glide(els, change) {
      const seen = els.filter((el) => el.offsetParent).map((el) => [el, el.getBoundingClientRect().top]);
      change();
      if (Kit.calm()) return;
      for (const [el, was] of seen) {
        const now = el.getBoundingClientRect().top, by = was - now;
        if (Math.abs(by) < 1 || !el.offsetParent || Math.min(was, now) > innerHeight || Math.max(was, now) < -200) continue;
        el.animate([{ transform: `translateY(${by}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)' });
      }
    },
  };
})();
