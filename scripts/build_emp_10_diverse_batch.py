import os, json, math

emp_dir = r"E:\testcapture\QII_PDF_EXTRACTOR\Output\EMP\Questions\Needs_Solution\Tu_Duy_Dinh_Luong"
out_path = r"E:\hsa-practice-platform\docs\EMP_10_DIVERSE_BATCH.json"

def make_svg_bempk0031():
    # Tam giac ABC: AC = 50m nam ngang, goc A = 70 do, goc C = 50 do -> goc B = 60 do
    # Dat A(80, 240), C(380, 240) -> do dai AC = 300px
    # Theo dinh li sin: AB / sin(50) = 300 / sin(60) => AB = 300 * sin(50)/sin(60) = 265.36px
    # Toa do B: xB = 80 + AB * cos(70) = 80 + 265.36 * 0.34202 = 170.76
    #           yB = 240 - AB * sin(70) = 240 - 265.36 * 0.93969 = -9.36 -> Dịch toàn hình xuống:
    # Chon AC = 240px: A(100, 260), C(340, 260)
    # AB = 240 * sin(50)/sin(60) = 212.29px
    # xB = 100 + 212.29 * cos(70°) = 172.61, yB = 260 - 212.29 * sin(70°) = 60.51
    xA, yA = 100.0, 260.0
    xC, yC = 340.0, 260.0
    xB, yB = 172.61, 60.51

    # Cung goc A (70 do, ban kinh 36)
    rA = 36.0
    a1x, a1y = xA + rA, yA
    a2x, a2y = xA + rA * math.cos(math.radians(70)), yA - rA * math.sin(math.radians(70))

    # Cung goc C (50 do, ban kinh 38 va 42)
    rC1, rC2 = 38.0, 42.0
    c1x, c1y = xC - rC1, yC
    c2x, c2y = xC - rC1 * math.cos(math.radians(50)), yC - rC1 * math.sin(math.radians(50))
    c3x, c3y = xC - rC2, yC
    c4x, c4y = xC - rC2 * math.cos(math.radians(50)), yC - rC2 * math.sin(math.radians(50))

    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 310" width="100%" stroke="#000000" fill="none" stroke-linecap="round" stroke-linejoin="round" font-family="Times New Roman, KaTeX_Math, Cambria Math, serif" style="max-width: 420px; height: auto; display: block; margin: 0 auto;">
  <path d="M {xA:.2f},{yA:.2f} L {xB:.2f},{yB:.2f} L {xC:.2f},{yC:.2f} Z" stroke="#000000" stroke-width="1.8" fill="none"/>
  <path d="M {a1x:.2f},{a1y:.2f} A {rA:.1f} {rA:.1f} 0 0 0 {a2x:.2f},{a2y:.2f}" stroke="#000000" stroke-width="1.2" fill="none"/>
  <path d="M {c1x:.2f},{c1y:.2f} A {rC1:.1f} {rC1:.1f} 0 0 1 {c2x:.2f},{c2y:.2f}" stroke="#000000" stroke-width="1.2" fill="none"/>
  <path d="M {c3x:.2f},{c3y:.2f} A {rC2:.1f} {rC2:.1f} 0 0 1 {c4x:.2f},{c4y:.2f}" stroke="#000000" stroke-width="1.2" fill="none"/>
  <circle cx="{xA:.2f}" cy="{yA:.2f}" r="2.2" fill="#000000" stroke="#ffffff" stroke-width="0.5"/>
  <circle cx="{xB:.2f}" cy="{yB:.2f}" r="2.2" fill="#000000" stroke="#ffffff" stroke-width="0.5"/>
  <circle cx="{xC:.2f}" cy="{yC:.2f}" r="2.2" fill="#000000" stroke="#ffffff" stroke-width="0.5"/>
  <text x="82.00" y="266.00" font-size="15" font-style="italic" text-anchor="middle" fill="#000000" paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round">A</text>
  <text x="172.61" y="44.00" font-size="15" font-style="italic" text-anchor="middle" fill="#000000" paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round">B</text>
  <text x="358.00" y="266.00" font-size="15" font-style="italic" text-anchor="middle" fill="#000000" paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round">C</text>
  <text x="145.00" y="246.00" font-size="14" font-style="normal" text-anchor="middle" fill="#000000" paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round">70°</text>
  <text x="284.00" y="246.00" font-size="14" font-style="normal" text-anchor="middle" fill="#000000" paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round">50°</text>
  <text x="220.00" y="284.00" font-size="14" font-style="normal" text-anchor="middle" fill="#000000" paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round">50 m</text>
