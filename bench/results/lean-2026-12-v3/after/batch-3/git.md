---
title: Git merge vs. git rebase
cols: 3
---
**Merge keeps existing commits and joins the branches. Rebase creates new commits by replaying your changes on a new base.**

## Before either command

You're on `feature`. Both branches have moved past their common commit, A. Arrows point from parent to child.

```flow LR
A -> [B | main]
A -> C -> [D | feature]
```

## Merge: keep both lines

Run `git merge main` on `feature`. Git creates M with two parents, D and B. The existing commits keep their IDs.

```flow LR
A -> [B | main] -> [M | feature]
A -> C -> D -> M
```

## Rebase: replay on main

Run `git rebase main` on `feature`. Git replays C and D on top of B. C′ and D′ have new IDs; C and D are no longer in `feature`'s history.

```flow LR
A -> [B | main] -> C′ -> [D′ | feature]
```

## Which should you use? {span=3}

- **Merge a shared branch** when others may already be building on its commits. Merge preserves their ancestry and records where the histories joined.
- **Rebase your private branch** when you want a straight line of commits. Coordinate first if others depend on the branch; publishing a rewritten branch usually needs a force push.
- **No divergence?** If `feature` is behind `main`, a normal merge can fast-forward: Git moves the branch pointer without creating a merge commit.
