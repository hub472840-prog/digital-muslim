/* Zero-dependency local dev server for Digital Muslim V2.0 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 5173;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

function startServer(port) {
  const server = http.createServer((req, res) => {
    const reqPath = (req.url || '/').split('?')[0];
    let decodedPath;
    try {
      decodedPath = decodeURIComponent(reqPath);
    } catch {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Bad Request');
      return;
    }
    const relativePath = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^\/+/, '');
    const safePath = path.normalize(path.join(ROOT, relativePath));

    // Prevent directory traversal outside project root
    if (safePath !== ROOT && !safePath.startsWith(ROOT + path.sep)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    fs.stat(safePath, (statErr, stats) => {
      if (statErr || !stats.isFile()) {
        // Never serve index.html for missing static assets (images/css/js/etc.)
        if (path.extname(safePath)) {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Not Found');
          return;
        }
        // Fallback to index.html only for extensionless app routes
        const fallback = path.join(ROOT, 'index.html');
        fs.readFile(fallback, (fbErr, content) => {
          if (fbErr) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('Not Found');
            return;
          }
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
          res.end(content);
        });
        return;
      }

      const ext = path.extname(safePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'no-store'
      });
      fs.createReadStream(safePath).pipe(res);
    });
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE' && port < PORT + 10) {
      startServer(port + 1);
      return;
    }
    console.error('Gagal menjalankan server:', err.message);
    process.exit(1);
  });

  server.listen(port, '127.0.0.1', () => {
    console.log('');
    console.log('  Digital Muslim V2.0 berjalan!');
    console.log(`  Buka di browser: http://localhost:${port}`);
    console.log('  Tekan Ctrl + C untuk menghentikan server.');
    console.log('');
  });
}

startServer(PORT);
