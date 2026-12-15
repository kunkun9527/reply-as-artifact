// Generate the standalone checkout pages (spec interview and launch review) and their README screenshots with the bundled CLI.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openPage } from '../src/chrome.js';

const root = new URL('../', import.meta.url);
const cli = fileURLToPath(new URL('skills/reply-as-artifact/scripts/raa.mjs', root));
const output = new URL('docs/demo/checkout/', root);
mkdirSync(output, { recursive: true });

// Keep local settings, update notices and the current clock out of the public example.
function render(source, html) {
  const work = mkdtempSync(join(tmpdir(), 'raa-checkout-'));
  try {
    writeFileSync(join(work, 'config.json'), JSON.stringify({ colophon: false, update_check: false }));
    execFileSync(process.execPath, [cli, 'render', fileURLToPath(new URL('examples/workflows/' + source, root)),
      '--no-open', '-o', fileURLToPath(html)], {
      cwd: fileURLToPath(root), stdio: 'inherit', env: { ...process.env, RAA_HOME: work, RAA_NO_UPDATE_CHECK: '1' },
    });
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

// Each page: its drafts, what must render, and the reader input to show before the screenshot.
const demos = [
  {
    name: 'checkout', image: 'readme-checkout', drafts: ['checkout-launch.en.md', 'checkout-launch.md'],
    check: `document.querySelectorAll('.raa-panel').length === 7 && document.querySelector('.raa-chart') && document.querySelector('.raa-compare')`,
    act: '',
  },
  {
    name: 'spec', image: 'readme-spec', width: 1200, height: 800, drafts: ['spec-checkout.en.md', 'spec-checkout.md'],
    check: `document.querySelectorAll('.raa-panel').length === 3 && document.querySelector('.raa-interview') &&
      document.querySelectorAll('.raa-mockup').length === 2 && document.querySelector('.raa-scenario')`,
    // Answer part of the interview, pick the suggested flow and open the second screen of the other prototype.
    act: `
      const multi = document.querySelectorAll('.raa-interview fieldset[data-kind="multi"] input');
      multi[0].click(); multi[1].click();
      const text = document.querySelector('.raa-interview fieldset[data-kind="text"] input');
      text.value = '16'; text.dispatchEvent(new Event('input', { bubbles: true }));
      const rank = document.querySelectorAll('.raa-interview fieldset[data-kind="rank"] button');
      rank[0].click(); rank[1].click();
      document.querySelectorAll('.raa-interview fieldset[data-kind="rate"] input')[3].click();
      document.querySelector('.raa-ask input[data-suggested]').click();
      document.querySelectorAll('.raa-ask-card')[1].querySelector('[data-raa-go]').click();
      document.activeElement?.blur();`,
  },
];

for (const demo of demos) {
  for (const [index, source] of demo.drafts.entries()) {
    const locale = index ? 'zh-CN' : 'en';
    const html = new URL(`${demo.name}.${locale}.html`, output);
    render(source, html);
    const page = await openPage(html.href, { width: demo.width ?? 1320, height: demo.height ?? 900, deviceScaleFactor: 2 });
    try {
      await page.evaluate(`(async () => {
        await document.fonts.ready;
        if (!(${demo.check})) throw new Error('Missing ${demo.name} panels or components');
        ${demo.act}
        // The outline scroll marker transitions into place after layout.
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        await Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity)
          .map((a) => a.finished.catch(() => {})));
        await new Promise(resolve => requestAnimationFrame(resolve));
      })()`);
      const shot = await page.page('Page.captureScreenshot', { format: 'png' });
      const png = Buffer.from(shot.data, 'base64');
      const destination = new URL(`docs/images/${demo.image}${index ? '-zh' : ''}.png`, root);
      if (png.length > 300_000) throw new Error(`Screenshot exceeds 300 KB: ${png.length}`);
      writeFileSync(destination, png);
    } finally {
      await page.close();
    }
  }
}
