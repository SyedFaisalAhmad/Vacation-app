/**
 * Vacant App — local offline server
 * -----------------------------------
 * Pure Node.js, no external packages required (no "npm install" needed).
 * Serves the app from /public and provides a small storage API backed by
 * a local JSON file (data/store.json), so all data is saved on THIS
 * computer and works fully offline.
 *
 * To run:
 *   node server.js
 * Then open in a browser:
 *   http://localhost:5000
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 5000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_FILE = path.join(__dirname, 'data', 'store.json');

// ---------- storage helpers (simple JSON file used as a key-value store) ----------
function ensureDataFile() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, '{}', 'utf8');
}

function readStore() {
  ensureDataFile();
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw || '{}');
  } catch (e) {
    console.error('Could not read data file, starting fresh:', e.message);
    return {};
  }
}

function writeStore(store) {
  ensureDataFile();
  // write to a temp file first, then rename — avoids a corrupted file if the
  // process is interrupted mid-write
  const tmp = DATA_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmp, DATA_FILE);
}

// ---------- static file serving ----------
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function serveStatic(req, res, urlPath) {
  let filePath = urlPath === '/' ? '/vacant-app.html' : urlPath;
  filePath = path.join(PUBLIC_DIR, decodeURIComponent(filePath));

  // basic safety: never allow escaping the public directory
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403); res.end('Forbidden'); return;
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found: ' + urlPath);
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  });
}

// ---------- request body reader ----------
function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => { data += chunk; });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

// ---------- API handlers ----------
async function handleApi(req, res, urlObj) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  // GET /api/storage/:key
  if (req.method === 'GET' && urlObj.pathname.startsWith('/api/storage/')) {
    const key = decodeURIComponent(urlObj.pathname.slice('/api/storage/'.length));
    const store = readStore();
    if (!(key in store)) {
      res.writeHead(404);
      res.end(JSON.stringify({ error: 'not found' }));
      return;
    }
    res.writeHead(200);
    res.end(JSON.stringify({ key, value: store[key] }));
    return;
  }

  // GET /api/storage  (list keys, optional ?prefix=)
  if (req.method === 'GET' && urlObj.pathname === '/api/storage') {
    const prefix = urlObj.searchParams.get('prefix') || '';
    const store = readStore();
    const keys = Object.keys(store).filter(k => k.startsWith(prefix));
    res.writeHead(200);
    res.end(JSON.stringify({ keys }));
    return;
  }

  // POST /api/storage/:key   body: { "value": "..." }
  if (req.method === 'POST' && urlObj.pathname.startsWith('/api/storage/')) {
    const key = decodeURIComponent(urlObj.pathname.slice('/api/storage/'.length));
    try {
      const bodyText = await readBody(req);
      const body = JSON.parse(bodyText);
      const store = readStore();
      store[key] = body.value;
      writeStore(store);
      res.writeHead(200);
      res.end(JSON.stringify({ key, value: body.value }));
    } catch (e) {
      res.writeHead(500);
      res.end(JSON.stringify({ error: 'Storage set failed: ' + e.message }));
    }
    return;
  }

  // DELETE /api/storage/:key
  if (req.method === 'DELETE' && urlObj.pathname.startsWith('/api/storage/')) {
    const key = decodeURIComponent(urlObj.pathname.slice('/api/storage/'.length));
    const store = readStore();
    const existed = key in store;
    delete store[key];
    writeStore(store);
    res.writeHead(200);
    res.end(JSON.stringify({ key, deleted: existed }));
    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ error: 'Unknown API route' }));
}

// ---------- main server ----------
const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host}`);

  if (urlObj.pathname.startsWith('/api/')) {
    try {
      await handleApi(req, res, urlObj);
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: e.message }));
    }
    return;
  }

  serveStatic(req, res, urlObj.pathname);
});

server.listen(PORT, () => {
  console.log('');
  console.log('  Vacant App is running locally.');
  console.log('  Open this in your browser:  http://localhost:' + PORT);
  console.log('  All data is saved in: ' + DATA_FILE);
  console.log('  Press Ctrl+C to stop the server.');
  console.log('');
});
