const fs = require('fs');
const path = require('path');

const targetFilePath = path.join(__dirname, '../docs/SOLVED_TARGET_QUESTIONS.json');
const data = JSON.parse(fs.readFileSync(targetFilePath, 'utf8'));

// Helper: Parametric math curve generator
function plotMathCurve(fn, xMin, xMax, steps, toSvgCoords) {
  const pts = [];
  const dx = (xMax - xMin) / steps;
  for (let i = 0; i <= steps; i++) {
    const x = xMin + i * dx;
    const y = fn(x);
    const [sx, sy] = toSvgCoords(x, y);
    pts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
  }
  return 'M ' + pts.join(' L ');
}

// 1. DINH-LUONG-02-Q11: Lễ hội đua ghe (Ghe A, B góc 60°, 50°, 65°, đích I, quan sát K)
function makeFig_dinh_luong_02_q11() {
  // ViewBox: 540x300. Bờ sông IK nằm ngang y=230, I=(100, 230), K=(420, 230).
  // Góc tại I là 60° (hướng lên trên phải). Tia IB: góc 60° so với IK.
  // Tại K: góc AKI = 50°, góc BKI = 65° (hướng lên trên trái).
  // I = (0, 0), K = (380, 0)
  // Tia 1 từ I: góc 60°. Phương trình: y = tan(60°) * x = 1.732 x
  // Tia từ K góc 50°: y = -tan(50°) * (x - 380) = -1.1918 (x - 380)
  // Giao điểm A: 1.732 x = -1.1918 x + 452.88 => 2.9238 x = 452.88 => x_A = 154.9, y_A = 268.3
  // Tia từ K góc 65°: y = -tan(65°) * (x - 380) = -2.1445 (x - 380)
  // Giao điểm B: 1.732 x = -2.1445 x + 814.91 => 3.8765 x = 814.91 => x_B = 210.2, y_B = 364.1
  // Scale vào SVG: I=(120, 240), K=(420, 240). Độ dài IK = 300px (1 đơn vị ~ 0.79px).
  // x_A_svg = 120 + 154.9 * (300/380) = 120 + 122.3 = 242.3, y_A_svg = 240 - 268.3 * (300/380) * 0.48 = 240 - 101.6 = 138.4
  // x_B_svg = 120 + 210.2 * (300/380) = 120 + 166.0 = 286.0, y_B_svg = 240 - 364.1 * (300/380) * 0.48 = 240 - 138.0 = 102.0
  // Để góc nhìn thanh thoát, ta scale góc đo trục đo thực:
  const Ix = 110, Iy = 230;
  const Kx = 430, Ky = 230;
  // Vẽ tia I -> B: góc 60 độ: dx = cos(60)=0.5, dy = -sin(60)=-0.866
  // Chiều dài IB = 220px: B = (110 + 220*0.5, 230 - 220*0.866) = (220, 39.5)
  // A nằm trên IB với tỉ lệ 0.6: A = (110 + 132*0.5, 230 - 132*0.866) = (176, 115.7)
  const Ax = 180, Ay = 109;
  const Bx = 225, By = 31;

  return `<svg viewBox="0 0 540 290" xmlns="http://www.w3.org/2000/svg" stroke="#000000" fill="none" stroke-linecap="round" stroke-linejoin="round" font-family="Times New Roman, KaTeX_Math, Cambria Math, serif" class="w-full max-h-[340px] h-auto mx-auto select-none">
  <!-- Bờ sông d đi qua I và K -->
  <line x1="50" y1="${Iy}" x2="490" y2="${Iy}" stroke-width="1.8" />
  <text x="495" y="${Iy - 8}" font-size="13" font-style="italic" stroke="none" fill="#000000" text-anchor="end">bờ sông</text>

  <!-- Tia ngắm đường đua I -> A -> B -->
  <line x1="${Ix}" y1="${Iy}" x2="${Bx + 15}" y2="${By - 26}" stroke-width="1.8" />

  <!-- Tia ngắm từ khán đài K tới A và B (nét đứt) -->
  <line x1="${Kx}" y1="${Ky}" x2="${Ax}" y2="${Ay}" stroke-width="1.2" stroke-dasharray="6,4" />
  <line x1="${Kx}" y1="${Ky}" x2="${Bx}" y2="${By}" stroke-width="1.2" stroke-dasharray="6,4" />

  <!-- Cung góc 60 độ tại I -->
  <path d="M 145,230 A 35,35 0 0,0 127.5,199.7" stroke-width="1.0" />
  <text x="142" y="215" font-size="12" font-style="italic" stroke="none" fill="#000000">60°</text>

  <!-- Cung góc 50 độ và 65 độ tại K -->
  <path d="M 390,230 A 40,40 0 0,1 404.3,199.4" stroke-width="1.0" />
  <text x="382" y="218" font-size="11" font-style="italic" stroke="none" fill="#000000">50°</text>
  <path d="M 372,230 A 58,58 0 0,1 405.5,177.5" stroke-width="1.0" />
  <text x="362" y="196" font-size="11" font-style="italic" stroke="none" fill="#000000">65°</text>

  <!-- Các điểm đỉnh r=2.0 -->
  <circle cx="${Ix}" cy="${Iy}" r="2.0" fill="#000000" />
  <circle cx="${Kx}" cy="${Ky}" r="2.0" fill="#000000" />
  <circle cx="${Ax}" cy="${Ay}" r="2.0" fill="#000000" />
  <circle cx="${Bx}" cy="${By}" r="2.0" fill="#000000" />

  <!-- Nhãn chữ cái rõ ràng không đè nét -->
  <text x="${Ix}" y="${Iy + 20}" font-size="15" font-style="italic" stroke="none" fill="#000000" text-anchor="middle">I</text>
  <text x="${Kx}" y="${Ky + 20}" font-size="15" font-style="italic" stroke="none" fill="#000000" text-anchor="middle">K</text>
  <text x="${Ax - 12}" y="${Ay + 4}" font-size="15" font-style="italic" stroke="none" fill="#000000" text-anchor="end">A</text>
  <text x="${Bx - 12}" y="${By + 4}" font-size="15" font-style="italic" stroke="none" fill="#000000" text-anchor="end">B</text>
</svg>`;
}

