import { mkdir, readFile, writeFile } from 'node:fs/promises';

const assets = {};
for (const [path, file, mime] of [
  ['/', 'index.html', 'text/html'],
  ['/style.css', 'style.css', 'text/css'],
  ['/app.js', 'app.js', 'text/javascript'],
  ['/domain.js', 'domain.js', 'text/javascript'],
]) {
  assets[path] = [mime, await readFile(new URL('./public/' + file, import.meta.url), 'utf8')];
}

const domain = (await readFile(new URL('./src/domain.js', import.meta.url), 'utf8'))
  .replace(/^export /gm, '');
const worker = (await readFile(new URL('./src/worker.js', import.meta.url), 'utf8'))
  .replace(/^import .*\n/, '')
  .replace("request.headers.get('Origin') !== url.origin", "request.headers.get('Origin') !== 'https://subtrack.vankata034.chatgpt.site'")
  .replace("return env.ASSETS.fetch(request);", "return serveAsset(url.pathname);");

const output = new URL('./dist/server/', import.meta.url);
await mkdir(output, { recursive: true });
await writeFile(new URL('index.js', output), domain + '\n' + worker + '\n' + `
const assets = ${JSON.stringify(assets)};
function serveAsset(path) {
  const asset = Object.hasOwn(assets, path) ? assets[path] : null;
  return asset
    ? new Response(asset[1], { headers: { 'Content-Type': asset[0] + '; charset=utf-8', 'Cache-Control': 'no-store' } })
    : new Response('Not found', { status: 404 });
}
`);