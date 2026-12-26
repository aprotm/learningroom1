const test = require('node:test');
const assert = require('node:assert/strict');

const {
  parseSvgTextElements,
  checkTextCollisionsAndHalo,
  checkVertexAndAxisParity,
  check3DConvexHullAndDashRules,
  checkMathematicalLandmarks,
  computeSvgContentBounds,
  checkViewportAndDegeneracy,
  autoRepairSvgDeep,
  auditSvgDeep,
} = require('../scripts/engine/svg_deep_auditor');

const {
  SVG_PRESETS,
  wrapSvg,
  makeHaloText,
  plotMathCurve,
  postProcessSvgCode,
  generateVariationTableSvg,
  extractVariationTableSpecFromQuestion,
  renderParametric2DPlotSvg,
  computeConvexHull2D,
  renderParametric3DGeometrySvg,
  buildSvgPromptForGemini,
  buildParametricSvgPromptForGemini,
} = require('../scripts/engine/svg_render_engine');

// Tương thích nguyên vẹn với okSvg trong tests/contact-sheet-and-gates.test.js
const okSvg = (d) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" style="max-width: 100px; height: auto;"><path d="${d}" fill="none" stroke="#000000"/></svg>`;

test('parseSvgTextElements calculates bbox accurately across anchors and strips tspan', () => {
  const svg = wrapSvg(
    `<text x="100" y="100" font-size="14" text-anchor="start" paint-order="stroke fill" stroke="#ffffff">AB</text>` +
      `<text x="200" y="120" font-size="14" text-anchor="middle">A<tspan dy="3" font-size="10">1</tspan></text>` +
      `<text x="300" y="140" font-size="12" text-anchor="end">XYZ</text>`,
    SVG_PRESETS.FUNCTION_PLOT
  );

  const items = parseSvgTextElements(svg);
  assert.equal(items.length, 3);

  assert.equal(items[0].content, 'AB');
  assert.equal(items[0].hasHalo, true);
  assert.equal(items[0].textAnchor, 'start');
  assert.equal(items[0].bbox.x1, 100);
  assert.ok(items[0].bbox.x2 > items[0].bbox.x1);

  assert.equal(items[1].cleanText, 'A1');
  assert.equal(items[1].hasHalo, false);
  assert.equal(items[1].textAnchor, 'middle');
  assert.ok(items[1].bbox.x1 < 200 && items[1].bbox.x2 > 200);

  assert.equal(items[2].cleanText, 'XYZ');
  assert.equal(items[2].textAnchor, 'end');
  assert.equal(items[2].bbox.x2, 300);
  assert.ok(items[2].bbox.x1 < 300);
});

test('Gate 7A detects >20% text collisions and missing halo, while exempting compound labels', () => {
  // Overlap + missing halo
  const overlapping = wrapSvg(
    `<text x="150" y="120" font-size="14">LabelOne</text>` +
      `<text x="152" y="121" font-size="14">LabelTwo</text>`,
    SVG_PRESETS.FUNCTION_PLOT
  );
  const res1 = checkTextCollisionsAndHalo(overlapping);
  assert.ok(res1.collisionCount >= 1);
  assert.ok(res1.errors.some((e) => e.includes('[Gate 7A - Collision]')));
  assert.ok(res1.errors.some((e) => e.includes('[Gate 7A - Halo]')));

  // Compound label exemption: main symbol + small subscript or shared data-label-group
  const compound = wrapSvg(
    makeHaloText(150, 120, 'x', { fontSize: 14 }) +
      makeHaloText(156, 123, '1', { fontSize: 10 }) +
      `<text x="240" y="120" font-size="14" data-label-group="pt-m" paint-order="stroke fill" stroke="#ffffff">M</text>` +
      `<text x="246" y="122" font-size="11" data-label-group="pt-m" paint-order="stroke fill" stroke="#ffffff">0</text>`,
    SVG_PRESETS.FUNCTION_PLOT
  );
  const res2 = checkTextCollisionsAndHalo(compound);
  assert.equal(res2.collisionCount, 0);
  assert.equal(res2.errors.length, 0);
});

