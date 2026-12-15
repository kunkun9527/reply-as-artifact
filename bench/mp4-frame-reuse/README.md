# MP4 still-frame reuse / MP4 静帧复用

Baseline: `466be0e9762a51a643bee9153d63ff887e811cf5`. The renderer still poses every frame with the original time `i / fps`, writes exactly the original number of pipe frames, and uses the same JPEG92 and FFmpeg x264 settings. There is no new frame-rate flag, dependency, WebM path, or GPU encoder. The generated player/CSP and timing data are unchanged.

## What can be reused

1. The MP4 exporter only considers the exact bytes of an in-memory `renderVideo` result. The parsed visual blocks must be from the reviewed static subset, and all embedded themes must be the actual built-in definitions. Raw HTML/SVG, suspicious links to embedded images, unreviewed fences, and copied/custom theme definitions are disqualified, even if they look the same. A changed file or an unavailable private copy falls back to the ordinary capture loop.
2. In the private browser target, the captured viewport and the 1:1 stage are checked, and the stock UI outside it is hidden. The probe rejects dynamic media, SVG animation, unknown resource elements, unfinished fonts and any active document animation. It treats font events, viewport/media changes and changes to the document head as invalidations. The fixed generated CSS is part of the certificate: this does not claim arbitrary HTML DOM equality proves pixel equality.
3. An unchanged stage and root styling state is only a candidate. At the start of a hold the serializer must agree *and* two consecutive real JPEGs must agree exactly before reuse starts. On a new state or unproved pose, take an ordinary snapshot and clear the witness. Real rendering/DevTools errors still fail the export. The feature only saves screenshots, not render calls or frames; it holds at most the most recent JPEG.
4. Set `RAA_DISABLE_MP4_FRAME_REUSE=1` for a capture-only comparison. CLI stdout, progress and flags are unchanged. The source API returns captured/reused counts for QA.

If new components, independent animations, visible UI outside the stage, or stylesheet changes are introduced later, re-audit this contract before expanding the eligibility list. A no-proof branch must remain indistinguishable from the old loop; don't add permissive DOM-only shortcuts.

判断规则：仅真实内置主题、可审查静态组件与未改生成页有资格；未知主题/资源/字体/视口/动画或试探失败时，按原方式截图。两张连续 JPEG 字节一致是必要见证，不是仅凭 DOM 或“同一时间”。逐个采样时刻仍调用原 render，音频、软字幕、FPS、画质与容器参数不变，只保留最近一张 JPEG。在已发布 2.0.0 之后、本分支不发版；下一版按既有流程把本段新增行为写入双语版本更新日志，不改历史发布记录。

## Reproducibility and acceptance

`run.mjs` builds input with the repository renderer on each arm, then invokes the production MP4 exporter in a child process. It rotates AB, BA, AB (A=old, B=reuse), reports wall time, actual frames/captures/reuse, checks native pixel format decoded frames and soft tracks/sidecars, and writes `summary.json` as each run completes. `--dynamic` only runs the short animation-pressure sample. `--kill-switch` runs one revision with the feature OFF versus ON; `--audio-smoke` is a small deterministic audio/mux check. MP4 outputs, exact input drafts and sidecars stay in the output directory. Nonzero independent-artifact parity reports are deliberate and do not discard the measurements.

`verify-captures.mjs` is a stricter frame-input oracle. In a single controlled target it uses the actual production pose reader and cache, but *always* takes a real JPEG at each sample time. It asserts each would-be reused JPEG equals that frame's fresh bytes, and checks SHA-256 of both complete JPEG input streams. This guarantees comparison of the frame bytes going into the same FFmpeg pipe, not a perceptual similarity threshold. Its elapsed time is not a production speed number. The capture-oracle path is separate from, not a replacement for, the independently encoded artifact check; the report keeps both outcomes and current Chromium run-to-run raster variance explicit.

### Windows Git Bash

In the original checkout, after downloading the bundle. Use an actual Edge path if it differs, and use empty temporary paths. These commands create detached temporary worktrees and never rebase, merge or push. Close encoding and screen capture apps while measuring. The matrix can take several minutes. Use one mode at a time. Existing WebM/MP4 audio coverage remains intact; no online TTS is used.

~~~bash
set -e
bundle='C:/path/to/raa-mp4-frame-reuse-1.bundle'
base=466be0e9762a51a643bee9153d63ff887e811cf5
git fetch --no-tags origin "$base"
git bundle verify "$bundle"
git fetch --no-tags "$bundle" refs/heads/perf/mp4-frame-reuse
candidate=$(git rev-parse FETCH_HEAD)
tmp=$(mktemp -d)
printf 'Results: %s\n' "$tmp"
git worktree add --detach "$tmp/base" "$base"
git worktree add --detach "$tmp/new" "$candidate"
npm --prefix "$tmp/base" ci
cd "$tmp/new"
npm ci
npm run build
export RAA_CHROME='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
export RAA_NO_UPDATE_CHECK=1
node -v >"$tmp/environment.txt"
ffmpeg -version >>"$tmp/environment.txt"
powershell.exe -NoProfile -Command '(Get-Item $env:RAA_CHROME).VersionInfo.ProductVersion' >>"$tmp/environment.txt"
m=bench/mp4-frame-reuse
rc=0; node "$m/run.mjs" "$tmp/base" "$tmp/new" "$tmp/matrix" || rc=$?
printf 'Independent matrix exit code: %s\n' "$rc"
node "$m/verify-captures.mjs" examples/video-tcp.en.md "$tmp/tcp-oracle.json"
node "$m/verify-captures.mjs" "$tmp/matrix/dynamic.md" "$tmp/dense-oracle.json" 4
rc=0; node "$m/run.mjs" "$tmp/base" "$tmp/new" "$tmp/voice" --audio-smoke || rc=$?
printf 'Independent audio-smoke exit code: %s\n' "$rc"
~~~

回传 `environment.txt`、`matrix/summary.json`、`tcp-oracle.json`、`dense-oracle.json`、`voice/summary.json`，以及任何失败的完整首个报错。无需上传原视频、WAV 或 HTML。若作者机旧版两次也出现独立位流/解码差异，保留差异数据，并查同目标 JPEG 原始输入；不能把“独立 MP4 不一致”统计成“已一致”。