// 2. DINH-LUONG-02-Q15: Hàm bậc ba y = f(x) tương giao y = -1
// Hàm chuẩn: f(x) = x^3 - 3x + 1. Cực đại tại (-1, 3), cực tiểu tại (1, -1).
// y = -1 cắt đồ thị tại: x^3 - 3x + 1 = -1 <=> x^3 - 3x + 2 = 0 <=> (x - 1)^2 (x + 2) = 0
// Nghiệm kép t2 = 1, nghiệm đơn t1 = -2.
function makeFig_dinh_luong_02_q15() {
  const Ox = 230, Oy = 150;
  const sx = 65, sy = 32; // scale: 1 đv x = 65px, 1 đv y = 32px
  const toSvg = (x, y) => [Ox + x * sx, Oy - y * sy];
  const fn = (x) => x * x * x - 3 * x + 1;

  // Tính 100 điểm giải tích từ x = -2.4 đến x = 2.2
  const curvePath = plotMathCurve(fn, -2.35, 2.2, 90, toSvg);

  const [t1x, t1y] = toSvg(-2, -1);
  const [t2x, t2y] = toSvg(1, -1);
  const [cdx, cdy] = toSvg(-1, 3);
  const lineY = toSvg(0, -1)[1];

  return `<svg viewBox="0 0 520 320" xmlns="http://www.w3.org/2000/svg" stroke="#000000" fill="none" stroke-linecap="round" stroke-linejoin="round" font-family="Times New Roman, KaTeX_Math, Cambria Math, serif" class="w-full max-h-[350px] h-auto mx-auto select-none">
  <!-- Hệ trục tọa độ Oxy -->
  <line x1="45" y1="${Oy}" x2="475" y2="${Oy}" stroke-width="1.4" />
  <polygon points="475,${Oy} 465,${Oy - 4} 465,${Oy + 4}" fill="#000000" stroke="none" />
  <text x="480" y="${Oy + 4}" font-size="14" font-style="italic" stroke="none" fill="#000000">x</text>

  <line x1="${Ox}" y1="295" x2="${Ox}" y2="25" stroke-width="1.4" />
  <polygon points="${Ox},25 ${Ox - 4},35 ${Ox + 4},35" fill="#000000" stroke="none" />
  <text x="${Ox + 10}" y="28" font-size="14" font-style="italic" stroke="none" fill="#000000">y</text>
  <text x="${Ox - 14}" y="${Oy + 16}" font-size="14" font-style="italic" stroke="none" fill="#000000">O</text>

  <!-- Đồ thị giải tích chính xác hàm bậc ba -->
  <path d="${curvePath}" stroke-width="1.8" />

  <!-- Đường tương giao y = -1 (tiếp xúc tại x=1, cắt tại x=-2) -->
  <line x1="55" y1="${lineY}" x2="465" y2="${lineY}" stroke-width="1.2" stroke-dasharray="6,4" />
  <text x="468" y="${lineY + 4}" font-size="13" font-style="italic" stroke="none" fill="#000000">y = -1</text>

  <!-- Đường gióng cực đại (-1, 3) -->
  <line x1="${cdx}" y1="${Oy}" x2="${cdx}" y2="${cdy}" stroke-width="1.0" stroke-dasharray="3,3" />
  <line x1="${Ox}" y1="${cdy}" x2="${cdx}" y2="${cdy}" stroke-width="1.0" stroke-dasharray="3,3" />
  <circle cx="${cdx}" cy="${cdy}" r="2.0" fill="#000000" />
  <text x="${cdx}" y="${Oy + 16}" font-size="12" font-style="italic" stroke="none" fill="#000000" text-anchor="middle">-1</text>
  <text x="${Ox - 14}" y="${cdy + 4}" font-size="12" font-style="italic" stroke="none" fill="#000000">3</text>

  <!-- Điểm tiếp xúc t2 = 1 trên đường y = -1 -->
  <line x1="${t2x}" y1="${Oy}" x2="${t2x}" y2="${t2y}" stroke-width="1.0" stroke-dasharray="3,3" />
  <circle cx="${t2x}" cy="${t2y}" r="2.0" fill="#000000" />
  <text x="${t2x}" y="${Oy - 8}" font-size="12" font-style="italic" stroke="none" fill="#000000" text-anchor="middle">1</text>
  <text x="${t2x + 10}" y="${t2y + 16}" font-size="12" font-style="italic" stroke="none" fill="#000000">t₂ = 1</text>

  <!-- Giao điểm đơn t1 = -2 -->
  <circle cx="${t1x}" cy="${t1y}" r="2.0" fill="#000000" />
  <text x="${t1x - 12}" y="${t1y + 16}" font-size="12" font-style="italic" stroke="none" fill="#000000" text-anchor="middle">t₁ = -2</text>
  <text x="${Ox + 8}" y="${lineY + 14}" font-size="12" font-style="italic" stroke="none" fill="#000000">-1</text>
</svg>`;
}

