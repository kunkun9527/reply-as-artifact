// Regenerate the downloadable README examples without Chrome or user config.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { renderDoc } from '../src/render.js';

const output = new URL('../docs/demo/', import.meta.url);
mkdirSync(output, { recursive: true });
for (const [input, name] of [['tcp.en.md', 'tcp.en.html'], ['tcp.md', 'tcp.zh-CN.html']]) {
  const source = readFileSync(new URL(`../examples/${input}`, import.meta.url), 'utf8');
  const { html } = renderDoc(source, { theme: 'claude', mode: 'light' }, {}, { colophon: false });
  writeFileSync(new URL(name, output), html);
}
