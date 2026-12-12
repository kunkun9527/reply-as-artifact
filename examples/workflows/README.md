# Render a report or review

These two examples use fictional data and source files. From the repository root, change to this directory and run the bundled CLI so that the relative source excerpts in the review resolve:

```sh
cd examples/workflows
node ../../skills/answer-me-with-html/scripts/am.mjs render warehouse-rollout.md -o warehouse-rollout.html --no-open
node ../../skills/answer-me-with-html/scripts/am.mjs render queue-retry-review.md -o queue-retry-review.html --no-open
```

If you installed the package globally, you can use `am` instead of `node ../../skills/answer-me-with-html/scripts/am.mjs`. Open the generated HTML files in a browser. They do not need a running server.

- [Warehouse scan rollout](warehouse-rollout.md): a six-section report with a decision up front, pilot metrics, a sortable shift table, risk levels, and a rollout checklist. Open the measurement fold for the sampling rules. Task checkboxes are for the current session, not a shared task tracker.
- [Notification retry review](queue-retry-review.md): a request-for-changes review that follows a job from the broker to the worker and ledger. The note uses the new file's line numbers, the ledger excerpt comes from a local fixture file, and the tabs give the two acceptance tests.

For syntax, see the [reference](../../docs/reference.md).
