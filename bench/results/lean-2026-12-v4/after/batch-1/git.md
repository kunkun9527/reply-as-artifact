---
title: Git merge vs. git rebase
subtitle: What each operation does to commit history
template: doc
lang: en
---

**Merge preserves the existing commits and joins their histories. Rebase replays commits on a new base, giving the replayed commits new IDs.**

## Before: the branches have diverged

Both branches started at `A`. Arrows run from parent to child.

```flow LR
A -> B -> C | main
A -> D -> E | feature
```

## Merge: join the two histories

On `feature`, run `git merge main`. Git creates `M` with two parents, `E` and `C`. All existing IDs stay the same.

```flow LR
A -> B -> C | main
A -> D -> E
C -> *M | feature
E -> M
```

If the current branch already points to an ancestor of the incoming tip, a default merge can **fast-forward**: it moves the branch pointer without creating a merge commit.

## Rebase: replay the feature commits

On `feature`, run `git rebase main`. Git applies the changes from `D` and then `E` on top of `C`. The new commits have different parents and IDs. The original `D` and `E` are no longer in `feature`'s history.

```flow LR
A -> B -> C | main
C -> D' -> E' | feature
```

## Which should I use?

- **Merge** if others already depend on the branch or you want to preserve where the branches diverged and came back together.
- **Rebase** if the feature commits are yours to rewrite and you want a straight history. If others already use the published branch, coordinate before rewriting it.