test('Gate 7B enforces vertex and axis parity without false positives on simple test stems', () => {
  // Simple stem from contact-sheet-and-gates.test.js must pass cleanly
  const simpleRes = checkVertexAndAxisParity(okSvg('M 10 90 L 90 10'), { text: 'Đề $x$' });
  assert.equal(simpleRes.errors.length, 0);

  // Generic unnamed pyramid stem paired with SVG must not hallucinate missing vertices
  const genericPyramid = checkVertexAndAxisParity(generateVariationTableSvg(), {
    text: 'Hình chóp có đáy là hình vuông cạnh $a$.',
  });
  assert.equal(genericPyramid.missingVertices.length, 0);

  // Named pyramid S.ABCD missing D, with midpoint M and projection H
  const svgMissingD = wrapSvg(
    makeHaloText(180, 40, 'S') +
      makeHaloText(100, 260, 'A') +
      makeHaloText(220, 300, 'B') +
      makeHaloText(360, 260, 'C') +
      makeHaloText(160, 150, 'M'),
    SVG_PRESETS.GEOMETRY_3D
  );
  const resPyramid = checkVertexAndAxisParity(svgMissingD, {
    text: 'Cho hình chóp S.ABCD có trung điểm M và hình chiếu H lên (SBC).',
  });
  assert.ok(resPyramid.missingVertices.includes('D'));
  assert.ok(resPyramid.missingVertices.includes('H'));
  assert.ok(resPyramid.errors.some((e) => e.includes('[Gate 7B - Vertex Parity]')));

  // Prism ABC.A'B'C'
  const svgPrismIncomplete = wrapSvg(
    makeHaloText(100, 250, 'A') + makeHaloText(200, 250, 'B') + makeHaloText(150, 290, 'C'),
    SVG_PRESETS.GEOMETRY_3D
  );
  const resPrism = checkVertexAndAxisParity(svgPrismIncomplete, {
    text: "Cho hình lăng trụ đứng ABC.A'B'C' có đáy là tam giác đều.",
  });
  assert.ok(resPrism.missingVertices.some((v) => v.includes("A'")));

  // Axis parity check when stem mentions hệ trục / đồ thị and SVG contains text
  const plotMissingY = wrapSvg(
    `<line x1="20" y1="160" x2="420" y2="160" stroke="#000000" stroke-width="1.4"/>` +
      makeHaloText(425, 160, 'x'),
    SVG_PRESETS.FUNCTION_PLOT
  );
  const resAxis = checkVertexAndAxisParity(plotMissingY, {
    text: 'Cho đồ thị hàm số trên hệ trục tọa độ Oxy như hình vẽ.',
  });
  assert.ok(resAxis.errors.some((e) => e.includes('[Gate 7B - Vertex Parity]') && e.includes('nhãn trục') && e.includes('y')));
});

test('Gate 7C catches dashed outer 2D convex hull edge on 3D solids and allows interior dashed edge', () => {
  const pyramidBadOuter = wrapSvg(
    `<line x1="200" y1="40" x2="100" y2="260" stroke="#000000" stroke-width="1.8"/>` +
      `<line x1="200" y1="40" x2="210" y2="310" stroke="#000000" stroke-width="1.8"/>` +
      `<line x1="200" y1="40" x2="360" y2="260" stroke="#000000" stroke-width="1.2" stroke-dasharray="6,4"/>` +
      `<line x1="100" y1="260" x2="210" y2="310" stroke="#000000" stroke-width="1.8"/>` +
      `<line x1="210" y1="310" x2="360" y2="260" stroke="#000000" stroke-width="1.8"/>` +
      `<line x1="100" y1="260" x2="360" y2="260" stroke="#000000" stroke-width="1.2" stroke-dasharray="6,4"/>`,
    SVG_PRESETS.GEOMETRY_3D
  );
  const resBad = check3DConvexHullAndDashRules(pyramidBadOuter, {
    text: 'Cho hình chóp S.ABC có đáy ABC.',
  });
  assert.ok(resBad.hullDashViolations >= 1);
  assert.ok(resBad.errors.some((e) => e.includes('[Gate 7C - 3D Hull]')));

  // When outer hull edges are solid and only the interior diagonal AC is dashed -> pass
  const pyramidValid = wrapSvg(
    `<line x1="200" y1="40" x2="100" y2="260" stroke="#000000" stroke-width="1.8"/>` +
      `<line x1="200" y1="40" x2="210" y2="310" stroke="#000000" stroke-width="1.8"/>` +
      `<line x1="200" y1="40" x2="360" y2="260" stroke="#000000" stroke-width="1.8"/>` +
      `<line x1="100" y1="260" x2="210" y2="310" stroke="#000000" stroke-width="1.8"/>` +
      `<line x1="210" y1="310" x2="360" y2="260" stroke="#000000" stroke-width="1.8"/>` +
      `<line x1="100" y1="260" x2="360" y2="260" stroke="#000000" stroke-width="1.2" stroke-dasharray="6,4"/>`,
    SVG_PRESETS.GEOMETRY_3D
  );
  const resGood = check3DConvexHullAndDashRules(pyramidValid, {
    text: 'Cho hình chóp S.ABC có đáy ABC.',
  });
  assert.equal(resGood.hullDashViolations, 0);
  assert.equal(resGood.errors.length, 0);
});

