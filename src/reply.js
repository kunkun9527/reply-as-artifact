// Reply instructions for the host consuming a successful page render, not changes to the page or opener.
import { pathToFileURL } from 'node:url';
import { installMethod } from './update.js';

function hostFor(env, scriptPath) {
  // Prefer live host markers to a path that only identifies how the copy was installed.
  if (env.DSH_PROFILE) return 'dsh';
  if (env.CODEX_THREAD_ID || env.CODEX_SESSION_ID) return 'codex';
  if (installMethod(scriptPath) === 'dsh') return 'dsh';
  return null;
}

function forwardPath(file) {
  return /^(?:[a-z]:[\\/]|\\\\)/i.test(file) ? file.replace(/\\/g, '/') : file;
}

function localFileUrl(file, path) {
  // Build a URL, not a raw path: spaces, percent signs and # in filenames must round-trip.
  if (file !== path || /^[a-z]:\//i.test(path)) {
    const encoded = encodeURI(path.toWellFormed()).replace(/[?#]/g, (char) => encodeURIComponent(char));
    return encoded.startsWith('//') ? 'file:' + encoded : 'file:///' + encoded;
  }
  return pathToFileURL(file).href;
}

// Copyable Markdown needs a single line, an escaped label, and a destination that includes spaces.
const oneLine = (value) => value.replace(/[\x00-\x1f\x7f]/g, (char) => encodeURIComponent(char));
function markdownLink(value, directPath = false) {
  const label = oneLine(value).replace(/[\\\[\]`*_<>]/g, '\\$&');
  const address = oneLine(value);
  const destination = directPath || /[\s()<>]/.test(address)
    ? '<' + address.replace(/[<>]/g, '\\$&') + '>'
    : address;
  return `[${label}](${destination})`;
}

export function replyLines(file, link, { env, scriptPath, open }) {
  const host = hostFor(env, scriptPath);
  const path = forwardPath(file);
  const address = link ?? (host === 'dsh' ? path : localFileUrl(file, path));
  const lines = [`reply: ${markdownLink(address, !link && host === 'dsh')}`];
  if (host === 'dsh') {
    lines.push(`next: If available, call present with the absolute page path ${JSON.stringify(path)} before replying.`);
  } else if (host === 'codex' && link && open !== false) {
    lines.push(`next: If available, call open_in_codex with ${JSON.stringify({ target: { type: 'browser', url: link } })} before replying.`);
  }
  return lines;
}
