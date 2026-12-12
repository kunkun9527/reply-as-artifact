---
title: From Markdown to artifact
subtitle: A short tour of Reply as Artifact
lang: en
---
> Give the answer a page of its own.

## Write the substance
```flow LR
Question -> Draft: Choose what to show
Draft -> Renderer: Send Markdown
Renderer -> Artifact: Lay out the page
```
> Begin with a question and the facts that answer it.
> Write a short [Draft] in Markdown, not a page of markup.
> The [Renderer] produces a standalone HTML artifact.

## Turn data into a picture
```chart bar
Week 1 | 2
Week 2 | 5
Week 3 | 8
```
> Enter the values as rows.
> The chart makes the change visible at a glance.
> Open the finished HTML in a browser, even offline.
