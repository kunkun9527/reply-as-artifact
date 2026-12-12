---
title: Postgres or MySQL for a small SaaS team?
lang: en
---
For a new SaaS product, I’d pick **managed Postgres**. It lets a small team enforce more business rules in the database as the product grows. If your team already runs MySQL confidently and has a tested recovery plan, I’d stay with **MySQL**.

## What changes for the team?

Assume a shared database for multiple customers, with a modern Postgres or MySQL 8.4 InnoDB deployment.

| Product need | Postgres | MySQL |
|---|---|---|
| Save an order and its line items together | One transaction can commit or roll back both writes. | InnoDB offers the same guarantee. |
| Keep each customer’s data private | Row-level security policies can restrict which rows the application role can access. | No equivalent built-in row policies. Teams typically enforce tenant scope in the application or through restricted views. |
| Allow one active subscription per customer while keeping past plans | A unique index can cover only rows where `status = 'active'`. | A unique index on a generated column can store the customer ID for active rows and `NULL` otherwise. |
| Search custom event fields | A GIN index on `jsonb` can serve containment queries across many keys. | For predictable lookups, index the values extracted from specific JSON paths. |

## Where the difference matters

Imagine a support engineer adds a CSV export outside the usual dashboard code. The query omits the customer filter.

With the policy above, Postgres can still limit the export to the signed-in customer. That protection depends on the connection using a non-owner role without bypass privileges and on setting the correct customer identity for each transaction.

With MySQL, a dashboard-only filter leaves the export exposed. Route exports through the same tenant-aware access layer and test that a second customer’s records never appear.

## What to check before committing

1. **Test the busy hour.** Run a large customer’s report alongside ordinary writes. Compare slow-end request latency on equally sized instances.
2. **Price the whole setup.** Compare managed plans with the same storage, backup retention and failover coverage.
3. **Practice recovery.** Time a test restore through data verification and application reconnection.
