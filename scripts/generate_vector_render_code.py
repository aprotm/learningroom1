"""
AI Vector Render Code Generator for Question Illustrations (HSARoom Standard).
Transforms blurry scanned images into:
1. High-precision Monochrome SVG Vector (for 3D Geometry, Function Graphs, Coordinates)
2. Structured Emerald chart_spec (for Statistical Bar / Pie / Line charts)

Strictly complies with:
- hsa-monochrome-svg-standard.md (4 stroke levels, axonometric right angles, serif italic labels)
- QUESTION_JSON_ILLUSTRATION_STANDARD.md (Responsive SVG, Tufte clutter-free)
- latex-rescue (delimiter validation & KaTeX safety)
- Dual-Layer Invariant: imageUrl is preserved 100% as fallback backup.
- AI Semantic Relevance Gate: Detects and rejects mis-cropped text, option snippets, and irrelevant images.
"""

import os
import sys
import re
import json
import shutil
import base64
import argparse
import warnings
from pathlib import Path
from typing import Dict, Any, List, Optional, Tuple

# Silence non-critical library warnings
warnings.filterwarnings("ignore")

# Enable utf-8 on Windows
if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8", line_buffering=True)

BASE_DIR = Path(__file__).resolve().parent.parent
EXAMS_DIR = BASE_DIR / "src" / "data" / "exams"
PUBLIC_DIR = BASE_DIR / "public"
BACKUP_DIR = EXAMS_DIR / ".backup"
PREVIEW_HTML_PATH = PUBLIC_DIR / "preview_vector_render.html"


def load_gemini_api_keys() -> List[str]:
    """Loads all Gemini API keys from environment or .env files, splitting comma-separated lists."""
    keys: List[str] = []

    # 1. Check direct env variable
    env_key = os.environ.get("GEMINI_API_KEY", "")
    if env_key:
        for k in env_key.split(","):
            k = k.strip()
            if k and k not in keys:
                keys.append(k)

    # 2. Check candidate env files
    candidate_envs = [
        Path(r"E:\testcapture\QII_PDF_EXTRACTOR\.env"),
        BASE_DIR / ".env.local",
        BASE_DIR / ".env",
    ]
    for env_path in candidate_envs:
        if env_path.is_file():
            try:
                for line in env_path.read_text(encoding="utf-8").splitlines():
                    line = line.strip()
                    if line.startswith("#") or not line:
                        continue
                    if line.startswith("GEMINI_API_KEY="):
                        val = line.split("=", 1)[1].strip().strip("'\"")
                        for k in val.split(","):
                            k = k.strip()
                            if k and k not in keys:
                                keys.append(k)
                    elif line.startswith("GEMINI_PROJECTS="):
                        val = line.split("=", 1)[1].strip().strip("'\"")
                        for item in val.split(","):
                            parts = item.split(":")
                            if len(parts) >= 2 and parts[1].strip():
                                k = parts[1].strip()
                                if k not in keys:
                                    keys.append(k)
            except Exception:
                pass

    return keys


class GeminiKeyPool:
    """Manages a pool of Gemini API keys with automatic failover and rotation."""

    def __init__(self, keys: List[str]):
        if not keys:
            raise ValueError("Không tìm thấy GEMINI_API_KEY nào trong hệ thống.")
        self.keys = keys
        self.current_index = 0

    def get_current_key(self) -> str:
        return self.keys[self.current_index]

    def rotate(self) -> str:
        self.current_index = (self.current_index + 1) % len(self.keys)
        new_key = self.keys[self.current_index]
        print(f"    [*] Đã chuyển sang API key [{self.current_index + 1}/{len(self.keys)}]: {new_key[:8]}...", flush=True)
        return new_key


