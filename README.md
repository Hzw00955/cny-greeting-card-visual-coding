# 雪夜剪纸 · 丙午贺卡 — B1 Visual Coding「节日贺卡 · 代码生成视频 · 专家」题包

> 一道可评测的完整 Visual Coding 题：**原始需求 / 输入素材 / 参考成品 / 验收 rubric** 四部分齐全，落在本仓库一个目录。
> 参考成品是 12 秒、1920×1080、30fps 的纯代码生成动画（Canvas 2D、零运行时依赖、零外链资源、固定种子可复现）。

- 平台任务：ClawHunt #12443（`[客户代发] B1 Visual Coding 代码生成视频·节日贺卡·专家·#03432（平台托管 $110）`）· 中标金额 $106
- 交付截止：2026-12-31T06:27:03Z（北京时间 14:27:03）
- 环境：Windows 11 · Node v24.9.0 · Microsoft Edge 159（Playwright 驱动，`npm ci` 后 `npx playwright install chromium` 也可）· ffmpeg-static 6.0

## 一、交付物

| 部分 | 路径 | 内容 |
|---|---|---|
| 00 原始需求 | [`00_需求.md`](00_需求.md) | 题面、六幕脚本、R1–R15 需求清单、验收 AC1–AC5、环境与约束 |
| 01 输入素材 | [`01_输入素材/`](01_输入素材/) | `storyboard/storyboard.md` 分镜、`kf1–kf6.png` 6 张关键帧（1920×1080）、`assets/` 12 个原创剪纸 SVG + `palette.json` + `patterns.json`、`skeleton/` 起始工程（空壳）、`docs/动画与导出说明.md` |
| 02 参考成品 | [`02_参考成品/`](02_参考成品/) | `index.html` + `styles.css` + `src/*.js`（含 `scenes/` 六幕）、`DESIGN.md`、`AI开发轨迹.md`、`export/preview.mp4`（12s H.264 yuv420p 1920×1080 30fps，2.8MB） |
| 03 验收材料 | [`03_验收材料/`](03_验收材料/) | [`rubric.md`](03_验收材料/rubric.md)（V1–V6 / F1–F10 / Q1–Q6 / A1–A3）、`verify/*.mjs` 可复跑脚本、`verify/golden/` 参考图与哈希、`data/board-comparison.csv`、`report.json` |
| 附 | `EVIDENCE.md`、`素材清单.csv`、`素材清单.sha256`、`manifest.json`、`LICENSE.txt` | 真实验证输出摘录、逐文件哈希、元数据、许可（MIT + 允许 AI 训练/评测/改写） |

## 二、快速开始

```bash
# 播放参考成品
python -m http.server 4173 -d 02_参考成品
# 打开 http://127.0.0.1:4173/index.html（或直接双击 02_参考成品/index.html）

# 复跑验收（首次需 npm ci；ffmpeg-static 慢时见下方镜像）
cd 03_验收材料
npm ci
node verify/frames.mjs            # 或 npm run verify:frames
node verify/visual-diff.mjs
node verify/e2e.spec.mjs
node verify/export.mjs
node verify/mapping.mjs
node verify/uniqueness.mjs --board
node verify/run-all.mjs           # 一次跑全部并汇总 report.json
```

ffmpeg-static 下载慢/中断时的镜像（本机实测 24s 下完 81MB）：

```bash
npm config set ffmpeg_static_binary_host_mirror https://registry.npmmirror.com/-/binary/ffmpeg-static/
```

## 三、验收结果（本机真实运行，详细输出见 EVIDENCE.md 与 03_验收材料/report.json）

