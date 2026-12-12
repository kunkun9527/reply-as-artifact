# Reply as Artifact

[简体中文](README.zh-CN.md)

**Give the answer a page of its own.**

A rollout plan you can review. A comparison you can decide from. A code review with each finding beside its line. Reply as Artifact turns an AI-written Markdown draft into an interactive HTML page you can open, mark up, and share.

[Install the skill](#install) · [Explore the examples](#examples) · [See the token comparison](#less-text-for-the-model-to-write)

![A Markdown draft on the left and the finished artifact on the right, with a chart, a diagram, and review notes](docs/images/readme-hero.svg)

The agent writes the substance. The renderer draws the diagrams, lays out the page, and packs the result into one file. Download the file and open it in your browser, even offline.

## Install

Use Node.js 20 or newer. Run this from a GitHub account with access to the repository:

```bash
npx -y skills add kunkun9527/reply-as-artifact -g -y
```

Then ask your agent: **“Turn this rollout plan into an HTML artifact. Show what ships first and what could block it.”** For host-specific setup, see the [installation guide](INSTALL.md).

## Less text for the model to write

**Six matched tasks, three approaches, fresh contexts.** The study covers the board, document, architecture explorer, and captioned video formats, plus a report and a code review.

![Mean read and written tokens: direct HTML 104.8 / 1,376.7, original skill 8,692.7 / 383.7, Reply as Artifact 4,521.7 / 399.5](docs/images/readme-token-comparison.svg)

| Approach | Mean tokens read | Mean tokens written | Read + written |
| --- | ---: | ---: | ---: |
| Direct HTML | 104.8 | 1,376.7 | 1,481.5 |
| Original skill | 8,692.7 | 383.7 | 9,076.3 |
| **Reply as Artifact** | 4,521.7 | 399.5 | 4,921.2 |

Against the original skill, Reply as Artifact reads **48.0% less** and writes **4.1% more**, for **45.8% less** across those two surfaces. Against direct HTML, it writes **71.0% less** but reads a skill first; the measured sum is still **3.32×** the direct approach.

Read counts the prompt and the guide or command help actually read. Written counts only the HTML or Markdown the model authored. These are `o200k_base` text counts, not Claude billing or renderer output. [See every task, all 18 samples, and validation notes](bench/results/artifact-2026-12/README.md).

### What those tokens cost

At [Claude Opus 5.5 standard API rates](https://www.anthropic.com/claude-opus-5-5), one million tokens cost **$4 to read at full price, $20 to write, $5 to write into the five-minute cache, and $0.20 to read from cache**. Output costs **5×** regular input per token. The table estimates USD per task from the six-task averages.

| Approach | First use, no cache | First use, with cache write | Follow-up, full hit on reusable input |
| --- | ---: | ---: | ---: |
| Direct HTML | $0.0280 | $0.0280 | $0.0280 |
| Original skill | $0.0424 | $0.0510 | $0.0098 |
| **Reply as Artifact** | $0.0261 | $0.0305 | $0.0093 |

Without caching, Reply as Artifact costs about **7% less than direct HTML** in this estimate despite reading more. On a full hit it costs about **67% less**. Only an unchanged, eligible [prompt prefix](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) gets the discount; new input and output still cost their normal rates. The follow-up column assumes that all measured guide and help text hits the cache and that the task and output stay the same size. This is pricing applied to the measured text, not an Opus run or a measured hit rate. [Calculation and assumptions](bench/results/artifact-2026-12/README.md#illustrative-claude-opus-55-api-cost).

### Separate workflow measurements

On the newer CLI, component syntax lookup read **4,065 → 611** tokens (−85.0% across five requests), and revising one panel read **1,730 → 378** (−78.2% across three pages). These measure the text read during those operations, not answer output. [See the scoped-read benchmark](bench/README.md#artifact-workflow-scoped-reads-2026-12).

## Examples

**[Rollout report](examples/workflows/warehouse-rollout.md).** Put the key metrics and primary chart up front, with risks and actions close to the decisions they inform. **[Cross-file review](examples/workflows/queue-retry-review.md).** Quote the relevant lines from two files and put each finding next to the code it describes. Switch on the [report or review layout](docs/fork/artifact-layouts.md) without rewriting the draft.

**TCP explainer.** Follow the handshake on the sequence diagram and open it for a closer look. [Download the standalone page](docs/demo/) or [view the dark screenshot](docs/images/readme-page-dark.png).

![Rendered TCP explainer with an annotated introduction and a sequence diagram](docs/images/readme-page-light.png)

## Component gallery

<!-- gallery-table:start -->

Select an image or component name to see the full-size render, usage notes, and exact Markdown.

### Evidence and decisions

| Preview | Component | What it does |
| :--- | :--- | :--- |
| <a href="docs/fork/samples/gallery/components.md#stats"><img src="docs/images/gallery/stats.png" width="168" alt="Metric cards"></a> | [**Metric cards**](docs/fork/samples/gallery/components.md#stats) · `stats` | Key figures and changes in one strip. |
| <a href="docs/fork/samples/gallery/components.md#chart"><img src="docs/images/gallery/chart.png" width="168" alt="Bar, line and pie charts"></a> | [**Bar, line and pie charts**](docs/fork/samples/gallery/components.md#chart) · `chart` | Turn rows into a comparison, a trend, or shares of a whole. |
| <a href="docs/fork/samples/gallery/components.md#limits"><img src="docs/images/gallery/limits.png" width="168" alt="Values against limits"></a> | [**Values against limits**](docs/fork/samples/gallery/components.md#limits) · `limits` | Put a measured value and its limit on the same scale. |
| <a href="docs/fork/samples/gallery/components.md#kv"><img src="docs/images/gallery/kv.png" width="168" alt="Key–value grid"></a> | [**Key–value grid**](docs/fork/samples/gallery/components.md#kv) · `kv` | Give metadata and short facts a compact home. |
| <a href="docs/fork/samples/gallery/components.md#table"><img src="docs/images/gallery/table.png" width="168" alt="Tables"></a> | [**Tables**](docs/fork/samples/gallery/components.md#table) · `table` | Compare structured facts in columns. |
| <a href="docs/fork/samples/gallery/components.md#tableoptions"><img src="docs/images/gallery/tableOptions.png" width="168" alt="Sortable and filterable tables"></a> | [**Sortable and filterable tables**](docs/fork/samples/gallery/components.md#tableoptions) · `tableOptions` | Let readers pick a column or search rows without changing the draft. |
| <a href="docs/fork/samples/gallery/components.md#compare"><img src="docs/images/gallery/compare.png" width="168" alt="Option cards"></a> | [**Option cards**](docs/fork/samples/gallery/components.md#compare) · `compare` | Give a recommendation and put each alternative’s trade-offs next to it. |
| <a href="docs/fork/samples/gallery/components.md#ask"><img src="docs/images/gallery/ask.png" width="168" alt="Reader decisions"></a> | [**Reader decisions**](docs/fork/samples/gallery/components.md#ask) · `ask` | Ask the reader to pick an option; Reply collects the answer. |

### Systems and time

| Preview | Component | What it does |
| :--- | :--- | :--- |
| <a href="docs/fork/samples/gallery/components.md#sequence"><img src="docs/images/gallery/sequence.png" width="168" alt="Sequence diagrams"></a> | [**Sequence diagrams**](docs/fork/samples/gallery/components.md#sequence) · `sequence` | Follow messages between participants in order. |
| <a href="docs/fork/samples/gallery/components.md#flow"><img src="docs/images/gallery/flow.png" width="168" alt="Flowcharts and architecture"></a> | [**Flowcharts and architecture**](docs/fork/samples/gallery/components.md#flow) · `flow` | Show dependencies, choices, and direction without drawing coordinates. |
| <a href="docs/fork/samples/gallery/components.md#state"><img src="docs/images/gallery/state.png" width="168" alt="State diagrams"></a> | [**State diagrams**](docs/fork/samples/gallery/components.md#state) · `state` | Show the events that move a system between states. |
| <a href="docs/fork/samples/gallery/components.md#tree"><img src="docs/images/gallery/tree.png" width="168" alt="Trees and hierarchies"></a> | [**Trees and hierarchies**](docs/fork/samples/gallery/components.md#tree) · `tree` | Lay out a directory, taxonomy, or organization. |
| <a href="docs/fork/samples/gallery/components.md#timeline"><img src="docs/images/gallery/timeline.png" width="168" alt="Timelines"></a> | [**Timelines**](docs/fork/samples/gallery/components.md#timeline) · `timeline` | Put phases or milestones in order. |
| <a href="docs/fork/samples/gallery/components.md#er"><img src="docs/images/gallery/er.png" width="168" alt="Entity relationships"></a> | [**Entity relationships**](docs/fork/samples/gallery/components.md#er) · `er` | Show entities, fields, and cardinalities. |
| <a href="docs/fork/samples/gallery/components.md#class"><img src="docs/images/gallery/class.png" width="168" alt="UML class diagrams"></a> | [**UML class diagrams**](docs/fork/samples/gallery/components.md#class) · `class` | Show interfaces, methods, and links between classes. |
| <a href="docs/fork/samples/gallery/components.md#api"><img src="docs/images/gallery/api.png" width="168" alt="API and RPC contracts"></a> | [**API and RPC contracts**](docs/fork/samples/gallery/components.md#api) · `api` | List endpoints, parameters, requests, and response shapes. |
| <a href="docs/fork/samples/gallery/components.md#steps"><img src="docs/images/gallery/steps.png" width="168" alt="Guided walkthroughs"></a> | [**Guided walkthroughs**](docs/fork/samples/gallery/components.md#steps) · `steps` | Walk through diagram nodes in order, with code lines when needed. |
| <a href="docs/fork/samples/gallery/components.md#changes"><img src="docs/images/gallery/changes.png" width="168" alt="Diagram change markers"></a> | [**Diagram change markers**](docs/fork/samples/gallery/components.md#changes) · `changes` | Mark additions, removals, and changes inside supported diagrams. |

### Code and evidence

| Preview | Component | What it does |
| :--- | :--- | :--- |
| <a href="docs/fork/samples/gallery/components.md#code"><img src="docs/images/gallery/code.png" width="168" alt="Code and commands"></a> | [**Code and commands**](docs/fork/samples/gallery/components.md#code) · `code` | Display runnable snippets and terminal commands with language highlighting. |
| <a href="docs/fork/samples/gallery/components.md#quote"><img src="docs/images/gallery/quote.png" width="168" alt="Source excerpts"></a> | [**Source excerpts**](docs/fork/samples/gallery/components.md#quote) · `quote` | Quote the lines from an actual file instead of retyping them. |
| <a href="docs/fork/samples/gallery/components.md#diff"><img src="docs/images/gallery/diff.png" width="168" alt="Code diffs"></a> | [**Code diffs**](docs/fork/samples/gallery/components.md#diff) · `diff` | Read additions and removals in context. |
| <a href="docs/fork/samples/gallery/components.md#review"><img src="docs/images/gallery/review.png" width="168" alt="Inline code review"></a> | [**Inline code review**](docs/fork/samples/gallery/components.md#review) · `review` | Attach a finding to the line or hunk it describes. |
| <a href="docs/fork/samples/gallery/components.md#annot"><img src="docs/images/gallery/annot.png" width="168" alt="Phrase annotations"></a> | [**Phrase annotations**](docs/fork/samples/gallery/components.md#annot) · `annot` | Explain what a specific phrase means or why it should change. |
| <a href="docs/fork/samples/gallery/components.md#image"><img src="docs/images/gallery/image.png" width="168" alt="Images"></a> | [**Images**](docs/fork/samples/gallery/components.md#image) · `image` | Include an existing screenshot or illustration with a caption. |
| <a href="docs/fork/samples/gallery/components.md#math"><img src="docs/images/gallery/math.png" width="168" alt="Equations"></a> | [**Equations**](docs/fork/samples/gallery/components.md#math) · `math` | Write inline or display math in the prose. |
| <a href="docs/fork/samples/gallery/components.md#html-svg"><img src="docs/images/gallery/html-svg.png" width="168" alt="Custom HTML or SVG"></a> | [**Custom HTML or SVG**](docs/fork/samples/gallery/components.md#html-svg) · `html/svg` | Embed the markup when a built-in component does not fit. Embedded HTML scripts do not run. |

### Reading and follow-through

| Preview | Component | What it does |
| :--- | :--- | :--- |
| <a href="docs/fork/samples/gallery/components.md#callout"><img src="docs/images/gallery/callout.png" width="168" alt="Callouts"></a> | [**Callouts**](docs/fork/samples/gallery/components.md#callout) · `callout` | Pull a conclusion, note, or warning out of the text. |
| <a href="docs/fork/samples/gallery/components.md#tabs"><img src="docs/images/gallery/tabs.png" width="168" alt="Tabs"></a> | [**Tabs**](docs/fork/samples/gallery/components.md#tabs) · `tabs` | Let readers switch between related sections or code views. |
| <a href="docs/fork/samples/gallery/components.md#fold"><img src="docs/images/gallery/fold.png" width="168" alt="Collapsible sections"></a> | [**Collapsible sections**](docs/fork/samples/gallery/components.md#fold) · `fold` | Keep the page short without dropping background or details. |
| <a href="docs/fork/samples/gallery/components.md#task"><img src="docs/images/gallery/task.png" width="168" alt="Task checklists"></a> | [**Task checklists**](docs/fork/samples/gallery/components.md#task) · `task` | Keep track of tasks, owners, and dates. |
| <a href="docs/fork/samples/gallery/components.md#tag"><img src="docs/images/gallery/tag.png" width="168" alt="Inline labels"></a> | [**Inline labels**](docs/fork/samples/gallery/components.md#tag) · `tag` | Mark status right where it matters. |
| <a href="docs/fork/samples/gallery/components.md#risk"><img src="docs/images/gallery/risk.png" width="168" alt="Risk markers"></a> | [**Risk markers**](docs/fork/samples/gallery/components.md#risk) · `risk` | Show the level of a risk in a table cell. |

<!-- gallery-table:end -->

## Change one part, keep the rest

Each page carries its Markdown draft. Use the built-in Reply button to collect comments and choices, then send them back to your agent. For a small revision, [inspect and replace one panel](docs/fork/panel-inspect.md) instead of regenerating the whole draft.

> Revise panel B only. Update the rollout criteria and leave every other panel as it was.

Use [brief help](docs/fork/brief-component-help.md) for a syntax reminder, and the full reference for worked examples.

## Themes and motion

Switch between light and dark in the page toolbar. Claude is the default look; choose Blueprint, shadcn, or Paper, or create a [theme file](docs/reference.md#your-own-theme).

For a timed explanation, add narration to a [video draft](docs/video.md). The player reveals each scene in order and highlights the part the narration is describing.

![An explainer video frame with a highlighted participant and captions](docs/images/readme-video-sequence.png)

[View the video title card](docs/images/readme-video-title.png)

## Settings

Ask your agent to change the default theme or to render one page in dark mode. For terminal use, see the [bundled CLI entry point](INSTALL.md#run-the-bundled-cli): installing the skill does not install a global executable. The [installation guide](INSTALL.md) also explains how to update.

## Develop

```bash
npm ci
npm run build
npm test
npm run snapshot
```

See [contribution and development notes](CONTRIBUTING.md) for the test workflow and how to regenerate the examples.

## License

MIT. Reply as Artifact is a fork of [QingYunA/answer-me-with-html](https://github.com/QingYunA/answer-me-with-html).
