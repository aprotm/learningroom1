const fs = require('fs');
const html = fs.readFileSync('E:/hsa-practice-platform/public/preview_pipeline_output.html', 'utf-8');

function inspectQuestion(id) {
  const idx = html.indexOf(id);
  if (idx === -1) {
    console.log(id, 'not found');
    return;
  }
  const nextIdx = html.indexOf('<!-- Thẻ câu hỏi -->', idx);
  const card = html.slice(idx, nextIdx !== -1 ? nextIdx : idx + 30000);
  
  console.log(`\n=================== ${id} ===================`);
  console.log('Includes [FIG_1]:', card.includes('[FIG_1]'));
  
  const svgMatches = card.match(/<svg[\s\S]*?<\/svg>/g) || [];
  console.log(`Found ${svgMatches.length} SVG(s)`);
  
  svgMatches.forEach((svg, i) => {
    console.log(`  SVG #${i+1}: length = ${svg.length} bytes`);
    console.log(`  has 'L L L': ${svg.includes('L L L')}`);
    const dMatches = svg.match(/d="([^"]+)"/g) || [];
    console.log(`  path d attributes count = ${dMatches.length}`);
    dMatches.forEach((d, di) => {
      console.log(`    d[${di}] length=${d.length}, starts: ${d.slice(0, 60)}...`);
    });
  });

  // Check explanation blocks
  const explIdx = card.indexOf('LỜI GIẢI CHUẨN SƯ PHẠM');
  if (explIdx !== -1) {
    const expl = card.slice(explIdx);
    const ddMatches = expl.match(/\$\$[\s\S]*?\$\$/g) || [];
    console.log(`  Display math $$ count: ${ddMatches.length}`);
  }
}

inspectQuestion('dinh-luong-02-q37');
inspectQuestion('dinh-luong-07-q32');
