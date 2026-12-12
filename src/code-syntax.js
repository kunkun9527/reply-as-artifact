// Deliberately small lexical coloring, not a parser: fall back to plain text for languages without rules.
// No runtime script or highlighting engine is needed. All text (including highlighted fragments) is escaped.
import { esc } from './svg/text.js';

const keywords = (words) => new Set(words.split(' '));
const JS = keywords('as async await break case catch class const continue default delete do else enum export extends false finally for from function if implements import in instanceof interface let new null of private protected public readonly return static super switch this throw true try type typeof undefined var void while yield');
const PY = keywords('and as assert async await break case class continue def del elif else except False finally for from global if import in is lambda match None nonlocal not or pass raise return True try while with yield');
const SHELL = keywords('case do done elif else esac export fi for function if in local readonly return set then until while');
const C = keywords('auto bool break case char class const continue default do double else enum extern false float for if inline int long new nullptr private public return short signed static struct switch true typedef unsigned void volatile while');
const SQL = keywords('and as asc by case create cross delete desc distinct drop else end false from group having inner insert into is join left limit not null offset on or order outer right select set table then true union update values when where with');

const profiles = [
  [/^(?:[cm]?js|jsx|tsx?|javascript|typescript|json|jsonc)$/i, JS, '//', true],
  [/^(?:py|python)$/i, PY, '#', false],
  [/^(?:sh|bash|shell|zsh)$/i, SHELL, '#', false],
  [/^(?:c|cpp|c\+\+|h|hpp|java)$/i, C, '//', true],
  [/^sql$/i, SQL, '--', true, true],
];

const tokens = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|0[xX][\da-fA-F]+|(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?|[$\p{L}_][$\p{L}\p{N}_]*/gu;
const marked = (raw, kind) => `<i data-raa-syntax="${kind}">${esc(raw)}</i>`;

// A row remains one .raa-ln span, so selection, copy and line links still use the same text and line numbers.
export function colorCode(lines, lang) {
  const profile = profiles.find(([name]) => name.test(lang));
  if (!profile) return lines.map(esc);
  const [, words, marker, blockComments, foldCase] = profile;
  const chunks = new RegExp(`${blockComments ? '/\\*|' : ''}${marker}.*|${tokens.source}`, 'gu');
  let comment = false;
  return lines.map((line) => {
    let html = '';
    let at = 0;
    while (at < line.length) {
      if (comment) {
        const end = line.indexOf('*/', at);
        const to = end < 0 ? line.length : end + 2;
        html += marked(line.slice(at, to), 'comment');
        at = to;
        comment = end < 0;
        continue;
      }
      chunks.lastIndex = at;
      const m = chunks.exec(line);
      if (!m) break;
      html += esc(line.slice(at, m.index));
      at = m.index + m[0].length;
      const raw = m[0];
      if (raw === '/*') {
        const end = line.indexOf('*/', at);
        at = end < 0 ? line.length : end + 2;
        comment = end < 0;
        html += marked(line.slice(m.index, at), 'comment');
      } else if (raw.startsWith(marker)) {
        html += marked(raw, 'comment');
      } else {
        const kind = /^["'`]/.test(raw) ? 'string'
          : /^(?:\d|\.\d)/.test(raw) ? 'number'
          : words.has(foldCase ? raw.toLowerCase() : raw) ? 'keyword'
          : /^[$\p{L}_]/u.test(raw) && /^\s*\(/.test(line.slice(at)) ? 'function' : '';
        html += kind ? marked(raw, kind) : esc(raw);
      }
    }
    return html + esc(line.slice(at));
  });
}
