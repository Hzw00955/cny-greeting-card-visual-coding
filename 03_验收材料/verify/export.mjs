// verify/export.mjs — Q2/Q4/F7–F10：导出 360 帧 PNG 序列 → ffmpeg 合成 preview.mp4（H.264 yuv420p 30fps 12.0s），并校验。
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { openPlayer, snapFrame, pngDims, OUT_DIR, HERE, ensureDir } from './_helpers.mjs';
import ffmpegPath from 'ffmpeg-static';

const FRAMES_DIR = path.join(OUT_DIR, 'frames');
const MP4 = path.join(OUT_DIR, 'preview.mp4');
const out = { script: 'export.mjs', ts: new Date().toISOString(), ok: true, checks: [] };
const add = (name, pass, detail) => { out.checks.push({ name, pass: !!pass, ...(detail || {}) }); if (!pass) out.ok = false; console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? ' ' + JSON.stringify(detail) : ''}`); };

ensureDir(OUT_DIR);
fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
ensureDir(FRAMES_DIR);
const player = await openPlayer();
try {
  // 1) 浏览器内 ZIP 导出通路探针（6 帧）
  const probe = await player.page.evaluate(async () => {
    const r = await window.__exportProbe({ count: 6, width: 1920, height: 1080 });
    return { frames: r.frames, width: r.width, height: r.height, zipBytes: r.zipBytes, entries: r.entries };
  });
  add('browser_zip_probe_6_frames', probe.frames === 6 && probe.width === 1920 && probe.height === 1080 && probe.zipBytes > 0, probe);

  // 2) 抓 360 帧 PNG
  const T = await player.page.evaluate(() => ({ fps: window.SY.TIMELINE.fps, total: window.SY.TIMELINE.totalFrames, duration: window.SY.TIMELINE.duration }));
  let bytes = 0, dimsOk = true, dimsBad = [];
  const t0 = Date.now();
  for (let i = 0; i < T.total; i++) {
    const buf = await snapFrame(player.page, i / T.fps);
    const d = pngDims(buf);
    if (d.width !== 1920 || d.height !== 1080) { dimsOk = false; dimsBad.push({ i, ...d }); }
    fs.writeFileSync(path.join(FRAMES_DIR, 'frame_' + String(i).padStart(4, '0') + '.png'), buf);
    bytes += buf.length;
    if (i % 30 === 0 || i === T.total - 1) console.log(`frame ${i + 1}/${T.total} t=${(i / T.fps).toFixed(4)} elapsed=${((Date.now() - t0) / 1000).toFixed(1)}s`);
  }
  const files = fs.readdirSync(FRAMES_DIR).filter((f) => f.endsWith('.png')).sort();
  add('frames_count_360', files.length === 360 && T.total === 360 && T.fps === 30, { files: files.length, total: T.total, fps: T.fps, bytes });
  add('frames_all_1920x1080', dimsOk, { bad: dimsBad.slice(0, 3) });
  add('frames_naming_sequential', files[0] === 'frame_0000.png' && files[359] === 'frame_0359.png', { first: files[0], last: files[359] });

  // 3) ffmpeg 合成 MP4
  const ff = spawnSync(ffmpegPath, [
    '-y', '-hide_banner', '-loglevel', 'error', '-framerate', String(T.fps), '-start_number', '0',
    '-i', path.join(FRAMES_DIR, 'frame_%04d.png'),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(T.fps),
    '-movflags', '+faststart', MP4
  ], { encoding: 'utf8' });
  add('ffmpeg_exit_0', ff.status === 0 && fs.existsSync(MP4) && fs.statSync(MP4).size > 0, { status: ff.status, size: fs.existsSync(MP4) ? fs.statSync(MP4).size : 0, stderr: (ff.stderr || '').slice(-400) });

  // 4) 探测 MP4 属性
  const info = spawnSync(ffmpegPath, ['-hide_banner', '-i', MP4], { encoding: 'utf8' });
  const text = (info.stderr || '') + (info.stdout || '');
  const dm = text.match(/Duration:\s*(\d+):(\d+):(\d+\.\d+)/);
  const dur = dm ? (+dm[1]) * 3600 + (+dm[2]) * 60 + parseFloat(dm[3]) : null;
  const fm = text.match(/(\d+(?:\.\d+)?)\s*fps/);
  const fps = fm ? parseFloat(fm[1]) : null;
  add('mp4_duration_12.0s±0.1', dur !== null && Math.abs(dur - 12.0) <= 0.1, { duration: dur, parsed: dm ? dm[0] : null });
  add('mp4_h264_yuv420p_1920x1080', /Video:\s*h264/.test(text) && /yuv420p/.test(text) && /1920x1080/.test(text), { videoLine: (text.split('\n').find((l) => l.includes('Video:')) || '').trim() });
  add('mp4_fps_30', fps !== null && Math.abs(fps - 30) < 0.51, { fps });
  const dec = spawnSync(ffmpegPath, ['-v', 'error', '-i', MP4, '-f', 'null', '-'], { encoding: 'utf8' });
  add('mp4_full_decode_ok', dec.status === 0 && !String(dec.stderr || '').trim(), { status: dec.status, stderr: String(dec.stderr || '').slice(0, 300) });

  add('console_errors_0', player.errors.length === 0, { errors: player.errors.slice(0, 5) });
  out.summary = `export: ${out.checks.filter((c) => c.pass).length}/${out.checks.length} checks passed`;
  out.framesBytes = bytes;
  out.mp4Bytes = fs.existsSync(MP4) ? fs.statSync(MP4).size : 0;
  console.log(out.summary);
} catch (e) {
  out.ok = false; out.error = String(e && e.stack || e);
  console.error('EXPORT FAILED:', e);
} finally {
  fs.writeFileSync(path.join(HERE, 'export-report.json'), JSON.stringify(out, null, 2));
  await player.close();
}
if (!out.ok) process.exitCode = 1;
