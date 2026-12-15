# Reply as Artifact

[简体中文](README.zh-CN.md)

<div align="center">
<strong>Turn a short AI draft into an interactive page you can open, annotate and reply to offline.</strong>
<br>
<img src="https://img.shields.io/badge/Node.js-20%2B-316e42" alt="Node.js 20+">
<img src="https://img.shields.io/badge/HTML-offline-5465be" alt="Offline HTML">
</div>

![Demo: ask, render an artifact, select an option, and prepare the reply for your agent](docs/images/readme-workflow.gif)

[Install](#install) · [Video showcase](#video-showcase) · [Component gallery](#component-gallery)

## Install

The bundled renderer needs **Node.js 20 or newer**. The latest installer used below needs **Node.js 22.20.0 or newer**.

```bash
npx -y skills add kunkun9527/reply-as-artifact -g -y
```

**Without `npx`:** Download the repository ZIP and copy the complete skill folder into your agent’s skills directory. The renderer is already bundled. [Manual installation](INSTALL.md#install-without-npx)

Then ask your agent: **“Turn this rollout plan into an HTML artifact. Show what ships first and what could block it.”** For host-specific setup, see the [installation guide](INSTALL.md).

## Less text for the model to write

![Illustrative cost for six matched tasks: $0.0093 for Reply as Artifact with a full cache hit vs $0.0280 for direct HTML](docs/images/readme-api-cost.svg)

Five fixed reading paths averaged **1,304.6 instruction tokens** per page; the earlier six-task chart estimates cost, not actual charges. [Samples, token counts, and scoped-read benchmarks](bench/README.md).

## Examples

**Starting a new product?** Try “Interview me about checkout, write acceptance checks, then show me two clickable designs.” Annotate the screen, choose a design, and paste **Reply** into the agent before asking it to [split the approved flow into tasks](skills/reply-as-artifact/references/routes/spec.md).

| Plain text | An interactive, annotatable page |
| --- | --- |
| ![Plain text recommendation](docs/images/plain-answer.png) | ![Choosing and replying in the rendered page](docs/images/readme-reply.gif) |

**Should Checkout v2 go live?** Completion improved, but refund lag missed its limit. This interactive report puts key metrics, a device comparison, release gates, options, and owners on one page. Open it to inspect the evidence and leave review notes.

[Download the offline report](docs/demo/checkout/) · [Read the Markdown that made it](examples/workflows/checkout-launch.en.md)

[![Rendered Checkout v2 review: pilot decision, key metrics and device comparison](docs/images/readme-checkout.png)](docs/demo/checkout/)

For a different use case, the [cross-file code review](examples/workflows/queue-retry-review.md) places findings next to the lines they describe. Switch between [report and review layouts](docs/fork/artifact-layouts.md) without rewriting the draft.

**More examples**

| Cross-file review | Metric charts | Option comparison |
| --- | --- | --- |
| [![Cross-file review](docs/images/readme-review.png)](examples/workflows/queue-retry-review.md) | [![Metric charts](docs/images/readme-chart.png)](docs/fork/samples/gallery/components.md#chart) | [![Option comparison](docs/images/readme-compare.png)](docs/fork/samples/gallery/components.md#compare) |

**One page, four themes**

![Claude, Blueprint, Cards (shadcn) and Paper themes](docs/images/theme-sheet.png)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme-page-dark.png">
  <img src="docs/images/readme-page-light.png" alt="A technical explainer in the browser color scheme">
</picture>

## Video showcase

**Should the checkout pilot expand?** Follow an order through checkout, trace a refund, then weigh higher conversion against refund delays. Six scenes turn the same Markdown format into animated diagrams, charts and a decision timeline.

[![Video excerpt: animated checkout flow and camera movement](docs/images/readme-video-preview.gif)](docs/readme-media/artifact-tour.mp4)

**[Open or download the narrated MP4](docs/readme-media/artifact-tour.mp4)**

[Read the Markdown](examples/video-artifact-tour.en.md) · [Video format and voice settings](docs/video.md#choose-an-online-voice)

## Change one part, keep the rest

Each page carries its Markdown draft. Use the built-in Reply button to collect comments and choices, then send them back to your agent. For a small revision, [inspect and replace one panel](docs/fork/panel-inspect.md) instead of regenerating the whole draft.

> Revise panel B only. Update the rollout criteria and leave every other panel as it was.

Use [brief help](docs/fork/brief-component-help.md) for a syntax reminder, and the full reference for worked examples.

## Component gallery

<!-- gallery-table:start -->

Select an image or component name to see the full-size render, usage notes, and exact Markdown.

<details>
<summary>Evidence and decisions</summary>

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
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#ask">Reader decisions</a></strong> · <code>ask</code><br><a href="docs/fork/samples/gallery/components.md#ask"><img src="docs/images/gallery/ask.png" width="400" alt="Reader decisions"></a><br>Ask the reader to pick an option; Reply collects the answer.</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#mockup">Clickable prototypes</a></strong> · <code>mockup</code><br><a href="docs/fork/samples/gallery/components.md#mockup"><img src="docs/images/gallery/mockup.png" width="400" alt="Clickable prototypes"></a><br>Try a flow and annotate a specific screen element.</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#interview">Interviews</a></strong> · <code>interview</code><br><a href="docs/fork/samples/gallery/components.md#interview"><img src="docs/images/gallery/interview.png" width="400" alt="Interviews"></a><br>Collect ranked choices, scores and conditional follow-up answers.</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.md#what-if">What-if sliders</a></strong> · <code>what-if</code><br><a href="docs/fork/samples/gallery/components.md#what-if"><img src="docs/images/gallery/what-if.png" width="400" alt="What-if sliders"></a><br>Change input values and see the formula result immediately.</td>
<td width="50%"></td>
</tr>
</table>
</details>

<details>
<summary>Systems and time</summary>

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
</details>

<details>
<summary>Code and evidence</summary>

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
</details>

<details>
<summary>Reading and follow-through</summary>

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
</details>

<!-- gallery-table:end -->

## Settings

Switch between light and dark in the page toolbar. Claude is the default look; choose Blueprint, shadcn, or Paper, or create a [theme file](docs/reference.md#your-own-theme).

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
