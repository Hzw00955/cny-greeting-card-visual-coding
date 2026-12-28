# DESIGN — 参考成品技术设计（雪夜剪纸 · 丙午贺卡）

## 1. 目标与约束

- 12.0 秒、1920×1080、30fps（360 帧）纯代码生成的动画：零运行时依赖、零外链资源、零网络请求。
- 给定时间 t，画面完全确定（可在任意 t 直接出帧）：所有随机量来自固定种子 PRNG，不使用 `Math.random()` 与实时时钟。
- 浏览器直接打开 `index.html` 即可播放；同一套渲染函数既供播放器实时出帧，也供导出 PNG 序列。

## 2. 文件

| 文件 | 职责 |
|---|---|
| `index.html` | 页面骨架：画布 1920×1080、静态封面覆盖层、播放/拖动/按幕/导出控件、帮助面板；按依赖顺序加载脚本 |
| `styles.css` | 暗红金主题、控件与布局（16:9 舞台、响应式断点） |
| `src/prng.js` | `mulberry32(seed)` 与 `seedFor(base, i)`：确定性随机 |
| `src/timeline.js` | 常量与时间线：`SY.TIMELINE{width,height,duration,fps,totalFrames,transition,acts[6],backgrounds[6],keyframes[6]}`；`actAt(t)`、缓动函数、`clamp` |
| `src/scenes/common.js` | 通用绘制：色板、渐变、圆角矩形、文字（含竖排）、印章、雪粒、窗花离屏层（`makeLayer`）、粒子/烟花 |
| `src/scenes/scene1..6_*.js` | 六幕各自的 `SY.drawSceneN(ctx, t)`；每幕独立、只读常量与固定种子 |
| `src/render.js` | 合成管线：`drawBackground` → 六幕交叉淡入（0.32s smoothstep）→ 画框/角饰 → 角标与 caption → 颗粒噪点；暴露 `SY.drawFrame(ctx, t)`、`SY.drawFrameToCanvas(canvas, t)` |
| `src/export.js` | 导出：`SY.exportFrames(opts)` 逐帧离屏 → `toBlob('image/png')` → 纯 JS ZIP（store + CRC32，UTF-8 文件名）；`downloadBlob`、时间戳 `exportStamp` |
| `src/player.js` | 播放循环（rAF）、键盘、拖动、按幕按钮、reduced-motion 静态封面与分镜、导出 UI、自动化钩子 |

## 3. 渲染管线

```
t (0..12)
 ├─ backgroundColors(t): 按幕取 backgrounds[i] 并随 actAt(t).p 微调
 ├─ for i in 0..5: 若 t 落在 act[i] 前后 transition(=0.32s) 内，alpha = smoothstep(进/出)
 │     └─ drawScene{i}(ctx, t)   // 每幕只画自己，不受别幕污染
 ├─ drawFrameBorder: 外/内金框 + 四角菱形
 ├─ 颗粒噪点（固定种子 1024 点）
 └─ drawOverlay: 左上「第 X 幕 · 标题」+ 底部 caption（淡入淡出）
```

- 所有幕共享统一逻辑坐标 1920×1080；导出到其它分辨率时以 `setTransform(w/1920, 0, 0, h/1080, 0, 0)` 缩放。
- `drawSceneN` 只使用 `t`（以及固定种子），不保存跨帧状态；幕间交叉淡入由 `render.js` 统一处理，保证任意 t 可单帧重现。
- 文字均用系统字体族 `"KaiTi","STKaiti","SimSun","Noto Serif SC","Songti SC",serif`，不加载字体文件。

## 4. 关键实现点

- **窗花离屏层**：`windowFlowerLayer()` 一次性把 720×720 团花画到离屏 canvas，主循环仅 `drawImage` 并做缩放/旋转/透明度动画，避免每帧重算 24 瓣路径。
- **烟花**：6 组 burst，每组 72 条轨迹（角度、速度、重力、生命期均由 `seedFor(6001, i)` 派生），按 `t - burst.t0` 计算，不足 0 不绘制；火星位置 = `r0 + v·τ + 0.5·g·τ²`。
- **雪粒**：全局 150 片 + 封面 46 片，每片 `x = (x0 + drift·t + vx·t) mod W`、`y = (y0 + vy·t) mod H`，无缝循环。
- **贺词**：竖排四列；每字 `alpha` 按列起点 `8.25 + col·0.16` 逐列显现；印章 8.6s 后以 `easeOutBack` 盖下。
- **封面**：`t ≥ 10.0` 起团花水印缓慢旋转（±0.015 rad），`t ≥ 10.9` 后不再位移，定格为封面。

## 5. 启动与打开方式

```bash
python -m http.server 4173 -d 02_参考成品
# 浏览器打开本地地址 127.0.0.1:4173/index.html
```

直接双击 `index.html`（file://）也可运行：脚本全部为相对路径本地文件，无模块导入、无 fetch。

## 6. 性能

- 首帧就绪：页面内 `performance.now()` ≤ 1.5s（实测 ~0.16–0.39s，见 EVIDENCE）。
- 播放：rAF 驱动，时间步 clamp ≤0.1s；单帧绘制无分配大对象（离屏层复用）。
- 导出：360 帧 PNG 在浏览器内生成；1920×1080 实测约 84s（见 EVIDENCE）。
