import os
import glob
import json
from pathlib import Path

base = Path(r"E:\testcapture\TEST_OUTPUT_OPTIMIZED\Tư duy định lượng")
folders = sorted([f for f in base.iterdir() if f.is_dir() and f.name.startswith("De_")])
print(f"Total folders: {len(folders)}")

bank_files = []
missing_banks = []
for f in folders:
    banks = list(f.glob("*_Bank.json"))
    if banks:
        bank_files.append((f.name, banks[0]))
    else:
        missing_banks.append(f.name)

print(f"Folders with Bank.json: {len(bank_files)}")
print(f"Folders missing Bank.json: {missing_banks}")

q_counts = {}
categories = {}
image_counts = 0
image_refs = []

for name, path in bank_files:
    try:
        with open(path, "r", encoding="utf-8") as fp:
            data = json.load(fp)
        qs = data.get("questions", [])
        if not qs and "sections" in data:
            qs = [q for sec in data["sections"] for q in sec.get("questions", [])]
        count = len(qs)
        q_counts[count] = q_counts.get(count, 0) + 1
        
        # Check images in questions
        for q in qs:
            img = q.get("imageUrl") or q.get("image")
            if img:
                image_counts += 1
                image_refs.append((name, img))
            # Also check markdown in text and explanation
            txt = q.get("content") or q.get("text") or ""
            expl = q.get("explanation") or ""
            if "![" in txt or "![" in expl:
                image_counts += 1
    except Exception as e:
        print(f"Error reading {name}: {e}")

print(f"Question count distribution: {q_counts}")
print(f"Total question image references found: {image_counts}")
if image_refs:
    print(f"Sample 5 image refs: {image_refs[:5]}")