SYSTEM_PROMPT = """Bạn là Chuyên gia Đồ họa Toán học & Thẩm định Đề thi của Hệ thống Khảo thí HSARoom (chuẩn ĐGNL HSA - ĐHQGHN).
Nhiệm vụ của bạn: Quan sát ảnh gốc đính kèm cùng văn bản đề bài và thực hiện:

### 0. THẨM ĐỊNH TÍNH HỢP LỆ VÀ SỰ TƯƠNG THÍCH (CRITICAL SANITY CHECK):
Trước khi vẽ, bạn PHẢI kiểm tra kỹ xem ảnh này có thực sự là hình vẽ minh họa / đồ thị / biểu đồ của câu hỏi này không.
- NẾU ẢNH BỊ SAI / LẠC ĐỀ:
  + Ảnh chỉ chụp văn bản chữ, phương án trắc nghiệm thừa (ví dụ chứa 'A. ... C. ... Đáp án ...').
  + Ảnh là bài toán thuộc chủ đề khác (ví dụ đề bài hỏi tọa độ không gian Oxyz nhưng ảnh lại là bài toán lượng giác hay phương trình khác).
  + Đề bài không hề cần hình vẽ này hoặc ảnh bị cắt nhầm từ trang khác.
  => TRẢ VỀ:
  {
    "is_valid_figure": false,
    "reason": "Giải thích rõ tại sao ảnh sai hoặc bị cắt nhầm (ví dụ: 'Ảnh là văn bản phương án trắc nghiệm bị cắt nhầm, không phải bảng biến thiên của câu hỏi')",
    "type": "invalid",
    "svg_data": null,
    "chart_spec": null
  }

- NẾU ẢNH ĐÚNG LÀ HÌNH VẼ MINH HỌA CỦA CÂU HỎI:
  Tiến hành tái tạo mã Vector chuẩn theo các quy chuẩn dưới đây:

### 1. NẾU LÀ HÌNH HỌC KHÔNG GIAN 3D, HÌNH HỌC PHẲNG HOẶC ĐỒ THỊ HÀM SỐ:
Sinh duy nhất mã SVG vector đen trắng (Monochrome Standard):
- Nền trong suốt hoặc trắng (#FFFFFF), các nét vẽ và chữ màu đen (#000000). Cấm tô màu lòe loẹt.
- Phân cấp nét vẽ (Stroke Hierarchy - 4 cấp độ):
  + Cạnh thấy và đường bao ngoài: stroke="#000000" stroke-width="1.8" (nét liền).
  + Cạnh khuất phía sau và đường phụ kẻ thêm: stroke="#000000" stroke-width="1.2" stroke-dasharray="6,4" (nét đứt).
  + Trục tọa độ (Ox, Oy, Oz) hoặc mũi tên: stroke="#000000" stroke-width="1.4" với đầu mũi tên gọn gàng.
  + Ký hiệu góc vuông và cung góc: stroke="#000000" stroke-width="1.0".
- Nếu có miền gạch sọc / miền tô bóng (hệ bất phương trình): Vẽ rõ đường biên và các đường gạch sọc (hatch) hoặc lớp phủ mờ (#E5E5E5) biểu thị miền nghiệm chuẩn xác.
- Ký hiệu góc vuông trong phép chiếu trục đo: Hai nhánh của góc vuông bắt buộc phải song song chính xác với hai vectơ cạnh tạo nên góc vuông đó.
- Nhãn đỉnh (S, A, B, C, M, N, x, y, O...): Font toán có chân in nghiêng (font-family="Times New Roman, serif" font-style="italic" font-size="14" fill="#000000").
- Khử rác thị giác (Nguyên lý Tufte): Tuyệt đối KHÔNG ghi các thông số độ dài (2a, a√3) hay số đo góc lên hình; toàn bộ số liệu đã có trong đề bài.
- Thẻ gốc: <svg viewBox="0 0 500 400" xmlns="http://www.w3.org/2000/svg" stroke-linecap="round" stroke-linejoin="round" style="width: 100%; max-width: 500px; height: auto;">...</svg>

### 2. NẾU LÀ BIỂU ĐỒ THỐNG KÊ (CỘT, TRÒN, ĐƯỜNG):
Sinh cấu trúc JSON chart_spec:
```json
{
  "chart_spec": {
    "type": "bar",
    "theme": "emerald",
    "title": "Tiêu đề biểu đồ",
    "categories": ["Mục 1", "Mục 2"],
    "values": [10, 20],
    "ylabel": "Đơn vị"
  }
}
```

### 3. ĐỊNH DẠNG ĐẦU RA BẮT BUỘC:
Trả về duy nhất JSON hợp lệ (không kèm lời chào hay giải thích ngoài khối JSON):
```json
{
  "is_valid_figure": true | false,
  "reason": "Mô tả ngắn gọn hoặc lý do từ chối",
  "type": "svg" | "chart_spec" | "invalid",
  "svg_data": "<svg viewBox=\\"0 0 500 400\\" ...>...</svg>" | null,
  "chart_spec": null | { ... }
}
```
"""


