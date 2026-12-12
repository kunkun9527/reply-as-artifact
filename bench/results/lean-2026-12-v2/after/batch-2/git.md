---
title: Git merge vs. git rebase
subtitle: Same starting branches, different commit history
lang: en
---

Merge keeps the original commits and joins the branches. Rebase replays your branch's changes on a new base, creating new commit IDs.

## A Where did the branches split?

`main` and `feature` share commit A. Arrows point from parent to child.

```flow LR
A -> B | main
A -> C -> D | feature
```

## B What does merge add?

`git switch main` then `git merge feature`

```flow LR
A -> B -> M | main
A -> C -> D | feature
D -> M
```

M has two parents: B and D. C and D keep their IDs. If `main` were already an ancestor of `feature`, Git could move `main` to the feature tip without creating M. That's a fast-forward.

## C What does rebase replace?

`git switch feature` then `git rebase main`

```flow LR
A -> B | main -> C′ -> D′ | feature
```

Git reapplies the changes from C and D in order. The new commits have new parents and new IDs. `main` stays at B. The original C and D are no longer in `feature`'s history.

## D Which should I use?

Merge when others already build on the branch and you want to keep its history intact. Rebase your own branch when you want a straight history. After this rebase, `git merge feature` on `main` can fast-forward if `main` is still at B.
