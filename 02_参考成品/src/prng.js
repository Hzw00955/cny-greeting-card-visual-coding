/* 雪夜剪纸·丙午贺卡 — prng.js
 * 固定种子伪随机数（mulberry32）与种子派生。
 * 约定：同一 seed 在任何 JS 引擎、任何帧上产生完全相同的序列；
 * 参考成品的所有"随机"元素（雪、烟花、纹样抖动）只从这里取数。
 */
(function (global) {
  'use strict';
  const SY = (global.SY = global.SY || {});

  // mulberry32：32 位整数运算，确定性。
  SY.mulberry32 = function (seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  // 从基础种子为第 index 个元素派生独立种子。
  SY.seedFor = function (base, index) {
    let h = (base >>> 0) ^ Math.imul(((index >>> 0) + 1) >>> 0, 0x9E3779B1);
    h ^= h >>> 15;
    h = Math.imul(h, 0x85EBCA6B);
    h ^= h >>> 13;
    h = Math.imul(h, 0xC2B2AE35);
    h ^= h >>> 16;
    return h >>> 0;
  };

  SY.rand = function (rnd, a, b) {
    return a + (b - a) * rnd();
  };
})(typeof window !== 'undefined' ? window : globalThis);
