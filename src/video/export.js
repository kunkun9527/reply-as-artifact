// Writing a video file next to the player page. Two ways:
//   MP4    local Chrome (headless, via the Chrome DevTools Protocol) calls the player page's render(t) frame by frame and
//          screenshots it, then ffmpeg encodes H.264 and muxes the narration track. No Playwright / Puppeteer dependency.
//   WebM   the page encodes its own frames with WebCodecs and muxes the container with src/video/webm.js, which every
//          player page carries (it drives the export button too). This module only starts it, watches it and writes the
//          bytes it hands back. Needs Chrome only, no ffmpeg. VP9 video and Opus audio.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { hasCommand } from '../sys.js';
import { openPage, ExportError } from '../chrome.js';
import { createMp4FrameCache, installMp4PoseReader, mp4ReuseSource } from './mp4-reuse.js';

export { findChrome, devtoolsUrl, connect, ExportError } from '../chrome.js';

const CHROME_START_TIMEOUT_MS = 20000;
const WIDTH = 1920;
const HEIGHT = 1080;
const QUALITY = 92;               // the JPEG quality of every captured frame
const WEBM_BITRATE = 3_500_000;   // VP9 at 1080p30: flat slides stay clean at this rate
const WEBM_SLICE = 1_048_572;     // 1 MiB rounded to a multiple of 3, so every base64 slice stands on its own
const WEBM_POLL_MS = 250;         // how often the CLI looks at the page's progress

// Start Chrome, open the page in export mode (stage 1:1, no controls) and hand the session to the caller, which must
// close it: `finally { await player.close() }`. The Chrome launch and CDP client are shared with page export (src/chrome.js).
async function openPlayer(htmlFile, { env, startTimeoutMs }) {
  const player = await openPage(pathToFileURL(htmlFile).href, {
    env, startTimeoutMs, width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, scriptError: 'Player page script error',
  });
  const { page, evaluate, close, tmp } = player;
  try {
    const info = await evaluate('document.fonts.ready.then(() => { window.__amv.exportMode(); return { duration: window.__amv.duration, fps: window.__amv.fps }; })');
    const screenshot = async () => (await page('Page.captureScreenshot', { format: 'jpeg', quality: QUALITY, clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT, scale: 1 } })).data;
    return { info, evaluate, screenshot, close, tmp };
  } catch (e) {
    await close();
    throw e;
  }
}

