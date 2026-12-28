# AI 开发轨迹 — 雪夜剪纸 · 丙午贺卡

> 记录本题包（题目 + 输入素材 + 参考成品 + 验收材料）从需求到交付的真实过程。全部素材原创、程序生成。

## 1. 需求拆解（14:27–14:30）

- 接单题面：B1 Visual Coding「代码生成视频」·场景「节日贺卡」·难度「专家」，四部分（原始需求 / 输入素材 / 参考成品 / 验收 rubric）齐全，落在同一个仓库。
- 验收 5 条：四部分齐全；参考成品干净环境可启动、逐条对应、可交付水准；rubric 三类别可判定是/否；素材来源与授权；属指定场景与题型不重复。
- 决策：做一张 12s / 1920×1080 / 30fps 的「雪夜剪纸·丙午贺卡」— 6 幕 × 2s：窗花初临 → 灯火可亲 → 雪落庭院 → 烟花绽放 → 贺词落款 → 封面定格。Canvas2D 纯代码、零依赖，确保离线可复现。

## 2. 设计（14:31–14:33）

- 先定「确定性」基调：任意 t 可出帧，随机全部走 `mulberry32(seed)`；不引用 `Math.random()`/系统时间（除导出文件名时间戳）。
- 定层级：背景 → 每幕独立 `drawSceneN(ctx, t)` 交叉淡入（0.32s）→ 画框/角饰 → 角标 → 颗粒；每幕不保存跨帧状态。
- 定素材：12 个原创剪纸 SVG（团花/莲花/雪花/灯笼/祥云/生肖马/朱印/窗格/烟花…）+ `palette.json`；6 张关键帧参考图由参考成品自身在 t=1/3/5/7/9/10.9 抓帧得到（保证与代码一致）。
- 定验证：Playwright（Edge/Chromium 皆可）抓帧 + canvas PNG 哈希 + 像素比对；ffmpeg-static 合成 H.264 yuv420p MP4。

## 3. 实现（14:33–14:47）

- 参考成品：`index.html`、`styles.css`、`src/{prng,timeline,render,export,player}.js`、`src/scenes/{common,scene1..6}.js`（详见 DESIGN.md）。
- 起始工程（输入素材）：空壳 `skeleton/` 只保留时间线表、渲染桩、播放器桩、导出桩与自动化钩子签名，让参评 Agent 有路可走但不给答案。
- 需求与分镜：`00_需求.md`（R1–R15）、`storyboard/storyboard.md`。
- 素材生成：Python 脚本一次性写出 12 个 SVG + palette/patterns 清单（脚本本身不入库，避免依赖痕迹；产物全部入库）。

## 4. 验证与修复（14:47–15:05）

- `frames.mjs --init`：7 个固定 t 的 SHA-256 两次独立加载 7/7 一致；首跑 console error=1 → 定位为 `/favicon.ico` 404 → 加 `<link rel="icon" href="data:,">` 后归零。
- `visual-diff.mjs`：6 张关键帧与 golden 差异 0.0000%（≤1.5% 达标）。
- `e2e.spec.mjs`：16 项（播放/暂停/键盘/按幕/拖动/reduced-motion/缩放/取消导出/越界夹紧/循环渲染/console 0）。两次修正测试口径：① 按幕按钮单击后若自动续播，t 会略大于起点（改为判幕区间）；② 首帧延迟在页面内用 `performance.now()` 记 `SY.firstFrameMs`，避免把冷启动耗时误算进首帧。16/16 通过。
- `export.mjs`：浏览器 ZIP 探针 6 帧 OK；360 帧 PNG（1920×1080，`frame_0000..0359`）→ ffmpeg-static 合成 `preview.mp4`；校验 H.264、yuv420p、1920×1080、30fps、12.0±0.1s、整片可解码。
- 环境插曲：ffmpeg-static 首次安装时被中断导致二进制截断（EFTYPE），经 npmmirror 下载完整 81MB `ffmpeg.exe` 覆盖后通过；在验收材料 rubric 中写明镜像用法，避免买家复跑踩坑。
- `uniqueness.mjs --board`：与公开任务板比对，指纹「节日贺卡/代码生成视频/丙午/雪夜剪纸」无相似度 ≥0.75 的重复单，导出 board-comparison.csv。
- `mapping.mjs`：R1–R15 ↔ rubric V/F/Q 22 项映射齐全。

## 5. 交付整理（15:05–15:20）

- 生成 `EVIDENCE.md`（真实命令与原始输出摘录）、`素材清单.csv`、`素材清单.sha256`（逐文件 SHA-256）、`manifest.json`、`README.md`、`LICENSE.txt`。
- 参考成品、验收材料、输入素材全部收进同一仓库目录；大体积导出产物（output/、node_modules/、frames/）不入库（见 `.gitignore` 与 README）。
