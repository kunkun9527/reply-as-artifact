---
title: Git merge vs. rebase
lang: en
---
Merge joins two lines of work. Rebase replays your changes on a new starting point. The files can end up identical even when the commit histories look different.

## Start with a fork

You’re on `feature`. Since the branches split at B, a teammate has added C and D to `main`. You’ve added E and F to `feature`. Try either command below from this same starting point.

```text
A──B──C──D   main
    ╲
     E──F    feature
```

Each letter stands for a commit. Read left to right. Both commands update the branch you’re on, so `main` stays at D.

## Merge: keep the fork

```sh
git merge main
```

```text
A──B──C──D      main
    ╲     ╲
     E──F──M    feature
```

M has two parents: F, where you were, and D, the tip you merged in. All earlier commit IDs stay the same. You can tell exactly when the two lines came together.

**Why a new commit here?** Neither tip is an ancestor of the other. If your branch were simply behind `main`, Git could instead move its pointer forward without creating M. That’s a fast-forward.

## Rebase: change the starting point

```sh
git rebase main
```

```text
A──B──C──D              main
          ╲
           E′──F′       feature
```

E′ applies E’s change to D instead of B. The parent is part of a commit’s identity, so E′ gets a new ID. F′ gets a new ID too, because its parent is now E′. Follow the links back from F′ and you’ll find one continuous line.

The original E and F haven’t been edited. Your branch no longer points to them, but another person’s branch might still depend on them.

## Which should you use?

| Situation | My pick | Why |
|---|---|---|
| Teammates have based work on your commits | Merge | They can keep working without reconciling two versions of your commits. |
| Your commits are private and you want a straight history | Rebase | Reviewers can read your changes in order against the latest base. |

Either operation can hit conflicts. A merge asks you to resolve the combined result once. A rebase can pause at several commits, even on the same lines.

To inspect the result, run `git log --graph --oneline --decorate main feature`. Look for the number of lines leading back from the tip of `feature`.