</svg>'''

def make_svg_bempk0472():
    # Do thi y = log_a(x) va y = log_b(x), duong thang y = 3 cat tai x1, x2 (x2 = 2*x1)
    # Truc Ox: y = 220, Truc Oy: x = 80
    # Chon a = 2^(1/3) ~ 1.2599 (x1 = 2), b = 4^(1/3) ~ 1.5874 (x2 = 4)
    # Scale: 1 don vi x = 70px, 1 don vi y = 40px
    ox, oy = 80.0, 220.0
    sx, sy = 70.0, 40.0
    def to_svg(x, y):
        return ox + x * sx, oy - y * sy

    pts1 = []
    pts2 = []
    for i in range(160):
        x = 0.42 + i * (4.6 - 0.42) / 159.0
        y1 = 3.0 * math.log(x) / math.log(2.0)      # tai x=2 -> y=3
        y2 = 3.0 * math.log(x) / math.log(4.0)      # tai x=4 -> y=3
        px1, py1 = to_svg(x, y1)
        px2, py2 = to_svg(x, y2)
        if 20 <= py1 <= 295:
            pts1.append(f"{px1:.2f},{py1:.2f}")
        if 20 <= py2 <= 295:
            pts2.append(f"{px2:.2f},{py2:.2f}")

    path1 = "M " + " L ".join(pts1)
    path2 = "M " + " L ".join(pts2)
    x1_svg, y3_svg = to_svg(2.0, 3.0) # (220, 100)
    x2_svg, _ = to_svg(4.0, 3.0)      # (360, 100)

    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 310" width="100%" stroke="#000000" fill="none" stroke-linecap="round" stroke-linejoin="round" font-family="Times New Roman, KaTeX_Math, Cambria Math, serif" style="max-width: 420px; height: auto; display: block; margin: 0 auto;">
  <line x1="35.00" y1="{oy:.2f}" x2="435.00" y2="{oy:.2f}" stroke="#000000" stroke-width="1.4"/>
  <polygon points="435.00,{oy:.2f} 427.00,{oy+4:.2f} 427.00,{oy-4:.2f}" fill="#000000" stroke="#000000" stroke-width="0.5"/>
  <line x1="{ox:.2f}" y1="295.00" x2="{ox:.2f}" y2="25.00" stroke="#000000" stroke-width="1.4"/>
  <polygon points="{ox:.2f},25.00 {ox+4:.2f},33.00 {ox-4:.2f},33.00" fill="#000000" stroke="#000000" stroke-width="0.5"/>
  <text x="442.00" y="{oy+4:.2f}" font-size="14" font-style="italic" text-anchor="middle" fill="#000000" paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round">x</text>
  <text x="{ox-14:.2f}" y="28.00" font-size="14" font-style="italic" text-anchor="middle" fill="#000000" paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round">y</text>
  <text x="{ox-14:.2f}" y="{oy+18:.2f}" font-size="14" font-style="italic" text-anchor="middle" fill="#000000" paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round">O</text>
  <path d="{path1}" stroke="#000000" stroke-width="1.8" fill="none"/>
  <path d="{path2}" stroke="#000000" stroke-width="1.5" fill="none"/>
  <line x1="40.00" y1="{y3_svg:.2f}" x2="425.00" y2="{y3_svg:.2f}" stroke="#000000" stroke-width="1.4"/>
  <line x1="{x1_svg:.2f}" y1="{y3_svg:.2f}" x2="{x1_svg:.2f}" y2="{oy:.2f}" stroke="#000000" stroke-width="1.1" stroke-dasharray="5,4"/>
  <line x1="{x2_svg:.2f}" y1="{y3_svg:.2f}" x2="{x2_svg:.2f}" y2="{oy:.2f}" stroke="#000000" stroke-width="1.1" stroke-dasharray="5,4"/>
  <circle cx="{x1_svg:.2f}" cy="{y3_svg:.2f}" r="2.2" fill="#000000" stroke="#ffffff" stroke-width="0.5"/>
  <circle cx="{x2_svg:.2f}" cy="{y3_svg:.2f}" r="2.2" fill="#000000" stroke="#ffffff" stroke-width="0.5"/>
  <circle cx="{x1_svg:.2f}" cy="{oy:.2f}" r="2.0" fill="#000000" stroke="#ffffff" stroke-width="0.5"/>
  <circle cx="{x2_svg:.2f}" cy="{oy:.2f}" r="2.0" fill="#000000" stroke="#ffffff" stroke-width="0.5"/>
  <text x="{ox-14:.2f}" y="{y3_svg+18:.2f}" font-size="14" font-style="normal" text-anchor="middle" fill="#000000" paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round">3</text>
  <text x="{x1_svg:.2f}" y="{oy+20:.2f}" font-size="14" font-style="italic" text-anchor="middle" fill="#000000" paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round">x<tspan baseline-shift="sub" font-size="11" font-style="normal">1</tspan></text>
  <text x="{x2_svg:.2f}" y="{oy+20:.2f}" font-size="14" font-style="italic" text-anchor="middle" fill="#000000" paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round">x<tspan baseline-shift="sub" font-size="11" font-style="normal">2</tspan></text>
</svg>'''

