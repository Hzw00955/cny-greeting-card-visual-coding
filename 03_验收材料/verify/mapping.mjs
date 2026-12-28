// verify/mapping.mjs — 校验 00_需求.md 的 R1–R15 与 rubric.md 的 V/F/Q 条目、文件清单互相覆盖。
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, HERE, ensureDir } from './_helpers.mjs';

const need = (p) => fs.existsSync(p);
const checks = [];
const out = { script: 'mapping.mjs', ts: new Date().toISOString(), checks, ok: true };
function add(name, pass, detail) { checks.push({ name, pass: !!pass, detail }); if (!pass) out.ok = false; console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail !== undefined ? ' ' + JSON.stringify(detail) : ''}`); }

const reqMd = fs.readFileSync(path.join(ROOT, '00_需求.md'), 'utf8');
const rubricMd = fs.readFileSync(path.join(HERE, '..', 'rubric.md'), 'utf8');

let rCount = 0;
for (let i = 1; i <= 15; i++) {
  if (new RegExp('\\| R' + i + ' \\|').test(reqMd)) rCount++;
}
add('R1–R15_在需求清单中', rCount === 15, { found: rCount });
let mapCount = 0;
for (let i = 1; i <= 15; i++) {
  if (new RegExp('\\| R' + i + ' \\|').test(reqMd) && new RegExp('R' + i + '\\b').test(rubricMd)) mapCount++;
}
add('R1–R15_在rubric中有验收落点', mapCount === 15, { mapped: mapCount });

const rubricIds = [];
for (const p of ['V', 'F', 'Q']) {
  const max = p === 'V' ? 6 : p === 'F' ? 10 : 6;
  for (let i = 1; i <= max; i++) rubricIds.push(p + i);
}
const missingRubric = rubricIds.filter((id) => !new RegExp('\\| ' + id + ' \\|').test(rubricMd));
add('rubric_V1-V6_F1-F10_Q1-Q6_齐全', missingRubric.length === 0, { total: rubricIds.length, missing: missingRubric });

const files = [
  '00_需求.md', 'README.md', 'LICENSE.txt', 'manifest.json', '素材清单.csv',
  '01_输入素材/storyboard/storyboard.md', '01_输入素材/docs/动画与导出说明.md',
  '01_输入素材/assets/palette.json', '01_输入素材/assets/patterns.json',
  '01_输入素材/skeleton/index.html', '01_输入素材/skeleton/src/timeline.js',
  '01_输入素材/skeleton/src/render.stub.js', '01_输入素材/skeleton/src/player.stub.js', '01_输入素材/skeleton/src/export.stub.js',
  '02_参考成品/index.html', '02_参考成品/styles.css', '02_参考成品/DESIGN.md', '02_参考成品/AI开发轨迹.md',
  '02_参考成品/src/timeline.js', '02_参考成品/src/render.js', '02_参考成品/src/export.js', '02_参考成品/src/player.js', '02_参考成品/src/prng.js',
  '03_验收材料/rubric.md', '03_验收材料/package.json', '03_验收材料/verify/frames.mjs', '03_验收材料/verify/visual-diff.mjs',
  '03_验收材料/verify/export.mjs', '03_验收材料/verify/e2e.spec.mjs', '03_验收材料/verify/mapping.mjs',
  '03_验收材料/verify/uniqueness.mjs', '03_验收材料/verify/run-all.mjs', '03_验收材料/verify/golden/hashes.json',
  '03_验收材料/data/board-comparison.csv'
];
const missFiles = files.filter((f) => !need(path.join(ROOT, f)));
add('交付结构文件存在', missFiles.length === 0, { total: files.length, missing: missFiles });

let svgCount = 0;
for (let i = 1; i <= 12; i++) if (need(path.join(ROOT, '01_输入素材', 'assets', 'pattern-' + String(i).padStart(2, '0') + '.svg'))) svgCount++;
let kfCount = 0;
for (let i = 1; i <= 6; i++) if (need(path.join(ROOT, '01_输入素材', 'storyboard', 'kf' + i + '.png'))) kfCount++;
add('12_个原创剪纸纹样SVG', svgCount === 12, { found: svgCount });
add('6_张关键帧参考图PNG', kfCount === 6, { found: kfCount });

// 参考成品源码中不得有外链资源
const srcDir = path.join(ROOT, '02_参考成品');
const badExt = [];
(function walk(d) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) { if (f.name !== 'output') walk(p); continue; }
    if (!/\.(html|css|js|md)$/.test(f.name)) continue;
    const t = fs.readFileSync(p, 'utf8');
    if (/https?:\/\//.test(t)) badExt.push(path.relative(srcDir, p));
  }
})(srcDir);
add('参考成品无外链资源(无http/https)', badExt.length === 0, { files: badExt });

out.summary = `mapping: ${checks.filter((c) => c.pass).length}/${checks.length} checks passed`;
console.log(out.summary);
fs.writeFileSync(path.join(HERE, 'mapping-report.json'), JSON.stringify(out, null, 2));
if (!out.ok) process.exitCode = 1;