test('Gate 7D blocks default hardcoded (-1, 1, 2, -2) BBT on rational/quartic/non-unit questions', () => {
  const defaultBbt = generateVariationTableSvg();

  const rationalStem = {
    text: 'Cho hàm số $y = \\frac{2x + 1}{x - 1}$ có bảng biến thiên như hình bên.',
  };
  const resRational = checkMathematicalLandmarks(defaultBbt, rationalStem);
  assert.ok(resRational.errors.some((e) => e.includes('[Gate 7D - Landmarks]')));

  const quarticStem = {
    text: 'Lập bảng biến thiên của hàm số $y = x^4 - 8x^2 + 3$.',
  };
  const resQuartic = checkMathematicalLandmarks(defaultBbt, quarticStem);
  assert.ok(resQuartic.errors.some((e) => e.includes('[Gate 7D - Landmarks]')));

  // Matching dynamic BBT for rational function must pass Gate 7D & auditSvgDeep
  const spec = extractVariationTableSpecFromQuestion(rationalStem);
  assert.ok(spec, 'Expected rational spec to be extracted');
  const dynamicRationalBbt = generateVariationTableSvg(spec);
  const auditRational = auditSvgDeep(dynamicRationalBbt, rationalStem);
  assert.equal(auditRational.valid, true, `Unexpected audit errors: ${auditRational.errors.join('; ')}`);
});

test('autoRepairSvgDeep injects halo, fixes 3D hull dashed line, and shifts overlapping text labels', () => {
  const brokenSvg = wrapSvg(
    `<line x1="200" y1="40" x2="100" y2="260" stroke="#000000" stroke-width="1.8"/>` +
      `<line x1="200" y1="40" x2="210" y2="310" stroke="#000000" stroke-width="1.8"/>` +
      `<line x1="200" y1="40" x2="360" y2="260" stroke="#000000" stroke-width="1.2" stroke-dasharray="6,4"/>` +
      `<line x1="100" y1="260" x2="210" y2="310" stroke="#000000" stroke-width="1.8"/>` +
      `<line x1="210" y1="310" x2="360" y2="260" stroke="#000000" stroke-width="1.8"/>` +
      `<line x1="100" y1="260" x2="360" y2="260" stroke="#000000" stroke-width="1.2" stroke-dasharray="6,4"/>` +
      `<text x="200" y="30" font-size="14" text-anchor="middle">S</text>` +
      `<text x="90" y="265" font-size="14" text-anchor="middle">A</text>` +
      `<text x="210" y="325" font-size="14" text-anchor="middle">B</text>` +
      `<text x="370" y="265" font-size="14" text-anchor="middle">C</text>` +
      `<text x="372" y="266" font-size="14" text-anchor="middle">C'</text>`,
    SVG_PRESETS.GEOMETRY_3D
  );

  const q = { text: 'Cho hình chóp S.ABC có điểm C trùng vị trí nhãn.' };
  const repaired = autoRepairSvgDeep(brokenSvg, q);

  const hullCheck = check3DConvexHullAndDashRules(repaired, { text: 'Cho hình chóp S.ABC.' });
  assert.equal(hullCheck.hullDashViolations, 0);

  const haloCheck = checkTextCollisionsAndHalo(repaired);
  assert.equal(haloCheck.collisionCount, 0);
  assert.equal(haloCheck.errors.filter((e) => e.includes('[Gate 7A - Halo]')).length, 0);

  const parsed = parseSvgTextElements(repaired);
  const cNode = parsed.find((t) => t.cleanText === 'C');
  const cPrimeNode = parsed.find((t) => t.cleanText === "C'");
  assert.ok(Math.abs(cPrimeNode.y - cNode.y) >= 10, 'Coincident text should be separated vertically');

  // Verify postProcessSvgCode delegates to autoRepairSvgDeep
  const postProcessed = postProcessSvgCode(brokenSvg, { text: 'Cho hình chóp S.ABC.' });
  assert.equal(check3DConvexHullAndDashRules(postProcessed, { text: 'Cho hình chóp S.ABC.' }).hullDashViolations, 0);
});

