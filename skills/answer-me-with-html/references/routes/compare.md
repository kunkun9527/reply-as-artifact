# Compare options and make a decision

<!-- component-syntax: compare -->
| Shape of the information | Component | Minimal syntax |
|---|---|---|
| Compare options | `compare` | `* Recommended title`, then `+ pro`, `- con`, `~ note` |
| Multi-dimension comparison, can / cannot list | Markdown table | write ok / no / warn in the status column |
| What connects to what, architecture, decision branches | `flow [LR]` | `A -> B: label`, `A --> C` dashed, `A -> B & C` fan-out, `A <-> B` two-way, `Name \| subtitle` second line (a subtitle with `:` or `&` goes in brackets: `[Cache \| TTL: 60 s]`), `{decision?}` `(start)` `[(database)]`, `*emphasis`, `group name: A, B`, no node IDs: `{OK?}`, not `B{OK?}` |
| A decision the user must make before you go on | `ask [multi] [cards]` | question line, then `* suggested option \| note`, `- other option`; an option may take an indented `:::flow` … `:::` preview, drawn as the card canvas |
| Key numbers | `stats` | `*14 \| PRs merged \| +3`; 1–6 rows |
| Metadata / title block | `kv [cols=2]` | `key: value`, `* wide cell: value` |
<!-- /component-syntax -->

Use a status table for several dimensions or a can/cannot list. Use `compare` for option trade-offs; mark your recommendation and explain when the other choice wins. Use `stats` or `kv` for real numbers or context, not invented scores.

Add a short `flow` when the reader needs to follow a decision path: show which condition sends them to each option. Keep the table for side-by-side facts; keep the cards for trade-offs. Skip the diagram if it only restates those facts.

Use `ask` only for a fork that changes your next action. Put each ask in the affected panel. Aim for 1–5 asks per page and 15 words or fewer per question (writing advice, not limits); add affected panels or split the page if necessary. The CLI requires 2–6 options per ask; mark the one you recommend with `*`. For a decision that needs a visual (layout, drawing or look), indent a `:::…` component under the option and use `cards` for a grid. Any preview component except `steps`, `html` or `svg` works. Put `steps` in its own panel; omit previews for text choices or where a picture adds nothing.

The page's Reply button copies choices and panel comments. Tell the user how many decisions are open and that the stars indicate your picks. If the host has a choice tool, call it after sending the page link. Only the questions and option labels reach that tool, not the previews.
