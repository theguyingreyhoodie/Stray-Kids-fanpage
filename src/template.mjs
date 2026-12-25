// Turns one group's data into its page. Everything is real HTML here; the scripts only add to it.

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const parts = (d) => d.split('-').map(Number);
const shortDate = (d) => { const [y, m, n] = parts(d); return `${n} ${MONTHS[m - 1].slice(0, 3)} ${y}`; };
const monthYear = (d, short) => { const [y, m] = parts(d); return `${short ? MONTHS[m - 1].slice(0, 3) : MONTHS[m - 1]} ${y}`; };
const spoken = (list) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`);
// ['2027-01-01', '2027-01-02'] becomes "1 and 2 January", with the year when asked for.
export function dates(list, year) {
  const months = [];
  for (const d of list) { const [y, m, n] = parts(d); const last = months.at(-1); if (last?.m === m) last.days.push(n); else months.push({ y, m, days: [n] }); }
  const text = spoken(months.map((x) => `${spoken(x.days)} ${MONTHS[x.m - 1]}`));
  return year ? `${text} ${months.at(-1).y}` : text;
}

// Menus float over every chapter in the footer's colour. Where the chapter itself is `near` that colour they would
// melt into it, so there they get a `raised` one: the same hue, a clear step lighter (or darker, if it is light).
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const light = (hex) => { const [r, g, b] = rgb(hex).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const near = (a, b) => { const [x, y] = [light(a), light(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05) < 1.35; };
const raised = (hex) => {
  const c = rgb(hex), max = Math.max(...c), min = Math.min(...c), l = (max + min) / 2, to = l < 0.5 ? l + 0.155 : l - 0.12;
  const room = (x) => 1 - Math.abs(2 * x - 1), k = room(l) ? room(to) / room(l) : 1;      // keeps hue and saturation
  return `#${c.map((v) => Math.round(Math.min(1, Math.max(0, to + (v - l) * k)) * 255).toString(16).padStart(2, '0')).join('')}`;
};

// Where everyone stands in the group photo: side by side, and on a phone in rows of four at most.
// x, y, bw, bh: the box around a person; hx, hy: their face; sx, sy: the place for the bias sticker, on the edge of
// their head. a to b: their piece of the floor, in percent, with c the middle of their name on it, halfway between
// their face and their body. from, room: the part of the photo that their row shows. Every row fills the width,
// unless its people would get more than a quarter larger than the others.
function stand({ w, h, people }) {
  // Here a straight line from the face, up and a little to the right, leaves the hair.
  const right = 0.42, up = 0.91, rim = ([x, y], rings) => {
    const far = rings.flatMap((r) => [...r.keys()].filter((i) => !(i % 2)).map((i) => {
      const [ax, ay, bx, by] = [0, 1, 2, 3].map((k) => r[(i + k) % r.length] - (k % 2 ? y : x));
      const a = ax * up + ay * right, b = bx * up + by * right, along = (px, py) => px * right - py * up;     // a, b: how far from that line
      return a * b <= 0 && a !== b ? along(ax, ay) + ((along(bx, by) - along(ax, ay)) * a) / (a - b) : 0;
    })).filter((d) => d > 0), d = Math.min(...far);
    return { sx: x + d * right, sy: y - d * up };
  };
  const all = Object.entries(people).map(([id, { head, shape }]) => {
    const p = shape.flat(), xs = p.filter((_, i) => !(i % 2)), ys = p.filter((_, i) => i % 2), x = Math.min(...xs), y = Math.min(...ys);
    const bw = Math.max(...xs) - x;
    return { id, hx: head[0], hy: head[1], ...rim(head, shape), mid: (head[0] + x + bw / 2) / 2, x, y, bw, bh: Math.min(h, Math.max(...ys)) - y };
  });
  const share = all.length / Math.ceil(all.length / 4), rows = Array.from({ length: Math.ceil(all.length / 4) }, (_, k) => all.slice(Math.round(k * share), Math.round((k + 1) * share)));
  const span = (row) => row.at(-1).x + row.at(-1).bw - row[0].x, wide = Math.max(...rows.map(span));
  const floor = (row, from, room, tag) => row.forEach((p, i) => {
    const a = i ? (row[i - 1].mid + p.mid) / 2 : from, b = i < row.length - 1 ? (p.mid + row[i + 1].mid) / 2 : from + room;
    Object.assign(p, { [`a${tag}`]: ((a - from) / room) * 100, [`b${tag}`]: ((b - from) / room) * 100, [`c${tag}`]: ((p.mid - a) / (b - a)) * 100 });
  });
  floor(all, 0, w, '');
  rows.forEach((row, k) => { const room = Math.max(span(row), wide * .8), from = row[0].x - (room - span(row)) / 2; floor(row, from, room, 2); for (const p of row) Object.assign(p, { row: k, from, room }); });
  const css = ({ id, mid, ...p }) => Object.entries(p).map(([k, v]) => `--${k}:${+v.toFixed(2)}`).join(';');
  return { all, rows, wide: +wide.toFixed(1), near: w / Math.min(...all.map((p) => p.room)), css };
}

