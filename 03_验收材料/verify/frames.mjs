// verify/frames.mjs — Q1：固定 t 帧与 golden/hashes.json 一致（两次独立加载各抓一遍，验证确定性）。
// 用法：node verify/frames.mjs [--init]
//   --init：首次生成 golden/hashes.json、golden/kf1..kf6.png、01_输入素材/storyboard/kf1..kf6.png
import fs from 'node:fs';
import path from 'node:path';
import { openPlayer, snapFrame, sha256, GOLDEN_DIR, STORY_DIR, HERE, ensureDir } from './_helpers.mjs';

const INIT = process.argv.includes('--init');
const HASH_FILE = path.join(GOLDEN_DIR, 'hashes.json');
const FRAME_TS = [0, 2, 4, 6, 8, 10, 11.9667];
const KF = [
  { id: 'kf1', t: 1.00, act: 1, title: '窗花初临' },
  { id: 'kf2', t: 3.00, act: 2, title: '灯火可亲' },
  { id: 'kf3', t: 5.00, act: 3, title: '雪落庭院' },
  { id: 'kf4', t: 7.00, act: 4, title: '烟花绽放' },
  { id: 'kf5', t: 9.00, act: 5, title: '贺词落款' },
  { id: 'kf6', t: 10.90, act: 6, title: '封面定格' }
];

ensureDir(GOLDEN_DIR);
ensureDir(STORY_DIR);

const player = await openPlayer();
const out = { script: 'frames.mjs', init: INIT, ts: new Date().toISOString(), checks: [], ok: true };

try {
  // ---- 第一次加载：抓 7 个固定 t 的 sha256 ----
  const first = [];
  for (const t of FRAME_TS) {
    const buf = await snapFrame(player.page, t);
    const h = sha256(buf);
    first.push({ t, sha256: h, bytes: buf.length });
  }
  // ---- 第二次独立加载（reload 后重新抓）----
  await player.page.reload({ waitUntil: 'load' });
  await player.page.waitForFunction(() => typeof window.__renderAt === 'function');
  const second = [];
  for (const t of FRAME_TS) {
    const buf = await snapFrame(player.page, t);
    second.push({ t, sha256: sha256(buf), bytes: buf.length });
  }

  if (INIT) {
    const entries = first.map((f, i) => ({ t: f.t, sha256: first[i].sha256, bytes: first[i].bytes }))
      .map((e) => ({ t: e.t, sha256: e.sha256, bytes: e.bytes }));
    fs.writeFileSync(HASH_FILE, JSON.stringify({
      version: '1.0', algorithm: 'sha256', note: 't 单位秒；对 1920×1080 canvas 的 toDataURL(image/png) 原始字节哈希。',
      env: { platform: process.platform, node: process.version, browser: 'chromium/edge (playwright)' },
      entries
    }, null, 2));
    // 6 张关键帧 PNG（golden + 输入素材/storyboard）
    for (const k of KF) {
      const buf = await snapFrame(player.page, k.t);
      fs.writeFileSync(path.join(GOLDEN_DIR, k.id + '.png'), buf);
      fs.writeFileSync(path.join(STORY_DIR, k.id + '.png'), buf);
      console.log(`wrote ${k.id}.png t=${k.t.toFixed(2)} (${buf.length} bytes)`);
    }
    console.log('INIT: hashes.json written with', first.length, 'entries');
  }

  const golden = JSON.parse(fs.readFileSync(HASH_FILE, 'utf8'));
  let pass1 = 0, pass2 = 0;
  for (let i = 0; i < FRAME_TS.length; i++) {
    const t = FRAME_TS[i];
    const g = golden.entries.find((e) => Math.abs(e.t - t) < 1e-6);
    const ok1 = !!g && g.sha256 === first[i].sha256;
    const ok2 = ok1 && !!g && g.sha256 === second[i].sha256;
    if (ok1) pass1++;
    if (ok2) pass2++;
    console.log(`t=${t.toFixed(4).padStart(8)} sha256=${first[i].sha256.slice(0, 16)}… golden=${g ? g.sha256.slice(0, 16) + '…' : '(missing)'} load1=${ok1 ? 'OK' : 'MISMATCH'} load2=${ok2 ? 'OK' : 'MISMATCH'}`);
    out.checks.push({ t, sha256: first[i].sha256, golden: g ? g.sha256 : null, match_load1: ok1, match_load2: ok2, bytes: first[i].bytes });
  }
  out.summary = `frames determinism: ${pass1}/${FRAME_TS.length} golden match (reload ${pass2}/${FRAME_TS.length})`;
  out.ok = pass1 === FRAME_TS.length && pass2 === FRAME_TS.length;
  out.console_errors = player.errors;
  if (player.errors.length) out.ok = false;
  console.log(out.summary);
  console.log('console errors:', player.errors.length);
} catch (e) {
  out.ok = false; out.error = String(e && e.stack || e);
  console.error('FRAMES FAILED:', e);
  process.exitCode = 1;
} finally {
  fs.writeFileSync(path.join(HERE, 'frames-report.json'), JSON.stringify(out, null, 2));
  await player.close();
}
if (!out.ok) process.exitCode = 1;
