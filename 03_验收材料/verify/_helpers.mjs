// 共用辅助：静态服务器、浏览器启动、抓帧、PNG 尺寸与 sha256。
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

export const HERE = path.dirname(fileURLToPath(import.meta.url));           // 03_验收材料/verify
export const ACCEPT_DIR = path.resolve(HERE, '..');                          // 03_验收材料
export const ROOT = path.resolve(HERE, '..', '..');                          // ch_12443_pkg
export const REF_DIR = path.join(ROOT, '02_参考成品');
export const STORY_DIR = path.join(ROOT, '01_输入素材', 'storyboard');
export const DATA_DIR = path.join(ACCEPT_DIR, 'data');
export const GOLDEN_DIR = path.join(HERE, 'golden');
export const OUT_DIR = path.join(ACCEPT_DIR, 'output');
export const SCREEN_DIR = path.join(HERE, 'screenshots');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.md': 'text/markdown; charset=utf-8'
};

export function startStaticServer(rootDir = REF_DIR) {
  return new Promise((resolve, reject) => {
    const srv = http.createServer((req, res) => {
      try {
        const u = new URL(req.url, 'http://127.0.0.1');
        let rel = decodeURIComponent(u.pathname);
        if (rel === '/' || rel === '') rel = '/index.html';
        const file = path.normalize(path.join(rootDir, rel));
        if (!file.startsWith(rootDir)) { res.writeHead(403); res.end('forbidden'); return; }
        if (!fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end('not found'); return; }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        fs.createReadStream(file).pipe(res);
      } catch (e) { res.writeHead(500); res.end(String(e)); }
    });
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port, url: 'http://127.0.0.1:' + srv.address().port }));
  });
}

export async function launchBrowser() {
  const attempts = [
    () => chromium.launch({ headless: true }),
    () => chromium.launch({ channel: 'msedge', headless: true }),
    () => chromium.launch({ channel: 'chrome', headless: true })
  ];
  let lastErr = null;
  for (const fn of attempts) { try { return await fn(); } catch (e) { lastErr = e; } }
  throw lastErr;
}

export async function openPlayer(opts = {}) {
  const reducedMotion = opts.reducedMotion || 'no-preference';
  const viewport = opts.viewport || { width: 1280, height: 900 };
  const { srv, port, url } = await startStaticServer();
  const browser = await launchBrowser();
  const context = await browser.newContext({ viewport, reducedMotion, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  await page.goto(url + '/index.html', { waitUntil: 'load' });
  await page.waitForFunction(() => typeof window.__renderAt === 'function' && typeof window.__getState === 'function');
  return {
    srv, port, url, browser, context, page, errors,
    async close() {
      await context.close().catch(() => {});
      await browser.close().catch(() => {});
      await new Promise((r) => srv.close(r));
    }
  };
}

export async function snapFrame(page, t) {
  const b64 = await page.evaluate((tt) => {
    window.__renderAt(tt);
    return document.getElementById('stage').toDataURL('image/png').split(',')[1];
  }, t);
  return Buffer.from(b64, 'base64');
}

export function pngDims(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('not png');
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

export function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }

export function ensureDir(d) { fs.mkdirSync(d, { recursive: true }); }
