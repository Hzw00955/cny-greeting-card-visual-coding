/* 第五幕 贺词落款（8–10s）：洒金红纸上四列竖排贺词逐列显现，落款印章弹出。
 */
(function (global) {
  'use strict';
  const SY = (global.SY = global.SY || {});
  const P = SY.PALETTE;

  const PHRASES = ['丙午新春', '马到成功', '平安喜乐', '万事胜意'];
  const COL_X = [1260, 1050, 840, 630];
  const Y0 = 252, LH = 150, SIZE = 112;

  SY.scenes = SY.scenes || [];
  SY.scenes.push({
    key: 'blessing',
    draw: function (ctx, t, p) {
      const e = SY.easeOutCubic(SY.clamp(p / 0.35, 0, 1));
      const x = 400, y = 110, w = 1120, h = 860;

      // 纸幅
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 54; ctx.shadowOffsetY = 26;
      SY.fillRoundRect(ctx, x, y, w, h, 14, '#86141a');
      ctx.restore();

      // 纸面渐变
      const pg = ctx.createLinearGradient(0, y, 0, y + h);
      pg.addColorStop(0, '#7a1017');
      pg.addColorStop(0.5, '#8f181d');
      pg.addColorStop(1, '#741016');
      SY.fillRoundRect(ctx, x, y, w, h, 14, pg);

      // 洒金小屑
      for (let i = 0; i < 64; i++) {
        const rnd = SY.mulberry32(SY.seedFor(5150, i));
        const fx = x + 26 + rnd() * (w - 52);
        const fy = y + 26 + rnd() * (h - 52);
        const fr = 1 + rnd() * 2.2;
        ctx.fillStyle = SY.rgba(P.goldBright, 0.10 + rnd() * 0.20);
        ctx.beginPath(); ctx.arc(fx, fy, fr, 0, Math.PI * 2); ctx.fill();
      }

      // 双线金框
      ctx.strokeStyle = 'rgba(246,210,122,0.85)'; ctx.lineWidth = 4;
      SY.roundRectPath(ctx, x + 26, y + 26, w - 52, h - 52, 6); ctx.stroke();
      ctx.strokeStyle = 'rgba(246,210,122,0.45)'; ctx.lineWidth = 1.6;
      SY.roundRectPath(ctx, x + 40, y + 40, w - 80, h - 80, 4); ctx.stroke();

      // 四角回纹
      ctx.strokeStyle = 'rgba(246,210,122,0.8)'; ctx.lineWidth = 3;
      const corners = [[x + 62, y + 62, 1, 1], [x + w - 62, y + 62, -1, 1], [x + 62, y + h - 62, 1, -1], [x + w - 62, y + h - 62, -1, -1]];
      for (let i = 0; i < corners.length; i++) {
        const c = corners[i];
        ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(c[2], c[3]);
        ctx.beginPath(); ctx.moveTo(0, 34); ctx.lineTo(0, 0); ctx.lineTo(34, 0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(10, 46); ctx.lineTo(10, 10); ctx.lineTo(46, 10); ctx.stroke();
        ctx.restore();
      }

      // 四列竖排贺词（右起左行）
      for (let j = 0; j < PHRASES.length; j++) {
        const phrase = PHRASES[j];
        const cj = SY.clamp((p - 0.04 - j * 0.10) / 0.30, 0, 1);
        const chars = Array.from(phrase);
        const alphas = chars.map(function (_, k) { return SY.clamp(cj * 4 - k, 0, 1); });
        SY.drawVerticalText(ctx, phrase, COL_X[j], Y0, {
          size: SIZE, lineHeight: LH, color: SY.goldGradient(ctx, Y0 - 70, Y0 + 3 * LH + 70),
          charAlpha: alphas, alpha: 0.25 + 0.75 * e,
          shadow: { color: 'rgba(40,6,6,0.6)', blur: 10, y: 5 }
        });
      }

      // 落款印章（p > 0.58 弹出）
      const sp = SY.easeOutBack(SY.clamp((p - 0.58) / 0.16, 0, 1));
      if (sp > 0.001) {
        SY.drawSeal(ctx, 1352, 824, 118, ['丙午', '大吉'], { alpha: 0.9 + 0.1 * e, scale: sp, rotate: -0.03 });
      }
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
