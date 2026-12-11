---
title: Postgres vs MySQL for a small SaaS team
lang: en
cols: 2
file: v2-b3-database
---

## A Which would I choose? {span=2}

```callout ok Choose managed PostgreSQL for a new app
If neither database has a head start, pick PostgreSQL. It gives a small team room for stricter data rules and more varied queries without adding a second datastore.
```

## B What changes in practice?

| Need | PostgreSQL | MySQL with InnoDB |
| --- | --- | --- |
| Core app data | Transactions, foreign keys and unique constraints suit accounts, billing and permissions. | The same tools cover those core needs. |
| Conditional uniqueness | A partial unique index can allow only one active subscription per tenant. | A generated column and a unique index can enforce the same rule. |
| Flexible fields | JSONB supports GIN indexes for containment queries on metadata. | JSON supports indexes on extracted values, such as a known metadata field. |
| In-app reporting | Supports joins, common table expressions and window functions. | Modern MySQL supports those features too. Simple reporting does not decide the choice. |

## C When would I choose MySQL?

Pick managed MySQL if the team already knows how to run, diagnose and restore it, or if a key dependency requires it. Keep a healthy MySQL app on MySQL unless a specific limitation justifies migration.

## D What should we set up first? {span=2}

1. Start with one managed primary. Confirm that the plan offers point-in-time recovery.
2. Practice restoring a backup to a separate instance before launch.
3. Check tenant-scoped queries with `EXPLAIN` and cap app connections with a pool.
4. If scale or cost could change the decision, test representative traffic on comparable plans. Compare tail latency and monthly cost.
