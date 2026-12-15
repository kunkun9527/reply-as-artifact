# From a question to a tested spec

<!-- component-syntax: spec -->
| Shape of the information | Component | Minimal syntax |
|---|---|---|
| Interview and follow-ups | `interview` | `multi Ship? \| Web \| API`, `if 1=API: text Which?`, `rank First? \| Cost \| Speed`, `rate Ease?` (1–5); one per line |
| Clickable screens | `mockup` | `# Home`, `Pay -> Done`, `# Done`, `Paid` on separate lines; also as an indented `:::mockup` preview in `ask cards` |
| Explore numbers | `what-if` | `units: 1..10 = 4` then `Cost = units * 20`; inputs first, + - * / and parentheses |
<!-- /component-syntax -->

1. Interview. Ask only what would change the design. Use a follow-up only for a relevant answer. Wait for Reply; an unanswered question is not consent.
2. Spec. Turn the answers into one page: goal, non-goals, constraints, key flow, acceptance checks and open questions. Show assumptions as assumptions. Use what-if for a real trade-off; state the units and limits.
3. Prototype. Use one mockup per design. For a visual choice nest each in its own option of `ask cards`. Indent every line of the `:::mockup` … `:::` block under the option. Ask the reader to try the main path, mark the element that needs changing and Reply. Patch that panel and repeat; discard a design that misses the goal.
4. Plan. After approval, split the chosen flow into small end-to-end tasks. List prerequisites and a test for each. Implement one slice, check it against the agreed screen and spec, then proceed.

Use `raa help brief interview mockup what-if` for reminders. Read `raa help <component>` only for unresolved details.
