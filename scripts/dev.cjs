const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { spawn } = require('node:child_process');
const { root, renderArticle, renderFigures, escape } = require('./site.cjs');

function createServer({ liveReload = false } = {}) {
  const clients = new Set();
  const reloadScript = '<script>new EventSource("/__reload").onmessage=function(){location.reload();};</script>';
  const server = http.createServer((req, res) => {
    if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405, { Allow: 'GET, HEAD' }); res.end(); return; }
    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname); }
    catch { res.writeHead(400); res.end(); return; }
    if (pathname === '/__reload' && liveReload) {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
      res.write(': connected\n\n'); clients.add(res);
      const heartbeat = setInterval(() => res.write(': heartbeat\n\n'), 20000);
      req.on('close', () => { clients.delete(res); clearInterval(heartbeat); });
      return;
    }
    try {
      let data, type;
      if (['/', '/blog/', '/blog/attribution-vergence/'].includes(pathname)) {
        data = renderArticle(); type = 'text/html; charset=utf-8';
      } else if (pathname === '/figures/') {
        data = renderFigures(); type = 'text/html; charset=utf-8';
      } else if (pathname.startsWith('/assets/')) {
        const assetRoot = path.join(root, 'assets');
        const file = path.resolve(root, '.' + pathname);
        if (!file.startsWith(assetRoot + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
          res.writeHead(404); res.end('Not found'); return;
        }
        data = fs.readFileSync(file);
        type = { '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml' }[path.extname(file)] || 'application/octet-stream';
      } else { res.writeHead(404); res.end('Not found'); return; }
      if (liveReload && type.startsWith('text/html')) data = data.replace('</body>', reloadScript + '</body>');
      res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
      res.end(req.method === 'HEAD' ? undefined : data);
    } catch (error) {
      console.error(error.message);
      res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<h1>Preview could not render</h1><pre>${escape(error.message)}</pre>`);
    }
  });
  server.reloadClients = clients;
  return server;
}

function watchSources(server) {
  let timer;
  const watchers = [];
  function watchDirectory(directory) {
    watchers.push(fs.watch(directory, () => {
      clearTimeout(timer);
      timer = setTimeout(() => { for (const client of server.reloadClients) client.write('data: changed\n\n'); }, 160);
    }));
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) if (entry.isDirectory()) watchDirectory(path.join(directory, entry.name));
  }
  for (const directory of ['content', 'components', 'templates', 'assets']) watchDirectory(path.join(root, directory));
  return () => { clearTimeout(timer); watchers.forEach(w => w.close()); };
}

function openBrowser(url) {
  const command = process.platform === 'win32' ? 'cmd.exe' : process.platform === 'darwin' ? 'open' : 'xdg-open';
  const args = process.platform === 'win32' ? ['/c', 'start', '', url] : [url];
  const child = spawn(command, args, { stdio: 'ignore', windowsHide: true });
  child.on('error', () => console.log(`Open this address in a browser: ${url}`));
  child.unref();
}

if (require.main === module) {
  const major = Number(process.versions.node.split('.')[0]);
  if (major < 22) { console.error('Node.js 22 or newer is required.'); process.exit(1); }
  const portArgument = process.argv.find(a => a.startsWith('--port='));
  const port = Number(portArgument ? portArgument.slice(7) : process.env.PORT || 8780);
  if (!Number.isInteger(port) || port < 1 || port > 65535) { console.error('Invalid preview port.'); process.exit(1); }
  // Validate the source before opening a browser.
  renderArticle(); renderFigures();
  const server = createServer({ liveReload: true });
  const stopWatching = watchSources(server);
  server.on('error', error => {
    stopWatching();
    console.error(error.code === 'EADDRINUSE' ? `Port ${port} is in use. Choose another: node scripts/dev.cjs --port=${port + 1}` : error.message);
    process.exitCode = 1;
  });
  server.listen(port, '127.0.0.1', () => {
    const url = `http://127.0.0.1:${port}/blog/attribution-vergence/`;
    console.log(`Article: ${url}\nFigures: http://127.0.0.1:${port}/figures/\nSave a source file to reload. Press Ctrl+C to stop.`);
    if (process.argv.includes('--open')) openBrowser(url);
  });
  function stop() {
    stopWatching();
    for (const client of server.reloadClients) client.end();
    server.close(); server.closeAllConnections();
  }
  process.on('SIGINT', stop); process.on('SIGTERM', stop);
}

module.exports = { createServer };