def rescue_latex_delimiters(text: str) -> str:
    """Heals math delimiters and LaTeX escapes per latex-rescue standards."""
    if not text:
        return ""
    s = text.replace('\x0c', ' ').replace('\x08', ' ')
    lines = s.split('\n')
    fixed_lines = []
    for line in lines:
        d_count = line.count('$')
        dd_count = line.count('$$')
        single_count = d_count - (dd_count * 2)
        if single_count % 2 == 1:
            line = line + '$'
        fixed_lines.append(line)
    return '\n'.join(fixed_lines)


def sanitize_svg_output(svg_raw: str) -> str:
    """Sanitizes and normalizes SVG code to guarantee clean browser rendering."""
    if not svg_raw:
        return ""
    s = svg_raw.strip()
    s = re.sub(r"^```(?:xml|svg)?\s*", "", s, flags=re.IGNORECASE)
    s = re.sub(r"\s*```$", "", s)
    s = re.sub(r"<\?xml[\s\S]*?\?>", "", s, flags=re.IGNORECASE).strip()
    m = re.search(r"(<svg[\s\S]*?</svg>)", s, flags=re.IGNORECASE)
    if m:
        s = m.group(1).strip()
    if 'xmlns="http://www.w3.org/2000/svg"' not in s and "xmlns='http://www.w3.org/2000/svg'" not in s:
        s = re.sub(r"<svg", '<svg xmlns="http://www.w3.org/2000/svg"', s, count=1)
    if "viewBox" not in s and "viewbox" not in s:
        m_w = re.search(r'width=["\'](\d+)["\']', s)
        m_h = re.search(r'height=["\'](\d+)["\']', s)
        if m_w and m_h:
            w, h = m_w.group(1), m_h.group(1)
            s = re.sub(r"<svg", f'<svg viewBox="0 0 {w} {h}"', s, count=1)
    return s