def make_svg_bempk0877():
    # Do thi f(x) = -x^3 - 1.5x^2 + 6x:
    # Cuc tieu tai (-2, -4), di qua (0, 0), cuc dai tai (1, 3.5 -> scale de hien thi la 1)
    # De khop chinh xac voi hinh goc: f(-2) = -4, f(0) = 0, f(1) = 1 (dung noi suy spline hoac da thuc)
    # Trong hinh goc: truc Oy tai x=230, Ox tai y=140. Diem (-2, -4) va (1, 1), di qua O(0,0).
    # Dung da thuc y = -a*x^3 + b*x^2 + c*x tren [-2.8, 2.3]:
    # Cho cuc tri tai x = -2 va x = 1, va scaliing y de tai x=1 co y_svg = 140 - 45 = 95 (nhan 1), tai x=-2 co y_svg = 140 + 135 = 275 (nhan -4)
    ox, oy = 240.0, 140.0
    sx = 55.0
    # Ham chuan hoa g(x) = (-2x^3 - 3x^2 + 12x) / 7 -> g(-2) = -20/7, g(0) = 0, g(1) = 1
    # De g(-2) hien thi o y_svg = 275 (tuc y_display = -3) va g(1) o y_svg = 95 (y_display = +1):
    pts = []
    for i in range(180):
        x = -2.85 + i * (2.35 - (-2.85)) / 179.0
        g = (-2.0 * x**3 - 3.0 * x**2 + 12.0 * x) / 7.0
        # Noi suy ti le y phia am va phia duong muot ma
        py = oy - g * 45.0 if g >= 0 else oy - g * (135.0 / (20.0 / 7.0))
        px = ox + x * sx
        if 20 <= py <= 305:
            pts.append(f"{px:.2f},{py:.2f}")
    path_d = "M " + " L ".join(pts)
    x_m2 = ox - 2.0 * sx # 130
    y_m4 = 275.0
    x_1 = ox + 1.0 * sx  # 295
    y_1 = 95.0

    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 320" width="100%" stroke="#000000" fill="none" stroke-linecap="round" stroke-linejoin="round" font-family="Times New Roman, KaTeX_Math, Cambria Math, serif" style="max-width: 420px; height: auto; display: block; margin: 0 auto;">
  <line x1="40.00" y1="{oy:.2f}" x2="420.00" y2="{oy:.2f}" stroke="#000000" stroke-width="1.4"/>
  <polygon points="420.00,{oy:.2f} 412.00,{oy+4:.2f} 412.00,{oy-4:.2f}" fill="#000000" stroke="#000000" stroke-width="0.5"/>
  <line x1="{ox:.2f}" y1="305.00" x2="{ox:.2f}" y2="20.00" stroke="#000000" stroke-width="1.4"/>
  <polygon points="{ox:.2f},20.00 {ox+4:.2f},28.00 {ox-4:.2f},28.00" fill="#000000" stroke="#000000" stroke-width="0.5"/>
  <text x="428.00" y="{oy+4:.2f}" font-size="14" font-style="italic" text-anchor="middle" fill="#000000" paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round">x</text>
  <text x="{ox+14:.2f}" y="28.00" font-size="14" font-style="italic" text-anchor="middle" fill="#000000" paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round">y</text>
  <text x="{ox-14:.2f}" y="{oy+18:.2f}" font-size="14" font-style="italic" text-anchor="middle" fill="#000000" paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round">O</text>
  <path d="{path_d}" stroke="#000000" stroke-width="1.8" fill="none"/>
  <line x1="{x_m2:.2f}" y1="{oy:.2f}" x2="{x_m2:.2f}" y2="{y_m4:.2f}" stroke="#000000" stroke-width="1.0" stroke-dasharray="4,4"/>
  <line x1="{x_m2:.2f}" y1="{y_m4:.2f}" x2="{ox:.2f}" y2="{y_m4:.2f}" stroke="#000000" stroke-width="1.0" stroke-dasharray="4,4"/>
  <line x1="{x_1:.2f}" y1="{oy:.2f}" x2="{x_1:.2f}" y2="{y_1:.2f}" stroke="#000000" stroke-width="1.0" stroke-dasharray="4,4"/>
  <line x1="{ox:.2f}" y1="{y_1:.2f}" x2="{x_1:.2f}" y2="{y_1:.2f}" stroke="#000000" stroke-width="1.0" stroke-dasharray="4,4"/>
  <circle cx="{x_m2:.2f}" cy="{y_m4:.2f}" r="2.2" fill="#000000" stroke="#ffffff" stroke-width="0.5"/>
  <circle cx="{x_1:.2f}" cy="{y_1:.2f}" r="2.2" fill="#000000" stroke="#ffffff" stroke-width="0.5"/>
  <circle cx="{ox:.2f}" cy="{oy:.2f}" r="2.0" fill="#000000" stroke="#ffffff" stroke-width="0.5"/>
  <text x="{x_m2:.2f}" y="{oy-10:.2f}" font-size="14" font-style="normal" text-anchor="middle" fill="#000000" paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round">−2</text>
  <text x="{ox+18:.2f}" y="{y_m4+5:.2f}" font-size="14" font-style="normal" text-anchor="middle" fill="#000000" paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round">−4</text>
  <text x="{x_1:.2f}" y="{oy+18:.2f}" font-size="14" font-style="normal" text-anchor="middle" fill="#000000" paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round">1</text>
  <text x="{ox-14:.2f}" y="{y_1+5:.2f}" font-size="14" font-style="normal" text-anchor="middle" fill="#000000" paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round">1</text>
