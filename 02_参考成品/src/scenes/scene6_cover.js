/* 第六幕 封面定格（10–12s）：团花水印、主标题"雪夜剪纸"、副题与落款印章、轻雪定格。
 */
(function (global) {
  'use strict';
  const SY = (global.SY = global.SY || {});
  const P = SY.PALETTE;

  SY.scenes = SY.scenes || [];
  SY.scenes.push({
    key: 'cover',
    draw: function (ctx, t, p) {
      const fin = SY.easeOutCubic(SY.clamp(p / 0.55, 0, 1));
      const rise = (1 - fin) * 22;

      // 背景团花水印
      const fl = SY.windowFlowerLayer();
      ctx.save();
      ctx.globalAlpha = ctx.globalAlpha * (0.14 + 0.06 * fin);
      ctx.drawImage(fl, 960 - 340, 505 - 340 + rise, 680, 680);
      ctx.restore();

      // 轻雪
      SY.drawSnow(ctx, t, { count: 46, seed: 9901, minR: 1.2, maxR: 3.4, speed: 46, drift: 60, alphaMin: 0.25, alphaMax: 0.6 });

      // 上方小字
      SY.drawText(ctx, '丙午贺卡', 960, 272 + rise, {
        size: 82, spacing: 30, color: '#f6d27a', alpha: fin,
        shadow: { color: 'rgba(0,0,0,0.5)', blur: 16, y: 6 }
      });

      // 主标题
      SY.drawText(ctx, '雪夜剪纸', 960, 470 + rise, {
        size: 218, spacing: 34, color: SY.goldGradient(ctx, 330, 610), alpha: fin,
        shadow: { color: 'rgba(0,0,0,0.62)', blur: 34, y: 16 }
      });

      // 分隔线 + 菱形
      ctx.save();
      ctx.globalAlpha = ctx.globalAlpha * fin;
      ctx.strokeStyle = 'rgba(246,210,122,0.8)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(700, 612); ctx.lineTo(920, 612); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(1000, 612); ctx.lineTo(1220, 612); ctx.stroke();
      ctx.fillStyle = P.gold;
      ctx.save(); ctx.translate(960, 612); ctx.rotate(Math.PI / 4); ctx.fillRect(-8, -8, 16, 16); ctx.restore();
      ctx.restore();

      // 副标题
      SY.drawText(ctx, '雪落窗花暖 · 灯火照团圆', 960, 672 + rise, {
        size: 46, spacing: 12, color: '#fbe7bb', alpha: fin * 0.95,
        shadow: { color: 'rgba(0,0,0,0.5)', blur: 12, y: 6 }
      });

      // 底部元信息
      SY.drawText(ctx, '2026 丙午马年 · 6 幕 · 12 秒 · 1920×1080 · 纯代码生成', 960, 824, {
        size: 30, spacing: 8, color: '#e8c98f', alpha: fin * 0.9,
        shadow: { color: 'rgba(0,0,0,0.5)', blur: 8, y: 4 }
      });

      // 印章
      const sp = SY.easeOutBack(SY.clamp((p - 0.30) / 0.20, 0, 1));
      if (sp > 0.001) {
        SY.drawSeal(ctx, 1528, 502, 112, ['丙午', '大吉'], { alpha: 1, scale: sp, rotate: 0.05 });
      }
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
