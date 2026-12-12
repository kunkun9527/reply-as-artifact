// The selectors a theme's decoration css (the `css` field of a theme file, after the leading &) may target.
// This list is a compatibility contract: base.css keeps every class named here, so a theme file written against it
// keeps working in later versions (CONTRIBUTING.md, "Theme compatibility"). Add to it freely; never remove or rename an entry.
// test/theme-files.test.js checks that every class in the list exists in base.css.
export const THEME_SELECTORS = Object.freeze([
  // The page head: title, intro and the line of meta tags.
  '.raa-head', '.raa-head h1', '.raa-head-meta', '.raa-intro',
  // A panel: the head (ID, title, meta) and the body that holds the components.
  '.raa-panel', '.raa-panel--bare', '.raa-panel-head', '.raa-panel-head h2', '.raa-panel-id', '.raa-panel-meta', '.raa-panel-body',
  // Prose, callouts and key-value tables.
  '.raa-md', '.raa-callout', '.raa-callout--ok', '.raa-callout--warn', '.raa-callout--err', '.raa-callout-title', '.raa-kv',
  // The panel comment button (inside the panel head) and its "has a comment" state, so it stays visible on a dark or coloured head.
  '.raa-comment-btn', '.raa-comment-btn--on',
  // Page containers, contents, code cards, scrolling tables and toolbar controls.
  '.raa-sheet', '.raa-doc', '.raa-toc', '.raa-outline', '.raa-contents', '.raa-eyebrow',
  '.raa-codeblock', '.raa-code', '.raa-code-head', '.raa-table-wrap', '.raa-btn', '.raa-pick',
  // The drawing frame and its rulers (blueprint).
  '.raa-frame', '.raa-ruler',
]);
