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
