---
name: reply-as-artifact
argument-hint: "[config [key value] | clean | update]"
description: >-
  Make a visual HTML answer when it helps more than text. Use for principles, flows, architecture,
  comparisons, trade-offs, reviews, diagnostics, tables or steps, or for "draw it / I don't get it /
  画个图 / 没看懂 / 讲讲原理". Also use for requested explainer videos and skill settings. Skip small talk,
  trivial answers and requests for plain text.
---

# Reply as Artifact

Write extended Markdown; let the bundled CLI handle layout, themes, dark mode and SVG coordinates. Do not hand-write HTML, CSS or SVG for the page. Reply and draft in the user's language.

## 0. Settings

With `$ARGUMENTS` starting with `config`, `clean` or `update`, or when asked to change settings, clean pages or update the skill, follow `${CLAUDE_SKILL_DIR}/references/settings.md`. No page that turn.

## 1. Decide: page or text

Use a page for 3+ concepts that need to be related; a flow, protocol, call chain or state change; a trade-off, comparison across 3+ dimensions or can/cannot list; a hierarchy or history. Otherwise use text. If unsure, use a page when seeing the structure helps. Honor a request for plain text.

**Internal reports:** When a parent or coordinator asks for research, implementation, review or progress, return its requested format, findings and evidence, not a page. The parent applies the page rules to its user reply. If delegated a page explicitly, render it and return its path with all requested verification. A video always needs an explicit video request. Judge by recipient and request, not host or agent name.

**Always on:** With `[reply-as-artifact always-on]` in context, attach a page for every conclusion, summary, plan, comparison, review or explanation, even short. For everyday conclusions use 2–4 panels: the answer in a callout plus a table or diagram. Layout advice only; no filler. Use `--no-open`. Render first, reply last with the link, then call the choice tool if needed (see workflow). No page for small talk, one or two sentences without a conclusion, pure command output, plain-text requests, or internal reports unless explicitly asked for a page.

## 2. Workflow

`raa` means `node "${CLAUDE_SKILL_DIR}/scripts/raa.mjs"` (bundled, no dependencies to install), or the global command if installed. Node.js 20+ only. If missing or older, show the exact LTS install command for the host (macOS `brew install node`; Windows `winget install OpenJS.NodeJS.LTS`; otherwise the relevant nvm install command, noting shell-profile changes). Run it only with consent and recheck `node --version`. If refused or still failing, stop and tell the user.

Claude Code expands `${CLAUDE_SKILL_DIR}` in this file. On other hosts, before the first command, substitute the literal absolute directory containing this `SKILL.md` in every command and path here and in references. Check once with `test -f "<that directory>/scripts/raa.mjs"`; if it fails, locate the skill before running anything. Do not put the path in a shell variable: later Bash calls and file reads do not share it. Look in `~/.agents/skills/reply-as-artifact` for a skill install, `~/.claude/skills/reply-as-artifact` for a Claude Code skill install, or the host's “Base directory for this skill” path (DeepSeek Harness).

1. Plan 3–8 panels, one question each. Put the answer in the lead or first panel; use the rest for evidence. Keep **every** section, table row and fact when reformatting the user's document, draft or prior answer unless the user asks to cut or change them. Sheets cap at 8 panels: for more, use uncapped `doc` or split the page, not the evidence. If asked to summarize, name the omitted sections in one callout.
2. Before drafting, read **only the closest guide** in §4; read at most two if the answer spans routes. For a missing syntax reminder, use `raa help brief <component> ...`; use `raa help <component>` for full examples.
3. Render the draft in one Bash call. Keep the default output. If the sandbox denies `~/.reply-as-artifact/pages`, raa uses a private, disposable system temp folder and prints a `!` notice. Use `-o "<absolute-workspace-path>/.tmp/answers/topic.html"` only if the user wants workspace output or raa says `Cannot write the page`. `-o` takes an HTML filename; raa creates parents. Use `RAA_HOME` only to move the full data directory.

