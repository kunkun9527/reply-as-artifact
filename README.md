# Reply as Artifact

[简体中文](README.zh-CN.md)

<div align="center">

**Your agent answers with a page you can click, annotate and reply to, not a wall of text.**

<a href="https://www.npmjs.com/package/reply-as-artifact"><img src="https://img.shields.io/npm/v/reply-as-artifact?color=c2410c" alt="npm version"></a>
<a href="https://github.com/kunkun9527/reply-as-artifact/actions/workflows/ci.yml"><img src="https://github.com/kunkun9527/reply-as-artifact/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
<img src="https://img.shields.io/badge/Node.js-20%2B-316e42" alt="Node.js 20+">
<img src="https://img.shields.io/badge/HTML-offline-5465be" alt="Offline HTML">
<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-6b7280" alt="MIT license"></a>

[Examples](#see-it-in-action) · [Video](#video-showcase) · [Install](#install) · [Component gallery](#component-gallery) · [Themes](#themes) · [Tokens and cost](#less-text-for-the-model-to-write)

</div>

![Demo: ask, render an artifact, select an option, and prepare the reply for your agent](docs/images/readme-workflow.gif)

<p align="center"><a href="#less-text-for-the-model-to-write"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/readme-highlights-dark.png"><img src="docs/images/readme-highlights-light.png" width="820" alt="One offline HTML file · 35 components · 71% fewer tokens written than raw HTML · Narrated explainer videos"></picture></a></p>

Your agent writes a short Markdown draft. Reply as Artifact draws the visuals, lays out the page and wires up the interactions. Readers choose, annotate and press **Reply** to send everything back at once.

## See it in action

One checkout feature, from agreeing on requirements to reviewing code to deciding whether to expand: the agent can turn each step into a page.

### Agree on requirements: interview first, then clickable prototypes

Try: **“Interview me about checkout, then show me two clickable designs.”** The page holds an interview with follow-up questions, two clickable prototypes and sliders for a quick estimate. Annotate a screen, choose a design and press **Reply**, then ask the agent to [split the approved flow into tasks](skills/reply-as-artifact/references/routes/spec.md).

[![Rendered checkout spec page: interview, two clickable prototypes and a revenue estimate](docs/images/readme-spec.png)](docs/demo/checkout/)

[Download the offline spec page](docs/demo/checkout/) · [Read the Markdown that made it](examples/workflows/spec-checkout.en.md)

### Review code: findings beside the lines they describe

A cross-file review follows a job from the broker to the ledger. Each finding sits on the line it refers to, and the acceptance tests live in tabs. Switch between [report and review layouts](docs/fork/artifact-layouts.md) without rewriting the draft.

[![Cross-file code review with findings beside their lines](docs/images/readme-review.png)](examples/workflows/queue-retry-review.md)

[Read the Markdown that made it](examples/workflows/queue-retry-review.md)

### Release review: numbers, gates and options on one page

**Should Checkout v2 go live?** Completion improved, but refund lag missed its limit. Key metrics, a device comparison, release gates, options and owners share one page, and reviewers can leave notes in place.

[![Rendered Checkout v2 review: pilot decision, key metrics and device comparison](docs/images/readme-checkout.png)](docs/demo/checkout/)

[Download the offline report](docs/demo/checkout/) · [Read the Markdown that made it](examples/workflows/checkout-launch.en.md)

## Video showcase

**Should the checkout pilot expand?** Follow an order through checkout, trace a refund, then weigh higher conversion against refund delays. Six scenes turn the same Markdown format into animated diagrams, charts and a decision timeline, with an automatically generated online voice-over.

[![Video excerpt: animated checkout flow and camera movement](docs/images/readme-video-preview.gif)](docs/readme-media/artifact-tour.mp4)

**[Open or download the narrated MP4](docs/readme-media/artifact-tour.mp4)** · about 1 minute

[Read the Markdown](examples/video-artifact-tour.en.md) · [Video format and voice settings](docs/video.md#choose-an-online-voice)

## Install

The bundled renderer needs **Node.js 20 or newer**. The latest installer used below needs **Node.js 22.20.0 or newer**.

```bash
npx -y skills add kunkun9527/reply-as-artifact -g -y
```

**Without `npx`:** Download the repository ZIP and copy the complete skill folder into your agent’s skills directory. The renderer is already bundled. [Manual installation](INSTALL.md#install-without-npx)

Then ask your agent: **“Turn this rollout plan into an HTML artifact. Show what ships first and what could block it.”** For host-specific setup, see the [installation guide](INSTALL.md).

## Change one part, keep the rest

A plain-text answer can only be rewritten as a whole. On a page, readers pick and annotate, then use the **Reply** button to send all their feedback back to the agent at once.

| Plain text | An interactive, annotatable page |
| --- | --- |
| ![Plain text recommendation](docs/images/plain-answer.png) | ![Choosing and replying in the rendered page](docs/images/readme-reply.gif) |

Each page carries its Markdown draft. For a small revision, [inspect and replace one panel](docs/fork/panel-inspect.md) instead of regenerating the whole draft:

> Revise panel B only. Update the rollout criteria and leave every other panel as it was.

Use [brief help](docs/fork/brief-component-help.md) for a syntax reminder, and the full reference for worked examples. Revising one panel read **1,730 → 378** tokens across three pages (−78.2%), and five syntax lookups read **4,065 → 611** (−85.0%). [Scoped-read benchmark](bench/README.md#artifact-workflow-scoped-reads-2026-12)

## Component gallery

<!-- gallery-table:start -->

35 components. Select an image or name to see the full-size render, usage notes, and exact Markdown.

[Interaction and replies](#interaction-and-replies) 4 · [Data and decisions](#data-and-decisions) 7 · [Systems and time](#systems-and-time) 10 · [Code and evidence](#code-and-evidence) 8 · [Reading and follow-through](#reading-and-follow-through) 6

### Interaction and replies

<table>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#ask">Reader decisions</a></strong> · <code>ask</code><br><a href="docs/fork/samples/gallery/components.md#ask"><img src="docs/images/gallery/ask.png" width="400" alt="Reader decisions"></a><br>Ask the reader to pick an option; Reply collects the answer.</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#mockup">Clickable prototypes</a></strong> · <code>mockup</code><br><a href="docs/fork/samples/gallery/components.md#mockup"><img src="docs/images/gallery/mockup.png" width="400" alt="Clickable prototypes"></a><br>Try a flow and annotate a specific screen element.</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#interview">Interviews</a></strong> · <code>interview</code><br><a href="docs/fork/samples/gallery/components.md#interview"><img src="docs/images/gallery/interview.png" width="400" alt="Interviews"></a><br>Collect ranked choices, scores and conditional follow-up answers.</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#what-if">What-if sliders</a></strong> · <code>what-if</code><br><a href="docs/fork/samples/gallery/components.md#what-if"><img src="docs/images/gallery/what-if.png" width="400" alt="What-if sliders"></a><br>Change input values and see the formula result immediately.</td>
</tr>
</table>

### Data and decisions

<table>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#stats">Metric cards</a></strong> · <code>stats</code><br><a href="docs/fork/samples/gallery/components.md#stats"><img src="docs/images/gallery/stats.png" width="400" alt="Metric cards"></a><br>Key figures and changes in one strip.</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#chart">Bar, line and pie charts</a></strong> · <code>chart</code><br><a href="docs/fork/samples/gallery/components.md#chart"><img src="docs/images/gallery/chart.png" width="400" alt="Bar, line and pie charts"></a><br>Turn rows into a comparison, a trend, or shares of a whole.</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#limits">Values against limits</a></strong> · <code>limits</code><br><a href="docs/fork/samples/gallery/components.md#limits"><img src="docs/images/gallery/limits.png" width="400" alt="Values against limits"></a><br>Put a measured value and its limit on the same scale.</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#kv">Key–value grid</a></strong> · <code>kv</code><br><a href="docs/fork/samples/gallery/components.md#kv"><img src="docs/images/gallery/kv.png" width="400" alt="Key–value grid"></a><br>Give metadata and short facts a compact home.</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#table">Tables</a></strong> · <code>table</code><br><a href="docs/fork/samples/gallery/components.md#table"><img src="docs/images/gallery/table.png" width="400" alt="Tables"></a><br>Compare structured facts in columns.</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#tableoptions">Sortable and filterable tables</a></strong> · <code>tableOptions</code><br><a href="docs/fork/samples/gallery/components.md#tableoptions"><img src="docs/images/gallery/tableOptions.png" width="400" alt="Sortable and filterable tables"></a><br>Let readers pick a column or search rows without changing the draft.</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#compare">Option cards</a></strong> · <code>compare</code><br><a href="docs/fork/samples/gallery/components.md#compare"><img src="docs/images/gallery/compare.png" width="400" alt="Option cards"></a><br>Give a recommendation and put each alternative’s trade-offs next to it.</td>
<td width="50%"></td>
</tr>
</table>

### Systems and time

<table>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#sequence">Sequence diagrams</a></strong> · <code>sequence</code><br><a href="docs/fork/samples/gallery/components.md#sequence"><img src="docs/images/gallery/sequence.png" width="400" alt="Sequence diagrams"></a><br>Follow messages between participants in order.</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#flow">Flowcharts and architecture</a></strong> · <code>flow</code><br><a href="docs/fork/samples/gallery/components.md#flow"><img src="docs/images/gallery/flow.png" width="400" alt="Flowcharts and architecture"></a><br>Show dependencies, choices, and direction without drawing coordinates.</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#state">State diagrams</a></strong> · <code>state</code><br><a href="docs/fork/samples/gallery/components.md#state"><img src="docs/images/gallery/state.png" width="400" alt="State diagrams"></a><br>Show the events that move a system between states.</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#tree">Trees and hierarchies</a></strong> · <code>tree</code><br><a href="docs/fork/samples/gallery/components.md#tree"><img src="docs/images/gallery/tree.png" width="400" alt="Trees and hierarchies"></a><br>Lay out a directory, taxonomy, or organization.</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#timeline">Timelines</a></strong> · <code>timeline</code><br><a href="docs/fork/samples/gallery/components.md#timeline"><img src="docs/images/gallery/timeline.png" width="400" alt="Timelines"></a><br>Put phases or milestones in order.</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#er">Entity relationships</a></strong> · <code>er</code><br><a href="docs/fork/samples/gallery/components.md#er"><img src="docs/images/gallery/er.png" width="400" alt="Entity relationships"></a><br>Show entities, fields, and cardinalities.</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#class">UML class diagrams</a></strong> · <code>class</code><br><a href="docs/fork/samples/gallery/components.md#class"><img src="docs/images/gallery/class.png" width="400" alt="UML class diagrams"></a><br>Show interfaces, methods, and links between classes.</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#api">API and RPC contracts</a></strong> · <code>api</code><br><a href="docs/fork/samples/gallery/components.md#api"><img src="docs/images/gallery/api.png" width="400" alt="API and RPC contracts"></a><br>List endpoints, parameters, requests, and response shapes.</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#steps">Guided walkthroughs</a></strong> · <code>steps</code><br><a href="docs/fork/samples/gallery/components.md#steps"><img src="docs/images/gallery/steps.png" width="400" alt="Guided walkthroughs"></a><br>Walk through diagram nodes in order, with code lines when needed.</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#changes">Diagram change markers</a></strong> · <code>changes</code><br><a href="docs/fork/samples/gallery/components.md#changes"><img src="docs/images/gallery/changes.png" width="400" alt="Diagram change markers"></a><br>Mark additions, removals, and changes inside supported diagrams.</td>
</tr>
</table>

### Code and evidence

<table>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#code">Code and commands</a></strong> · <code>code</code><br><a href="docs/fork/samples/gallery/components.md#code"><img src="docs/images/gallery/code.png" width="400" alt="Code and commands"></a><br>Display runnable snippets and terminal commands with language highlighting.</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#quote">Source excerpts</a></strong> · <code>quote</code><br><a href="docs/fork/samples/gallery/components.md#quote"><img src="docs/images/gallery/quote.png" width="400" alt="Source excerpts"></a><br>Quote the lines from an actual file instead of retyping them.</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#diff">Code diffs</a></strong> · <code>diff</code><br><a href="docs/fork/samples/gallery/components.md#diff"><img src="docs/images/gallery/diff.png" width="400" alt="Code diffs"></a><br>Read additions and removals in context.</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#review">Inline code review</a></strong> · <code>review</code><br><a href="docs/fork/samples/gallery/components.md#review"><img src="docs/images/gallery/review.png" width="400" alt="Inline code review"></a><br>Attach a finding to the line or hunk it describes.</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#annot">Phrase annotations</a></strong> · <code>annot</code><br><a href="docs/fork/samples/gallery/components.md#annot"><img src="docs/images/gallery/annot.png" width="400" alt="Phrase annotations"></a><br>Explain what a specific phrase means or why it should change.</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#image">Images</a></strong> · <code>image</code><br><a href="docs/fork/samples/gallery/components.md#image"><img src="docs/images/gallery/image.png" width="400" alt="Images"></a><br>Include an existing screenshot or illustration with a caption.</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#math">Equations</a></strong> · <code>math</code><br><a href="docs/fork/samples/gallery/components.md#math"><img src="docs/images/gallery/math.png" width="400" alt="Equations"></a><br>Write inline or display math in the prose.</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#html-svg">Custom HTML or SVG</a></strong> · <code>html/svg</code><br><a href="docs/fork/samples/gallery/components.md#html-svg"><img src="docs/images/gallery/html-svg.png" width="400" alt="Custom HTML or SVG"></a><br>Embed the markup when a built-in component does not fit. Embedded HTML scripts do not run.</td>
</tr>
</table>

### Reading and follow-through

<table>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#callout">Callouts</a></strong> · <code>callout</code><br><a href="docs/fork/samples/gallery/components.md#callout"><img src="docs/images/gallery/callout.png" width="400" alt="Callouts"></a><br>Pull a conclusion, note, or warning out of the text.</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#tabs">Tabs</a></strong> · <code>tabs</code><br><a href="docs/fork/samples/gallery/components.md#tabs"><img src="docs/images/gallery/tabs.png" width="400" alt="Tabs"></a><br>Let readers switch between related sections or code views.</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#fold">Collapsible sections</a></strong> · <code>fold</code><br><a href="docs/fork/samples/gallery/components.md#fold"><img src="docs/images/gallery/fold.png" width="400" alt="Collapsible sections"></a><br>Keep the page short without dropping background or details.</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#task">Task checklists</a></strong> · <code>task</code><br><a href="docs/fork/samples/gallery/components.md#task"><img src="docs/images/gallery/task.png" width="400" alt="Task checklists"></a><br>Keep track of tasks, owners, and dates.</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#tag">Inline labels</a></strong> · <code>tag</code><br><a href="docs/fork/samples/gallery/components.md#tag"><img src="docs/images/gallery/tag.png" width="400" alt="Inline labels"></a><br>Mark status right where it matters.</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#risk">Risk markers</a></strong> · <code>risk</code><br><a href="docs/fork/samples/gallery/components.md#risk"><img src="docs/images/gallery/risk.png" width="400" alt="Risk markers"></a><br>Show the level of a risk in a table cell.</td>
</tr>
</table>

<!-- gallery-table:end -->

## Themes

Every page ships with four built-in themes, each in light and dark. Readers switch both from the page toolbar; the draft does not change. Below, the same page in every theme and mode.

<table>
<tr><th width="16%"></th><th width="42%">Light</th><th width="42%">Dark</th></tr>
<tr>
<td valign="top"><strong>Claude</strong><br><code>claude</code><br>The default look.</td>
<td valign="top"><a href="docs/images/themes/claude-light.png"><img src="docs/images/themes/claude-light.png" width="400" alt="Claude theme, light"></a></td>
<td valign="top"><a href="docs/images/themes/claude-dark.png"><img src="docs/images/themes/claude-dark.png" width="400" alt="Claude theme, dark"></a></td>
</tr>
<tr>
<td valign="top"><strong>Blueprint</strong><br><code>blueprint</code><br>Square lines, like a technical drawing.</td>
<td valign="top"><a href="docs/images/themes/blueprint-light.png"><img src="docs/images/themes/blueprint-light.png" width="400" alt="Blueprint theme, light"></a></td>
<td valign="top"><a href="docs/images/themes/blueprint-dark.png"><img src="docs/images/themes/blueprint-dark.png" width="400" alt="Blueprint theme, dark"></a></td>
</tr>
<tr>
<td valign="top"><strong>Cards</strong><br><code>shadcn</code><br>Rounded cards in the shadcn/ui style.</td>
<td valign="top"><a href="docs/images/themes/shadcn-light.png"><img src="docs/images/themes/shadcn-light.png" width="400" alt="Cards theme, light"></a></td>
<td valign="top"><a href="docs/images/themes/shadcn-dark.png"><img src="docs/images/themes/shadcn-dark.png" width="400" alt="Cards theme, dark"></a></td>
</tr>
<tr>
<td valign="top"><strong>Paper</strong><br><code>paper</code><br>Serif type for long reading.</td>
<td valign="top"><a href="docs/images/themes/paper-light.png"><img src="docs/images/themes/paper-light.png" width="400" alt="Paper theme, light"></a></td>
<td valign="top"><a href="docs/images/themes/paper-dark.png"><img src="docs/images/themes/paper-dark.png" width="400" alt="Paper theme, dark"></a></td>
</tr>
</table>

Ask your agent to change the default theme or to render one page in dark mode. You can also write your own [theme file](docs/reference.md#your-own-theme).

## Less text for the model to write

**The agent writes Markdown, not HTML.** The renderer produces the diagrams, styles and interaction scripts, so none of that costs model output tokens.

In a five-question test, version 1.1 cut average instruction reads from 3,800.8 to 1,311.6 tokens (−65.49%), and all five drafts rendered on the first try. A replay of the same paths with the interactive components measured 1,304.6; the reorganized core with its reading map measures 1,371.6. [Drafts and checks](bench/README.md#on-demand-skill-reads-2026-12) · [Interactive replay](bench/README.md#interactive-spec-fixed-path-replay--固定路径复测) · [Reorganization replay](bench/README.md#skill-reorganization-fixed-path-replay--技能重排复测)

![Mean read and written tokens: direct HTML 104.8 / 1,376.7, answer-me-with-html 8,692.7 / 383.7, Reply as Artifact 4,521.7 / 399.5](docs/images/readme-token-comparison.svg)

Six tasks, three approaches, fresh contexts each time (data from before the 1.1 changes): Reply as Artifact wrote **71.0% less** than direct HTML but read the skill first, and read **48.0% less** than answer-me-with-html. These are `o200k_base` text counts, not billing. [All 18 samples and validation notes](bench/results/artifact-2026-12/README.md)

![Estimated Opus 5.5 cost per task: direct HTML $0.0280 in all three scenarios; answer-me-with-html $0.0424, $0.0510, $0.0098; Reply as Artifact $0.0261, $0.0305, $0.0093](docs/images/readme-api-cost.svg)

Applying [Claude Opus 5.5 standard API rates](https://www.anthropic.com/claude-opus-5-5) to that text: about **7% cheaper** than direct HTML without caching, and about **67% cheaper** when all reusable guide text hits the [prompt cache](https://platform.claude.com/docs/en/build-with-claude/prompt-caching). This is an estimate, not a measured bill or hit rate. [Calculation and assumptions](bench/results/artifact-2026-12/README.md#illustrative-claude-opus-55-api-cost)

## Settings

For terminal use, see the [bundled CLI entry point](INSTALL.md#run-the-bundled-cli): installing the skill does not install a global executable. The [installation guide](INSTALL.md) also explains how to update.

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
