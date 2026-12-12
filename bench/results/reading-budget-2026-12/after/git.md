---
title: Git merge vs. rebase
lang: en
---
Merge joins two lines of work. Rebase replays your changes on a new starting point. The files can end up identical, but the commit history tells a different story.

## Start with the same two branches

Suppose you branched off at B. While you made commits D and E, a teammate added C to `main`. Read the graphs from left to right. Each letter stands for a commit ID.

```text
A──B──C     main
    ╲
     D──E   feature
```

You’re on `feature` and want to bring in C. Choose **one** of the next two commands. Neither moves `main`.

## Merge: keep the fork

```bash
git merge main
```

```text
A──B─────C     main
    ╲     ╲
     D──E──M   feature
```

The branches have diverged, so Git creates M with two parents: E first, then C. D and E keep their original IDs. A reviewer can see exactly when you brought in your teammate’s work.

If your branch were simply behind `main`, a default merge would **fast-forward** instead: Git would move the branch pointer without creating M.

## Rebase: change the starting point

```bash
git rebase main
```

```text
      main
      ↓
A──B──C──D′──E′   feature
```

Git applies D’s change on top of C, then E’s change on top of D′. Follow the parents back from E′ and you’ll find a single line through C.

Why the primes? A commit ID depends on its parent. Even with the same edits, D′ has C as its parent instead of B, so its ID changes. That changes E’s parent too. The original D and E no longer appear in `feature`’s ancestry.

## Which should you use?

| Situation | Choice | What matters |
|---|---|---|
| Teammates have based work on your commits | Merge | They can keep working from the same IDs. |
| You’re tidying a private branch before review | Rebase | Reviewers can read your changes in order against the latest base. |

If a conflict stops a merge, resolve it and stage the files, then run `git merge --continue`. During a rebase, use `git rebase --continue` instead. You may need to resolve conflicts at several commits.

## Check the result

```bash
git log --graph --oneline --decorate main feature
```

Look at the tip of `feature`. Does it lead back to two parents at once, or through your replayed commits to C?
