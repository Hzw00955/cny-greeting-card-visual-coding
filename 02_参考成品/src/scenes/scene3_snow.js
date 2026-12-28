/* 第三幕 雪落庭院（4–6s）：月、屋檐积雪、院墙月洞门暖光里的小窗花、落雪。
 */
(function (global) {
  'use strict';
  const SY = (global.SY = global.SY || {});
  const P = SY.PALETTE;

  SY.scenes = SY.scenes || [];
  SY.scenes.push({
    key: 'snow',
    draw: function (ctx, t, p) {
      const e = SY.easeOutCubic(SY.clamp(p / 0.5, 0, 1));

      // 月
      const mg = ctx.createRadialGradient(1490, 205, 20, 1490, 205, 260);
      mg.addColorStop(0, 'rgba(255,240,200,0.42)');
      mg.addColorStop(1, 'rgba(255,240,200,0)');
      ctx.fillStyle = mg;
      ctx.fillRect(1200, -60, 580, 540);
      ctx.fillStyle = '#f7e7c0';
      ctx.beginPath(); ctx.arc(1490, 205, 86, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(210,185,140,0.45)';
      ctx.beginPath(); ctx.arc(1460, 185, 16, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(1515, 230, 11, 0, Math.PI * 2); ctx.fill();

      // 左屋与积雪
      ctx.fillStyle = '#1e080c';
      ctx.beginPath();
      ctx.moveTo(-30, 640); ctx.quadraticCurveTo(300, 560, 640, 700);
      ctx.lineTo(640, 792); ctx.lineTo(-30, 792); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#e9dcc4'; ctx.lineWidth = 18; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-10, 636); ctx.quadraticCurveTo(300, 558, 636, 696); ctx.stroke();

      // 右屋与积雪
      ctx.fillStyle = '#1e080c';
      ctx.beginPath();
      ctx.moveTo(1950, 610); ctx.quadraticCurveTo(1620, 540, 1290, 690);
      ctx.lineTo(1290, 792); ctx.lineTo(1950, 792); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#e9dcc4'; ctx.lineWidth = 18;
      ctx.beginPath(); ctx.moveTo(1930, 606); ctx.quadraticCurveTo(1620, 536, 1294, 686); ctx.stroke();

      // 院墙
      ctx.fillStyle = '#2a0b10'; ctx.fillRect(0, 780, 1920, 300);
      ctx.fillStyle = '#3a1014'; ctx.fillRect(0, 780, 1920, 26);
      ctx.strokeStyle = '#e9dcc4'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 776); ctx.lineTo(1920, 776); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,220,170,0.06)'; ctx.lineWidth = 2;
      for (let y = 840; y < 1080; y += 56) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1920, y); ctx.stroke(); }

      // 月洞门 + 暖光
      const gateX = 960, gateY = 868, gateR = 128;
      const sp = ctx.createRadialGradient(gateX, gateY, 30, gateX, gateY, 420);
      sp.addColorStop(0, 'rgba(255,200,110,0.40)');
      sp.addColorStop(1, 'rgba(255,200,110,0)');
      ctx.fillStyle = sp;
      ctx.fillRect(gateX - 440, gateY - 440, 880, 880);
      const gg = ctx.createRadialGradient(gateX - 26, gateY - 36, 10, gateX, gateY, gateR);
      gg.addColorStop(0, '#fff0bd');
      gg.addColorStop(0.55, '#ffc56b');
      gg.addColorStop(1, '#c6591f');
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(gateX, gateY, gateR, 0, Math.PI * 2); ctx.fill();

      // 门内小窗花
      const fl = SY.windowFlowerLayer();
      ctx.save();
      ctx.translate(gateX, gateY + 6);
      ctx.rotate(Math.sin(t * 0.6) * 0.02);
      ctx.drawImage(fl, -72, -72, 144, 144);
      ctx.restore();

      // 门框
      ctx.strokeStyle = '#e8c680'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(gateX, gateY, gateR, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(40,12,8,0.55)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(gateX, gateY, gateR + 9, 0, Math.PI * 2); ctx.stroke();

      // 落雪
      SY.drawSnow(ctx, t, { count: 150, seed: 4477, minR: 1.4, maxR: 4.6, speed: 86, drift: 100, alphaMin: 0.5, alphaMax: 0.95 });

      // 主标题
      SY.drawText(ctx, '瑞雪丰年', 960, 276, {
        size: 152, spacing: 30, color: SY.goldGradient(ctx, 200, 352), alpha: 0.35 + 0.65 * e,
        shadow: { color: 'rgba(0,0,0,0.55)', blur: 22, y: 10 }
      });
      SY.drawText(ctx, '雪落庭院 · 灯火照归人', 960, 380, {
        size: 34, spacing: 12, color: '#f3dcae', alpha: 0.4 + 0.6 * e,
        shadow: { color: 'rgba(0,0,0,0.5)', blur: 10, y: 4 }
      });
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
