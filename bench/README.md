# Benchmark: HTML written directly vs a Markdown draft

The October 2026 sections archive an earlier benchmark; they are not a measurement of the current project or its API pricing. The December experiments and their checked-in artifacts are below.

Same question, same model, one page each. Each cell in the October setup tables is the median of three recorded runs. The two setups differ in how much context they load.

Numbers come straight from `claude -p --output-format json`: `modelUsage.outputTokens`, `duration_ms` and `total_cost_usd`.

## What the model writes (fixed)

The October corpus has nine hand-written HTML pages and nine Markdown drafts from the plain-setup runs below. The original pages and drafts are not bundled here. The recorded model-token counts are archived in [corpus/tokens.json](corpus/tokens.json); `node bench/corpus.mjs` recalculates the summary from that file. [count-tokens.mjs](count-tokens.mjs) documents the original counting method.

| | Hand-written HTML | Markdown draft |
| :--- | ---: | ---: |
| Tokens on average | 4,893 | **612** (8.0× fewer) |
| SVG diagrams | 47% | written by the CLI |
| CSS | 15% | written by the CLI |
| HTML tags | 17% | written by the CLI |
| Text | 21% | the draft |

The corpus and its counts do not change, so these numbers do not change. Counting twice gave the same count for every file. The runs below also include tool calls and the closing reply, and they vary from run to run and with the Claude Code version.

## Plain setup (2026-10-07)

Claude Code with project settings only, no MCP servers, and the skill version under test installed in the work folder (`BENCH_LEAN=1`). Each turn reads about 25,000 tokens of context here.

| Topic | Output tokens | Time | Cost per answer |
| :--- | :--- | :--- | :--- |
| TCP handshake & teardown | 5,399 → **1,120** (4.8×) | 32 s → **13 s** (2.4×) | $0.098 → $0.079 |
| Redis vs Memcached | 4,536 → **979** (4.6×) | 29 s → **12 s** (2.5×) | $0.086 → $0.077 |
| git merge vs rebase | 4,861 → **922** (5.3×) | 31 s → **11 s** (2.8×) | $0.090 → $0.076 |
| **Average** | 4,932 → **1,007** (4.9×) | 31 s → **12 s** (2.6×) | $0.091 → **$0.077** (15% less) |

The skill was cheaper in all 9 paired runs ($0.075 to $0.097 against $0.084 to $0.103). Raw rows are in [results/lean/results.json](results/lean/results.json). The generated pages stay out of git; run the script to get them.

An earlier run on 2026-10-05, with a longer `SKILL.md`, measured 5,341 → 870 output tokens and $0.092 → $0.067. Run-to-run and version-to-version changes are this large, so read the ratios as rough sizes.

## Loaded setup (2026-10-07)

The historical loaded setup used Claude Code with many plugins, rules and skills, and the skill installed as a plugin (0.4.13). Each turn reads about 86,000 tokens of context here.

| Topic | Output tokens | Time | Cost per answer |
| :--- | :--- | :--- | :--- |
| TCP handshake & teardown | 8,194 → **1,149** (7.1×) | 52 s → **14 s** (3.6×) | $0.165 → $0.119 |
| Redis vs Memcached | 8,146 → **1,031** (7.9×) | 54 s → **14 s** (3.8×) | $0.194 → $0.147 |
| git merge vs rebase | 6,627 → **1,031** (6.4×) | 45 s → **14 s** (3.1×) | $0.301 → $0.147 |
| **Average** | 7,656 → **1,070** (7.2×) | 50 s → **14 s** (3.5×) | $0.220 → **$0.138** (37% less) |

The skill was cheaper in 8 of 9 paired runs. Raw rows are in [results/results.json](results/results.json).

Cost in this setup depends mostly on the prompt cache. In 7 of the 18 runs (4 plain, 3 skill) the cache missed, and the whole context was written again: those runs cost $0.28 to $0.54. With a warm cache the plain answer cost $0.159 on average and the skill $0.127. An earlier run on 2026-10-02 measured the skill about 20% more expensive in this setup. It did not record cache tokens, so we cannot tell how many of its runs missed the cache.

## What the numbers mean

