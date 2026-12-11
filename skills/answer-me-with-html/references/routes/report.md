# Report data and progress

<!-- component-syntax: report -->
| Shape of the information | Component | Minimal syntax |
|---|---|---|
| Key numbers | `stats` | `*14 \| PRs merged \| +3`; 1–6 rows |
| Numbers to compare across items (bars), over time (a line) or as shares of a whole (a pie) | `chart bar [horizontal] \| line \| pie [unit=ms]` | optional `\| p50 \| p95` line that names the series, then `label \| 12 \| 40`, `*` highlights a row; pie takes one number per row |
| Values and limits | `limits` | `label \| 13 / 20 \| unit`, limit only: `label \| max 20` |
| Sort or filter a table | table options | After the table: `{table sort}`, `{table filter}`, or `{table sort filter}` |
| Tasks, labels and risk | Markdown | `- [ ] Task \| Owner \| Due`, `[[Ready]]`, `risk:high` in a cell |
| History / phases | `timeline [v]` | `time \| title \| description`, `*` highlights |
<!-- /component-syntax -->
