> [!WARNING]
> **TÀI LIỆU ĐÃ LỖI THỜI (DEPRECATED & ARCHIVED)**
> Quy chuẩn này (yêu cầu xuất ảnh raster PNG 1024px và màu xanh Emerald #0B3B24) đã bị bãi bỏ và thay thế hoàn toàn.
> **Quy chuẩn hiệu lực bắt buộc:** Vui lòng xem và tuân thủ nghiêm ngặt theo [SVG_RENDER_RULES.md](../SVG_RENDER_RULES.md).

# Cáº¨M NANG Äá»ŠNH Dáº NG JSON & QUY CHUáº¨N BIÃŠN SOáº N HÃŒNH MINH Há»ŒA (HSAROOM EMERALD)
**TÃ i liá»‡u dÃ nh cho:** Ban ChuyÃªn mÃ´n, BiÃªn táº­p viÃªn Äá» thi & Ká»¹ sÆ° Dá»¯ liá»‡u (Content & Data Team)  
**Pháº¡m vi Ã¡p dá»¥ng:** Bá»™ Ä‘á» thi chuáº©n hÃ³a HSA trong `src/data/exams/*.json` vÃ  `src/data/db/question_bank.json`  
**PhiÃªn báº£n:** 1.0 (Quy chuáº©n hÃ³a dá»±a trÃªn phong cÃ¡ch tá»‘i giáº£n Fervid & HSARoom Emerald)

---

## 1. Má»¤C TIÃŠU & Táº I SAO PHáº¢I CHUáº¨N HÃ“A?

TrÆ°á»›c Ä‘Ã¢y, cÃ¢u há»i cÃ³ hÃ¬nh minh há»a thÆ°á»ng dÃ¹ng áº£nh chá»¥p mÃ n hÃ¬nh cáº¯t vá»™i tá»« Ä‘á» PDF, dáº«n Ä‘áº¿n:
1. Äá»™ phÃ¢n giáº£i kÃ©m, chá»¯ sá»‘ bá»‹ vá»¡ háº¡t má» nhÃ²e trÃªn mÃ n hÃ¬nh di Ä‘á»™ng.
2. MÃ u sáº¯c lá»™n xá»™n (ná»n xÃ¡m, watermark nguá»“n khÃ¡c, viá»n khung rá»‘i máº¯t).
3. Thiáº¿u dá»¯ liá»‡u sá»‘ liá»‡u nguá»“n gá»‘c, khi cáº§n dá»‹ch Ä‘á» hoáº·c Ä‘á»•i giao diá»‡n khÃ´ng thá»ƒ tÃ¡i táº¡o láº¡i Ä‘Æ°á»£c.

Quy chuáº©n nÃ y thiáº¿t láº­p phÆ°Æ¡ng phÃ¡p biÃªn soáº¡n hiá»‡n Ä‘áº¡i: **LÆ°u trá»¯ dá»¯ liá»‡u sá»‘ liá»‡u gá»‘c cÃ³ cáº¥u trÃºc (`chart_spec`)** vÃ  **Xuáº¥t áº£nh Ä‘á»“ há»a chuáº©n 1024px Retina vá»›i phong cÃ¡ch HSARoom Emerald (`#0B3B24`)**.

---

## 2. QUY CHUáº¨N Äáº¶T TÃŠN & Tá»” CHá»¨C FILE TÃ€I NGUYÃŠN

Má»i hÃ¬nh áº£nh phá»¥c vá»¥ Ä‘á» thi báº¯t buá»™c Ä‘áº·t táº¡i thÆ° má»¥c tÄ©nh:
```
public/images/exams/[ma_de_thi]/[ten_hinh_anh].png
```
- **Quy táº¯c Ä‘áº·t tÃªn file:** `q[so_cau]_[loai_hinh]_[mo_ta_ngan].png`
  - VÃ­ dá»¥ biá»ƒu Ä‘á»“ cá»™t cÃ¢u 12 Ä‘á» Äá»‹nh lÆ°á»£ng 01: `q12_bar_coffee_export.png`
  - VÃ­ dá»¥ biá»ƒu Ä‘á»“ trÃ²n cÃ¢u 18 Ä‘á» Äá»‹nh lÆ°á»£ng 01: `q18_pie_family_expense.png`
  - VÃ­ dá»¥ Ä‘á»“ thá»‹ hÃ m sá»‘ cÃ¢u 35 Ä‘á» Äá»‹nh lÆ°á»£ng 01: `q35_plot_integral_f_x.png`
  - VÃ­ dá»¥ hÃ¬nh khÃ´ng gian cÃ¢u 41 Ä‘á» Äá»‹nh lÆ°á»£ng 01: `q41_geo_pyramid_sabc.png`
- **KÃ­ch thÆ°á»›c chuáº©n:** Chiá»u rá»™ng cá»‘ Ä‘á»‹nh `1024px`, chiá»u cao tá»« `680px - 750px` (tá»‰ lá»‡ 3:2 hoáº·c 4:3).
- **Äá»‹nh dáº¡ng file:** PNG 24-bit hoáº·c WebP, ná»n tráº¯ng thuáº§n `#FFFFFF`.

---

## 3. Cáº¤U TRÃšC TRÆ¯á»œNG Dá»® LIá»†U TRONG QUESTION JSON SCHEMA

Má»™t cÃ¢u há»i cÃ³ hÃ¬nh minh há»a hoÃ n chá»‰nh báº¯t buá»™c chá»©a cÃ¡c trÆ°á»ng sau:

```json
{
  "id": "q_dl01_012",
  "questionNumber": 12,
  "type": "multiple-choice",
  "subject": "math",
  "topic": "data_analysis",
  "text": "Dá»±a vÃ o biá»ƒu Ä‘á»“ dÆ°á»›i Ä‘Ã¢y vá» sáº£n lÆ°á»£ng lÃºa xuáº¥t kháº©u 5 thÃ¡ng Ä‘áº§u nÄƒm, hÃ£y cho biáº¿t thÃ¡ng nÃ o cÃ³ sáº£n lÆ°á»£ng tÄƒng nhiá»u nháº¥t so vá»›i thÃ¡ng ngay trÆ°á»›c Ä‘Ã³?",
  "imageUrl": "/images/exams/dinh-luong-01/q12_bar_coffee_export.png",
  "chart_spec": {
    "type": "bar",
    "theme": "emerald",
    "title": "Sáº£n lÆ°á»£ng lÃºa xuáº¥t kháº©u 5 thÃ¡ng Ä‘áº§u nÄƒm",
    "categories": ["ThÃ¡ng 1", "ThÃ¡ng 2", "ThÃ¡ng 3", "ThÃ¡ng 4", "ThÃ¡ng 5"],
    "values": [180, 165, 210, 195, 250],
    "ylabel": "Sáº£n lÆ°á»£ng (nghÃ¬n táº¥n)",
    "ymax": 300
  },
  "options": [
    { "id": "A", "text": "ThÃ¡ng 2" },
    { "id": "B", "text": "ThÃ¡ng 3" },
    { "id": "C", "text": "ThÃ¡ng 4" },
    { "id": "D", "text": "ThÃ¡ng 5" }
  ],
  "correctAnswerId": "D",
  "explanation": "..."
}
```

---

## 4. Bá»N MáºªU Dá»® LIá»†U JSON ÄIá»‚N HÃŒNH

### Máº«u 1: CÃ¢u há»i Xá»­ lÃ½ sá»‘ liá»‡u - Biá»ƒu Ä‘á»“ cá»™t (Bar Chart)
```json
{
  "id": "hsa_dl01_q15",
  "questionNumber": 15,
  "type": "multiple-choice",
  "text": "Biá»ƒu Ä‘á»“ cá»™t dÆ°á»›i Ä‘Ã¢y thá»ƒ hiá»‡n sáº£n lÆ°á»£ng lÃºa xuáº¥t kháº©u cá»§a má»™t vÃ¹ng trong 5 thÃ¡ng Ä‘áº§u nÄƒm. Tá»•ng sáº£n lÆ°á»£ng lÃºa xuáº¥t kháº©u trong cáº£ 5 thÃ¡ng Ä‘áº¡t bao nhiÃªu nghÃ¬n táº¥n?",
  "imageUrl": "/images/exams/dinh-luong-01/q15_bar_rice_export.png",
  "chart_spec": {
    "type": "bar",
    "theme": "emerald",
    "title": "Sáº£n lÆ°á»£ng lÃºa xuáº¥t kháº©u 5 thÃ¡ng Ä‘áº§u nÄƒm",
    "categories": ["ThÃ¡ng 1", "ThÃ¡ng 2", "ThÃ¡ng 3", "ThÃ¡ng 4", "ThÃ¡ng 5"],
    "values": [180, 165, 210, 195, 250],
    "ylabel": "Sáº£n lÆ°á»£ng (nghÃ¬n táº¥n)",
    "ymax": 300
  },
  "options": [
    { "id": "A", "text": "980 nghÃ¬n táº¥n" },
    { "id": "B", "text": "1000 nghÃ¬n táº¥n" },
    { "id": "C", "text": "1020 nghÃ¬n táº¥n" },
    { "id": "D", "text": "950 nghÃ¬n táº¥n" }
  ],
  "correctAnswerId": "B",
  "explanation": "**PhÆ°Æ¡ng phÃ¡p:**\n- Dáº¡ng toÃ¡n: Äá»c hiá»ƒu vÃ  tÃ­nh toÃ¡n tá»•ng sá»‘ liá»‡u tá»« biá»ƒu Ä‘á»“ cá»™t.\n- Máº¥u chá»‘t tÆ° duy: Cá»™ng trá»±c tiáº¿p cÃ¡c giÃ¡ trá»‹ sá»‘ hiá»ƒn thá»‹ trÃªn Ä‘á»‰nh cá»§a 5 cá»™t.\n\n**Lá»i giáº£i chi tiáº¿t:**\n- BÆ°á»›c 1: Liá»‡t kÃª sá»‘ liá»‡u 5 thÃ¡ng:\n  $$180 + 165 + 210 + 195 + 250$$\n- BÆ°á»›c 2: Thá»±c hiá»‡n phÃ©p cá»™ng:\n  $$1000\\text{ (nghÃ¬n táº¥n)}$$\n\n**Káº¿t luáº­n:**\n- ÄÃ¡p Ã¡n: Chá»n B"
}
```

---

### Máº«u 2: CÃ¢u há»i Xá»­ lÃ½ sá»‘ liá»‡u - Biá»ƒu Ä‘á»“ trÃ²n (Pie Chart)
```json
{
  "id": "hsa_dl01_q19",
  "questionNumber": 19,
  "type": "multiple-choice",
  "text": "Biá»ƒu Ä‘á»“ dÆ°á»›i Ä‘Ã¢y biá»ƒu diá»…n cÆ¡ cáº¥u chi tiÃªu háº±ng thÃ¡ng cá»§a má»™t há»™ gia Ä‘Ã¬nh. Biáº¿t tá»•ng chi tiÃªu trong thÃ¡ng cá»§a há»™ gia Ä‘Ã¬nh lÃ  $20\\text{ triá»‡u Ä‘á»“ng}$. Há»i sá»‘ tiá»n gia Ä‘Ã¬nh chi cho khoáº£n **Ä‚n uá»‘ng** nhiá»u hÆ¡n khoáº£n **NhÃ  á»Ÿ** lÃ  bao nhiÃªu triá»‡u Ä‘á»“ng?",
  "imageUrl": "/images/exams/dinh-luong-01/q19_pie_family_expense.png",
  "chart_spec": {
    "type": "pie",
    "theme": "emerald",
    "title": "CÆ¡ cáº¥u chi tiÃªu háº±ng thÃ¡ng cá»§a há»™ gia Ä‘Ã¬nh (tá»•ng = 100 %)",
    "labels": ["Ä‚n uá»‘ng", "NhÃ  á»Ÿ", "GiÃ¡o dá»¥c", "Äi láº¡i", "KhÃ¡c"],
    "values": [35, 25, 18, 12, 10]
  },
  "options": [
    { "id": "A", "text": "1.5 triá»‡u Ä‘á»“ng" },
    { "id": "B", "text": "2.0 triá»‡u Ä‘á»“ng" },
    { "id": "C", "text": "2.5 triá»‡u Ä‘á»“ng" },
    { "id": "D", "text": "3.0 triá»‡u Ä‘á»“ng" }
  ],
  "correctAnswerId": "B",
  "explanation": "**PhÆ°Æ¡ng phÃ¡p:**\n- Dáº¡ng toÃ¡n: TÃ­nh toÃ¡n pháº§n trÄƒm chÃªnh lá»‡ch tá»« biá»ƒu Ä‘á»“ trÃ²n cÆ¡ cáº¥u.\n- Máº¥u chá»‘t tÆ° duy: TÃ­nh hiá»‡u sá»‘ pháº§n trÄƒm giá»¯a 2 má»¥c trÆ°á»›c khi nhÃ¢n vá»›i tá»•ng chi tiÃªu.\n\n**Lá»i giáº£i chi tiáº¿t:**\n- BÆ°á»›c 1: TÃ¬m chÃªnh lá»‡ch pháº§n trÄƒm giá»¯a Ä‚n uá»‘ng vÃ  NhÃ  á»Ÿ:\n  $$35\\% - 25\\% = 10\\%$$\n- BÆ°á»›c 2: TÃ­nh sá»‘ tiá»n chÃªnh lá»‡ch tÆ°Æ¡ng á»©ng:\n  $$20 \\times 10\\% = 2.0\\text{ (triá»‡u Ä‘á»“ng)}$$\n\n**Káº¿t luáº­n:**\n- ÄÃ¡p Ã¡n: Chá»n B"
}
```

---

### Máº«u 3: CÃ¢u há»i Giáº£i tÃ­ch - Äá»“ thá»‹ hÃ m sá»‘ & Miá»n tÃ­ch phÃ¢n
```json
{
  "id": "hsa_dl01_q38",
  "questionNumber": 38,
  "type": "multiple-choice",
  "text": "Cho hÃ m sá»‘ $y = f(x)$ xÃ¡c Ä‘á»‹nh vÃ  liÃªn tá»¥c trÃªn Ä‘oáº¡n $[-2; 6]$ cÃ³ Ä‘á»“ thá»‹ gá»“m má»™t ná»­a Ä‘Æ°á»ng trÃ²n bÃ¡n kÃ­nh 1 vÃ  cÃ¡c Ä‘oáº¡n tháº³ng nhÆ° hÃ¬nh váº½ dÆ°á»›i Ä‘Ã¢y. TÃ­nh tÃ­ch phÃ¢n $I = \\int_{-2}^{6} f(x) \\text{d}x$.",
  "imageUrl": "/images/exams/dinh-luong-01/q38_plot_integral_f_x.png",
  "chart_spec": {
    "type": "function_graph",
    "theme": "emerald",
    "title": "Äá»“ thá»‹ hÃ m sá»‘ y = f(x) trÃªn Ä‘oáº¡n [-2; 6]",
    "domain": [-2, 6],
    "components": [
      { "type": "semi_circle", "center": [-1, 0], "radius": 1, "domain": [-2, 0] },
      { "type": "polyline", "points": [[0, 0], [2, 2], [4, -2], [6, 0]] }
    ],
    "shaded": true
  },
  "options": [
    { "id": "A", "text": "\\frac{\\pi}{2}" },
    { "id": "B", "text": "\\pi" },
    { "id": "C", "text": "\\frac{\\pi}{2} + 2" },
    { "id": "D", "text": "\\frac{\\pi}{4}" }
  ],
  "correctAnswerId": "A",
  "explanation": "**PhÆ°Æ¡ng phÃ¡p:**\n- Dáº¡ng toÃ¡n: Ã nghÄ©a hÃ¬nh há»c cá»§a tÃ­ch phÃ¢n (tÃ­nh diá»‡n tÃ­ch hÃ¬nh pháº³ng).\n- Máº¥u chá»‘t tÆ° duy: PhÃ¢n tÃ¡ch tÃ­ch phÃ¢n thÃ nh tá»•ng diá»‡n tÃ­ch cÃ¡c pháº§n náº±m phÃ­a trÃªn trá»« Ä‘i pháº§n náº±m phÃ­a dÆ°á»›i trá»¥c hoÃ nh.\n\n**Lá»i giáº£i chi tiáº¿t:**\n- BÆ°á»›c 1: TÃ­nh tÃ­ch phÃ¢n trÃªn $[-2; 0]$ (Ná»­a hÃ¬nh trÃ²n bÃ¡n kÃ­nh 1):\n  $$S_1 = \\frac{1}{2} \\pi R^2 = \\frac{1}{2} \\pi \\cdot 1^2 = \\frac{\\pi}{2}$$\n- BÆ°á»›c 2: TÃ­nh tÃ­ch phÃ¢n trÃªn $[0; 6]$ (Hai tam giÃ¡c Ä‘á»‘i xá»©ng qua trá»¥c hoÃ nh):\n  $$S_{\\text{trÃªn}} = \\frac{1}{2} \\times 3 \\times 2 = 3$$\n  $$S_{\\text{dÆ°á»›i}} = \\frac{1}{2} \\times 3 \\times 2 = 3$$\n  Do pháº§n thá»© hai náº±m dÆ°á»›i trá»¥c hoÃ nh nÃªn tÃ­ch phÃ¢n triá»‡t tiÃªu:\n  $$\\int_{0}^{6} f(x) \\text{d}x = 3 - 3 = 0$$\n- BÆ°á»›c 3: Tá»•ng tÃ­ch phÃ¢n toÃ n Ä‘oáº¡n:\n  $$I = \\frac{\\pi}{2} + 0 = \\frac{\\pi}{2}$$\n\n**Káº¿t luáº­n:**\n- ÄÃ¡p Ã¡n: Chá»n A"
}
```

---

### Máº«u 4: CÃ¢u há»i HÃ¬nh há»c khÃ´ng gian 3D (TikZ Vector)
```json
{
  "id": "hsa_dl01_q43",
  "questionNumber": 43,
  "type": "short_answer",
  "text": "Cho hÃ¬nh chÃ³p $S.ABC$ cÃ³ Ä‘Ã¡y $ABC$ lÃ  tam giÃ¡c vuÃ´ng táº¡i $B$, $AB=a$, $BC=a\\sqrt{3}$. Cáº¡nh bÃªn $SA$ vuÃ´ng gÃ³c vá»›i máº·t pháº³ng Ä‘Ã¡y vÃ  $SA=2a$. Gá»i $M$ lÃ  trung Ä‘iá»ƒm cáº¡nh $AB$. TÃ­nh khoáº£ng cÃ¡ch tá»« Ä‘iá»ƒm $M$ Ä‘áº¿n máº·t pháº³ng $(SBC)$ theo $a$ (káº¿t quáº£ lÃ m trÃ²n dÆ°á»›i dáº¡ng há»‡ sá»‘ nhÃ¢n vá»›i $\\sqrt{5}a/5$).",
  "imageUrl": "/images/exams/dinh-luong-01/q43_geo_pyramid_sabc.png",
  "figures": [
    {
      "key": "fig_sabc",
      "type": "tikz",
      "caption": "MÃ´ hÃ¬nh khoáº£ng cÃ¡ch khá»‘i chÃ³p S.ABC",
      "src_url": "/images/exams/dinh-luong-01/q43_geo_pyramid_sabc.png"
    }
  ],
  "correctAnswerId": "1",
  "explanation": "..."
}
```

---

## 5. QUY TRÃŒNH BIÃŠN Táº¬P HÃŒNH áº¢NH 4 BÆ¯á»šC THá»°C CHIáº¾N

Khi táº¡o Ä‘á» thi má»›i hoáº·c cáº­p nháº­t cÃ¢u há»i, biÃªn táº­p viÃªn thá»±c hiá»‡n theo quy trÃ¬nh sau:

### BÆ°á»›c 1: Chuáº©n bá»‹ dá»¯ liá»‡u sá»‘ liá»‡u
XÃ¡c Ä‘á»‹nh loáº¡i biá»ƒu Ä‘á»“:
- Biá»ƒu Ä‘á»“ cá»™t: TÃªn trá»¥c hoÃ nh, tÃªn trá»¥c tung, danh sÃ¡ch danh má»¥c, giÃ¡ trá»‹ tÆ°Æ¡ng á»©ng.
- Biá»ƒu Ä‘á»“ trÃ²n: Danh sÃ¡ch cÃ¡c khoáº£n má»¥c, giÃ¡ trá»‹ % (báº¯t buá»™c tá»•ng cÃ¡c má»¥c = 100%).

### BÆ°á»›c 2: Cháº¡y lá»‡nh sinh áº£nh tá»± Ä‘á»™ng (CLI)
Má»Ÿ terminal táº¡i thÆ° má»¥c dá»± Ã¡n vÃ  gá»i script sinh áº£nh:
```bash
# Sinh biá»ƒu Ä‘á»“ cá»™t Emerald
python scripts/generate_hsa_chart.py \
  --type bar \
  --title "Sáº£n lÆ°á»£ng lÃºa xuáº¥t kháº©u 5 thÃ¡ng Ä‘áº§u nÄƒm" \
  --labels "ThÃ¡ng 1, ThÃ¡ng 2, ThÃ¡ng 3, ThÃ¡ng 4, ThÃ¡ng 5" \
  --values "180, 165, 210, 195, 250" \
  --ylabel "Sáº£n lÆ°á»£ng (nghÃ¬n táº¥n)" \
  --theme emerald \
  --out "public/images/exams/dinh-luong-01/q12_bar_coffee_export.png"

# Sinh biá»ƒu Ä‘á»“ trÃ²n Emerald
python scripts/generate_hsa_chart.py \
  --type pie \
  --title "CÆ¡ cáº¥u chi tiÃªu háº±ng thÃ¡ng cá»§a há»™ gia Ä‘Ã¬nh (tá»•ng = 100 %)" \
  --labels "Ä‚n uá»‘ng, NhÃ  á»Ÿ, GiÃ¡o dá»¥c, Äi láº¡i, KhÃ¡c" \
  --values "35, 25, 18, 12, 10" \
  --theme emerald \
  --out "public/images/exams/dinh-luong-01/q18_pie_family_expense.png"
```

### BÆ°á»›c 3: ÄÆ°a áº£nh vÃ o thÆ° má»¥c dá»± Ã¡n & nhÃºng vÃ o JSON
- Kiá»ƒm tra file áº£nh Ä‘Ã£ xuáº¥t hiá»‡n trong thÆ° má»¥c `public/images/exams/[ma_de]/`.
- Ghi trÆ°á»ng `"imageUrl": "/images/exams/[ma_de]/[ten_anh].png"` vÃ o file JSON cÃ¢u há»i.
- Ghi trÆ°á»ng `"chart_spec"` Ä‘á»ƒ lÆ°u trá»¯ cáº¥u hÃ¬nh sinh áº£nh.

### BÆ°á»›c 4: Kiá»ƒm thá»­ hiá»ƒn thá»‹ trÃªn web
Cháº¡y lá»‡nh kiá»ƒm tra Ä‘á» thi:
```bash
node -e "
const fs = require('fs');
const exam = JSON.parse(fs.readFileSync('src/data/exams/dinh-luong-01.json'));
exam.questions.forEach(q => {
  if (q.imageUrl && !fs.existsSync('public' + q.imageUrl)) {
    console.error('Thiáº¿u áº£nh cÃ¢u ' + q.questionNumber + ': ' + q.imageUrl);
  }
});
console.log('Kiá»ƒm tra hoÃ n táº¥t!');
"
```

---

## 6. Báº¢NG CHECKLIST NGHIá»†M THU CHáº¤T LÆ¯á»¢NG (QC CHECKLIST)

TrÆ°á»›c khi commit má»™t cÃ¢u há»i cÃ³ hÃ¬nh áº£nh vÃ o há»‡ thá»‘ng, ngÆ°á»i biÃªn táº­p pháº£i kiá»ƒm tra 5 tiÃªu chÃ­:

- [ ] **1. Äá»™ sáº¯c nÃ©t (Resolution):** Chiá»u rá»™ng tá»‘i thiá»ƒu Ä‘áº¡t `1024px`, khÃ´ng vá»¡ háº¡t khi zoom to trong Lightbox.
- [ ] **2. TÃ­nh nháº¥t quÃ¡n mÃ u sáº¯c (Emerald Theme):** CÃ¡c nÃ©t viá»n vÃ  tiÃªu Ä‘á» mang mÃ u xanh ngá»c `#0B3B24`, khÃ´ng pha táº¡p mÃ u Ä‘á» máº­n cá»§a Fervid hay mÃ u neon láº¡.
- [ ] **3. TÃ­nh chÃ­nh xÃ¡c sá»‘ liá»‡u:** Sá»‘ liá»‡u ghi trÃªn hÃ¬nh váº½ pháº£i khá»›p 100% vá»›i sá»‘ liá»‡u trong vÄƒn báº£n Ä‘á» bÃ i vÃ  báº£ng phÆ°Æ¡ng Ã¡n A/B/C/D.
- [ ] **4. NguyÃªn lÃ½ Tufte (Sáº¡ch sáº½, khÃ´ng rÃ¡c thá»‹ giÃ¡c):** KhÃ´ng cÃ³ khung viá»n há»™p Ä‘Ã³ng kÃ­n bÃªn ngoÃ i, khÃ´ng cÃ³ bÃ³ng Ä‘á»• 3D, khÃ´ng cÃ³ watermark hay logo láº¡.
- [ ] **5. File tá»“n táº¡i há»£p lá»‡:** ÄÆ°á»ng dáº«n `imageUrl` báº¯t Ä‘áº§u báº±ng `/images/exams/...` vÃ  file áº£nh cÃ³ thá»±c trong thÆ° má»¥c `public/`.

