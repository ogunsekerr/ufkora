/* Siteyi ve api/ işlevlerini bu bilgisayarda açar: DATABASE_URL=postgres://... node scripts/yerel-sunucu.mjs [kapı]
   Yalnız deneme içindir; yayında bu işi Vercel yapar. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = fileURLToPath(new URL('..', import.meta.url)), KAPI = Number(process.argv[2]) || 4173;
const TUR = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };

createServer(async (q, s) => {
  const yol = decodeURIComponent(new URL(q.url, 'http://yerel').pathname);
  try {
    const api = yol.match(/^\/api\/([a-z]+)$/);
    if (api) {
      const parca = [];
      for await (const p of q) parca.push(p);
      const is = (await import(`../api/${api[1]}.mjs`))[q.method];
      if (!is) { s.writeHead(405).end(); return; }
      const c = await is(new Request(`http://${q.headers.host}${q.url}`, { method: q.method, headers: q.headers, body: parca.length ? Buffer.concat(parca) : undefined }));
      s.writeHead(c.status, Object.fromEntries(c.headers)).end(Buffer.from(await c.arrayBuffer()));
      return;
    }
    const dosya = normalize(join(KOK, yol.endsWith('/') ? `${yol}index.html` : yol));
    if (!dosya.startsWith(KOK) || /node_modules|\/\./.test(dosya.slice(KOK.length - 1))) throw new Error('yok');
    const icerik = await readFile(dosya);
    s.writeHead(200, { 'Content-Type': TUR[extname(dosya)] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(icerik);
  } catch (e) { s.writeHead(e.code === 'ENOENT' || e.message === 'yok' ? 404 : 500).end('Bulunamadı'); }
}).listen(KAPI, '127.0.0.1', () => console.log(`http://localhost:${KAPI}`));