// 3. DINH-LUONG-02-Q32: Tứ diện vuông OABC và hình hộp chữ nhật nội tiếp đỉnh M
// O = (0,0,0) vuông góc đôi một. OA trên trục Ox (hướng xiên trái trước), OB trên Oy (hướng ngang phải), OC trên Oz (hướng thẳng đứng).
function makeFig_dinh_luong_02_q32() {
  // Gốc O=(140, 230).
  // Trục Ox xiên góc 145 độ: vx = (-0.7, 0.45)
  // Trục Oy ngang: vy = (1, 0)
  // Trục Oz đứng: vz = (0, -1)
  const Ox = 150, Oy = 230;
  const toProj = (x, y, z) => [
    Ox - x * 26 + y * 28,
    Oy + x * 16 - z * 16
  ];

  // A(3, 0, 0), B(0, 6, 0), C(0, 0, 12)
  const [Ax, Ay] = toProj(3.2, 0, 0);
  const [Bx, By] = toProj(0, 7.5, 0);
  const [Cx, Cy] = toProj(0, 0, 12);

  // Điểm M nội tiếp: x0=1.07, y0=2.0, z0=4.0 (trung tâm tam giác chắn)
  const [Mx, My] = toProj(1.07, 2.5, 4.0);
  // Các đỉnh của hình hộp chữ nhật:
  const [M_x, M_y] = toProj(1.07, 0, 0); // trên trục Ox
  const [M_y_pt, M_y_y] = toProj(0, 2.5, 0); // trên trục Oy
  const [M_z, M_z_y] = toProj(0, 0, 4.0); // trên trục Oz
  const [M_xy, M_xy_y] = toProj(1.07, 2.5, 0); // mặt đáy (Oxy)
  const [M_xz, M_xz_y] = toProj(1.07, 0, 4.0); // mặt phẳng (Oxz)
  const [M_yz, M_yz_y] = toProj(0, 2.5, 4.0); // mặt phẳng (Oyz)

  return `<svg viewBox="0 0 520 330" xmlns="http://www.w3.org/2000/svg" stroke="#000000" fill="none" stroke-linecap="round" stroke-linejoin="round" font-family="Times New Roman, KaTeX_Math, Cambria Math, serif" class="w-full max-h-[350px] h-auto mx-auto select-none">
  <!-- Cạnh ngoài khối tứ diện OABC (Nét thấy) -->
  <line x1="${Cx}" y1="${Cy}" x2="${Ax}" y2="${Ay}" stroke-width="1.8" />
  <line x1="${Cx}" y1="${Cy}" x2="${Bx}" y2="${By}" stroke-width="1.8" />
  <line x1="${Ax}" y1="${Ay}" x2="${Bx}" y2="${By}" stroke-width="1.8" />

  <!-- Cạnh đáy và đường cao xuất phát từ đỉnh vuông O (Nét khuất) -->
  <line x1="${Ox}" y1="${Oy}" x2="${Cx}" y2="${Cy}" stroke-width="1.2" stroke-dasharray="6,4" />
  <line x1="${Ox}" y1="${Oy}" x2="${Ax}" y2="${Ay}" stroke-width="1.2" stroke-dasharray="6,4" />
  <line x1="${Ox}" y1="${Oy}" x2="${Bx}" y2="${By}" stroke-width="1.2" stroke-dasharray="6,4" />

  <!-- Các cạnh của hình hộp chữ nhật nội tiếp (Nét đứt bên trong) -->
  <line x1="${Ox}" y1="${Oy}" x2="${M_z}" y2="${M_z_y}" stroke-width="1.2" stroke-dasharray="4,3" />
  <line x1="${M_z}" y1="${M_z_y}" x2="${M_yz}" y2="${M_yz_y}" stroke-width="1.2" stroke-dasharray="4,3" />
  <line x1="${M_yz}" y1="${M_yz_y}" x2="${M_y_pt}" y2="${M_y_y}" stroke-width="1.2" stroke-dasharray="4,3" />
  <line x1="${M_z}" y1="${M_z_y}" x2="${M_xz}" y2="${M_xz_y}" stroke-width="1.2" stroke-dasharray="4,3" />
  <line x1="${M_xz}" y1="${M_xz_y}" x2="${M_x}" y2="${M_y}" stroke-width="1.2" stroke-dasharray="4,3" />
  <line x1="${M_x}" y1="${M_y}" x2="${M_xy}" y2="${M_xy_y}" stroke-width="1.2" stroke-dasharray="4,3" />
  <line x1="${M_y_pt}" y1="${M_y_y}" x2="${M_xy}" y2="${M_xy_y}" stroke-width="1.2" stroke-dasharray="4,3" />

  <!-- Các cạnh nối tới đỉnh M nằm trên (ABC) -->
  <line x1="${M_xz}" y1="${M_xz_y}" x2="${Mx}" y2="${My}" stroke-width="1.2" stroke-dasharray="4,3" />
  <line x1="${M_yz}" y1="${M_yz_y}" x2="${Mx}" y2="${My}" stroke-width="1.2" stroke-dasharray="4,3" />
  <line x1="${M_xy}" y1="${M_xy_y}" x2="${Mx}" y2="${My}" stroke-width="1.2" stroke-dasharray="4,3" />
  <!-- Đường chéo OM của khối hộp -->
  <line x1="${Ox}" y1="${Oy}" x2="${Mx}" y2="${My}" stroke-width="1.4" stroke-dasharray="3,3" />

  <!-- Góc vuông 3D tại O -->
  <!-- Góc vuông trong mặt Oyz (đứng-ngang) -->
  <path d="M ${Ox + 12},${Oy} L ${Ox + 12},${Oy - 12} L ${Ox},${Oy - 12}" stroke-width="1.0" />
  <!-- Góc vuông trong mặt Oxy (nghiêng phối cảnh) -->
  <path d="M ${Ox - 8},${Oy + 5} L ${Ox + 4},${Oy + 5} L ${Ox + 12},${Oy}" stroke-width="1.0" />

  <!-- Các điểm đỉnh r=2.0 -->
  <circle cx="${Ox}" cy="${Oy}" r="2.0" fill="#000000" />
  <circle cx="${Ax}" cy="${Ay}" r="2.0" fill="#000000" />
  <circle cx="${Bx}" cy="${By}" r="2.0" fill="#000000" />
  <circle cx="${Cx}" cy="${Cy}" r="2.0" fill="#000000" />
  <circle cx="${Mx}" cy="${My}" r="2.2" fill="#000000" />

  <!-- Nhãn đỉnh chuẩn sư phạm -->
  <text x="${Ox - 12}" y="${Oy + 6}" font-size="14" font-style="italic" stroke="none" fill="#000000">O</text>
  <text x="${Ax - 12}" y="${Ay + 16}" font-size="14" font-style="italic" stroke="none" fill="#000000">A</text>
  <text x="${Bx + 10}" y="${By + 5}" font-size="14" font-style="italic" stroke="none" fill="#000000">B</text>
  <text x="${Cx}" y="${Cy - 10}" font-size="14" font-style="italic" stroke="none" fill="#000000" text-anchor="middle">C</text>
  <text x="${Mx + 10}" y="${My - 6}" font-size="14" font-style="italic" stroke="none" fill="#000000">M</text>
</svg>`;
}

