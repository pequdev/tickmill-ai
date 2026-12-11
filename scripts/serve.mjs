// scripts/serve.mjs: a static server for the two consumers. /remote/* is the remote's dist/, everything else the
// shell's dist-shell/. `node scripts/serve.mjs [port]`; `serve()` for the consumer test.
import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};
const MOUNTS = [
  ['/remote/', 'dist'],
  ['/', 'dist-shell'],
];

function locate(pathname) {
  for (const [prefix, dir] of MOUNTS) {
    if (!pathname.startsWith(prefix)) continue;
    const base = join(ROOT, dir);
    const file = normalize(join(base, decodeURIComponent(pathname.slice(prefix.length)) || 'index.html'));
    if (!file.startsWith(base)) return null;
    try {
      return statSync(file).isFile() ? file : null;
    } catch {
      return null;
    }
  }
  return null;
}

export function serve(port = 3021) {
  const server = createServer((req, res) => {
    const file = locate(new URL(req.url ?? '/', 'http://x').pathname);
    if (!file) {
      res.writeHead(404, { 'content-type': 'text/plain' }).end('not found');
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    createReadStream(file).pipe(res);
  });
  return new Promise((done) => server.listen(port, '127.0.0.1', () => done(server)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2] ?? 3021);
  await serve(port);
  console.log(`consumers on http://127.0.0.1:${port}/ (React 19 shell) and /plain.html (plain host)`);
}
