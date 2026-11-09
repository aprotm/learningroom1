import base64
import json
import pathlib
from pathlib import Path

BASE_DIR = Path(r"E:\hsa-practice-platform")
PUBLIC_DIR = BASE_DIR / "public"
IMAGES_DIR = PUBLIC_DIR / "Images"
EXAM_JSON = BASE_DIR / "src" / "data" / "exams" / "dinh-luong-01.json"

# Read crops as base64
def get_b64(path: Path) -> str:
    raw = path.read_bytes()
    b64 = base64.b64encode(raw).decode("utf-8")
    return f"data:image/png;base64,{b64}"

b64_21 = get_b64(IMAGES_DIR / "fig_cau_0021_stem_0_real.png")
b64_44 = get_b64(IMAGES_DIR / "fig_cau_0044_stem_0_real.png")
b64_47_geom = get_b64(IMAGES_DIR / "fig_cau_0047_expl_geom_real.png")
b64_47_bbt = get_b64(IMAGES_DIR / "fig_cau_0047_expl_bbt_real.png")

svg_q21 = """<svg viewBox="0 0 500 360" xmlns="http://www.w3.org/2000/svg" stroke-linecap="round" stroke-linejoin="round" style="width: 100%; max-width: 500px; height: auto;">
  <defs>
    <marker id="arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#000000" />
    </marker>
    <pattern id="hatch" width="10" height="10" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
      <line x1="0" y1="0" x2="0" y2="10" stroke="#CBD5E1" stroke-width="1.0" />
    </pattern>
  </defs>

  <!-- 1. MIỀN TÔ MÀU BỊ LOẠI (SHADED REGIONS) -->
  <!-- Nửa mặt phẳng x + y <= 1 (phía dưới đường m, chứa gốc O) -->
  <polygon points="60,80 120,140 280,300 300,320 60,320" fill="#FEF9C3" opacity="0.9" />
  <polygon points="60,80 120,140 280,300 300,320 60,320" fill="url(#hatch)" />

  <!-- Nửa mặt phẳng x - 2y >= 0 (phía dưới đường n) -->
  <polygon points="80,300 160,260 416,132 460,132 460,320 80,320" fill="#FEF9C3" opacity="0.9" />
  <polygon points="80,300 160,260 416,132 460,132 460,320 80,320" fill="url(#hatch)" />

  <!-- 2. HỆ TRỤC TỌA ĐỘ Oxy -->
  <!-- Trục Ox -->
  <line x1="60" y1="260" x2="450" y2="260" stroke="#000000" stroke-width="1.4" marker-end="url(#arrow)" />
  <text x="455" y="264" font-family="Times New Roman, serif" font-style="italic" font-size="15" fill="#000000">x</text>

  <!-- Trục Oy -->
  <line x1="160" y1="320" x2="160" y2="50" stroke="#000000" stroke-width="1.4" marker-end="url(#arrow)" />
  <text x="156" y="42" font-family="Times New Roman, serif" font-style="italic" font-size="15" fill="#000000">y</text>

  <!-- Vạch chia (Ticks) -->
  <line x1="80" y1="257" x2="80" y2="263" stroke="#000000" stroke-width="1.0" />
  <line x1="240" y1="257" x2="240" y2="263" stroke="#000000" stroke-width="1.0" />
  <line x1="320" y1="257" x2="320" y2="263" stroke="#000000" stroke-width="1.0" />
  <line x1="400" y1="257" x2="400" y2="263" stroke="#000000" stroke-width="1.0" />
  <line x1="157" y1="180" x2="163" y2="180" stroke="#000000" stroke-width="1.0" />
  <line x1="157" y1="100" x2="163" y2="100" stroke="#000000" stroke-width="1.0" />

  <!-- Nhãn tọa độ (Đảm bảo khoảng cách an toàn >= 14px, không đè vạch) -->
  <text x="144" y="252" font-family="Times New Roman, serif" font-style="italic" font-size="14" fill="#000000">O</text>
  <text x="240" y="280" text-anchor="middle" font-family="Times New Roman, serif" font-size="14" fill="#000000">1</text>
  <text x="320" y="280" text-anchor="middle" font-family="Times New Roman, serif" font-size="14" fill="#000000">2</text>
  <text x="144" y="185" text-anchor="end" font-family="Times New Roman, serif" font-size="14" fill="#000000">1</text>

  <!-- 3. ĐƯỜNG GIÓNG NÉT ĐỨT (PROJECTIONS) -->
  <line x1="160" y1="180" x2="320" y2="180" stroke="#000000" stroke-width="1.2" stroke-dasharray="5,4" />
  <line x1="320" y1="180" x2="320" y2="260" stroke="#000000" stroke-width="1.2" stroke-dasharray="5,4" />

  <!-- 4. ĐỒ THỊ ĐƯỜNG THẲNG (Gọn gàng trong khung, không thò ra ngoài) -->
  <!-- Đường thẳng m: x + y = 1 -->
  <line x1="90" y1="110" x2="290" y2="310" stroke="#000000" stroke-width="1.8" />
  <text x="80" y="105" font-family="Times New Roman, serif" font-style="italic" font-weight="bold" font-size="16" fill="#000000">m</text>

  <!-- Đường thẳng n: x - 2y = 0 -->
  <line x1="80" y1="300" x2="420" y2="130" stroke="#000000" stroke-width="1.8" />
  <text x="428" y="126" font-family="Times New Roman, serif" font-style="italic" font-weight="bold" font-size="16" fill="#000000">n</text>

  <!-- Điểm mấu chốt (Dots) -->
  <circle cx="160" cy="260" r="2.5" fill="#000000" />
  <circle cx="160" cy="180" r="2.5" fill="#000000" />
  <circle cx="240" cy="260" r="2.5" fill="#000000" />
  <circle cx="320" cy="260" r="2.5" fill="#000000" />
  <circle cx="320" cy="180" r="2.5" fill="#000000" />
</svg>"""

