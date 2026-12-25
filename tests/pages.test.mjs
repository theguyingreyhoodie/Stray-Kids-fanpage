// Checks the built pages: nothing missing, nothing pointing nowhere, and a group can leave sections out. npm test
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { build } from '../build.mjs';
import groups from '../groups/index.mjs';
import { dates, slug, template } from '../src/template.mjs';

const root = path.join(import.meta.dirname, '..'), { out } = await build();
const all = (html, re) => [...html.matchAll(re)].map((m) => m[1]);
const creditsOf = (g) => JSON.parse(fs.readFileSync(path.join(root, 'groups', g.slug, 'credits.json'), 'utf8'));

function sound(html, folder) {
  assert.doesNotMatch(html, /undefined|\[object Object\]|NaN/);
  const ids = all(html, /\sid="([^"]+)"/g);
  assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), [], 'the same id twice');
  for (const to of all(html, /href="#([^"]+)"/g)) assert.ok(ids.includes(to), `a link goes to #${to}, which is not on the page`);
  for (const to of all(html, /aria-(?:controls|labelledby)="([^"]+)"/g)) assert.ok(ids.includes(to), `aria points to #${to}, which is not on the page`);
  assert.equal(all(html, /<(h1)[\s>]/g).length, 1);
  for (const img of html.match(/<img [^>]+>/g)) { assert.match(img, /\salt="/); assert.match(img, /\swidth="\d+"/); assert.match(img, /\sheight="\d+"/); }
  if (!folder) return;
  const files = [...all(html, /\ssrc="([^"]+)"/g), ...all(html, /srcset="([^"]+)"/g).flatMap((s) => s.split(',').map((x) => x.trim().split(' ')[0])), ...all(html, /rel="(?:stylesheet|preload)" href="([^"]+)"/g)];
  for (const f of files) if (!/^https?:/.test(f)) assert.ok(fs.existsSync(path.join(folder, f)), `${f} is missing`);
}

test('the styles only ask for files that are there', () => {
  const css = fs.readFileSync(path.join(out, 'app.css'), 'utf8'), asked = all(css, /url\((?!"?data:)"?([^)"]+)"?\)/g);
  assert.ok(asked.length);
  for (const f of asked) assert.ok(fs.existsSync(path.join(out, f)), `${f} is missing`);
});

groups.forEach((g, i) => {
  const folder = i ? path.join(out, g.slug) : out, html = fs.readFileSync(path.join(folder, 'index.html'), 'utf8');

  test(`${g.name}: the page is sound`, () => sound(html, folder));

  test(`${g.name}: everything in the data is on the page`, () => {
    for (const m of g.members.list) assert.ok(html.includes(`class="${g.members.photo ? 'crew-one' : 'strip'}" data-id="${m.id}"`), m.name);
    // The bias sticker: above its owner's face, and clearly nearer to it than to anybody else's.
    const heads = [...html.matchAll(/class="crew-one" data-id="([^"]+)"[^>]*style="([^"]+)"/g)].map(([, id, css]) => ({ id, ...Object.fromEntries(css.split(';').map((x) => x.slice(2).split(':')).map(([k, v]) => [k, +v])) }));
    for (const p of heads) {
      const far = (q) => Math.hypot(q.hx - p.sx, q.hy - p.sy);
      assert.ok(p.sy > 0 && p.sy < p.hy - (p.hy - p.y) * 0.4, `the sticker would cover the eyes of ${p.id}`);
      for (const q of heads) assert.ok(q === p || far(p) * 1.4 < far(q), `the sticker of ${p.id} looks like it belongs to ${q.id}`);
    }
    for (const r of g.music?.list || []) assert.ok(html.includes(`id="release-${slug(r.title)}"`), r.title);
    assert.equal(all(html, /class="(stop)[ "]/g).length, g.tour?.stops.length ?? 0);
    assert.equal(all(html, /class="(pocket)"/g).length, g.cards?.list.length ?? 0);
    for (const w of g.words.list) assert.ok(html.includes(`id="word-${w.id}"`), w.q);
    assert.match(html, /unofficial fan page/);
    for (const c of Object.values(creditsOf(g))) assert.ok(html.includes(c.page.replace(/&/g, '&amp;')), `the page does not credit ${c.title}`);
  });

  test(`${g.name}: search only suggests things it can find`, () => {
    const data = JSON.parse(html.match(/<script type="application\/json" id="group">(.+?)<\/script>/s)[1]);
    assert.ok(data.hints.length);
    for (const h of data.hints) assert.ok(data.index.some((x) => x.title === h), `“${h}” is suggested but is not on the page`);
  });

  test(`${g.name}: without a group photo the members stand in a row`, () => {
    const row = template({ ...g, members: { ...g.members, photo: undefined } }, { groups, base: '', credits: creditsOf(g) });
    sound(row, out);
    assert.equal(all(row, /class="(strip)"/g).length, g.members.list.length);
    assert.ok(!row.includes('class="crew'));
  });

  test(`${g.name}: a group without records, cards or a tour still makes a page`, () => {
    const { music, cards, tour, ...rest } = g, small = template({ ...rest, hero: { ...g.hero, pull: undefined, actions: [{ label: 'Pick your bias', to: '#members' }] }, words: { ...g.words, photo: undefined } }, { groups, base: '', credits: creditsOf(g) });
    sound(small, out);
    for (const id of ['music', 'cards', 'tour']) assert.ok(!small.includes(`id="${id}"`) && !small.includes(`href="#${id}"`), id);
  });
});

test('dates read the way people say them', () => {
  assert.equal(dates(['2027-01-01', '2027-01-02'], true), '1 and 2 January 2027');
  assert.equal(dates(['2026-07-25', '2026-07-26', '2026-07-29', '2026-08-01', '2026-08-02']), '25, 26 and 29 July and 1 and 2 August');
  assert.equal(dates(['2027-05-16'], true), '16 May 2027');
});
