import { createServer } from 'node:http';
import { watch } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.env.PORT || 5173);
const clients = new Set();
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
};
const livePreview = `<script>
  if (window.top === window) {
    const stream = new EventSource('/__preview_events');
    stream.onmessage = async ({data}) => {
      const paths = JSON.parse(data);
      if (!paths.every(path => path.endsWith('.css'))) {
        location.reload();
        return;
      }
      for (const link of document.querySelectorAll('link[rel="stylesheet"]')) {
        const url = new URL(link.href);
        if (!paths.includes(url.pathname.slice(1))) continue;
        const next = link.cloneNode();
        url.searchParams.set('preview', Date.now());
        next.href = url.href;
        next.onload = () => link.remove();
        next.onerror = () => next.remove();
        link.after(next);
      }
    };
  }
</script>`;

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/__preview_events') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-store',
      });
      res.write(': connected\n\n');
      clients.add(res);
      res.on('close', () => clients.delete(res));
      return;
    }

    const path = decodeURIComponent(url.pathname);
    const file = resolve(root, '.' + (path === '/' ? '/index.html' : path));
    const type = types[extname(file)];
    if (!file.startsWith(resolve(root) + sep) || !type || path.split('/').some(part => part.startsWith('.'))) {
      res.writeHead(404).end();
      return;
    }

    const isHtml = extname(file) === '.html';
    const content = await readFile(file, isHtml ? 'utf8' : undefined);
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    res.end(isHtml ? content.replace('</body>', livePreview + '</body>') : content);
  } catch (error) {
    res.writeHead(error.code === 'ENOENT' ? 404 : error instanceof URIError ? 400 : 500).end();
  }
});

const changed = new Set();
let pending;
const watcher = watch(root, { recursive: true }, (_kind, file) => {
  if (!file || !types[extname(file)] || file.split(sep).some(part => part.startsWith('.'))) return;
  changed.add(file.split(sep).join('/'));
  clearTimeout(pending);
  pending = setTimeout(() => {
    const message = `data: ${JSON.stringify([...changed])}\n\n`;
    changed.clear();
    for (const client of clients) client.write(message);
  }, 100);
});
watcher.on('error', error => console.error('File watcher:', error.message));
server.on('error', error => {
  watcher.close();
  console.error(error.message);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => console.log(`The Viral Post preview: http://127.0.0.1:${port}/`));