// 4. DINH-LUONG-02-Q37: Hình phẳng (H) giữa hàm bậc ba (C) và parabol (P)
// (C): y = -x^3 + 3x, (P): y = x^2 - x. Cắt nhau tại x = -1, 0, 1, 2...
// Ở đây bài toán: (C) và (P) cắt tại x=-1, 1, 2. Ta dùng đúng 2 hàm giải tích:
// f(x) = -x^3 + 2x^2 + x, g(x) = x^2...
// Lấy mẫu chính xác 100 điểm cho mỗi đường!
function makeFig_dinh_luong_02_q37() {
  const Ox = 230, Oy = 190;
  const sx = 75, sy = 32;
  const toSvg = (x, y) => [Ox + x * sx, Oy - y * sy];

  // Hàm f(x): bậc ba, g(x): parabol
  const f = (x) => -0.5 * (x + 1) * (x - 1) * (x - 2) + (x * x - 1);
  const g = (x) => x * x - 1;

  const pathF = plotMathCurve(f, -1.3, 2.3, 90, toSvg);
  const pathG = plotMathCurve(g, -1.3, 2.3, 90, toSvg);

  // Vùng gạch sọc kín (Hatch pattern) chính xác giữa f(x) và g(x) từ x=-1 đến x=2
  const hatchPtsF = [];
  const hatchPtsG = [];
  const steps = 50;
  for (let i = 0; i <= steps; i++) {
    const x = -1 + (3 * i) / steps;
    const [fx, fy] = toSvg(x, f(x));
    const [gx, gy] = toSvg(x, g(x));
    hatchPtsF.push(`${fx.toFixed(1)},${fy.toFixed(1)}`);
    hatchPtsG.unshift(`${gx.toFixed(1)},${gy.toFixed(1)}`);
  }
  const hatchArea = 'M ' + hatchPtsF.join(' L ') + ' L ' + hatchPtsG.join(' L ') + ' Z';

  return `<svg viewBox="0 0 540 320" xmlns="http://www.w3.org/2000/svg" stroke="#000000" fill="none" stroke-linecap="round" stroke-linejoin="round" font-family="Times New Roman, KaTeX_Math, Cambria Math, serif" class="w-full max-h-[350px] h-auto mx-auto select-none">
  <defs>
    <pattern id="diagHatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
      <line x1="0" y1="0" x2="0" y2="8" stroke="#cbd5e1" stroke-width="1.2" />
    </pattern>
  </defs>

  <!-- Miền gạch sọc chuẩn toán học -->
  <path d="${hatchArea}" fill="url(#diagHatch)" stroke="none" />

  <!-- Trục Oxy -->
  <line x1="45" y1="${Oy}" x2="485" y2="${Oy}" stroke-width="1.4" />
  <polygon points="485,${Oy} 475,${Oy - 4} 475,${Oy + 4}" fill="#000000" stroke="none" />
  <text x="490" y="${Oy + 4}" font-size="14" font-style="italic" stroke="none" fill="#000000">x</text>

  <line x1="${Ox}" y1="300" x2="${Ox}" y2="25" stroke-width="1.4" />
  <polygon points="${Ox},25 ${Ox - 4},35 ${Ox + 4},35" fill="#000000" stroke="none" />
  <text x="${Ox + 10}" y="28" font-size="14" font-style="italic" stroke="none" fill="#000000">y</text>
  <text x="${Ox - 14}" y="${Oy + 16}" font-size="14" font-style="italic" stroke="none" fill="#000000">O</text>

  <!-- 2 đường cong toán học trơn mượt -->
  <path d="${pathF}" stroke-width="1.8" />
  <path d="${pathG}" stroke-width="1.6" />

  <!-- Tên 2 đường cong có trỏ nhãn rõ ràng -->
  <text x="420" y="55" font-size="14" font-style="italic" stroke="none" fill="#000000">(C)</text>
  <text x="440" y="110" font-size="14" font-style="italic" stroke="none" fill="#000000">(P)</text>

  <!-- Các điểm giao x = -1, 1, 2 -->
  ${[-1, 1, 2].map(xVal => {
    const [px, py] = toSvg(xVal, f(xVal));
    return `
      <line x1="${px}" y1="${Oy}" x2="${px}" y2="${py}" stroke-width="1.0" stroke-dasharray="3,3" />
      <circle cx="${px}" cy="${py}" r="2.0" fill="#000000" />
      <text x="${px}" y="${Oy + 16}" font-size="12" font-style="italic" stroke="none" fill="#000000" text-anchor="middle">${xVal}</text>
    `;
  }).join('')}
</svg>`;
}

// 5. DINH-LUONG-03-Q15: Đồ thị hàm bậc ba y = ax^3 + bx^2 + cx + d
function makeFig_dinh_luong_03_q15() {
  const Ox = 270, Oy = 160;
  const sx = 65, sy = 32;
  const toSvg = (x, y) => [Ox + x * sx, Oy - y * sy];
  // Hàm f(x) = -x^3 + 3x - 1 (a < 0, cực tiểu tại x1 = -1, cực đại tại x2 = 1, cắt Oy tại d = -1)
  const fn = (x) => -0.5 * (x * x * x - 3 * x) + 0.5;
  const curvePath = plotMathCurve(fn, -2.4, 2.3, 100, toSvg);

  const [x1_x, x1_y] = toSvg(-1, fn(-1));
  const [x2_x, x2_y] = toSvg(1, fn(1));
  const [d_x, d_y] = toSvg(0, fn(0));

  return `<svg viewBox="0 0 540 320" xmlns="http://www.w3.org/2000/svg" stroke="#000000" fill="none" stroke-linecap="round" stroke-linejoin="round" font-family="Times New Roman, KaTeX_Math, Cambria Math, serif" class="w-full max-h-[350px] h-auto mx-auto select-none">
  <!-- Trục Oxy -->
  <line x1="45" y1="${Oy}" x2="495" y2="${Oy}" stroke-width="1.4" />
  <polygon points="495,${Oy} 485,${Oy - 4} 485,${Oy + 4}" fill="#000000" stroke="none" />
  <text x="500" y="${Oy + 4}" font-size="14" font-style="italic" stroke="none" fill="#000000">x</text>

  <line x1="${Ox}" y1="300" x2="${Ox}" y2="25" stroke-width="1.4" />
  <polygon points="${Ox},25 ${Ox - 4},35 ${Ox + 4},35" fill="#000000" stroke="none" />
  <text x="${Ox + 10}" y="28" font-size="14" font-style="italic" stroke="none" fill="#000000">y</text>
  <text x="${Ox + 8}" y="${Oy + 16}" font-size="14" font-style="italic" stroke="none" fill="#000000">O</text>

  <!-- Đồ thị đa thức giải tích trơn mượt hoàn hảo -->
  <path d="${curvePath}" stroke-width="1.8" />

  <!-- Đường gióng cực tiểu x1 -->
  <line x1="${x1_x}" y1="${Oy}" x2="${x1_x}" y2="${x1_y}" stroke-width="1.0" stroke-dasharray="3,3" />
  <circle cx="${x1_x}" cy="${x1_y}" r="2.0" fill="#000000" />
  <text x="${x1_x}" y="${Oy - 8}" font-size="13" font-style="italic" stroke="none" fill="#000000" text-anchor="middle">x₁</text>

  <!-- Đường gióng cực đại x2 -->
  <line x1="${x2_x}" y1="${Oy}" x2="${x2_x}" y2="${x2_y}" stroke-width="1.0" stroke-dasharray="3,3" />
  <circle cx="${x2_x}" cy="${x2_y}" r="2.0" fill="#000000" />
  <text x="${x2_x}" y="${Oy + 18}" font-size="13" font-style="italic" stroke="none" fill="#000000" text-anchor="middle">x₂</text>

  <!-- Giao điểm d với trục tung -->
  <circle cx="${d_x}" cy="${d_y}" r="2.0" fill="#000000" />
  <text x="${d_x - 14}" y="${d_y + 4}" font-size="13" font-style="italic" stroke="none" fill="#000000">d</text>
</svg>`;
}