test('generateVariationTableSvg supports omitted args, dynamic multi-column schema, and || asymptote bars', () => {
  // Backward compatibility: no-arg call stays 560x180
  const fallback = generateVariationTableSvg();
  assert.match(fallback, /viewBox="0 0 560 180"/);
  assert.match(fallback, /paint-order="stroke fill"/);

  // Rational dynamic schema with vertical asymptote '||'
  const rationalSvg = generateVariationTableSvg({
    xValues: ['-∞', '1', '+∞'],
    yPrimeSigns: ['+', '||', '+'],
    yNodes: [
      { val: '2', pos: 'bottom' },
      { pos: 'asymptote', leftVal: '+∞', rightVal: '-∞' },
      { val: '2', pos: 'top' },
    ],
  });
  assert.match(rationalSvg, /viewBox="0 0 560 180"/);
  assert.match(rationalSvg, /x1="307\.5"[^>]*x2="307\.5"/);
  assert.match(rationalSvg, /x1="312\.5"[^>]*x2="312\.5"/);
  assert.match(rationalSvg, /\+∞/);
  assert.match(rationalSvg, /[-−]∞/);

  // 5-point quartic schema
  const quarticSvg = generateVariationTableSvg({
    xValues: ['-∞', '-2', '0', '2', '+∞'],
    yPrimeSigns: ['-', '0', '+', '0', '-', '0', '+'],
    yNodes: [
      { val: '+∞', pos: 'top' },
      { val: '-13', pos: 'bottom' },
      { val: '3', pos: 'top' },
      { val: '-13', pos: 'bottom' },
      { val: '+∞', pos: 'top' },
    ],
  });
  assert.match(quarticSvg, /[-−]13/);
  assert.match(quarticSvg, /[-−]2/);
  const auditQuartic = auditSvgDeep(quarticSvg, {
    text: 'Cho hàm số $y = x^4 - 8x^2 + 3$ có bảng biến thiên.',
  });
  assert.equal(auditQuartic.valid, true, `Quartic BBT errors: ${auditQuartic.errors.join('; ')}`);
});

test('extractVariationTableSpecFromQuestion handles rational, cubic, biquadratic, and parametric fallback', () => {
  const rSpec = extractVariationTableSpecFromQuestion({
    text: 'Cho hàm số $y = \\dfrac{2x + 1}{x - 1}$.',
  });
  assert.ok(rSpec);
  assert.deepEqual(rSpec.xValues, ['-\\infty', '1', '+\\infty']);
  assert.equal(rSpec.yNodes[1].pos, 'asymptote');

  const cSpec = extractVariationTableSpecFromQuestion({
    text: 'Khảo sát hàm số $y = x^3 - 3x + 1$.',
  });
  assert.ok(cSpec);
  assert.deepEqual(cSpec.xValues, ['-\\infty', '-1', '1', '+\\infty']);

  const qSpec = extractVariationTableSpecFromQuestion({
    text: 'Cho hàm số $y = x^4 - 8x^2 + 3$.',
  });
  assert.ok(qSpec);
  assert.deepEqual(qSpec.xValues, ['-\\infty', '-2', '0', '2', '+\\infty']);

  const paramSpec = extractVariationTableSpecFromQuestion({
    text: 'Cho hàm số $y = x^3 - 3mx + 1$ với $m$ là tham số.',
  });
  assert.equal(paramSpec, null);
});

