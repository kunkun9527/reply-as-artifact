---
title: Postgres or MySQL for a small SaaS team?
lang: en
---
For a new product with no in-house preference, **choose managed Postgres**. It lets a small team put more of the product’s rules in one place, even as new features add ways to write data.

## Where the choice matters
Both engines support transactions, foreign keys and unique constraints. Either can keep a customer’s subscription and invoice in sync. The differences show up in less routine work.

| Product requirement | Postgres | MySQL with InnoDB |
|---|---|---|
| Keep one active subscription per account, plus its history | Create a unique index on account ID only for active rows. | Create a generated column that returns the account ID for active rows and NULL otherwise. Make it unique. |
| Keep tenants separate in shared tables | Row-level security can enforce tenant policies for a non-owner application role without bypass privileges. | Enforce tenant filters in the data access layer or restrict access through views. There’s no equivalent native row policy. |
| Search custom fields that vary by customer | A GIN index on JSONB can serve containment queries across many keys. | Index generated columns or expressions for the paths you query often. This works well when the keys are predictable. |

## When I’d pick MySQL instead
If your team already operates MySQL confidently and the product mainly uses standard relational tables, stay with it. With few people on call, knowing how to recover a bad migration beats a feature you might never use.

## Before you commit
Performance depends on your queries and hosting plan. Test the busiest dashboard against a realistic mix of small and large tenants. Compare tail latency at the same monthly cost, then time a restore from backup. A plan that misses your recovery target is a poor bargain.
