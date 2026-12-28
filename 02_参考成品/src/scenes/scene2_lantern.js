/* 第二幕 灯火可亲（2–4s）：两盏灯笼由暗到亮，摆动，中央"灯火可亲"。
 */
(function (global) {
  'use strict';
  const SY = (global.SY = global.SY || {});
  const P = SY.PALETTE;

  function drawLantern(ctx, x, topY, scale, lit, sway) {
    ctx.save();
    ctx.translate(x, topY);
    ctx.rotate(sway);
    ctx.scale(scale, scale);

    // 挂绳
    ctx.strokeStyle = '#caa15a';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 112); ctx.stroke();

    // 顶盖
    SY.fillRoundRect(ctx, -62, 104, 124, 26, 8, SY.goldGradient(ctx, 104, 132));

    // 灯身
    const cy = 262, rx = 122, ry = 148;
    const rg = ctx.createRadialGradient(-34, cy - 50, 12, 0, cy, rx * 1.35);
    rg.addColorStop(0, lit > 0.55 ? '#ff6a42' : '#d8412c');
    rg.addColorStop(0.5, '#c22026');
    rg.addColorStop(1, '#6f0d12');
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.ellipse(0, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();

    // 灯骨（经线）
    ctx.strokeStyle = 'rgba(255,226,160,' + (0.28 + 0.34 * lit).toFixed(3) + ')';
    ctx.lineWidth = 2.4;
    const ks = [0.22, 0.55, 0.85];
    for (let i = 0; i < ks.length; i++) {
      ctx.beginPath(); ctx.ellipse(0, cy, rx * ks[i], ry, 0, 0, Math.PI * 2); ctx.stroke();
    }

    // 高光
    ctx.fillStyle = 'rgba(255,240,200,' + (0.10 + 0.14 * lit).toFixed(3) + ')';
    ctx.beginPath(); ctx.ellipse(-40, cy - 62, 24, 46, -0.35, 0, Math.PI * 2); ctx.fill();

    // 底盖
    SY.fillRoundRect(ctx, -50, cy + ry - 6, 100, 26, 8, SY.goldGradient(ctx, cy + ry - 6, cy + ry + 24));

    // 流苏
    ctx.strokeStyle = '#e6b95c';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, cy + ry + 20); ctx.lineTo(0, cy + ry + 54); ctx.stroke();
    ctx.fillStyle = '#e8c15f';
    ctx.beginPath(); ctx.arc(0, cy + ry + 62, 10, 0, Math.PI * 2); ctx.fill();
    for (let i = -2; i <= 2; i++) {
      ctx.strokeStyle = (i % 2 === 0) ? '#e8c15f' : '#d9452e';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(i * 4, cy + ry + 70);
      ctx.quadraticCurveTo(i * 9, cy + ry + 104, i * 7 + (i >= 0 ? 4 : -4), cy + ry + 138);
      ctx.stroke();
    }
    ctx.restore();
  }

  SY.scenes = SY.scenes || [];
  SY.scenes.push({
    key: 'lantern',
    draw: function (ctx, t, p) {
      const light = SY.easeOutCubic(SY.clamp(p / 0.42, 0, 1));
      const pulse = 0.92 + 0.08 * Math.sin(t * 3.1);
      const L = light * pulse;

      const lamps = [
        { x: 470, topY: 14, scale: 1.0, phase: 0 },
        { x: 1450, topY: 14, scale: 0.86, phase: 1.1 }
      ];
      for (let i = 0; i < lamps.length; i++) {
        const lp = lamps[i];
        const sway = Math.sin(t * 1.55 + lp.phase) * 0.038;
        const gy = lp.topY + 262 * lp.scale;
        const g = ctx.createRadialGradient(lp.x, gy, 20, lp.x, gy, 420 * lp.scale);
        g.addColorStop(0, SY.rgba('#ffb347', 0.42 * L));
        g.addColorStop(0.5, SY.rgba('#e0402a', 0.18 * L));
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(lp.x - 440 * lp.scale, gy - 440 * lp.scale, 880 * lp.scale, 880 * lp.scale);
        drawLantern(ctx, lp.x, lp.topY, lp.scale, L, sway);
      }

      // 中央主标题
      const ta = 0.35 + 0.65 * light;
      SY.drawText(ctx, '灯火可亲', 960, 520, {
        size: 144, spacing: 22, color: SY.goldGradient(ctx, 448, 592), alpha: ta,
        shadow: { color: 'rgba(0,0,0,0.55)', blur: 24, y: 12 }
      });
      SY.drawText(ctx, '丙午新春 · 万家灯火', 960, 636, {
        size: 36, spacing: 12, color: '#f6dcab', alpha: 0.4 + 0.6 * light,
        shadow: { color: 'rgba(0,0,0,0.5)', blur: 10, y: 4 }
      });
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