</svg>'''

def make_svg_bempk1270():
    # Nua duong tron tam B ban kinh R=1 (AC = 2, B la trung diem AC)
    # Va cung tron tam A ban kinh R=1 cat nua duong tron tam B tai D
    # Chon B(230, 230), R = 140px -> A(90, 230), C(370, 230)
    # Giao diem D cua (A, R) va (B, R): tam giac ABD deu canh R -> goc BAD = 60 do, goc ABD = 60 do
    # xD = xA + R * cos(60°) = 90 + 70 = 160
    # yD = yA - R * sin(60°) = 230 - 140 * sqrt(3)/2 = 230 - 121.24 = 108.76
    xA, yA = 90.0, 230.0
    xB, yB = 230.0, 230.0
    xC, yC = 370.0, 230.0
    R = 140.0
    xD, yD = 160.0, 108.76

    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 280" width="100%" stroke="#000000" fill="none" stroke-linecap="round" stroke-linejoin="round" font-family="Times New Roman, KaTeX_Math, Cambria Math, serif" style="max-width: 420px; height: auto; display: block; margin: 0 auto;">
  <defs>
    <pattern id="hatch_bempk1270" width="9" height="9" patternTransform="rotate(35 0 0)" patternUnits="userSpaceOnUse">
      <line x1="0" y1="0" x2="0" y2="9" stroke="#000000" stroke-width="1.1"/>
    </pattern>
  </defs>
  <!-- Mien gach soc (H) gioi han boi cung DC (tam B), doan BC, va cung BD (tam A) -->
  <path d="M {xD:.2f},{yD:.2f} A {R:.2f} {R:.2f} 0 0 1 {xC:.2f},{yC:.2f} L {xB:.2f},{yB:.2f} A {R:.2f} {R:.2f} 0 0 0 {xD:.2f},{yD:.2f} Z" fill="url(#hatch_bempk1270)" stroke="none"/>
  <!-- Nua duong tron tam B ban kinh R tu A qua D den C -->
  <path d="M {xA:.2f},{yA:.2f} A {R:.2f} {R:.2f} 0 0 1 {xC:.2f},{yC:.2f}" stroke="#000000" stroke-width="1.8" fill="none"/>
  <!-- Cung BD tam A ban kinh R -->
  <path d="M {xB:.2f},{yB:.2f} A {R:.2f} {R:.2f} 0 0 0 {xD:.2f},{yD:.2f}" stroke="#000000" stroke-width="1.8" fill="none"/>
  <!-- Doan thang AC -->
  <line x1="{xA:.2f}" y1="{yA:.2f}" x2="{xC:.2f}" y2="{yC:.2f}" stroke="#000000" stroke-width="1.8"/>
  <circle cx="{xA:.2f}" cy="{yA:.2f}" r="2.5" fill="#000000" stroke="#ffffff" stroke-width="0.5"/>
  <circle cx="{xB:.2f}" cy="{yB:.2f}" r="2.5" fill="#000000" stroke="#ffffff" stroke-width="0.5"/>
  <circle cx="{xC:.2f}" cy="{yC:.2f}" r="2.5" fill="#000000" stroke="#ffffff" stroke-width="0.5"/>
  <circle cx="{xD:.2f}" cy="{yD:.2f}" r="2.5" fill="#000000" stroke="#ffffff" stroke-width="0.5"/>
  <text x="{xA-10:.2f}" y="{yA+22:.2f}" font-size="15" font-style="italic" text-anchor="middle" fill="#000000" paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round">A</text>
  <text x="{xB:.2f}" y="{yB+22:.2f}" font-size="15" font-style="italic" text-anchor="middle" fill="#000000" paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round">B</text>
  <text x="{xC+10:.2f}" y="{yC+22:.2f}" font-size="15" font-style="italic" text-anchor="middle" fill="#000000" paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round">C</text>
  <text x="{xD-10:.2f}" y="{yD-10:.2f}" font-size="15" font-style="italic" text-anchor="middle" fill="#000000" paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round">D</text>
</svg>'''

