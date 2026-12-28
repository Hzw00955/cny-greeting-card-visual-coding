/* 起始工程：渲染桩。参考成品里 drawFrame 是纯函数 renderAt(t) 的载体。
 * TODO：按 00_需求.md 的 R1–R6 实现六幕绘制与幕间交叉淡入。 */
window.SY = window.SY || {};
window.SY.drawFrame = function (ctx, t) {
  const T = window.SY.TIMELINE;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#2a0b10';
  ctx.fillRect(0, 0, T.width, T.height);
  ctx.fillStyle = '#f4cf7d';
  ctx.font = '700 88px KaiTi, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TODO: draw frame at t=' + Number(t).toFixed(2), T.width / 2, T.height / 2);
};
