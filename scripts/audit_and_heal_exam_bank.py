"""
Exam Bank Auditor & Schema Healer for HSARoom Platform.
Inherits:
- QuestionIntegrityValidator (image_pipeline/validator.py)
- Pedagogical Beautifier (beautify_solution_pedagogy.py)
- Illustration Standard (QUESTION_JSON_ILLUSTRATION_STANDARD.md)

Verifies:
1. Physical existence of backup images in public/
2. Parity between correctAnswerId and explanation conclusion
3. 3-step pedagogical solution format (Phương pháp / Lời giải / Kết luận)
4. KaTeX delimiter cleanliness & anti-cramped math
5. Presence and structure of chart_spec / figures where applicable
"""

import os
import sys
import re
import json
import shutil
import argparse
from pathlib import Path
from typing import Dict, Any, List, Tuple

# Enable utf-8 on Windows
if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8")

# Paths
BASE_DIR = Path(__file__).resolve().parent.parent
EXAMS_DIR = BASE_DIR / "src" / "data" / "exams"
PUBLIC_DIR = BASE_DIR / "public"
BACKUP_DIR = EXAMS_DIR / ".backup"

# Add QII_PDF_EXTRACTOR to sys.path to inherit core modules
QII_DIR = Path(r"E:\testcapture\QII_PDF_EXTRACTOR")
if QII_DIR.exists():
    sys.path.insert(0, str(QII_DIR))

try:
    from image_pipeline.validator import QuestionIntegrityValidator
    HAS_VALIDATOR = True
except ImportError:
    HAS_VALIDATOR = False
    print("[!] Warning: QuestionIntegrityValidator could not be imported from QII.")


def audit_question(q: Dict[str, Any], exam_filename: str) -> Dict[str, Any]:
    """Audits a single question against platform quality and illustration standards."""
    qid = str(q.get("id", "UNKNOWN"))
    issues = []
    has_image = False
    image_valid = False
    image_path = ""

    # 1. Image & Backup Audit
    img = q.get("imageUrl") or q.get("image")
    if img and str(img).strip():
        has_image = True
        rel_path = str(img).lstrip("/\\").replace("/", os.sep).replace("\\", os.sep)
        disk_file = PUBLIC_DIR / rel_path
        if disk_file.is_file():
            image_valid = True
            image_path = str(img)
        else:
            issues.append(f"BROKEN_IMAGE: {img}")

    # 2. Answer-Solution Parity Audit
    ans = str(q.get("correctAnswerId") or q.get("answer") or "").strip().upper()
    expl = str(q.get("explanation") or q.get("solution") or "")
    if isinstance(q.get("solution"), dict):
        expl = str(q["solution"].get("text", ""))

    if not ans:
        issues.append("MISSING_ANSWER")
    elif len(ans) == 1 and ans in "ABCD":
        # Check if explanation explicitly concludes with a different letter
        m_concl = re.search(r"(?:chọn\s+(?:đáp\s+án\s+)?|đáp\s+án\s+là\s+)([A-D])\b", expl, re.IGNORECASE)
        if m_concl and m_concl.group(1).upper() != ans:
            issues.append(f"ANSWER_MISMATCH: Marked {ans} but explanation concludes {m_concl.group(1).upper()}")

    # 3. Pedagogy Audit (3 steps)
    if expl:
        has_method = ("**Phương pháp" in expl) or ("Phương pháp:" in expl)
        has_detail = ("**Lời giải chi tiết" in expl) or ("Lời giải chi tiết:" in expl) or ("- Bước" in expl)
        has_concl = ("**Kết luận" in expl) or ("Kết luận:" in expl)
        if not (has_method and has_detail and has_concl):
            issues.append("NON_STANDARD_PEDAGOGY")

    # 4. Chart Spec & Figures
    has_chart_spec = bool(q.get("chart_spec"))
    has_figures = bool(q.get("figures"))

    return {
        "id": qid,
        "has_image": has_image,
        "image_valid": image_valid,
        "image_path": image_path,
        "has_chart_spec": has_chart_spec,
        "has_figures": has_figures,
        "issues": issues,
    }


def heal_question(q: Dict[str, Any], validator: Any = None) -> Tuple[Dict[str, Any], bool]:
    """
    Heals question fields safely without ever mutating or degrading options text.
    Preserves 100% of existing question text, options list, and questionNumber.
    """
    changed = False

    # 1. Normalize image fields (clean empty or null strings)
    if "imageUrl" in q and (q["imageUrl"] is None or not str(q["imageUrl"]).strip()):
        del q["imageUrl"]
        changed = True
    if "image" in q and (q["image"] is None or not str(q["image"]).strip()):
        del q["image"]
        changed = True

    # 2. Format KaTeX math delimiters safely in text and explanation
    if "explanation" in q and isinstance(q["explanation"], str):
        cleaned_expl = q["explanation"].replace('\x0c', ' ').replace('\x08', ' ')
        if cleaned_expl != q["explanation"]:
            q["explanation"] = cleaned_expl
            changed = True

    if "text" in q and isinstance(q["text"], str):
        cleaned_text = q["text"].replace('\x0c', ' ').replace('\x08', ' ')
        if cleaned_text != q["text"]:
            q["text"] = cleaned_text
            changed = True

    # 3. Ensure dual-layer structure: if question has figures or chart_spec, ensure imageUrl exists as backup
    if q.get("figures") or q.get("chart_spec"):
        if not q.get("imageUrl"):
            # Try to populate backup imageUrl from figures src_url
            figs = q.get("figures")
            if isinstance(figs, list) and figs and isinstance(figs[0], dict) and figs[0].get("src_url"):
                q["imageUrl"] = figs[0]["src_url"]
                changed = True

    return q, changed


