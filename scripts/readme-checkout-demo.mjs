// Generate the standalone launch review and both README screenshots with the bundled CLI.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openPage } from '../src/chrome.js';

const root = new URL('../', import.meta.url);
const cli = fileURLToPath(new URL('skills/reply-as-artifact/scripts/raa.mjs', root));
const output = new URL('docs/demo/checkout/', root);
mkdirSync(output, { recursive: true });

for (const { source, locale, suffix } of [
  { source: 'checkout-launch.en.md', locale: 'en', suffix: '' },
  { source: 'checkout-launch.md', locale: 'zh-CN', suffix: '-zh' },
]) {
  const html = new URL(`checkout.${locale}.html`, output);
  execFileSync(process.execPath, [cli, 'render', fileURLToPath(new URL('examples/workflows/' + source, root)),
    '--no-open', '-o', fileURLToPath(html)], { cwd: fileURLToPath(root), stdio: 'inherit' });
  const page = await openPage(html.href, { width: 1320, height: 900, deviceScaleFactor: 2 });
  try {
    await page.evaluate(`(async () => {
      await document.fonts.ready;
      if (document.querySelectorAll('.raa-panel').length !== 7 ||
          !document.querySelector('.raa-chart') || !document.querySelector('.raa-compare')) {
        throw new Error('Missing demo panels or charts');
      }
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    })()`);
    const shot = await page.page('Page.captureScreenshot', { format: 'png' });
    const png = Buffer.from(shot.data, 'base64');
    const destination = new URL(`docs/images/readme-checkout${suffix}.png`, root);
    if (png.length > 300_000) throw new Error(`Screenshot exceeds 300 KB: ${png.length}`);
    writeFileSync(destination, png);
  } finally {
    await page.close();
  }
}
