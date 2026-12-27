// Development server: serves the repository root, so pages can use root paths
// such as /assets/feather-icons.svg, and rebuilds when sources change.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { watch } from 'node:fs';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.env.PORT) || 8000;
const host = process.env.HOST || '127.0.0.1';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.zip': 'application/zip',
  '.txt': 'text/plain; charset=utf-8'
};

async function resolve(urlPath) {
  const file = path.join(root, path.normalize(decodeURIComponent(urlPath)));
  if (!file.startsWith(root)) return null;
  const info = await stat(file).catch(() => null);
  if (info?.isDirectory()) return resolve(path.posix.join(urlPath, 'index.html'));
  return info?.isFile() ? file : null;
}

createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  if (pathname === '/') {
    response.writeHead(302, { location: '/examples/' }).end();
    return;
  }
  const file = await resolve(pathname).catch(() => null);
  if (!file) {
    response.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
    return;
  }
  response.writeHead(200, {
    'content-type': types[path.extname(file)] || 'application/octet-stream',
    'cache-control': 'no-store'
  });
  response.end(await readFile(file));
}).listen(port, host, () => {
  console.log(`Serving ${root} at http://${host}:${port}/`);
});

// Rebuild after source edits. The build writes into dist/ and examples/, so only
// watch the inputs to avoid rebuilding on its own output.
let timer;
let building = false;
function rebuild() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (building) return rebuild();
    building = true;
    spawn(process.execPath, ['scripts/build.mjs'], { cwd: root, stdio: 'inherit' })
      .on('exit', code => {
        building = false;
        console.log(code === 0 ? 'Rebuilt.' : `Build failed (exit ${code}).`);
      });
  }, 100);
}
for (const input of ['src', 'themes', 'js', 'scripts/starter.html', 'scripts/icons.mjs', 'assets/feather-icons.svg', 'examples/parts', 'examples/guide.template.html', 'scripts/build.mjs', 'scripts/css-bundles.mjs', 'scripts/grid-guide.mjs', 'examples/film.html', 'examples/film.mjs', 'examples/film-data.mjs', 'examples/film-flow.mjs', 'examples/film.css']) {
  watch(path.join(root, input), { recursive: true }, rebuild);
}
