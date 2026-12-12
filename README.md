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

The model writes Markdown, not the HTML scaffolding, CSS, or SVG coordinates around it. The same principle applies to revisions: if you ask it to change one panel, it can read just that panel instead of the whole page.

![Three measured token comparisons: hand-written HTML 1553.2 to Markdown drafts 436.2; full to brief syntax help 4065 to 611; full draft reads to targeted panel reads 1730 to 378](docs/images/readme-token-comparison.svg)

| What was measured | Before | With Reply as Artifact | Reduction |
| --- | ---: | ---: | ---: |
| Answer output, mean across five topics | 1,553.2 · hand-written HTML | 436.2 · Markdown draft | **72%** |
| Syntax lookup, total for five requests | 4,065 · full help | 611 · brief help | **85%** |
| Reading before a local edit, total for three pages | 1,730 · full embedded draft | 378 · outline and target panel | **78%** |

These are separate December 2026 measurements in `o200k_base` tokens. The output comparison counts only the written HTML or Markdown, and the other rows count only the text read at that step. They do not measure total session usage or Claude billing. See the [benchmark methods and results](bench/README.md).

## Examples

**[Rollout report](examples/workflows/warehouse-rollout.md).** Put the key metrics and primary chart up front, with risks and actions close to the decisions they inform. **[Cross-file review](examples/workflows/queue-retry-review.md).** Quote the relevant lines from two files and put each finding next to the code it describes. Switch on the [report or review layout](docs/fork/artifact-layouts.md) without rewriting the draft.

**TCP explainer.** Follow the handshake on the sequence diagram and open it for a closer look. [Download the standalone page](docs/demo/) or [view the dark screenshot](docs/images/readme-page-dark.png).

![Rendered TCP explainer with an annotated introduction and a sequence diagram](docs/images/readme-page-light.png)

## Component gallery

Choose the structure that fits the material. A chart shows the trend, a comparison card explains the trade-off, and an inline note puts a finding beside the evidence.

### Compare options

Give each option its own card, with the recommendation and trade-offs visible together.

![Two rollout options shown as comparison cards](docs/images/readme-compare.png)

### Review code

Put findings beside the lines that matter, including the lines quoted from another file.

![Review notes aligned with the code they describe](docs/images/readme-review.png)

### Show a handoff

Draw a sequence diagram from named participants and their messages.

![A release sequence diagram with three participants](docs/images/readme-diagram.png)

<details>
<summary>More components: metrics, charts, tabs, collapsible notes, tasks, diffs, and tables</summary>

| Component | Use it for |
| --- | --- |
| [Stats cards](docs/images/readme-stats.png) | Put a few key numbers and their changes side by side. |
| [Charts](docs/images/readme-chart.png) | Turn a small data table into a chart with units and labels. |
| [Tabs](docs/images/readme-tabs.png) | Switch between views of the same subject. |
| [Collapsible notes](docs/images/readme-fold.png) | Keep details within reach without interrupting the reading flow. |
| [Tasks and tags](docs/images/readme-tasks.png) | Show ownership, deadlines, and status where they matter. |
| [Code diffs](docs/images/readme-diff.png) | Show changed lines with enough context to judge them. |
| [Tables](docs/images/readme-table.png) | Compare structured evidence and flag risks in place. |

</details>

See the [complete gallery draft](docs/fork/samples/all-components.md) and the [syntax reference](docs/reference.md).

## Change one part, keep the rest

Each page carries its Markdown draft. Use the built-in Reply button to collect comments and choices, then send them back to your agent. For a small revision, [inspect and replace one panel](docs/fork/panel-inspect.md) instead of regenerating the whole draft.

```bash
am inspect report.html
am inspect report.html --panel B
am patch report.html --panel B --from revision.md
am help brief stats chart
```

Use [brief help](docs/fork/brief-component-help.md) for a syntax reminder, and the full reference for worked examples.

## Themes and motion

Switch between light and dark in the page toolbar. Claude is the default look; choose Blueprint, shadcn, or Paper, or create a [theme file](docs/reference.md#your-own-theme).

For a timed explanation, add narration to a [video draft](docs/video.md). The player reveals each scene in order and highlights the part the narration is describing.

![An explainer video frame with a highlighted participant and captions](docs/images/readme-video-sequence.png)

[View the video title card](docs/images/readme-video-title.png)

## Settings

Open `am config` to set your default theme and mode. Update the installed skill by its registered name:

```bash
am config set theme claude
am config set mode light
npx -y skills update answer-me-with-html -y
```

### Always-on mode

Put the rule below in your agent’s global instructions if you want a page with each substantive reply.

> Turn on always-on mode for Reply as Artifact: add a global rule — "[answer-me-with-html always-on] Whenever a reply gives a conclusion, summary, plan, comparison, review or explanation, even a short one, also make a page with the answer-me-with-html skill (2 to 4 panels for routine answers), render it with --no-open before you write the reply, and end the reply with the page link in the format SKILL.md specifies for your host. Skip casual chat, one- or two-sentence replies with no conclusion, pure command output, and requests for plain text. An internal report to another agent is not a user reply: return the findings and evidence the parent asked for, and make no page unless the task explicitly asks for one."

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
