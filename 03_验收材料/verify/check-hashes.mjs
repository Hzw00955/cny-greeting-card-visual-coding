// verify/check-hashes.mjs — 复核 素材清单.csv 中每个文件的 SHA-256 与字节数（Windows 下无需 sha256sum）。
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { ROOT, HERE } from './_helpers.mjs';

const csv = fs.readFileSync(path.join(ROOT, '素材清单.csv'), 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/);
const rows = [];
for (let i = 1; i < csv.length; i++) {
  const line = csv[i];
  // path 不含逗号
  const parts = line.split(',');
  const [p, kind, ...rest] = parts;
  const sha = rest[rest.length - 1];
  const bytes = rest[rest.length - 2];
  rows.push({ path: p, kind, bytes: Number(bytes), sha256: sha });
}
let ok = 0, bad = [];
for (const r of rows) {
  const full = path.join(ROOT, r.path);
  if (!fs.existsSync(full)) { bad.push({ path: r.path, reason: 'missing' }); continue; }
  const buf = fs.readFileSync(full);
  const h = crypto.createHash('sha256').update(buf).digest('hex');
  if (h === r.sha256 && buf.length === r.bytes) ok++;
  else bad.push({ path: r.path, reason: 'mismatch' });
}
console.log(`hash check: ${ok}/${rows.length} OK`);
if (bad.length) { console.log('BAD:', JSON.stringify(bad.slice(0, 10))); process.exitCode = 1; }
fs.writeFileSync(path.join(HERE, 'hash-report.json'), JSON.stringify({ ts: new Date().toISOString(), total: rows.length, ok, bad, pass: bad.length === 0 }, null, 2));