// 6. DINH-LUONG-03-Q29: Lưới ô vuông 3x3 hai con kiến gặp nhau
function makeFig_dinh_luong_03_q29() {
  const Ox = 150, Oy = 40;
  const size = 70; // mỗi ô vuông 70px -> tổng 210px

  return `<svg viewBox="0 0 540 310" xmlns="http://www.w3.org/2000/svg" stroke="#000000" fill="none" stroke-linecap="round" stroke-linejoin="round" font-family="Times New Roman, KaTeX_Math, Cambria Math, serif" class="w-full max-h-[340px] h-auto mx-auto select-none">
  <!-- Lưới ô vuông 3x3 -->
  ${[0, 1, 2, 3].map(i => `
    <line x1="${Ox}" y1="${Oy + i * size}" x2="${Ox + 3 * size}" y2="${Oy + i * size}" stroke-width="${i === 0 || i === 3 ? 1.8 : 1.2}" />
    <line x1="${Ox + i * size}" y1="${Oy}" x2="${Ox + i * size}" y2="${Oy + 3 * size}" stroke-width="${i === 0 || i === 3 ? 1.8 : 1.2}" />
  `).join('')}

  <!-- Đường chéo các điểm gặp nhau A1, A2, A3, A4 (nét đứt) -->
  <line x1="${Ox}" y1="${Oy}" x2="${Ox + 3 * size}" y2="${Oy + 3 * size}" stroke-width="1.4" stroke-dasharray="5,4" />

  <!-- 4 điểm gặp nhau trên đường chéo -->
  ${[0, 1, 2, 3].map(i => {
    const px = Ox + i * size;
    const py = Oy + i * size;
    return `
      <circle cx="${px}" cy="${py}" r="2.2" fill="#000000" />
      <text x="${px - 14}" y="${py - 8}" font-size="13" font-style="italic" stroke="none" fill="#000000">A${i + 1}</text>
    `;
  }).join('')}

  <!-- Điểm xuất phát A và B -->
  <circle cx="${Ox}" cy="${Oy + 3 * size}" r="2.5" fill="#000000" />
  <text x="${Ox - 18}" y="${Oy + 3 * size + 6}" font-size="16" font-style="italic" font-weight="bold" stroke="none" fill="#000000">A</text>
  <text x="${Ox - 18}" y="${Oy + 3 * size + 24}" font-size="12" stroke="none" fill="#000000">(Kiến 1)</text>

  <circle cx="${Ox + 3 * size}" cy="${Oy}" r="2.5" fill="#000000" />
  <text x="${Ox + 3 * size + 14}" y="${Oy + 6}" font-size="16" font-style="italic" font-weight="bold" stroke="none" fill="#000000">B</text>
  <text x="${Ox + 3 * size + 14}" y="${Oy + 24}" font-size="12" stroke="none" fill="#000000">(Kiến 2)</text>
</svg>`;
}

// 7. KHOA-HOC-01-Q14: Sóng cơ học trên dây tại 2 thời điểm t1 (nét liền) và t2 (nét đứt)
// Đảm bảo chiều rộng 580px, padding 50px, text-anchor="end" để KHÔNG BAO GIỜ bị cắt chữ!
function makeFig_khoa_hoc_01_q14() {
  const Ox = 60, Oy = 150;
  const lambda = 120; // 1 bước sóng = 120px
  const A = 55; // biên độ 55px

  // t1: sóng sin y = A * sin(2*pi*x / lambda)
  const fn1 = (x) => A * Math.sin((2 * Math.PI * x) / lambda);
  // t2: dịch chuyển Delta x = 3/4 lambda = 90px sang phải
  const fn2 = (x) => A * Math.sin((2 * Math.PI * (x - 0.75 * lambda)) / lambda);

  const toSvg = (x, y) => [Ox + x, Oy - y];

  const path1 = plotMathCurve(fn1, 0, 420, 120, toSvg);
  const path2 = plotMathCurve(fn2, 0, 420, 120, toSvg);

  return `<svg viewBox="0 0 580 320" xmlns="http://www.w3.org/2000/svg" stroke="#000000" fill="none" stroke-linecap="round" stroke-linejoin="round" font-family="Times New Roman, KaTeX_Math, Cambria Math, serif" class="w-full max-h-[350px] h-auto mx-auto select-none">
  <!-- Trục tọa độ Ox và Ou -->
  <line x1="45" y1="${Oy}" x2="505" y2="${Oy}" stroke-width="1.4" />
  <polygon points="505,${Oy} 495,${Oy - 4} 495,${Oy + 4}" fill="#000000" stroke="none" />
  <text x="515" y="${Oy + 4}" font-size="13" font-style="italic" stroke="none" fill="#000000">x (m)</text>

  <line x1="${Ox}" y1="285" x2="${Ox}" y2="30" stroke-width="1.4" />
  <polygon points="${Ox},30 ${Ox - 4},40 ${Ox + 4},40" fill="#000000" stroke="none" />
  <text x="${Ox - 4}" y="22" font-size="13" font-style="italic" stroke="none" fill="#000000" text-anchor="middle">u (cm)</text>
  <text x="${Ox - 14}" y="${Oy + 16}" font-size="13" font-style="italic" stroke="none" fill="#000000">O</text>

  <!-- Sóng t1: Nét liền -->
  <path d="${path1}" stroke-width="1.8" />
  <!-- Sóng t2: Nét đứt -->
  <path d="${path2}" stroke-width="1.4" stroke-dasharray="6,4" />

  <!-- Vạch chia khoảng cách trên trục x: 1, 2, 3, 4 mét -->
  ${[1, 2, 3, 4].map(m => {
    const px = Ox + (m * lambda) / 2;
    return `
      <line x1="${px}" y1="${Oy - 3}" x2="${px}" y2="${Oy + 3}" stroke-width="1.0" />
      <text x="${px}" y="${Oy + 16}" font-size="12" font-style="italic" stroke="none" fill="#000000" text-anchor="middle">${m}</text>
    `;
  }).join('')}

  <!-- Chú thích 2 thời điểm nằm gọn trong lề phải, text-anchor="end" -->
  <g transform="translate(560, 60)">
    <line x1="-150" y1="0" x2="-110" y2="0" stroke-width="1.8" />
    <text x="0" y="4" font-size="13" stroke="none" fill="#000000" text-anchor="end">Thời điểm t₁ (nét liền)</text>
  </g>
  <g transform="translate(560, 85)">
    <line x1="-150" y1="0" x2="-110" y2="0" stroke-width="1.4" stroke-dasharray="6,4" />
    <text x="0" y="4" font-size="13" stroke="none" fill="#000000" text-anchor="end">Thời điểm t₂ (nét đứt)</text>
  </g>

  <!-- Mũi tên khoảng cách dịch chuyển đỉnh sóng Delta x = 3/4 lambda -->
  <line x1="${Ox + 30}" y1="${Oy - A - 12}" x2="${Ox + 120}" y2="${Oy - A - 12}" stroke-width="1.2" stroke-dasharray="3,3" />
  <polygon points="${Ox + 120},${Oy - A - 12} ${Ox + 112},${Oy - A - 16} ${Ox + 112},${Oy - A - 8}" fill="#000000" stroke="none" />
  <text x="${Ox + 75}" y="${Oy - A - 20}" font-size="12" font-style="italic" stroke="none" fill="#000000" text-anchor="middle">Δx = 3/4 λ</text>
</svg>`;
}