const icon = {
  search: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><circle cx="8.6" cy="8.6" r="5.9"/><path d="m13.2 13.2 4.6 4.6"/></svg>',
  shut: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="m4.5 4.5 11 11m0-11-11 11"/></svg>',
  play: '<svg viewBox="0 0 20 20" fill="currentColor" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true"><path d="M7 4.6v10.8l8.4-5.4z"/></svg>',
  down: '<svg class="chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3.5 6 4.5 4.5L12.5 6"/></svg>',
};
const whole = (t) => esc(t).replace(/[^\s]+-[^\s]+/g, '<span class="whole">$&</span>');   // never breaks a title at its hyphen
const title = (t, id, attr = '') => `<h2 id="${id}-title" ${attr}><span class="up">${esc(t)}</span></h2>`;
const toggle = (label, attr) => `<button type="button" class="toggle" role="switch" aria-checked="false" ${attr}><span class="toggle-track"><span class="toggle-knob"></span><span class="toggle-fill"><span class="toggle-knob"></span></span></span><span class="toggle-text">${esc(label)}</span></button>`;
const pill = (name, legend, options) => `<fieldset class="pill" data-pill="${name}"><legend class="sr">${esc(legend)}</legend><div class="pill-row">${options.map((o, i) => `<label><input type="radio" name="${name}" value="${o.id}"${i ? '' : ' checked'}><span>${o.short ? `<span class="wide">${esc(o.label)}</span><span class="thin">${esc(o.short)}</span>` : esc(o.label)}</span></label>`).join('')}</div></fieldset>`;
const magnet = (label, to, more = '') => `<a class="btn magnet ${more}" href="${to}"><span class="btn-label">${esc(label)}</span></a>`;

