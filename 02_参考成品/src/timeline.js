/* 雪夜剪纸·丙午贺卡 — timeline.js
 * 时间线、幕表、背景色表、关键帧时刻与缓动函数（纯函数，无副作用）。
 */
(function (global) {
  'use strict';
  const SY = (global.SY = global.SY || {});

  const acts = [
    { id: 1, key: 'window',    start: 0,  end: 2,  title: '窗花初临', caption: '腊月廿八，剪一幅窗花，贴在窗上' },
    { id: 2, key: 'lantern',   start: 2,  end: 4,  title: '灯火可亲', caption: '一盏红灯，照见归期' },
    { id: 3, key: 'snow',      start: 4,  end: 6,  title: '雪落庭院', caption: '瑞雪丰年，庭院静好' },
    { id: 4, key: 'fireworks', start: 6,  end: 8,  title: '烟花绽放', caption: '岁岁平安，爆竹声里' },
    { id: 5, key: 'blessing',  start: 8,  end: 10, title: '贺词落款', caption: '丙午新春，马到成功' },
    { id: 6, key: 'cover',     start: 10, end: 12, title: '封面定格', caption: '雪夜剪纸 · 丙午贺卡' }
  ];

  // 每一幕的底色（顶色 / 底色 / 中心辉光色），幕间 0.32s 交叉淡入。
  const backgrounds = [
    { top: '#2a070b', bottom: '#6b1218', glow: '#a81e1c' },
    { top: '#1c0609', bottom: '#5a0f14', glow: '#c22d1f' },
    { top: '#0c1428', bottom: '#3a0c16', glow: '#27345f' },
    { top: '#0a0512', bottom: '#2a0a18', glow: '#4a1636' },
    { top: '#26070c', bottom: '#6a1218', glow: '#a81e1c' },
    { top: '#1c0509', bottom: '#5c0f15', glow: '#b0251f' }
  ];

  // 关键帧参考图对应的时刻（每幕中后段，画面完整、无过渡态）。
  const keyframes = [
    { id: 'kf1', t: 1.0,  act: 1, label: '第一幕 窗花初临' },
    { id: 'kf2', t: 3.0,  act: 2, label: '第二幕 灯火可亲' },
    { id: 'kf3', t: 5.0,  act: 3, label: '第三幕 雪落庭院' },
    { id: 'kf4', t: 7.0,  act: 4, label: '第四幕 烟花绽放' },
    { id: 'kf5', t: 9.0,  act: 5, label: '第五幕 贺词落款' },
    { id: 'kf6', t: 10.9, act: 6, label: '第六幕 封面定格' }
  ];

  SY.TIMELINE = {
    width: 1920,
    height: 1080,
    duration: 12,
    fps: 30,
    totalFrames: 360,
    transition: 0.32,
    acts: acts,
    backgrounds: backgrounds,
    keyframes: keyframes
  };

  SY.clamp = function (v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); };
  SY.lerp = function (a, b, k) { return a + (b - a) * k; };
  SY.easeOutCubic = function (k) { k = SY.clamp(k, 0, 1); return 1 - Math.pow(1 - k, 3); };
  SY.easeInOutCubic = function (k) { k = SY.clamp(k, 0, 1); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  SY.easeOutBack = function (k) { k = SY.clamp(k, 0, 1); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
  SY.smoothstep = function (a, b, x) {
    if (a === b) return x >= b ? 1 : 0;
    const k = SY.clamp((x - a) / (b - a), 0, 1);
    return k * k * (3 - 2 * k);
  };

  // t 落在第几幕；返回 { index, act, p }，p 为该幕内 0..1 进度。
  SY.actAt = function (t) {
    const tt = SY.clamp(t, 0, SY.TIMELINE.duration);
    const list = SY.TIMELINE.acts;
    for (let i = 0; i < list.length; i++) {
      if (tt < list[i].end || i === list.length - 1) {
        return { index: i, act: list[i], p: SY.clamp((tt - list[i].start) / (list[i].end - list[i].start), 0, 1) };
      }
    }
    const last = list[list.length - 1];
    return { index: list.length - 1, act: last, p: 1 };
  };
})(typeof window !== 'undefined' ? window : globalThis);
