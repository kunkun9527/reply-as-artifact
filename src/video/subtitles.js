// Serialize the exact beat boundaries used by the player; no second duration estimate.
export function serializeSubtitles(timeline, format) {
  if (format !== 'srt' && format !== 'vtt') throw new TypeError('Expected srt or vtt subtitles');
  const vtt = format === 'vtt';
  const stamp = (value) => {
    const ms = Math.round(value * 1000);
    const two = (n) => String(n).padStart(2, '0');
    return two(Math.floor(ms / 3600000)) + ':' + two(Math.floor(ms / 60000) % 60) + ':'
      + two(Math.floor(ms / 1000) % 60) + (vtt ? '.' : ',') + String(ms % 1000).padStart(3, '0');
  };
  const beats = [timeline.title, ...timeline.scenes].flatMap((s) => s.beats);
  return (vtt ? 'WEBVTT\n\n' : '') + beats.map((b, i) => {
    const text = vtt ? b.text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;') : b.text;
    return [String(i + 1), stamp(b.start) + ' --> ' + stamp(b.end), text].join('\n');
  }).join('\n\n') + '\n';
}
