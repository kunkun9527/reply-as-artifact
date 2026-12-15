import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => readFileSync(`${ROOT}/${p}`, 'utf8');

// English and Simplified Chinese share structure and examples. Localized
// media add -zh to the matching asset basename.
const READMES = ['README.md', 'README.zh-CN.md'];
const LABELS = { 'README.md': 'English', 'README.zh-CN.md': '简体中文' };
const navigation = /^\[(English|简体中文)\]\((README(?:\.zh-CN)?\.md)\)$/m;

// Splits a README into its fenced code blocks and the prose around them. A ```` fence holds a
// ``` fence, so only a matching character at least as long as the opener closes it. Keep both fence
// lines: their language markers must not drift either.
function splitFences(text) {
  const code = [];
  const prose = [];
  let fence = null;
  let buf = [];
  for (const line of text.split('\n')) {
    const open = line.match(/^(`{3,}|~{3,})/);
    const close = line.trim().match(/^(`+|~+)$/);
    if (!fence && open) {
      fence = open[1];
      buf = [line];
    } else if (fence && close && close[1][0] === fence[0] && close[1].length >= fence.length) {
      buf.push(line);
      code.push(buf.join('\n'));
      fence = null;
    } else if (fence) {
      buf.push(line);
    } else {
      prose.push(line);
    }
  }
  return { code, prose: prose.join('\n') };
}

// GitHub's heading anchors: lowercase, drop the punctuation, turn the spaces into hyphens. A
// heading that repeats gets a -1, -2 suffix on the later copies.
function headingSlugs(prose) {
  const seen = new Map();
  const slugs = new Set();
  for (const line of prose.split('\n')) {
    const m = line.match(/^#{1,6}\s+(.+?)\s*#*\s*$/);
    if (!m) continue;
    let slug = m[1].toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/ /g, '-');
    const n = seen.get(slug) ?? 0;
    seen.set(slug, n + 1);
    slugs.add(n ? `${slug}-${n}` : slug);
  }
  return slugs;
}

const anchors = (prose) => [
  ...[...prose.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]),
  ...[...prose.matchAll(/\]\(#([^)]+)\)/g)].map((m) => m[1]),
];

// Link targets: Markdown links, href / src attributes, srcset candidates and bare URLs. An in-page
// anchor is local to its language. Only the two language links in the navigation row are normalized;
// a README link anywhere else must stay identical to the English source.
function linkTargets(prose) {
  const targets = [];
  for (const source of prose.split('\n')) {
    if (navigation.test(source)) continue;
    const line = source;
    for (const m of line.matchAll(/\]\(\s*([^\s)]+)(?:\s+["'][^"']*["'])?\s*\)/g)) targets.push(m[1]);
    for (const m of line.matchAll(/(?:href|src)=["']([^"']+)["']/g)) targets.push(m[1]);
    for (const m of line.matchAll(/srcset=["']([^"']+)["']/g)) {
      for (const part of m[1].split(',')) targets.push(part.trim().split(/\s+/)[0]);
    }
    const withoutLinkedUrls = line
      .replace(/\]\(\s*([^\s)]+)(?:\s+["'][^"']*["'])?\s*\)/g, '](')
      .replace(/(?:href|src|srcset)=["'][^"']+["']/g, '');
    for (const m of withoutLinkedUrls.matchAll(/https?:\/\/[^\s<>"']+/g)) {
      targets.push(m[0].replace(/[),.;，。、]+$/g, ''));
    }
  }
  return targets.filter((t) => !t.startsWith('#'));
}

