# Report and review layouts

Add one line to a draft's front matter to change a page's layout without rewriting its content:

```yaml
layout: report
```

`layout: report` brings focus to the first stats panel and the first chart panel. Put the metrics and the primary chart near the top of the draft if readers need them first. The renderer keeps the original reading and tab order; it never invents a summary, moves a later chart ahead of its explanation, or copies a result from the body.

`layout: review` gives a diff and its inline review notes more room. On a wide screen it also puts a dedicated code/diff panel next to the immediately following prose panel. It leaves inline review blocks together and mixed-media panels full width. A small screen and print use one column and keep every observation in the same order. No script or extra dependency drives the layout.

A preset implies `template: doc` if the draft omits its template. An explicit sheet, explorer or video template conflicts with it. Drafts without `layout:` keep their previous rendering. Themes and light/dark still work.

## Try the same draft both ways

From the repository root, with the bundled CLI:

```sh
node skills/answer-me-with-html/scripts/am.mjs render examples/workflows/warehouse-rollout.md --no-open -o /tmp/report-default.html
sed '/^template: doc$/a\
layout: report' examples/workflows/warehouse-rollout.md > /tmp/report-layout.md
node skills/answer-me-with-html/scripts/am.mjs render /tmp/report-layout.md --no-open -o /tmp/report-layout.html
```

Both pages use the same measurements and prose. The report view changes visual hierarchy. For a review, make a copy of `examples/workflows/queue-retry-review.md` in the same folder so its code references still resolve, add `layout: review`, and render the copy. To place a standalone code panel next to prose, put the two adjacent in that order.