export function template(g, { groups, base, credits, crew }) {
  const pic = (f) => `${base}photos/${g.slug}/${f}.webp`;
  const member = Object.fromEntries(g.members.list.map((m) => [m.id, m]));
  const cards = (g.cards?.list || []).map((id) => { const who = id.replace(/-\d{4}-\d{2}$/, ''), when = id.slice(-7); return { id, who, name: member[who].name, when: monthYear(when), label: monthYear(when, true) }; });
  const small = (who) => { const c = cards.find((x) => x.who === who); return c ? `card-${c.id}-s` : `line-${who}`; };
  const releases = (g.music?.list || []).map((r) => ({ ...r, id: slug(r.title) }));
  const stops = (g.tour?.stops || []).map((s, i) => ({ ...s, id: `${slug(s.city)}-${i}`, when: dates(s.dates, true), on: dates(s.dates) }));
  const shows = stops.flatMap((s) => s.dates);
  const next = stops.find((s) => s.dates.at(-1) >= g.checked);
  const count = g.members.list.length, group = crew && stand(crew);
  const links = [['members', 'Members'], g.music && ['music', 'Music'], g.cards && ['cards', 'Cards'], g.tour && ['tour', 'Tour'], ['stay-card', `${g.stay.fan} card`], ['new-here', 'New here']].filter(Boolean);

  const index = [
    ...g.members.list.map((m) => ({ title: m.name, detail: 'Member', also: `${m.korean} ${m.does} ${m.extra || ''}`, go: 'member', id: m.id })),
    ...releases.map((r) => ({ title: r.title, detail: `${r.kind}, ${r.date.slice(0, 4)}`, go: 'release', id: r.id })),
    ...releases.flatMap((r) => [r.lead, ...(r.songs || [])].filter((s) => s !== r.title).map((s) => ({ title: s, detail: `Song on ${r.title}`, go: 'release', id: r.id }))),
    ...stops.map((s) => ({ title: s.city, detail: s.when, also: s.venue, go: 'stop', id: s.id })),
    ...g.words.list.map((w) => ({ title: w.q, detail: 'New here', also: w.a, go: 'word', id: w.id })),
    ...g.members.units.map((u) => ({ title: u.label, detail: 'Team', also: u.note, go: 'unit', id: u.id })),
  ];
  const data = {
    slug: g.slug, name: g.name, base, checked: g.checked,
    groups: groups.map((x) => ({ name: x.name, korean: x.korean, here: x.slug === g.slug, href: x.slug === groups[0].slug ? (base || './') : `${base}${x.slug}/`, count: x.members.list.length })),
    links, pull: g.hero.pull || null,
    members: { all: g.members.all, units: g.members.units, list: g.members.list.map(({ id, name, korean, focus }) => ({ id, name, korean, focus })), crew: crew && { shapes: Object.fromEntries(group.all.map(({ id }) => [id, crew.people[id].shape])) } },
    releases: releases.map(({ id, title, extra, lead }) => ({ id, title, extra: !!extra, lead })), nextRelease: g.music?.next,
    cards, first: g.cards?.first,
    tour: g.tour && { name: g.tour.name, stops: stops.map(({ id, city, venue, dates: d, on }) => ({ id, city, venue, dates: d, on })) },
    stay: g.stay, stripes: g.stripes.map((s) => (s === g.colours.stay.field ? '#ffffff' : s)),   // a stripe in the colour of the page would look like a gap in the card
    stayColours: g.colours.foot, bar: g.colours.bar,
    photoBy: credits[`line-${g.members.list[0].id}.webp`],
    index, hints: g.hints || [releases[0]?.title, g.members.list[0].name, next?.city, g.words.list[0]?.q].filter(Boolean),
  };

  // The headline is set twice, once in each ink, so its colour changes exactly where the two fields meet.
  const { words, pull } = g.hero, wide = (t) => +(t.length * 0.72).toFixed(2);          // a first guess at the width; the page measures it and says what to put in the data
  const shape = [words.length < 2 && 'is-one', g.hero.photos.length < 2 && 'is-single'].filter(Boolean).join(' ');
  const ink = (t, copy) => (copy ? ` data-t="${esc(t)}">` : `>${esc(t)}`);
  const mast = (copy) => {
    const lift = (t, i) => `<span class="clip"><span class="rise" style="--i:${i}"${ink(t, copy)}</span></span>`;
    const [first, ...others] = words, rest = others.join(' ');
    const one = pull ? `${lift(first.slice(0, pull.at), 0)}<span class="slot"></span><span class="shift">${lift(first.slice(pull.at + 1), 1)}</span>` : lift(first, 0);
    const two = pull ? `<span class="clip roll"><span class="rise" style="--i:2"><span class="roll-a"${ink(rest, copy)}</span><span class="roll-b" lang="${pull.secondLang}"></span></span></span>` : lift(rest, 2);
    return `<span class="word">${one}</span>${rest ? `<span class="word word-2">${two}</span>` : ''}`;
  };

  const colours = Object.entries(g.colours).map(([k, c]) => `[data-look="${k}"]{--field:${c.field};--ink:${c.ink};--step:${c.step};--act:${c.act};--act-ink:${c.actInk};--hot:${c.hot || c.ink};--hot-ink:${c.hotInk || c.field};--liquid:${c.liquid};--glass:${c.glass};--menu:${near(c.field, g.colours.foot.field) ? raised(g.colours.foot.field) : g.colours.foot.field}}`).join('\n');
  const dot = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="${g.colours.bar.field}"/><text x="16" y="23.2" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="20" fill="${g.colours.bar.ink}">${esc(g.hero.pull?.letter || g.name[0])}</text></svg>`);

  const creditGroups = Object.values(Object.entries(credits).reduce((a, [f, c]) => { const k = c.by + c.licence + c.changes; (a[k] ||= { by: c.by, licence: c.licence, changes: c.changes || 'Cropped and resized, nothing else changed', items: new Map() }).items.set(c.page, c.title); return a; }, {}));
  const licence = (name) => { const [, kind, version] = name.match(/^CC (BY(?:-SA)?) (\d\.\d)$/) || []; const to = kind ? `https://creativecommons.org/licenses/${kind.toLowerCase()}/${version}/` : name === 'CC0' && 'https://creativecommons.org/publicdomain/zero/1.0/'; return to ? `<a href="${to}" rel="noopener license">${esc(name)}</a>` : esc(name); };

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(g.name)} fan page</title>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="description" content="${esc(g.description)}">
<meta property="og:title" content="${esc(g.name)} fan page">
<meta property="og:description" content="${esc(g.description)}">
<meta property="og:type" content="website">
<meta name="theme-color" content="${g.colours.hero.field}">
<link rel="icon" href="data:image/svg+xml,${dot}">
<script>document.documentElement.classList.add('js')</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" href="${base}fonts/gasoek-one-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Epilogue:wght@400;500&family=Gasoek+One&display=swap">
<link rel="stylesheet" href="${base}app.css">
<style>
:root{--first:${g.colours.hero.field};--menu:${g.colours.foot.field};--menu-ink:${g.colours.foot.ink};--mark:${g.colours.bar.field};--mark-ink:${g.colours.bar.ink}}
${colours}
</style>
</head>
<body>
<a class="skip" href="#members">Skip to the members</a>
<header class="head" data-look="hero">
  <button type="button" class="mark" data-groups data-menu-label="Groups on this site"><span>${esc(g.short || g.name)}</span>${icon.down}</button>
  <nav class="links" aria-label="On this page">${links.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join('')}</nav>
  <div class="tools">
    <form class="search" role="search" action="#" autocomplete="off">
      <div class="search-box">
        <button type="button" class="search-icon" aria-label="Open search" aria-expanded="false">${icon.search}</button>
        <input type="search" name="q" tabindex="-1" placeholder="Song, city, name" aria-label="Search this page" role="combobox" aria-expanded="false" aria-controls="search-list" aria-autocomplete="list" autocapitalize="off" spellcheck="false">
        <button type="button" class="search-shut" aria-label="Close search" tabindex="-1">${icon.shut}</button>
      </div>
      <div class="search-list" id="search-list" role="listbox" aria-label="Results"></div>
      <span class="search-say sr" role="status"></span>
    </form>
    ${g.music ? '<button type="button" class="heart loved" data-loved data-menu-label="Records you love" aria-label="Records you love: none yet"><svg aria-hidden="true"></svg><span class="loved-count" aria-hidden="true">0</span></button>' : ''}
    <button type="button" class="more" data-more data-menu-label="Sections of this page">Menu</button>
  </div>