const inlineCode = (prose) => [...prose.matchAll(/`[^`\n]+`|<code>[^<]*<\/code>/g)].map((m) => m[0]);

const headingLevels = (prose) =>
  prose.split('\n').filter((l) => /^#{1,6}\s/.test(l)).map((l) => l.match(/^#+/)[0].length);

test('readme languages: each title links to the other language', () => {
  for (const file of READMES) {
    const other = READMES.find((f) => f !== file);
    const heading = read(file).split('\n').filter(Boolean).slice(0, 2);
    assert.match(heading[0], /^# /);
    assert.equal(heading[1], `[${LABELS[other]}](${other})`);
  }
});

test('readme languages: both editions have the same structure, examples and link targets', () => {
  const [en, zh] = READMES.map((file) => splitFences(read(file)));
  assert.deepEqual(zh.code, en.code, 'code blocks');
  assert.deepEqual(inlineCode(zh.prose), inlineCode(en.prose), 'inline code spans');
  const imageLocale = (target) => target.replace(/^docs\/video\.zh-CN\.md#选择在线配音$/, 'docs/video.md#choose-an-online-voice').replace(/^docs\/themes\.zh-CN\.md$/, 'docs/themes.md').replace(/-zh(?=\.(?:png|svg|gif|mp4)$)/, '').replace(/(?<=gallery\/components)\.zh-CN(?=\.md#)/, '').replace(/^examples\/(video-artifact-tour|workflows\/(?:checkout-launch|spec-checkout))(?:\.en)?\.md$/, 'examples/$1.md');
  assert.deepEqual(linkTargets(zh.prose).map(imageLocale), linkTargets(en.prose).map(imageLocale), 'link targets');
  assert.deepEqual(headingLevels(zh.prose), headingLevels(en.prose), 'heading levels');
});

test('readme languages: every relative link and image points to a checked-in path', () => {
  for (const file of READMES) {
    for (const target of linkTargets(splitFences(read(file)).prose)) {
      if (/^[a-z]+:/i.test(target)) continue;
      const path = decodeURIComponent(target.split('#')[0]);
      assert.ok(existsSync(`${ROOT}/${path}`), `${file} links to missing ${target}`);
    }
  }
});

test('readme languages: in-page anchors point at headings in the same file', () => {
  for (const file of READMES) {
    const { prose } = splitFences(read(file));
    const slugs = headingSlugs(prose);
    for (const anchor of anchors(prose)) {
      assert.ok(slugs.has(anchor), `${file} links to #${anchor}, which is not a heading`);
    }
  }
});

test('readme languages: fence parsing accepts tilde blocks and longer closing fences', () => {
  const { code, prose } = splitFences('```html\n<a href="#code-only"></a>\n````\n## Real heading\n~~~html\n<a href="#also-code"></a>\n~~~\nPlain text');
  assert.equal(code.length, 2);
  assert.match(prose, /## Real heading\nPlain text/);
  assert.deepEqual(anchors(prose), []);
});

test('readme languages: target parsing covers quoted titles and single-quoted HTML attributes', () => {
  const targets = linkTargets('![Logo](docs/logo.svg "Logo")\n<img src=\'docs/images/example.png\'>');
  assert.deepEqual(targets, ['docs/logo.svg', 'docs/images/example.png']);
});

test('README screenshots retain readable source sizes and stay within their PNG budgets', () => {
  const readme = read('README.md');
  const paths = linkTargets(readme).filter((p) => /^docs\/images\/readme-.+\.png$/.test(p));
  for (const p of paths) {
    const png = readFileSync(`${ROOT}/${p}`);
    assert.equal(png.toString('ascii', 12, 16), 'IHDR', p);
    const dimensions = [png.readUInt32BE(16), png.readUInt32BE(20)];
    if (p.includes('readme-video-')) assert.deepEqual(dimensions, [1920, 1080], p);
    else assert.ok(dimensions[0] >= 1600, `${p} should be captured at 2×`);
    assert.ok(png.length <= 300_000, `${p} exceeds 300 KB`);
    if (p.includes('readme-page-') || p.includes('readme-video-')) {
      const localized = p.replace(/\.png$/, '-zh.png');
      const zh = readFileSync(`${ROOT}/${localized}`);
      assert.equal(zh.readUInt32BE(16), dimensions[0], localized);
      assert.ok(zh.length <= 300_000, `${localized} exceeds 300 KB`);
    }
  }
  for (const file of READMES) {
    const contents = read(file);
    assert.match(contents, /!\[.*\]\(docs\/images\/readme-checkout(?:-zh)?\.png\)/);
    assert.ok(linkTargets(contents).includes('docs/demo/checkout/'));
    assert.doesNotMatch(contents.split(/<!-- gallery-table:start -->/)[0], /TCP explainer|TCP 讲解/);
    assert.doesNotMatch(contents, /<img[^>]+readme-(?:page|video)-[^>]+width="49%"/);
  }
});

test('README opens with the product and reserves the upstream credit for its license', () => {
  for (const file of READMES) {
    const { prose } = splitFences(read(file));
    const firstImage = prose.match(/!\[[^\n]+\]\(([^)]+)\)/)?.[1];
    assert.equal(firstImage, file.endsWith('zh-CN.md') ? 'docs/images/readme-workflow-zh.gif' : 'docs/images/readme-workflow.gif', file);
    // Finished pages come first; the token and cost evidence follows them.
    const comparison = prose.match(/docs\/images\/readme-api-cost(?:-zh)?\.svg/);
    assert.ok(comparison && prose.indexOf('docs/demo/') >= 0 && prose.indexOf('docs/demo/') < comparison.index, file);
    const license = prose.lastIndexOf('\n## ');
    const credit = 'https://github.com/QingYunA/answer-me-with-html';
    assert.equal(prose.split(credit).length - 1, 1, file);
    assert.ok(prose.indexOf(credit) > license, file);
  }
});

