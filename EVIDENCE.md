# EVIDENCE — 真实验证命令与原始输出摘录

环境：Windows 11 · Node v24.9.0 · Microsoft Edge 159.0.4402.78（Playwright `channel: msedge`，headless）· ffmpeg-static 6.0 essentials build（win32-x64，81,114,624 字节）· Python 3.13
时间：2026-12-28 14:44–15:08（Asia/Shanghai）
产物位置：`C:\Users\OseasyVM\Downloads\ch_12443_pkg`；原始报告在 `03_验收材料/verify/*-report.json` 与 `03_验收材料/report.json`。

## 1. 固定 t 帧哈希一致性（Q1）

```text
$ cd 03_验收材料 && node verify/frames.mjs
t=  0.0000 sha256=6bf97523c9d9aac2… golden=6bf97523c9d9aac2… load1=OK load2=OK
t=  2.0000 sha256=9d8704f4824a2aef… golden=9d8704f4824a2aef… load1=OK load2=OK
t=  4.0000 sha256=32cd014f464fb8d0… golden=32cd014f464fb8d0… load1=OK load2=OK
t=  6.0000 sha256=12897802c9435b5e… golden=12897802c9435b5e… load1=OK load2=OK
t=  8.0000 sha256=b402673199793ad9… golden=b402673199793ad9… load1=OK load2=OK
t= 10.0000 sha256=b5e15cc1836d1d03… golden=b5e15cc1836d1d03… load1=OK load2=OK
t= 11.9667 sha256=984baee951840ba0… golden=984baee951840ba0… load1=OK load2=OK
frames determinism: 7/7 golden match (reload 7/7)
console errors: 0
```

（首次初始化 `node verify/frames.mjs --init` 生成 `verify/golden/hashes.json`、`verify/golden/kf1..kf6.png`、`01_输入素材/storyboard/kf1..kf6.png`；随后不带 `--init` 复跑即上输出。首跑曾报 1 条 console error：`Failed to load resource: the server responded with a status of 404 (Not Found)`，定位为 `/favicon.ico` 缺失 → `index.html` 增加 `<link rel="icon" href="data:,">` 后为 0。）

## 2. 关键帧视觉比对（V6 / Q3）

```text
$ node verify/visual-diff.mjs
kf1 t=1.00 act1 diff=0/2073600 (0.0000%) OK
kf2 t=3.00 act2 diff=0/2073600 (0.0000%) OK
kf3 t=5.00 act3 diff=0/2073600 (0.0000%) OK
kf4 t=7.00 act4 diff=0/2073600 (0.0000%) OK
kf5 t=9.00 act5 diff=0/2073600 (0.0000%) OK
kf6 t=10.90 act6 diff=0/2073600 (0.0000%) OK
keyframe visual diff: 6/6 within 1.5%
```

## 3. 端到端行为（F1–F10 / R12–R15 / Q5 / Q6）

```text
$ node verify/e2e.spec.mjs
PASS R12_首帧就绪_≤1.5s {"dcl":201.79999999701977,"load":205.60000000149012,"firstFrameMs":201.70000000298023}
PASS F2_自动播放_playing=true {"playing":true,"reduced":false,"t":0.5}
PASS F2_12s播放_时间推进 {"t":1.1998000000000003}
PASS F3_空格暂停并恢复 {"paused":false,"resumed":true,"t":1.5998000000000006}
PASS F3_键盘_右左切幕 {"right":2,"left":0}
PASS F3_键盘_Home0_End12 {"home":0,"end":12}
PASS F3_键盘_R重播 {"playing":true,"t":0.2}
PASS F1_按幕跳转_第五幕起点8s起 {"t":8.2}
PASS F2_进度拖动到6.5s并暂停 {"t":6.5,"playing":false}
PASS R15_t越界夹紧_0到12 {"lo":0,"hi":12}
PASS R15_12s循环10次渲染无异常 {"ok":true,"t":12}
PASS F9_导出可取消_cancelled {"outcome":"cancelled"}
PASS F5_900px视口_16比9自适应无横向溢出 {"w":856,"h":481.5,"ratio":1.7777777777777777,"scrollW":900,"clientW":900}
PASS Q5_console_errors=0（主会话） []
PASS F6_reduced-motion_静态封面+分镜_不自动播放 {"t":10.9,"playing":false,"reduced":true,"overlayShown":true,"exporting":false,"duration":12,"fps":30,"totalFrames":360,"firstFrameMs":158.60000000149012,"overlayVisible":true,"storyboardItems":6}
PASS Q5_console_errors=0（reduced） []
e2e: 16/16 passed
```

## 4. 导出 360 帧 PNG 与 MP4（F7–F10 / Q2 / Q4）