</header>
<main>

<section class="hero ${shape}" id="top" style="--em:${g.hero.em || wide(words.join(' '))};--em2:${g.hero.emStacked || Math.max(...words.map(wide))};--split:${g.hero.split || 50}">
  <div class="hero-top" data-look="hero">
    <h1 class="mast mast-top"><span class="sr">${esc(g.name)}, an unofficial fan page</span><span class="mast-in" aria-hidden="true">${mast()}</span><span class="mast-in" aria-hidden="true">${mast(true)}</span></h1>
  </div>
  <div class="hero-photo">
    ${g.hero.photos.map((p) => `<img src="${pic(p.file)}" srcset="${pic(`${p.file}-s`)} 900w, ${pic(p.file)} 1600w" sizes="${g.hero.photos.length > 1 ? '(min-width: 700px) 50vw, 100vw' : '100vw'}" width="${p.w}" height="${p.h}" alt="${esc(p.alt)}" fetchpriority="high" draggable="false"${p.y ? ` style="--y:${p.y}%"` : ''}>`).join('\n    ')}
  </div>
  ${pull ? `<div class="mast mast-hold" data-look="bar"><span class="mast-in"><span class="word"><span class="ghost" aria-hidden="true">${esc(words[0].slice(0, pull.at))}</span><button type="button" class="ball" aria-pressed="false" aria-label="${esc(pull.out)}"><span class="ball-letter" aria-hidden="true">${esc(pull.letter)}</span></button></span></span></div>` : ''}
  <div class="hero-bar" data-look="bar">
    <p class="lead hero-say"><span class="say-a">${esc(g.hero.say)}</span>${pull ? `<span class="say-b" aria-hidden="true">${esc(g.hero.sayAfter)}</span>` : ''}</p>
    <div class="hero-act">${g.hero.actions.map((a, i) => magnet(a.label, a.to, i ? 'btn-soft' : '')).join('')}</div>
    <span class="sr" role="status" data-hero-said></span>
  </div>