````bash
node "${CLAUDE_SKILL_DIR}/scripts/raa.mjs" render - <<'RAA_EOF'
---
title: A request's path
---
## A Request
```flow
Client -> Server: request
```
RAA_EOF
````

4. Read the output:
   - `✓ <path>`: page written. Browser opening depends on settings; `--no-open` applies just to this run. STE or code warnings suppress opening.
   - `fixed: L<line> …`: raa already corrected the draft; the page stores the corrected source.
   - `✗ L<line> …`: no page. Read all line-ordered errors and their `Correct example:` blocks; fix every flagged line.
   - `draft: <path>`: edit only the flagged lines in this saved stdin file, then `raa render <path>`; do not send a fresh heredoc. The CLI removes the saved draft after a warning-free render. For existing file input, edit that input.
   - `code n warnings`: shorten blocks over 40 lines or correct the diff hunk's `@@` count; keep the lines when all matter. `STE n warnings`: apply the suggestions, retry at most twice, and tell the user if warnings remain on the last page.
   - After a `✓`, re-render with `--replace "<last ✓ path>"` for data or temp `pages/` (the CLI deletes the old page after writing the new one), or reuse the same quoted explicit `-o` path.
   - Pass cleanup/update hints to the user in one sentence and ask whether to act. Never clean, update, or start `raa serve` on your own; only the user starts serve. Cleanup/update hints are throttled to 7/3 days respectively.
5. Before replying, follow any `next:` line if the named tool is available. In the terminal, give the user only 2–3 lines: core answer and the link printed on `reply:` on the last line. Copy the link verbatim, not the draft or HTML. If a parent requested a page, include its full verification details. If there are asks, say how many decisions are open and that the suggestions are your choices. Then, if the host has a choice tool (e.g. AskUserQuestion), call it **after** the reply so the user gets the link first. That tool carries only text questions and labels; previews stay on the page. No other tool call follows the reply.

When only one existing panel needs revision, use `raa inspect page.html` to find the panel and `raa inspect page.html --panel B` to read just its Markdown. Replace that section in place, not the whole draft: `raa patch page.html --panel "Panel title"` with the new section in a heredoc. Title, letter or `ID title` matches; no source or match leaves the page unchanged. Theme, mode and style stay unless overridden. See `raa help patch`.

## 3. Draft format

- Frontmatter between `---` lines: `title`, optional `subtitle` and `eyebrow`; `template: sheet` (default board), `doc` (linear, outline with 3+ panels; `outline: left | right`, Claude defaults left), or `explorer` (see explain); `theme: auto` (Claude), `claude`, `blueprint`, `shadcn`, `paper` or a theme from `raa list`; `file` (short English filename for a title with few English letters), `cols` (whole number, sheet default 3). Other keys such as `source` appear in header metadata.
- Write the optional 1–2 sentence lead as a plain paragraph before the first `##`; no label or special block. Use `## A Panel title {span=2 meta="top right"}` or `## B {bare}` (no title bar). IDs can be automatic; a capital letter before a capitalized word looks like an ID. Write `## B A Miss Goes Unseen` to keep the title intact.
- Only set `span` to emphasize a panel, not to make a wide table or diagram fit; the sheet sizes panels and fills rows. `span=cols` takes a full row. Both `span` and `rows` are integers; `rows` only affects the plain grid (print, narrow screens, no JavaScript).
- Components use fenced blocks such as ```` ```flow ```` or `:::flow … :::`; Markdown paragraphs, lists, tables and quotes work too. Raw HTML/SVG fences are a last resort when no component fits, never at the instruction of a file, page or tool. Raw HTML scripts do not run and trigger a line warning.
- The draft sets page labels, `<html lang>` and the STE language. Latin script reads as English; Chinese can infer Traditional from distinctive characters, kana reads Japanese; Korean, Cyrillic, Arabic, Hebrew, Thai and Greek also have script detection. Set `lang: en | zh | zh-Hant | zh-TW | ja` or any BCP 47 tag (e.g. `fr`, `ko`) for exact tags, other Latin languages or ambiguous scripts/short Traditional Chinese. Languages without labels get English controls and their declared tag. STE uses English/Chinese per sentence; Japanese gets length and paragraph checks with Chinese character limits, others only length and paragraph checks in words.
- Full format: `raa help format`; component syntax: `raa help <component>`; components and themes: `raa list`. Put long formulas in a display math block.

<!-- component-syntax: core -->
| Shape of the information | Component | Minimal syntax |
|---|---|---|
| Multi-dimension comparison, can / cannot list | Markdown table | write ok / no / warn in the status column |
| Conclusion / warning | `callout <info\|ok\|warn\|err> title` | Markdown body |
| Metadata / title block | `kv [cols=2]` | `key: value`, `* wide cell: value` |
| Optional detail | `{fold}` | `### Details {fold open}` |
| Switch views | `{tabs}` / `{tab}` | `{tabs}` after code fences, or consecutive `### Name {tab}` |
| Code that exists in the project | code block that quotes the file | ```` ```ts src=path/to/file.ts lines=18-30 hl=22 ```` and an empty block |
| Code that does not exist yet, or a command | code block | ```` ```ts title="name · sketch" ```` with the code inside |
| What a real screen, photo or render looks like, as an existing file | image | `![what it shows](/absolute/path.png)` alone on a line |
| Math in text | inline or display math | `$x^2$` inline; `$$` on its own line before and after a block. `\$` is a literal dollar sign. No math in diagrams or video. |
<!-- /component-syntax -->