def call_gemini_vision(
    key_pool: GeminiKeyPool,
    image_path: Path,
    question_text: str,
    model_name: str = "gemini-3.8-flash",
    max_retries: int = 6
) -> Dict[str, Any]:
    """Sends image and question context to Gemini Vision to synthesize vector code."""
    from google import genai
    from google.genai import types
    from PIL import Image

    img = Image.open(image_path)
    prompt = (
        f"Câu hỏi đề bài:\n\"{question_text}\"\n\n"
        f"Hãy quan sát kỹ hình ảnh đính kèm của câu hỏi trên. Hãy thẩm định xem hình ảnh có tương thích với đề bài không. "
        f"Nếu đúng, hãy tái tạo lại hình vẽ này thành mã SVG Vector đen trắng chuẩn mực hoặc chart_spec. "
        f"Nếu ảnh sai/lạc đề/chỉ là văn bản cắt nhầm, hãy trả về is_valid_figure=false cùng lý do cụ thể. Chỉ trả về JSON duy nhất."
    )

    candidate_models = ["gemini-3.8-flash", "gemini-2.5-flash"]
    if model_name not in candidate_models:
        candidate_models.insert(0, model_name)

    last_error: Optional[Exception] = None

    for attempt in range(max_retries):
        current_key = key_pool.get_current_key()
        client = genai.Client(api_key=current_key)
        
        # Try candidate models
        for m_name in candidate_models:
            try:
                response = client.models.generate_content(
                    model=m_name,
                    contents=[img, prompt],
                    config=types.GenerateContentConfig(
                        system_instruction=SYSTEM_PROMPT,
                        temperature=0.1,
                        response_mime_type="application/json",
                    )
                )
                raw_text = response.text.strip()
                try:
                    data = json.loads(raw_text)
                    return data
                except Exception:
                    m = re.search(r"```(?:json)?\s*(\{[\s\S]*\})\s*```", raw_text)
                    if m:
                        return json.loads(m.group(1))
                    raise ValueError(f"Failed to parse JSON from AI response: {raw_text[:200]}")
            except Exception as e:
                last_error = e
                err_str = str(e)
                if "404" in err_str:
                    # Model not available on this key/project, try next candidate model
                    continue
                elif any(term in err_str for term in ["429", "RESOURCE_EXHAUSTED", "401", "UNAUTHENTICATED", "503", "UNAVAILABLE"]):
                    # Key quota exhausted or server busy, break inner loop to rotate key
                    break
                else:
                    # Other error, try next candidate or key
                    break

        key_pool.rotate()

    raise RuntimeError(f"Tất cả lượt gọi AI đều thất bại: {last_error}")


def load_image_as_data_uri(img_path: Path) -> str:
    """Encodes an image to a self-contained Base64 Data URI so it renders 100% reliably in local HTML."""
    if not img_path.is_file():
        return ""
    try:
        raw_bytes = img_path.read_bytes()
        b64 = base64.b64encode(raw_bytes).decode("utf-8")
        ext = img_path.suffix.lower().replace(".", "")
        mime = "image/svg+xml" if ext == "svg" else f"image/{ext}"
        return f"data:{mime};base64,{b64}"
    except Exception:
        return ""