</section>

<section class="field" id="members" data-look="members" aria-labelledby="members-title">
  <div class="top">${title(g.members.title, 'members')}<p class="lead" data-rise>${esc(g.members.say)}</p></div>
  <div class="unit-bar" data-rise>${g.members.units.length ? pill('unit', 'Show a team', [{ ...g.members.all, id: 'all' }, ...g.members.units]) : ''}<div class="unit-notes" aria-live="polite">${[{ ...g.members.all, id: 'all' }, ...g.members.units].map((u, i) => `<p class="unit-note${i ? '' : ' is-on'}" data-id="${u.id}">${esc(u.note)}</p>`).join('')}</div></div>
${group ? `  <div class="crew" data-rise><div class="crew-in" role="group" aria-label="The members, from left to right" style="--w:${crew.w};--h:${crew.h};--wide:${group.wide};--rows:${group.rows.length}">
    <img class="crew-all" src="${pic(g.members.photo.file)}"${crew.w > 2560 ? ` srcset="${pic(`${g.members.photo.file}-s`)} 2560w, ${pic(g.members.photo.file)} ${crew.w}w" sizes="(max-width: 759px) ${Math.ceil(group.near * 100)}vw, 100vw"` : ''} width="${crew.w}" height="${crew.h}" alt="${esc(g.members.photo.alt)}" loading="lazy" draggable="false">
    ${group.rows.map((_, k) => `<span class="crew-bar" style="--row:${k}"></span>`).join('')}
${group.all.map((p) => `    <button type="button" class="crew-one" data-id="${p.id}" aria-pressed="${p.id === g.members.list[0].id}" style="${group.css(p)}"><span class="crew-name"><span>${esc(member[p.id].name)}</span></span></button>`).join('\n')}
  </div></div>` : `  <div class="frieze" role="group" aria-label="The members" style="--n:${count};--across:${count === 5 || count === 6 || count === 9 ? 3 : 4}" data-rise>
${g.members.list.map((m, i) => `    <button type="button" class="strip" data-id="${m.id}" aria-pressed="${i ? 'false' : 'true'}" style="--focus:${m.focus}"><span class="strip-pic"><img src="${pic(`line-${m.id}`)}" width="960" height="1200" alt="" loading="lazy" draggable="false"></span><span class="strip-name"><span>${esc(m.name)}</span></span></button>`).join('\n')}
  </div>`}
  <div class="who">
    <div class="who-stack">
