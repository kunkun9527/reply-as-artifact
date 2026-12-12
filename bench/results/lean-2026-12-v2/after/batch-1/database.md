---
title: Postgres vs MySQL for a small SaaS team
file: v2-a1-database
lang: en
cols: 2
---

**Choose managed Postgres for a new SaaS if your team knows both equally well.** Choose managed MySQL if your team already runs it confidently and your app has no clear need for a Postgres feature.

## A What tips the choice? {span=2}

```compare
* Postgres | Greenfield default
+ Partial indexes can target active records without indexing archived ones.
+ Indexed JSONB lets you query flexible fields alongside relational data.
- Postgres-specific SQL can make a later move to another database harder.
MySQL | Familiar stack
+ Keep the migrations, dashboards and incident playbooks your team already knows.
+ InnoDB supports transactions and foreign keys for core SaaS data.
- MySQL lacks Postgres-style partial indexes. Indexing a subset can require a different design.
```

## B What matters for a SaaS?

| Need | Postgres | MySQL |
|---|---|---|
| Accounts and billing | Transactions and foreign keys | Transactions and foreign keys with InnoDB |
| In-app reports | Joins, common table expressions and window functions | Joins, common table expressions and window functions |
| Flexible settings | JSONB with GIN indexes for supported queries | Native JSON with indexes on extracted values |
| Speed on your workload | Test your slowest queries with realistic tenant sizes | Run the same test before assuming a speed advantage |

## C How should you start?

1. Use one managed primary. Add replicas only when measurements justify them.
2. Check that your plan supports point-in-time recovery, then rehearse a restore.
3. Give each tenant-scoped table a tenant key. Enforce tenant isolation and test cross-tenant access.
4. Run migrations against production-sized staging data before deploying changes that could lock busy tables.
