import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { scanAll } from './scan.mjs';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.pdf': 'application/pdf',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.drawio': 'application/xml; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.opus': 'audio/opus',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.webm': 'audio/webm',
  '.wav': 'audio/wav',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

function getMimeType(filePath) {
  return MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
}

function safeResolve(rootDir, urlPathname) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(urlPathname);
  } catch {
    return null;
  }

  const normalizedRoot = path.resolve(rootDir);
  const relative = decodedPath.replace(/^\/+/, '');
  const resolved = path.resolve(normalizedRoot, relative || 'index.html');

  if (resolved !== normalizedRoot && !resolved.startsWith(normalizedRoot + path.sep)) {
    return null;
  }
  return resolved;
}

function sendFileWithRange(req, res, filePath) {
  const stat = fs.statSync(filePath);
  const totalSize = stat.size;
  const mimeType = getMimeType(filePath);
  const rangeHeader = req.headers.range;

  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Content-Type', mimeType);
  res.setHeader('Cache-Control', 'no-cache');

  if (!rangeHeader) {
    res.writeHead(200, { 'Content-Length': totalSize });
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(filePath).pipe(res);
    return;
  }

  const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
  if (!match) {
    res.writeHead(416, { 'Content-Range': `bytes */${totalSize}` });
    res.end();
    return;
  }

  let start = match[1] ? Number.parseInt(match[1], 10) : 0;
  let end = match[2] ? Number.parseInt(match[2], 10) : totalSize - 1;

  if (!match[1] && match[2]) {
    // Suffix byte range: bytes=-N
    const suffixLength = Number.parseInt(match[2], 10);
    start = Math.max(0, totalSize - suffixLength);
    end = totalSize - 1;
  }

  if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= totalSize) {
    res.writeHead(416, { 'Content-Range': `bytes */${totalSize}` });
    res.end();
    return;
  }

  end = Math.min(end, totalSize - 1);
  const chunkSize = end - start + 1;

  res.writeHead(206, {
    'Content-Range': `bytes ${start}-${end}/${totalSize}`,
    'Content-Length': chunkSize,
  });

  if (req.method === 'HEAD') {
    res.end();
    return;
  }

  fs.createReadStream(filePath, { start, end }).pipe(res);
}

/**
 * Create a lightweight local HTTP dev server with HTTP Range streaming and SSE live-reload.
 */
export function createDevServer({ rootDir = process.cwd(), port = 4173, watch = true } = {}) {
  const normalizedRoot = path.resolve(rootDir);
  scanAll({ rootDir: normalizedRoot });

  const sseClients = new Set();
  const watchers = [];
  let debounceTimer = null;

  function broadcastReload(reason = 'change') {
    const payload = `event: reload\ndata: ${JSON.stringify({ reason, ts: Date.now() })}\n\n`;
    for (const client of sseClients) {
      client.write(payload);
    }
  }

  if (watch) {
    const watchTargets = ['content', 'music', 'assets', 'index.html'];
    for (const target of watchTargets) {
      const fullTarget = path.join(normalizedRoot, target);
      if (!fs.existsSync(fullTarget)) continue;
      try {
        const isDir = fs.statSync(fullTarget).isDirectory();
        const watcher = fs.watch(fullTarget, { recursive: isDir }, (_eventType, filename) => {
          if (filename && path.basename(filename).startsWith('.')) return;
          clearTimeout(debounceTimer);
          debounceTimer = setTimeout(() => {
            try {
              if (target === 'content' || target === 'music') {
                scanAll({ rootDir: normalizedRoot });
              }
              broadcastReload(target);
            } catch (err) {
              console.error('[dev-server] rescan error:', err.message);
            }
          }, 250);
        });
        watchers.push(watcher);
      } catch {
        // Fallback silently if OS/filesystem refuses recursive watch
      }
    }
  }

  const server = http.createServer((req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

    if (url.pathname === '/events') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      });
      res.write('retry: 2000\n\n');
      sseClients.add(res);
      req.on('close', () => {
        sseClients.delete(res);
      });
      return;
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Method Not Allowed');
      return;
    }

    let resolvedPath = safeResolve(normalizedRoot, url.pathname);
    if (!resolvedPath) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    if (fs.existsSync(resolvedPath) && fs.statSync(resolvedPath).isDirectory()) {
      const indexCandidate = path.join(resolvedPath, 'index.html');
      if (fs.existsSync(indexCandidate)) {
        resolvedPath = indexCandidate;
      } else {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }
    }

    if (!fs.existsSync(resolvedPath)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    sendFileWithRange(req, res, resolvedPath);
  });

  server.on('close', () => {
    clearTimeout(debounceTimer);
    for (const client of sseClients) {
      client.end();
    }
    sseClients.clear();
    for (const watcher of watchers) {
      watcher.close();
    }
  });

  return {
    server,
    start: () =>
      new Promise((resolve) => {
        server.listen(port, () => resolve(server));
      }),
    close: () =>
      new Promise((resolve) => {
        server.close(() => resolve());
      }),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number.parseInt(process.env.PORT || '4173', 10);
  const app = createDevServer({ rootDir: process.cwd(), port, watch: true });
  await app.start();
  console.log(`StudyBlog dev server running at http://localhost:${port}`);
}
