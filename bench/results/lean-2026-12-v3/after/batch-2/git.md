---
title: Git merge vs. Git rebase
subtitle: Same starting commits, different ancestry
template: doc
lang: en
---
Merge keeps existing commits and joins their histories. Rebase replays your branch’s changes on a new base, replacing the commits it replays with new ones.

## A Start with two branches
Both branches started at `A`. Each then gained commits. Arrows point from parent to child.

```flow LR
A -> B | main
A -> C -> D | feature
```

## B Merge: keep both lines of history

```bash
git switch feature
git merge main
```

```flow LR
A -> B | main
A -> C -> D
D -> *M | feature
B -> M
```

Git creates `M` because the branches diverged. Its two parents are `D` and `B`. The IDs of `B`, `C`, and `D` stay the same. If the current branch is already an ancestor of the incoming branch, Git can fast-forward instead: it moves the pointer without creating a commit.

## C Rebase: replay the feature commits

```bash
git switch feature
git rebase main
```

```flow LR
A -> B | main
B -> *C' -> *D' | feature
```

Git applies the changes from `C` and `D` on top of `B`, in order. `C'` has `B` as its parent, and `D'` has `C'` as its parent. Both get new IDs even if their patches are unchanged. The old commits are not edited in place; they are no longer ancestors of `feature`. Neither command moves `main` in this example.

## D Choose based on who uses the branch
- **Merge a shared branch** to preserve the commits others already have.
- **Rebase your own branch** when you want a straight history before review. If others already use it, coordinate before rewriting it. If you need to update its remote after an agreed rebase, use `git push --force-with-lease` rather than a plain force push.

Either operation can hit conflicts. A merge resolves them for the combined result; a rebase can stop at each replayed commit. To back out while the operation is in progress, use `git merge --abort` or `git rebase --abort`.
