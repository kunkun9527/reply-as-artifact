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

**The same five questions, three ways to make the page.** The model either writes the complete HTML or uses one of the two skills and writes a Markdown draft. Both skills leave layout, CSS, and SVG to the renderer.

![Mean output tokens over the same five questions: direct HTML 1553.2, original skill 449.2, Reply as Artifact 436.2](docs/images/readme-token-comparison.svg)

| Approach | Mean output tokens | vs. direct HTML |
| --- | ---: | ---: |
| Model writes HTML directly | 1,553.2 | Baseline |
| Original skill | 449.2 | −71.1% |
| **Reply as Artifact** | **436.2** | **−71.9%** |

Reply as Artifact wrote **2.9% fewer output tokens than the original skill** in this benchmark. Both skills saved about 71% against direct HTML. The tested Reply as Artifact revision read **174 more instruction tokens** than the original; counting just those instructions plus the written draft, it used **2.0% more**, not less.

This December 2026 experiment used 15 independent drafting sessions. The original skill was pinned at `735ae1a` and this project at `e5c5d79`. Counts use `o200k_base`, not Claude billing or the latest version’s end-to-end usage. [See the per-question results and method](bench/README.md#fork-vs-upstream-2026-12).

### Separate workflow measurements

On the newer CLI, component syntax lookup read **4,065 → 611** tokens (−85.0% across five requests), and revising one panel read **1,730 → 378** (−78.2% across three pages). These measure the text read during those operations, not answer output. [See the scoped-read benchmark](bench/README.md#artifact-workflow-scoped-reads-2026-12).

## Examples

**[Rollout report](examples/workflows/warehouse-rollout.md).** Put the key metrics and primary chart up front, with risks and actions close to the decisions they inform. **[Cross-file review](examples/workflows/queue-retry-review.md).** Quote the relevant lines from two files and put each finding next to the code it describes. Switch on the [report or review layout](docs/fork/artifact-layouts.md) without rewriting the draft.

**TCP explainer.** Follow the handshake on the sequence diagram and open it for a closer look. [Download the standalone page](docs/demo/) or [view the dark screenshot](docs/images/readme-page-dark.png).

![Rendered TCP explainer with an annotated introduction and a sequence diagram](docs/images/readme-page-light.png)

## Component gallery

Open any component to see what it does, how to write it, and a screenshot where available.

### Evidence and decisions

<details>
<summary>Metric cards · <code>stats</code></summary>

Key figures and changes in one strip.

Draft syntax: `*14 | Checks passed | +3`

![Metric cards](docs/images/readme-stats.png)

</details>

<details>
<summary>Bar, line and pie charts · <code>chart</code></summary>

Turn rows into a comparison, a trend, or shares of a whole.

Draft syntax: `chart bar unit=ms`

![Bar, line and pie charts](docs/images/readme-chart.png)

</details>

<details>
<summary>Values against limits · <code>limits</code></summary>

Put a measured value and its limit on the same scale.

Draft syntax: `Latency | 13 / 20 | ms`

</details>

<details>
<summary>Key–value grid · <code>kv</code></summary>

Give metadata and short facts a compact home.

Draft syntax: `Owner: Devon`

</details>

<details>
<summary>Tables · <code>table</code></summary>

Compare structured facts in columns.

Draft syntax: `| Item | Result |`

![Tables](docs/images/readme-table.png)

</details>

<details>
<summary>Sortable and filterable tables · <code>tableOptions</code></summary>

Let readers pick a column or search rows without changing the draft.

Draft syntax: `{table sort filter}`

</details>

<details>
<summary>Option cards · <code>compare</code></summary>

Give a recommendation and put each alternative’s trade-offs next to it.

Draft syntax: `* Stage the rollout`

![Option cards](docs/images/readme-compare.png)

</details>

<details>
<summary>Reader decisions · <code>ask</code></summary>

Ask the reader to pick an option; Reply collects the answer.

Draft syntax: `* Stage the rollout | Lower risk`

</details>

### Systems and time

<details>
<summary>Sequence diagrams · <code>sequence</code></summary>

Follow messages between participants in order.

Draft syntax: `Build -> Gate: Publish`

![Sequence diagrams](docs/images/readme-diagram.png)

</details>

<details>
<summary>Flowcharts and architecture · <code>flow</code></summary>

Show dependencies, choices, and direction without drawing coordinates.

Draft syntax: `Client -> Server: Request`

</details>

<details>
<summary>State diagrams · <code>state</code></summary>

Show the events that move a system between states.

Draft syntax: `Idle -> Open: connect()`

</details>

<details>
<summary>Trees and hierarchies · <code>tree</code></summary>

Lay out a directory, taxonomy, or organization.

Draft syntax: `tree list`

</details>

<details>
<summary>Timelines · <code>timeline</code></summary>

Put phases or milestones in order.

Draft syntax: `Week 1 | Pilot | Check the results`

</details>

<details>
<summary>Entity relationships · <code>er</code></summary>

Show entities, fields, and cardinalities.

Draft syntax: `User 1--* Order: places`

</details>

<details>
<summary>UML class diagrams · <code>class</code></summary>

Show interfaces, methods, and links between classes.

Draft syntax: `User ..> Store: uses`

</details>

<details>
<summary>API and RPC contracts · <code>api</code></summary>

List endpoints, parameters, requests, and response shapes.

Draft syntax: `GET /users/{id}`

</details>

<details>
<summary>Guided walkthroughs · <code>steps</code></summary>

Walk through diagram nodes in order, with code lines when needed.

Draft syntax: `Retry: Requeue the job`

</details>

<details>
<summary>Diagram change markers · <code>changes</code></summary>

Mark additions, removals, and changes inside supported diagrams.

Draft syntax: `+ Cache -> Worker`

</details>

### Code and evidence

<details>
<summary>Code and commands · <code>code</code></summary>

Display runnable snippets and terminal commands with language highlighting.

Draft syntax: `js title="retry.js"`

</details>

<details>
<summary>Source excerpts · <code>quote</code></summary>

Quote the lines from an actual file instead of retyping them.

Draft syntax: `js src=worker.js lines=12-20`

</details>

<details>
<summary>Code diffs · <code>diff</code></summary>

Read additions and removals in context.

Draft syntax: `diff js title="retry.js"`

![Code diffs](docs/images/readme-diff.png)

</details>

<details>
<summary>Inline code review · <code>review</code></summary>

Attach a finding to the line or hunk it describes.

Draft syntax: `13 blocking: Check retry safety`

![Inline code review](docs/images/readme-review.png)

</details>

<details>
<summary>Phrase annotations · <code>annot</code></summary>

Explain what a specific phrase means or why it should change.

Draft syntax: `[retry]{A second attempt}`

</details>

<details>
<summary>Images · <code>image</code></summary>

Include an existing screenshot or illustration with a caption.

Draft syntax: `![Dashboard](docs/images/readme-chart.png)`

</details>

<details>
<summary>Equations · <code>math</code></summary>

Write inline or display math in the prose.

Draft syntax: `$x^2$`

</details>

<details>
<summary>Custom HTML or SVG · <code>html/svg</code></summary>

Embed the markup when a built-in component does not fit. Embedded HTML scripts do not run.

Draft syntax: `svg`

</details>

### Reading and follow-through

<details>
<summary>Callouts · <code>callout</code></summary>

Pull a conclusion, note, or warning out of the text.

Draft syntax: `callout warn Check before deploying`

</details>

<details>
<summary>Tabs · <code>tabs</code></summary>

Let readers switch between related sections or code views.

Draft syntax: `### Setup {tab}`

![Tabs](docs/images/readme-tabs.png)

</details>

<details>
<summary>Collapsible sections · <code>fold</code></summary>

Keep the page short without dropping background or details.

Draft syntax: `### Recovery {fold open}`

![Collapsible sections](docs/images/readme-fold.png)

</details>

<details>
<summary>Task checklists · <code>task</code></summary>

Keep track of tasks, owners, and dates.

Draft syntax: `- [ ] Add retry test | Devon | Mar 21`

![Task checklists](docs/images/readme-tasks.png)

</details>

<details>
<summary>Inline labels · <code>tag</code></summary>

Mark status right where it matters.

Draft syntax: `[[Ready|ok]]`

</details>

<details>
<summary>Risk markers · <code>risk</code></summary>

Show the level of a risk in a table cell.

Draft syntax: `risk:med Staged deployment`

</details>

See the [complete gallery draft](docs/fork/samples/all-components.md) and the [syntax reference](docs/reference.md).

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
