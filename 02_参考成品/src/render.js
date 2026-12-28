/* 雪夜剪纸·丙午贺卡 — render.js
 * SY.drawFrame(ctx, t)：纯函数式逐帧渲染（1920×1080 逻辑坐标）。
 * 绘制顺序：背景渐变与纸纹 → 六幕交叉淡入 → 金框 → 幕标与短句。
 * 不读系统时间、不读随机数，同一 t 必得同一像素。
 */
(function (global) {
  'use strict';
  const SY = (global.SY = global.SY || {});
  const TL = SY.TIMELINE;
  const P = SY.PALETTE;

  let grainCanvas = null;
  function getGrain() {
    if (grainCanvas) return grainCanvas;
    grainCanvas = SY.makeLayer(320, 180, function (c) {
      const rnd = SY.mulberry32(424242);
      for (let i = 0; i < 2600; i++) {
        const x = rnd() * 320, y = rnd() * 180;
        const a = rnd();
        c.fillStyle = (i % 2 === 0)
          ? 'rgba(255,255,255,' + (a * 0.14).toFixed(3) + ')'
          : 'rgba(0,0,0,' + (a * 0.18).toFixed(3) + ')';
        c.fillRect(x, y, 1.3, 1.3);
      }
    });
    return grainCanvas;
  }

  function bgColorsAt(t) {
    const info = SY.actAt(t);
    const i = info.index;
    const cur = TL.backgrounds[i];
    const next = TL.backgrounds[Math.min(i + 1, TL.backgrounds.length - 1)];
    const k = i >= TL.backgrounds.length - 1 ? 0 : SY.easeInOutCubic(SY.clamp((info.p - 0.84) / 0.16, 0, 1));
    return {
      top: SY.mixColor(cur.top, next.top, k),
      bottom: SY.mixColor(cur.bottom, next.bottom, k),
      glow: SY.mixColor(cur.glow, next.glow, k)
    };
  }

  function drawBackground(ctx, t) {
    const c = bgColorsAt(t);
    const g = ctx.createLinearGradient(0, 0, 0, TL.height);
    g.addColorStop(0, c.top);
    g.addColorStop(1, c.bottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, TL.width, TL.height);

    const rg = ctx.createRadialGradient(960, 470, 40, 960, 470, 980);
    rg.addColorStop(0, SY.rgba(c.glow, 0.62));
    rg.addColorStop(0.55, SY.rgba(c.glow, 0.22));
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, TL.width, TL.height);

    const grain = getGrain();
    if (grain) {
      ctx.save();
      ctx.globalAlpha = 0.05;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(grain, 0, 0, TL.width, TL.height);
      ctx.restore();
    }

    const vg = ctx.createRadialGradient(960, 500, 300, 960, 500, 1100);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.52)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, TL.width, TL.height);
  }

  function drawScenes(ctx, t) {
    const scenes = SY.scenes || [];
    const T = TL.transition;
    for (let i = 0; i < scenes.length; i++) {
      const a = TL.acts[i];
      const inA = i === 0 ? 1 : SY.smoothstep(a.start - T, a.start, t);
      const outA = i === scenes.length - 1 ? 1 : 1 - SY.smoothstep(a.end - T, a.end, t);
      const alpha = Math.min(inA, outA);
      if (alpha <= 0.001) continue;
      const p = SY.clamp((t - a.start) / (a.end - a.start), 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      scenes[i].draw(ctx, t, p);
      ctx.restore();
    }
  }

  function drawFrameBorder(ctx) {
    const g = ctx.globalAlpha;
    ctx.save();
    ctx.strokeStyle = P.gold;
    ctx.globalAlpha = g * 0.82; ctx.lineWidth = 2.6;
    ctx.strokeRect(38, 38, TL.width - 76, TL.height - 76);
    ctx.globalAlpha = g * 0.50; ctx.lineWidth = 1.2;
    ctx.strokeRect(54, 54, TL.width - 108, TL.height - 108);
    ctx.globalAlpha = g * 0.80;
    ctx.fillStyle = P.gold;
    const pts = [[54, 54], [TL.width - 54, 54], [54, TL.height - 54], [TL.width - 54, TL.height - 54]];
    for (let i = 0; i < pts.length; i++) {
      const pt = pts[i];
      ctx.save();
      ctx.translate(pt[0], pt[1]);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-6, -6, 12, 12);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawOverlay(ctx, t) {
    const info = SY.actAt(t);
    const a = info.act;
    const cn = ['一', '二', '三', '四', '五', '六'][a.id - 1];
    const fadeIn = SY.smoothstep(0.02, 0.16, info.p);
    const fadeOut = 1 - SY.smoothstep(0.88, 1, info.p);
    const la = Math.max(0.25, Math.min(fadeIn, fadeOut));
    SY.drawText(ctx, '第' + cn + '幕 · ' + a.title, 118, 100, {
      size: 30, spacing: 6, weight: '600', font: SY.FONT_SANS, color: '#f0d59a',
      alpha: la * 0.9, align: 'left',
      shadow: { color: 'rgba(0,0,0,0.5)', blur: 8, y: 3 }
    });
    SY.drawText(ctx, a.caption, 960, 1012, {
      size: 32, spacing: 10, color: '#f5deb0', alpha: la * 0.92,
      shadow: { color: 'rgba(0,0,0,0.55)', blur: 10, y: 4 }
    });
  }

  // 公开：按 1920×1080 逻辑坐标绘制第 t 帧。调用方负责清屏与坐标变换。
  SY.drawFrame = function (ctx, t) {
    const tt = SY.clamp(Number(t) || 0, 0, TL.duration);
    ctx.save();
    drawBackground(ctx, tt);
    drawScenes(ctx, tt);
    drawFrameBorder(ctx);
    drawOverlay(ctx, tt);
    ctx.restore();
  };

  // 便捷：把第 t 帧画到任意分辨率的 canvas（导出与离线抓帧用）。
  SY.drawFrameToCanvas = function (canvas, t) {
    const ctx = canvas.getContext('2d', { alpha: false });
    ctx.save();
    ctx.setTransform(canvas.width / TL.width, 0, 0, canvas.height / TL.height, 0, 0);
    SY.drawFrame(ctx, t);
    ctx.restore();
    return canvas;
  };
})(typeof window !== 'undefined' ? window : globalThis);