def generate_preview_html(results: List[Dict[str, Any]], out_path: Path):
    """Builds a side-by-side interactive verification HTML page with embedded base64 images."""
    html_items = []
    for r in results:
        qid = r["id"]
        qtext = rescue_latex_delimiters(r.get("text", ""))
        img_url = r.get("imageUrl", "")
        img_data_uri = r.get("image_data_uri", "") or img_url.lstrip("/\\")
        svg_code = r.get("svg_data") or ""
        chart_spec = r.get("chart_spec")
        is_valid = r.get("is_valid_figure", True)
        reason = r.get("reason", "")

        status_badge = (
            '<span class="text-xs px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-medium">Vector Render Sắc nét</span>'
            if is_valid and (svg_code or chart_spec)
            else '<span class="text-xs px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 font-bold">⚠️ Ảnh Gốc Bị Gắn Nhầm / Lạc Đề</span>'
        )

        right_column_content = ""
        if is_valid and svg_code:
            right_column_content = f"""
            <div class="max-h-80 w-full flex items-center justify-center p-2 border border-emerald-100 rounded bg-neutral-50/30">
                {svg_code}
            </div>
            <span class="text-[11px] text-emerald-600 mt-2 font-medium">SVG Scale responsive (CLS = 0)</span>
            """
        elif is_valid and chart_spec:
            right_column_content = f"""
            <pre class='p-3 bg-neutral-100 rounded text-xs overflow-auto max-h-80 w-full'>{json.dumps(chart_spec, indent=2, ensure_ascii=False)}</pre>
            <span class="text-[11px] text-emerald-600 mt-2 font-medium">chart_spec Emerald</span>
            """
        else:
            right_column_content = f"""
            <div class="p-5 border border-rose-200 bg-rose-50/70 rounded-xl text-rose-900 text-sm max-w-md text-left">
                <div class="font-bold flex items-center gap-1.5 mb-1.5 text-rose-800">
                    <span>⛔ Thẩm định: Không sinh mã Vector</span>
                </div>
                <p class="text-xs leading-relaxed text-rose-700 mb-2">{reason}</p>
                <div class="text-[11px] font-mono bg-white p-2 border border-rose-200 rounded text-neutral-600">
                    Khuyến nghị: Xóa trường <code>imageUrl</code> rác hoặc thay bằng hình chuẩn từ PDF gốc.
                </div>
            </div>
            """

        html_items.append(f"""
        <div class="border border-neutral-300 rounded-xl bg-white shadow-sm overflow-hidden mb-8">
            <div class="px-5 py-3 bg-neutral-50 border-b border-neutral-200 flex justify-between items-center">
                <span class="font-bold text-neutral-800 text-sm">Câu {r.get('questionNumber', '')} [{qid}]</span>
                {status_badge}
            </div>
            <div class="p-5 border-b border-neutral-100 text-neutral-800 text-sm leading-relaxed math-text">
                {qtext}
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-neutral-200">
                <!-- Cột trái: Ảnh gốc backup (nhúng Base64 không bao giờ vỡ ảnh) -->
                <div class="p-5 flex flex-col items-center justify-center bg-neutral-50/50">
                    <span class="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-3">1. Ảnh Gốc Trong Thư Mục (Đã load trực tiếp)</span>
                    <img src="{img_data_uri}" alt="{qid}" class="max-h-80 w-auto object-contain border border-neutral-200 rounded p-1 bg-white shadow-sm" />
                    <span class="text-[11px] text-neutral-400 mt-2 font-mono break-all text-center">{img_url}</span>
                </div>
                <!-- Cột phải: Mã Vector SVG hoặc Cảnh báo ảnh sai -->
                <div class="p-5 flex flex-col items-center justify-center bg-white text-center">
                    <span class="text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-3">2. Kết Quả Thẩm Định & Mã Vector AI</span>
                    {right_column_content}
                </div>
            </div>
        </div>
        """)

    full_html = f"""<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>HSARoom - Kiểm định Trực quan Vector Render vs Ảnh Gốc</title>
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
                <h1 class="text-2xl font-black text-neutral-900 tracking-tight">KIỂM ĐỊNH MÃ VECTOR RENDER VS ẢNH GỐC</h1>
                <p class="text-sm text-neutral-600 mt-1">Đối chiếu song song 1-1 giữa Ảnh crop gốc và Mã Vector AI dựng lại (kèm bộ lọc thẩm định ảnh lạc đề).</p>
            </div>
            <span class="text-xs px-3 py-1.5 rounded-lg bg-neutral-900 text-white font-mono font-medium">Tổng: {len(results)} câu</span>
        </header>
        
        {"".join(html_items)}
        
        <footer class="mt-12 text-center text-xs text-neutral-500 pb-10">
            Hệ thống Khảo thí & Đánh giá Năng lực HSARoom © 2026. Chuẩn hóa đồ họa Tufte & HSARoom Emerald.
        </footer>
    </div>
</body>
</html>
"""
    out_path.write_text(full_html, encoding="utf-8")
    print(f"  [✓] Đã tạo trang kiểm định trực quan tại: {out_path}", flush=True)


