/* 起始工程：时间线表（已给，填内容即可） */
window.SY = window.SY || {};
window.SY.TIMELINE = {
  width: 1920, height: 1080, duration: 12.0, fps: 30, totalFrames: 360, transition: 0.32,
  acts: [
    { id: 1, key: 'window',   start: 0,  end: 2,  title: '窗花初临', caption: '一纸窗花 · 万象更新' },
    { id: 2, key: 'lantern',  start: 2,  end: 4,  title: '灯火可亲', caption: '丙午新春 · 万家灯火' },
    { id: 3, key: 'snow',     start: 4,  end: 6,  title: '雪落庭院', caption: '瑞雪丰年 · 静好庭院' },
    { id: 4, key: 'firework', start: 6,  end: 8,  title: '烟花绽放', caption: '岁岁平安 · 年年有余' },
    { id: 5, key: 'blessing', start: 8,  end: 10, title: '贺词落款', caption: '丙午新春 · 马到成功' },
    { id: 6, key: 'cover',    start: 10, end: 12, title: '封面定格', caption: '雪夜剪纸 · 丙午贺卡' }
  ],
  keyframes: [
    { id: 'kf1', t: 1.00 }, { id: 'kf2', t: 3.00 }, { id: 'kf3', t: 5.00 },
    { id: 'kf4', t: 7.00 }, { id: 'kf5', t: 9.00 }, { id: 'kf6', t: 10.90 }
  ]
};
window.SY.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
window.SY.actAt = function (t) {
  const T = window.SY.TIMELINE, acts = T.acts;
  let i = acts.findIndex(function (a) { return t >= a.start && t < a.end; });
  if (i < 0) i = acts.length - 1;
  const a = acts[i];
  return { index: i, act: a, p: (t - a.start) / (a.end - a.start) };
};
