# Brief component help

Run `raa help brief stats chart` to read only the compact syntax for two components. The CLI prints the requested rows from the same catalog that supplies the route guides. It does not open a page, read a draft, or run the renderer. Names are space-separated; rows keep the request order, and repeated rows appear once. For examples and edge cases, run the existing `raa help chart`. If a name has no compact row, brief help exits with code 2 instead of printing a partial table.

## Help-output token comparison

Counted stdout from the standalone CLI using `js-tiktoken` with `o200k_base`. The full column sums separate calls to `raa help <component>` for the same named concepts; the brief column counts one call. These numbers measure the help text read, not entire sessions, reasoning, draft quality, or model billing. A session that never asks for help saves nothing here; a session that needs the full examples still reads them.

| Use case | IDs | Full examples | Brief rows |
| --- | --- | ---: | ---: |
| TCP lifecycle | `sequence state` | 702 | 121 |
| Decision and confirmation | `compare ask` | 420 | 107 |
| Review of quoted code | `code review` | 1,071 | 75 |
| Report with KPI and chart | `stats chart` | 696 | 133 |
| Data model and API | `er api` | 1,176 | 175 |
| **Total** | | **4,065** | **611** |

To reproduce outside the repository's dependency tree, install `js-tiktoken` in a temporary directory and put this script there as `count.mjs`. From the repository root, run `npm run build` and then `node <temporary-directory>/count.mjs`.

```js
import { getEncoding } from 'js-tiktoken';
import { execFileSync } from 'node:child_process';

const cli = './skills/reply-as-artifact/scripts/raa.mjs';
const encoder = getEncoding('o200k_base');
const count = (...ids) =>
  encoder.encode(execFileSync(process.execPath, [cli, 'help', ...ids], { encoding: 'utf8' })).length;

for (const ids of [
  ['sequence', 'state'], ['compare', 'ask'], ['code', 'review'], ['stats', 'chart'], ['er', 'api'],
]) {
  console.log(ids.join(' '), ids.reduce((n, id) => n + count(id), 0), count('brief', ...ids));
}
```
