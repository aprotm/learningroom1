const katex = require('katex');

function inspect(name, formula) {
  const html = katex.renderToString(formula);
  console.log('=== ' + name + ' ===');
  console.log('Formula:', formula);
  const tops = [...html.matchAll(/top:(-?[0-9.]+)em/g)].map(m => parseFloat(m[1]));
  console.log('Tops:', tops);
  const pstruts = [...html.matchAll(/class="pstrut"[^>]*style="height:([0-9.]+)em;"/g)].map(m => parseFloat(m[1]));
  console.log('Pstruts:', pstruts);
  const vlists = [...html.matchAll(/class="vlist"[^>]*style="height:([0-9.]+)em;"/g)].map(m => parseFloat(m[1]));
  console.log('Vlist heights:', vlists);
  console.log('');
}

inspect('Isotope 1', '^{235}_{92}U');
inspect('Isotope 2 (with empty base)', '{}^{235}_{92}U');
inspect('Fraction simple', '\\frac{729}{2048}');
inspect('Fraction complex', '\\frac{x+m}{\\sqrt{x^2+6}}');
