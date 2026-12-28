/* 第一幕 窗花初临（0–2s）：团花窗花自上方滑入、旋转落定、中心"福"字镂空。
 * 依赖：common.js（windowFlowerLayer、drawSnow、drawText）。
 */
(function (global) {
  'use strict';
  const SY = (global.SY = global.SY || {});
  const P = SY.PALETTE;

  SY.scenes = SY.scenes || [];
  SY.scenes.push({
    key: 'window',
    draw: function (ctx, t, p) {
      const settle = SY.easeOutCubic(SY.clamp(p / 0.72, 0, 1));
      const yOff = SY.lerp(140, 0, settle);
      const scale = SY.lerp(0.84, 1, settle);
      const rot = SY.lerp(-0.09, 0, settle);
      const light = 0.55 + 0.45 * SY.easeOutCubic(SY.clamp(p / 0.5, 0, 1));
      const cx = 960, cy = 520;

      // 中心辉光
      const g = ctx.createRadialGradient(cx, cy, 60, cx, cy, 520);
      g.addColorStop(0, SY.rgba(P.gold, 0.30 * light));
      g.addColorStop(0.55, SY.rgba(P.redBright, 0.12 * light));
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - 560, cy - 560, 1120, 1120);

      // 四角小菱形角饰（呼吸式淡入）
      const cornerA = 0.35 + 0.45 * light;
      const pts = [[344, 268], [1576, 268], [344, 822], [1576, 822]];
      for (let i = 0; i < pts.length; i++) {
        ctx.save();
        ctx.translate(pts[i][0], pts[i][1]);
        ctx.rotate(Math.PI / 4);
        ctx.globalAlpha = ctx.globalAlpha * cornerA;
        ctx.fillStyle = P.gold;
        ctx.fillRect(-9, -9, 18, 18);
        ctx.restore();
      }

      // 团花窗花
      const layer = SY.windowFlowerLayer();
      ctx.save();
      ctx.translate(cx, cy + yOff);
      ctx.rotate(rot);
      ctx.scale(scale, scale);
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 60;
      ctx.shadowOffsetY = 28;
      ctx.drawImage(layer, -360, -360);
      ctx.restore();

      // 少量金色"纸屑雪"
      SY.drawSnow(ctx, t, { count: 26, seed: 1101, minR: 1.0, maxR: 2.4, speed: 40, drift: 50, alphaMin: 0.18, alphaMax: 0.45 });

      // 顶部小祝语
      SY.drawText(ctx, '一纸窗花 · 万象更新', cx, 128, {
        size: 34, spacing: 12, color: P.goldBright,
        alpha: 0.55 + 0.45 * light,
        shadow: { color: 'rgba(0,0,0,0.5)', blur: 10, y: 4 }
      });
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
