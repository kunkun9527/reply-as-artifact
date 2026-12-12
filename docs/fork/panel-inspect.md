# Read and edit one panel

Use the existing page after a reader asks for a change. Start with the outline; read only the panel you need to edit.

```sh
raa inspect report.html
raa inspect report.html --panel B > old-panel.md
raa patch report.html --panel B --from updated-panel.md --no-open
```

Inspect reads the original Markdown that the renderer stored in the HTML, not the rendered prose or DOM. The outline lists up to 32 panel IDs and titles; long titles are shortened. An ID followed by `*` was assigned by the parser and can move if you insert or remove panels. A written ID, such as `B` in `## B Results`, stays when you rename the panel. With the full title or ID, you can also select a panel beyond the outline limit.

Panel mode writes just the original heading and the Markdown through the line before the next panel, including fences and whitespace. It accepts the same selector as patch: the ID, an unambiguous title, or both. If a title is ambiguous, use the ID. Inspect does not render, open a browser, or change the page. A page without embedded Markdown cannot be inspected.

To compare input size for a one-panel edit, render the same draft once. Count the full embedded Markdown for the existing read-all workflow; then count the outline and extracted panel together for the focused workflow, using the same tokenizer. This comparison excludes instructions and output, and does not measure first-page generation or billing.
