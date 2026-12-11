---
template: doc
lang: en
title: Git merge vs. git rebase
subtitle: Same starting branches, different commit histories
---

**Merge** joins two histories without changing existing commits. **Rebase** replays commits on a new base, usually giving them new commit IDs.

## A Start with two diverged branches

Both branches started at A. Now `main` points to B, and `feature` points to D. The arrows run from parent to child.

```flow LR
A -> B: main tip
A -> C -> D: feature tip
```

## B Merge: keep both lines of history

From `main`, run `git merge feature`.

```flow LR
A -> B -> M
A -> C -> D -> M
```

Git creates M with two parents: B and D. It moves `main` to M and leaves `feature` at D. The original commit IDs stay the same, and the graph shows where the branches joined.

If `main` had no commits of its own after A, Git could fast-forward it to D without creating M.

## C Rebase: replay one branch on top of the other

From `feature`, run `git rebase main`.

```flow LR
A -> B -> C2 -> D2
A --> C -> D
```

Git reapplies the changes from C and D as C2 and D2. C2 has a different parent from C, so it has a different ID. D2 also has a new ID because it follows C2.

`feature` now points to D2. The dashed link shows the old line, which is no longer part of `feature`'s history. `main` stays at B until you integrate the feature. If `main` is still at B, `git merge --ff-only feature` from `main` moves it to D2 without a merge commit.

## D Choose based on who uses the branch

| Situation | What to choose |
| --- | --- |
| Others have based work on your branch | Merge to preserve the commits they depend on. |
| Your branch is private and you want a straight line | Rebase before you merge it. |
| You want the graph to show where a feature joined | Keep a merge commit. Use `--no-ff` to create one even when Git could fast-forward. |

Both operations can hit conflicts. A merge stops once for you to resolve the combined changes. A rebase can stop at each commit it replays.
