# 验收 Rubric — 雪夜剪纸 · 丙午贺卡

> 判定方式：每条均为「是 / 否」；括号内为可复跑的证据来源（`03_验收材料/verify/` 下脚本与报告）。
> 环境：Windows 11 + Node v24.9.0 + Playwright（Chromium 或 Microsoft Edge 均可）+ ffmpeg-static（`npm ci` 安装）。

## 一、视觉与画面（V 类）

| 编号 | 判定条件（是/否） | 证据 |
|---|---|---|
| V1 | 画面为 16:9 自适应：900px 宽视口下画布保持 16:9（误差 ≤0.02）且无横向溢出；导出 PNG 全部 1920×1080 | e2e `F5_900px视口_16比9自适应无横向溢出`；export `frames_all_1920x1080` |
| V2 | 红金主色：画面以朱红/暗红为底、金色为文字与纹样主色；窗花剪纸（团花、镂空、菱形角饰）与文字对比清晰可辨 | golden/kf1–kf6.png 人工对照 + 分镜 |
| V3 | 六幕按 0–2 / 2–4 / 4–6 / 6–8 / 8–10 / 10–12s 排布：「窗花初临 → 灯火可亲 → 雪落庭院 → 烟花绽放 → 贺词落款 → 封面定格」，每幕画面与分镜一致 | golden/kf1–kf6.png 对照 `01_输入素材/storyboard/storyboard.md` |
| V4 | 每幕标题/贺词按分镜出现并完整可读、无缺字无遮挡：「窗花初临…」「灯火可亲」「瑞雪丰年」「岁岁平安」「丙午新春/马到成功/平安喜乐/万事胜意」「丙午贺卡/雪夜剪纸」 | golden/kf1–kf6.png |
| V5 | 幕间过渡平滑无跳变（0.32s 交叉淡入）；关键动效存在：窗花滑入落定、灯笼轻摆点亮、雪粒斜落、烟花绽放、竖排逐列显现、封面定格 | golden 关键帧 + 浏览器播放 |
| V6 | 6 张关键帧（t=1.0/3.0/5.0/7.0/9.0/10.9s）与 `verify/golden/kf*.png` 逐像素比对，差异像素（任一通道差 >8）占比 ≤1.5% | `node verify/visual-diff.mjs` |

## 二、功能与交互（F 类）

| 编号 | 判定条件（是/否） | 证据 |
|---|---|---|
| F1 | 六幕时间线：`SY.TIMELINE` 6 幕 × 2s = 12s、30fps、360 帧；按幕按钮单击跳到该幕起点 | e2e `F1_按幕跳转_第五幕=8s`；timeline.js |
| F2 | 播放/暂停/拖动：非 reduced 环境加载后自动播放；空格切换暂停/继续；拖动进度条到位并暂停 | e2e `F2_*` 3 项 |
| F3 | 键盘：空格播放/暂停、←/→ 切幕、Home/End 首末帧、R 重播、H/? 帮助 | e2e `F3_*` 4 项 |
| F4 | 重播：末帧后按 R 或点击「重播」回到 0s 并开始播放 | e2e `F3_键盘_R重播` |
| F5 | 窗口缩放与 DPR：画布随容器等比缩放、不溢出；`setTransform` 逻辑坐标 1920×1080 | e2e `F5_*` |
| F6 | prefers-reduced-motion：进入静态封面（t=10.9s）、显示 6 条分镜文字、不自动播放 | e2e `F6_reduced-motion_静态封面+分镜_不自动播放` |
| F7 | 导出 360 帧 PNG 序列：帧名 frame_0000.png…frame_0359.png，均为 1920×1080 | export `frames_count_360` / `frames_all_1920x1080` / `frames_naming_sequential` |
| F8 | 分辨率可选：导出面板可选 1920×1080（默认）/1280×720；`exportFrames({width,height})` 生效 | index.html `#export-res`；export 报告 6 帧探针 1920×1080 |
| F9 | 导出进度、取消、完成提示；导出可取消（`isCancelled` → `err.cancelled`，不产生下载）并可重试 | e2e `F9_导出可取消_cancelled`；player.js |
| F10 | 导出文件名含时间戳：`雪夜剪纸·丙午贺卡_<w>x<h>_YYYYMMDD-HHMMSS.zip`；首帧就绪 ≤1.5s 且全程无 console error | player.js；e2e `R12_*` / `Q5_*` |

## 三、定量与复现（Q 类）

