---
title: Git merge vs. git rebase
subtitle: Same starting branches, different commit history
file: git-merge-vs-rebase
lang: en
cols: 2
---
Merge preserves the existing commits and joins their histories. Rebase moves your branch onto a new base by replaying its changes as new commits.

## A Where do the branches start? {span=2}

```flow LR
A -> B -> C | main
B -> D -> E | feature
```

Each arrow goes from parent to child. Both branches share commit `B`, then diverge.

## B Merge: keep the branch split

```bash
git switch feature
git merge main
```

```flow LR
A -> B -> C | main
B -> D -> E
C | main -> M | feature
E -> M | feature
```

On these diverged branches, `M` has two parents: `E` (the previous tip of `feature`) and `C` (the tip of `main`). The IDs of `C`, `D`, and `E` stay the same.

## C Rebase: replay on the new base

```bash
git switch feature
git rebase main
```

```flow LR
A -> B -> C | main -> D' -> E' | feature
```

Git reapplies the changes from `D` and `E` in order. `D'` and `E'` have new IDs because their parents changed. `D` and `E` no longer appear in `feature`’s history.

## D What changes in practice? {span=2}

| Question | Merge | Rebase |
|---|---|---|
| What does the graph show? | Where the branches split and rejoined. | A linear sequence in this example. |
| When can conflicts appear? | While combining the two branch tips. | During each replayed commit, so you may resolve conflicts more than once. |
| Which should I use? | Prefer it when others already build on your branch and need its commit IDs to stay stable. | Prefer it for your own branch when you want it to read as a sequence of changes on top of current `main`. |

```callout info A merge can also be linear
If the current tip is already an ancestor of the incoming tip, a default merge can fast-forward: Git moves the branch pointer without creating a merge commit.
```

Both commands above update `feature`, not `main`. If you need to rebase a branch others use, coordinate before replacing its published history.