def process_exam_for_vectors(
    exam_path: Path,
    key_pool: GeminiKeyPool,
    limit: Optional[int] = None,
    write: bool = False,
    force: bool = False,
    model_name: str = "gemini-2.5-flash",
    clean_mismatches: bool = False,
) -> Tuple[int, List[Dict[str, Any]]]:
    """Processes questions with images in an exam, calls Gemini, and injects vector code."""
    with exam_path.open("r", encoding="utf-8") as f:
        data = json.load(f)

    sections = data.get("sections", [])
    questions_list = []
    if sections:
        for s in sections:
            questions_list.extend(s.get("questions", []))
    else:
        questions_list = data.get("questions", [])

    visual_qs = [q for q in questions_list if q.get("imageUrl") or q.get("image")]
    if not force:
        visual_qs = [q for q in visual_qs if not q.get("svg_data") and not q.get("chart_spec")]

    if limit:
        visual_qs = visual_qs[:limit]

    if not visual_qs:
        print(f"[*] Không có câu hỏi nào cần tạo vector trong {exam_path.name} (hoặc đã tạo đủ).", flush=True)
        return 0, []

    print(f"[*] Tìm thấy {len(visual_qs)} câu hỏi có hình ảnh cần thẩm định và chuyển đổi sang Vector trong {exam_path.name}...", flush=True)

    processed_results = []
    file_modified = False

    for idx, q in enumerate(visual_qs, 1):
        qid = q.get("id", f"q_{idx}")
        img_rel = (q.get("imageUrl") or q.get("image") or "").lstrip("/\\")
        disk_img = PUBLIC_DIR / img_rel

        if not disk_img.is_file():
            print(f"  [!] Bỏ qua {qid}: File ảnh vật lý không tồn tại tại {disk_img}", flush=True)
            continue

        original_image_url = q.get("imageUrl") or q.get("image")
        qtext = q.get("text", "")
        print(f"  [{idx}/{len(visual_qs)}] Đang thẩm định & phân tích ảnh câu {qid} ({disk_img.name})...", flush=True)

        try:
            ai_res = call_gemini_vision(key_pool, disk_img, qtext, model_name=model_name)
            is_valid = ai_res.get("is_valid_figure", True)
            reason = ai_res.get("reason", "")
            svg_code = ai_res.get("svg_data")
            chart_spec = ai_res.get("chart_spec")

            img_data_uri = load_image_as_data_uri(disk_img)

            if not is_valid:
                print(f"    [!] PHÁT HIỆN ẢNH KHÔNG TƯƠNG THÍCH / LẠC ĐỀ: {reason}", flush=True)
                # If clean_mismatches is requested, remove bogus imageUrl and clean svg_data
                if clean_mismatches:
                    q.pop("imageUrl", None)
                    q.pop("image", None)
                    q.pop("svg_data", None)
                    q.pop("chart_spec", None)
                    # Also strip markdown image link from text
                    q["text"] = re.sub(r"!\[.*?\]\(.*?\)", "", q.get("text", "")).strip()
                    file_modified = True
                    print(f"    -> Đã dọn dẹp ảnh rác khỏi câu {qid}.", flush=True)
                else:
                    # Clean any previously hallucinated svg_data on invalid questions
                    if "svg_data" in q:
                        q.pop("svg_data", None)
                        file_modified = True

                processed_results.append({
                    "id": qid,
                    "questionNumber": q.get("questionNumber", idx),
                    "text": qtext,
                    "imageUrl": original_image_url,
                    "image_data_uri": img_data_uri,
                    "is_valid_figure": False,
                    "reason": reason,
                    "svg_data": None,
                    "chart_spec": None,
                })
                continue

            # If valid, inject vector code
            if svg_code:
                clean_svg = sanitize_svg_output(svg_code)
                q["svg_data"] = clean_svg
                file_modified = True
                print(f"    -> [✓] Đã sinh mã SVG Vector hợp lệ ({len(clean_svg)} bytes).", flush=True)

            if chart_spec:
                q["chart_spec"] = chart_spec
                file_modified = True
                print(f"    -> [✓] Đã trích xuất cấu trúc chart_spec hợp lệ.", flush=True)

            # Preserve backup imageUrl
            q["imageUrl"] = original_image_url

            processed_results.append({
                "id": qid,
                "questionNumber": q.get("questionNumber", idx),
                "text": qtext,
                "imageUrl": original_image_url,
                "image_data_uri": img_data_uri,
                "is_valid_figure": True,
                "reason": reason,
                "svg_data": q.get("svg_data"),
                "chart_spec": q.get("chart_spec"),
            })

        except Exception as e:
            print(f"    [!] Lỗi khi gọi AI cho câu {qid}: {e}", flush=True)

    if write and file_modified:
        BACKUP_DIR.mkdir(parents=True, exist_ok=True)
        bak_file = BACKUP_DIR / f"{exam_path.name}.bak"
        if not bak_file.exists():
            shutil.copy2(exam_path, bak_file)

        with exam_path.open("w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        print(f"  [✓] Đã cập nhật file: {exam_path.name} (Bản lưu tại .backup/)", flush=True)

    return len(processed_results), processed_results


def main():
    parser = argparse.ArgumentParser(description="AI Vector Render Code Generator for Questions")
    parser.add_argument("--exam", type=str, default="dinh-luong-01.json", help="Exam filename in src/data/exams/ or 'all'")
    parser.add_argument("--limit", type=int, default=None, help="Limit number of visual questions to process per exam")
    parser.add_argument("--write", action="store_true", help="Write vector code directly into exam JSON")
    parser.add_argument("--force", action="store_true", help="Re-generate even if svg_data already exists")
    parser.add_argument("--model", type=str, default="gemini-2.5-flash", help="Gemini model name")
    parser.add_argument("--clean-mismatches", action="store_true", help="Automatically remove bogus images flagged as invalid")
    args = parser.parse_args()

    print("=" * 76, flush=True)
    print("      HSAROOM AI VECTOR RENDER CODE GENERATOR & RELEVANCE AUDITOR", flush=True)
    print("=" * 76, flush=True)

    keys = load_gemini_api_keys()
    if not keys:
        print("[!] Lỗi: Không tìm thấy GEMINI_API_KEY trong môi trường hoặc file .env!", flush=True)
        sys.exit(1)

    key_pool = GeminiKeyPool(keys)
    print(f"[*] API Key Pool    : {len(keys)} key(s) detected. Active: {keys[0][:8]}...", flush=True)
    print(f"[*] Target Exam     : {args.exam}", flush=True)
    print(f"[*] Model           : {args.model}", flush=True)
    print(f"[*] Mode            : {'WRITE TO JSON' if args.write else 'PREVIEW ONLY (DRY-RUN)'}", flush=True)
    print(f"[*] Clean Mismatches: {'YES' if args.clean_mismatches else 'NO'}", flush=True)
    print("=" * 76, flush=True)

    target_files: List[Path] = []
    if args.exam.lower() == "all":
        target_files = sorted(list(EXAMS_DIR.glob("*.json")))
    else:
        target_path = EXAMS_DIR / args.exam
        if not target_path.is_file():
            print(f"[!] Không tìm thấy file đề thi: {target_path}", flush=True)
            sys.exit(1)
        target_files = [target_path]

    all_results = []
    total_processed = 0

    for exam_f in target_files:
        cnt, results = process_exam_for_vectors(
            exam_f,
            key_pool=key_pool,
            limit=args.limit,
            write=args.write,
            force=args.force,
            model_name=args.model,
            clean_mismatches=args.clean_mismatches,
        )
        total_processed += cnt
        all_results.extend(results)

    if all_results:
        generate_preview_html(all_results, PREVIEW_HTML_PATH)
        print("\n" + "=" * 76, flush=True)
        print(f"  [✓] Hoàn thành! Đã thẩm định và xử lý {total_processed} câu hỏi.", flush=True)
        print(f"  -> Xem đối chiếu trực quan tại trình duyệt: file:///{PREVIEW_HTML_PATH}", flush=True)
        print("=" * 76, flush=True)
    else:
        print("\n[*] Không có câu hỏi nào được xử lý.", flush=True)


if __name__ == "__main__":
    main()
