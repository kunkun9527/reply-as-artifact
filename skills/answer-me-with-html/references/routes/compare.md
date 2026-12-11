# Compare options and make a decision

<!-- component-syntax: compare -->
| Shape of the information | Component | Minimal syntax |
|---|---|---|
| Compare options | `compare` | `* Recommended title`, then `+ pro`, `- con`, `~ note` |
| Multi-dimension comparison, can / cannot list | Markdown table | write ok / no / warn in the status column |
| A decision the user must make before you go on | `ask [multi] [cards]` | question line, then `* suggested option \| note`, `- other option`; an option may take an indented `:::flow` … `:::` preview, drawn as the card canvas |
| Key numbers | `stats` | `*14 \| PRs merged \| +3`; 1–6 rows |
| Metadata / title block | `kv [cols=2]` | `key: value`, `* wide cell: value` |
<!-- /component-syntax -->