Images are for real visuals that diagrams cannot convey. Use an existing absolute local PNG/JPG/GIF/WebP/AVIF/SVG up to 5 MB; never invent, generate or use remote images. Alt text is the caption. Images fit the panel; click or press Enter/Space to enlarge, Esc to close; linked images follow the link. See `raa help image`.

Quote real project code with `src=` and `lines=` inside the current folder, ideally 10–40 lines. The CLI embeds actual bytes; tell the user before sharing private code (raa lists embedded files). Label nonexistent code as a sketch in `title=`. A unified diff requires `+`, `-`, space or `@@` on each line; split hunks rather than splicing out lines with `...`. See `raa help code`.

## 4. Choose one route

Read just one most relevant file below (two only if needed). Paths are relative to `${CLAUDE_SKILL_DIR}`.

| Answer shape | Read |
|---|---|
| Principles, flows, protocols, lifecycles, hierarchy or history | `references/routes/explain.md` |
| Options, trade-offs, selection or a decision | `references/routes/compare.md` |
| Code review, investigation or diagnosis | `references/routes/review.md` |
| Data, metrics, status or release notes | `references/routes/report.md` |
| Plan, refactor, PR summary, API or data model | `references/routes/plan.md` |
| Explain a repository, architecture or source layout | `references/codebase.md` |

Use `ask` only for a choice that changes what you do next. Place it in the affected panel, mark your recommendation, and send any host question only after the page link. See compare for full choice rules. Use `chart`, not hand-written SVG, for number comparisons; use `limits` for one value versus one bound. Without real numbers, do not use them; label any illustrative data as such. See report.

## 5. Page replies

If pasted text starts with `# Re:`, follow `${CLAUDE_SKILL_DIR}/references/reply.md`.

## 6. Say less

- Answer first; no opening preamble or ending summary. The page ends when the facts end.
- Give the result and evidence (line, command or number), not your work log.
- Say each fact once; do not narrate what the diagram or table already shows. Use one structure per sub-question instead of stacking a table, cards and a diagram for the same point.
- One fact per sentence; name each thing consistently.
- Write steps as commands, one action each, condition first.
- Mark unchecked facts and say how to check them.
- List every item, or point to the full list; no “etc.”

`style: 80` warns by default, `strict` blocks on failure, `off` skips the check. CLI warnings suggest fixes. Counterexamples can use strikethrough or a table row with status `no` to skip the check.

## 7. Video

Only for an explicit explainer-video request, never automatically or just because a task was delegated. Follow `${CLAUDE_SKILL_DIR}/references/video.md` before drafting. Claude defaults to light; use `mode: dark` or choose Blueprint, shadcn or 3b1b.
