// Claude artifact palette: warm paper, clay accents, and system fonts for an offline page.
export default {
  "name": "claude",
  "summary": "Claude artifact style",
  "scope": [
    "page",
    "video"
  ],
  "label": {
    "zh": "Claude",
    "zh-Hant": "Claude",
    "en": "Claude",
    "ja": "Claude",
    "he": "Claude",
    "tr": "Claude"
  },
  "tokens": {
    "common": {
      "--radius": "12px",
      "--am-reading-heading": "var(--head-font)",
      "--am-syntax-keyword": "var(--accent)",
      "--am-syntax-string": "var(--ok)",
      "--am-syntax-number": "var(--warn)",
      "--am-syntax-comment": "var(--ink-3)",
      "--am-syntax-function": "var(--ink)",
      "--am-syntax-function-weight": "650",
      "--am-chart-highlight": "var(--am-clay)",
      "--am-chart-dim": "var(--am-oat)",
      "--shadow": "none",
      "--bw": "1.5px",
      "--font-sans": "system-ui, -apple-system, \"Segoe UI\", Roboto, \"PingFang SC\", \"Microsoft YaHei\", sans-serif",
      "--font-mono": "ui-monospace, \"SF Mono\", Menlo, Consolas, monospace",
      "--head-font": "ui-serif, Georgia, \"Times New Roman\", \"Noto Serif SC\", \"Source Han Serif SC\", \"Songti SC\", \"Microsoft YaHei\", serif",
      "--node-radius": "10px",
      "--node-width": "1.5px",
      "--cluster-fill": "transparent",
      "--edge-width": "1.5px"
    },
    "light": {
      "--bg": "#FAF9F5",
      "--am-clay": "#D97757",
      "--am-oat": "#E3DACC",
      "--paper": "#FFFFFF",
      "--ink": "#141413",
      "--ink-2": "#3D3D3A",
      "--ink-3": "#6E6D68",
      "--line": "#D1CFC5",
      "--line-2": "#E6E3DA",
      "--fill": "#F0EEE6",
      "--accent": "#A9522F",
      "--accent-bg": "#FBF0EA",
      "--ok": "#5A6E42",
      "--ok-bg": "#EDF0E6",
      "--err": "#B04A3F",
      "--err-bg": "#FAEEEC",
      "--warn": "#8A5A14",
      "--warn-bg": "#F3EADB",
      "--head-bg": "#141413",
      "--head-fg": "#FAF9F5",
      "--node-fill": "#FFFFFF",
      "--node-stroke": "#D1CFC5",
      "--node-text": "#141413",
      "--hi-fill": "#FBF0EA",
      "--hi-stroke": "#D97757",
      "--hi-text": "#141413",
      "--edge-color": "#87867F",
      "--note-fill": "#F3EEE4",
      "--note-stroke": "#E3DACC",
      "--cluster-stroke": "#E3DACC",
      "--series-1": "#C8643F",
      "--series-2": "#5F7A45",
      "--series-3": "#6A6862",
      "--series-4": "#A0772F",
      "--series-5": "#4F6F86",
      "--series-6": "#8E5A72"
    },
    "dark": {
      "--bg": "#262624",
      "--am-clay": "#E8956F",
      "--am-oat": "#514638",
      "--paper": "#30302E",
      "--ink": "#FAF9F5",
      "--ink-2": "#D9D6CC",
      "--ink-3": "#A3A198",
      "--line": "#4A4945",
      "--line-2": "#3B3A37",
      "--fill": "#2B2A28",
      "--accent": "#E8956F",
      "--accent-bg": "#45322A",
      "--ok": "#A9BE8C",
      "--ok-bg": "#2F3527",
      "--err": "#EC8F84",
      "--err-bg": "#462B27",
      "--warn": "#E1B36A",
      "--warn-bg": "#40341F",
      "--head-bg": "#FAF9F5",
      "--head-fg": "#141413",
      "--node-fill": "#30302E",
      "--node-stroke": "#5A5954",
      "--node-text": "#FAF9F5",
      "--hi-fill": "#45322A",
      "--hi-stroke": "#E8956F",
      "--hi-text": "#FAF9F5",
      "--edge-color": "#A3A198",
      "--note-fill": "#2B2A28",
      "--note-stroke": "#4A4945",
      "--cluster-stroke": "#4A4945",
      "--series-1": "#E8956F",
      "--series-2": "#A9BE8C",
      "--series-3": "#BDBAB0",
      "--series-4": "#E1B36A",
      "--series-5": "#8FB3CC",
      "--series-6": "#D49AB4"
    }
  },
  css: `& body { font-size: var(--am-fs-heading); line-height: 1.6; color: var(--ink-2); }
& .am-sheet { max-width: 1180px; padding-block-start: 56px; }
& .am-doc:not([data-ex]) { max-width: 856px; padding-block-start: 56px; }
& .am-head h1 {
  color: var(--ink); font-family: var(--head-font); font-weight: 500;
  font-size: clamp(var(--am-fs-title-compact), calc(4vw * var(--am-scale, 1)), var(--am-fs-title-wide)); letter-spacing: -.01em;
}
& .am-head-meta, & .am-eyebrow, & .am-panel-meta {
  font: var(--am-fs-label)/1.4 var(--font-mono); color: var(--ink-3); letter-spacing: .08em; text-transform: uppercase;
}
& .am-intro {
  max-width: none; padding: 14px 18px; background: var(--paper); border: 1.5px solid var(--line);
  border-inline-start: 3px solid var(--am-clay); border-radius: 10px;
}
& .am-panel-head { background: transparent; color: var(--ink); border-block-end: 1px solid var(--line-2); }
& .am-panel-head h2 {
  font-family: var(--head-font); font-weight: 500; color: var(--ink); letter-spacing: -.005em;
  font-size: var(--am-fs-section); display: block; align-self: center; min-width: 0; overflow-wrap: anywhere;
}
& .am-panel-id {
  background: transparent; color: var(--ink-3); border: 1.5px solid var(--line);
  border-radius: 999px; font: var(--am-fs-label)/1 var(--font-mono);
  min-width: 24px; height: 24px; padding-inline: 5px; margin-block: 9px; margin-inline: 14px 0;
}
& .am-doc:not([data-ex]) .am-panel {
  border: 0; border-radius: 0; overflow: visible; background: transparent; box-shadow: none;
}
& .am-doc:not([data-ex]) .am-panel-head h2 { padding-inline: 0; }
& .am-doc:not([data-ex]) .am-panel-id {
  border: 0; border-radius: 0; min-width: auto; margin-inline: 0 12px; padding-inline: 0;
}
& .am-doc:not([data-ex]) .am-panel-body { padding-inline: 0; }
& .am-doc:not([data-ex]) .am-panel + .am-panel { margin-block-start: 28px; }
& .am-md .am-table-wrap { background: var(--paper); border: 1.5px solid var(--line); border-radius: 12px; }
& .am-md th {
  font: 600 var(--am-fs-label)/1.3 var(--font-mono); color: var(--ink-3); background: var(--fill);
  letter-spacing: .06em; text-transform: uppercase;
}
& .am-md td { border-block-end-color: var(--fill); }
& .am-md tbody tr:last-child td { border-block-end: 0; }
& .am-md tbody tr:nth-child(even) td { background: transparent; }
& .am-md tbody tr:hover td { background: var(--bg); }
& .am-codeblock .am-code { background: var(--paper); }
& .am-code-head { background: var(--fill); }
& .am-callout {
  border: 1px solid var(--am-oat); border-radius: 10px;
  background: color-mix(in srgb, var(--am-oat) 35%, var(--paper));
}
& .am-callout--ok { border-color: var(--ok); background: var(--ok-bg); }
& .am-callout--warn { border-color: var(--warn); background: var(--warn-bg); }
& .am-callout--err { border-color: var(--err); background: var(--err-bg); }
& .am-callout-title::before { content: "◆" / ""; color: var(--am-clay); margin-inline-end: 8px; }
& .am-callout--ok .am-callout-title::before { color: var(--ok); }
& .am-callout--warn .am-callout-title::before { color: var(--warn); }
& .am-callout--err .am-callout-title::before { color: var(--err); }
& .am-md ul > li:not(:has(input[type="checkbox"])) { position: relative; list-style: none; }
& .am-md ul > li:not(:has(input[type="checkbox"]))::before {
  content: ""; position: absolute; inset-inline-start: -1em; inset-block-start: .6em;
  width: 7px; height: 7px; border-radius: 2px; background: var(--am-clay);
}
& .am-md a, & .am-panel a { text-decoration: none; }
& .am-md a:hover, & .am-panel a:hover { text-decoration: underline dotted; text-underline-offset: 3px; }
@media screen and (min-width: 1250px) {
  & .am-doc:not([data-ex]) .am-toc { top: 72px; }
  & .am-doc:not([data-ex]) .am-toc > .am-outline { display: none; }
  & .am-doc:not([data-ex]) .am-contents {
    display: block; position: absolute; inset-inline-end: calc(100% + 20px); width: 154px;
    max-height: calc(100vh - 84px); overflow: auto;
  }
  & .am-toc[data-side="end"][data-side-explicit] > .am-contents {
    inset-inline-end: auto; inset-inline-start: calc(100% + 20px);
  }
  & .am-contents p {
    margin: 0 0 8px; font: var(--am-fs-label)/1.4 var(--font-mono);
    color: var(--ink-3); letter-spacing: .08em; text-transform: uppercase;
  }
  & .am-contents ol { list-style: none; margin: 0; padding: 0; }
  & .am-contents a {
    display: block; padding: 5px 8px; border-inline-start: 2px solid var(--line-2);
    color: var(--ink-2); text-decoration: none; overflow-wrap: anywhere;
  }
  & .am-contents a:hover { color: var(--ink); background: var(--fill); }
  & .am-contents a[aria-current="true"] { color: var(--ink); border-inline-start-color: var(--ink); }
}
@media screen and (prefers-reduced-motion: no-preference) {
  &:not([data-am-exporting]) :is(.am-panel, .am-btn, .am-pick, .am-md tbody td) {
    transition: border-color .14s ease, background-color .14s ease, box-shadow .14s ease;
  }
}`,
  video: {
    tokens: {
      common: {
        '--v-ctl-bg': 'var(--bg)',
        '--v-ctl-line': 'var(--line)',
        '--v-ctl-fg': 'var(--ink)',
        '--v-ctl-muted': 'var(--ink-3)',
        '--v-ctl-btn': 'var(--paper)',
        '--v-ctl-btn-line': 'var(--line)',
        '--v-ctl-accent': 'var(--am-clay)',
        '--v-ctl-white': 'var(--ink)',
        '--v-glow': 'none',
      },
      light: { '--v-letterbox': '#F0EEE6' },
      dark: { '--v-letterbox': '#1F1F1D' },
    },
    css: `& .amv-stage { background: var(--bg); }
& .amv-title-wrap::before {
  content: ""; width: 64px; height: 4px; background: var(--am-clay); margin-block-end: 28px;
}
& .amv-title { font-weight: 500; }
& .amv-subtitle { font-family: var(--font-sans); color: var(--ink-3); }
& .amv-title-meta {
  margin: 26px 0 0; color: var(--ink-3); font: 18px/1.4 var(--font-mono);
  letter-spacing: .08em; text-transform: uppercase;
}
& .amv-scene-head {
  align-items: center; gap: 18px; border: 0; border-block-end: 1px solid var(--line-2);
  border-radius: 0; background: transparent;
}
& .amv-scene-n { min-width: 0; padding: 0; background: transparent; color: var(--ink-3); font: 18px var(--font-mono); }
& .amv-scene-title {
  min-width: 0; display: block; padding: 0; overflow: hidden; text-overflow: ellipsis;
  white-space: nowrap; font: 500 44px/1.2 var(--v-title-font);
}
& .amv-body { top: 138px; height: 710px; }
& .amv-fit { scale: .69; } /* Reserve caption space at the maximum 1.4× camera zoom. */
& .amv-caption span { border-inline-start: 4px solid var(--am-clay); box-shadow: none; text-shadow: none; }
& .am-diagram .amv-hl :is(.am-node-shape, .am-actor) { stroke: var(--am-clay); fill: var(--hi-fill); }
& .am-diagram .amv-hl .am-edge { stroke: var(--am-clay); }
& .am-diagram .amv-hl text, & .am-diagram text.amv-hl { fill: var(--accent); }
& .amv-hl:is(.am-tree-box, .am-tl-item, .am-lim, .am-kv-cell, .am-seg),
& li.amv-hl > .am-tree-label, & tr.amv-hl td { outline-color: var(--am-clay); background: var(--hi-fill); }
& .amv-bigplay {
  left: auto; right: 72px; top: auto; bottom: 56px; margin: 0;
  border: 1.5px solid var(--line); background: var(--paper); color: var(--am-clay);
  padding: 0; font-size: 0;
}
& .amv-bigplay::before {
  content: ""; display: block; margin-inline: auto; width: 0; height: 0;
  border-block: 20px solid transparent; border-inline-start: 34px solid var(--am-clay);
  transform: translateX(4px);
}
& .amv-btn[data-amv="toggle"] { font-variant-emoji: text; }
& .amv-chap {
  border-width: 1.5px; font: 12px/1.3 var(--font-mono); background: var(--v-ctl-bg);
}
& .amv-chap[aria-current="true"] {
  border-color: var(--am-clay); color: var(--ink); background: var(--hi-fill);
}
& .amv-chap b { color: var(--accent); }
& .amv-controls, & .amv-chapters { font-family: var(--font-sans); }
& .amv-btn:focus-visible, & .amv-chap:focus-visible, & .amv-bigplay:focus-visible {
  outline: 2px solid var(--accent); outline-offset: 3px;
}
@media (max-width: 580px) {
  & .amv-brand { display: none; }
  & .amv-controls { gap: 7px; padding-inline: 8px; }
  & .amv-time { min-width: 0; }
  & .amv-track { min-width: 0; }
}
`,
  },
};
