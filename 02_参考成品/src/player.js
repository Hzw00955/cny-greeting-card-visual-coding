/* 雪夜剪纸·丙午贺卡 — player.js
 * 播放器：自动播放、播放/暂停、进度拖动、按幕跳转、重播、快捷键、
 * prefers-reduced-motion 静态封面+分镜、PNG 序列导出 UI。
 * 自动化钩子：window.__renderAt(t) / window.__getState() / window.__exportProbe(opts) / window.__player。
 */
(function (global) {
  'use strict';
  const SY = (global.SY = global.SY || {});
  const TL = SY.TIMELINE;

  function init() {
    const stage = document.getElementById('stage');
    const ctx = stage.getContext('2d', { alpha: false });
    const btnPlay = document.getElementById('btn-play');
    const btnReplay = document.getElementById('btn-replay');
    const scrub = document.getElementById('scrub');
    const timeLabel = document.getElementById('time-label');
    const actBox = document.getElementById('act-buttons');
    const helpPanel = document.getElementById('help-panel');
    const staticOverlay = document.getElementById('static-overlay');
    const resSelect = document.getElementById('export-res');
    const btnExport = document.getElementById('btn-export');
    const btnCancel = document.getElementById('btn-cancel-export');
    const progress = document.getElementById('export-progress');
    const statusEl = document.getElementById('export-status');

    const st = { t: 0, playing: false, exporting: false, cancelExport: false, dragging: false, reduced: false, overlayShown: false };
    try {
      st.reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) { st.reduced = false; }

    function render() {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      SY.drawFrame(ctx, st.t);
      ctx.restore();
    }
    function fmt(t) { return SY.clamp(t, 0, TL.duration).toFixed(2).padStart(5, '0'); }
    function updateUI() {
      if (!st.dragging) scrub.value = String(st.t);
      timeLabel.textContent = fmt(st.t) + ' / ' + TL.duration.toFixed(2);
      btnPlay.textContent = st.playing ? '暂停' : (st.t >= TL.duration ? '重播' : '播放');
      btnPlay.setAttribute('aria-pressed', st.playing ? 'true' : 'false');
    }
    function hideStatic() {
      if (st.overlayShown) { st.overlayShown = false; staticOverlay.hidden = true; }
    }
    function showStatic() { st.overlayShown = true; staticOverlay.hidden = false; }

    // ---- 播放循环 ----
    let raf = null, lastTs = 0;
    function loop(ts) {
      raf = null;
      if (!st.playing) { lastTs = 0; return; }
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.1, (ts - lastTs) / 1000);
      lastTs = ts;
      st.t += dt;
      if (st.t >= TL.duration) { st.t = TL.duration; st.playing = false; }
      render();
      updateUI();
      if (st.playing) raf = requestAnimationFrame(loop);
    }
    function start() {
      if (st.playing) return;
      st.playing = true;
      lastTs = 0;
      if (!raf) raf = requestAnimationFrame(loop);
      updateUI();
    }
    function pause() {
      st.playing = false;
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      lastTs = 0;
      updateUI();
    }
    function seek(t) {
      st.t = SY.clamp(Number(t) || 0, 0, TL.duration);
      render();
      updateUI();
    }
    function togglePlay() {
      if (st.playing) { pause(); return; }
      hideStatic();
      if (st.t >= TL.duration) st.t = 0;
      start();
    }
    function replay() { hideStatic(); st.t = 0; render(); updateUI(); start(); }

    // ---- 按幕跳转 ----
    function gotoAct(i) {
      i = Math.max(0, Math.min(TL.acts.length - 1, i));
      hideStatic();
      st.t = TL.acts[i].start;
      render();
      updateUI();
    }
    function stepAct(dir) {
      const info = SY.actAt(st.t);
      if (dir > 0) {
        if (info.index >= TL.acts.length - 1) { pause(); seek(TL.duration); return; }
        gotoAct(info.index + 1);
      } else {
        if (info.index <= 0) { gotoAct(0); return; }
        gotoAct(info.p <= 0.02 ? info.index - 1 : info.index);
      }
    }

    // ---- 控件 ----
    btnPlay.addEventListener('click', togglePlay);
    btnReplay.addEventListener('click', replay);
    scrub.addEventListener('input', function () {
      st.dragging = true;
      pause();
      hideStatic();
      st.t = SY.clamp(parseFloat(scrub.value) || 0, 0, TL.duration);
      render();
      updateUI();
    });
    scrub.addEventListener('change', function () { st.dragging = false; updateUI(); });

    TL.acts.forEach(function (a, i) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'act-btn';
      b.dataset.act = String(i);
      b.textContent = a.id + ' ' + a.title;
      b.title = '跳到第' + a.id + '幕（' + a.start + 's）';
      b.addEventListener('click', function () { gotoAct(i); if (!st.reduced) start(); });
      actBox.appendChild(b);
    });

    document.getElementById('btn-help').addEventListener('click', function () { helpPanel.hidden = !helpPanel.hidden; });
    document.getElementById('btn-help-close').addEventListener('click', function () { helpPanel.hidden = true; });

    window.addEventListener('keydown', function (e) {
      const tag = (e.target && e.target.tagName) || '';
      if ((tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') && e.code !== 'Space') return;
      if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
      else if (e.code === 'ArrowRight') { e.preventDefault(); stepAct(1); }
      else if (e.code === 'ArrowLeft') { e.preventDefault(); stepAct(-1); }
      else if (e.code === 'Home') { e.preventDefault(); pause(); seek(0); }
      else if (e.code === 'End') { e.preventDefault(); pause(); seek(TL.duration); }
      else if (e.key === 'r' || e.key === 'R') { replay(); }
      else if (e.key === 'h' || e.key === 'H' || e.key === '?') { helpPanel.hidden = !helpPanel.hidden; }
      else if (e.key === 'Escape') { helpPanel.hidden = true; }
    });

    // ---- 导出 ----
    btnExport.addEventListener('click', async function () {
      if (st.exporting) return;
      const parts = (resSelect.value || '1920x1080').split('x');
      const width = parseInt(parts[0], 10) || 1920;
      const height = parseInt(parts[1], 10) || 1080;
      pause();
      hideStatic();
      st.exporting = true;
      st.cancelExport = false;
      progress.value = 0;
      progress.max = TL.totalFrames;
      progress.hidden = false;
      btnCancel.hidden = false;
      btnExport.disabled = true;
      statusEl.textContent = '导出中… 0 / ' + TL.totalFrames;
      const zipName = '雪夜剪纸·丙午贺卡_' + width + 'x' + height + '_' + SY.exportStamp() + '.zip';
      try {
        const result = await SY.exportFrames({
          width: width, height: height, start: 0, count: TL.totalFrames, fps: TL.fps, yieldEvery: 1,
          isCancelled: function () { return st.cancelExport; },
          onProgress: function (done, total) {
            progress.value = done;
            statusEl.textContent = (done === total) ? '正在打包 ZIP…' : ('导出中… ' + done + ' / ' + total);
          }
        });
        if (!st.cancelExport) {
          SY.downloadBlob(result.zip, zipName);
          statusEl.textContent = '已导出 ' + result.frames + ' 帧 PNG（' + (result.zip.size / 1048576).toFixed(1) + ' MB）→ ' + zipName;
        }
      } catch (err) {
        if (err && err.cancelled) statusEl.textContent = '已取消导出（未下载任何文件）';
        else statusEl.textContent = '导出失败：' + (err && err.message ? err.message : err);
      } finally {
        st.exporting = false;
        st.cancelExport = false;
        btnExport.disabled = false;
        btnCancel.hidden = true;
        render();
        updateUI();
      }
    });
    btnCancel.addEventListener('click', function () { if (st.exporting) st.cancelExport = true; });

    // ---- 自动化/测试钩子 ----
    global.__renderAt = function (t) {
      pause();
      hideStatic();
      st.t = SY.clamp(Number(t) || 0, 0, TL.duration);
      render();
      updateUI();
      return st.t;
    };
    global.__getState = function () {
      return { t: st.t, playing: st.playing, reduced: st.reduced, overlayShown: st.overlayShown, exporting: st.exporting, duration: TL.duration, fps: TL.fps, totalFrames: TL.totalFrames, firstFrameMs: SY.firstFrameMs || null };
    };
    global.__exportProbe = async function (o) {
      o = o || {};
      const parts = (resSelect.value || '1920x1080').split('x');
      const width = o.width || parseInt(parts[0], 10) || 1920;
      const height = o.height || parseInt(parts[1], 10) || 1080;
      const count = o.count || 6;
      const r = await SY.exportFrames({ width: width, height: height, start: o.start || 0, count: count, fps: TL.fps });
      return { frames: r.frames, width: r.width, height: r.height, zipBytes: r.zip.size, entries: r.zipEntries };
    };
    global.__player = { pause: pause, play: start, seek: seek, gotoAct: gotoAct, replay: replay, state: function () { return st; } };

    // ---- 启动 ----
    if (st.reduced) {
      st.t = 10.9;
      st.playing = false;
      showStatic();
      render();
      updateUI();
    } else {
      st.t = 0;
      render();
      updateUI();
      start();
    }
    // 首帧就绪时间（相对 navigation start 的毫秒数），供验收脚本 R12 测量
    SY.firstFrameMs = (global.performance && performance.now) ? performance.now() : null;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);
