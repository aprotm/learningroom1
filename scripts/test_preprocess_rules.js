// Test 1: Isotope in bq-ocr-scie-323298
const q1 = "Cho các hạt nhân: ${}^{235}_{92}\\text{U}$, ${}^{238}_{92}\\text{U}$, ${}^{4}_{2}\\text{He}$ và ${}^{239}_{94}\\text{Pu}$. Hạt nhân không thể phân hạch là";
console.log('--- Test 1: Isotope ---');
console.log('Original:', q1);
const processedIsotope = q1
  .replace(/(?:\{\})?\^\{?(\d+)\}?_\{?(\d+)\}?([A-Za-z]+|\\[a-zA-Z]+(?:\{[A-Za-z]+\})?)/g, "{\\substack{$1\\\\$2}}$3")
  .replace(/(?:\{\})?_\{?(\d+)\}?\^\{?(\d+)\}?([A-Za-z]+|\\[a-zA-Z]+(?:\{[A-Za-z]+\})?)/g, "{\\substack{$2\\\\$1}}$3");
console.log('Processed:', processedIsotope);

// Test 2: Fraction in bq-ocr-quan-1789742758619-vb0lu
const q2 = "Gọi $S$ là tập hợp các giá trị nguyên dương của tham số $m$ để hàm số $y = \\frac{x+m}{\\sqrt{x^2+6}}$ đồng biến trên $(1; 2)$. Tổng các phần tử của $S$ bằng";
console.log('\n--- Test 2: Fraction with sqrt ---');
console.log('Original:', q2);
const processedFrac = q2.replace(/\\frac(?=[{\s])/g, "\\dfrac");
console.log('Processed:', processedFrac);

// Test 3: Fraction in bq-ocr-quan-240165
const q3 = "Có bao nhiêu giá trị nguyên của $m$ để hàm số $y = \\frac{mx+4}{x+m}$ nghịch biến trên khoảng $(-1; 1)$ ?";
console.log('\n--- Test 3: Fraction in question 240165 ---');
console.log('Original:', q3);
console.log('Processed:', q3.replace(/\\frac(?=[{\s])/g, "\\dfrac"));
