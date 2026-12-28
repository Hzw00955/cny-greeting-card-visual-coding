// verify/visual-diff.mjs — V1–V6：6 张关键帧（t=1/3/5/7/9/10.9）与 golden/kf*.png 逐像素比对，差异像素占比 ≤ 1.5%。
import fs from 'node:fs';
import path from 'node:path';
import { openPlayer, snapFrame, GOLDEN_DIR, HERE } from './_helpers.mjs';

const THRESH = 0.015; // 1.5%
const KF = [
  { id: 'kf1', t: 1.00, act: 1, title: '窗花初临' },
  { id: 'kf2', t: 3.00, act: 2, title: '灯火可亲' },
  { id: 'kf3', t: 5.00, act: 3, title: '雪落庭院' },
  { id: 'kf4', t: 7.00, act: 4, title: '烟花绽放' },
  { id: 'kf5', t: 9.00, act: 5, title: '贺词落款' },
  { id: 'kf6', t: 10.90, act: 6, title: '封面定格' }
];

const out = { script: 'visual-diff.mjs', ts: new Date().toISOString(), threshold: THRESH, checks: [], ok: true };
const player = await openPlayer();
try {
  for (const k of KF) {
    const goldenPath = path.join(GOLDEN_DIR, k.id + '.png');
    if (!fs.existsSync(goldenPath)) throw new Error('missing golden ' + goldenPath + ' — 先运行 node verify/frames.mjs --init');
    const goldenB64 = fs.readFileSync(goldenPath).toString('base64');
    const cur = await snapFrame(player.page, k.t);
    const curB64 = cur.toString('base64');
    const r = await player.page.evaluate(async ({ a, b }) => {
      const load = async (b64) => {
        const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
        return await createImageBitmap(new Blob([bin], { type: 'image/png' }));
      };
      const [ia, ib] = await Promise.all([load(a), load(b)]);
      if (ia.width !== ib.width || ia.height !== ib.height) return { sizeMismatch: true, w1: ia.width, h1: ia.height, w2: ib.width, h2: ib.height };
      const w = ia.width, h = ia.height;
      const c1 = new OffscreenCanvas(w, h), c2 = new OffscreenCanvas(w, h);
      const x1 = c1.getContext('2d'), x2 = c2.getContext('2d');
      x1.drawImage(ia, 0, 0); x2.drawImage(ib, 0, 0);
      const d1 = x1.getImageData(0, 0, w, h).data, d2 = x2.getImageData(0, 0, w, h).data;
      let diff = 0;
      for (let i = 0; i < d1.length; i += 4) {
        if (Math.abs(d1[i] - d2[i]) > 8 || Math.abs(d1[i + 1] - d2[i + 1]) > 8 || Math.abs(d1[i + 2] - d2[i + 2]) > 8) diff++;
      }
      return { w, h, diff, total: w * h, ratio: diff / (w * h) };
    }, { a: curB64, b: goldenB64 });
    const ok = !r.sizeMismatch && r.ratio <= THRESH;
    if (!ok) out.ok = false;
    out.checks.push({ id: k.id, t: k.t, act: k.act, title: k.title, ...r, pass: ok });
    console.log(`${k.id} t=${k.t.toFixed(2)} act${k.act} ${r.sizeMismatch ? 'SIZE-MISMATCH ' + r.w1 + 'x' + r.h1 + ' vs ' + r.w2 + 'x' + r.h2 : 'diff=' + r.diff + '/' + r.total + ' (' + (r.ratio * 100).toFixed(4) + '%)'} ${ok ? 'OK' : 'FAIL(>1.5%)'}`);
  }
  const allOk = out.checks.every((c) => c.pass);
  out.summary = `keyframe visual diff: ${out.checks.filter((c) => c.pass).length}/${KF.length} within 1.5%`;
  out.console_errors = player.errors;
  if (player.errors.length) out.ok = false;
  console.log(out.summary);
} catch (e) {
  out.ok = false; out.error = String(e && e.stack || e);
  console.error('VISUAL-DIFF FAILED:', e);
} finally {
  fs.writeFileSync(path.join(HERE, 'visual-report.json'), JSON.stringify(out, null, 2));
  await player.close();
}
if (!out.ok) process.exitCode = 1;
