---
title: Postgres or MySQL for a small SaaS team?
subtitle: A new product with shared tables, workspace accounts and subscription billing
cols: 2
---
**Choose managed Postgres** if the team knows both databases equally well. It lets a small team enforce more business rules in one place. **Choose managed MySQL** if your team already runs it confidently and has tested tenant isolation and recovery procedures.

## Where the engineering work goes {span=2}
| Product requirement | Postgres | MySQL with InnoDB |
|---|---|---|
| Save an invoice and its line items together | A transaction commits or rolls back both writes. | The same transaction pattern works here. |
| Keep each workspace's data private | Row-level security can restrict reads and writes for the app role. The app must supply a trusted workspace ID. | Enforce workspace filters in a shared data access layer. Restrict direct table access if you rely on views. |
| Allow one active subscription per workspace | Use a unique index on the workspace ID only for active rows. | Generate a column with the workspace ID for active rows and NULL otherwise. Add a unique index on that column. |
| Search customer-defined fields | A GIN index on JSONB supports containment searches across many keys. | Index frequently queried JSON paths with generated columns or functional indexes. |

## What could go wrong?
A background export might use broader permissions than a web request. In Postgres, table owners normally bypass row policies.

Give the export worker a non-owner role without bypass privileges. Run an export for workspace A with a recognizable test record in workspace B. Check that the record stays out of the file.

## What to verify before committing
- Race two subscription signups for one workspace. Confirm that only one succeeds.
- Restore a backup into a separate instance. Time the recovery against your downtime limit.
- Compare provider quotes with the same storage, backup retention and failover settings.
