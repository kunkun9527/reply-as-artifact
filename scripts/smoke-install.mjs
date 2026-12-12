#!/usr/bin/env node
// Real-install smoke test (called by the CI install job, needs network):
// 1. npx skills add <repo> -l recognizes the skill (fails here when the YAML header is broken, see PR #2);
// 2. install once for real with a temporary HOME, then render a page with the installed raa.mjs;
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, readdirSync, statSync, readFileSync, mkdirSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const home = mkdtempSync(join(tmpdir(), 'raa-smoke-'));
const isolated = (h) => ({
  ...process.env,
  HOME: h,
  XDG_CONFIG_HOME: join(h, '.config'),
  XDG_DATA_HOME: join(h, '.local', 'share'),
  XDG_STATE_HOME: join(h, '.local', 'state'),
  RAA_HOME: join(h, '.reply-as-artifact'),
  RAA_NO_UPDATE_CHECK: '1',
  NO_COLOR: '1',
});
const env = isolated(home);
const sh = (cmd, args, opts = {}) => execFileSync(cmd, args, { encoding: 'utf8', env, stdio: ['pipe', 'pipe', 'pipe'], ...opts });
const step = (name) => process.stdout.write(`\n▶ ${name}\n`);
const strip = (s) => s.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '');

function find(dir, name) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (['node_modules', '.npm', '.git', 'docs', 'test', 'bench'].includes(e)) continue;
    if (e === name) return p;
    if (statSync(p).isDirectory()) {
      const hit = find(p, name);
      if (hit) return hit;
    }
  }
  return null;
}

// The commands in INSTALL.md are run as written, so the guide cannot drift from what works.
// Only the repository source and the agent name are substituted.
const GUIDE_SOURCE = 'kunkun9527/reply-as-artifact';

function guideBlocks() {
  const blocks = [];
  let heading = '';
  let cur = null;
  for (const line of readFileSync(join(ROOT, 'INSTALL.md'), 'utf8').split('\n')) {
    if (cur) {
      if (line.startsWith('```')) { blocks.push({ heading, code: cur.join('\n') }); cur = null; } else cur.push(line);
    } else if (/^#{2,3} /.test(line)) heading = line.replace(/^#+ /, '');
    else if (line.startsWith('```bash')) cur = [];
  }
  return blocks;
}

function runGuide() {
  const guide = guideBlocks();
  const installs = guide.filter(b => b.heading === 'Install the skill').map(b => b.code);
  const generic = `npx -y skills add ${GUIDE_SOURCE} -g -y`;
  const example = `${generic} -a claude-code`;
  if (!installs.includes(generic) || !installs.includes(example)) {
    throw new Error('INSTALL.md must show both the default install and the Claude Code example');
  }
  const version = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version;
  const render = (raa, e) => {
    const actual = execFileSync(process.execPath, [raa, '--version'], { encoding: 'utf8', env: e }).trim();
    if (actual !== version) throw new Error(`Expected ${version}, got ${actual}`);
    const page = execFileSync(process.execPath, [raa, 'render', '-', '--no-open'], {
      encoding: 'utf8', env: e, input: '## B Pilot results\nThe first rollout gate is ready.\n',
    });
    if (!/^✓ /m.test(page)) throw new Error(`The installed bundle cannot render a page:\n${page}`);
  };
  const scenario = (agent, work) => {
    const h = mkdtempSync(join(tmpdir(), `raa-guide-${agent}-`));
    try { work(h, isolated(h)); }
    finally { rmSync(h, { recursive: true, force: true }); }
  };
  for (const agent of ['claude-code', 'codex', 'cursor']) {
    step(`INSTALL.md, installer route, agent "${agent}"`);
    scenario(agent, (h, e) => {
      if (find(h, 'raa.mjs')) throw new Error('An install unexpectedly exists in a fresh HOME');
      const documented = agent === 'claude-code' ? example : `${generic} -a ${agent}`;
      const args = documented.split(' ').slice(1).map(arg => arg === GUIDE_SOURCE ? ROOT : arg);
      // Use the documented install flags, with a physical copy for isolation.
      sh('npx', [...args, '--copy'], { env: e });
      const raa = find(h, 'raa.mjs');
      if (!raa) throw new Error('raa.mjs not found after the documented install');
      render(raa, e);
      process.stdout.write(`✓ ${agent}: install, version check and render work\n`);
    });
  }
  step('INSTALL.md, manual copy route');
  scenario('manual', (h, e) => {
    const target = join(h, '.claude', 'skills', 'reply-as-artifact');
    mkdirSync(join(h, '.claude', 'skills'), { recursive: true });
    cpSync(join(ROOT, 'skills', 'reply-as-artifact'), target, { recursive: true });
    render(join(target, 'scripts', 'raa.mjs'), e);
    process.stdout.write('✓ manual: copied bundle can render without an installer\n');
  });
}

try {
  step('npx skills add -l');
  const list = strip(sh('npx', ['-y', 'skills@latest', 'add', ROOT, '-l']));
  // Check only key signals, not the full wording: a skip / parse error fails, and the list must contain the skill name.
  if (/Skipped|parse error|No (valid )?skills found/i.test(list) || !/reply-as-artifact/.test(list)) {
    throw new Error(`skills CLI did not recognize the skill:\n${list}`);
  }
  process.stdout.write('✓ skills CLI recognizes reply-as-artifact\n');

  step('npx skills add -g (temporary HOME)');
  sh('npx', ['-y', 'skills@latest', 'add', ROOT, '-g', '-a', 'claude-code', '-y', '--copy']);
  const installed = find(join(home, '.claude'), 'raa.mjs');
  if (!installed) throw new Error('raa.mjs not found after install');
  const out = sh(process.execPath, [installed, 'render', '-', '--no-open'], { input: '## A 标题\n```flow\nA -> B\n```\n' });
  if (!/^✓ /m.test(out)) throw new Error(`the installed raa.mjs cannot render a page:\n${out}`);
  process.stdout.write(`✓ ${installed} can render a page\n`);

  runGuide();
} catch (e) {
  process.stderr.write(`✗ ${e.stdout ? strip(String(e.stdout)) : ''}${e.stderr ? strip(String(e.stderr)) : ''}${e.message}\n`);
  process.exitCode = 1;
} finally {
  rmSync(home, { recursive: true, force: true });
}