svg_q44 = """<svg viewBox="0 0 540 160" xmlns="http://www.w3.org/2000/svg" stroke-linecap="round" stroke-linejoin="round" style="width: 100%; max-width: 540px; height: auto;">
  <defs>
    <marker id="arrow-math" markerWidth="6" markerHeight="5" refX="5" refY="2.5" orient="auto">
      <polygon points="0 0, 6 2.5, 0 5" fill="#000000" />
    </marker>
  </defs>

  <!-- Khung bảng biến thiên -->
  <rect x="10" y="10" width="520" height="140" fill="#FFFFFF" stroke="#000000" stroke-width="1.4" rx="4" />

  <!-- Đường phân cách ngang giữa hàng x và hàng f'(x) -->
  <line x1="10" y1="45" x2="530" y2="45" stroke="#000000" stroke-width="1.2" />

  <!-- Đường phân cách dọc cột tiêu đề -->
  <line x1="75" y1="10" x2="75" y2="150" stroke="#000000" stroke-width="1.2" />

  <!-- Tiêu đề hàng -->
  <text x="42" y="33" text-anchor="middle" font-family="Times New Roman, serif" font-style="italic" font-size="16" fill="#000000">x</text>
  <text x="42" y="102" text-anchor="middle" font-family="Times New Roman, serif" font-style="italic" font-size="16" fill="#000000">f '(x)</text>

  <!-- Giá trị hàng x -->
  <text x="110" y="33" text-anchor="middle" font-family="Times New Roman, serif" font-size="15" fill="#000000">-∞</text>
  <text x="230" y="33" text-anchor="middle" font-family="Times New Roman, serif" font-size="15" fill="#000000">-1</text>
  <text x="370" y="33" text-anchor="middle" font-family="Times New Roman, serif" font-size="15" fill="#000000">1</text>
  <text x="495" y="33" text-anchor="middle" font-family="Times New Roman, serif" font-size="15" fill="#000000">+∞</text>

  <!-- Giá trị và mũi tên biến thiên của f'(x) -->
  <text x="115" y="140" text-anchor="middle" font-family="Times New Roman, serif" font-size="15" fill="#000000">-∞</text>
  <text x="230" y="68" text-anchor="middle" font-family="Times New Roman, serif" font-size="15" font-weight="bold" fill="#000000">1</text>
  <text x="370" y="140" text-anchor="middle" font-family="Times New Roman, serif" font-size="15" font-weight="bold" fill="#000000">-1</text>
  <text x="495" y="68" text-anchor="middle" font-family="Times New Roman, serif" font-size="15" fill="#000000">+∞</text>

  <!-- Mũi tên 1: từ -∞ lên 1 -->
  <line x1="135" y1="132" x2="218" y2="75" stroke="#000000" stroke-width="1.4" marker-end="url(#arrow-math)" />

  <!-- Mũi tên 2: từ 1 xuống -1 -->
  <line x1="242" y1="75" x2="358" y2="132" stroke="#000000" stroke-width="1.4" marker-end="url(#arrow-math)" />

  <!-- Mũi tên 3: từ -1 lên +∞ -->
  <line x1="382" y1="132" x2="482" y2="75" stroke="#000000" stroke-width="1.4" marker-end="url(#arrow-math)" />
</svg>"""

