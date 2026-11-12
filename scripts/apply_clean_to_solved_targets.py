import json, re

def transform_to_natural_flow(exp, q):
    if not exp:
        return exp

    text = exp.strip()
    
    # 1. Bỏ tiêu đề khối hành chính nếu còn sót
    text = re.sub(r'\*\*1\.\s*Phương pháp[^\n]*\*\*\s*\n?', '', text)
    text = re.sub(r'\*\*2\.\s*Lời giải chi tiết:\*\*\s*\n?', '', text)
    text = re.sub(r'\*\*3\.\s*[^\n]*\*\*\s*[\s\S]*?(?=\*\*4\.|\*\*Đáp án|\n\s*-\s*Đáp án|$)', '', text)
    text = re.sub(r'\*\*4\.\s*Kết luận:\*\*\s*\n?', '', text)

    # 2. Bỏ đoạn "Mấu chốt: ..." trước "- Bước 1:" nếu có
    if re.search(r'[-*]\s*Bước 1:', text):
        text = re.sub(r'^[\s\S]*?(?=[-*]\s*Bước 1:)', '', text)

    # 3. Chuyển "- Bước 1: ...", "- Bước 2: ..." thành câu văn tự nhiên
    text = re.sub(r'^[-\*]\s*Bước\s*\d+\s*:\s*', '', text, flags=re.MULTILINE)

    # 4. Bỏ các dòng Casio thừa thãi/nhảm nhí
    cleaned_lines = []
    for line in text.split('\n'):
        l = line.strip()
        if re.search(r'^Casio:', l, re.IGNORECASE):
            has_genuine_casio = bool(re.search(r'SHIFT SOLVE|CALC', l, re.IGNORECASE)) and not bool(re.search(r'0\.09|\(80|tỉ số|trực tiếp', l, re.IGNORECASE))
            if not has_genuine_casio or 'int' in l.lower() or 'tích phân' in l.lower():
                continue
        if re.search(r'Nhẩm nghiệm hoặc áp dụng công thức|Cẩn trọng điều kiện xác định|Tránh nhầm lẫn|Đọc kĩ đề bài|không sử dụng Casio|Không áp dụng Casio', l, re.IGNORECASE):
            continue
        cleaned_lines.append(line)
    
    text = '\n'.join(cleaned_lines)

    # 5. Khử các cụm từ AI-slop nếu còn
    text = re.sub(r'theo công thức bản chất SGK:?', 'Ta có:', text, flags=re.IGNORECASE)
    text = re.sub(r'theo định nghĩa nguyên hàm:?', 'Ta có:', text, flags=re.IGNORECASE)
    text = re.sub(r'theo định nghĩa:?', 'Ta có:', text, flags=re.IGNORECASE)
    text = re.sub(r'dễ thấy rằng', 'Ta có', text, flags=re.IGNORECASE)
    text = re.sub(r'Bấm máy tính (?:Casio )?tích phân trên:?\s*', '', text, flags=re.IGNORECASE)

    # 6. Chuẩn hóa dòng chốt đáp án cuối cùng
    lines = [l.strip() for l in text.split('\n') if l.strip()]
    if lines:
        last = lines[-1]
        if re.search(r'đáp\s*[áa]n|chọn', last, re.IGNORECASE):
            lines.pop()

        ans = str(q.get('correctAnswerId') or '').strip()
        if not ans or ans == 'N/A':
            m_ans = re.search(r'\b([A-D])\b', last)
            if m_ans:
                ans = m_ans.group(1).upper()
            else:
                m_num = re.search(r'([−-]?\d+(?:[,\.]\d+)?(?:\/\d+)?)', last)
                ans = m_num.group(1).replace('−', '-') if m_num else '0'
        
        lines.append(f"**Đáp án:** {ans}")
        text = '\n\n'.join(lines)

    text = re.sub(r'\n{3,}', '\n\n', text).strip()
    return text

with open('docs/SOLVED_TARGET_QUESTIONS.json', 'r', encoding='utf-8') as f:
    questions = json.load(f)

for i, q in enumerate(questions):
    cleaned = transform_to_natural_flow(q.get('explanation', ''), q)
    q['explanation'] = cleaned

with open('docs/SOLVED_TARGET_QUESTIONS.json', 'w', encoding='utf-8') as f:
    json.dump(questions, f, ensure_ascii=False, indent=2)

print(f"Successfully cleaned all {len(questions)} questions in SOLVED_TARGET_QUESTIONS.json!")
