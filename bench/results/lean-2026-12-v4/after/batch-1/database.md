---
title: Postgres vs. MySQL for a small SaaS team
cols: 2
---

Both engines can run a small SaaS. Pick based on what your team needs to enforce in the database and what it can reliably operate.

## A Which should you start with? {span=2}

```compare
* PostgreSQL | Greenfield default
+ Built-in row-level security can enforce tenant rules in the database. Use a non-owner application role and test that it cannot read or write across tenants.
+ Partial unique indexes can enforce rules such as one active subscription per customer while allowing any number of canceled subscriptions.
~ JSONB with a GIN index can support queries on flexible attributes. Keep core relationships in ordinary columns.
MySQL | When familiarity wins
+ Choose MySQL with InnoDB if your team already knows how to run and restore it or depends on tooling that targets it, and your requirements fit.
+ InnoDB supports transactions, foreign keys, and ordinary unique indexes for standard account and billing workflows.
- MySQL has no native row-level security policies. Enforce tenant access in the application or through a restricted database interface.
```

## B Would switching pay off?

If you already run MySQL reliably, don't migrate for feature breadth alone. First show that a specific requirement is hard to implement or maintain. Weigh that cost against changes to queries, migrations, and the cutover plan.

## C What should you verify before launch?

1. Check that your managed plan supports point-in-time recovery. Restore to a separate instance and time the recovery.
2. Load representative tenant data. Check query plans and latency for your busiest reads and writes.
3. Run the same isolation tests for both engines: try to read, update, and delete another tenant's records using the production application role.