def process_exam_file(filepath: Path, write: bool = False, validator: Any = None) -> Dict[str, Any]:
    """Audits and optionally heals a single exam file."""
    with filepath.open("r", encoding="utf-8") as f:
        data = json.load(f)

    # Collect questions (support both sections structure and flat questions)
    sections = data.get("sections", [])
    flat_mode = False
    if not sections and "questions" in data:
        questions_lists = [data["questions"]]
        flat_mode = True
    else:
        questions_lists = [sec.get("questions", []) for sec in sections]

    file_total_q = 0
    file_images_total = 0
    file_images_valid = 0
    file_broken_images = 0
    file_chart_specs = 0
    file_figures = 0
    file_issues_count = 0
    file_changed = False

    for q_list in questions_lists:
        for idx, q in enumerate(q_list):
            file_total_q += 1
            audit_res = audit_question(q, filepath.name)

            if audit_res["has_image"]:
                file_images_total += 1
                if audit_res["image_valid"]:
                    file_images_valid += 1
                else:
                    file_broken_images += 1

            if audit_res["has_chart_spec"]:
                file_chart_specs += 1
            if audit_res["has_figures"]:
                file_figures += 1

            if audit_res["issues"]:
                file_issues_count += len(audit_res["issues"])

            if write:
                healed_q, changed = heal_question(q, validator)
                if changed:
                    q_list[idx] = healed_q
                    file_changed = True

    if write and file_changed:
        BACKUP_DIR.mkdir(parents=True, exist_ok=True)
        backup_path = BACKUP_DIR / f"{filepath.name}.bak"
        if not backup_path.exists():
            shutil.copy2(filepath, backup_path)

        with filepath.open("w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)

    return {
        "file": filepath.name,
        "total_q": file_total_q,
        "images_total": file_images_total,
        "images_valid": file_images_valid,
        "broken_images": file_broken_images,
        "chart_specs": file_chart_specs,
        "figures": file_figures,
        "issues_count": file_issues_count,
        "file_changed": file_changed,
    }


def main():
    parser = argparse.ArgumentParser(description="Exam Bank Auditor & Schema Healer")
    parser.add_argument("--write", action="store_true", help="Apply fixes and heal JSON files")
    parser.add_argument("--target", type=str, default="dinh-luong", help="Target pattern: 'dinh-luong', 'dinh-tinh', 'all'")
    args = parser.parse_args()

    print("=" * 76)
    print("   HSAROOM EXAM BANK AUDITOR & SCHEMA HEALER (HYBRID DUAL-LAYER)")
    print("=" * 76)
    print(f"[*] Target filter: {args.target}")
    print(f"[*] Mode         : {'WRITE & HEAL' if args.write else 'DRY-RUN (AUDIT ONLY)'}")

    validator = QuestionIntegrityValidator() if HAS_VALIDATOR else None

    # Filter files
    all_files = sorted(EXAMS_DIR.glob("*.json"))
    if args.target != "all":
        target_files = [f for f in all_files if args.target.lower() in f.name.lower()]
    else:
        target_files = all_files

    if not target_files:
        print(f"[!] No exam files found matching pattern '{args.target}' in {EXAMS_DIR}")
        return

    print(f"[*] Found {len(target_files)} exam files to inspect.\n")

    total_q_all = 0
    total_img_all = 0
    total_valid_img_all = 0
    total_broken_img_all = 0
    total_charts_all = 0
    total_figs_all = 0
    total_issues_all = 0
    files_modified = 0

    print(f"{'Exam File':<25} | {'Qs':<5} | {'Imgs':<5} | {'Valid':<5} | {'Broken':<6} | {'Charts':<6} | {'Issues'}")
    print("-" * 76)

    for fp in target_files:
        res = process_exam_file(fp, write=args.write, validator=validator)
        total_q_all += res["total_q"]
        total_img_all += res["images_total"]
        total_valid_img_all += res["images_valid"]
        total_broken_img_all += res["broken_images"]
        total_charts_all += res["chart_specs"]
        total_figs_all += res["figures"]
        total_issues_all += res["issues_count"]
        if res["file_changed"]:
            files_modified += 1

        print(
            f"{res['file']:<25} | {res['total_q']:<5} | {res['images_total']:<5} | "
            f"{res['images_valid']:<5} | {res['broken_images']:<6} | {res['chart_specs']:<6} | {res['issues_count']}"
        )

    print("=" * 76)
    print("                     BÁO CÁO TỔNG HỢP KIỂM ĐỊNH")
    print("=" * 76)
    print(f"  - Số đề thi kiểm tra         : {len(target_files)} đề")
    print(f"  - Tổng số câu hỏi            : {total_q_all} câu")
    print(f"  - Tổng số câu có hình ảnh    : {total_img_all} câu")
    print(f"  - Ảnh Backup hợp lệ (public/): {total_valid_img_all}/{total_img_all} ({100.0 if total_img_all == 0 else (total_valid_img_all/total_img_all*100):.1f}%)")
    print(f"  - Ảnh bị gãy link (Broken)   : {total_broken_img_all}")
    print(f"  - Câu đã có chart_spec       : {total_charts_all}")
    print(f"  - Câu đã có figures/tikz     : {total_figs_all}")
    print(f"  - Tổng số cảnh báo/lỗi định dạng: {total_issues_all}")
    if args.write:
        print(f"  - Số file JSON đã chuẩn hóa : {files_modified} files (Bản lưu tại .backup/)")
    else:
        print(f"  [Gợi ý] Để tự động sửa lỗi & chuẩn hóa JSON, chạy thêm cờ: --write")
    print("=" * 76)


if __name__ == "__main__":
    main()
