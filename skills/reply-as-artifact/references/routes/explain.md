# Explain a process or system

<!-- component-syntax: explain -->
| Shape of the information | Component | Minimal syntax |
|---|---|---|
| What connects to what, architecture, decision branches | `flow [LR]` | `A -> B: label`, `A --> C` dashed, `A -> B & C` fan-out, `A <-> B` two-way, `Name \| subtitle` second line (a subtitle with `:` or `&` goes in brackets: `[Cache \| TTL: 60 s]`), `{decision?}` `(start)` `[(database)]`, `*emphasis`, `group name: A, B`, no node IDs: `{OK?}`, not `B{OK?}` |
| A state machine: states and the events between them, a connection lifecycle, a protocol handshake | `state [LR]` | `[*] -> Idle`, `Idle -> Open: connect()`, `Open -> Open: retransmit` (self-transition), `Open -> [*]` |
| Messages between actors over time | `sequence [num]` | `A -> B: request`, `B --> A: response`, `note A, B: note`, `== phase ==` |
| Hierarchy / directories / taxonomy | `tree [list]` | indentation for levels, `label \| description`, `` `id` label `` |
| History / phases | `timeline [v]` | `time \| title \| description`, `*` highlights |
| Walk a reader through a diagram step by step, with an explanation per step, or link it to code lines | `steps` | in a panel with one `flow`, `state` or `tree`: `Item: explanation`; or add one code block and write `Item 12-15: note`; the item is the diagram's text, written without a colon |
<!-- /component-syntax -->

Use `sequence` for messages in time and `state` for state transitions, including a protocol lifecycle. Use `flow` for connection paths and decisions, `tree` for hierarchy, and `timeline` for phases or history. Use one `steps` block to link a diagram to its walkthrough or to existing code; it works with one `flow`, `state` or `tree` in the same panel, not a sequence. See `raa help steps`.

Let the diagram carry the order, branches or history. When another structure is useful, give it a different job, such as comparing failure cases or showing operational consequences. Do not add a table that repeats the sequence or history already visible in the diagram.

**Explorer:** Use `template: explorer` for a system with an overview and at least one lower level, or a diagram whose items each need more than one line of explanation. Readers pick a node, play its steps and open its lower level. Keep `sheet` or `doc` for short answers or a single diagram with one explanation per item. Each `##` is a level with one `flow` and one `steps`; `### <item>` adds item details. A node named for another level's title opens that level. Run `raa help explorer` before drafting.
