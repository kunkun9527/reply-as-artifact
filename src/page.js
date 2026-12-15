// Page envelope: settings on the page's root tag, video voice-over, hidden source draft at the end.
// render / video write the envelope here, patch reads it back with readPage. The format is defined only in this file.
import { esc } from './svg/text.js';
import { SCALE } from './themes/type-scale.js';

const SOURCE_OPEN = '<textarea id="raa-source"';
const SOURCE_RE = new RegExp(`^${SOURCE_OPEN}[^>]*>([\\s\\S]*?)<\\/textarea>`);
const AUDIO_OPEN = '<audio id="amv-audio"';

// lang is already an html lang value when passed in (e.g. zh-CN). dir is written only for a right-to-left language (dir="rtl");
// a left-to-right page keeps the root tag it always had.
// voice is written only on voiced video pages (elevenlabs / local / cmd / system / audio-map); patch keeps the same voice.
// scale is the reader's text size (src/themes/type-scale.js); 1 is the default, so the tag carries it only when it differs.
export function rootTag({ lang, dir, theme, mode, style, scale = 1, voice, video = false, narrationRate = 1, burnSubtitles = true }) {
  const dubbing = video ? (narrationRate === 1 ? '' : ` data-narration-rate="${esc(narrationRate)}"`) +
    (burnSubtitles ? '' : ' data-burn-subtitles="off"') : '';
  return `<html lang="${lang}"${dirAttr(dir)} data-theme="${esc(theme)}" data-mode="${esc(mode)}" data-style="${esc(style)}"${scale === 1 ? '' : ` data-scale="${scale}"`}${voice ? ` data-voice="${esc(voice)}"` : ''}${dubbing}${video ? ' data-video' : ''}>`;
}

// Copies of the root settings, written on the toolbar. A host that serves the page inside its own document leaves the real <html>
// without them; the page runtime sets back whatever the root lacks from these (see the first statement of src/runtime/page.js).
export function rootCarrierAttrs({ lang, dir, theme, mode, style }) {
  return ` data-raa-root-lang="${lang}"${dir === 'rtl' ? ' data-raa-root-dir="rtl"' : ''} data-raa-root-theme="${esc(theme)}" data-raa-root-mode="${esc(mode)}" data-raa-root-style="${esc(style)}"`;
}

const dirAttr = (dir) => (dir === 'rtl' ? ' dir="rtl"' : '');

export function audioTag(wav) {
  return `${AUDIO_OPEN} preload="auto" src="data:audio/wav;base64,${wav.toString('base64')}"></audio>`;
}

// Must be the page's last textarea, right after the optional audioTag.
export function sourceTag(source) {
  return `${SOURCE_OPEN} hidden readonly aria-hidden="true">${esc(source)}</textarea>`;
}

// Read the envelope back: { source, video, template, theme, mode, style, scale, lang, voice, voiced }. source is null when there is no source draft.
// scale is 1 when the tag has none (an older page) or names a value outside the range.
// The body html / markdown may contain tags with the same names, so: settings come only from the document-root <html>,
// the source only from the final textarea, the voice only from the audio right before the source.
export function readPage(html) {
  const s = String(html);
  const root = s.match(/<html\b[^>]*>/)?.[0] ?? '';
  const attr = (name) => root.match(new RegExp(`\\s${name}="([^"]+)"`))?.[1];
  const video = /\sdata-video\b/.test(root);
  const rate = Number(attr('data-narration-rate'));
  const open = s.lastIndexOf(SOURCE_OPEN);
  const m = open === -1 ? null : s.slice(open).match(SOURCE_RE);
  const before = open === -1 ? '' : s.slice(0, open).trimEnd();
  return {
    source: m ? unescapeHtml(m[1]) : null,
    video,
    // A <main class="raa-doc"> in the body does not count; the template's <main> always comes before the body.
    template: video ? 'video' : s.match(/<main class="raa-(sheet|doc raa-explorer|doc)\b/)?.[1]?.replace('doc raa-explorer', 'explorer'),
    theme: attr('data-theme'),
    mode: attr('data-mode'),
    style: attr('data-style'),
    scale: readScale(attr('data-scale')),
    lang: attr('lang'),
    voice: attr('data-voice'),
    ...(video && rate >= 0.25 && rate <= 4 ? { narrationRate: rate } : {}),
    ...(video && attr('data-burn-subtitles') === 'off' ? { burnSubtitles: false } : {}),
    voiced: video && before.endsWith('</audio>') && before.lastIndexOf(AUDIO_OPEN) > before.lastIndexOf('<textarea'),
  };
}

function readScale(raw) {
  const n = Number(raw);
  return Number.isFinite(n) && n >= SCALE.min && n <= SCALE.max ? n : 1;
}

export function unescapeHtml(s) {
  return s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}