export async function exportMp4(htmlFile, mp4File, { wav, subtitles, rendered, env = process.env, onProgress = () => {}, startTimeoutMs = CHROME_START_TIMEOUT_MS } = {}) {
  if (typeof WebSocket === 'undefined') throw new ExportError('MP4 export needs Node.js 22 or later (built-in WebSocket)');
  if (!hasCommand('ffmpeg')) throw new ExportError('MP4 export needs ffmpeg: on macOS run brew install ffmpeg; on Linux install it with the package manager');

  const proof = env.RAA_DISABLE_MP4_FRAME_REUSE === '1' ? undefined : mp4ReuseSource(rendered);
  let path = htmlFile;
  let copyDir;
  if (proof !== undefined) {
    // Open precisely the artifact the renderer certified. Don't make a decision
    // from a mutable output path after another process could have replaced it.
    try {
      if (readFileSync(htmlFile, 'utf8') === proof) {
        copyDir = mkdtempSync(join(tmpdir(), 'raa-mp4-source-'));
        const exact = join(copyDir, 'video.html');
        writeFileSync(exact, proof);
        path = exact;
      }
    } catch {
      // Copying is optional: the original path can still use the legacy loop.
    }
  }
  let player;
  try {
    player = await openPlayer(path, { env, startTimeoutMs });
    const { info, evaluate, screenshot, tmp } = player;
    let canProve = false;
    if (path !== htmlFile) {
      try { canProve = await evaluate('(' + installMp4PoseReader.toString() + ')()') === true; }
      catch { /* Probe unavailable: do not trust any pixels. */ }
    }
    const wavFile = wav ? join(tmp, 'voice.wav') : null;
    if (wav) writeFileSync(wavFile, wav);
    const subsFile = subtitles ? join(tmp, 'subtitles.vtt') : null;
    if (subsFile) writeFileSync(subsFile, subtitles);
    const ffmpeg = spawn('ffmpeg', [
      '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(info.fps), '-c:v', 'mjpeg', '-i', '-',
      ...(wavFile ? ['-i', wavFile] : []),
      ...(subsFile ? ['-i', subsFile, '-map', '0:v:0', ...(wavFile ? ['-map', '1:a:0'] : []), '-map', (wavFile ? '2' : '1') + ':s:0', '-c:s', 'mov_text', '-disposition:s:0', '0'] : []),
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium',
      ...(wavFile ? ['-c:a', 'aac', '-b:a', '160k', ...(subsFile ? [] : ['-shortest'])] : []),
      '-movflags', '+faststart', mp4File,
    ], { stdio: ['pipe', 'ignore', 'pipe'] });
    let ffErr = '';
    let exited = false;
    ffmpeg.stderr.on('data', (d) => { ffErr += d; });
    // When ffmpeg exits early, writing to stdin raises EPIPE; swallow it here and let done report the error.
    ffmpeg.stdin.on('error', () => {});
    const done = new Promise((resolve, reject) => {
      ffmpeg.on('error', (e) => { exited = true; reject(new ExportError(`Cannot run ffmpeg: ${e.message}`)); });
      ffmpeg.on('close', (code) => {
        exited = true;
        if (code === 0) resolve();
        else reject(new ExportError(`ffmpeg failed (${code}): ${ffErr.slice(0, 300)}`));
      });
    });
    done.catch(() => {}); // attach the handler first, so no unhandled rejection occurs during the frame loop

    const frames = Math.ceil(info.duration * info.fps);
    const cache = createMp4FrameCache();
    let captured = 0;
    let reused = 0;
    for (let i = 0; i < frames && !exited; i++) {
      const time = i / info.fps;
      let same = false;
      if (canProve) {
        try {
          const proof = await evaluate(`window.__raaMp4Pose(${time})`);
          same = proof === true;
          if (proof !== true && proof !== false) canProve = false;
        } catch {
          // If the optional call failed, render by the normal path. A real
          // render/protocol failure still propagates; never hide it with a cache.
          canProve = false;
          await evaluate(`render(${time})`);
        }
      } else await evaluate(`render(${time})`);
      let bytes = cache.get(same);
      if (bytes) reused++;
      else {
        bytes = Buffer.from(await screenshot(), 'base64');
        captured++;
        cache.set(same, bytes);
      }
      if (exited) break;
      if (!ffmpeg.stdin.write(bytes)) {
        await Promise.race([new Promise((r) => ffmpeg.stdin.once('drain', r)), done.catch(() => {})]);
      }
      if (i % 30 === 0 || i === frames - 1) onProgress(i + 1, frames);
    }
    if (!exited) ffmpeg.stdin.end();
    await done;
    return { frames, duration: info.duration, captured, reused };
  } finally {
    try { await player?.close(); }
    finally {
      if (copyDir) {
        try { rmSync(copyDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 }); }
        catch { /* Match the browser's best-effort scratch cleanup. */ }
      }
    }
  }
}

// The export without ffmpeg: the page encodes the picture and the narration with WebCodecs and muxes the container
// itself (src/runtime/video-export.js), so this only starts it, reports progress and writes the bytes it hands back.
// `raa video --webm` takes this path; `--mp4` always goes through ffmpeg.
export async function exportWebm(htmlFile, webmFile, { env = process.env, onProgress = () => {}, startTimeoutMs = CHROME_START_TIMEOUT_MS, bitrate = WEBM_BITRATE } = {}) {
  if (typeof WebSocket === 'undefined') throw new ExportError('The built-in encoder needs Node.js 22 or later (built-in WebSocket)');

  const player = await openPlayer(htmlFile, { env, startTimeoutMs });
  try {
    const { info, evaluate } = player;
    if (!(await evaluate('window.__amvEnc.supported()'))) {
      throw new ExportError('This browser cannot encode video (WebCodecs is missing). Install ffmpeg to export an MP4');
    }
    const started = await evaluate(`window.__amvEnc.start(${JSON.stringify({ bitrate })})`);
    if (started.error) throw new ExportError(`The browser could not encode the video: ${started.error}`);

    let state = null;
    for (;;) {
      state = await evaluate('window.__amvEnc.progress()');
      if (state.error) throw new ExportError(`The browser stopped encoding: ${state.error}`);
      onProgress(state.done, state.total);
      if (!state.running) break;
      await new Promise((r) => setTimeout(r, WEBM_POLL_MS));
    }

    const size = await evaluate('window.__amvEnc.size()');
    const file = Buffer.alloc(size);
    for (let at = 0; at < size; at += WEBM_SLICE) {
      const slice = await evaluate(`window.__amvEnc.bytes(${at}, ${Math.min(WEBM_SLICE, size - at)})`);
      Buffer.from(slice, 'base64').copy(file, at);
    }
    writeFileSync(webmFile, file);
    return { frames: state.done, duration: info.duration, codec: state.codec, audio: Boolean(state.audio) };
  } finally {
    await player.close();
  }
}
