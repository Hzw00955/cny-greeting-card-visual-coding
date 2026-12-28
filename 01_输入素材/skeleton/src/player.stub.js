/* 起始工程：播放器桩（控件已接好，缺播放循环与快捷键）。
 * TODO：R7 播放/暂停/拖动/按幕跳转/重播；R12 首帧 ≤1.5s、无 console error；
 *       R13 prefers-reduced-motion 显示静态封面与分镜而不自动播放；R14 键盘操作；R15 缩放/DPR/内存。 */
(function () {
  const canvas = document.getElementById('stage');
  const ctx = canvas.getContext('2d');
  const scrub = document.getElementById('scrub');
  const label = document.getElementById('time-label');
  let t = 0;
  function render() {
    window.SY.drawFrame(ctx, t);
    scrub.value = String(t);
    label.textContent = Number(t).toFixed(2).padStart(5, '0') + ' / 12.00';
  }
  scrub.addEventListener('input', function () { t = Number(scrub.value); render(); });
  document.getElementById('btn-play').addEventListener('click', function () { /* TODO */ });
  document.getElementById('btn-replay').addEventListener('click', function () { t = 0; render(); });
  /* 自动化钩子（验收脚本会调用；保持签名） */
  window.__renderAt = function (tt) { t = window.SY.clamp(Number(tt) || 0, 0, 12); render(); return t; };
  window.__getState = function () { return { t: t, playing: false, reduced: false, overlayShown: false, exporting: false }; };
  render();
})();
