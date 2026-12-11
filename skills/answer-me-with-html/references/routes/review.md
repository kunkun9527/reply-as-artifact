# Review code or diagnose a problem

<!-- component-syntax: review -->
| Shape of the information | Component | Minimal syntax |
|---|---|---|
| Code that exists in the project | code block that quotes the file | ```` ```ts src=path/to/file.ts lines=18-30 hl=22 ```` and an empty block |
| A change to code | diff block | ```` ```diff file=path/to/file.ts ```` and the unified diff inside |
| Comment on code | `review` | right after code or diff: `12-13 blocking: Fix race` |
| What connects to what, architecture, decision branches | `flow [LR]` | `A -> B: label`, `A --> C` dashed, `A -> B & C` fan-out, `A <-> B` two-way, `Name \| subtitle` second line (a subtitle with `:` or `&` goes in brackets: `[Cache \| TTL: 60 s]`), `{decision?}` `(start)` `[(database)]`, `*emphasis`, `group name: A, B`, no node IDs: `{OK?}`, not `B{OK?}` |
| Word-by-word comments on one sentence | `annot` | `# heading \| right note`, `[span]{note}`, `[wrong word]{!red note}`, `> footnote` |
| Tasks, labels and risk | Markdown | `- [ ] Task \| Owner \| Due`, `[[Ready]]`, `risk:high` in a cell |
<!-- /component-syntax -->

Lead with the finding or diagnosis and separate evidence from inference. Put `review` directly after code or diff in the same panel. Use `blocking`, `nit`, `nice` or `question`; for a diff use the new file's line numbers. Use ranges or a single line to anchor each finding; use `annot` for word-level comments on a text passage. Rank issues with `risk:low`, `risk:med` or `risk:high` cells; use tasks and tags for ownership and next steps. Quote actual project code by path and line range, never recreate it from memory. Use a sketch title for proposed code, and omit invented findings. For code conventions and diff hunk rules, use the core and `am help code`.

Use a short `flow` to trace control paths, branches or failure order when the sequence explains a finding. Use a findings table when the reader needs to scan issues and effects side by side; keep line-specific evidence in the code notes.

Close with a distinct recommendation or next step. If the evidence supports a change, say what to change first and how to verify it. A `callout` makes that takeaway easy to find. If a fix depends on missing evidence, name the check instead of inventing a remedy. Do not add a diagram or callout that only repeats a finding.
