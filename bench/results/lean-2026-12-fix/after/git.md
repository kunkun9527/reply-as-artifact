---
title: Git merge vs. rebase
template: doc
lang: en
---
**Merge keeps the original commits and joins the branches. Rebase replays your branch's changes on a new base, giving the replayed commits new IDs.**

## A Where did the branches split?

The arrows run from parent to child. Both branches start at commit A, then advance on their own.

```flow LR
A -> B -> C | main
A -> D -> E | feature
```

## B What does merge keep?

On `feature`, run `git merge main`. Since the branches diverged, Git creates M with two parents: E and C. The `feature` tip moves to M. The original commits and their IDs stay the same.

```flow LR
A -> B -> C | main -> M | feature
A -> D -> E -> M
```

If `feature` is already an ancestor of `main`, a default merge can fast-forward instead: Git just moves the branch tip and adds no commit.

## C What does rebase replace?

Start from the original split. On `feature`, run `git rebase main`. Git applies the changes from D and E in order on top of C, assuming neither change is skipped.

```flow LR
A -> B -> C | main -> D′ -> E′ | feature
```

The new parents give D′ and E′ different IDs. D and E are no longer in `feature`'s history, but other refs or the reflog may still retain them. In both examples, `main` stays at C.

## D Which should you use?

| Question | Merge | Rebase |
|---|---|---|
| What does history show? | A join that records both lines of work | A straight line from the new base |
| When do conflicts appear? | When Git combines the branch tips | At each replayed commit that conflicts |
| What if others use the branch? | Keeps the commits they already have | Rewrites the branch they depend on |

```callout info Practical default
Merge updates into a branch others build on. Rebase your own feature branch when you want a linear history before review.
```
