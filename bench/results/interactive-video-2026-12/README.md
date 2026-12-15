# Interactive video renderer benchmark

The baseline is `a6973f481482aec87cb36404aa758f6fba34fe79`. The candidate includes the motion and subtitle changes. For each unchanged draft, rendering captions-only at the default settings produced candidate HTML byte-identical to the integrated checkout at `196463bfe8f397c5c63fe4d59b422fb4d9591c2d`. The tested MP4/WebM exporter, player and Chrome launcher code were also identical.

Linux x86-64; Node 24.24.0, Chromium 158.0.8127.0, FFmpeg and FFprobe 7.1.6-0+deb13u1. Each example uses AB / BA / AB order on the same machine. HTML render is measured in-process with no TTS or command startup. MP4 and WebM open the saved page independently in fresh headless Chromium instances. All 48 exports were checked with FFprobe for codec, 1920×1080 resolution, requested frame rate and duration within one frame plus 10 ms. The benchmark matrices overlapped each other and other integration work; report the medians and not a speed guarantee. The richer tour scenes take longer to encode as WebM in these measurements.

| Draft | Export FPS | Frames | HTML render (ms) | MP4 (s) | WebM (s) | HTML bytes |
|---|---:|---:|---:|---:|---:|---:|
| video-tcp.en.md | 12 | 642 | 25.580 → 16.491 | 41.650 → 40.461 | 65.186 → 63.511 | 144,814 → 151,517 |
| video-tcp.md | 4 | 350 | 15.948 → 35.530 | 24.872 → 22.639 | 30.354 → 34.094 | 146,087 → 152,790 |
| video-artifact-tour.en.md | 4 | 280 | 12.263 → 28.805 | 20.488 → 20.616 | 62.945 → 89.061 | 160,793 → 167,572 |
| video-artifact-tour.md | 4 | 353 | 16.550 → 14.196 | 28.499 → 26.186 | 67.478 → 89.461 | 161,142 → 167,921 |

All cells are before → after medians of three measurements. The export-only frame rate overrides modify only the benchmark copy of the rendered page; production stays at 30 fps. Do not compare times between drafts run at different frame rates.

Reproduce with [the benchmark script](../../video-perf.mjs) and the [setup instructions](../../README.md#video-renderer-and-encoder-timing):

```sh
node bench/video-perf.mjs BEFORE AFTER NEW_DIR_TCP_EN 12 examples/video-tcp.en.md
node bench/video-perf.mjs BEFORE AFTER NEW_DIR_OTHER 4 examples/video-tcp.md examples/video-artifact-tour.en.md examples/video-artifact-tour.md
```

[Raw results](raw.json) · [Median results](summary.json)

中文：同一台 Linux 机器、无配音、同一草稿，同机交替三轮取中位数。上表逐项列原始页体积和独立编码用时。4/12 fps 仅用于测速页，生产仍是 30 fps。共享环境负载会影响数字；本次两份较复杂的导览视频 WebM 编码较慢，不将这组测量泛化为整体提速结论。