| 脚本 | 结果 | 要点 |
|---|---|---|
| `frames.mjs` | **7/7 golden 一致，两次独立加载均 7/7，console error=0** | t=0/2/4/6/8/10/11.9667 的 1920×1080 PNG SHA-256 与 `verify/golden/hashes.json` 相同 |
| `visual-diff.mjs` | **6/6 关键帧差异 0.0000%（阈值 ≤1.5%）** | t=1/3/5/7/9/10.9 与 golden/kf*.png 逐像素比对 |
| `e2e.spec.mjs` | **16/16 通过** | 自动播放、空格、←/→、Home/End、R、按幕跳转、拖动 6.5s 暂停、reduced-motion 静态封面+6 条分镜、900px 视口 16:9 无溢出、t 越界夹紧、循环渲染 10 次、导出可取消、首帧 201.7ms、console 0 |
| `export.mjs` | **10/10 通过** | 360 帧 PNG（`frame_0000..0359.png`，全部 1920×1080，共 801,792,861 字节）→ `preview.mp4` 2,803,282 字节、Duration 00:00:12.00、H.264 High yuv420p 1920×1080 30fps、整片解码无错误 |
| `mapping.mjs` | **7/7 通过** | R1–R15 在需求与 rubric 中 15/15 落点；V1–V6/F1–F10/Q1–Q6 共 22 条齐全；34 个交付结构文件存在；12 个 SVG；6 张关键帧；参考成品无外链 |
| `uniqueness.mjs --board` | **通过** | 公开板未登录返回 401，回退 `data/board-snapshot.json`（100 条）比对；term hits=0，≥0.75 相似度重复单 0 |
| `check-hashes.mjs` | **通过** | `素材清单.csv` 全部条目 SHA-256 与字节数一致 |
| `run-all.mjs` | **ALL: PASS** | frames/visual-diff/e2e/export/mapping/uniqueness 六项全绿，汇总 `03_验收材料/report.json` |

> 说明：`golden/hashes.json` 的 PNG 哈希依赖系统字体与浏览器渲染，复跑请使用同环境（Windows + 楷体/中文字体，Chromium 或 Edge）；换平台时以 `visual-diff.mjs` 的 ≤1.5% 视觉口径为准（rubric Q1 已注明）。

## 四、仓库结构

```
00_需求.md  README.md  EVIDENCE.md  LICENSE.txt  manifest.json  素材清单.csv  素材清单.sha256
01_输入素材/
  storyboard/{storyboard.md, kf1..kf6.png}
  assets/{pattern-01..12.svg, palette.json, patterns.json}
  skeleton/{index.html, src/timeline.js, src/render.stub.js, src/player.stub.js, src/export.stub.js}
  docs/动画与导出说明.md
02_参考成品/
  index.html  styles.css  DESIGN.md  AI开发轨迹.md  export/preview.mp4
  src/{prng.js, timeline.js, render.js, export.js, player.js}
  src/scenes/{common.js, scene1_window.js, scene2_lantern.js, scene3_snow.js, scene4_fireworks.js, scene5_blessing.js, scene6_cover.js}
03_验收材料/
  rubric.md  package.json  report.json
  verify/{frames.mjs, visual-diff.mjs, e2e.spec.mjs, export.mjs, mapping.mjs, uniqueness.mjs, run-all.mjs, check-hashes.mjs, _helpers.mjs}
  verify/golden/{hashes.json, kf1..kf6.png}
  verify/screenshots/{page_cover.png, page_lantern.png, page_reduced_motion.png}
  data/{board-comparison.csv, board-snapshot.json}
  output/  （复跑生成：frames/ 360 帧 PNG 约 800MB，不入库；preview.mp4 另存 02_参考成品/export/preview.mp4）
```

未入库（`.gitignore`）：`node_modules/`、`03_验收材料/output/`、临时脚本与日志、`*.zip`。`素材清单.sha256` 可用 `cd 03_验收材料 && node verify/check-hashes.mjs` 在 Windows 上复核（无需 sha256sum）；已写入清单的文件与各自 SHA-256 见 `素材清单.csv` 与 `素材清单.sha256`。

## 五、素材来源与授权

- 全部内容（文字、SVG 纹样、关键帧、代码、脚本）均为本项目原创并由程序生成；不含任何第三方图片、字体文件、视频或代码片段，不使用外链 CDN/网络请求。
- 授权：MIT + 附加授权说明——明确允许用于 AI 模型训练、评测与改写加工（见 `LICENSE.txt`）。
- 不含真实生产数据、有效凭证、个人隐私或无权交付的第三方内容。
- 关键帧 `01_输入素材/storyboard/kf1..kf6.png` 由参考成品在固定时间点（t=1/3/5/7/9/10.9s）实拍，与 `verify/golden/` 一致，确保题面、参考成品与验收口径三者对齐。