test('renderParametric2DPlotSvg handles asymptote segment splits, landmarks, and passes auditSvgDeep', () => {
  const plotSvg = renderParametric2DPlotSvg({
    fnExpr: '(2*x + 1) / (x - 1)',
    xMin: -4,
    xMax: 6,
    yMin: -5,
    yMax: 9,
    verticalAsymptotes: [1],
    horizontalAsymptotes: [2],
    landmarks: [{ x: 0, y: -1, label: '-1' }, { x: 2, y: 5, label: 'I' }],
  });

  assert.match(plotSvg, /viewBox="0 0 460 320"/);
  assert.doesNotMatch(plotSvg, /NaN|Infinity/);
  assert.match(plotSvg, /stroke-dasharray="4,4"/);
  // Two separate subpaths around x = 1 asymptote (two 'M ' commands in main curve path)
  const pathMatch = plotSvg.match(/<path d="([^"]+)"[^>]*stroke-width="1\.8"[^>]*fill="none"/);
  assert.ok(pathMatch, 'Expected main plotted curve path');
  const mCount = (pathMatch[1].match(/\bM\s/g) || []).length;
  assert.ok(mCount >= 2, `Expected at least 2 disconnected branches around vertical asymptote, got ${mCount}`);

  const audit = auditSvgDeep(plotSvg, {
    text: 'Đồ thị hàm số trên hệ trục tọa độ Oxy.',
  });
  assert.equal(audit.valid, true, `2D plot audit errors: ${audit.errors.join('; ')}`);
});

test('renderParametric3DGeometrySvg forces outer convex hull edges solid even if marked hidden=true', () => {
  // S=(220,40), A=(120,240), B=(200,320), C=(360,250) -> outer hull is S-A-B-C-S; AC is strictly interior.
  // Intentionally pass hidden: true on outer hull edge S->C to test hull enforcement!
  const geoSvg = renderParametric3DGeometrySvg({
    vertices: {
      S: [220, 40],
      A: [120, 240],
      B: [200, 320],
      C: [360, 250],
    },
    edges: [
      { from: 'S', to: 'A', hidden: false },
      { from: 'S', to: 'B', hidden: false },
      { from: 'S', to: 'C', hidden: true }, // BUG intentionally injected: outer hull edge marked hidden
      { from: 'A', to: 'B', hidden: false },
      { from: 'B', to: 'C', hidden: false },
      { from: 'A', to: 'C', hidden: true }, // Truly interior edge
    ],
    rightAngles: [{ at: 'A', to1: 'S', to2: 'C' }],
  });

  assert.match(geoSvg, /viewBox="0 0 480 380"/);

  // S->C is (220,40)->(360,250): must be forced solid stroke-width="1.8" without stroke-dasharray
  const scLine = geoSvg.match(/<line[^>]*x1="220(?:\.0)?"[^>]*y1="40(?:\.0)?"[^>]*x2="360(?:\.0)?"[^>]*y2="250(?:\.0)?"[^>]*\/>/);
  assert.ok(scLine, 'Expected S-C line');
  assert.doesNotMatch(scLine[0], /stroke-dasharray/);
  assert.match(scLine[0], /stroke-width="1\.8"/);

  // A->C is (120,240)->(360,250) inside hull: must remain dashed stroke-dasharray="6,4"
  const acLine = geoSvg.match(/<line[^>]*x1="120(?:\.0)?"[^>]*y1="240(?:\.0)?"[^>]*x2="360(?:\.0)?"[^>]*y2="250(?:\.0)?"[^>]*\/>/);
  assert.ok(acLine, 'Expected A-C line');
  assert.match(acLine[0], /stroke-dasharray="6,4"/);
  assert.match(acLine[0], /stroke-width="1\.2"/);

  // Axonometric right-angle path must be present
  assert.match(geoSvg, /<path d="M [^"]+" stroke-width="1\.0" fill="none"/);

  const audit = auditSvgDeep(geoSvg, {
    text: 'Cho hình chóp S.ABC có SA vuông góc với đáy ABC.',
  });
  assert.equal(audit.valid, true, `3D geo audit errors: ${audit.errors.join('; ')}`);

  // computeConvexHull2D exported cleanly
  const hull = computeConvexHull2D([
    [0, 0],
    [10, 0],
    [5, 3],
    [10, 10],
    [0, 10],
  ]);
  assert.equal(hull.length, 4);
});

