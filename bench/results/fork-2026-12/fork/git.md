---
title: Git merge vs. git rebase
subtitle: Two ways to combine work, two different histories
lang: en
template: sheet
cols: 2
---
Merge keeps existing commits and joins the two lines of work. Rebase replays commits on a new base, giving the replayed commits new IDs.

## A Start with two branches
Both branches started at commit A. Then `main` gained B, while `feature` gained C and D. In these diagrams, arrows run from parent to child.

```flow LR
A -> [B | main]
A -> C
C -> [D | feature]
```

## B Merge feature into main
```bash
git switch main
git merge feature
```

```flow LR
A -> B
A -> C
C -> [D | feature]
B -> [M | main]
[D | feature] -> [M | main]
```

M is a new commit with two parents: B and D. B, C, and D keep their IDs. The graph records where the branches joined.

## C Rebase feature onto main
```bash
git switch feature
git rebase main
```

```flow LR
A -> [B | main]
[B | main] -> C′
C′ -> [D′ | feature]
```

Git reapplies C and D to create C′ and D′. The old commits are no longer on `feature`; Git does not edit them in place.

Rebase moves `feature`, not `main`. To bring `main` up to date, switch to it and run `git merge --ff-only feature`. With `main` still at B, Git moves it to D′ without making a merge commit.

## D Which should you use?
| Situation | Choice | Why |
| --- | --- | --- |
| Others already use the branch | Merge | They can pull without reconciling rewritten commits. |
| You own the branch and want a straight history | Rebase | Your commits follow the latest base in order. |

A regular merge can also fast-forward when the current tip is already an ancestor of the other tip. That moves the branch pointer without creating a merge commit.