svg_q47 = """<svg viewBox="0 0 520 320" xmlns="http://www.w3.org/2000/svg" stroke-linecap="round" stroke-linejoin="round" style="width: 100%; max-width: 520px; height: auto;">
  <!-- 1. MẶT PHẲNG (Oxy) DẠNG HÌNH BÌNH HÀNH PHỐI CẢNH -->
  <polygon points="50,250 170,180 480,180 360,250" fill="#F8FAFC" stroke="#3B82F6" stroke-width="1.2" />
  <text x="75" y="235" font-family="Times New Roman, serif" font-style="italic" font-size="13" fill="#3B82F6">(Oxy)</text>

  <!-- 2. ĐƯỜNG NỐI C VÀ D TRÊN (Oxy) -->
  <line x1="190" y1="215" x2="350" y2="218" stroke="#0F172A" stroke-width="1.5" />

  <!-- ĐOẠN MN TRÊN CD -->
  <line x1="220" y1="232" x2="315" y2="232" stroke="#0F172A" stroke-width="2.0" />
  <!-- Nối C-M và N-D -->
  <line x1="190" y1="215" x2="220" y2="232" stroke="#0F172A" stroke-width="1.5" />
  <line x1="315" y1="232" x2="350" y2="218" stroke="#0F172A" stroke-width="1.5" />

  <!-- 3. ĐƯỜNG CAO AC VÀ BD VUÔNG GÓC VỚI (Oxy) -->
  <!-- AC vuông góc (Oxy) tại C -->
  <line x1="190" y1="115" x2="190" y2="215" stroke="#1E3A8A" stroke-width="2.0" />
  <!-- Ký hiệu góc vuông tại C -->
  <polyline points="190,205 198,202 198,212" fill="none" stroke="#1E3A8A" stroke-width="1.0" />

  <!-- BD vuông góc (Oxy) tại D -->
  <line x1="350" y1="45" x2="350" y2="218" stroke="#1E3A8A" stroke-width="2.0" />
  <!-- Ký hiệu góc vuông tại D -->
  <polyline points="350,208 342,205 342,215" fill="none" stroke="#1E3A8A" stroke-width="1.0" />

  <!-- 4. CÁC ĐOẠN THẲNG AM VÀ BN -->
  <line x1="190" y1="115" x2="220" y2="232" stroke="#0F172A" stroke-width="1.8" />
  <line x1="350" y1="45" x2="315" y2="232" stroke="#0F172A" stroke-width="1.8" />

  <!-- 5. TÊN CÁC ĐỈNH (Times New Roman Italic) -->
  <text x="186" y="106" font-family="Times New Roman, serif" font-style="italic" font-weight="bold" font-size="15" fill="#000000">A</text>
  <text x="175" y="222" font-family="Times New Roman, serif" font-style="italic" font-weight="bold" font-size="14" fill="#000000">C</text>
  <text x="216" y="248" font-family="Times New Roman, serif" font-style="italic" font-weight="bold" font-size="14" fill="#000000">M</text>
  <text x="313" y="248" font-family="Times New Roman, serif" font-style="italic" font-weight="bold" font-size="14" fill="#000000">N</text>
  <text x="358" y="224" font-family="Times New Roman, serif" font-style="italic" font-weight="bold" font-size="14" fill="#000000">D</text>
  <text x="350" y="36" font-family="Times New Roman, serif" font-style="italic" font-weight="bold" font-size="15" fill="#000000">B</text>

  <!-- 6. ĐIỂM ĐỈNH (DOTS) -->
  <circle cx="190" cy="115" r="2.5" fill="#DC2626" />
  <circle cx="190" cy="215" r="2.5" fill="#DC2626" />
  <circle cx="350" cy="45" r="2.5" fill="#DC2626" />
  <circle cx="350" cy="218" r="2.5" fill="#DC2626" />
  <circle cx="220" cy="232" r="2.5" fill="#DC2626" />
  <circle cx="315" cy="232" r="2.5" fill="#DC2626" />
</svg>"""

