function transform(text) {
  // - Nâng cấp phân số độc lập / ngoài chỉ số sang \dfrac để nét phân số thông thoáng
  text = text.replace(/(?<![a-zA-Z0-9])\\frac(?=[{\s])/g, "\\dfrac");

  // - Bảo đảm 100% không sót \dfrac trong chỉ số dưới hoặc trên
  text = text.replace(/_\{([^{}]*)\\dfrac([^{}]*)\}/g, "_{$1\\frac$2}");
  text = text.replace(/\^\{([^{}]*)\\dfrac([^{}]*)\}/g, "^{$1\\frac$2}");
  return text;
}

const samples = [
  "$y' = \\frac{2x}{(x^2 + 1) \\ln 3}$",
  "$y' = \\frac{2x}{x^2 + 1}$",
  "$y = \\frac{\\sqrt{x+4}-2}{x^2-x}$",
  "$\\log_{\\frac{1}{2}} x$",
  "$2^{\\frac{1}{2}}$",
  "$\\frac{1}{2}$"
];

for (const s of samples) {
  console.log('INPUT:  ', s);
  console.log('OUTPUT: ', transform(s));
  console.log('---');
}
