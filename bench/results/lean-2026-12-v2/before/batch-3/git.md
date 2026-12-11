---
title: Git merge vs. git rebase
subtitle: Same starting branches, different commit history
template: sheet
cols: 2
---
Merge joins two histories without changing existing commits. Rebase replays commits on a new base, giving the replayed commits new IDs.

## A Where the branches start

```flow LR
A -> B -> C | main
A -> D -> E | feature
```

Arrows go from parent to child. Both branches start at A, but each has commits the other lacks.

## B Merge joins both lines

```flow LR
A -> B -> C -> M | feature
A -> D -> E -> M
```

From `feature`, run `git merge main`. M has two parents, E and C. The existing commit IDs stay the same, and `main` still points to C.

## C Rebase moves one line

```flow LR
A -> B -> C | main
C -> D' -> E' | feature
```

From `feature`, run `git rebase main` instead. Git applies the changes from D and E in order on top of C. D′ and E′ replace D and E in the history of `feature`. The old commits can still exist, but `feature` no longer leads to them.

## D Which should you use?

| Question | Merge | Rebase |
|---|---|---|
| What does history show? | Both lines and where they joined | One line in this example |
| What if there are conflicts? | Resolve them for the merge | Resolve them at each replayed commit that conflicts |
| Which is safer for a shared branch? | Merge preserves the commits others may use | Rebase your own work before others build on it |

If the current branch is already an ancestor of the incoming tip, a default merge can fast-forward. It moves the branch pointer without creating a merge commit.
