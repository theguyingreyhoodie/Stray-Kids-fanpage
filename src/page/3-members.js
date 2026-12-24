// Pick your bias: choose a team or a member, read about them, then hold the button to make it official.
(() => {
  const { $, $$ } = Kit, { data, state } = Page, root = $('#members'), photo = $('.crew', root);
  const HEART = '<svg class="mine" viewBox="0 0 48 44" aria-hidden="true"><path fill="currentColor" d="M24 42.4C10 32 2 23.6 2 13.6 2 7.1 7 2 13.300 2c4.300 0 8.300 2.300 10.700 6 2.400-3.700 6.400-6 10.700-6C41 2 46 7.100 46 13.600c0 10-8 18.400-22 28.800Z"/></svg>';
  let open = state.bias || data.members.list[0].id, team = null;
  // Someone outside the team that is showing brings everybody back first.
  const pick = (id) => { if (team && !team.who.includes(id)) unit.set('all'); show(id); };
  const view = photo ? Page.photo(photo, pick) : Page.row($('.frieze', root), pick);

  // Hold to confirm
  const said = $('[data-bias-said]', root);
  const hold = Kit.hold($('[data-hold]', root), { onDone() { Page.set('bias', open); said.textContent = `${Page.member(open).name} is now your bias.`; } });
  const label = (roll) => {
    const { name } = Page.member(open), mine = state.bias === open;
    hold.show(mine ? `${name} is your bias` : state.bias ? `Hold to switch to ${name}` : `Hold to make ${name} your bias`, mine, roll);
  };

  function show(id) {
    open = id;
    view.show(open, team);
    for (const w of $$('.who-one', root)) w.classList.toggle('is-on', w.dataset.id === id);
    label();
  }
  const tabs = $('[data-pill=unit]', root);
  const unit = tabs ? Kit.pill(tabs, (id) => {
    team = data.members.units.find((u) => u.id === id) || null;
    for (const n of $$('.unit-note', root)) n.classList.toggle('is-on', n.dataset.id === id);
    show(team && !team.who.includes(open) ? team.who[0] : open);
  }) : { set() {} };
  Page.on('bias', () => { view.mark(state.bias, HEART); label(true); });
  view.mark(state.bias, HEART); show(open);
  Page.members = { el: view.el, show: pick, unit: (id) => unit.set(id), hold };
})();
