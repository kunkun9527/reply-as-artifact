---
title: Postgres vs MySQL for a small SaaS team
template: sheet
cols: 2
lang: en
---
Choose managed Postgres for a new SaaS if the team knows both databases equally well. Choose MySQL if your team already runs it reliably or your stack depends on it.

## A What changes in practice?

| Dimension | Postgres | MySQL |
|---|---|---|
| Core app data | Transactions, foreign keys, and unique constraints protect accounts, subscriptions, and invoices. | InnoDB gives you those same building blocks. |
| Business rules | Partial unique indexes can enforce one active membership per user and workspace while keeping inactive records. | A generated column and a unique index can enforce the same rule with extra schema logic. |
| Flexible data | `jsonb` supports GIN indexes for queries across document contents. | Native JSON works well for known paths, which you can index with generated columns. |
| Operations | Plan for connection pooling if workers or serverless functions can open many connections. | Monitor connection counts here too. Existing MySQL runbooks and on-call experience are a real advantage. |

## B Why default to Postgres?

```callout ok More room for the next feature
The deciding factor is how easily the database can enforce new rules as the product grows. Keep billing and permissions in typed tables. Reserve JSON for fields that genuinely vary, such as integration metadata.
```

## C When does MySQL win?

Stay on MySQL if it already meets your needs. A migration introduces risks in schema conversion, query behavior, and cutover without necessarily improving the product.

For a new app, choose MySQL if a critical integration requires it or the team can diagnose MySQL incidents much faster.

## D What should you set up first?

1. Start with one managed primary. Skip replicas until a measured need justifies them.
2. Enable point-in-time recovery and test a restore before launch.
3. Test migrations on staging. Check how long schema changes lock busy tables.
4. Track slow queries, connection usage, and storage growth. Benchmark your own workload if performance could tip the decision.