${g.members.list.map((m, i) => `      <article class="who-one${i ? '' : ' is-on'}" data-id="${m.id}">
        <div><h3>${esc(m.name)} <span lang="ko">${esc(m.korean)}</span></h3><p>${esc(m.does)}</p></div>
        <div><p>${esc(m.fact)}</p><p class="small">Born ${esc(m.born)}, from ${esc(m.from)}.${m.extra ? ` ${esc(m.extra)}` : ''}</p></div>
      </article>`).join('\n')}
    </div>
    <div class="who-hold"><button type="button" class="hold" data-hold><span class="hold-label">Hold to make ${esc(g.members.list[0].name)} your bias</span><span class="hold-over" aria-hidden="true"><span class="hold-label">Hold to make ${esc(g.members.list[0].name)} your bias</span></span></button><span class="sr" role="status" data-bias-said></span></div>
  </div>
</section>

${g.music ? `<section class="field" id="music" data-look="music" aria-labelledby="music-title">
  <div class="top top-wide">${title(g.music.title, 'music')}</div>
  <div class="music">
    <div class="music-side">
      <p class="lead" data-rise>${esc(g.music.say)}</p>
      <div class="vessel" data-rise><div class="vessel-heart" aria-hidden="true"><svg></svg></div><p class="vessel-count"><strong data-loved-n>0</strong> of <span data-loved-of>${releases.filter((r) => !r.extra).length}</span> loved</p></div>
      ${releases.some((r) => r.extra) ? `<div data-rise>${toggle(g.music.extra, 'data-extra')}</div>` : ''}
      ${g.music.next ? `<p data-rise data-next-release>${esc(g.music.next.before)}</p>` : ''}
      ${g.music.note ? `<p class="small" data-rise>${esc(g.music.note)}</p>` : ''}
    </div>
    <ol class="rows${releases.some((r) => r.top) ? '' : ' is-plain'}">
${releases.map((r) => `      <li class="row${r.top ? ' is-top' : ''}${r.extra ? ' is-extra' : ''}" id="release-${r.id}" data-id="${r.id}">
        <span class="row-top">${r.top ? `<span aria-hidden="true">${esc(g.music.top)}</span><span class="sr">${esc(g.music.topLong)}</span>` : ''}</span>
        <div class="row-name"><h3>${whole(r.title)}</h3><p class="small">${esc(r.kind)}${r.lead === r.title ? '' : `, led by “${esc(r.lead)}”`}</p></div>
        <time class="row-date small" datetime="${r.date}">${shortDate(r.date)}</time>
        <button type="button" class="listen" data-listen="${esc(r.title)}" data-menu-label="Listen to ${esc(r.title)}" aria-label="Listen to ${esc(r.title)}"><span>Listen</span>${icon.play}</button>
        <button type="button" class="heart" data-love="${r.id}" aria-pressed="false" aria-label="Love ${esc(r.title)}"><svg aria-hidden="true"></svg></button>
      </li>`).join('\n')}
    </ol>
  </div>
</section>
` : ''}
${g.cards ? `<section class="field" id="cards" data-look="cards" aria-labelledby="cards-title">
  <div class="top top-wide">${title(g.cards.title, 'cards')}</div>
  <div class="pull">
    <div class="pull-side">
      <p class="lead" data-rise>${esc(g.cards.say)}</p>
      <div data-rise><button type="button" class="btn magnet" data-pull><span class="btn-label">${esc(g.cards.button)}</span></button></div>
      <p class="pull-count" data-rise><strong data-have>${g.cards.first.length}</strong> of ${cards.length} <span data-full>in your binder</span></p>
      <span class="sr" role="status" data-pull-said></span>
    </div>
    <div class="table">
${g.cards.first.map((id, i) => { const c = cards.find((x) => x.id === id); return `      <figure class="pc" data-slot="${i}"><div class="sk"><div class="sk-bones"><i></i><i></i><i></i></div><img class="sk-body" src="${pic(`card-${id}`)}" width="704" height="1088" alt="${esc(c.name)}, ${c.when}" loading="lazy" draggable="false"><div class="sk-light"></div></div><figcaption><span class="pc-name">${esc(c.name)}</span><span class="pc-when small">${c.label}</span></figcaption></figure>`; }).join('\n')}
    </div>
  </div>
  <ol class="binder" aria-label="Your binder" style="--n:${Math.min(cards.length, 24)}">
${cards.map((c) => `    <li class="pocket" data-card="${c.id}"><img src="${pic(`card-${c.id}-s`)}" width="132" height="204" alt="${esc(c.name)}, ${c.when}" loading="lazy"></li>`).join('\n')}
  </ol>
</section>
` : ''}
${g.tour ? `<section class="field" id="tour" data-look="tour" aria-labelledby="tour-title">
  <div class="top">${title(next ? `Next: ${next.city}` : g.tour.name, 'tour')}<p class="lead" data-rise data-next-say>${next ? `${esc(g.tour.name)} plays ${esc(next.venue)} on ${next.on}. After that there are ${shows.filter((d) => d > next.dates.at(-1)).length} more shows, ending in ${esc(stops.at(-1).city)} on ${stops.at(-1).on}.` : ''}</p></div>
  ${g.tour.photo ? `<figure class="stage"><div class="stage-pic"><img src="${pic(g.tour.photo.file)}" srcset="${pic(`${g.tour.photo.file}-s`)} 1000w, ${pic(g.tour.photo.file)} 2000w" sizes="100vw" width="${g.tour.photo.w}" height="${g.tour.photo.h}" alt="${esc(g.tour.photo.alt)}" loading="lazy"></div><figcaption class="small">${g.tour.photo.caption.map((c) => `<span>${esc(c)}</span>`).join('')}</figcaption></figure>` : ''}
  <div class="tour-tools" data-rise>${g.tour.regions.length ? pill('region', 'Point out a region', [{ ...g.tour.all, id: 'all' }, ...g.tour.regions]) : ''}${toggle(g.tour.played, 'data-played')}</div>
  <ol class="wall">
${stops.map((s) => `    <li class="stop${s.dates.at(-1) < g.checked ? ' is-played' : ''}" id="stop-${s.id}" data-id="${s.id}"${s.region ? ` data-region="${s.region}"` : ''}><h3>${esc(s.city)}</h3><p>${s.when}</p><p class="small">${esc(s.venue)}</p></li>`).join('\n')}
  </ol>
  <p class="tour-note" data-rise>${esc(g.tour.note)}</p>
</section>
` : ''}
<section class="field" id="stay-card" data-look="stay" aria-labelledby="stay-card-title">
  <div class="top top-wide">${title(g.stay.title, 'stay-card')}</div>
  <div class="maker">
    <form class="maker-form" action="#">
      <p class="lead" data-rise>${esc(g.stay.say)}</p>
      <div class="ask-row" data-rise>
        <label class="ask"><span>Your name</span><input type="text" name="name" maxlength="18" autocomplete="nickname" spellcheck="false" placeholder="Type it here"></label>
        <label class="ask"><span>${esc(g.stay.since)}</span><select name="since">${g.stay.years.map((y) => `<option${y === g.stay.years[2] ? ' selected' : ''}>${y}</option>`).join('')}</select></label>
      </div>
      <fieldset class="faces" style="--n:${Math.max(count, 6)};--half:${count > 5 ? Math.ceil(count / 2) : count}" data-rise><legend>Your bias</legend><div>${g.members.list.map((m, i) => `<label title="${esc(m.name)}"><input type="radio" name="bias" value="${m.id}"${i ? '' : ' checked'}><img src="${pic(small(m.id))}" width="132" height="204" alt="${esc(m.name)}" loading="lazy"></label>`).join('')}</div></fieldset>
      <div class="save" data-rise><button type="button" class="prog" data-save><span class="prog-track"></span><span class="prog-face"></span><span class="prog-label">${esc(g.stay.button)}</span></button><span class="sr prog-say" role="status"></span></div>
      <p class="small" data-rise>${esc(g.stay.note)}</p>
    </form>
    <div class="maker-card" data-rise><canvas width="1200" height="756" role="img" aria-label="Your ${esc(g.stay.fan)} card"></canvas><img class="maker-done" alt="Your ${esc(g.stay.fan)} card, saved as a picture" width="1200" height="756" hidden></div>
  </div>
