# Plan or show a change

<!-- component-syntax: plan -->
| Shape of the information | Component | Minimal syntax |
|---|---|---|
| A plan, refactor or PR summary that changes structure | `flow`, `state`, `tree`, `er` or `api` with change markers | start a line with `+ ` added, `- ` removed, `~ ` changed (a node, field, entity, state, endpoint or section only): `+ A -> B`, `- A -> B`, `~ Node`, tree `+ file.js`, `- dir/`, er `+ Coupon`, `  + phone string`, `+ User 1--* Coupon` |
| A data model: entities, their columns and the relations between them | `er [LR]` | entity at column 0, indented `name [type] [PK\|FK\|UK]` fields, `user_id FK -> User`, `User 1--* Order: places` |
| Classes, code interfaces and their relationships | `class [LR]` | declare `class User` and `interface Store`, indent `+id: string` or `+save(): void`, then `User ..> Store: uses` |
| HTTP/RPC contracts or one requirement changing several endpoints | `api` | `GET /users/{id}` or `RPC users.UserService/GetUser`, sections `path`, `query`, `headers`, `request [Type]`, `response STATUS [Type]`, indented `id string required` or `email string optional`; multiple endpoints per block; `+` / `-` / `~` markers on endpoints, sections or fields |
| A change to code | diff block | ```` ```diff file=path/to/file.ts ```` and the unified diff inside |
| Tasks, labels and risk | Markdown | `- [ ] Task \| Owner \| Due`, `[[Ready]]`, `risk:high` in a cell |
<!-- /component-syntax -->

Show a structural change with one marked diagram, not separate before and after diagrams. Leave unchanged lines bare. The Changes view adds badges, counts and a Before/After switch for each plain version. To change a link or relation, remove the old one with `- ` and add the new one with `+ `. For a literal name starting with `- `, use brackets in flow (`[- Gateway]`) or an escape in tree (`\- item`). An entity gives its marker to fields, not vice versa. Marked added or removed API endpoints and sections pass markers to children. Use paired old `-` and new `+` definitions when both values matter; `~` alone does not encode the previous value. See `raa help flow`, `raa help state`, `raa help tree`, `raa help er` and `raa help api`.

API fields are `name type [required|optional] | description`. The first unescaped pipe starts the description; escape a literal pipe in the type (`string \| null`). Use ER for entities and relations, class for code interfaces, and a unified diff for actual line changes. Use a task list for work, not duplicate diagrams.
