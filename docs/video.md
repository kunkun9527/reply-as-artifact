# Explainer video details

[简体中文](video.zh-CN.md)

Everything `raa video` does. The README lists only the most common points.

What `raa video` does:

- **Built step by step.** When the Nth line of narration plays, the Nth step of the diagram appears. Arrows draw themselves. If there are more lines than steps, the extra lines at the start act as an intro.
- **Spoken narration.** The agent writes narration the way a person explains things out loud, not like a manual.
- **Camera focus.** `[Server]` in the narration pushes the camera toward that node and highlights it. The diagram never leaves the frame.
- **Objects carry over.** A node with the same name in the next scene glides to its new place instead of cutting.
- **Narration.** It uses ElevenLabs if `ELEVENLABS_API_KEY` is set (optional; [setup guide](elevenlabs.md)), the system voice otherwise, and captions only if neither exists. The system voice is picked for each line from the voices installed on the machine: macOS `say` reads a line with the installed voice of its language, and Traditional Chinese takes a Taiwan voice (`zh_TW`) when one is installed; Linux reads it with the espeak-ng voice for the language. A line whose language has no installed voice keeps its caption without narration, and the run says which language that was: nothing is read by a voice for another language. Each beat lasts as long as its audio, so picture and voice stay in sync.
- **Local voice.** `--voice local` uses an OpenAI-compatible `POST /v1/audio/speech` server you run yourself that returns 16-bit PCM WAV, such as [mlx-audio](https://github.com/Blaizzy/mlx-audio) with Qwen3-TTS or [Kokoro-FastAPI](https://github.com/remsky/Kokoro-FastAPI). Set `RAA_TTS_URL` to the server root; set `RAA_TTS_MODEL` and `RAA_TTS_VOICE` unless the server has defaults, and `RAA_TTS_API_KEY` if it requires a key. `RAA_TTS_EXTRA` is a JSON object of model-specific options merged into each request; `RAA_TTS_MODEL` and `RAA_TTS_VOICE` override the same fields in it, and `raa` always sets `input`, `response_format` and `stream`. A clip much shorter or longer than its text suggests is generated again, up to `RAA_TTS_ATTEMPTS` tries (default 3; 1 turns the check off). `raa patch` keeps the voice a video was made with. Example: `RAA_TTS_URL=http://127.0.0.1:8000 RAA_TTS_MODEL=mlx-community/Qwen3-TTS-12Hz-1.7B-CustomVoice-4bit RAA_TTS_VOICE=vivian raa video draft.md --voice local`. Kokoro, after `docker run -p 8880:8880 ghcr.io/remsky/kokoro-fastapi-cpu:latest`: `RAA_TTS_URL=http://127.0.0.1:8880 RAA_TTS_MODEL=kokoro RAA_TTS_VOICE=af_bella raa video draft.md --voice local`.
- **Command voice.** `--voice cmd` runs a command-line TTS once per narration line, with no server, so it works in a sandbox that cannot listen on a port: [edge-tts](https://github.com/rany2/edge-tts), [piper](https://github.com/OHF-Voice/piper1-gpl), a Kokoro CLI, or `say` outside a sandbox. `RAA_TTS_CMD` is the command. `raa` splits it into words itself (spaces separate words, `'…'` and `"…"` group them) and runs it without a shell, so narration text is never read as shell syntax. In each word, `{out}` is the file the command writes its audio to (required), `{text_file}` a file holding the line, `{text}` the line itself and `{lang}` the line's language tag; the line is also written to the command's stdin. Prefer `{text_file}` or stdin to `{text}`: a line that starts with `-` can be taken for an option. Audio that is not 16-bit PCM WAV is converted with ffmpeg. Clips use the same silence trimming and speech cache as the other voices; the cache key is the command and the line (and its language when the command uses `{lang}`), so a changed command reads every line again. A missing program, a non-zero exit, no audio or only silence stops the render with a message that names the problem. edge-tts reads with Microsoft's online voices, so it needs the network (`pip install edge-tts`; `edge-tts --list-voices` lists them): `RAA_TTS_CMD='edge-tts --voice zh-CN-XiaoxiaoNeural --file {text_file} --write-media {out}' raa video draft.md --voice cmd`. piper runs offline and reads stdin: `RAA_TTS_CMD='piper --model en_US-lessac-medium.onnx --output_file {out}'`. macOS `say` outside a sandbox: `RAA_TTS_CMD='say -o {out} --file-format=WAVE --data-format=LEI16@22050 -f {text_file}'`. `raa patch` keeps the voice a video was made with, so set `RAA_TTS_CMD` again when you patch it.
- **Audio map.** `--audio-map lines.json` reads ready-made audio from a JSON object whose keys are narration lines and whose values are audio files: `{"First the client sends SYN.":"audio/01.mp3"}`. Relative paths start at the map file's folder. Matching removes one leading `> ` narration marker and `[ ]` markers and collapses extra whitespace. A line without a key or a missing audio file stops the render and names the problem. Clips use the same silence trimming, silent-line stop and speech cache as `--voice local`; the cache key includes the map file and every audio file's size, modification time and SHA-256 content hash, so changed audio is read again. Multichannel 16-bit PCM WAV is downmixed to mono; other WAV encodings and non-WAV audio are converted with ffmpeg and fail with a clear message when ffmpeg is unavailable. `--audio-map` cannot be combined with an explicit `--voice`; a configured default voice is ignored when a map is given. To patch a mapped video, pass its map again or choose another source with `--voice`.
- **Same look as the pages.** Claude is the default: warm paper, serif titles, and clay highlights. Set `mode: dark` for the dark palette. Choose `theme: blueprint` for a ruled drawing, `theme: shadcn` for cards, or `theme: 3b1b` for the dark 3Blue1Brown style.
- **Chapters and speed.** A chapter strip sits above the player controls: one chip per scene, the current chapter highlighted, and a click jumps into that scene and keeps playing. The ticks on the progress bar jump too. The speed button cycles 0.5× to 2×; the narration stretches with the picture.
- **One file.** The page has the audio inside and plays offline. The player's export button (⤓) encodes the same video in the browser and downloads it — no terminal, no ffmpeg — and shows its progress, and a click on the cover stops it. It needs a secure context (a local file or `localhost`): WebCodecs is not available to a page served over plain HTTP. Add `--mp4` for a 1080p MP4 (H.264 + AAC) next to the page. It needs ffmpeg; export time depends on motion and the machine. Add `--webm` for the same video as a WebM (VP9 + Opus) that the page encodes itself. It needs no ffmpeg; its time depends on how much of the page moves (measured: 28 s for an 11-second draft, 13.5 minutes for a 2:27 explainer with five scenes, 1080p30 on a laptop CPU). Both need Chrome and Node.js 22+, and you can give both flags.

The draft for the example video ([examples/video-tcp.en.md](../examples/video-tcp.en.md), about 45 seconds) is 1.3 KB, a few hundred output tokens. Rendering takes under a second without voice and about 4 seconds with the system voice. The agent only makes videos when you ask; always-on mode still makes pages. Full syntax: `raa help video`.

## Choose an online voice

Install the third-party `edge-tts` command (`python -m pip install edge-tts`) and FFmpeg, then opt in to Microsoft Edge neural speech:

```bash
node skills/reply-as-artifact/scripts/raa.mjs video draft.md --voice edge --mp4 --no-open
```

Mandarin uses **Xiaoxiao** (`zh-CN-XiaoxiaoNeural`) and English uses **Jenny** (`en-US-JennyNeural`). List the available names with `edge-tts --list-voices`. Set `RAA_EDGE_VOICE` to pick a different voice or to use another language:

```bash
RAA_EDGE_VOICE=en-US-GuyNeural node skills/reply-as-artifact/scripts/raa.mjs video draft.md --voice edge --mp4 --no-open
```

In PowerShell, run `$env:RAA_EDGE_VOICE = 'en-US-GuyNeural'` before the video command. To save Edge as your own default provider, run `config set voice edge` with the bundled CLI. Restore the usual default with `config set voice auto`. Edge sends narration lines to Microsoft's online service. `auto` never selects Edge. For an installed offline voice, use `--voice system`; for captions alone, use `--voice off`.

## Reusing still frames in MP4 exports

The CLI's MP4 export still renders each sampling time at 1920 × 1080, 30 frames per second. For a newly generated video with a built-in theme and reviewed static components, it may reuse the previous JPEG. It checks that the screen state is unchanged, no resource or font is pending, and no animation is running. It captures an extra frame at the start of a hold and only starts reusing after two JPEGs agree exactly. Animated transitions, raw HTML or SVG, images, custom themes, unrecognized components, and unproven states use regular captures. Dynamic videos may save few captures.

This does not drop frames, change picture or audio encoding, reschedule narration or subtitles, or change the browser's export button or `--webm`. To force a fresh screenshot at every time when comparing outputs, set `RAA_DISABLE_MP4_FRAME_REUSE=1` for the command:

```bash
RAA_DISABLE_MP4_FRAME_REUSE=1 raa video draft.md --mp4 --no-open
```

In PowerShell, set `$env:RAA_DISABLE_MP4_FRAME_REUSE = '1'` for the test and remove it afterward with `Remove-Item Env:RAA_DISABLE_MP4_FRAME_REUSE`. No FPS flag or GPU encoder is added.

## Subtitles and external dubbing

```bash
raa video draft.md --voice off --narration-rate 0.75 --mp4 --srt --vtt --no-burn-subtitles
```

Import the SRT into a dubbing editor and place the clips on the cue timeline of the silent MP4. Each narration line produces one cue. The line marker and focus brackets are stripped, but the focused words remain. Sidecars use the same millisecond beat boundaries as the rendered player and video; the encoded picture is sampled at 30 frames per second. The existing on-picture caption stays visible for 300 ms into the pause for readability; this does not extend the voice cue. Render the video and cue files together after changing text or timing: patching the player keeps its narration rate and caption visibility but does not refresh exported files.

`--narration-rate` is a multiplier from 0.25 to 4 (default 1), applied only to estimated beats, never to existing audio. Lower it to give external speech more time. `--no-burn-subtitles` hides on-picture captions in the player and in MP4/WebM exports, including the player’s export button; it does not remove cue text. If you want a selectable MP4 subtitle track, add `--soft-subtitles` with `--mp4`. The track is independent of on-picture captions. SRT and VTT are written beside the HTML.

## Motion without extra draft text

Chart bars grow from zero; lines and donut wedges draw in authored order. Simple metric numbers count up, limit bars fill and briefly emphasize an exceeded limit, and messages and diagram edges carry a moving dot. A focused node brightens as its surroundings dim. Code rows and the highlighted line reveal in sequence; titles and headers ease into view. Every pose is a function of the timeline, including when seeking or exporting. Narration audio has no word-level timing, so the player does not claim exact word-by-word synchronization.