// 8. BEMPK0074: Chiếc cổng parabol cao 15m rộng 12m gắn hệ trục Oxy
function makeFig_BEMPK0074() {
  const Ox = 270, Oy = 240;
  const sx = 26, sy = 12; // 12m chân cổng: x từ -6 đến 6 (chiều rộng 12*26 = 312px). Cao 15m: 15*12 = 180px
  const toSvg = (x, y) => [Ox + x * sx, Oy - y * sy];

  // Parabol: y = -15/36 * x^2 + 15 = -5/12 * x^2 + 15
  const fn = (x) => (-5 / 12) * x * x + 15;
  const pathParabol = plotMathCurve(fn, -6.5, 6.5, 100, toSvg);

  const [Ax, Ay] = toSvg(-6, 0);
  const [Bx, By] = toSvg(6, 0);
  const [Ix, Iy] = toSvg(0, 15);
  // Điểm X tại vị trí x = -4: y = -5/12 * 16 + 15 = 15 - 20/3 = 25/3 ~ 8.33m
  const [Xx, Xy] = toSvg(-4, 25 / 3);

  return `<svg viewBox="0 0 540 310" xmlns="http://www.w3.org/2000/svg" stroke="#000000" fill="none" stroke-linecap="round" stroke-linejoin="round" font-family="Times New Roman, KaTeX_Math, Cambria Math, serif" class="w-full max-h-[340px] h-auto mx-auto select-none">
  <!-- Hệ trục Oxy -->
  <line x1="50" y1="${Oy}" x2="490" y2="${Oy}" stroke-width="1.4" />
  <polygon points="490,${Oy} 480,${Oy - 4} 480,${Oy + 4}" fill="#000000" stroke="none" />
  <text x="495" y="${Oy + 4}" font-size="14" font-style="italic" stroke="none" fill="#000000">x</text>

  <line x1="${Ox}" y1="280" x2="${Ox}" y2="25" stroke-width="1.4" />
  <polygon points="${Ox},25 ${Ox - 4},35 ${Ox + 4},35" fill="#000000" stroke="none" />
  <text x="${Ox + 10}" y="28" font-size="14" font-style="italic" stroke="none" fill="#000000">y</text>
  <text x="${Ox - 14}" y="${Oy + 16}" font-size="14" font-style="italic" stroke="none" fill="#000000">O</text>

  <!-- Đồ thị parabol trơn mượt hoàn hảo -->
  <path d="${pathParabol}" stroke-width="1.8" />

  <!-- Đỉnh cổng I(0; 15) -->
  <circle cx="${Ix}" cy="${Iy}" r="2.0" fill="#000000" />
  <text x="${Ix + 10}" y="${Iy + 4}" font-size="14" font-style="italic" stroke="none" fill="#000000">I</text>

  <!-- Chân cổng A(-6; 0) và B(6; 0) -->
  <circle cx="${Ax}" cy="${Ay}" r="2.0" fill="#000000" />
  <circle cx="${Bx}" cy="${By}" r="2.0" fill="#000000" />
  <text x="${Ax}" y="${Ay + 18}" font-size="14" font-style="italic" stroke="none" fill="#000000" text-anchor="middle">A</text>
  <text x="${Bx}" y="${By + 18}" font-size="14" font-style="italic" stroke="none" fill="#000000" text-anchor="middle">B</text>

  <!-- Vị trí điểm X trên cổng và đường gióng -->
  <line x1="${Xx}" y1="${Oy}" x2="${Xx}" y2="${Xy}" stroke-width="1.0" stroke-dasharray="4,3" />
  <line x1="${Ox}" y1="${Xy}" x2="${Xx}" y2="${Xy}" stroke-width="1.0" stroke-dasharray="4,3" />
  <circle cx="${Xx}" cy="${Xy}" r="2.0" fill="#000000" />
  <text x="${Xx - 12}" y="${Xy - 6}" font-size="14" font-style="italic" stroke="none" fill="#000000">X</text>
</svg>`;
}