test('buildParametricSvgPromptForGemini outputs structured prompt covering all 3 JSON specs', () => {
  const prompt = buildParametricSvgPromptForGemini('Cho hình chóp S.ABCD', 'Đáy hình vuông');
  assert.match(prompt, /variation_table/);
  assert.match(prompt, /function_plot_2d/);
  assert.match(prompt, /geometry_3d/);
  assert.match(prompt, /Cho hình chóp S\.ABCD/);

  const legacyPrompt = buildSvgPromptForGemini('Câu hỏi test');
  assert.match(legacyPrompt, /Câu hỏi test/);
});

test('Gate 7E catches viewport clipping before repair and passes after viewBox auto-expansion', () => {
  const clippedSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 380" style="max-width: 100%; height: auto;">
    <line x1="190" y1="60" x2="188" y2="445" stroke="#000000" stroke-width="1.8"/>
    <line x1="190" y1="60" x2="380" y2="270" stroke="#000000" stroke-width="1.8"/>
    <line x1="380" y1="270" x2="188" y2="445" stroke="#000000" stroke-width="1.8"/>
    <circle cx="188" cy="445" r="2.2" fill="#000000"/>
    <text x="201.90" y="449.20" font-size="14" text-anchor="middle" fill="#000000" stroke="#ffffff" stroke-width="4" paint-order="stroke fill">E</text>
  </svg>`;

  const before = checkViewportAndDegeneracy(clippedSvg, { text: 'Cho tứ diện ABCD với điểm E.' });
  assert.equal(before.valid, false);
  assert.ok(before.errors.some(e => /Gate 7E/.test(e) && /viewBox/i.test(e)), JSON.stringify(before.errors));

  const bounds = computeSvgContentBounds(clippedSvg);
  assert.ok(bounds && bounds.maxY > 440);

  const repaired = autoRepairSvgDeep(clippedSvg, { text: 'Cho tứ diện ABCD với điểm E.' });
  const after = checkViewportAndDegeneracy(repaired, { text: 'Cho tứ diện ABCD với điểm E.' });
  assert.equal(after.valid, true, JSON.stringify(after.errors));
  const vbMatch = repaired.match(/viewBox="([^"]+)"/);
  assert.ok(vbMatch);
  const parts = vbMatch[1].split(/\s+/).map(Number);
  assert.ok(parts[1] + parts[3] >= 460, `Expected expanded viewBox height/maxY >= 460, got ${vbMatch[1]}`);
});

test('Gate 7E flags nearly collinear 3D triangle projection', () => {
  const flatTriangleSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 380">
    <line x1="100" y1="260" x2="360" y2="180" stroke="#000000" stroke-width="1.8"/>
    <line x1="100" y1="260" x2="230" y2="225" stroke="#000000" stroke-width="1.2" stroke-dasharray="6,4"/>
    <line x1="230" y1="225" x2="360" y2="180" stroke="#000000" stroke-width="1.8"/>
  </svg>`;

  const res = checkViewportAndDegeneracy(flatTriangleSvg, {
    text: 'Cho hình chóp S.ABC có hai điểm M, N.'
  });
  assert.equal(res.valid, false);
  assert.ok(res.errors.some(e => /Gate 7E/.test(e) && /suýt trùng|dẹt/i.test(e)), JSON.stringify(res.errors));
});