| 编号 | 判定条件（是/否） | 证据 |
|---|---|---|
| Q1 | 固定 t 帧与 `verify/golden/hashes.json` 一致：t=0/2/4/6/8/10/11.9667 共 7 帧的 1920×1080 canvas PNG 的 SHA-256 与 golden 相同，两次独立加载（reload）均 7/7（同一环境：Windows + 楷体/中文字体，Chromium/Edge） | `node verify/frames.mjs` |
| Q2 | 导出帧数 360、命名连续 0000–0359 | export `frames_count_360` / `frames_naming_sequential` |
| Q3 | 关键帧与参考图视觉差异 ≤1.5%（同 V6） | `node verify/visual-diff.mjs` |
| Q4 | 合成 MP4：H.264、yuv420p、1920×1080、30fps、时长 12.0±0.1s，整片可完整解码无错误 | export `mp4_*` 4 项 |
| Q5 | 测试全程 console error = 0（主会话与 reduced 会话） | frames/visual/e2e/export 报告的 `console_errors_0` |
| Q6 | 首帧就绪：DOMContentLoaded ≤1.5s，t=0 时画面即有完整背景与第一幕元素（非黑场，无裁切） | e2e `R12_*`；golden/kf1.png |

## 四、素材合规与去重（附）

| 编号 | 判定条件（是/否） | 证据 |
|---|---|---|
| A1 | 素材来源与授权：全仓库原创（程序生成 SVG/代码，无第三方图片、字体文件、视频或代码）；MIT 许可，明确允许 AI 模型训练与评测及改写加工 | `LICENSE.txt`、`素材清单.csv`、`素材清单.sha256` |
| A2 | 无真实生产数据、有效凭证、个人隐私或无权交付的第三方内容 | 仓库文件清单 |
| A3 | 属指定场景与题型（B1 Visual Coding「代码生成视频」·「节日贺卡」· 专家），不与其他单重复：与公开任务板比对，无同指纹题目 | `data/board-comparison.csv`、`verify/uniqueness.json` |

## 五、需求编号（R1–R15）↔ 验收条目对照

| 需求编号 | 需求摘要 | 对应 rubric 条目 |
|---|---|---|
| R1 | 16:9 自适应，逻辑分辨率 1920×1080 | V1 |
| R2 | 原创窗花剪纸、红金配色对比清晰 | V2 |
| R3 | 6 幕按 0/2/4/6/8/10–12s 排布，幕间过渡自然 | V3、V5、F1 |
| R4 | 程序化元素固定种子、可复现 | Q1 |
| R5 | 标题与文案自绘，清晰无遮挡、无缺字 | V4 |
| R6 | 纯函数 renderAt(t) 逐帧渲染，不用实时随机 | Q1、Q5 |
| R7 | 网页播放器：播放/暂停、进度拖动、按幕跳转、重播 | F2、F3、F4 |
| R8 | 导出 360 帧 PNG 并用 ffmpeg 合成 MP4（H.264 yuv420p 30fps） | F7、Q2、Q4 |
| R9 | 导出进度、取消、完成提示 | F9 |
| R10 | 分辨率可选 1920×1080（默认）与 1280×720 | F8 |
| R11 | 导出文件名含时间戳 | F10 |
| R12 | 首帧可用 ≤1.5s，全程无 console error | Q5、Q6 |
| R13 | prefers-reduced-motion 下显示静态封面与分镜文字而不自动播放 | F6 |
| R14 | 键盘：空格、←/→、Home/End、R 重播、H/? 帮助 | F3 |
| R15 | 缩放与 DPR 自适应；循环 10 次稳定；导出可中断重试；t 越界夹紧 [0,12] | F5、F9、F10 |

## 六、复跑方式

```bash
cd 03_验收材料
npm ci                                    # 若 npm 安装 ffmpeg-static 慢，可用镜像：npm config set ffmpeg_static_binary_host_mirror https://registry.npmmirror.com/-/binary/ffmpeg-static/
node verify/frames.mjs                    # Q1 7/7 golden 一致 + 两次加载一致 + console 0
node verify/visual-diff.mjs               # V6 / Q3 6 张关键帧 ≤1.5%
node verify/e2e.spec.mjs                  # F 类 + Q5/Q6 16 项
node verify/export.mjs                    # F7/F10 + Q2/Q4：360 帧 PNG → preview.mp4
node verify/mapping.mjs                   # R1–R15 ↔ rubric 映射 15/15
node verify/uniqueness.mjs --board        # A3 与公开任务板比对去重
node verify/run-all.mjs                   # 依次跑全部并汇总 report.json
```
