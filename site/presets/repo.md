---
title: How this repo turns a draft into a page
subtitle: reply-as-artifact, the render path
cols: 3
---
## A Folders {meta="trimmed"}
```tree list
reply-as-artifact
  bin/raa.js | CLI entry
  src
    cli.js | commands and flags
    parse.js | frontmatter and panels
    *render.js | the pipeline
    components/ | flow, sequence, tree ...
    lint/ste.js | writing check
    themes/ | blueprint, shadcn, paper
    templates/ | sheet and doc
    runtime/ | page script
  skills/reply-as-artifact
    SKILL.md | what the agent reads
    scripts/raa.mjs | bundled CLI
```

## B Call graph {span=2}
```flow LR
(raa render) -> cli.js
cli.js -> *render.js
render.js -> parse.js: draft
render.js -> lint/ste.js: prose
render.js -> components: fences
components -> dagre: flow layout
render.js -> templates & themes
templates -> [(page.html)]
group Bundled into raa.mjs: cli.js, render.js, parse.js, lint/ste.js, components, templates, themes, dagre
```

## C Where to start reading {span=3}
1. Open `src/render.js`. One function runs the whole pipeline.
2. Read `src/parse.js` next. It splits a draft into panels and fences.
3. Pick one component in `src/components/`. Each one turns text into SVG or HTML.