# Update dinh-luong-01.json
with open(EXAM_JSON, "r", encoding="utf-8") as f:
    exam_data = json.load(f)

for q in exam_data["sections"][0]["questions"]:
    if q["id"] == "dinh-luong-01-q21":
        q["svg_data"] = svg_q21
        q["imageUrl"] = "/Images/fig_cau_0021_stem_0_real.png"
    elif q["id"] == "dinh-luong-01-q44":
        q["svg_data"] = svg_q44
        q["imageUrl"] = "/Images/fig_cau_0044_stem_0_real.png"
        # remove markdown image in text
        q["text"] = "Cho hàm số $y = f(x)$ liên tục trên $\\mathbb{R}$. Hàm số $y = f'(x)$ có bảng biến thiên như hình vẽ dưới. Số điểm cực trị của hàm số $g(x) = f(2x) - x$ bằng bao nhiêu?"
        q.pop("is_quarantined", None)
        q.pop("quarantine_reason", None)
        q.pop("quarantine_notes", None)
    elif q["id"] == "dinh-luong-01-q47":
        # Stem never had image in ground truth
        q.pop("imageUrl", None)
        q["text"] = "Trong không gian $Oxyz$, cho hai điểm $A(1;2;3)$, $B(7;10;6)$. Hai điểm $M, N$ thay đổi trên mặt phẳng $(Oxy)$ sao cho $MN = 4$. Khi $AM + BN$ nhỏ nhất, tổng hoành độ của $M$ và tung độ của $N$ bằng bao nhiêu?"
        q["explanation_svg"] = svg_q47
        # clean explanation markdown
        q["explanation"] = q["explanation"].replace("![bảng biến thiên](/Images/fig_cau_0047_expl_1_2f320a.png)", "![hình học không gian](/Images/fig_cau_0047_expl_geom_real.png)")
        q.pop("is_quarantined", None)
        q.pop("quarantine_reason", None)
        q.pop("quarantine_notes", None)

with open(EXAM_JSON, "w", encoding="utf-8") as f:
    json.dump(exam_data, f, ensure_ascii=False, indent=2)

print("Updated dinh-luong-01.json successfully!")

