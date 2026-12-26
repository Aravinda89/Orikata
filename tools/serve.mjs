// Small web server for development: npm run serve, then open http://localhost:8100
// JavaScript modules do not load from file:// addresses, so the page has to be served.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png' };

/** Serve the project on a port (0 = any free one); resolves to { url, close }. */
export function serve(port = 0) {
  const server = http.createServer((req, res) => {
    let file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname)); if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    const rel = path.relative(ROOT, file); if (rel.startsWith('..') || path.isAbsolute(rel) || /(^|[\\/])\./.test(rel) || !fs.existsSync(file)) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(file).pipe(res);
  });
  return new Promise((ok, fail) => { server.on('error', fail); server.listen(port, '127.0.0.1', () => ok({ url: `http://localhost:${server.address().port}/`, close: () => server.close() })); });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { const { url } = await serve(Number(process.env.PORT) || 8100); console.log(`Open ${url}`); }
