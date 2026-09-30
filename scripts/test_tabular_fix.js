const katex = require('katex');

const raw = `Kết quả khảo sát 50 khán giả đã xem một phim điện ảnh và cho điểm phim theo thang điểm 100 được thống kê dưới bảng sau đây:
\\begin{tabular}{|l|l|l|l|l|l|}
\\hline
\\textbf{Số điểm} & $[50; 60)$ & $[60; 70)$ & $[70; 80)$ & $[80; 90)$ & $[90; 100)$ \\\\ \\hline
\\textbf{Số người} & 4 & 7 & 9 & 18 & 12 \\\\ \\hline
\\end{tabular}
Khoảng tứ phân vị của mẫu số liệu ghép nhóm trên bằng bao nhiêu? Kết quả làm tròn đến hàng đơn vị.`;

function fixTabular(str) {
  return str.replace(
    /\\begin\{tabular\}\{([^}]+)\}([\s\S]*?)\\end\{tabular\}/g,
    (_m, colSpec, body) => {
      const cleanCols = colSpec.replace(/[lr]/g, 'c');
      let cleanBody = body.replace(/\$/g, '').trim();
      cleanBody = cleanBody.replace(/\\textbf\{/g, '\\text{');
      return `\n$$\n\\begin{array}{${cleanCols}}\n${cleanBody}\n\\end{array}\n$$\n`;
    }
  );
}

const fixed = fixTabular(raw);
console.log('FIXED STRING:\n', fixed);
const mathMatch = fixed.match(/\$\$([\s\S]*?)\$\$/)[1];
console.log('\nKATEX RENDER TEST:');
try {
  const html = katex.renderToString(mathMatch, { throwOnError: true });
  console.log('SUCCESS! KaTeX HTML generated length:', html.length);
} catch (e) {
  console.error('FAIL:', e.message);
}
