---
title: Postgres or MySQL for a small SaaS team?
template: sheet
lang: en
---
## A Which would I choose?
```callout ok Managed Postgres for a new product
Choose Postgres if your team knows both engines about equally. Choose MySQL if your team already runs it confidently or a required integration depends on it.
```

## B What changes in practice? {span=2}
| What you need | Postgres | MySQL (InnoDB) |
|---|---|---|
| Accounts, subscriptions, and invoices | Transactions, foreign keys, and unique constraints | Same core guarantees |
| One active subscription per account, without limiting past subscriptions | A partial unique index can enforce that rule directly | Model the active slot separately or use a generated column with a unique index |
| Filter on customer-defined JSON fields | `jsonb` supports GIN indexes for containment queries | Both storage and querying are native; an indexed generated column is one way to speed up a known scalar path |
| Keep production recoverable | On a managed plan, verify backup retention, restore time, and connection limits | Verify the same limits; they depend on the provider and plan |

## C What should you check before launch? {span=3}
1. Run your ORM's migrations against a staging database, including one representative schema change.
2. Test your busiest tenant queries on realistic data. Check the query plans before adding indexes.
3. Cap the total connection pool across web and worker processes.
4. Restore a backup into a fresh instance. Time the restore and verify that the app can read the recovered data.
