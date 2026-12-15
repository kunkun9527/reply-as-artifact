import { esc } from '../svg/text.js';
import { ComponentError, contentLines } from './error.js';
import { calculate } from '../runtime/arithmetic.js';

// Compile a bounded four-operation expression to a flat stack program in the CLI.
// No function, property, global object, or JavaScript source ever reaches the page.
function compile(source, names, line) {
  const fail = () => { throw new ComponentError('what-if: expected numbers, declared variables, parentheses or + - * /', line); };
  if (source.length > 512) fail();
  const tokens = source.match(/[a-zA-Z_]\w*|\d+(?:\.\d+)?|[^\s]/g) || [];
  const code = [];
  let i = 0;
  function operand() {
    const token = tokens[i++];
    if (token === '-') {
      operand();
      code.push('neg');
    } else if (token === '(') {
      expression(0);
      if (tokens[i++] !== ')') fail();
    } else if (names.has(token)) code.push([names.get(token)]);
    else if (token && /^\d/.test(token) && Number.isFinite(Number(token))) code.push(Number(token));
    else fail();
  }
  function expression(level) {
    operand();
    while (i < tokens.length) {
      const op = tokens[i];
      const priority = op === '*' || op === '/' ? 2 : op === '+' || op === '-' ? 1 : 0;
      if (priority <= level) break;
      i++;
      expression(priority);
      code.push(op);
    }
  }
  expression(0);
  if (i !== tokens.length) fail();
  return code;
}

export function readScenario(text) {
  const names = new Map();
  const inputs = [];
  const outputs = [];
  for (const { text: row, line } of contentLines(text)) {
    const range = /^([a-zA-Z_]\w*):\s*(-?\d+(?:\.\d{1,6})?)\s*\.\.\s*(-?\d+(?:\.\d{1,6})?)\s*=\s*(-?\d+(?:\.\d{1,6})?)$/.exec(row);
    if (range) {
      const [, name, min, max, start] = range;
      const digits = Math.max(...range.slice(2).map((s) => s.split('.')[1]?.length ?? 0));
      if (names.has(name) || outputs.length || +min >= +max || +start < +min || +start > +max ||
          Math.max(Math.abs(+min), Math.abs(+max)) * 10 ** digits > Number.MAX_SAFE_INTEGER / 4) {
        throw new ComponentError('what-if: put distinct inputs first and choose a usable range with min <= start <= max', line);
      }
      names.set(name, inputs.length);
      inputs.push({ name, min, max, start, step: 10 ** -digits });
      continue;
    }
    const result = /^([^=:]+)=(.+)$/.exec(row);
    if (!inputs.length || !result || !result[1].trim()) throw new ComponentError('what-if: write name: min..max = start, then Label = formula', line);
    const [, label, formula] = result;
    outputs.push({ label: label.trim(), formula: formula.trim(), program: compile(formula, names, line) });
  }
  if (!outputs.length) throw new ComponentError('what-if: add a result such as Total = price * units', 1);
  return { inputs, outputs };
}

export default {
  name: 'what-if',
  summary: 'Explore a calculation with sliders',
  pageOnly: true,
  pageOnlyReason: 'a video cannot take slider input',
  syntax: 'Input: name: min..max = start (ASCII identifier; decimals set the step, up to six places). Then one or more Label = formula lines. Use inputs, numbers, + - * / and parentheses only. An undefined result shows a dash.',
  example: '```what-if\nunits: 1..10 = 4\nCost = units * 20\n```',
  render(text) {
    const { inputs, outputs } = readScenario(text);
    const values = inputs.map(({ start }) => +start);
    return '<div class="raa-scenario">' + inputs.map(({ name, min, max, start, step }) =>
      '<label>' + name + '<input type="range" min="' + min + '" max="' + max + '" value="' + start + '" step="' + step + '">' +
      '<span>' + start + '</span></label>').join('') +
      outputs.map(({ label, formula, program }) =>
        '<div><span><strong>' + esc(label) + '</strong> <code dir="ltr">' + esc(formula) + '</code></span>' +
        '<output data-program="' + esc(JSON.stringify(program)) + '">' + calculate(program, values) + '</output></div>').join('') + '</div>';
  },
};
