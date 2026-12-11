---
title: Git merge vs. git rebase
subtitle: What happens to the commits?
cols: 3
---

**Merge preserves the existing commits and joins their histories. Rebase replays your commits on a new base, giving them new IDs.**

## Before either command

You’re on `feature`. Both branches have moved past their common commit, A. Arrows run from parent to child.

```flow LR
A -> B | main
A -> C -> D | feature
```

## Merge: join the branches

```bash
git merge main
```

```flow LR
A -> B | main
A -> C -> D
B -> *M | feature
D -> M
```

Git adds M with two parents: D and B. A, B, C, and D keep their IDs. If `feature` is already an ancestor of `main`, Git can fast-forward instead: it moves the branch pointer without creating M.

## Rebase: replay the work

```bash
git rebase main
```

```flow LR
A -> B | main
B -> C′ -> *D′ | feature
```

Git reapplies the changes from C and D on top of B. C′ and D′ are new commits with new IDs. The old C and D are no longer in `feature`’s history. Neither command moves `main`.

## Which should you use? {span=3}

- **Shared branch:** Prefer merge. Other people can keep building on the original commits.
- **Your own branch:** Rebase if you want a straight commit history before review. Avoid rebasing commits others have based work on unless you coordinate first.
