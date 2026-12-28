// verify/run-all.mjs — 依次运行全部验收脚本并汇总 verify/report.json 与 03_验收材料/report.json。
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { HERE, ACCEPT_DIR } from './_helpers.mjs';

const SCRIPTS = [
  ['frames', 'frames.mjs', ['frames-report.json']],
  ['visual-diff', 'visual-diff.mjs', ['visual-report.json']],
  ['e2e', 'e2e.spec.mjs', ['e2e-report.json']],
  ['export', 'export.mjs', ['export-report.json']],
  ['mapping', 'mapping.mjs', ['mapping-report.json']],
  ['uniqueness', 'uniqueness.mjs', ['uniqueness.json']]
];
const summary = { ts: new Date().toISOString(), runs: [], ok: true };

for (const [name, file, reports] of SCRIPTS) {
  const t0 = Date.now();
  console.log('\n===== ' + name + ' (' + file + ') =====');
  const r = spawnSync(process.execPath, [path.join(HERE, file), '--board'], { cwd: ACCEPT_DIR, stdio: 'inherit', env: process.env });
  const sec = ((Date.now() - t0) / 1000).toFixed(1);
  let rep = null;
  try { rep = JSON.parse(fs.readFileSync(path.join(HERE, reports[0]), 'utf8')); } catch (e) { rep = { parseError: String(e) }; }
  const pass = r.status === 0;
  summary.runs.push({ name, file, exit: r.status, seconds: Number(sec), pass, summary: rep.summary || rep.verdict || null });
  if (!pass) summary.ok = false;
  console.log('--', name, 'exit=' + r.status, sec + 's');
}

const merged = { ts: summary.ts, ok: summary.ok, runs: summary.runs, reports: {} };
for (const [name, , reports] of SCRIPTS) {
  try { merged.reports[name] = JSON.parse(fs.readFileSync(path.join(HERE, reports[0]), 'utf8')); } catch (e) { /* ignore */ }
}
fs.writeFileSync(path.join(HERE, 'report.json'), JSON.stringify(merged, null, 2));
fs.writeFileSync(path.join(ACCEPT_DIR, 'report.json'), JSON.stringify(merged, null, 2));
console.log('\nALL: ' + (summary.ok ? 'PASS' : 'FAIL') + ' — ' + summary.runs.map((x) => x.name + ':' + (x.pass ? 'OK' : 'FAIL')).join(' '));
if (!summary.ok) process.exitCode = 1;
