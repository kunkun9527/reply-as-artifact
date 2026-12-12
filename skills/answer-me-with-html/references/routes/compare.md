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

Use a status table for several dimensions or a can/cannot list. Use `compare` for option trade-offs; mark your recommendation and explain when the other choice wins. Use `stats` or `kv` for real numbers or context, not invented scores.

Give each decision fact one home across the whole page, including the prose and lists after a visual. Use the table for side-by-side facts. Use cards only for trade-offs the table does not already establish; skip cards if the table settles the choice. Use a flow only when different conditions lead to different actions, not to repeat a winner. State the recommendation and its exception once. A later example needs a new constraint and what it changes about the choice. Point to the table or card for the feature it relies on instead of explaining that feature again. A list of next steps should add a check or action, not rephrase an earlier conclusion.

Use `ask` only for a fork that changes your next action. Put each ask in the affected panel. Aim for 1–5 asks per page and 15 words or fewer per question (writing advice, not limits); add affected panels or split the page if necessary. The CLI requires 2–6 options per ask; mark the one you recommend with `*`. For a decision that needs a visual (layout, drawing or look), indent a `:::…` component under the option and use `cards` for a grid. Any preview component except `steps`, `html` or `svg` works. Put `steps` in its own panel; omit previews for text choices or where a picture adds nothing.

The page's Reply button copies choices and panel comments. Tell the user how many decisions are open and that the stars indicate your picks. If the host has a choice tool, call it after sending the page link. Only the questions and option labels reach that tool, not the previews.