- **Output tokens and time drop a lot.** The model writes a short Markdown draft. The CLI writes the CSS, the layout and every SVG coordinate.
- **Cost drops less than output tokens.** Output is only part of the bill, see [where the cost goes](#where-the-cost-goes). The speed-up holds in every setup.
- **The pages differ.** Asking for HTML directly gives a longer article with more prose. The skill gives a compact page, usually one or two screens. See [docs/images/plain-vs-skill.png](../docs/images/plain-vs-skill.png).

## Where the cost goes

`total_cost_usd` fits these prices exactly (every row to $0.0001): output $10 per million tokens, cache read $0.20, cache write $4 in the plain setup and $2.50 in the loaded setup (the two setups keep the cache for different times). Split by these prices, the average plain-setup answer costs:

| | Ask for HTML directly | Answer me with HTML | Difference |
| :--- | ---: | ---: | ---: |
| Output | 5,097 tokens · $0.051 (55%) | 1,123 tokens · $0.011 | −$0.040 |
| Cache write | 7,919 tokens · $0.032 | 12,361 tokens · $0.049 | +$0.018 |
| Cache read | 49,627 tokens · $0.010 | 95,456 tokens · $0.019 | +$0.009 |
| Other input | 960 tokens · $0.001 | 954 tokens · $0.001 | 0 |
| **Total** | **$0.093** | **$0.081** | **−14%** |

These are averages of all 9 runs, so they differ a little from the medians above.

- **Output is 55% of the plain answer.** If the skill wrote zero output tokens, it could still save at most 55%.
- **Cache write goes up.** The plain run writes its own HTML back into the cache when the next turn reads it. The skill run writes its instructions (`SKILL.md`, about 4,000 tokens) instead, and that is bigger. In one session the instructions stay in the cache, so later pages should not pay this again. We have not measured this.
- **Cache read goes up.** The skill run has 4 turns instead of 2, and each turn reads the context again. Cache read is cheap, so this adds about a cent here.
- **A shorter `SKILL.md` costs less.** Moving the settings and video instructions into files the agent reads only when needed cut the skill's cost from $0.083 to $0.077 in the plain setup. The pages stayed the same kind: 3 to 6 panels, the same components, no writing warnings.

## Explainer videos

The same historical loaded setup, one topic (the TCP handshake), no voice. The plain prompt asks for a self-contained, self-playing 3Blue1Brown-style page with title and diagram scenes, step-by-step captions, play/pause and a progress bar. The skill prompt asks for `am video` with the 3b1b theme and `--voice off`. Claude Sonnet 5.5, 2026-10-05.

| Run | Plain: tokens / time | `am video`: tokens / time |
| :--- | :--- | :--- |
| 1 | 27,839 / 202 s | 1,564 / 16 s |
| 2 | 27,375 / 199 s | 1,567 / 19 s |
| 3 | 34,402 / 270 s | n/a |
| **Median** | **27,839 / 202 s** | **1,566 / 17 s** |

- Run 3 comes from an earlier run of the same script; the rest of that run hit a rate limit, so only this row is kept. The `am video` side has two runs.
- Output tokens and time: 17.8× fewer and 11.8× faster.
- We do not report cost for videos: it varied too much between runs of the same setup.
- All pages were opened in Chrome. The three hand-written pages autoplay with scenes, captions and a progress bar. The `am video` pages also have camera focus and scene morphs, which the prompt for the plain pages did not ask for.
- Five runs on one topic are a rough size, not a precise ratio.

Reproduce: `BENCH_LEAN=1 node bench/run.mjs sonnet bench/results/lean 3` for the plain setup, and `BENCH_KIND=video BENCH_TOPICS=tcp node bench/run.mjs sonnet bench/results/video 2`. Raw rows are in [results/video/results.json](results/video/results.json). The generated pages stay out of git.

## Run it yourself

You need Claude Code and this skill installed.

```bash
node bench/run.mjs sonnet bench/results 3          # 3 topics × 2 ways × 3 runs, in your own setup
BENCH_LEAN=1 node bench/run.mjs sonnet /tmp/b 3     # a small context: project settings only, no MCP servers
BENCH_TOPICS=tcp node bench/run.mjs sonnet /tmp/b 1  # one topic, one run
```

Your own setup decides how much context every turn re-reads, so it also decides the cost. Each row records `inputTokens`, `cacheWriteTokens` and `cacheReadTokens` next to the output tokens, so you can see where the cost comes from.

Each run happens in a fresh temp folder. The "direct" runs may only use the Write tool; the "skill" runs may use the skill and Bash.

---

# 基准测试：手写 HTML 与 Markdown 草稿

同一个问题、同一个模型，各出一页。每格是 3 次运行的中位数（Claude Sonnet 5.5，2026-10-07）。上表即结果。

- **历史语料：** 2026 年 10 月实验用了 9 页手写 HTML 和 9 份 Markdown 草稿。本仓库保留原始计数，不包含这些旧页面和草稿。用 `node bench/corpus.mjs` 从 [corpus/tokens.json](corpus/tokens.json) 重算汇总；手写 HTML 平均 4,893 个 token，稿件平均 612 个。这不是对当前版本或当前计费的测试。
- **输出 token 和耗时大幅下降：** 模型只写简短的 Markdown 稿件，CSS、版面和所有 SVG 坐标都由 CLI 生成。
- **普通环境**（`BENCH_LEAN=1`，每轮读约 2.5 万个 token 的上下文）：输出 token 4,932 → 1,007（少 4.9 倍），耗时 31 秒 → 12 秒（快 2.6 倍），花费 $0.091 → $0.077（便宜 15%），9 次配对里 skill 每次都更便宜。
- **加载很重的环境**（历史 Claude Code 配置，每轮读约 8.6 万个 token）：输出 token 7,656 → 1,070（少 7.2 倍），耗时 50 秒 → 14 秒（快 3.5 倍），花费 $0.220 → $0.138（便宜 37%），9 次里 8 次更便宜。这里花费主要看缓存：18 次里有 7 次缓存没命中，整段上下文被重新写入，单次花费 $0.28–0.54。2026-10-02 那次测到 skill 贵约 20%，但那次没有记录缓存数据，无法判断有几次没命中。
- **花费降得比 token 少：** 按 $10/百万（输出）、$4 或 $2.5/百万（缓存写）、$0.2/百万（缓存读）拆开，直接写 HTML 时输出只占花费的 55%，所以即使 skill 一个输出 token 都不写，最多也只能省 55%。skill 多出的花费主要是缓存写：它要载入约 4,000 token 的 `SKILL.md`。把设置和视频的说明拆到按需读取的文件后，普通环境下 skill 的花费从 $0.083 降到 $0.077，页面质量不变。
- **页面风格不同：** 直接要 HTML 得到的是更长、文字更多的长文；用 skill 得到的是一到两屏的紧凑页面。

**解释视频：** 同样的方法，一个题目（TCP 握手），不配音。手写要求是一个自包含、自动播放的 3Blue1Brown 风格页面，含标题与图表场景、逐步字幕、播放/暂停和进度条；skill 一侧用 `am video`，3b1b 主题，`--voice off`。Claude Sonnet 5.5，2026-10-05。

- 输出 token 中位数 27,839 → 1,566（少 17.8 倍），耗时 202 秒 → 17 秒（快 11.8 倍）。
- 手写 3 次、`am video` 2 次。第 3 次手写来自同一脚本的更早一次运行，那次其余的运行遇到限流，只保留了这一行。
- 视频不报花费：同一种方式在不同次之间波动太大。
- 所有页面都在 Chrome 里打开检查过：3 个手写页面会自动播放，有分场景、字幕和进度条。`am video` 的页面还有镜头聚焦和场景间的变形，这是手写提示里没要求的。
- 一个题目、5 次运行，只能看大概量级，不是精确倍数。

复现：普通环境用 `BENCH_LEAN=1 node bench/run.mjs sonnet bench/results/lean 3`（原始数据在 [results/lean/results.json](results/lean/results.json)）；视频用 `BENCH_KIND=video BENCH_TOPICS=tcp node bench/run.mjs sonnet bench/results/video 2`。原始数据在 [results/video/results.json](results/video/results.json)，生成的页面不入库。

复现方法见上方 "Run it yourself"。

## Fork vs upstream (2026-12)

OpenAI Dot generated one answer to each of five questions in each group. Each of the 15 drafting sessions started with a fresh context and saw one question and its assigned directions. Plain wrote self-contained HTML with inline CSS and SVG when useful, without a skill. Upstream read the skill at `735ae1a`; fork read the skill at `e5c5d79`. No session read an extra reference file or another sample.

Counted UTF-8 bytes and `o200k_base` tokens with Python `tiktoken 0.14.0`. This is not Claude's tokenizer. The counts compare relative source size, not model input, hidden reasoning, cache usage, or billing. Runtime usage was not available.

| Topic | Plain HTML tokens / bytes | Upstream draft tokens / bytes | Fork draft tokens / bytes | Fork vs upstream, tokens |
| --- | ---: | ---: | ---: | ---: |
| TCP connection | 2,098 / 7,001 | 477 / 2,140 | 410 / 1,822 | -14.05% |
| Redis vs Memcached | 1,752 / 6,844 | 500 / 2,361 | 501 / 2,430 | +0.20% |
| Git merge vs rebase | 1,508 / 5,255 | 519 / 1,991 | 453 / 1,705 | -12.72% |
| Postgres vs MySQL | 1,573 / 6,061 | 371 / 1,724 | 440 / 2,118 | +18.60% |
| JavaScript retry review | 835 / 3,434 | 379 / 1,728 | 377 / 1,717 | -0.53% |
| **Mean** | 1,553.2 / 5,719.0 | 449.2 / 1,988.8 | 436.2 / 1,958.4 | **-2.89%** |

| Input files per session | Upstream tokens / bytes | Fork tokens / bytes |
| --- | ---: | ---: |
| `SKILL.md` | 7,604 / 30,522 | 7,778 / 31,078 |
| References actually read | 0 / 0 | 0 / 0 |

Fork drafts use **2.89% fewer tokens** and **1.53% fewer bytes** than upstream in the mean. Upstream and fork use 71.08% and 71.92% fewer tokens than plain HTML, and 65.22% and 65.76% fewer bytes. The cache draft costs 1 more token in fork; the database draft costs 69 more.

The draft format leaves HTML, CSS and SVG expansion to the renderer. Fork writes 13.0 fewer output tokens per question than upstream, but its guide costs 174 more tokens to read. Guide plus source output is 8,214.2 tokens in fork versus 8,053.2 in upstream, or 2.00% more in these fresh sessions. None of the fork writers selected stats, tabs, fold, compare, review, or task checklists. These samples do not isolate those components' cost.

From each pinned checkout, `node skills/answer-me-with-html/scripts/am.mjs render DRAFT --no-open -o PAGE` rendered its drafts with zero errors. The fork Git draft needed one wording edit in response to a renderer lint warning; all ten final renders had zero warnings. Headless Chrome opened all five plain pages. [Drafts and per-file counts](results/fork-2026-12/) record the final measured source, not generated HTML.

## Lean skill (2026-12)

Ten fresh OpenAI Dot sessions drafted these pages: one session per question per version. Before uses `a033408`; after uses the split skill and CLI on `dot/lean-skill`. Each session saw its own question and guide, not other drafts. After writers chose which routes and help to read. All drafts ran through their own bundled CLI with `--no-open`.

Python `tiktoken 0.14.0` counted UTF-8 text with `o200k_base`, not Claude’s tokenizer. The input column counts every instruction file and help output the session read, once per artifact. The raw results also count the question and render feedback; neither count measures model context, caching or billing. Output counts the final Markdown. Count each fenced component and structured Markdown type once per draft; panel and lead text do not count.

| Topic | Before input / draft | After input / draft | After reading beyond core | First render before → after | Component kinds before → after |
| --- | ---: | ---: | --- | --- | ---: |
| TCP connection | 7,778 / 393 | 4,453 / 418 | explain; help sequence, state | pass → pass | 1 → 1 |
| Redis vs Memcached | 7,778 / 442 | 3,793 / 400 | compare; help compare | pass → pass | 3 → 2 |
| Git merge vs rebase | 7,778 / 342 | 5,018 / 440 | explain, compare; help flow | pass → pass | 2 → 2 |
| Postgres vs MySQL | 7,778 / 297 | 3,793 / 393 | compare; help compare | pass → pass | 3 → 3 |
| JavaScript retry review | 7,778 / 431 | 4,568 / 363 | review; help code, review | fail → pass | 5 → 3 |
| **Mean** | **7,778.0 / 381.0** | **4,325.0 / 402.8** | | **4/5 → 5/5** | |

| Acceptance target | Result |
| --- | --- |
| Input falls at least 40% | Met: -44.39% (-43.20% counting question and render feedback) |
| Draft output rises no more than 5% | Missed: +5.72% |
| First-render success does not drop | Met: 4/5 to 5/5; 6 vs 5 total renders |
| No topic loses component kinds | Missed: Redis vs Memcached, JavaScript retry review |

| Guide | o200k_base tokens | UTF-8 bytes |
| --- | ---: | ---: |
| `SKILL.md` | 3,138 | 12,902 |
| `references/routes/explain.md` | 613 | 2,278 |
| `references/routes/compare.md` | 463 | 1,874 |
| `references/routes/review.md` | 359 | 1,409 |
| `references/routes/report.md` | 430 | 1,584 |
| `references/routes/plan.md` | 661 | 2,517 |
| `references/codebase.md` | 1,069 | 4,390 |
| `references/reply.md` | 268 | 1,178 |

The split saves instruction reading; the one baseline render retry came from an unsupported review severity. Cache and retry use fewer component types after the split, not necessarily less useful content. Compare those tasks at fixed content and with more samples before deciding whether to add component guidance.

[Final drafts and detailed counts](results/lean-2026-12/) include both versions, the files and help each session read, and the results of each first render.

## Lean skill v2 (2026-12)

Five fixed questions, three independent samples per question and version. Before reuses the original lean and fork drafts, then adds one closed-book batch from `a033408`. The two historic skill files have the same SHA-256 as the new before batch. After uses three new closed-book batches from the two narrow guide edits on top of `7414b4c`. The sessions read only the skill and the references and CLI help they selected. Report, plan and codebase routes were not tested.

Python `tiktoken 0.14.0` counts `o200k_base` tokens, not Claude tokens or billing. Input counts instructions and read help once per artifact. Output counts the final Markdown. One render warning still counts as success when the CLI writes the page. The rubric checks structure, answer completeness and repetition; component counts are descriptive.

Stage 1: 373.5 after against 408.6 before (-8.59%). It stayed below the 15% stop threshold, so both third batches ran. No session was excluded.

| Topic | Before trials | Before median (range) | After trials | After median (range) |
| --- | ---: | ---: | ---: | ---: |
| TCP connection | 393 / 410 / 423 | 410 (393 to 423) | 360 / 479 / 399 | 399 (360 to 479) |
| Redis vs Memcached | 442 / 501 / 491 | 491 (442 to 501) | 443 / 380 / 572 | 443 (380 to 572) |
| Git merge vs rebase | 342 / 453 / 395 | 395 (342 to 453) | 348 / 339 / 536 | 348 (339 to 536) |
| Postgres vs MySQL | 297 / 440 / 390 | 390 (297 to 440) | 396 / 377 / 465 | 396 (377 to 465) |
| JavaScript retry review | 431 / 377 / 407 | 407 (377 to 431) | 305 / 308 / 496 | 308 (305 to 496) |
| **Mean of the five medians** | | **418.6** | | **378.8** |

All-sample mean draft size: 412.8 before and 413.5 after. The after batch means were 370.4, 376.6, and 493.6; the median gate does not imply every batch was shorter. The before batch means were 381.0, 436.2, and 421.2. Batch 3 changed +10.55% against batch 1 and -3.44% against batch 2 (+3.08% against the combined mean). The output gate is unchanged if the historical two-batch comparator is used.

| Acceptance | Result |
| --- | --- |
| Mean input falls at least 40% | Met: 7831.6 to 3883.9 (-50.41%) |
| Mean of question medians grows at most 10% | Met: -9.51% |
| First-render rate does not drop | Met: 14/15 to 15/15; 17 to 15 total renders |
| Content rubric | Structure 14→15/15 and complete 15→15/15. Repetition remains: 11→11/15 without overlap. |
| Snapshot | 540 comparisons against `7414b4c`, zero page changes |

[Drafts, component observations, and per-sample rubric notes](results/lean-2026-12-v2/) preserve both reused batches and every new result. This small study does not establish general output quality or cost.

## Lean skill v3 (2026-12)

Keep the three historical before batches from v2. After uses fifteen new closed-book sessions, with three independent drafts for each of the same five questions. Each session read the assigned skill, its chosen references and the help it requested. Each draft ran through the matching bundled CLI with `--no-open`. The input count includes each read guide or help artifact once. Python `tiktoken 0.14.0` uses `o200k_base`, not Claude tokens or billing. Report, plan and codebase routes were not tested.

Stage 1: 406.6 against 408.6 (-0.49%). The increase stayed below 15%, so the third after batch ran. No session was excluded.

| Topic | Before trials | Before median (range) | After trials | After median (range) |
| --- | ---: | ---: | ---: | ---: |
| TCP connection | 393 / 410 / 423 | 410 (393 to 423) | 389 / 371 / 392 | 389 (371 to 392) |
| Redis vs Memcached | 442 / 501 / 491 | 491 (442 to 501) | 423 / 520 / 426 | 426 (423 to 520) |
| Git merge vs rebase | 342 / 453 / 395 | 395 (342 to 453) | 373 / 495 / 340 | 373 (340 to 495) |
| Postgres vs MySQL | 297 / 440 / 390 | 390 (297 to 440) | 429 / 396 / 302 | 396 (302 to 429) |
| JavaScript retry review | 431 / 377 / 407 | 407 (377 to 431) | 332 / 338 / 325 | 332 (325 to 338) |
| **Mean of the five medians** | | **418.6** | | **383.2** |

All-sample mean draft size: 412.8 before and 390.1 after. The requested 421.2 reference is the third before batch, not the mean of the fifteen historical drafts. Against 421.2, the new all-sample mean changes -7.39%. Neither arithmetic mean is a gate.

| Acceptance | Result |
| --- | --- |
| Input falls at least 40% from 7,778 | Met: 4448.1 (-42.81%) |
| Draft median mean grows no more than 10% from 418.6 | Met: -8.46% |
| First render does not regress | Met: 14/15 to 15/15. Two after renders report a style warning but write the page. |
| Content rubric, all drafts | Structure 15/15; completeness 15/15; no repetition 14/15 |
| Guide budgets | Met: 3167 core tokens; all route guides below 1,200; 336 description characters |
| Snapshot | Met: 540 comparisons against `2cfb4c6`, zero page changes |

The primary repetition review passed 10/15; the independent blind review passed 14/15. The four disagreements concern prose that explains or points to a visual: the final review uses the blind judgement because the original criterion concerns repeated takeaways across components. Both reviews reject batch 3 Redis vs Memcached: its table and separate use-case list both explain that Redis updates one field or ranking without rewriting the whole cached value.

[The drafts, paired judgements, disagreements and exact excerpts](results/lean-2026-12-v3/) preserve all results.

## Lean skill v4 (2026-12)

Keep the three historical before batches from v2. After uses fifteen new closed-book sessions, with three independent drafts for each of the same five questions. Each session read the assigned skill, its chosen references and the help it requested. Each draft ran through the matching bundled CLI with `--no-open`. The input count includes each read guide or help artifact once. Python `tiktoken 0.14.0` uses `o200k_base`, not Claude tokens or billing. Report, plan and codebase routes were not tested.

Stage 1: 383.3 against 408.6 (-6.19%). The change stayed below the 15% stop threshold, so the third after batch ran. No session was excluded.

| Topic | Before trials | Before median (range) | After trials | After median (range) |
| --- | ---: | ---: | ---: | ---: |
| TCP connection | 393 / 410 / 423 | 410 (393 to 423) | 376 / 460 / 387 | 387 (376 to 460) |
| Redis vs Memcached | 442 / 501 / 491 | 491 (442 to 501) | 486 / 395 / 437 | 437 (395 to 486) |
| Git merge vs rebase | 342 / 453 / 395 | 395 (342 to 453) | 369 / 451 / 446 | 446 (369 to 451) |
| Postgres vs MySQL | 297 / 440 / 390 | 390 (297 to 440) | 368 / 333 / 360 | 360 (333 to 368) |
| JavaScript retry review | 431 / 377 / 407 | 407 (377 to 431) | 277 / 318 / 382 | 318 (277 to 382) |
| **Mean of the five medians** | | **418.6** | | **389.6** |

All-sample mean draft size: 412.8 before and 389.7 after (-5.60%). The arithmetic mean is not a gate. Use the original, first successful database draft for batch 1. Its author re-rendered after a style warning; the results retain both rounds and identify the one-line revision.

| Acceptance | Result |
| --- | --- |
| Input falls at least 40% from 7,778 | Met: 4269.0 (-45.11%) |
| Draft median mean grows no more than 10% from 418.6 | Met: -6.93% |
| First render does not regress | Met: 14/15 to 15/15; 17 to 16 total renders. Warnings that still write a page count as successful renders. |
| Content rubric, all drafts | Structure 15/15; completeness 15/15; no repetition 10/15 |
| Guide budgets | Met: 3167 core tokens; all route guides below 1,200; 336 description characters |
| Snapshot | Met: 540 comparisons against `c30a758`, zero page changes |

The primary repetition review passed 11/15; the independent blind review passed 4/15. After resolving 11 disagreements using the exact evidence and the same rubric, the final result is 10/15. The five repeats cover storage mechanics (cache batch 1), restart recovery (cache batch 2), tenant isolation testing (database batch 1), timing a restore (database batch 2), and conditional uniqueness (database batch 3). The comparison edit improves the boundary in the guide but does not eliminate repetition in these samples.

[The drafts, paired judgements, disagreements and exact excerpts](results/lean-2026-12-v4/) preserve all results.

## Artifact workflow: scoped reads (2026-12)

Run `npm run build`, install `js-tiktoken` outside the repository, and pass its absolute ESM entry path to `node bench/artifact-workflow.mjs`. This counts actual CLI output and source text with `o200k_base`, not Claude billing. No model was called.

| Operation | Baseline | Scoped read | Difference |
| --- | ---: | ---: | ---: |
| Syntax lookup, five matched pairs of components | 4,065 | 611 | −85.0% |
| Edit TCP panel B | 368 | 94 | −74.5% |
| Edit warehouse-report panel D | 803 | 166 | −79.3% |
| Edit queue-review panel C | 559 | 118 | −78.9% |
| **Three panel reads combined** | **1,730** | **378** | **−78.2%** |

The help baseline is the existing full help per component. Brief help replaces it when a syntax reminder is enough. The edit baseline is reading the full embedded Markdown, not the generated HTML. The scoped edit includes both the outline and the selected Markdown. These comparisons do not measure whole-session input, draft output, cache usage, or first-pass quality.

## On-demand skill reads (2026-12)

**Version 1.1 cut mean instruction reads by 65.49%, from 3,800.8 to 1,311.6 tokens per page.** Mean draft size grew by 11.25%. The Git draft accounted for 200 of the 222 extra tokens across all five pages.

Astra answered the same five prompts with the 1.0 guide (`f52309c`), trial A and the final 1.1 guide (B). Each answer used a fresh session with no access to other drafts. We used the same renderer to isolate the instructions. Each column reports one sample per question, not a median.

We counted the full `SKILL.md`, all references the agent opened, including recovery instructions, and the CLI help it read. Drafts include only the final Markdown. The `o200k_base` counts exclude the prompt, renderer feedback, generated HTML and host context. They measure text, not API charges or cache hits.

| Task | Read 1.0 | Read A | Read B | Draft 1.0 | Draft A | Draft B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| TCP connection | 3874 | 2159 | 1208 | 459 | 476 | 463 |
| Redis vs Memcached | 3804 | 1888 | 1786 | 357 | 361 | 327 |
| Git merge vs rebase | 3874 | 1295 | 1148 | 374 | 563 | 574 |
| Postgres vs MySQL | 3804 | 2639 | 1193 | 401 | 473 | 372 |
| JavaScript retry review | 3648 | 2645 | 1223 | 383 | 415 | 460 |
| **Mean** | **3800.8** | **2125.2** | **1311.6** | **394.8** | **457.6** | **439.2** |

**Why we ran B.** Trial A cut the core from 3,211 to 1,295 tokens but missed the 2,000-token mean read target. The retry review read 913 tokens of full code help. TCP and the database comparison opened the troubleshooting guide. For TCP, we reconstructed the earlier 804-token guide from its original setup paragraph because the capture did not survive. The database session read the later 751-token file. We kept all five samples.

B puts basic output and warning handling in the core and asks for brief syntax before full help. We reran all five prompts. The core now fits in **1,148 tokens** against a 1,300-token limit. Git needed nothing else. The retry review added just 75 tokens for `raa help brief review code`.

**Rendering and review.** All three groups wrote **5/5** pages on the first attempt. A warning counts as a written page. There were 5, 6 and 8 renders respectively: both trials corrected one sentence-length warning in the database answer. B also refined Git alignment and retry wording after successful renders. One blind Astra reviewer found that all ten 1.0 and B drafts matched the requested structure, covered the question, gave accurate answers and avoided repeated takeaways. The B cache recommendation needs one qualification: choosing Redis alone does not prevent concurrent cache misses from overloading the database. The draft explains request coalescing at the end. Five prompts and one reviewer do not establish general quality or typical draft length.

**Release check.** The 1.1 renderer wrote all 15 saved drafts. All 540 snapshots changed only in their version labels. After normalizing version strings, all 540 matched.

**Other workflows.** Four separate prompt pairs completed their target operation on the first attempt. Instruction reads fell from 4,373 to 3,255 for a repository tour, 4,528 to 2,465 for a silent video, 3,872 to 1,148 for a one-panel edit and 4,034 to 1,971 for a settings change. These tasks sit outside the five-page mean. The repository tour and video still need specialist guides.

[Inspect the prompts, reads and validation results](results/reading-budget-2026-12/results.json) or compare the [1.0](results/reading-budget-2026-12/before/), [trial A](results/reading-budget-2026-12/trial/) and [B](results/reading-budget-2026-12/after/) drafts. To run the four fixed CLI checks without a model, execute `node bench/results/reading-budget-2026-12/edge.mjs .` from the repository root.

## Video renderer and encoder timing

[Paired results and raw measurements / 三轮对照及原始数据](results/interactive-video-2026-12/README.md)

On one machine, install dependencies in the base and candidate checkouts. Set `RAA_CHROME` to the local Chrome or Chromium executable if autodetection fails. Use Node 22+ and ffmpeg. The output folder must be new.

```sh
node bench/video-perf.mjs /path/to/before /path/to/after /path/to/new-results
```

The four existing sample drafts run in AB, BA and AB order with captions only. `raw.json` records each arm and `summary.json` gives medians for HTML rendering, MP4 encoding and WebM encoding, plus page bytes and frame counts. The benchmark starts each export in a new headless player and measures it separately from HTML rendering; it does not measure TTS or command startup. The optional FPS argument defaults to 30; for a shorter diagnostic, pass e.g. `12 examples/video-tcp.en.md`. This edits only the player data of the temporary HTML used for benchmark exports, keeps 1920×1080 and the full timeline, and does not change the measured page size or production output. Do not compare results measured at different FPS. Set `RAA_PERF_MODES=` for HTML only. For best comparisons, close other encoders or tests before starting.

**视频渲染与编码测速：** 在同一台机器的两个检出目录分别安装依赖，使用 Node 22+、Chrome/Chromium 和 ffmpeg，按上面的命令运行（输出目录必须不存在）。四个现有示例各跑 AB、BA、AB 三轮，无配音；原始数据在 `raw.json`，中位数、页体积、帧数见 `summary.json`。可选参数 `12 examples/video-tcp.en.md` 仅修改临时测速页的帧率，不改 1920×1080、原始页体积、完整时间轴或生产默认值。不要跨帧率比较速度；尽量避免并行的编码和测试。

## Interactive spec: fixed-path replay / 固定路径复测

This is a paired measurement of instruction size, **not** another agent trial. With
the December B read lists held fixed, the two built CLIs render the same five
hash-checked drafts and run the four CLI probes. Counts use js-tiktoken 1.0.21,
`o200k_base`; they don't estimate billing, new draft quality, or how often
agents choose a guide. The earlier tables above describe historical releases.

| Input | Base a6973f4 | With interactive pages |
| --- | ---: | ---: |
| Core skill | 1,148 | 1,141 |
| TCP, cache, Git, database, retry | 1,208 / 1,786 / 1,148 / 1,193 / 1,223 | 1,201 / 1,779 / 1,141 / 1,186 / 1,216 |
| Mean instruction read | 1,311.6 | 1,304.6 |
| Mean archived draft | 439.2 | 439.2 |
| Tour, video, edit, settings | 3,255 / 2,465 / 1,148 / 1,971 | 3,248 / 2,401 / 1,141 / 1,964 |
| Five syntax pairs, full / brief | 4,065 / 611 | 4,065 / 611 |
| Three edits, full / scoped | 1,730 / 378 | 1,730 / 378 |

The optional spec route costs 411 tokens. A single `raa help brief mockup interview what-if`
returns 162 tokens, versus 59 + 99 + 86 = 244 tokens for three full help calls.
Neither extra read is part of the five-page mean.

From the candidate root, after `npm ci` and `npm run build` in **both** checkouts:

```sh
before=/path/to/baseline
deps=$(mktemp -d)
npm install --prefix "$deps" js-tiktoken@1.0.21
enc="$deps/node_modules/js-tiktoken/dist/index.js"
node bench/reading-replay.mjs "$enc" "$before" .
node "$before/bench/artifact-workflow.mjs" "$enc"
node bench/artifact-workflow.mjs "$enc"
```

复用上方 12 月 B 组的读取路径和草稿。两个版本均实际读取文件、调用帮助、渲染 5 份归档草稿并执行 4 项边界操作。核心指引从 1,148 降到 1,141，五条固定路径平均从 1,311.6 降到 1,304.6。三种新组件合查简明帮助为 162，分查完整帮助共 244；仅按需读的规格指南为 411。这不是新一轮盲测，不代表真实账单，也不能说明模型选择路径或草稿质量有变化。

## Skill reorganization: fixed-path replay / 技能重排复测

The core skill now follows the order of the work (reading map, decide, run, draft, render, reply), and each optional guide states when to read it. Same method and commands as the replay above: fixed December B read lists, the same hash-checked drafts and CLI probes, js-tiktoken 1.0.21, `o200k_base`. Only instruction files changed; drafts, probe results, help output and the spec reads are identical.

| Input | Base 66987ee | Reorganized skill |
| --- | ---: | ---: |
| Core skill | 1,141 | 1,208 |
| TCP, cache, Git, database, retry | 1,201 / 1,779 / 1,141 / 1,186 / 1,216 | 1,268 / 1,846 / 1,208 / 1,253 / 1,283 |
| Mean instruction read | 1,304.6 | 1,371.6 |
| Mean archived draft | 439.2 | 439.2 |
| Tour, video, edit, settings | 3,248 / 2,401 / 1,141 / 1,964 | 3,302 / 2,459 / 1,208 / 2,034 |

Every path pays the 67 extra core tokens for the reading map and the plainer steps. The codebase and video guides lost 13 and 9 tokens of section-number pointers; the settings guide gained 3. The core stays under the 1,300-token limit.

核心指引改为按工作顺序排列（阅读地图、判断、运行、起草、渲染、回复），每份选读文档开头写明何时读。方法和命令同上：固定 12 月 B 组读取路径、同一批哈希校验过的草稿和 CLI 探针；只改了说明文件，草稿、探针结果、帮助输出和规格路线读数都不变。核心从 1,141 增到 1,208 Token，五条固定路径平均从 1,304.6 增到 1,371.6。多出的 67 Token 换来阅读地图和更清楚的步骤；代码库与视频指南去掉章节号指针后各少 13 和 9，设置指南多 3。核心仍低于 1,300 的上限。