test('renderParametric3DGeometrySvg auto-projects vertices3D cleanly without clipping or degeneracy', () => {
  const h = Math.sqrt(3) / 2;
  const spec = {
    vertices3D: {
      S: [0, 0, Math.sqrt(5 / 12)],
      A: [-1 / Math.sqrt(3), 0, 0],
      B: [1 / (2 * Math.sqrt(3)), -0.5, 0],
      C: [1 / (2 * Math.sqrt(3)), 0.5, 0],
      M: [1 / (4 * Math.sqrt(3)), -0.25, 0.5 * Math.sqrt(5 / 12)],
      N: [1 / (4 * Math.sqrt(3)), 0.25, 0.5 * Math.sqrt(5 / 12)],
      E: [1 / (2 * Math.sqrt(3)), 0, 0],
      O: [0, 0, 0]
    },
    edges: [
      { from: 'S', to: 'A' },
      { from: 'S', to: 'B' },
      { from: 'S', to: 'C' },
      { from: 'A', to: 'B' },
      { from: 'B', to: 'C' },
      { from: 'A', to: 'C', hidden: true },
      { from: 'A', to: 'M' },
      { from: 'M', to: 'N' },
      { from: 'A', to: 'N', hidden: true },
      { from: 'S', to: 'O', hidden: true },
      { from: 'A', to: 'E', hidden: true },
      { from: 'S', to: 'E' }
    ],
    rightAngles: [{ at: 'O', to1: 'S', to2: 'A' }]
  };

  const svg = renderParametric3DGeometrySvg(spec);
  assert.ok(svg.includes('<svg'));
  const audit = auditSvgDeep(svg, {
    text: 'Cho hình chóp tam giác đều S.ABC, gọi M và N là trung điểm SB và SC, O là tâm đáy, E là trung điểm BC.'
  });
  assert.equal(audit.valid, true, `3D vertices3D audit failed: ${audit.errors.join('; ')}`);

  // Verify top-down SGK projection: S at top, B front-bottom, and no base corner S,A,B,C swallowed inside a 3-vertex hull
  const labels = new Map(parseSvgTextElements(svg).map(t => [t.cleanText.trim(), t]));
  assert.ok(labels.get('S').y < Math.min(labels.get('A').y, labels.get('B').y, labels.get('C').y));
  assert.ok(labels.get('B').y > Math.max(labels.get('A').y, labels.get('C').y));
  const cornerHull = computeConvexHull2D(['S', 'A', 'B', 'C'].map(k => ({ x: labels.get(k).x, y: labels.get(k).y })));
  assert.equal(cornerHull.length, 4, `Expected 4-vertex outer corner hull S-A-B-C, got ${cornerHull.length}`);
});

test('Gate 7C Topology rejects inverted 3-vertex hull with mixed solid and dashed edges to interior vertex', () => {
  // C(200,240) sits strictly inside triangle SAB: S(200,40), A(60,300), B(340,290)
  // Yet S-C and B-C are drawn solid while A-C is dashed -> bottom-up optical illusion
  const invertedSvg = `<svg viewBox="0 0 400 340" xmlns="http://www.w3.org/2000/svg">
    <line x1="200" y1="40" x2="60" y2="300" stroke="#000" stroke-width="1.8" />
    <line x1="200" y1="40" x2="340" y2="290" stroke="#000" stroke-width="1.8" />
    <line x1="60" y1="300" x2="340" y2="290" stroke="#000" stroke-width="1.8" />
    <line x1="200" y1="40" x2="200" y2="240" stroke="#000" stroke-width="1.8" />
    <line x1="340" y1="290" x2="200" y2="240" stroke="#000" stroke-width="1.8" />
    <line x1="60" y1="300" x2="200" y2="240" stroke="#000" stroke-width="1.2" stroke-dasharray="6,4" />
    <text x="200" y="28">S</text>
    <text x="45" y="310">A</text>
    <text x="352" y="300">B</text>
    <text x="212" y="242">C</text>
  </svg>`;
  const res = check3DConvexHullAndDashRules(invertedSvg, {
    text: 'Cho hình chóp tam giác đều S.ABC.'
  });
  assert.ok(res.errors.length > 0, 'Expected non-empty errors for inverted 3D topology');
  assert.ok(
    res.errors.some(e => /Gate 7C - 3D Topology/.test(e)),
    `Expected [Gate 7C - 3D Topology] error, got: ${JSON.stringify(res.errors)}`
  );
});
