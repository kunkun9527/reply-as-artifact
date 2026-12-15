// Rebuild README assets with Node 22+, Chrome and ffmpeg.
// --narrated also replaces the existing online Edge voice showcase videos.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, copyFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const run = (args, env = process.env) =>
  execFileSync(process.execPath, args, { cwd: root, env, stdio: 'inherit' });
if (process.argv.slice(2).some((arg) => arg !== '--narrated')) throw new Error('Use: node scripts/readme-media.mjs [--narrated]');
run(['scripts/readme-benchmark-charts.mjs']);
run(['scripts/readme-checkout-demo.mjs']);
run(['scripts/readme-shots.mjs']);
run(['scripts/readme-interaction.mjs']);
run(['scripts/readme-gallery.mjs']);
if (process.argv.includes('--narrated')) {
  const work = mkdtempSync(join(tmpdir(), 'raa-readme-voice-'));
  try {
    writeFileSync(join(work, 'config.json'), JSON.stringify({ colophon: false, update_check: false }));
    const cases = [
      ['examples/video-artifact-tour.en.md', 'artifact-tour', 'en-US-JennyNeural'],
      ['examples/video-artifact-tour.md', 'artifact-tour-zh', 'zh-CN-XiaoxiaoNeural'],
    ];
    for (const [draft, output, voice] of cases) {
      const base = join(work, output);
      run(['skills/reply-as-artifact/scripts/raa.mjs', 'video', draft,
        '--voice', 'edge', '--mp4', '--no-open', '-o', base + '.html'],
      { ...process.env, RAA_HOME: work, RAA_EDGE_VOICE: voice });
    }
    for (const [, output] of cases) {
      copyFileSync(join(work, output + '.mp4'), join(root, 'docs/readme-media', output + '.mp4'));
    }
    run(['scripts/readme-interaction.mjs', '--video-only']);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}
