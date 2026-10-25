const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { root, renderContent, renderArticle, renderFigures, build } = require('./site.cjs');
const { createServer } = require('./dev.cjs');

(async () => {
  const html = renderArticle();
  assert.ok(html.includes('Research in progress · manuscript under review'));
  assert.ok(!/submitted to ICLR/i.test(html));
  assert.ok(!html.includes('{%') && !html.includes('{{'));
  assert.ok(html.includes('\\mathbb A_i[\\mathbf S_i^F]_y'));
  assert.match(renderContent('Credit \\(S_{i,y,z}^F\\).'), /\\\(S_\{i,y,z\}\^F\\\)/);
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
  for (const match of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(match[1]), `Missing anchor: ${match[1]}`);
  for (const page of [html, renderFigures()]) {
    for (const match of page.matchAll(/(?:src|href)="(\/assets\/[^"?#]+)"/g)) {
      assert.ok(fs.existsSync(path.join(root, match[1])), `Missing asset: ${match[1]}`);
    }
  }
  assert.ok(!/[A-Z]:\\|\/mnt\/d\/|\.local\//.test(html), 'Nonportable source path');
  const output = build();
  assert.ok(fs.existsSync(path.join(output, 'blog/attribution-vergence/index.html')));
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    assert.equal((await fetch(base + '/')).status, 200);
    assert.equal((await fetch(base + '/figures/')).status, 200);
    assert.equal((await fetch(base + '/assets/js/av-mathjax-setup.js')).status, 200);
    assert.equal((await fetch(base + '/content/article.md')).status, 404);
    assert.equal((await fetch(base + '/assets/%2e%2e%2fpackage.json')).status, 404);
    assert.equal((await fetch(base + '/.git/config')).status, 404);
  } finally {
    server.close(); server.closeAllConnections();
  }
  console.log('Source, mathematics, anchors, assets, build, and preview checks passed.');
})().catch(error => { console.error(error.stack); process.exitCode = 1; });
