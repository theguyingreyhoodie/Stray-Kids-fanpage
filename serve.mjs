// A small server for working on the site. It builds, serves dist/, and when a file changes it builds again
// and reloads the page. npm run dev, or PORT=5000 npm run dev.
// To try it on a phone on the same wifi: HOST=0.0.0.0 npm run dev, then open http://<this computer's address>:4321
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { build } from './build.mjs';

const root = import.meta.dirname, dist = path.join(root, 'dist');
const port = Number(process.env.PORT) || 4321, host = process.env.HOST || '127.0.0.1';
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
const RELOAD = '<script>new EventSource("/__reload").onmessage = () => location.reload()</script>';   // only added here, never to dist/
const pages = new Set();

function answer(req, res) {
  let name;
  try { name = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
  if (name === '/__reload') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' });
    res.write('\n');
    pages.add(res);
    req.on('close', () => pages.delete(res));
    return;
  }
  let file = path.join(dist, name);
  if (file !== dist && !file.startsWith(dist + path.sep)) { res.writeHead(403).end(); return; }
  if (fs.statSync(file, { throwIfNoEntry: false })?.isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) { res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found'); return; }
  const type = TYPES[path.extname(file)] || 'application/octet-stream';
  let body = fs.readFileSync(file);
  if (type.startsWith('text/html')) body = body.toString().replace('</body>', `${RELOAD}</body>`);
  res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' }).end(body);
}

let timer = 0;
async function again() {
  try { await build(); console.log('Built again'); for (const page of pages) page.write('data: go\n\n'); } catch (e) { console.error(`Not built: ${e.message}`); }
}

await build();
for (const folder of ['src', 'groups']) fs.watch(path.join(root, folder), { recursive: true }, () => { clearTimeout(timer); timer = setTimeout(again, 80); });
http.createServer(answer).listen(port, host, () => console.log(`http://${host === '0.0.0.0' ? 'localhost' : host}:${port}`));
