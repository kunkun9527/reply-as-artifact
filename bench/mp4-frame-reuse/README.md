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

## Linux measurements at the implementation gate

Cloud test computer: Linux x86-64, AMD EPYC 9V74 with 9 available logical CPUs, Node 24.24.0, Chrome for Testing 159.0.8154.59 and FFmpeg 7.1.6. Both drafts were captions-only, 1920×1080 at 30 fps, same encoder and soft subtitle options, three alternating AB/BA/AB rounds. A uses the pinned main release; B uses the exact candidate MP4 exporter. Source API timing is separate from the end-user CLI wiring, which is covered by the certified-result regression and real local bundled CLI parity.

| Draft | Frames | Reuse | Before → after median | Time reduction |
|---|---:|---:|---:|---:|
| TCP English (53.469 s) | 1,605 | 1,200 / 1,605 = 74.77% | 86.603 → 29.204 s | 66.28% |
| Animation pressure (18.450 s) | 554 | 51 / 554 = 9.21% | 31.857 → 30.422 s | 4.51% |

- TCP measures *output ready*, from the final SRT write immediately before export to the final MP4 write, and excludes final Chrome cleanup. Raw A: 88.011/86.603/85.382 s; B: 29.610/28.914/29.204 s. The first benchmarking driver stopped on its independent-artifact comparison before publishing its in-memory wall timings; therefore these filesystem timing points are retained and accurately labelled, not passed off as elapsed times from that driver. The actual production reuse count was verified in a separate full export; its elapsed time is not comparative. [Timing](results/tcp-timing.json) · [capture count](results/tcp-capture-count.json).
- Animation pressure at the existing narration-rate setting 4: 18 short alternating focus beats overlap the motion intervals. A observed 32.512/31.857/31.736 s, B 30.208/30.422/30.429 s. Elapsed source API wall time includes closing Chromium. [Timings and signatures](results/dense-timing.json). Unlike an artificially ineligible raw page, this benchmark exercises the proof even while the picture is changing.
- **Independent re-exports are not always byte-identical on this browser.** TCP native YUV decoded differences were all restricted to zero-based frames 1134–1249 around/after the third-scene transition. Old/old differed by 113–116 frames; matched A/B rounds by 115, 109 and 115; B/B by 114–116. No differences outside the range. All pairs matched frame count, both SRT/VTT sidecars and extracted soft-subtitle packet timestamps/duration/payload. [All comparisons](results/tcp-independent-decode.json). We did not change the old renderer to hide this variance or introduce a pixel tolerance. In the dense case the independent decoded outputs separated into two *cross-arm* groups: A1=B3 and A2=A3=B1=B2. Both groups have 554 frames and the same metadata, sidecars and all 37 soft subtitle packets.
- **Complete byte-level frame-input oracle:** 0 differences for the TCP 1,605-frame input JPEG stream and for the dense 554-frame input JPEG stream, against the fresh-screenshot choice at every temporal sample in the same target. This tests *all* eligible frames, not a subset or SSIM approximation. See [TCP](results/raa-reuse-tcp-oracle.json) and [dense](results/raa-reuse-dense-oracle.json).
- A real separate voiced fixture supplied three synthetic WAV clips via the existing offline audio map. Authenticated reuse retained 118/242 frames and captured 124. Both output MP4s, native decoded 242 video / 174 audio hashes and timing, ffprobe stream metadata, SRT/VTT and three mov_text cue times were checked. No single/unpaired wall time in that verification entered the performance medians.

## Windows lab check

Windows 10 workstation (Xeon W-2225, 8 logical CPUs), Node 22.20.0, Chrome 159.0.8154.59, FFmpeg 9.1, run with [`lab-windows.sh`](lab-windows.sh) in a foreground SSH session (the same launcher exits before the DevTools handshake under pueue on that machine). Three AB/BA/AB rounds:

| Draft | Reuse | Before → after median | Time reduction |
|---|---:|---:|---:|
| TCP English, 1,605 frames | 1,200 | 81.900 → 29.225 s | 64.32% |
| Animation pressure, 554 frames | 51 | 31.195 → 28.780 s | 7.74% |

Both byte-level frame-input oracles reported 0 differences; frame counts, timestamps, audio, soft subtitles and SRT/VTT matched. Independent re-exports again differed only around the third TCP scene fade (old/old: decoded frames 1133–1249) and at one dense frame seen in both arms. Two candidate runs also differed at frames 1131–1132; a feed trace showed those frames were fresh screenshots, not reused JPEGs, so this is the same run-to-run raster variance rather than a stale reuse.

## Limits and existing mismatches

MP4 and WebM sample the same pose clock, but not the same compositor/raster/codec, so there was already no cross-format pixel-equivalence guarantee. The existing header comment in `src/runtime/video-export.js` refers to the CLI as `--mp4` even though that encoder is for `--webm`. This file and its hash-pinned browser script are untouched. The older claim that MP4 takes about 1.3× the video length is removed from help and bilingual video docs because timing is content- and machine-dependent. No release note/version was written into the historical release ledger. Windows Edge, macOS and restored-font variations remain to be validated with the commands above. No hardware encoders, higher FPS, or browser architecture changes were implemented.
