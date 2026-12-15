for (const form of document.querySelectorAll('.raa-scenario')) {
  const sliders = [...form.querySelectorAll('input[type=range]')];
  const outputs = [...form.querySelectorAll('output[data-program]')].map((el) => {
    try {
      const program = JSON.parse(el.dataset.program);
      return [el, Array.isArray(program) ? program : []];
    } catch {
      return [el, []];
    }
  });
  form.addEventListener('input', () => {
    const values = sliders.map((s) => {
      if (s.nextElementSibling) s.nextElementSibling.textContent = s.value;
      return s.valueAsNumber;
    });
    for (const [el, program] of outputs) el.value = calculate(program, values);
  });
}