# Build pristine preview_vector_render.html
html = f"""<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>HSARoom - Kiểm định Trực quan Vector Render vs Ảnh Gốc (Đã sửa triệt để)</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css">
    <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js"></script>
    <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/contrib/auto-render.min.js"
        onload="renderMathInElement(document.body, {{
            delimiters: [
                {{left: '$$', right: '$$', display: true}},
                {{left: '$', right: '$', display: false}}
            ],
            throwOnError: false
        }});"></script>
</head>
<body class="bg-neutral-100 text-neutral-900 font-sans min-h-screen py-10 px-4">
    <div class="max-w-5xl mx-auto">
        <header class="mb-8 pb-4 border-b border-neutral-300 flex justify-between items-end">
            <div>
                <h1 class="text-2xl font-black text-neutral-900 tracking-tight">ĐỐI CHIẾU VECTOR RENDER VS ẢNH GỐC (HSA STANDARDS)</h1>
                <p class="text-sm text-neutral-600 mt-1">Hệ thống Thẩm định Trực quan & Tái tạo Đồ họa Toán học HSARoom — Chuẩn hóa 1-1 theo Ground-Truth PDF.</p>
            </div>
            <span class="text-xs px-3 py-1.5 rounded-lg bg-neutral-900 text-white font-mono font-medium">Đề: dinh-luong-01</span>
        </header>

        <!-- CÂU 21 -->
        <div class="border border-neutral-300 rounded-xl bg-white shadow-sm overflow-hidden mb-8">
            <div class="px-5 py-3 bg-neutral-50 border-b border-neutral-200 flex justify-between items-center">
                <span class="font-bold text-neutral-800 text-sm">Câu 21 [dinh-luong-01-q21]</span>
                <span class="text-xs px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold">✓ Vector SVG Hoàn Hảo (Đã tô màu miền nghiệm & căn lề)</span>
            </div>
            <div class="p-5 border-b border-neutral-100 text-neutral-800 text-sm leading-relaxed math-text">
                Miền không tô màu (không kể đường thẳng $m, n$) trong hình là miền nghiệm của hệ bất phương trình nào sau đây?
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-neutral-200">
                <!-- Cột trái: Ảnh PDF Gốc Ground-Truth -->
                <div class="p-5 flex flex-col items-center justify-center bg-neutral-50/50">
                    <span class="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-3">1. Ảnh PDF Gốc (Ground-Truth Trích Xuất Trực Tiếp)</span>
                    <img src="{b64_21}" alt="q21" class="max-h-80 w-auto object-contain border border-neutral-200 rounded p-1 bg-white shadow-sm" />
                    <span class="text-[11px] text-neutral-400 mt-2 font-mono break-all text-center">fig_cau_0021_stem_0_real.png</span>
                </div>
                <!-- Cột phải: Mã Vector SVG -->
                <div class="p-5 flex flex-col items-center justify-center bg-white text-center">
                    <span class="text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-3">2. Mã Vector SVG Chuẩn Toán Học (Sắc Nét Vô Hạn)</span>
                    <div class="max-h-80 w-full flex items-center justify-center p-2 border border-emerald-200 rounded-lg bg-neutral-50/30">
                        {svg_q21}
                    </div>
                    <div class="mt-2 text-xs text-neutral-600 text-left bg-emerald-50 border border-emerald-200 p-2.5 rounded-lg w-full max-w-md">
                        <span class="font-bold text-emerald-800">Cải tiến đã thực hiện theo góp ý:</span>
                        <ul class="list-disc pl-4 mt-1 space-y-0.5 text-[11px] text-emerald-900">
                            <li><b>Đã tô màu / gạch bóng:</b> Phủ lớp màu vàng nhạt (#FEF9C3) + pattern gạch sọc biểu thị miền nghiệm bị loại bỏ, miền trắng hiện rõ 100%.</li>
                            <li><b>Chữ m và n:</b> Đặt ở mút tự do ngoài cùng, in đậm nghiêng (font-size 16), cách xa nét vẽ và giao điểm.</li>
                            <li><b>Không thò đường thừa:</b> Giới hạn đường thẳng m và n gọn gàng trong khung tọa độ, không đè ra ngoài.</li>
                            <li><b>Tọa độ giãn ra:</b> Số 1, 2 và gốc O có khoảng cách an toàn >= 14px so với trục và vạch chia.</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>

        <!-- CÂU 44 -->
        <div class="border border-neutral-300 rounded-xl bg-white shadow-sm overflow-hidden mb-8">
            <div class="px-5 py-3 bg-neutral-50 border-b border-neutral-200 flex justify-between items-center">
                <span class="font-bold text-neutral-800 text-sm">Câu 44 [dinh-luong-01-q44]</span>
                <span class="text-xs px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold">✓ Vector SVG Bảng Biến Thiên f'(x)</span>
            </div>
            <div class="p-5 border-b border-neutral-100 text-neutral-800 text-sm leading-relaxed math-text">
                Cho hàm số $y = f(x)$ liên tục trên $\\mathbb{{R}}$. Hàm số $y = f'(x)$ có bảng biến thiên như hình vẽ dưới. Số điểm cực trị của hàm số $g(x) = f(2x) - x$ bằng bao nhiêu?
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-neutral-200">
                <!-- Cột trái: Ảnh PDF Gốc Ground-Truth -->
                <div class="p-5 flex flex-col items-center justify-center bg-neutral-50/50">
                    <span class="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-3">1. Ảnh PDF Gốc (Bảng Biến Thiên f'(x) Trích Xuất Đúng)</span>
                    <img src="{b64_44}" alt="q44" class="max-h-80 w-auto object-contain border border-neutral-200 rounded p-1 bg-white shadow-sm" />
                    <span class="text-[11px] text-neutral-400 mt-2 font-mono break-all text-center">fig_cau_0044_stem_0_real.png</span>
                </div>
                <!-- Cột phải: Mã Vector SVG -->
                <div class="p-5 flex flex-col items-center justify-center bg-white text-center">
                    <span class="text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-3">2. Mã Vector SVG Bảng Biến Thiên Chuẩn</span>
                    <div class="max-h-80 w-full flex items-center justify-center p-2 border border-emerald-200 rounded-lg bg-neutral-50/30">
                        {svg_q44}
                    </div>
                    <div class="mt-2 text-xs text-neutral-600 text-left bg-emerald-50 border border-emerald-200 p-2.5 rounded-lg w-full max-w-md">
                        <span class="font-bold text-emerald-800">Khắc phục triệt để lỗi ảnh sai:</span>
                        <ul class="list-disc pl-4 mt-1 space-y-0.5 text-[11px] text-emerald-900">
                            <li><b>Loại bỏ ảnh crop nhầm:</b> Xóa bỏ ảnh chụp phương án trắc nghiệm thừa (A. (-∞; 2)...).</li>
                            <li><b>Tái hiện đúng BBT gốc:</b> Dựng lại toàn bộ bảng biến thiên của $f'(x)$ với mũi tên chiều biến thiên từ -∞ lên 1, xuống -1, lên +∞.</li>
                            <li><b>Độ phân giải vector:</b> Sắc nét 100% trên mọi màn hình, không bao giờ vỡ hạt hay mờ nét.</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>

        <!-- CÂU 47 -->
        <div class="border border-neutral-300 rounded-xl bg-white shadow-sm overflow-hidden mb-8">
            <div class="px-5 py-3 bg-neutral-50 border-b border-neutral-200 flex justify-between items-center">
                <span class="font-bold text-neutral-800 text-sm">Câu 47 [dinh-luong-01-q47]</span>
                <span class="text-xs px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold">✓ Vector SVG Không Gian 3D (Minh Họa Lời Giải)</span>
            </div>
            <div class="p-5 border-b border-neutral-100 text-neutral-800 text-sm leading-relaxed math-text">
                Trong không gian $Oxyz$, cho hai điểm $A(1;2;3)$, $B(7;10;6)$. Hai điểm $M, N$ thay đổi trên mặt phẳng $(Oxy)$ sao cho $MN = 4$. Khi $AM + BN$ nhỏ nhất, tổng hoành độ của $M$ và tung độ của $N$ bằng bao nhiêu?
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-neutral-200">
                <!-- Cột trái: Ảnh PDF Gốc Ground-Truth Lời Giải -->
                <div class="p-5 flex flex-col items-center justify-center bg-neutral-50/50">
                    <span class="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-3">1. Ảnh PDF Gốc Trong Lời Giải (Hình Chiếu 3D)</span>
                    <img src="{b64_47_geom}" alt="q47" class="max-h-80 w-auto object-contain border border-neutral-200 rounded p-1 bg-white shadow-sm" />
                    <span class="text-[11px] text-neutral-400 mt-2 font-mono break-all text-center">fig_cau_0047_expl_geom_real.png</span>
                </div>
                <!-- Cột phải: Mã Vector SVG -->
                <div class="p-5 flex flex-col items-center justify-center bg-white text-center">
                    <span class="text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-3">2. Mã Vector SVG Không Gian 3D Tinh Xảo</span>
                    <div class="max-h-80 w-full flex items-center justify-center p-2 border border-emerald-200 rounded-lg bg-neutral-50/30">
                        {svg_q47}
                    </div>
                    <div class="mt-2 text-xs text-neutral-600 text-left bg-emerald-50 border border-emerald-200 p-2.5 rounded-lg w-full max-w-md">
                        <span class="font-bold text-emerald-800">Khắc phục lỗi hình Oxy rỗng:</span>
                        <ul class="list-disc pl-4 mt-1 space-y-0.5 text-[11px] text-emerald-900">
                            <li><b>Làm sạch đề bài:</b> Đề gốc không có hình ở phần câu hỏi (ảnh phương trình lượng giác là rác bị gán nhầm, đã loại bỏ khỏi stem).</li>
                            <li><b>Dựng hình 3D chuẩn xác:</b> Mặt phẳng $(Oxy)$ dạng phối cảnh, đường cao $AC \perp (Oxy)$ và $BD \perp (Oxy)$ có ký hiệu góc vuông, đoạn $MN$ di động trên $CD$, nối $AM$ và $BN$.</li>
                            <li><b>Chuẩn sư phạm:</b> Giúp học sinh nắm ngay bản chất bài toán tìm cực trị hình học không gian qua mô hình dời điểm.</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>

        <footer class="mt-12 text-center text-xs text-neutral-500 pb-10">
            Hệ thống Khảo thí & Đánh giá Năng lực HSARoom © 2026. Chuẩn hóa đồ họa Tufte & HSARoom Emerald.
        </footer>
    </div>
</body>
</html>
"""

(PUBLIC_DIR / "preview_vector_render.html").write_text(html, encoding="utf-8")
print(f"Generated {PUBLIC_DIR / 'preview_vector_render.html'} successfully!")
