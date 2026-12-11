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
