function replaceFracSmart(text) {
  // Replace \frac with \dfrac EXCEPT when inside ^{...} or _{...} or preceded by ^ or _
  // A clean parser approach:
  // Track depth of braces after ^ or _
  let result = '';
  let i = 0;
  let subSupDepth = 0; // brace depth while inside a sub/sup script
  
  while (i < text.length) {
    // Check if entering sub/sup
    if (text[i] === '^' || text[i] === '_') {
      result += text[i];
      i++;
      // Skip whitespace
      while (i < text.length && /\s/.test(text[i])) {
        result += text[i];
        i++;
      }
      if (i < text.length && text[i] === '{') {
        result += text[i];
        i++;
        let depth = 1;
        while (i < text.length && depth > 0) {
          if (text[i] === '{') {
            depth++;
            result += text[i];
            i++;
          } else if (text[i] === '}') {
            depth--;
            result += text[i];
            i++;
          } else if (text.slice(i).startsWith('\\dfrac')) {
            // Keep as \frac inside sub/sup
            result += '\\frac';
            i += 6;
          } else {
            result += text[i];
            i++;
          }
        }
      }
      continue;
    }
    
    // Check for \frac outside sub/sup
    if (text.slice(i).startsWith('\\frac') && (i === 0 || !/[a-zA-Z0-9]/.test(text[i - 1]))) {
      const nextChar = text[i + 5];
      if (nextChar === '{' || /\s/.test(nextChar) || nextChar === undefined) {
        result += '\\dfrac';
        i += 5;
        continue;
      }
    }
    
    result += text[i];
    i++;
  }
  return result;
}

const samples = [
  "$y' = \\frac{2x}{(x^2 + 1) \\ln 3}$",
  "$y' = \\frac{2x}{x^2 + 1}$",
  "$y = \\frac{\\sqrt{x+4}-2}{x^2-x}$",
  "$\\log_{\\frac{1}{2}} x$",
  "$\\log_{\\dfrac{1}{2}} x$",
  "$2^{\\frac{1}{2}}$",
  "$\\frac{1}{2}$"
];

for (const s of samples) {
  console.log('INPUT:  ', s);
  console.log('OUTPUT: ', replaceFracSmart(s));
  console.log('---');
}