test('the gallery shows five headed two-column tables with a linked preview and description for every component', () => {
  const screenshots = new Set();
  const checks = Object.keys(JSON.parse(read('scripts/component-syntax.json')))
    .flatMap((key) => key === 'tasks' ? ['task', 'tag', 'risk'] : [key]).concat('html/svg').sort();
  for (const [lang, file] of READMES.entries()) {
    const readme = read(file);
    const body = readme.split('<!-- gallery-table:start -->')[1].split('<!-- gallery-table:end -->')[0];
    const groups = [...body.matchAll(/<table>([\s\S]*?)<\/table>/g)];
    const catalog = JSON.parse(read('docs/fork/samples/gallery/catalog.json'));
    const groupSizes = new Map();
    for (const { group } of catalog) groupSizes.set(group, (groupSizes.get(group) ?? 0) + 1);
    const counts = [...groupSizes.values()].map(size => Math.ceil(size / 2) * 2);
    assert.deepEqual([...groupSizes.values()], [4, 7, 10, 8, 6]);
    assert.deepEqual(groups.map(group => [...group[1].matchAll(/<td /g)].length), counts, file);
    const rows = groups.flatMap(group => [...group[1].matchAll(/<tr>([\s\S]*?)<\/tr>/g)])
      .flatMap(row => {
        const cells = [...row[1].matchAll(/<td width="50%" valign="top">(.*?)<\/td>/g)].map(cell => cell[1]);
        assert.equal(cells.length + [...row[1].matchAll(/<td width="50%"><\/td>/g)].length, 2, file);
        return cells;
      });

    const gallery = lang ? 'components.zh-CN.md' : 'components.md';
    const details = read('docs/fork/samples/gallery/' + gallery);
    const keys = rows.map(r => r.match(/<code>([^<]+)<\/code>/)[1]);
    assert.deepEqual([...keys].sort(), checks, file);
    // Every group stays visible under its own heading, with an index line that links to each one.
    assert.doesNotMatch(body, /<details>/i, file);
    const headings = [...body.matchAll(/^### (.+)$/gm)].map(m => m[1]);
    assert.equal(headings.length, groups.length, file);
    for (const [g, name] of headings.entries()) {
      assert.ok(body.includes(`[${name}](#${[...headingSlugs(`### ${name}`)][0]}) ${[...groupSizes.values()][g]}`), name);
    }
    for (const [i, id] of keys.entries()) {
      const key = id.replace('/', '-');
      const image = `${key}${lang ? '-zh' : ''}.png`;
      const fixture = `${lang ? 'zh-CN/' : ''}${key}.md`;
      const path = `docs/images/gallery/${image}`;
      const anchor = `docs/fork/samples/gallery/${gallery}#${key.toLowerCase()}`;
      const row = rows[i];
      assert.ok(row.includes(`href="${anchor}"><img src="${path}" width="400"`), row);
      assert.ok(row.startsWith(`<strong><a href="${anchor}">`), row);
      assert.match(row, /<\/code><br><a [^>]+><img [^>]+><\/a><br>[^<]{10,}$/, row);
      const block = details.split(`\n## ${key}\n\n`)[1]?.split('\n## ')[0];
      assert.ok(block?.includes(`](../../../images/gallery/${image})`), id);
      assert.ok(block?.includes(`](${fixture})`), id);
      const expected = read(`docs/fork/samples/gallery/${fixture}`).trim();
      if (lang) assert.match(expected, /\p{Script=Han}/u, id);
      assert.equal(block.match(/^`{4,}markdown\n([\s\S]+?)\n`{4,}$/m)?.[1], expected, id);
      const png = readFileSync(`${ROOT}/${path}`);
      assert.equal(png.toString('ascii', 12, 16), 'IHDR', path);
      assert.ok(png.readUInt32BE(16) >= 1500 && png.readUInt32BE(20) > 90, path);
      assert.ok(png.length >= 3_000 && png.length <= 300_000, path);
      assert.ok(!screenshots.has(png.toString('base64')), `${path} repeats a previous screenshot`);
      screenshots.add(png.toString('base64'));
    }
    assert.doesNotMatch(readme, /^raa\s+\w+/m, file);
  }
});


test('the README comparison uses reproducible, localized SVGs without duplicating tables', async () => {
  const { execFileSync } = await import('node:child_process');
  execFileSync(process.execPath, ['scripts/readme-benchmark-charts.mjs', '--check'], { cwd: ROOT });
  for (const [index, file] of READMES.entries()) {
    const suffix = index ? '-zh' : '';
    const section = read(file).split(/^## /m).find((s) => /^(Less text for the model to write|模型少写多少)\n/.test(s));
    assert.ok(section, file);
    assert.equal([...section.matchAll(/<img |!\[/g)].length, 2, file);
    assert.ok(section.includes(`docs/images/readme-token-comparison${suffix}.svg`), file);
    assert.ok(section.includes(`docs/images/readme-api-cost${suffix}.svg`), file);
    assert.doesNotMatch(section, /^\|/m, file);
  }
});


test('README links directly to the narrated MP4 and its source in each language', () => {
  for (const [index, file] of READMES.entries()) {
    const suffix = index ? '-zh' : '';
    const targets = linkTargets(read(file));
    const media = `docs/readme-media/artifact-tour${suffix}`;
    assert.ok(!targets.includes(`${media}.gif`), file);
    assert.ok(targets.includes(`docs/images/readme-video-preview${suffix}.gif`), file);
    assert.deepEqual(targets.filter((t) => t.startsWith('docs/readme-media/')), [`${media}.mp4`, `${media}.mp4`], file);
    assert.ok(targets.includes(`examples/video-artifact-tour${index ? '' : '.en'}.md`), file);
    const mp4 = readFileSync(`${ROOT}/${media}.mp4`);
    assert.equal(mp4.toString('ascii', 4, 8), 'ftyp', file);
    for (const kind of ['vide', 'soun']) {
      const handler = Buffer.concat([Buffer.from('hdlr'), Buffer.alloc(8), Buffer.from(kind)]);
      assert.ok(mp4.includes(handler), `${file}: expected an MP4 ${kind} track`);
    }
  }
});

test('the README shows finished pages and video first, then install, editing, the gallery and the evidence', () => {
  const paths = [
    ['README.md', ['See it in action', 'Video showcase', 'Install', 'Change one part, keep the rest', 'Component gallery', 'Less text for the model to write']],
    ['README.zh-CN.md', ['成品展示', '视频案例', '安装', '只改一处，其余保留', '组件画廊', '模型少写多少']],
  ];
  for (const [file, expected] of paths) {
    const headings = [...read(file).matchAll(/^## (.+)$/gm)].map(match => match[1]);
    assert.deepEqual(headings.slice(0, expected.length), expected, file);
  }
});

test('the themes page shows every built-in page theme in light and dark, in both languages', async () => {
  const { BUILTIN } = await import('../src/themes/registry.js');
  const names = BUILTIN.list('page').map((t) => t.name);
  for (const [file, suffix] of [['docs/themes.md', ''], ['docs/themes.zh-CN.md', '-zh']]) {
    const images = [...read(file).matchAll(/<img src="([^"]+)"/g)].map((m) => m[1]);
    const expected = names.flatMap((name) => ['light', 'dark'].map((mode) => `images/themes/${name}-${mode}${suffix}.png`));
    assert.deepEqual([...images].sort(), [...expected].sort(), file);
    for (const image of images) assert.ok(existsSync(`${ROOT}/docs/${image}`), `${file} shows missing ${image}`);
  }
});
