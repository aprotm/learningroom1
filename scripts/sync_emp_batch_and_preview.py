import os, json

emp_dir = r"E:\testcapture\QII_PDF_EXTRACTOR\Output\EMP\Questions\Needs_Solution\Tu_Duy_Dinh_Luong"
batch_path = r"E:\hsa-practice-platform\docs\EMP_10_DIVERSE_BATCH.json"
target_path = r"E:\hsa-practice-platform\docs\SOLVED_TARGET_QUESTIONS.json"

with open(batch_path, "r", encoding="utf-8") as f:
    batch = json.load(f)

for q in batch:
    if q["id"] == "BEMPK1270":
        q["explanation"] = q["explanation"].replace(
            r"\dfrac{7\pi}{24} \approx 0{,}9167\pi \approx 2{,}88 \approx 2{,}9\text{cm}^3",
            r"\dfrac{21\pi}{24} = \dfrac{7\pi}{8} \approx 2{,}75\text{ cm}^3 \text{ (gần nhất với } 2{,}9\text{ cm}^3\text{)}"
        )
        q["solution"] = q["explanation"]
    for field in ["question", "text"]:
        if field in q and "\n(Thông số đọc từ" in q[field]:
            q[field] = q[field].split("\n(Thông số đọc từ")[0].strip()

    emp_file = os.path.join(emp_dir, q["id"] + ".json")
    if os.path.exists(emp_file):
        with open(emp_file, "r", encoding="utf-8") as ef:
            orig = json.load(ef)
        orig["answer"] = q["answer"]
        orig["solution"] = q["solution"]
        orig["explanation"] = q["explanation"]
        orig["correctAnswerId"] = q["correctAnswerId"]
        if q.get("figures"):
            orig["figures"] = q["figures"]
        with open(emp_file, "w", encoding="utf-8") as ef:
            json.dump(orig, ef, ensure_ascii=False, indent=2)

with open(batch_path, "w", encoding="utf-8") as f:
    json.dump(batch, f, ensure_ascii=False, indent=2)

with open(target_path, "r", encoding="utf-8") as f:
    target_data = json.load(f)

target_questions = target_data["questions"] if isinstance(target_data, dict) else target_data
batch_ids = {q["id"] for q in batch}
remaining_targets = [q for q in target_questions if q.get("id") not in batch_ids]
combined_questions = batch + remaining_targets

if isinstance(target_data, dict):
    target_data["questions"] = combined_questions
    out_obj = target_data
else:
    out_obj = combined_questions

with open(target_path, "w", encoding="utf-8") as f:
    json.dump(out_obj, f, ensure_ascii=False, indent=2)

print(f"Synced {len(batch)} EMP files and combined {len(combined_questions)} questions into SOLVED_TARGET_QUESTIONS.json")
