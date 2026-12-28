/* 起始工程：导出桩（签名已固定，缺实现）。
 * TODO：R8 导出 360 帧 PNG 序列（00_需求.md 要求用 ffmpeg 合成 MP4 H.264 yuv420p 30fps）；
 *       R9 进度/取消/完成提示；R10 分辨率 1920×1080 默认 + 1280×720；R11 文件名含时间戳。 */
window.SY = window.SY || {};
window.SY.TIMELINE = window.SY.TIMELINE || {};
window.SY.exportFrames = async function (_opts) {
  throw new Error('TASK: 实现 exportFrames({ width, height, start, count, fps, onProgress, isCancelled }) → { frames, width, height, zip, zipEntries }');
};
window.SY.exportStamp = function () {
  const d = new Date(), p = function (n) { return String(n).padStart(2, '0'); };
  return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
};
window.SY.downloadBlob = function (blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
};
window.__exportProbe = async function () { throw new Error('TASK: 见 SY.exportFrames'); };
