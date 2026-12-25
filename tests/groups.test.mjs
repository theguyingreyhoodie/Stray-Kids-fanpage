// Checks every group's data file, so a typo is caught here and not by a fan. npm test
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import groups from '../groups/index.mjs';
import { template } from '../src/template.mjs';

const root = path.join(import.meta.dirname, '..');
const real = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && new Date(`${d}T00:00:00Z`).toISOString().slice(0, 10) === d;
const twice = (list) => list.filter((x, i) => list.indexOf(x) !== i);

const light = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

test('every group has its own address', () => assert.deepEqual(twice(groups.map((g) => g.slug)), []));

for (const g of groups) {
  const dir = path.join(root, 'groups', g.slug), photos = path.join(dir, 'photos'), credits = JSON.parse(fs.readFileSync(path.join(dir, 'credits.json'), 'utf8'));
  const has = (f) => fs.existsSync(path.join(photos, `${f}.webp`));
  const members = g.members.list.map((m) => m.id);

  test(`${g.name}: members and teams`, () => {
    assert.deepEqual(twice(members), []);
    for (const m of g.members.list) {
      assert.ok(m.name && m.does && m.born && m.from && m.fact, `${m.id} is missing something`);
      assert.ok(m.focus >= 0 && m.focus <= 1, `${m.id}: focus is where the face is, from 0 (left) to 1 (right)`);
      assert.ok(has(`line-${m.id}`), `no portrait line-${m.id}.webp`);
    }
    for (const u of g.members.units) for (const id of u.who) assert.ok(members.includes(id), `${u.label} lists ${id}, who is not a member`);
  });

  if (g.members.photo) test(`${g.name}: everyone is cut out of the group photo`, () => {
    const { file, alt } = g.members.photo, { w, h, people } = JSON.parse(fs.readFileSync(path.join(dir, `${file}.json`), 'utf8')), row = Object.keys(people);
    assert.ok(has(file), `no ${file}.webp`);
    assert.deepEqual([...row].sort(), [...members].sort());
    const { hot, act, ink } = g.colours.members;
    assert.ok(hot, 'the members colours need a `hot`: the outline of whoever you point at');
    for (const other of [act, ink]) assert.ok(contrast(hot, other) >= 1.6, `you can hardly tell pointing at a member (${hot}) from ${other === act ? 'having picked one' : 'doing nothing'} (${other})`);
    assert.ok(w >= 2500, `the group photo is ${w} pixels wide and would look soft on a sharp screen`);
    assert.ok(w <= 2560 || has(`${file}-s`), `${file}-s.webp, 2560 pixels wide, is missing`);
    for (const [id, { head: [x, y], shape }] of Object.entries(people)) {
      assert.ok(x > 0 && x < w && y > 0 && y < h && shape.length, `${id} has no head or no outline`);
      for (const ring of shape) assert.ok(ring.length >= 6 && ring.length % 2 === 0 && ring.every(Number.isFinite), `${id}: a broken outline`);
    }
    const heads = row.map((id) => people[id].head[0]), named = row.map((id) => alt.lastIndexOf(g.members.list.find((m) => m.id === id).name));
    assert.deepEqual(heads, [...heads].sort((a, b) => a - b), 'not in order, from left to right');
    assert.ok(named[0] >= 0 && named.every((at, i) => !i || at > named[i - 1]), 'the alt text should name everyone from left to right');
  });

  test(`${g.name}: the headline`, () => {
    for (const p of g.hero.photos) assert.ok(has(p.file) && has(`${p.file}-s`) && p.alt, `${p.file} needs a large and a small (-s) version and an alt text`);
    if (g.hero.pull) assert.equal(g.hero.words[0][g.hero.pull.at], g.hero.pull.letter);
    for (const a of g.hero.actions) assert.match(a.to, /^#/);
  });

  if (g.music) test(`${g.name}: records are real dates, newest first`, () => {
    for (const r of g.music.list) assert.ok(real(r.date) && r.title && r.lead && r.kind, `${r.title}: ${r.date}`);
    const dates = g.music.list.map((r) => r.date);
    assert.deepEqual(dates, [...dates].sort().reverse());
  });

  if (g.cards) test(`${g.name}: every photocard has a member, a month, a photo and a small photo`, () => {
    assert.deepEqual(twice(g.cards.list), []);
    for (const id of g.cards.list) {
      const [, who, year, month] = id.match(/^(.+)-(\d{4})-(\d{2})$/) || [];
      assert.ok(members.includes(who) && year && month >= '01' && month <= '12', id);
      assert.ok(has(`card-${id}`) && has(`card-${id}-s`), `card-${id}.webp or its -s version is missing`);
    }
    for (const id of members) assert.ok(g.cards.list.some((c) => c.startsWith(`${id}-`)), `${id} has no card`);
    assert.equal(g.cards.first.length, 3);
    for (const id of g.cards.first) assert.ok(g.cards.list.includes(id), id);
  });

  if (g.tour) test(`${g.name}: shows are real dates, in order`, () => {
    const all = g.tour.stops.flatMap((s) => s.dates);
    for (const s of g.tour.stops) assert.ok(s.city && s.venue && s.dates.length && s.dates.every(real), JSON.stringify(s));
    if (g.tour.regions.length) for (const s of g.tour.stops) assert.ok(g.tour.regions.some((r) => r.id === s.region), `${s.city} is in no region`);
    assert.deepEqual(all, [...all].sort());
    assert.deepEqual(twice(all), []);
    if (g.tour.photo) assert.ok(has(g.tour.photo.file) && has(`${g.tour.photo.file}-s`));
  });

  test(`${g.name}: every photo is credited`, () => {
    for (const f of fs.readdirSync(photos)) { if (f.endsWith('-s.webp')) continue; const c = credits[f]; assert.ok(c?.title && c.by && c.licence && /^https:\/\//.test(c.page), f); }
    for (const f of Object.keys(credits)) assert.ok(fs.existsSync(path.join(photos, f)), `${f} is credited but is not there`);
  });

  test(`${g.name}: text can be read on every colour it sits on`, () => {
    for (const [name, c] of Object.entries(g.colours)) {
      for (const [what, a, b, least] of [['text', c.ink, c.field, 4.5], ['text on a darker step', c.ink, c.step, 4.5], ['button', c.actInk, c.act, 4.5], ['the member you point at', c.hotInk || c.field, c.hot || c.ink, 4.5], ['their outline', c.hot || c.ink, c.field, 2.4], ['a filled heart', c.liquid, c.glass, 1.8]]) {
        assert.ok(contrast(a, b) >= least, `${name}, ${what}: ${a} on ${b} is ${contrast(a, b).toFixed(2)}, needs ${least}`);
      }
    }
  });

  test(`${g.name}: menus show against every chapter they open over`, () => {
    const css = template(g, { groups, base: '', credits });
    const looks = [...css.matchAll(/\[data-look="(\w+)"\]\{--field:(#\w{6});.*?--menu:(#\w{6})\}/g)], ink = css.match(/--menu-ink:(#\w{6})/)[1];
    assert.equal(looks.length, Object.keys(g.colours).length);
    for (const [, name, field, menu] of looks) {
      assert.ok(contrast(menu, field) >= 1.35, `${name}: a ${menu} menu disappears into ${field}`);
      assert.ok(contrast(ink, menu) >= 4.5, `${name}: ${ink} cannot be read on a ${menu} menu`);
    }
  });

  test(`${g.name}: links are https`, () => { for (const l of [...g.foot.official, ...g.foot.sources]) assert.match(l.to, /^https:\/\//); });
}
