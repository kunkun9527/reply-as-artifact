---
title: Git merge vs. git rebase
subtitle: What happens to commits and branch history
lang: en
cols: 2
---

Merge joins two histories without replacing commits. Rebase replays your branch’s changes on a new base, creating new commits in the usual diverged case.

## A Where do both operations start? {span=2}

`main` and `feature` split at commit `A`. Each arrow points from a commit to its parent.

```flow RL
C | main -> A
E | feature -> D -> A
```

## B Merge: keep the branch point

```bash
git switch feature
git merge main
```

```flow RL
*M | feature -> E -> D -> A
M -> C | main -> A
```

`M` has two parents: the old `feature` tip first, then the `main` tip. Commit IDs `D` and `E` stay the same.

If the current tip is already an ancestor of the incoming tip, Git normally **fast-forwards** the branch pointer without creating a merge commit.

## C Rebase: move the branch point

```bash
git switch feature
git rebase main
```

```flow RL
E′ | feature -> D′ -> C | main -> A
```

Git reapplies the changes from `D` and `E` in order. The new parents give `D′` and `E′` new IDs. The old commits don’t vanish immediately, but `feature` no longer points to a history that contains them.

## D Which should I use? {span=2}

- **Updating a branch others already use?** Merge. Their existing commit IDs remain valid.
- **Updating your own unpublished branch?** Rebase if you want a straight line of commits on top of `main`.
- **Hit a conflict?** Resolve and stage the files, then run `git merge --continue` or `git rebase --continue`. A rebase can stop again at a later replayed commit.

In both examples, only `feature` moves. To integrate it into `main`, switch to `main` and merge `feature`.
