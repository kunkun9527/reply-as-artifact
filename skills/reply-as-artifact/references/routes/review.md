# Review code or diagnose a problem

<!-- component-syntax: review -->
| Shape of the information | Component | Minimal syntax |
|---|---|---|
| Code that exists in the project | code block that quotes the file | ```` ```ts src=path/to/file.ts lines=18-30 hl=22 ```` and an empty block |
| A change to code | diff block | ```` ```diff file=path/to/file.ts ```` and the unified diff inside |
| Comment on code | `review` | right after code or diff: `12-13 blocking: Fix race` |
| Word-by-word comments on one sentence | `annot` | `# heading \| right note`, `[span]{note}`, `[wrong word]{!red note}`, `> footnote` |
| Tasks, labels and risk | Markdown | `- [ ] Task \| Owner \| Due`, `[[Ready]]`, `risk:high` in a cell |
<!-- /component-syntax -->

Lead with the finding or diagnosis and separate evidence from inference. Put `review` directly after code or diff in the same panel. Use `blocking`, `nit`, `nice` or `question`; for a diff use the new file's line numbers. Use ranges or a single line to anchor each finding; use `annot` for word-level comments on a text passage. Rank issues with `risk:low`, `risk:med` or `risk:high` cells; use tasks and tags for ownership and next steps. Quote actual project code by path and line range, never recreate it from memory. Use a sketch title for proposed code, and omit invented findings. For a supplied snippet use a plain fenced code block. For a diff, keep every hunk line and check its `@@` counts. Use `raa help brief diff` for syntax; read `raa help code` only for unresolved details.

Give each finding either a code note or a findings-table row, not both. Put issues tied to a source line in its note. Reserve a table for issues or checks not already in the notes.

Close with a brief recommended fix or next step when the evidence supports one, without repeating earlier findings. If the fix depends on missing facts, name the check instead of inventing a remedy.