</section>

<section class="field" id="new-here" data-look="words" aria-labelledby="new-here-title">
  <div class="words">
    <div class="words-side">${title(g.words.title, 'new-here')}<p class="lead" data-rise>${esc(g.words.say)}</p>${g.words.photo ? `
      <figure class="words-pic" data-rise><img src="${pic(g.words.photo.file)}" srcset="${pic(`${g.words.photo.file}-s`)} 900w, ${pic(g.words.photo.file)} 1600w" sizes="(min-width: 1000px) 50vw, 100vw" width="${g.words.photo.w}" height="${g.words.photo.h}" alt="${esc(g.words.photo.alt)}" loading="lazy"><figcaption class="small">${esc(g.words.photo.caption)}</figcaption></figure>` : ''}</div>
    <div class="words-list">
${g.words.list.map((w, i) => `      <details name="words" id="word-${w.id}" data-rise${i ? '' : ' open'}><summary><span>${esc(w.q)}</span><i aria-hidden="true"></i></summary><p>${esc(w.a)}</p></details>`).join('\n')}
    </div>
  </div>
</section>
</main>

<footer class="field foot" id="foot" data-look="foot">
  <h2 class="blocks"><span class="sr">${esc(g.foot.title)}</span><span class="blocks-in" style="--n:${Math.max(4, g.foot.build.length)}" aria-hidden="true">${[...g.foot.build].map((c, i) => `<span class="block" style="--c:${[g.stripes[2], g.stripes[3], g.stripes[1], g.stripes[0]][i % 4]};--h:${[100, 76, 90, 82][i % 4]};--i:${i}"><b>${esc(c)}</b></span>`).join('')}</span></h2>
  <div class="foot-row">
    <p class="foot-say" data-rise>${esc(g.foot.title)}</p>
    <nav data-rise aria-label="Sections"><p>On this page</p><ul>${links.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join('')}</ul></nav>
    <nav data-rise aria-label="Official links"><p>The real thing</p><ul>${g.foot.official.map((l) => `<li><a href="${l.to}" rel="noopener">${esc(l.label)}</a></li>`).join('')}</ul></nav>
    <div class="foot-end" data-rise><p>${esc(g.foot.legal)}</p>${magnet('Back to the top', '#top')}</div>
  </div>
  <details class="credits"><summary><span>Photo credits and sources</span><i aria-hidden="true"></i></summary>
    <div class="credits-in">
${creditGroups.map((c) => `      <p><strong>${esc(c.by)}</strong>, ${licence(c.licence)}${[...c.items.keys()].every((to) => to.includes('commons.wikimedia.org')) ? ', via Wikimedia Commons' : ''}. ${esc(c.changes)}: ${[...c.items].map(([to, t]) => `<a href="${esc(to)}" rel="noopener">${esc(t)}</a>`).join('; ')}.</p>`).join('\n')}
      <p><strong>Facts</strong>, checked on ${dates([g.checked], true)}: ${g.foot.sources.map((s) => `<a href="${s.to}" rel="noopener">${esc(s.label)}</a>`).join(', ')}.</p>
    </div>
  </details>
</footer>
<script type="application/json" id="group">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<script src="${base}app.js"></script>
</body>
</html>
`;
}
