---
title: Git merge vs. Git rebase
subtitle: How each command changes commit history
cols: 2
---
**Merge** keeps existing commits and, if branches have diverged, joins them with a merge commit. **Rebase** creates new versions of your branch’s commits on top of another branch.

## A Before either command {span=2}
Both branches started at commit A. Then each got new commits. The arrows point from parent to child.

```flow LR
A -> B | main
A -> C -> D | feature
```

## B Merge into feature
While on `feature`, run `git merge main`. Git creates M with two parents, D and B. No existing commit IDs change. The `main` branch still points to B.

```flow LR
A -> B | main
A -> C -> D
B -> *M | feature
D -> M
```

If `feature` has no unique commits and is an ancestor of `main`, Git normally moves `feature` forward without creating M. This is a **fast-forward**.

## C Rebase feature onto main
While on `feature`, run `git rebase main`. Git reapplies the changes from C, then D. The new commits C′ and D′ have new IDs. The `main` branch still points to B.

```flow LR
A -> B | main
B -> C′ -> *D′ | feature
```

C and D are no longer part of `feature`’s history. They can still exist if another branch points to them.

## D Which should you use? {span=2}
| What matters | Merge | Rebase |
|---|---|---|
| Branch structure | Records where branches came together | Gives this example a straight line |
| Conflicts | Resolve conflicts for the merge as a whole | Resolve conflicts as each commit is reapplied |
| Work others use | Keeps shared commit IDs intact | Can disrupt work based on the old IDs |

**Rule of thumb:** Merge if others have based work on your branch. Rebase your own branch when you want a linear history.