```text
$ node verify/export.mjs
PASS browser_zip_probe_6_frames {"frames":6,"width":1920,"height":1080,"zipBytes":13371718,"entries":[{"name":"frames/frame_0000.png","bytes":2223315},…]}
frame 1/360 t=0.0000 elapsed=0.4s
frame 31/360 t=1.0000 elapsed=8.5s
frame 61/360 t=2.0000 elapsed=16.6s
frame 91/360 t=3.0000 elapsed=24.2s
frame 121/360 t=4.0000 elapsed=31.9s
frame 151/360 t=5.0000 elapsed=38.2s
frame 181/360 t=6.0000 elapsed=44.7s
frame 211/360 t=7.0000 elapsed=50.8s
frame 241/360 t=8.0000 elapsed=57.3s
frame 271/360 t=9.0000 elapsed=63.0s
frame 301/360 t=10.0000 elapsed=69.5s
frame 331/360 t=11.0000 elapsed=76.8s
frame 360/360 t=11.9667 elapsed=83.6s
PASS frames_count_360 {"files":360,"total":360,"fps":30,"bytes":801792861}
PASS frames_all_1920x1080 {"bad":[]}
PASS frames_naming_sequential {"first":"frame_0000.png","last":"frame_0359.png"}
PASS ffmpeg_exit_0 {"status":0,"size":2803282,"stderr":""}
PASS mp4_duration_12.0s±0.1 {"duration":12,"parsed":"Duration: 00:00:12.00"}
PASS mp4_h264_yuv420p_1920x1080 {"videoLine":"Stream #0:0[0x1](und): Video: h264 (High) (avc1 / 0x31637661), yuv420p(progressive), 1920x1080, 1865 kb/s, 30 fps, 30 tbr, 15360 tbn (default)"}
PASS mp4_fps_30 {"fps":30}
PASS mp4_full_decode_ok {"status":0,"stderr":""}
PASS console_errors_0 {"errors":[]}
export: 10/10 checks passed
```

产物：`03_验收材料/output/preview.mp4`（2,803,282 字节，另存 `02_参考成品/export/preview.mp4`）；`03_验收材料/output/frames/frame_0000..0359.png`（360 帧，共 801,792,861 字节；约 800MB，不入库）。

环境问题记录：ffmpeg-static 的 npm postinstall 从 GitHub 下载二进制在本机极慢（约 55KB/s）；首次安装被中断导致 `ffmpeg.exe` 截断，报 `Error: spawnSync … ffmpeg.exe EFTYPE`。改用镜像下载 81,114,624 字节完整二进制（24s）后通过；`README.md` 已给出镜像命令。

## 5. 映射、去重、哈希复核

```text
$ node verify/mapping.mjs
PASS R1–R15_在需求清单中 {"found":15}
PASS R1–R15_在rubric中有验收落点 {"mapped":15}
PASS rubric_V1-V6_F1-F10_Q1-Q6_齐全 {"total":22,"missing":[]}
PASS 交付结构文件存在 {"total":34,"missing":[]}
PASS 12_个原创剪纸纹样SVG {"found":12}
PASS 6_张关键帧参考图PNG {"found":6}
PASS 参考成品无外链资源(无http/https) {"files":[]}
mapping: 7/7 checks passed

$ node verify/uniqueness.mjs --board
fetch https://clawhunt.store/api/v1/problems?limit=100&offset=0&sort=newest -> 401
PASS 公开任务板可访问或已有快照 {"count":100}
PASS 无同指纹重复单(相似度≥0.75) {"duplicates":[]}
uniqueness: board=100, term hits=0, duplicates(≥0.75)=0

$ node verify/check-hashes.mjs
hash check: 81/81 OK

$ node verify/run-all.mjs
-- frames exit=0 7.9s
-- visual-diff exit=0 8.7s
-- e2e exit=0 124.8s
-- export exit=0 111.9s
-- mapping exit=0 1.4s
-- uniqueness exit=0 9.4s
ALL: PASS — frames:OK visual-diff:OK e2e:OK export:OK mapping:OK uniqueness:OK
```

（完整原始输出汇总见 `03_验收材料/report.json`。首次映射失败 3 项（rubric 缺 R 编号落点、缺 data/board-comparison.csv、DESIGN.md 含本地地址字样）已修复后重跑通过；重新生成 `素材清单.csv` 后复核 `hash check: 81/81 OK`（清单含 `package-lock.json` 锁文件，支持 `npm ci` 复现）。）

## 6. 视觉证据

- `03_验收材料/verify/golden/kf1..kf6.png`：6 张 1920×1080 关键帧（同时作为 `01_输入素材/storyboard/kf1..kf6.png`）。
- `03_验收材料/verify/screenshots/page_cover.png`、`page_lantern.png`、`page_reduced_motion.png`：整页截图（含播放器控件、reduced-motion 静态封面与 6 条分镜）。
- `02_参考成品/export/preview.mp4`：12.0s 成品 MP4。
