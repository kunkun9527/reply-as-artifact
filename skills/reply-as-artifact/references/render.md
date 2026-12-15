# Setup and render recovery

Read this when setup fails or the render diagnostics leave a question open.

## Missing Node or script

`raa` means `node "${CLAUDE_SKILL_DIR}/scripts/raa.mjs"` (bundled, no dependencies to install), or the global command if installed. Node.js 20+ only. If missing or older, show the exact LTS install command for the host (macOS `brew install node`; Windows `winget install OpenJS.NodeJS.LTS`; otherwise the relevant nvm install command, noting shell-profile changes). Run it only with consent and recheck `node --version`. If refused or still failing, stop and tell the user.

Claude Code expands `${CLAUDE_SKILL_DIR}` in `SKILL.md`, not in references. Use the absolute skill directory in commands here. If the script check fails, locate the skill before running anything. Look in `~/.agents/skills/reply-as-artifact` for a skill install, `~/.claude/skills/reply-as-artifact` for a Claude Code skill install, or the host's “Base directory for this skill” path (DeepSeek Harness).

## Output location

Keep the default output. If the sandbox denies `~/.reply-as-artifact/pages`, raa uses a private, disposable system temp folder and prints a `!` notice. Use `-o "<absolute-workspace-path>/.tmp/answers/topic.html"` only if the user wants workspace output or raa says `Cannot write the page`. `-o` takes an HTML filename; raa creates parents. Use `RAA_HOME` only to move the full data directory.

## Corrections and warnings

Read the output:
- `✓ <path>`: page written. Browser opening depends on settings; `--no-open` applies just to this run. STE or code warnings suppress opening.
- `fixed: L<line> …`: raa already corrected the draft; the page stores the corrected source.
- `✗ L<line> …`: no page. Read all line-ordered errors and their `Correct example:` blocks; fix every flagged line.
- `draft: <path>`: edit only the flagged lines in this saved stdin file, then `raa render <path>`; do not send a fresh heredoc. The CLI removes the saved draft after a warning-free render. For existing file input, edit that input.
- `code n warnings`: shorten blocks over 40 lines or correct the diff hunk's `@@` count; keep the lines when all matter. `STE n warnings`: apply the suggestions, retry at most twice, and tell the user if warnings remain on the last page.
- After a `✓`, re-render with `--replace "<last ✓ path>"` for data or temp `pages/` (the CLI deletes the old page after writing the new one), or reuse the same quoted explicit `-o` path.
- Pass cleanup/update hints to the user in one sentence and ask whether to act. Never clean, update, or start `raa serve` on your own; only the user starts serve. Cleanup/update hints are throttled to 7/3 days respectively.

## Editing an existing panel

When only one existing panel needs revision, use `raa inspect page.html` to find the panel and `raa inspect page.html --panel B` to read just its Markdown. Replace that section in place, not the whole draft: `raa patch page.html --panel "Panel title"` with the new section in a heredoc. Title, letter or `ID title` matches; no source or match leaves the page unchanged. Theme, mode and style stay unless overridden. See `raa help patch`.