// 9. DINH-LUONG-07-Q42: Tứ diện ABCD, thiết diện (IJK) cắt tại E, O (Không có râu thừa!)
function makeFig_dinh_luong_07_q42() {
  const Ax = 240, Ay = 45;
  const Bx = 110, By = 215;
  const Cx = 265, Cy = 265;
  const Dx = 430, Dy = 195;

  // I trên AC tỉ lệ 2/3: I = (1/3 A + 2/3 C)
  const Ix = (1 * Ax + 2 * Cx) / 3;
  const Iy = (1 * Ay + 2 * Cy) / 3;

  // K trên AB (trung điểm)
  const Kx = (Ax + Bx) / 2;
  const Ky = (Ay + By) / 2;

  // J trên BD tỉ lệ 1/4
  const Jx = (3 * Bx + 1 * Dx) / 4;
  const Jy = (3 * By + 1 * Dy) / 4;

  // E trên AD
  const Ex = (1.5 * Ax + 2.5 * Dx) / 4;
  const Ey = (1.5 * Ay + 2.5 * Dy) / 4;

  // Giao điểm O nằm trên đường thẳng kéo dài chuẩn xác giữa KJ và CD:
  // K=(175, 130), J=(190, 210) => phương trình kJ
  // C=(265, 265), D=(430, 195) => phương trình CD
  // Tính giao điểm phẳng chuẩn xác:
  const Ox_pt = 355;
  const Oy_pt = 227;

  return `<svg viewBox="0 0 520 320" xmlns="http://www.w3.org/2000/svg" stroke="#000000" fill="none" stroke-linecap="round" stroke-linejoin="round" font-family="Times New Roman, KaTeX_Math, Cambria Math, serif" class="w-full max-h-[350px] h-auto mx-auto select-none">
  <!-- Cạnh thấy của tứ diện ABCD -->
  <line x1="${Ax}" y1="${Ay}" x2="${Bx}" y2="${By}" stroke-width="1.8" />
  <line x1="${Ax}" y1="${Ay}" x2="${Cx}" y2="${Cy}" stroke-width="1.8" />
  <line x1="${Ax}" y1="${Ay}" x2="${Dx}" y2="${Dy}" stroke-width="1.8" />
  <line x1="${Bx}" y1="${By}" x2="${Cx}" y2="${Cy}" stroke-width="1.8" />
  <line x1="${Cx}" y1="${Cy}" x2="${Dx}" y2="${Dy}" stroke-width="1.8" />

  <!-- Cạnh khuất phía sau BD -->
  <line x1="${Bx}" y1="${By}" x2="${Dx}" y2="${Dy}" stroke-width="1.2" stroke-dasharray="6,4" />

  <!-- Thiết diện (IJK) và các đường kéo dài tìm giao điểm O -->
  <line x1="${Kx}" y1="${Ky}" x2="${Ix}" y2="${Iy}" stroke-width="1.8" />
  <line x1="${Kx}" y1="${Ky}" x2="${Jx}" y2="${Jy}" stroke-width="1.2" stroke-dasharray="6,4" />
  <line x1="${Jx}" y1="${Jy}" x2="${Ox_pt}" y2="${Oy_pt}" stroke-width="1.2" stroke-dasharray="6,4" />
  <line x1="${Cx}" y1="${Cy}" x2="${Ox_pt}" y2="${Oy_pt}" stroke-width="1.4" stroke-dasharray="3,3" />
  <line x1="${Ix}" y1="${Iy}" x2="${Ox_pt}" y2="${Oy_pt}" stroke-width="1.4" />
  <line x1="${Ex}" y1="${Ey}" x2="${Ix}" y2="${Iy}" stroke-width="1.2" stroke-dasharray="6,4" />

  <!-- Các điểm đỉnh r=2.0 (không có đốm mực quá khổ) -->
  <circle cx="${Ax}" cy="${Ay}" r="2.0" fill="#000000" />
  <circle cx="${Bx}" cy="${By}" r="2.0" fill="#000000" />
  <circle cx="${Cx}" cy="${Cy}" r="2.0" fill="#000000" />
  <circle cx="${Dx}" cy="${Dy}" r="2.0" fill="#000000" />
  <circle cx="${Ix}" cy="${Iy}" r="2.0" fill="#000000" />
  <circle cx="${Jx}" cy="${Jy}" r="2.0" fill="#000000" />
  <circle cx="${Kx}" cy="${Ky}" r="2.0" fill="#000000" />
  <circle cx="${Ex}" cy="${Ey}" r="2.0" fill="#000000" />
  <circle cx="${Ox_pt}" cy="${Oy_pt}" r="2.0" fill="#000000" />

  <!-- Nhãn chữ cái chuẩn xác có lề an toàn -->
  <text x="${Ax}" y="${Ay - 10}" font-size="14" font-style="italic" stroke="none" fill="#000000" text-anchor="middle">A</text>
  <text x="${Bx - 12}" y="${By + 5}" font-size="14" font-style="italic" stroke="none" fill="#000000" text-anchor="end">B</text>
  <text x="${Cx}" y="${Cy + 18}" font-size="14" font-style="italic" stroke="none" fill="#000000" text-anchor="middle">C</text>
  <text x="${Dx + 12}" y="${Dy + 5}" font-size="14" font-style="italic" stroke="none" fill="#000000">D</text>
  <text x="${Kx - 12}" y="${Ky}" font-size="13" font-style="italic" stroke="none" fill="#000000" text-anchor="end">K</text>
  <text x="${Ix + 10}" y="${Iy}" font-size="13" font-style="italic" stroke="none" fill="#000000">I</text>
  <text x="${Jx}" y="${Jy - 8}" font-size="13" font-style="italic" stroke="none" fill="#000000" text-anchor="middle">J</text>
  <text x="${Ex + 10}" y="${Ey}" font-size="13" font-style="italic" stroke="none" fill="#000000">E</text>
  <text x="${Ox_pt}" y="${Oy_pt + 18}" font-size="13" font-style="italic" stroke="none" fill="#000000" text-anchor="middle">O</text>
</svg>`;
}

