---
title: Git merge vs. rebase
eyebrow: Reading commit history
cols: 3
---
**Merge** joins two lines of work and preserves the original commits. **Rebase** replays your changes on a new starting point, giving the replayed commits new IDs.

## A Before either command
```flow
B -> C -> D | main
B -> E -> F | feature
```
You're on `feature`. Both examples start here. Arrows point from parent to child.

## B git merge main
```flow
B -> C -> D | main
B -> E -> F
F -> *M | feature
D -> *M | feature
```
Because the branches diverged, Git creates **M** with two parents: F first, then D.

## C git rebase main
```flow
B -> C -> D | main -> *E′ -> *F′ | feature
```
E′ has a different parent from E. Parent IDs are part of a commit's identity, so even an unchanged patch gets a new ID.

## D Which history should you keep? {span=2}
| Situation | Choose | Why |
|---|---|---|
| A teammate has built on F | Merge | Their work still shares F with yours. |
| Only you use the branch and want a straight line of commits | Rebase | Reviewers can read your changes in order from the tip of main. |

If the two branches change separate files, both commands can produce identical files despite their different histories.

## E When does merge skip M?
If `feature` still points at B, Git can move it straight to D. This is a **fast-forward**. Use `git merge --no-ff main` if you want a merge commit in that case.
