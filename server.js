const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT_DIR = __dirname;
const DEFAULT_PORT = Number(process.env.PORT) || 5500;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

function getLocalNetworkIP() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return null;
}

function createServer() {
  return http.createServer((req, res) => {
    const rawUrl = (req.url || '/').split('?')[0];
    let safePath = decodeURIComponent(rawUrl);
    if (safePath === '/') safePath = '/index.html';

    const filePath = path.normalize(path.join(ROOT_DIR, safePath));
    if (!filePath.startsWith(ROOT_DIR)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('403 Forbidden');
      return;
    }

    fs.stat(filePath, (err, stats) => {
      if (err || !stats.isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 Not Found');
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';

      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      });

      fs.createReadStream(filePath).pipe(res);
    });
  });
}

function start(port) {
  const server = createServer();

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      start(port + 1);
      return;
    }
    console.error('Server error:', err);
    process.exit(1);
  });

  server.listen(port, () => {
    const lanIp = getLocalNetworkIP();
    console.log('\n✨ 2026 → 2027 – THE NEXT CHAPTER Dev Server aktif!\n');
    console.log(`  ➜  Local  : http://localhost:${port}`);
    console.log(`  ➜  IPv4   : http://127.0.0.1:${port}`);
    if (lanIp) {
      console.log(`  ➜  HP/LAN : http://${lanIp}:${port}`);
    }
    console.log('\nTekan Ctrl+C untuk menghentikan server.\n');
  });
}

start(DEFAULT_PORT);
