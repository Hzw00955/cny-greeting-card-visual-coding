// verify/e2e.spec.mjs — F1–F10 / R12–R15：播放器端到端行为测试（Playwright，自带轻量断言）。
import fs from 'node:fs';
import path from 'node:path';
import { openPlayer, snapFrame, HERE, SCREEN_DIR, ensureDir } from './_helpers.mjs';

const results = [];
const out = { script: 'e2e.spec.mjs', ts: new Date().toISOString(), checks: [], ok: true };
function check(name, cond, detail) {
  results.push({ name, pass: !!cond, detail });
  out.checks.push({ name, pass: !!cond, detail });
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${detail !== undefined ? ' ' + JSON.stringify(detail) : ''}`);
  if (!cond) out.ok = false;
}
ensureDir(SCREEN_DIR);

const player = await openPlayer();
const page = player.page;
try {
  // A. 首帧就绪耗时：页面内 performance.now()（第一帧已绘制）≤1.5s
  const nav = await page.evaluate(() => {
    const e = performance.getEntriesByType('navigation')[0];
    return { dcl: e ? e.domContentLoadedEventEnd : null, load: e ? e.loadEventEnd : null, firstFrameMs: window.SY.firstFrameMs ?? null };
  });
  check('R12_首帧就绪_≤1.5s', nav.firstFrameMs !== null && nav.firstFrameMs <= 1500, nav);

  // B. 非 reduced 自动播放
  let s = await page.evaluate(() => window.__getState());
  check('F2_自动播放_playing=true', s.playing === true && s.reduced === false, { playing: s.playing, reduced: s.reduced, t: s.t });
  await page.waitForTimeout(700);
  const tAfter = await page.evaluate(() => window.__getState().t);
  check('F2_12s播放_时间推进', tAfter > 0.35 && tAfter <= 12, { t: tAfter });

  // C. 空格暂停/继续
  await page.keyboard.press('Space');
  await page.waitForTimeout(120);
  const paused = await page.evaluate(() => window.__getState());
  await page.keyboard.press('Space');
  await page.waitForTimeout(250);
  const resumed = await page.evaluate(() => window.__getState());
  check('F3_空格暂停并恢复', paused.playing === false && resumed.playing === true, { paused: paused.playing, resumed: resumed.playing, t: resumed.t });
  await page.evaluate(() => window.__renderAt(0));

  // D. ←/→、Home/End、R
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(120);
  const right = await page.evaluate(() => window.__getState());
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(120);
  const left = await page.evaluate(() => window.__getState());
  await page.keyboard.press('End');
  await page.waitForTimeout(120);
  const end = await page.evaluate(() => window.__getState());
  await page.keyboard.press('Home');
  await page.waitForTimeout(120);
  const home = await page.evaluate(() => window.__getState());
  check('F3_键盘_右左切幕', Math.abs(right.t - 2.0) < 0.02 && Math.abs(left.t - 0.0) < 0.02, { right: right.t, left: left.t });
  check('F3_键盘_Home0_End12', Math.abs(home.t - 0) < 0.001 && Math.abs(end.t - 12.0) < 0.001, { home: home.t, end: end.t });
  await page.keyboard.press('r');
  await page.waitForTimeout(300);
  const rep = await page.evaluate(() => window.__getState());
  check('F3_键盘_R重播', rep.playing === true && rep.t < 1.0, { playing: rep.playing, t: rep.t });

  // E. 按幕按钮跳转
  await page.evaluate(() => window.__renderAt(0));
  await page.click('#act-buttons .act-btn[data-act="4"]');
  const actClick = await page.evaluate(() => { window.__player.pause(); return window.__getState(); });
  check('F1_按幕跳转_第五幕起点8s起', actClick.t >= 8.0 && actClick.t < 8.5 && Math.floor(actClick.t / 2) === 4, { t: actClick.t });

  // F. 进度拖动
  await page.evaluate(() => {
    const sc = document.getElementById('scrub');
    sc.value = '6.5';
    sc.dispatchEvent(new Event('input', { bubbles: true }));
    sc.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.waitForTimeout(80);
  const drag = await page.evaluate(() => window.__getState());
  check('F2_进度拖动到6.5s并暂停', Math.abs(drag.t - 6.5) < 0.02 && drag.playing === false, { t: drag.t, playing: drag.playing });

  // G. t 越界夹紧
  const clamp = await page.evaluate(() => ({ lo: window.__renderAt(-5), hi: window.__renderAt(99) }));
  check('R15_t越界夹紧_0到12', clamp.lo === 0 && clamp.hi === 12, clamp);

  // H. 循环渲染 10 次不出错（帧确定性间接验证）
  const loop = await page.evaluate(() => {
    let ok = true;
    for (let r = 0; r < 10; r++) for (let i = 0; i <= 120; i++) { try { window.__renderAt(i * 0.1); } catch (e) { ok = false; } }
    return { ok, t: window.__getState().t };
  });
  check('R15_12s循环10次渲染无异常', loop.ok === true, loop);

  // I. 取消导出（isCancelled → err.cancelled）
  const cancel = await page.evaluate(async () => {
    try { await window.SY.exportFrames({ count: 5, isCancelled: () => true }); return { outcome: 'no-throw' }; }
    catch (e) { return { outcome: e && e.cancelled ? 'cancelled' : String(e) }; }
  });
  check('F9_导出可取消_cancelled', cancel.outcome === 'cancelled', cancel);

  // J. 窗口缩放与 16:9 自适应（视口 900×700）
  await page.setViewportSize({ width: 900, height: 700 });
  await page.waitForTimeout(150);
  const layout = await page.evaluate(() => {
    const c = document.getElementById('stage');
    const r = c.getBoundingClientRect();
    return { w: r.width, h: r.height, ratio: r.width / r.height, scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth };
  });
  check('F5_900px视口_16比9自适应无横向溢出', Math.abs(layout.ratio - 16 / 9) < 0.02 && layout.scrollW <= layout.clientW + 1, layout);
  await page.setViewportSize({ width: 1280, height: 900 });

  // K. 截图证据（封面 + 第二幕）
  await snapFrame(page, 10.9);
  await page.screenshot({ path: path.join(SCREEN_DIR, 'page_cover.png'), fullPage: false });
  await page.evaluate(() => window.__renderAt(3.0));
  await page.screenshot({ path: path.join(SCREEN_DIR, 'page_lantern.png'), fullPage: false });

  check('Q5_console_errors=0（主会话）', player.errors.length === 0, player.errors.slice(0, 5));

  // L. prefers-reduced-motion：显示静态封面与分镜，不自动播放
  const rm = await openPlayer({ reducedMotion: 'reduce' });
  try {
    const srm = await rm.page.evaluate(() => {
      const ov = document.getElementById('static-overlay');
      const visible = ov && !ov.hidden && getComputedStyle(ov).display !== 'none';
      const items = ov ? ov.querySelectorAll('.storyboard li').length : 0;
      return { ...window.__getState(), overlayVisible: visible, storyboardItems: items };
    });
    check('F6_reduced-motion_静态封面+分镜_不自动播放', srm.reduced === true && srm.playing === false && srm.overlayVisible === true && srm.storyboardItems === 6, srm);
    await rm.page.screenshot({ path: path.join(SCREEN_DIR, 'page_reduced_motion.png') });
    check('Q5_console_errors=0（reduced）', rm.errors.length === 0, rm.errors.slice(0, 5));
  } finally { await rm.close(); }
} catch (e) {
  out.ok = false; out.error = String(e && e.stack || e);
  console.error('E2E FAILED:', e);
} finally {
  out.summary = `e2e: ${results.filter((r) => r.pass).length}/${results.length} passed`;
  console.log(out.summary);
  fs.writeFileSync(path.join(HERE, 'e2e-report.json'), JSON.stringify(out, null, 2));
  await player.close();
}
if (!out.ok) process.exitCode = 1;
