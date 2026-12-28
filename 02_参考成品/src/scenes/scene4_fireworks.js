/* 第四幕 烟花绽放（6–8s）：夜空六组烟花按固定时刻与种子绽放，城市剪影与窗灯。
 */
(function (global) {
  'use strict';
  const SY = (global.SY = global.SY || {});

  // 固定 6 组烟花（时间 t0、位置、颜色、最大半径、粒子数、种子）
  const BURSTS = [
    { t0: 6.10, x: 430,  y: 360, color: '#ffd47a', maxR: 250, n: 64, seed: 101 },
    { t0: 6.38, x: 1500, y: 300, color: '#ff7a52', maxR: 230, n: 60, seed: 202 },
    { t0: 6.66, x: 830,  y: 250, color: '#ffe9b4', maxR: 260, n: 70, seed: 303 },
    { t0: 6.92, x: 1175, y: 390, color: '#ffb347', maxR: 210, n: 56, seed: 404 },
    { t0: 7.18, x: 640,  y: 470, color: '#ff5a40', maxR: 185, n: 48, seed: 505 },
    { t0: 7.42, x: 1360, y: 470, color: '#ffd47a', maxR: 175, n: 44, seed: 606 }
  ];

  function drawBurst(ctx, b, t) {
    const tau = t - b.t0;
    if (tau < -0.02) return;
    const tt = Math.max(tau, 0);
    const grow = 1 - Math.exp(-2.4 * tt);
    const fade = SY.clamp(1 - tt / 1.45, 0, 1);
    if (fade <= 0) return;
    const born = SY.easeOutCubic(SY.clamp(tt / 0.10, 0, 1));
    const r = b.maxR * grow;
    const g = ctx.globalAlpha;

    // 中心闪光
    const fg = ctx.createRadialGradient(b.x, b.y, 2, b.x, b.y, 90 * Math.max(0.05, born));
    fg.addColorStop(0, SY.rgba('#fff7dc', 0.85 * fade * born));
    fg.addColorStop(0.4, SY.rgba(b.color, 0.40 * fade * born));
    fg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.arc(b.x, b.y, 90 * Math.max(0.05, born), 0, Math.PI * 2); ctx.fill();

    for (let j = 0; j < b.n; j++) {
      const rnd = SY.mulberry32(SY.seedFor(b.seed, j));
      const ang = (j / b.n) * Math.PI * 2 + (rnd() - 0.5) * 0.22;
      const sp = 0.72 + rnd() * 0.42;
      const rr = r * sp;
      const gravity = 16 * tt * tt * (0.5 + rnd() * 0.5);
      const px = b.x + Math.cos(ang) * rr;
      const py = b.y + Math.sin(ang) * rr + gravity;
      const tr = Math.max(0, rr * 0.82);
      const tx = b.x + Math.cos(ang) * tr;
      const ty = b.y + Math.sin(ang) * tr + gravity * 0.85;
      ctx.strokeStyle = SY.rgba(b.color, 0.9 * fade);
      ctx.lineWidth = 2.6 + 1.8 * (1 - grow);
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(px, py); ctx.stroke();
      ctx.fillStyle = SY.rgba('#fff7dc', 0.92 * fade);
      ctx.beginPath(); ctx.arc(px, py, 2.4 + 1.2 * sp, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = g;
  }

  SY.scenes = SY.scenes || [];
  SY.scenes.push({
    key: 'fireworks',
    draw: function (ctx, t, p) {
      const e = SY.easeOutCubic(SY.clamp(p / 0.4, 0, 1));

      // 城市剪影
      ctx.fillStyle = '#170812';
      ctx.beginPath();
      ctx.moveTo(0, 1080); ctx.lineTo(0, 930);
      const hs = [
        [0, 930, 140, 90], [140, 900, 120, 120], [260, 940, 150, 80], [410, 910, 110, 110],
        [520, 935, 170, 85], [690, 895, 130, 125], [820, 925, 150, 95], [970, 905, 140, 115],
        [1110, 935, 160, 85], [1270, 900, 130, 120], [1400, 930, 150, 90], [1550, 905, 140, 115],
        [1690, 935, 120, 85], [1810, 910, 110, 110]
      ];
      for (let i = 0; i < hs.length; i++) {
        const h = hs[i];
        ctx.lineTo(h[0], h[1]);
        ctx.lineTo(h[0] + h[2], h[1]);
      }
      ctx.lineTo(1920, 930); ctx.lineTo(1920, 1080); ctx.closePath(); ctx.fill();

      // 塔
      ctx.fillRect(880, 800, 36, 140);
      ctx.beginPath(); ctx.moveTo(860, 810); ctx.lineTo(898, 748); ctx.lineTo(936, 810); ctx.closePath(); ctx.fill();
      ctx.fillRect(888, 700, 20, 60);
      ctx.beginPath(); ctx.moveTo(878, 706); ctx.lineTo(898, 672); ctx.lineTo(918, 706); ctx.closePath(); ctx.fill();

      // 窗灯
      ctx.fillStyle = 'rgba(255,196,110,0.85)';
      const wins = [
        [30, 955], [80, 955], [165, 925], [210, 925], [290, 962], [340, 962], [445, 935], [480, 935],
        [560, 958], [610, 958], [720, 920], [770, 920], [850, 948], [900, 948], [1010, 930], [1060, 930],
        [1145, 960], [1195, 960], [1300, 925], [1340, 925], [1440, 955], [1490, 955], [1590, 928], [1630, 928],
        [1725, 958], [1760, 958], [1850, 936], [1885, 936]
      ];
      for (let i = 0; i < wins.length; i++) ctx.fillRect(wins[i][0], wins[i][1], 16, 20);

      // 烟花
      for (let i = 0; i < BURSTS.length; i++) drawBurst(ctx, BURSTS[i], t);

      // 主标题
      SY.drawText(ctx, '岁岁平安', 960, 640, {
        size: 152, spacing: 30, color: SY.goldGradient(ctx, 566, 716), alpha: 0.4 + 0.6 * e,
        shadow: { color: 'rgba(0,0,0,0.6)', blur: 26, y: 12 }
      });
      SY.drawText(ctx, '爆竹声里 · 又是一年春', 960, 756, {
        size: 34, spacing: 12, color: '#f3dcae', alpha: 0.35 + 0.65 * e,
        shadow: { color: 'rgba(0,0,0,0.55)', blur: 10, y: 4 }
      });
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
