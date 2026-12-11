---
title: Git merge vs. git rebase
subtitle: Same starting branches, different commit history
lang: en
cols: 2
---
**Merge joins two histories without changing existing commits. Rebase replays your branch's commits on a new base, giving the replayed commits new IDs.**

## A Start with two branches {span=2}
Both examples start on `feature`. The arrows go from parent to child, and the letters stand for commit IDs.

```flow LR
A -> B | main
A -> C -> D | feature
```

## B Merge preserves the split
`git merge main` creates merge commit `M` on `feature`. It has two parents, `D` and `B`, so the graph records where the branches joined.

```flow LR
A -> B | main
A -> C -> D
D -> *M | feature
B -> M
```

If the current branch tip is already an ancestor of the incoming tip, Git can fast-forward instead: it moves the branch pointer without creating a commit.

## C Rebase makes a straight line
`git rebase main` reapplies the changes from `C` and then `D` on top of `B`. The old commits are not edited. The `feature` pointer now reaches the new commits instead.

```flow LR
A -> B | main -> *C′ -> *D′ | feature
```

## D Choose based on who uses the branch {span=2}
- **Shared branch:** Prefer merge. Others can build on the same commit IDs without having to reconcile rewritten history.
- **Your own branch:** Rebase when you want a linear history before sharing. If a conflict occurs, a merge resolves it in the combined result, while a rebase can stop at each conflicting commit.
