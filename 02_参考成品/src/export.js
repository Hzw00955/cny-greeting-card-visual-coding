/* 雪夜剪纸·丙午贺卡 — export.js
 * 浏览器内导出：逐帧把 30fps × 12s = 360 帧画到离屏 canvas，PNG 编码，
 * 用纯 JS（ZIP store 模式 + CRC32）打包成 ZIP 下载。不依赖任何第三方库。
 */
(function (global) {
  'use strict';
  const SY = (global.SY = global.SY || {});
  const TL = SY.TIMELINE;

  const CRC_TABLE = (function () {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(u8) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < u8.length; i++) c = CRC_TABLE[(c ^ u8[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function u16(v) { return new Uint8Array([v & 255, (v >>> 8) & 255]); }
  function u32(v) { return new Uint8Array([v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]); }
  function concat(arrs) {
    let total = 0;
    for (let i = 0; i < arrs.length; i++) total += arrs[i].length;
    const out = new Uint8Array(total);
    let o = 0;
    for (let i = 0; i < arrs.length; i++) { out.set(arrs[i], o); o += arrs[i].length; }
    return out;
  }

  // files: [{ name, data: Uint8Array }] -> Blob(application/zip)，ZIP store（不压缩），UTF-8 文件名。
  function makeZip(files) {
    const enc = new TextEncoder();
    const now = new Date();
    const dosTime = ((now.getHours() & 31) << 11) | ((now.getMinutes() & 63) << 5) | ((Math.floor(now.getSeconds() / 2)) & 31);
    const dosDate = (((now.getFullYear() - 1980) & 127) << 9) | (((now.getMonth() + 1) & 15) << 5) | (now.getDate() & 31);
    const chunks = [];
    const central = [];
    let offset = 0;
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const nameBytes = enc.encode(f.name);
      const crc = crc32(f.data);
      const size = f.data.length;
      const local = concat([
        u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(dosTime), u16(dosDate),
        u32(crc), u32(size), u32(size), u16(nameBytes.length), u16(0), nameBytes
      ]);
      chunks.push(local, f.data);
      central.push(concat([
        u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(dosTime), u16(dosDate),
        u32(crc), u32(size), u32(size), u16(nameBytes.length), u16(0), u16(0), u16(0), u16(0),
        u32(0), u32(offset), nameBytes
      ]));
      offset += local.length + size;
    }
    const centralBytes = concat(central);
    const eocd = concat([
      u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length),
      u32(centralBytes.length), u32(offset), u16(0)
    ]);
    return new Blob(chunks.concat([centralBytes, eocd]), { type: 'application/zip' });
  }

  function stamp() {
    const d = new Date();
    const p = function (n) { return String(n).padStart(2, '0'); };
    return '' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
  }

  function downloadBlob(blob, name) {
    const a = document.createElement('a');
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }

  // 导出 opts: width, height, start(frame), count, fps, onProgress(done,total,frame), isCancelled(), yieldEvery
  // 返回 { frames, width, height, zip, zipEntries: [{name,bytes}] }
  SY.exportFrames = async function (opts) {
    const o = opts || {};
    const width = o.width || TL.width;
    const height = o.height || TL.height;
    const fps = o.fps || TL.fps;
    const start = o.start || 0;
    const count = o.count || TL.totalFrames;
    const yieldEvery = o.yieldEvery || 0;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { alpha: false });

    const files = [];
    for (let k = 0; k < count; k++) {
      if (o.isCancelled && o.isCancelled()) {
        const err = new Error('cancelled');
        err.cancelled = true;
        throw err;
      }
      const frame = start + k;
      const t = frame / fps;
      ctx.save();
      ctx.setTransform(width / TL.width, 0, 0, height / TL.height, 0, 0);
      SY.drawFrame(ctx, t);
      ctx.restore();
      const blob = await new Promise(function (res) { canvas.toBlob(res, 'image/png'); });
      if (!blob) throw new Error('toBlob returned null at frame ' + frame);
      const data = new Uint8Array(await blob.arrayBuffer());
      files.push({ name: 'frames/frame_' + String(frame).padStart(4, '0') + '.png', data: data });
      if (o.onProgress) o.onProgress(k + 1, count, frame);
      if (yieldEvery && (k + 1) % yieldEvery === 0) await new Promise(function (r) { setTimeout(r, 0); });
    }
    const zip = makeZip(files);
    return {
      frames: files.length, width: width, height: height, zip: zip,
      zipEntries: files.map(function (f) { return { name: f.name, bytes: f.data.length }; })
    };
  };

  SY.exportStamp = stamp;
  SY.downloadBlob = downloadBlob;
  SY.makeZip = makeZip;
})(typeof window !== 'undefined' ? window : globalThis);
