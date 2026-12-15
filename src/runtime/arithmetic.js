// Shared by static rendering and the inline slider handler. An invalid intermediate
// (e.g. division by zero) cannot turn back into a plausible finite answer.
export function calculate(program, values) {
  const stack = [];
  for (const token of program) {
    let value;
    if (typeof token === 'number') value = token;
    else if (Array.isArray(token)) value = values[token[0]];
    else if (token === 'neg') value = -stack.pop();
    else {
      const right = stack.pop(), left = stack.pop();
      if (token === '+') value = left + right;
      else if (token === '-') value = left - right;
      else if (token === '*') value = left * right;
      else if (token === '/') value = left / right;
    }
    if (!Number.isFinite(value)) return '—';
    stack.push(value);
  }
  return stack.length === 1 ? String(Number(stack[0].toPrecision(12))) : '—';
}
