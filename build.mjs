// Builds the site into dist/. No dependencies: node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const at = (...p) => path.join(root, ...p);
const join = (dir, ext) => fs.readdirSync(at(dir)).filter((f) => f.endsWith(ext)).sort().map((f) => `/* ${dir}/${f} */\n${fs.readFileSync(at(dir, f), 'utf8')}`).join('\n');

export async function build() {
  const fresh = `?v=${Date.now()}`;                           // so that a running dev server sees edits
  const list = fs.readFileSync(at('groups/index.mjs'), 'utf8').match(/\.\/([\w-]+)\/group\.mjs/g).map((m) => m.split('/')[1]);
  const groups = await Promise.all(list.map(async (s) => (await import(pathToFileURL(at('groups', s, 'group.mjs')) + fresh)).default));
  const { template } = await import(pathToFileURL(at('src/template.mjs')) + fresh);
  const out = at('dist');
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  fs.cpSync(at('src/fonts'), path.join(out, 'fonts'), { recursive: true });
  fs.writeFileSync(path.join(out, 'app.css'), join('src/css', '.css'));
  fs.writeFileSync(path.join(out, 'app.js'), `${join('src/kit', '.js')}\n${join('src/page', '.js')}`);
  groups.forEach((g, i) => {
    const dir = i ? path.join(out, g.slug) : out, photos = at('groups', g.slug, 'photos');
    const read = (f) => JSON.parse(fs.readFileSync(at('groups', g.slug, f), 'utf8')), credits = read('credits.json');
    const uncredited = fs.readdirSync(photos).filter((f) => !f.endsWith('-s.webp') && !credits[f]);
    if (uncredited.length) throw new Error(`${g.name}: no credit for ${uncredited.join(', ')} in credits.json`);
    fs.mkdirSync(dir, { recursive: true });
    fs.cpSync(photos, path.join(out, 'photos', g.slug), { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), template(g, { groups, base: i ? '../' : '', credits, crew: g.members.photo && read(`${g.members.photo.file}.json`) }));
    // The fan card is drawn on a canvas. A page opened straight from disk may not read its own photos
    // back out of a canvas, so the portraits also travel as text, loaded only when the card is near.
    const faces = Object.fromEntries(g.members.list.map((m) => [m.id, `data:image/webp;base64,${fs.readFileSync(path.join(photos, `line-${m.id}.webp`)).toString('base64')}`]));
    fs.writeFileSync(path.join(out, 'photos', g.slug, 'portraits.js'), `window.PORTRAITS=${JSON.stringify(faces)};`);
  });
  return { out, groups: groups.map((g) => g.name) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const t = Date.now(), r = await build();
  console.log(`Built ${r.groups.join(', ')} into dist/ in ${Date.now() - t} ms. Open dist/index.html.`);
}
