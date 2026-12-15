// Conservative proof for the CLI MP4 rasterizer, not for player playback or WebM.
// A pose equality is meaningful only for the exact generated HTML with known,
// time-independent resources. Retain the original value, not a mutable property.
const generated = new WeakMap();
const REVIEWED = new Set(['flow', 'sequence', 'state', 'tree', 'chart', 'stats', 'limits', 'timeline', 'code', 'callout', 'kv']);

export function mp4BlocksHaveStaticResources(video) {
  return [...video.intro, ...video.scenes.flatMap((scene) => scene.blocks)].every((block) =>
    // Markdown can carry raw HTML and images, including images inside components.
    // Reject conservatively even when the characters are only illustrative.
    !/<|!\[/.test(block.text) && (block.type === 'md' || block.type === 'fence' && REVIEWED.has(block.lang)));
}

export function markMp4Reuse(result, eligible) {
  if (eligible === true && typeof result?.html === 'string') generated.set(result, result.html);
  return result;
}

export function mp4ReuseSource(result) {
  return generated.get(result);
}

// Injected only into the private headless MP4 target. Keep self-contained for
// CDP and for the bundled CLI. None of this becomes player HTML or relaxes CSP.
export function installMp4PoseReader() {
  const root = document.documentElement;
  const stage = document.querySelector('.amv-viewport > .amv-stage');
  const controls = document.querySelectorAll('.amv-controls, .amv-chapters');
  const fonts = document.fonts;
  const box = stage?.getBoundingClientRect();
  if (!stage || !root.hasAttribute('data-export') || controls.length !== 2 ||
      [...controls].some((el) => getComputedStyle(el).display !== 'none') ||
      box.x !== 0 || box.y !== 0 || box.width !== 1920 || box.height !== 1080 ||
      !fonts || fonts.status !== 'loaded' || typeof document.getAnimations !== 'function' ||
      // SVG SMIL and animated media can change pixels without mutating their DOM.
      stage.querySelector('img, image, picture, canvas, video, audio, iframe, frame, object, embed, use, animate, animateMotion, animateTransform, set, discard, foreignObject, input, textarea, select, [contenteditable], style, link')) return false;
  let previous;
  let invalid = false;
  const view = () => [
    window.innerWidth, window.innerHeight, window.devicePixelRatio,
    window.scrollX, window.scrollY, window.visualViewport?.scale,
    window.visualViewport?.offsetLeft, window.visualViewport?.offsetTop,
    document.visibilityState, ...['forced-colors: active', 'prefers-contrast: more',
      'prefers-contrast: less', 'prefers-color-scheme: dark', 'prefers-reduced-motion: reduce']
      .map((query) => window.matchMedia('(' + query + ')').matches),
  ].join(',');
  const initialView = view();
  const invalidate = () => { invalid = true; };
  for (const event of ['loading', 'loadingdone', 'loadingerror']) fonts.addEventListener(event, invalidate);
  window.addEventListener('resize', invalidate);
  window.addEventListener('scroll', invalidate);
  const sheetChanges = new MutationObserver(invalidate);
  sheetChanges.observe(document.head, { subtree: true, childList: true, attributes: true, characterData: true });
  // Actual pose state, not an inferred t-window, is the evidence. It includes
  // transforms, ghosts, highlights, captions and visible styling attributes.
  // The other two UI elements are display:none under the stock export CSS;
  // their seek/timer changes are not part of the picture.
  window.__raaMp4Pose = (time) => {
    window.render(time);
    try {
      if (invalid || sheetChanges.takeRecords().length || !root.hasAttribute('data-export') ||
          fonts.status !== 'loaded' || view() !== initialView || !stage.isConnected) {
        invalidate();
        return null;
      }
      if (document.getAnimations().length) { previous = undefined; return null; }
      const pose = root.getAttribute('lang') + '\n' + root.getAttribute('dir') + '\n' +
        root.getAttribute('style') + '\n' + root.dataset.theme + '\n' + root.dataset.mode + '\n' + stage.outerHTML;
      const same = pose === previous;
      previous = pose;
      return same;
    } catch {
      invalidate();
      return null;
    }
  };
  return true;
}

// One extra capture at the start of a static run witnesses stable compositor
// output. A mismatch costs a capture, never a stale frame. Strict boolean only.
export function createMp4FrameCache() {
  let last = null;
  let witnessed = false;
  return {
    get(same) { return same === true && witnessed ? last : null; },
    set(same, bytes) {
      witnessed = same === true && Buffer.isBuffer(bytes) && Boolean(last?.equals(bytes));
      last = Buffer.isBuffer(bytes) ? bytes : null;
    },
  };
}
