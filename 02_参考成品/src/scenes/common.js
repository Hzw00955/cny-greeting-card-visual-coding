/* 雪夜剪纸·丙午贺卡 — scenes/common.js
 * 调色板、颜色工具、文字（含字距）、印章、雪花、窗花图层与圆角矩形工具。
 * 所有绘制坐标以 1920×1080 逻辑画布为准。
 */
(function (global) {
  'use strict';
  const SY = (global.SY = global.SY || {});

  SY.PALETTE = {
    gold: '#f4cf7d',
    goldBright: '#ffe9b4',
    goldDeep: '#c8963e',
    amber: '#ffb347',
    red: '#c22026',
    redDeep: '#7d1015',
    redDark: '#4c0c10',
    redBright: '#e03a2c',
    ink: '#1b0608',
    paper: '#f3e2c0',
    cream: '#fff6e3',
    snow: '#ffffff',
    warmGlow: '#ffcf6b',
    seal: '#d2201c'
  };

  SY.FONT_KAI = '"KaiTi", "STKaiti", "SimSun", "Noto Serif SC", "Songti SC", serif';
  SY.FONT_SANS = '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", "Segoe UI", sans-serif';

  /* ---------- 颜色 ---------- */
  SY.hexToRgb = function (hex) {
    let h = String(hex).replace('#', '');
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  SY.rgbToCss = function (rgb, a) {
    return 'rgba(' + Math.round(rgb[0]) + ',' + Math.round(rgb[1]) + ',' + Math.round(rgb[2]) + ',' + (a === undefined ? 1 : a) + ')';
  };
  SY.mixColor = function (a, b, k) {
    const A = SY.hexToRgb(a), B = SY.hexToRgb(b);
    const out = [0, 1, 2].map(function (i) { return Math.round(A[i] + (B[i] - A[i]) * k); });
    return '#' + out.map(function (v) { return v.toString(16).padStart(2, '0'); }).join('');
  };
  SY.rgba = function (hex, alpha) { return SY.rgbToCss(SY.hexToRgb(hex), alpha); };

  SY.goldGradient = function (ctx, y0, y1) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, '#fff6da');
    g.addColorStop(0.45, '#f6d27a');
    g.addColorStop(1, '#d79a3c');
    return g;
  };

  /* ---------- 圆角矩形 ---------- */
  SY.roundRectPath = function (ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  };
  SY.fillRoundRect = function (ctx, x, y, w, h, r, fill) {
    SY.roundRectPath(ctx, x, y, w, h, r);
    if (fill) ctx.fillStyle = fill;
    ctx.fill();
  };

  /* ---------- 离屏图层 ---------- */
  SY.makeLayer = function (w, h, drawFn) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const cc = c.getContext('2d');
    drawFn(cc);
    return c;
  };

  /* ---------- 文字（手动字距，避免依赖 ctx.letterSpacing） ---------- */
  // opts: size, weight, font, color, align('center'|'left'|'right'), spacing, alpha, shadow{color,blur,x,y}, baseline
  SY.drawText = function (ctx, text, x, y, opts) {
    const o = opts || {};
    const size = o.size || 48;
    const weight = o.weight || '700';
    const font = o.font || SY.FONT_KAI;
    const spacing = o.spacing || 0;
    const align = o.align || 'center';
    const alpha = o.alpha === undefined ? 1 : o.alpha;
    if (alpha <= 0) return;
    const prevA = ctx.globalAlpha;
    ctx.save();
    ctx.globalAlpha = prevA * alpha;
    ctx.font = weight + ' ' + size + 'px ' + font;
    ctx.textBaseline = o.baseline || 'middle';
    ctx.textAlign = 'left';
    if (o.shadow) {
      ctx.shadowColor = o.shadow.color || 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = o.shadow.blur === undefined ? 18 : o.shadow.blur;
      ctx.shadowOffsetX = o.shadow.x || 0;
      ctx.shadowOffsetY = o.shadow.y === undefined ? 10 : o.shadow.y;
    }
    const chars = Array.from(String(text));
    const widths = chars.map(function (c) { return ctx.measureText(c).width; });
    const total = widths.reduce(function (s, w) { return s + w; }, 0) + spacing * Math.max(0, chars.length - 1);
    let startX = x - total / 2;
    if (align === 'left') startX = x;
    else if (align === 'right') startX = x - total;
    ctx.fillStyle = o.color === undefined ? SY.PALETTE.gold : o.color;
    let cx = startX;
    for (let i = 0; i < chars.length; i++) {
      ctx.fillText(chars[i], cx, y);
      cx += widths[i] + spacing;
    }
    ctx.restore();
  };

  // 竖排文字：从 yStart 向下排，x 为列中心。
  // opts: size, weight, font, color, lineHeight, charAlpha（每个字的 alpha 数组）, shadow, alpha
  SY.drawVerticalText = function (ctx, text, x, yStart, opts) {
    const o = opts || {};
    const size = o.size || 96;
    const weight = o.weight || '700';
    const font = o.font || SY.FONT_KAI;
    const lineHeight = o.lineHeight || size * 1.12;
    const alpha = o.alpha === undefined ? 1 : o.alpha;
    const chars = Array.from(String(text));
    const g = ctx.globalAlpha;
    ctx.save();
    ctx.font = weight + ' ' + size + 'px ' + font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = o.color === undefined ? SY.PALETTE.gold : o.color;
    if (o.shadow) {
      ctx.shadowColor = o.shadow.color || 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = o.shadow.blur === undefined ? 12 : o.shadow.blur;
      ctx.shadowOffsetX = o.shadow.x || 0;
      ctx.shadowOffsetY = o.shadow.y === undefined ? 5 : o.shadow.y;
    }
    for (let i = 0; i < chars.length; i++) {
      const ca = Array.isArray(o.charAlpha) ? o.charAlpha[i] : 1;
      if (ca <= 0) continue;
      ctx.globalAlpha = g * alpha * ca;
      ctx.fillText(chars[i], x, yStart + i * lineHeight);
    }
    ctx.restore();
  };

  /* ---------- 印章 ---------- */
  // rows: 每行字符串（如 ['丙午','大吉']）；size: 边长；返回绘制。
  SY.drawSeal = function (ctx, x, y, size, rows, opts) {
    const o = opts || {};
    const alpha = o.alpha === undefined ? 1 : o.alpha;
    const scale = o.scale === undefined ? 1 : o.scale;
    const rot = o.rotate || 0;
    if (alpha <= 0 || scale <= 0) return;
    const g = ctx.globalAlpha;
    ctx.save();
    ctx.globalAlpha = g * alpha;
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);
    const half = size / 2;
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = size * 0.16;
    ctx.shadowOffsetY = size * 0.06;
    SY.fillRoundRect(ctx, -half, -half, size, size, size * 0.12, o.fill || SY.PALETTE.seal);
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.strokeStyle = o.border || SY.PALETTE.goldBright;
    ctx.lineWidth = Math.max(2, size * 0.045);
    SY.roundRectPath(ctx, -half + size * 0.08, -half + size * 0.08, size * 0.84, size * 0.84, size * 0.07);
    ctx.stroke();
    const n = rows.length;
    const cell = size * 0.36;
    ctx.fillStyle = o.color || '#fff3d2';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = (o.weight || '700') + ' ' + Math.round(size * (n > 1 ? 0.30 : 0.52)) + 'px ' + (o.font || SY.FONT_KAI);
    for (let r = 0; r < n; r++) {
      const chars = Array.from(rows[r]);
      const m = chars.length;
      for (let c = 0; c < m; c++) {
        ctx.fillText(chars[c], (c - (m - 1) / 2) * cell, (r - (n - 1) / 2) * cell + size * 0.012);
      }
    }
    ctx.restore();
  };

  /* ---------- 雪花（确定性；由 t 直接算位置，不依赖上一帧） ---------- */
  // opts: count, seed, minR, maxR, speed, drift, alphaMin, alphaMax
  SY.drawSnow = function (ctx, t, opts) {
    const o = opts || {};
    const count = o.count || 140;
    const seed = o.seed || 20260101;
    const minR = o.minR || 1.4;
    const maxR = o.maxR || 4.4;
    const speed = o.speed || 80;
    const driftMax = o.drift || 90;
    const alphaMin = o.alphaMin || 0.45;
    const alphaMax = o.alphaMax || 0.95;
    const W = 1920, H = 1080;
    const g = ctx.globalAlpha;
    for (let i = 0; i < count; i++) {
      const rnd = SY.mulberry32(SY.seedFor(seed, i));
      const x0 = rnd() * W;
      const phase = rnd();
      const sp = 0.55 + rnd() * 0.9;
      const rr = minR + rnd() * (maxR - minR);
      const drift = (rnd() - 0.5) * driftMax;
      const alpha = alphaMin + rnd() * (alphaMax - alphaMin);
      const y = ((phase * (H + 80) + t * speed * sp) % (H + 80)) - 40;
      const x = ((x0 + Math.sin(t * 0.7 + i * 1.37) * drift * 0.5) % W + W) % W;
      ctx.globalAlpha = g * alpha;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, rr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = g;
  };

  /* ---------- 窗花图层（720×720 离屏，中心 360,360） ---------- */
  let flowerLayer = null;
  SY.windowFlowerLayer = function () {
    if (flowerLayer) return flowerLayer;
    flowerLayer = SY.makeLayer(720, 720, function (c) {
      c.translate(360, 360);
      // 外圈 24 花瓣
      for (let i = 0; i < 24; i++) {
        c.save();
        c.rotate(i * Math.PI / 12);
        const g = c.createLinearGradient(0, -354, 0, -292);
        g.addColorStop(0, '#ffe9b4');
        g.addColorStop(1, '#dfa64a');
        c.fillStyle = g;
        c.beginPath();
        c.ellipse(0, -322, 14, 32, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
      // 主盘（金色渐变）
      const rg = c.createRadialGradient(0, -50, 40, 0, 0, 304);
      rg.addColorStop(0, '#ffe6ab');
      rg.addColorStop(0.5, '#f3c76d');
      rg.addColorStop(1, '#cf953a');
      c.fillStyle = rg;
      c.beginPath();
      c.arc(0, 0, 292, 0, Math.PI * 2);
      c.fill();
      // 镂空（destination-out）
      c.globalCompositeOperation = 'destination-out';
      c.fillStyle = '#000';
      c.strokeStyle = '#000';
      c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 281, 0, Math.PI * 2); c.stroke();
      c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 198, 0, Math.PI * 2); c.stroke();
      c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 132, 0, Math.PI * 2); c.stroke();
      for (let i = 0; i < 12; i++) {
        c.save();
        c.rotate(i * Math.PI / 6);
        c.beginPath();
        c.moveTo(0, -206);
        c.bezierCurveTo(-30, -232, -26, -272, 0, -272);
        c.bezierCurveTo(26, -272, 30, -232, 0, -206);
        c.closePath();
        c.fill();
        c.beginPath();
        c.moveTo(0, -142);
        c.bezierCurveTo(-20, -158, -18, -188, 0, -188);
        c.bezierCurveTo(18, -188, 20, -158, 0, -142);
        c.closePath();
        c.fill();
        c.restore();
        c.save();
        c.rotate(i * Math.PI / 6 + Math.PI / 12);
        c.beginPath(); c.arc(0, -238, 6.5, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(0, -164, 4.5, 0, Math.PI * 2); c.fill();
        c.restore();
      }
      // 中心"福"字镂空
      c.font = '700 150px ' + SY.FONT_KAI;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('福', 0, 6);
      c.globalCompositeOperation = 'source-over';
    });
    return flowerLayer;
  };
})(typeof window !== 'undefined' ? window : globalThis);