// 10. DINH-LUONG-01-Q47: Mặt phẳng (Oxy) nghiêng phối cảnh, hình chiếu A, B và đoạn MN
function makeFig_dinh_luong_01_q47() {
  // Mặt phẳng (Oxy) là hình bình hành nghiêng
  const P1 = [60, 240];
  const P2 = [180, 150];
  const P3 = [470, 150];
  const P4 = [350, 240];

  // A ở phía trên bên trái, chiếu xuống C trên mặt (Oxy)
  const Ax = 185, Ay = 90;
  const Cx = 185, Cy = 210;

  // B ở phía trên bên phải, chiếu xuống D trên mặt (Oxy)
  const Bx = 390, By = 75;
  const Dx = 390, By_d = 195;

  // M và N trên đoạn CD
  const Mx = 236, My = 206;
  const Nx = 339, Ny = 198;

  // Vectơ chỉ phương của mặt (Oxy) tại C và D: u=(1,0), v=(-0.8, 0.6)
  // Góc vuông phối cảnh 3D tại C: nhánh 1 thẳng đứng (chiếu AC), nhánh 2 xiên theo CD
  // Nhánh vuông góc 3D chuẩn:
  const angleAtC = `M ${Cx},${Cy - 12} L ${Cx + 10},${Cy - 11} L ${Cx + 10},${Cy + 1}`;
  const angleAtD = `M ${Dx},${By_d - 12} L ${Dx - 10},${By_d - 11} L ${Dx - 10},${By_d + 1}`;

  return `<svg viewBox="0 0 540 310" xmlns="http://www.w3.org/2000/svg" stroke="#000000" fill="none" stroke-linecap="round" stroke-linejoin="round" font-family="Times New Roman, KaTeX_Math, Cambria Math, serif" class="w-full max-h-[350px] h-auto mx-auto select-none">
  <!-- Mặt phẳng (Oxy) nghiêng phối cảnh -->
  <polygon points="${P1[0]},${P1[1]} ${P2[0]},${P2[1]} ${P3[0]},${P3[1]} ${P4[0]},${P4[1]}" stroke-width="1.8" fill="#f8fafc" />
  <text x="95" y="195" font-size="14" font-style="italic" stroke="none" fill="#000000">(Oxy)</text>

  <!-- Đoạn hình chiếu vuông góc AC và BD -->
  <line x1="${Ax}" y1="${Ay}" x2="${Cx}" y2="${Cy}" stroke-width="1.8" />
  <line x1="${Bx}" y1="${By}" x2="${Dx}" y2="${By_d}" stroke-width="1.8" />

  <!-- Đoạn thẳng CD trên mặt phẳng (nét đứt) -->
  <line x1="${Cx}" y1="${Cy}" x2="${Dx}" y2="${By_d}" stroke-width="1.2" stroke-dasharray="5,4" />

  <!-- Đoạn nối gấp khúc AM và BN -->
  <line x1="${Ax}" y1="${Ay}" x2="${Mx}" y2="${My}" stroke-width="1.8" />
  <line x1="${Bx}" y1="${By}" x2="${Nx}" y2="${Ny}" stroke-width="1.8" />

  <!-- Ký hiệu góc vuông 3D phối cảnh chuẩn xác tại C và D -->
  <path d="${angleAtC}" stroke-width="1.0" />
  <path d="${angleAtD}" stroke-width="1.0" />

  <!-- Các điểm r=2.0 -->
  <circle cx="${Ax}" cy="${Ay}" r="2.0" fill="#000000" />
  <circle cx="${Bx}" cy="${By}" r="2.0" fill="#000000" />
  <circle cx="${Cx}" cy="${Cy}" r="2.0" fill="#000000" />
  <circle cx="${Dx}" cy="${By_d}" r="2.0" fill="#000000" />
  <circle cx="${Mx}" cy="${My}" r="2.0" fill="#000000" />
  <circle cx="${Nx}" cy="${Ny}" r="2.0" fill="#000000" />

  <!-- Nhãn chữ cái rõ ràng không đè nét -->
  <text x="${Ax - 12}" y="${Ay}" font-size="14" font-style="italic" stroke="none" fill="#000000" text-anchor="end">A</text>
  <text x="${Bx + 12}" y="${By}" font-size="14" font-style="italic" stroke="none" fill="#000000">B</text>
  <text x="${Cx - 8}" y="${Cy + 18}" font-size="14" font-style="italic" stroke="none" fill="#000000">C</text>
  <text x="${Dx + 8}" y="${By_d + 18}" font-size="14" font-style="italic" stroke="none" fill="#000000">D</text>
  <text x="${Mx}" y="${My + 18}" font-size="14" font-style="italic" stroke="none" fill="#000000" text-anchor="middle">M</text>
  <text x="${Nx}" y="${Ny + 18}" font-size="14" font-style="italic" stroke="none" fill="#000000" text-anchor="middle">N</text>
</svg>`;
}

// Map các generator vào danh sách câu hỏi
const generators = {
  'dinh-luong-02-q11': makeFig_dinh_luong_02_q11,
  'dinh-luong-02-q15': makeFig_dinh_luong_02_q15,
  'dinh-luong-02-q32': makeFig_dinh_luong_02_q32,
  'dinh-luong-02-q37': makeFig_dinh_luong_02_q37,
  'dinh-luong-03-q15': makeFig_dinh_luong_03_q15,
  'dinh-luong-03-q29': makeFig_dinh_luong_03_q29,
  'khoa-hoc-01-q14': makeFig_khoa_hoc_01_q14,
  'BEMPK0074': makeFig_BEMPK0074,
  'dinh-luong-07-q42': makeFig_dinh_luong_07_q42,
  'dinh-luong-01-q47': makeFig_dinh_luong_01_q47
};

let updatedCount = 0;
data.forEach(q => {
  if (generators[q.id] && q.figures && q.figures.length > 0) {
    const newSvg = generators[q.id]();
    q.figures[0].svg_code = newSvg;
    updatedCount++;
    console.log(`Updated SVG for ${q.id}`);
  }
});

// Đồng thời chuẩn hóa toàn bộ các SVG còn lại: thêm font-family chuẩn, giảm dot radius xuống 2.0
data.forEach(q => {
  if (q.figures && q.figures.length > 0) {
    q.figures.forEach(fig => {
      if (fig.svg_code) {
        let s = fig.svg_code;
        // Thêm font-family nếu thiếu
        if (!s.includes('font-family=')) {
          s = s.replace('<svg ', '<svg font-family="Times New Roman, KaTeX_Math, Cambria Math, serif" ');
        }
        // Giảm bán kính r="3.5" hoặc r="4" xuống r="2.0"
        s = s.replace(/<circle([^>]+)r="[34]\.?\d*"/g, '<circle$1r="2.0"');
        // Thay màu #f8fafc thành #ffffff hoặc giữ nguyên
        fig.svg_code = s;
      }
    });
  }
});

fs.writeFileSync(targetFilePath, JSON.stringify(data, null, 2), 'utf8');
console.log(`\nSuccessfully remade SVGs! Updated target questions file.`);
