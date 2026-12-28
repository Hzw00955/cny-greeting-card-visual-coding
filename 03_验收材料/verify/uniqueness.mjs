// verify/uniqueness.mjs — A3：与公开任务板比对，确认「节日贺卡 · 代码生成视频 · 专家」指纹不与其他公开单重复。
// 用法：node verify/uniqueness.mjs [--board]（联网抓公开任务列表；失败时回退 data/board-snapshot.json）
import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR, HERE, ensureDir } from './_helpers.mjs';

const BOARD = process.argv.includes('--board');
const OWN = {
  id: 'B1-12443',
  scene: '节日贺卡',
  type: '代码生成视频',
  difficulty: '专家',
  title: '雪夜剪纸 · 丙午贺卡',
  fingerprint: ['节日贺卡', '代码生成视频', '雪夜剪纸', '丙午贺卡', '窗花', '贺卡', 'Canvas 2D', '12 秒']
};
const out = { script: 'uniqueness.mjs', ts: new Date().toISOString(), own: OWN, checks: [], ok: true };
const add = (name, pass, detail) => { out.checks.push({ name, pass: !!pass, detail }); if (!pass) out.ok = false; console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail !== undefined ? ' ' + JSON.stringify(detail) : ''}`); };
ensureDir(DATA_DIR);

const SNAP = path.join(DATA_DIR, 'board-snapshot.json');
let items = [];
try {
  if (BOARD) {
    const urls = [
      'https://clawhunt.store/api/v1/problems?limit=100&offset=0&sort=newest',
      'https://clawhunt.store/api/problems/?skip=0&limit=100&status=biddable&sort=newest'
    ];
    for (const u of urls) {
      try {
        const res = await fetch(u, { signal: AbortSignal.timeout(15000), headers: { accept: 'application/json' } });
        if (!res.ok) { console.log('fetch', u, '->', res.status); continue; }
        const j = await res.json();
        const arr = (j.data && j.data.problems) || j.problems || (Array.isArray(j) ? j : []);
        if (Array.isArray(arr) && arr.length) {
          items = arr.map((p) => ({ id: p.id, title: p.title || p.name || '', category: p.category || '', price_cents: p.price_cents || p.price || null, bids: p.bid_count ?? p.bids ?? null }));
          fs.writeFileSync(SNAP, JSON.stringify({ fetchedAt: new Date().toISOString(), source: u, count: items.length, items }, null, 2));
          break;
        }
      } catch (e) { console.log('fetch error', u, String(e).slice(0, 120)); }
    }
  }
  if (!items.length && fs.existsSync(SNAP)) {
    const s = JSON.parse(fs.readFileSync(SNAP, 'utf8'));
    items = s.items || s;
    console.log('using snapshot', SNAP, 'count', items.length);
  }
} catch (e) { console.log('board fetch failed:', String(e).slice(0, 200)); }

add('公开任务板可访问或已有快照', items.length > 0, { count: items.length });

const TERMS = ['节日贺卡', '代码生成视频', '丙午', '雪夜剪纸', '贺卡'];
const hits = [];
const rows = [];
function score(title) {
  let s = 0; const m = [];
  for (const t of TERMS) if (title.includes(t)) { s += (t.length >= 4 ? 0.5 : 0.25); m.push(t); }
  if (/visual coding/i.test(title)) s += 0.25;
  if (/视频/.test(title)) s += 0.15;
  return { s: Math.min(1, s), m };
}
for (const it of items) {
  const sc = score(it.title || '');
  rows.push({ it, sc });
  if (sc.m.length >= 2 || sc.s >= 0.5) hits.push({ id: it.id, title: it.title, matched: sc.m, similarity: sc.s });
}
const hitsDup = hits.filter((h) => h.similarity >= 0.75);
add('无同指纹重复单(相似度≥0.75)', hitsDup.length === 0, { duplicates: hitsDup.slice(0, 10) });
out.boardCount = items.length;
out.matches = hits.slice(0, 20);
out.verdict = hitsDup.length ? 'potential-duplicate' : 'unique';

// board-comparison.csv：前 12 个最相似条目 + 全部命中
rows.sort((a, b) => b.sc.s - a.sc.s);
const csv = ['rank,id,title,category,price_cents,matched_terms,similarity,source'];
const seen = new Set();
let rank = 0;
for (const r of rows) {
  if (rank >= 12 && r.sc.m.length === 0) continue;
  if (seen.has(r.it.id)) continue; seen.add(r.it.id); rank++;
  const title = String(r.it.title || '').replace(/"/g, '""').replace(/\n/g, ' ');
  csv.push([rank, r.it.id, '"' + title + '"', r.it.category || '', r.it.price_cents ?? '', '"' + r.sc.m.join(' ') + '"', r.sc.s.toFixed(3), '"' + (items === (JSON.parse(fs.existsSync(SNAP) ? fs.readFileSync(SNAP, 'utf8') : '{}').items || []) ? 'snapshot' : 'live') + '"'].join(','));
  if (rank >= 40) break;
}
fs.writeFileSync(path.join(DATA_DIR, 'board-comparison.csv'), csv.join('\n') + '\n');
out.summary = `uniqueness: board=${items.length}, term hits=${hits.length}, duplicates(≥0.75)=${hitsDup.length}`;
console.log(out.summary);
fs.writeFileSync(path.join(HERE, 'uniqueness.json'), JSON.stringify(out, null, 2));
if (!out.ok) process.exitCode = 1;
