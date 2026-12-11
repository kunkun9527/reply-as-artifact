---
title: Postgres vs MySQL for a small SaaS team
cols: 2
---
Start with managed Postgres for a new SaaS. Choose managed MySQL instead if your team already runs it well or a required product depends on it.

## What changes for your app?

| Decision | Postgres | MySQL |
|---|---|---|
| Customer accounts and billing | Transactions and foreign keys | Transactions and foreign keys with InnoDB |
| Flexible fields | Index `jsonb` with GIN for queries such as tag containment | Index specific JSON values with generated columns or expression indexes |
| Business rules | Partial unique indexes directly express rules like one active subscription per account | Use a unique index on a generated column that returns NULL for inactive subscriptions |
| Operations | Compare managed plans for point-in-time recovery, failover, and upgrade policy | Compare the same features at the same service tier |

## Why Postgres wins for a new team

```callout ok More rules in the database
A partial unique index can prevent duplicate active subscriptions even when two requests arrive together. The app can still validate first for a better error message.
```

## What to do before launch

1. Put schema changes in versioned migrations.
2. Put the tenant ID in tenant-scoped unique constraints.
3. Restore a backup into a separate instance and check that the app works.
4. Test slow queries with realistic data before adding replicas or a cache.
