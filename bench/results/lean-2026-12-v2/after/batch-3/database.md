---
title: Postgres or MySQL for a small SaaS team?
subtitle: A practical choice for a new product
lang: en
template: doc
file: v2-a3-database
---

Choose **managed Postgres** for a new SaaS if your team knows both engines about equally well. Choose **managed MySQL with InnoDB** if your team already operates it confidently and your product has no concrete need for a Postgres feature.

## A What would change the choice?

| Decision factor | Postgres | MySQL with InnoDB |
|---|---|---|
| Core SaaS data | Transactions, foreign keys and unique constraints cover users, accounts and billing records. | The same core tools cover those needs. Routine CRUD is not a reason to switch. |
| Rules in the database | Partial unique indexes express rules like “a slug is unique among active projects in each tenant.” | No partial unique indexes. That rule needs a different design, such as a generated column with a unique index. |
| Flexible fields | JSONB supports GIN indexes for queries such as JSON containment. | Native JSON supports indexing selected values via functional indexes or generated columns. |
| Operational fit | A good default if your hosting and team support it equally well. | A better fit if your team already has tested restore, migration and incident procedures for it. |

## B When is MySQL the better call?

Pick MySQL if you're extending a product that already runs on it, or if your team already knows how to recover it under pressure. Don't migrate a healthy MySQL database for features you might never use. Revisit the call if a real requirement needs awkward workarounds or an important query fails your latency target on representative data.

## C What should the team verify before launch?

1. Pick a managed plan and confirm point-in-time recovery, retention, and the cost of the plan that provides them.
2. Put tenant boundaries in database constraints where appropriate. Use tenant-scoped uniqueness for identifiers that can repeat across accounts.
3. Rehearse a production-sized migration and restore a backup into a separate instance. Record how long recovery takes.
4. Test your busiest queries with realistic tenant sizes and concurrent requests. Choose indexes from the query plans, not generic engine benchmarks.
