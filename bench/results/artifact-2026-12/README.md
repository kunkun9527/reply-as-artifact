# Artifact benchmark: input and output, December 2026

Six matched briefs, three approaches, 18 isolated Dot subagent sessions. The four built-in formats are sheet, document, architecture explorer, and a captioned HTML video. Report and review are two additional design briefs, not different base formats. The current skill uses its own presets; answer-me-with-html uses the closest formats it supports (document for report, a two-column sheet for review). Each cell below shows **read / written** `o200k_base` tokens, one sample per pairing.

| Mode | Direct HTML | answer-me-with-html | Reply as Artifact |
| --- | ---: | ---: | ---: |
| sheet | 117 / 829 | 7,832 / 194 | 3,748 / 224 |
| doc | 92 / 1,084 | 7,696 / 629 | 3,956 / 582 |
| explorer | 101 / 1,430 | 8,284 / 538 | 4,544 / 657 |
| video | 101 / 2,541 | 10,136 / 343 | 4,599 / 359 |
| report | 124 / 1,215 | 7,728 / 212 | 5,233 / 199 |
| review | 94 / 1,161 | 10,480 / 386 | 5,050 / 376 |
| **Mean** | **104.8 / 1,376.7** | **8,692.7 / 383.7** | **4,521.7 / 399.5** |

- **Read** counts the shared task prompt for each case, the actual skill and reference reads, and all CLI help read by the author, including unsuccessful lookups. The direct group reads only the task prompt. Renderer feedback is logged separately: the mean was 54.0 tokens for answer-me-with-html and 116.0 for the current skill; the direct authors did not get a renderer response. Shared experiment instructions, API wrappers, system messages, hidden reasoning, browser checks and cache effects are excluded.
- **Written** counts the final hand-written HTML or final Markdown draft, not the HTML emitted by the renderer.
- **Versions:** answer-me-with-html `735ae1a`, current skill `25c4a43`; see [results.json](results.json) for the exact current commit, input document hashes, observed CLI outputs and per-sample counts. The same inherited default model selection was used for all sessions; exact provider billing counters were not available.
- **Validation:** 12 of 12 skill drafts rendered on the first attempt through their pinned bundles; captions-only video used `--voice off`. All six directly written HTML pages opened in Chromium at 390 px with visible content and no page-level horizontal overflow. [Spot checks](checks.json) probe key facts, not a blind quality rating. The original review describes duplicate writes without using the literal phrase “side effect.”
- **Result:** current reads **48.0% less** than answer-me-with-html and writes **4.1% more**; the sum of these two measured surfaces is **45.8% smaller**. It writes **71.0% less** than direct HTML, but the extra instructions make the measured sum **3.32×** the direct group on these short first-use tasks. These are text counts, not provider cost.

The [briefs](briefs/), [frozen outputs](samples/), and [job instructions](job-instructions.txt) preserve the inputs and accepted artifacts. For a rerun, use the matching skill at each commit, one fresh agent context per sample, and no other sources. Tokenize each observed text item separately with `o200k_base` and sum its category; byte counts and SHA-256 digests are in the results for auditing. This single trial per pairing is a comparison, not an estimate of model variation.

## Illustrative Claude Opus 5.5 API cost

[Anthropic's standard Claude Opus 5.5 rates](https://www.anthropic.com/claude-opus-5-5), checked December 12, 2026 (USD per million tokens): base input $4, output $20, five-minute cache write $5, cache read $0.20. Output costs 5× ordinary input. This is an estimate using the measured `o200k_base` text counts as a proxy; no Opus API billing or warm run was measured.

| Approach | First use, no cache | First use, with cache write | Follow-up, full hit on reusable input |
| --- | ---: | ---: | ---: |
| Direct HTML | $0.0280 | $0.0280 | $0.0280 |
| answer-me-with-html | $0.0424 | $0.0510 | $0.0098 |
| **Reply as Artifact** | $0.0261 | $0.0305 | $0.0093 |

Let **B** be the mean brief tokens (104.83 for each arm), **R** the mean measured read tokens, and **W** the mean written tokens. The three cost formulas in USD are `(4R + 20W) / 1e6`, `(4B + 5(R − B) + 20W) / 1e6`, and `(4B + 0.20(R − B) + 20W) / 1e6`. Formulas use the unrounded counts in [results.json](results.json). The direct group reads no guide or help text, so its estimated cost is the same in all three columns.

The cache scenarios assume all measured guide/reference/help text is an eligible identical prefix, with no hits on the task brief, and the same output size. [Claude prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) depends on how the host sends the prefix, minimum cache length and expiry. Reusing a conversation can avoid reading guides again as files, but content sent back to the model still incurs an input charge, discounted only on a cache hit. Actual totals also include any conversation history, system and tool text, reasoning billed by the provider, and other tokens omitted from the benchmark.
