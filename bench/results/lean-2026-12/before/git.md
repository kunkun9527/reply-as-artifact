---
title: Git merge vs. git rebase
cols: 2
---
**Merge keeps the existing commits. Rebase replays your branch's changes as new commits on a different base.**

## A Start with two branches
```flow LR
A -> B: main
A -> C
C -> D: feature
```
A is the last shared commit. The arrows point from parent to child.

## B Merge: join both lines
```flow LR
A -> B
A -> C
C -> D
B -> M
D -> M
```
On `feature`, `git merge main` creates M with parents D and B. Both lines of development stay visible, and `feature` points to M.

If your branch tip is already an ancestor of the incoming tip, Git can just move the branch pointer. This is a **fast-forward**.

## C Rebase: replay one line
```flow LR
A -> B
B -> C2
C2 -> D2
```
On `feature`, `git rebase main` replays C and D after B. Here, C2 and D2 have new commit IDs, and `feature` points to D2. The original C and D are no longer in that branch's history.

## D Which should you use?
| If you want to… | Choose |
| --- | --- |
| Integrate a shared branch without changing existing commit IDs | Merge |
| Put your own unpublished work on top of the latest base | Rebase |

Neither command moves `main` in this example. Both can hit conflicts. Avoid rebasing commits others already use unless you coordinate the rewrite.
