---
title: Postgres vs MySQL for a small SaaS team
template: doc
lang: en
---
Choose **managed Postgres** for a new SaaS. Its indexing options and built-in row-level security give you room to grow without adding another service. Choose **managed MySQL** instead if your team already operates it well and your product has no clear need for those Postgres features.

## A What differs in practice?

| Decision factor | Postgres | MySQL with InnoDB |
|---|---|---|
| Accounts, billing, and other transactional records | Transactions, foreign keys, and unique constraints | Transactions, foreign keys, and unique constraints |
| Queries on active records | A partial index can cover only rows matching a condition, such as open invoices | Use a conventional index, such as a composite index on tenant, status, and date |
| JSON fields you need to search | `jsonb` supports GIN indexes for queries such as containment | Native `JSON`; index selected fields through generated columns |
| Tenant isolation | Row-level security policies can add a database check behind app authorization | Typically enforce per-tenant access in application queries or through separate databases |

## B What should you set up first?

- Start with one managed primary, automated backups, and point-in-time recovery. Test a restore before launch.
- Scope queries by tenant. Use composite foreign keys for relationships that must stay within one tenant.
- If you enable Postgres row-level security, test with the real app role. Table owners normally bypass policies, so don't run the app as the owner.
- Budget connections across app instances and background workers. Add pooling if the total approaches the database limit.

## C What if a key query is slow?

Benchmark a representative tenant query with realistic data volumes. Don't choose an engine based on a generic throughput ranking.

```flow
[Inspect the query plan] -> {Missing a useful index?}
{Missing a useful index?} -> [Add an index and retest]: Yes
{Missing a useful index?} -> [Check locks and I/O]: No
```
