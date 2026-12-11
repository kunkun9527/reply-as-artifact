// Reading groups are page-only. Start with the parser's original Markdown and fence blocks so lint and source offsets remain intact.
import { Lexer } from 'marked';
import { esc } from './svg/text.js';

const FOLD_EXAMPLE = '### Implementation {fold where="src/app.js:8-12"}\nDetails go here.';
const HEADING = /^ {0,3}###\s+(.*?)(?:[ \t]+#+)?[ \t]*$/;
const FOLD = /\s*\{fold(?=\s|\}|$)(.*)$/;
const FOLD_ATTR = /^(?:\s+(open|where=(?:"[^"\n]+"|'[^'\n]+'|[^\s"'{}]+)))*\s*$/;
const FILE_ATTR = /where=(?:"([^"]+)"|'([^']+)'|([^\s"'{}]+))/;

// Decompose only the Markdown blocks that can contain reading syntax; Markdown's lexer protects fenced code, raw HTML and lists.
function splitMarkdown(block) {
  if (block.type !== 'md' || !block.text.includes('{fold') && !/^ {0,3}###\s/m.test(block.text)) return [block];
  let offset = 0;
  let start = 0;
  let line = block.line;
  let startLine = line;
  const result = [];
  const add = (end) => {
    const text = block.text.slice(start, end);
    if (text.trim()) result.push({ ...block, line: startLine, text });
  };
  for (const token of Lexer.lex(block.text, { gfm: true })) {
    const raw = token.raw;
    const isHeading = token.type === 'heading' && token.depth === 3;
    const heading = isHeading ? raw.split('\n')[0].match(HEADING) : null;
    if (heading) {
      add(offset);
      result.push({ type: 'reading-heading', title: heading[1], text: raw, line });
      start = offset + raw.length;
      startLine = line + raw.split('\n').length - 1;
    }
    offset += raw.length;
    line += raw.split('\n').length - 1;
  }
  add(block.text.length);
  return result;
}

function problem(ctx, host, message, line) {
  const err = new host.RenderError(message, { component: 'fold', line, example: FOLD_EXAMPLE });
  if (!ctx.errors) throw err;
  ctx.errors.push(err);
}

function foldSettings(rest) {
  if (!rest.endsWith('}')) return null;
  const attrs = rest.slice(0, -1);
  if (!FOLD_ATTR.test(attrs)) return null;
  const files = [...attrs.matchAll(new RegExp(FILE_ATTR.source, 'g'))];
  // Tokenise quoted where values before counting flags; a file label can contain spaces (including the word "open").
  const openFlags = attrs.replace(new RegExp(FILE_ATTR.source, 'g'), '').trim().split(/\s+/).filter(Boolean);
  if (files.length > 1 || openFlags.length > 1) return null;
  const where = files[0]?.slice(1).find((part) => part !== undefined);
  return { where, open: openFlags.length === 1 };
}

export function checkReadingPlacement(blocks, ctx, host, reason) {
  for (const b of blocks.flatMap((b) => b.type === 'md' && b.text.includes('{fold') ? splitMarkdown(b) : [])) {
    if (b.type === 'reading-heading' && FOLD.test(b.title)) problem(ctx, host, reason, b.line);
  }
}

export function renderReadingPanel(blocks, ctx, host, renderPanel) {
  if (!blocks.some((b) => b.type === 'md' && b.text.includes('{fold'))) return renderPanel(blocks, ctx, host);
  const parts = blocks.flatMap(splitMarkdown);
  if (!parts.some((b) => b.type === 'reading-heading' && FOLD.test(b.title))) return renderPanel(blocks, ctx, host);
  const output = [];
  let bucket = [];
  let fold;
  const flush = () => {
    if (!bucket.length && !fold) return;
    const body = renderPanel(bucket, ctx, host);
    if (fold) {
      const location = fold.where ? `<code class="am-fold-where">${esc(fold.where)}</code>` : '';
      output.push(`<details class="am-fold" data-am-present${fold.open ? ' open' : ''}><summary><span>${esc(fold.title)}</span>${location}</summary><div class="am-fold-body">${body}</div></details>`);
    } else {
      output.push(body);
    }
    bucket = [];
  };
  for (const block of parts) {
    if (block.type !== 'reading-heading') {
      bucket.push(block);
      continue;
    }
    const match = block.title.match(FOLD);
    if (!match && !fold) {
      bucket.push({ type: 'md', text: block.text, line: block.line });
      continue;
    }
    flush();
    fold = undefined;
    if (!match) {
      bucket.push({ type: 'md', text: block.text, line: block.line });
      continue;
    }
    const title = block.title.slice(0, match.index).trim();
    const settings = foldSettings(match[1]);
    if (!title || !settings) {
      problem(ctx, host, 'fold: use a title, an optional open flag and one optional where="file:line" label', block.line);
      continue;
    }
    fold = { title, ...settings };
    ctx.stats.components.fold = (ctx.stats.components.fold ?? 0) + 1;
  }
  flush();
  return output.join('\n');
}
