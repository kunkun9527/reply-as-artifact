# Reply as Artifact

[简体中文](README.zh-CN.md)

**Give your agent a topic. Get one HTML page worth sharing.**

Write a short Markdown draft and let the skill handle the layout, diagrams, and charts. Everything travels in a single HTML file.

![A Markdown draft becomes an HTML page with a diagram and a chart](docs/images/readme-hero.svg)

[Quick start ↓](#quick-start) · [See a rendered page](#see-a-rendered-page)

## Quick start

Install the skill, then ask your agent: **Explain the TCP handshake as an HTML page.**

```bash
npx -y skills add kunkun9527/reply-as-artifact -g -y
```

Already have the repository? Run the bundled CLI from its root and open `tcp.html`. This route needs Node.js 20 or newer, not a global `am` command.

```bash
node skills/answer-me-with-html/scripts/am.mjs render examples/tcp.en.md --no-open -o tcp.html
```

## Why Markdown?

Write the explanation and name the pieces you want. The CLI lays out the panels, draws SVG diagrams, and packages the styles and controls. Share one HTML file instead of a folder of assets.

In the [checked-in benchmark](bench/README.md), nine hand-written HTML pages averaged 4,893 tokens. The nine Markdown drafts averaged 612: 87.5% less text for the model to write. Run `node bench/corpus.mjs` to reproduce the comparison from the saved token counts.

## See a rendered page

This TCP explainer is a real page generated from a Markdown draft. The downloaded HTML keeps its theme switch and expandable diagram, even offline.

![TCP handshake explainer in the light Claude theme](docs/images/readme-page-light.png)

[View the dark theme](docs/images/readme-page-dark.png) · [Download the TCP example HTML (no installation)](docs/demo/)

## Component gallery

### Stats cards

Put a release, quarter, or experiment on one line of metrics. Start a block with <code>&#96;&#96;&#96;stats</code> and add a row such as `14 | PRs merged | +3 vs week 10`.

![Four stats cards for one release](docs/images/readme-stats.png)

### Tabs

Keep related views in one place. Mark a heading with `### Setup {tab}`, or add `{tabs}` after a group of code blocks.

![Setup and Verification tabs](docs/images/readme-tabs.png)

### Folds

Keep detailed notes in reach without interrupting the explanation. Use `### Recovery {fold open}` for a fold that opens with the page.

![An open fold with a recovery note](docs/images/readme-fold.png)

### Compare

Show alternatives side by side, including a preferred option and its trade-offs. Open a <code>&#96;&#96;&#96;compare</code> block and write a title such as `* A · Stage the rollout | Small change`.

![Two rollout plans and their trade-offs](docs/images/readme-compare.png)

### Review

Place a finding beside the line of code it describes. After the code block, add a <code>&#96;&#96;&#96;review</code> block with a row such as `13 blocking: Check job safety before retrying`.

![Review notes aligned with code lines](docs/images/readme-review.png)

### Tasks and tags

Give actions an owner and date, and put status directly in the surrounding text. Write `- [ ] Add retry test | Devon | Mar 21` or `[[Ready|ok]]`.

![A task checklist with owners and two inline status tags](docs/images/readme-tasks.png)

### Charts

Turn a compact data table into a chart with labels and a legend. Start with <code>&#96;&#96;&#96;chart bar unit=ms</code>.

![Bar chart of median and p95 latency by stage](docs/images/readme-chart.png)

### Diagrams

Show a handoff or an interaction without positioning the arrows by hand. In a <code>&#96;&#96;&#96;sequence</code> block, write `Build -> Gate: Publish the artifact`.

![A three-part sequence diagram for a release](docs/images/readme-diagram.png)

### Code diffs

Show what changed without opening the whole file. Use <code>&#96;&#96;&#96;diff js title="retry.js"</code> and prefix a changed line with `+` or `-`.

![Code card with one removed line and one added line](docs/images/readme-diff.png)

### Tables

Start with a Markdown table and add a risk label in a cell, such as `risk:med Staged deployment`.

![Risk table with low, medium, and high markers](docs/images/readme-table.png)

The [gallery draft](docs/fork/samples/all-components.md) contains every example above. The [end-to-end examples](examples/workflows/) show a rollout report and a code review that follows a change across two files. The [syntax reference](docs/reference.md) lists the rest of the components and options.

## Explainer videos

A video draft adds narration lines to the visuals. The player reveals the scene step by step, highlights named elements as the narration reaches them, and lets viewers jump between chapters. The HTML plays offline. See the [video guide](docs/video.md) for voice and export settings.

![TCP sequence frame with a highlighted server and a subtitle](docs/images/readme-video-sequence.png)

[View the video title card](docs/images/readme-video-title.png)

```bash
am video examples/video-tcp.en.md --voice off --no-open -o tcp-video.html
```

## Themes

Claude is the default for pages and videos. Choose light or dark, or switch the theme in the page toolbar. Use Blueprint for a drawing board, shadcn for cards, or Paper for a quiet reading page. Videos also offer 3b1b. Save your own palette as a [theme file](docs/reference.md#your-own-theme).

## Install

Use Node.js 20 or newer. Pick one install method per agent.

### As a skill

```bash
npx -y skills add kunkun9527/reply-as-artifact -g -y
```

For Claude Code, target the same skill explicitly:

```bash
npx -y skills add kunkun9527/reply-as-artifact -g -y -a claude-code
```

For guided setup, give your agent the [install guide](INSTALL.md).

### Manual install

Clone the repository and run the bundled CLI directly. You do not need to install dependencies for this example.

```bash
git clone https://github.com/kunkun9527/reply-as-artifact.git
cd reply-as-artifact
node skills/answer-me-with-html/scripts/am.mjs render examples/tcp.en.md --no-open -o tcp.html
```

## Use it

Ask your agent to explain a topic as an HTML page, or edit a Markdown draft and render it yourself. The page includes controls for switching themes, adding comments, copying the draft, and exporting an image.

```bash
node skills/answer-me-with-html/scripts/am.mjs render draft.md --no-open -o answer.html
node skills/answer-me-with-html/scripts/am.mjs help format
```

Choose an opt-in [report or review layout](docs/fork/artifact-layouts.md) for the same Markdown, [read and revise one panel](docs/fork/panel-inspect.md) without loading the full draft, or use [brief component help](docs/fork/brief-component-help.md) for a quick syntax reminder.

### Always-on mode

Paste this rule into your agent's global instructions to get a page with substantive replies:

> Turn on always-on mode for Answer me with HTML: add a global rule — "[answer-me-with-html always-on] Whenever a reply gives a conclusion, summary, plan, comparison, review or explanation, even a short one, also make a page with the answer-me-with-html skill (2 to 4 panels for routine answers), render it with --no-open before you write the reply, and end the reply with the page link in the format SKILL.md specifies for your host. Skip casual chat, one- or two-sentence replies with no conclusion, pure command output, and requests for plain text. An internal report to another agent is not a user reply: return the findings and evidence the parent asked for, and make no page unless the task explicitly asks for one."

## Settings and updates

Change the default theme and display mode with `am config`. Update the install method you chose.

```bash
am config set theme claude
am config set mode light
npx -y skills update answer-me-with-html -y
```

## Development

Run the tests after you install dependencies. Build the bundled CLI from source, compare output against the baseline, and regenerate the demo and README PNGs with Node.js 22 or newer and Chrome.

```bash
npm ci
npm run build
npm test
npm run snapshot
node scripts/readme-demo.mjs
node scripts/readme-shots.mjs
```

See [Contributing](CONTRIBUTING.md) for the development workflow.

## License

MIT. This project builds on [QingYunA/answer-me-with-html](https://github.com/QingYunA/answer-me-with-html).
