# Render a report or review

These examples use fictional data and source files. From the repository root, change to this directory and run the bundled CLI so that the relative source excerpts in the review resolve:

```sh
cd examples/workflows
node ../../skills/reply-as-artifact/scripts/raa.mjs render warehouse-rollout.md -o warehouse-rollout.html --no-open
node ../../skills/reply-as-artifact/scripts/raa.mjs render queue-retry-review.md -o queue-retry-review.html --no-open
```

If you installed the package globally, you can use `raa` instead of `node ../../skills/reply-as-artifact/scripts/raa.mjs`. Open the generated HTML files in a browser. They do not need a running server.

- [Warehouse scan rollout](warehouse-rollout.md): a six-section report with a decision up front, pilot metrics, a sortable shift table, risk levels, and a rollout checklist. Open the measurement fold for the sampling rules. Task checkboxes are for the current session, not a shared task tracker.
- [Checkout spec page](spec-checkout.en.md) ([简体中文](spec-checkout.md)): an interview with a conditional follow-up, two clickable checkout prototypes to choose between, and what-if sliders. Reply collects the answers, the chosen flow and any notes on a screen.
- [Notification retry review](queue-retry-review.md): a request-for-changes review that follows a job from the broker to the worker and ledger. The note uses the new file's line numbers, the ledger excerpt comes from a local fixture file, and the tabs give the two acceptance tests.

For syntax, see the [reference](../../docs/reference.md).
