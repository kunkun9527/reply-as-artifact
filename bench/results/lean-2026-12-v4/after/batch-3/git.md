---
title: Git merge vs. git rebase
subtitle: What happens to commit history
file: git-merge-vs-rebase
lang: en
cols: 2
---
**Merge** joins two histories without changing existing commits. **Rebase** replays a branch’s commits on a new base, giving the replayed commits new IDs.

## A Where do both branches start? {span=2}

```flow LR
A -> B -> C | main
A -> D -> E | feature
```

Both branches started at `A` and then gained their own commits. Arrows go from parent to child. Branch names label the commits they currently point to.

## B Merge: Keep both lines of history

```bash
git switch feature
git merge main
```

```flow LR
A -> B -> C | main
A -> D -> E
C -> *M | feature
E -> M
```

Because the branches diverged, Git creates `M` with two parents: `E` and `C`. The original commits keep their IDs. Only `feature` moves.

## C Rebase: Replay on top of main

```bash
git switch feature
git rebase main
```

```flow LR
A -> B -> C | main
C -> D′ -> *E′ | feature
```

Git reapplies the changes from `D` and `E` in order. The new parent chain gives `D′` and `E′` new IDs. The old commits are no longer in `feature`’s history. `main` stays at `C`.

## D Which should I use? {span=2}

- **Merge** when others have based work on your branch or you want to preserve where the branches joined.
- **Rebase** when your branch is private and you want a straight line of commits. If you need to rebase a shared branch, coordinate first: updating the remote branch usually requires a force push.
- **Fast-forward exception:** If the current branch tip is already an ancestor of the incoming tip, a default merge just moves the branch pointer forward. It creates no merge commit.