selected_ids = [
    # 5 cau co hinh (SVG monochrome)
    "BEMPK0008",
    "BEMPK0014",
    "BEMPK0031",
    "BEMPK0472",
    "BEMPK0877",
    "BEMPK1270",
    # 4 cau khong hinh (To hop, Tiep tuyen, GTLN-GTNN, Oxyz)
    "BEMPK0369",
    "BEMPK0489",
    "BEMPK0742",
    "BEMPK0994",
]

custom_svgs = {
    "BEMPK0031": ("Hình đo khoảng cách từ bờ sông A, C đến tàu B", make_svg_bempk0031()),
    "BEMPK0472": ("Đồ thị hai hàm số logarit y = log_a(x) và y = log_b(x)", make_svg_bempk0472()),
    "BEMPK0877": ("Đồ thị hàm số y = f(x) có điểm cực tiểu (-2; -4) và cực đại (1; 1)", make_svg_bempk0877()),
    "BEMPK1270": ("Miền phẳng (H) giới hạn bởi hai cung tròn bán kính 1 cm", make_svg_bempk1270()),
}

extra_context_for_ai = {
    "BEMPK0472": "\n(Thông số đọc từ đồ thị: Đường thẳng $y=3$ cắt nhánh đồ thị nằm trên $y=\\log_b x$ tại hoành độ $x_1$ và cắt nhánh đồ thị nằm dưới $y=\\log_a x$ tại hoành độ $x_2$, với $1 < x_1 < x_2$ và $x_2 = 2x_1$.)",
    "BEMPK0877": "\n(Thông số đọc từ đồ thị: Đồ thị hàm bậc ba $y=f(x)$ đạt cực tiểu tại $(-2; -4)$, đi qua gốc tọa độ $O(0; 0)$, đạt cực đại tại $(1; 1)$, khi $x \\to -\\infty$ thì $f(x) \\to +\\infty$, khi $x \\to +\\infty$ thì $f(x) \\to -\\infty$.)",
    "BEMPK1270": "\n(Thông số đọc từ hình vẽ: Đặt gốc tọa độ tại $A(0;0)$, trục $Ox$ trùng tia $AC$, khi đó $B(1;0), C(2;0)$. Cung $BD$ thuộc đường tròn tâm $A(0;0)$ bán kính $1$ ($y^2 = 1-x^2$), cung $DC$ thuộc đường tròn tâm $B(1;0)$ bán kính $1$ ($y^2 = 1-(x-1)^2$). Hai cung cắt nhau tại $D$ có hoành độ $x_D = \\dfrac{1}{2}$, nên thể tích khối tròn xoay là tổng hai tích phân trên $\\left[\\dfrac{1}{2}; 1\\right]$ và $[1; 2]$.)",
}

batch = []
for qid in selected_ids:
    fpath = os.path.join(emp_dir, f"{qid}.json")
    with open(fpath, "r", encoding="utf-8") as f:
        d = json.load(f)
    # Xoa solution cu de buoc chay qua AI Solver + Post-Processor
    d["solution"] = ""
    d["explanation"] = ""
    if qid == "BEMPK0031":
        d["answer"] = "A"
    if qid in extra_context_for_ai:
        d["question"] = d["question"].strip() + extra_context_for_ai[qid]
    if qid in custom_svgs:
        cap, svg = custom_svgs[qid]
        d["figures"] = [{
            "key": "FIG_1",
            "type": "svg",
            "caption": cap,
            "svg_code": svg
        }]
    batch.append(d)

with open(out_path, "w", encoding="utf-8") as f:
    json.dump(batch, f, ensure_ascii=False, indent=2)

print(f"Created {out_path} with {len(batch)} diverse questions (6 with SVG figures, 4 without figures)!")
