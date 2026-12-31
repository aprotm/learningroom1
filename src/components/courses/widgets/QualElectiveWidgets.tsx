"use client";

import React, { useState } from "react";
import { Check, X } from "lucide-react";

const WORD_DIAGNOSTICS = [
  {
    word: "cánh đồng",
    category: "Từ ghép chính phụ",
    conclusion: "Tiếng chính \"đồng\" đứng sau, tiếng phụ \"cánh\" gợi không gian rộng. Ngoại lệ cần nhớ khi thi HSA.",
    tests: [
      { name: "Chêm xen", passed: false, note: "Không thể nói \"cánh rất đồng\"" },
      { name: "Đảo vị trí", passed: false, note: "Không thể nói \"đồng cánh\"" },
      { name: "Mờ / chuyển nghĩa", passed: false, note: "Hai tiếng vẫn gợi nghĩa không gian rõ" },
      { name: "Thế đối lập", passed: false, note: "Không có cặp đối lập trực tiếp" },
    ],
  },
  {
    word: "cá mập",
    category: "Từ ghép chính phụ",
    conclusion: "Thành tố \"mập\" đã mất nghĩa gốc béo tốt, chuyển sang định danh loài cá.",
    tests: [
      { name: "Chêm xen", passed: false, note: "Không thể nói \"cá rất mập\" theo nghĩa loài" },
      { name: "Đảo vị trí", passed: false, note: "Không thể nói \"mập cá\"" },
      { name: "Mờ / chuyển nghĩa", passed: true, note: "Tiếng \"mập\" đã chuyển nghĩa gốc" },
      { name: "Thế đối lập", passed: false, note: "Không có cặp đối lập" },
    ],
  },
  {
    word: "hoa hồng",
    category: "Từ ghép chính phụ",
    conclusion: "Chỉ một loài hoa cố định, không tách nghĩa theo màu sắc.",
    tests: [
      { name: "Chêm xen", passed: false, note: "\"hoa rất hồng\" làm sai nghĩa gốc" },
      { name: "Đảo vị trí", passed: false, note: "Không thể nói \"hồng hoa\"" },
      { name: "Mờ / chuyển nghĩa", passed: true, note: "Nghĩa toàn thể khác nghĩa màu sắc" },
      { name: "Thế đối lập", passed: false, note: "Không tạo cặp đối lập" },
    ],
  },
  {
    word: "bay cao",
    category: "Cụm 2 từ đơn",
    conclusion: "Kết hợp lỏng lẻo giữa động từ và tính từ; chêm xen được và có thế đối lập.",
    tests: [
      { name: "Chêm xen", passed: true, note: "\"bay rất cao\" giữ nguyên nghĩa" },
      { name: "Đảo vị trí", passed: false, note: "Trật tự cố định của cụm động từ" },
      { name: "Mờ / chuyển nghĩa", passed: false, note: "Cả hai tiếng giữ nguyên nghĩa gốc" },
      { name: "Thế đối lập", passed: true, note: "Đối lập với \"bay thấp\"" },
    ],
  },
  {
    word: "bén mảng",
    category: "Từ phức (2 tiếng mờ nghĩa)",
    conclusion: "Cả hai thành tố đều mờ nghĩa gốc, kết hợp tạo nghĩa mới là lảng vảng tới gần.",
    tests: [
      { name: "Chêm xen", passed: false, note: "Không thể chêm tiếng khác vào giữa" },
      { name: "Đảo vị trí", passed: false, note: "Không thể nói \"mảng bén\"" },
      { name: "Mờ / chuyển nghĩa", passed: true, note: "Cả \"bén\" và \"mảng\" đều mờ nghĩa gốc" },
      { name: "Thế đối lập", passed: false, note: "Không có cặp đối lập" },
    ],
  },
  {
    word: "quần áo",
    category: "Từ ghép đẳng lập",
    conclusion: "Hai tiếng bình đẳng ngữ pháp, cùng phạm trù trang phục và đảo vị không đổi nghĩa.",
    tests: [
      { name: "Chêm xen", passed: false, note: "Khối từ vựng cố định chỉ trang phục" },
      { name: "Đảo vị trí", passed: true, note: "Nói \"áo quần\" nghĩa tương đương" },
      { name: "Mờ / chuyển nghĩa", passed: false, note: "Cả hai tiếng rõ nghĩa gốc" },
      { name: "Thế đối lập", passed: false, note: "Quan hệ sóng đôi hợp nghĩa" },
    ],
  },
];

export function VietnameseWordTester() {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const current = WORD_DIAGNOSTICS[selectedIdx];

  return (
    <div className="rounded-2xl bg-[#FAF9F5] border border-[#E6E2D8] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap gap-2">
        {WORD_DIAGNOSTICS.map((item, idx) => (
          <button
            key={item.word}
            type="button"
            onClick={() => setSelectedIdx(idx)}
            className={`min-h-[40px] px-3.5 py-2 rounded-xl text-sm font-semibold border cursor-pointer ${
              idx === selectedIdx ? "bg-[#047857] border-[#047857] text-white" : "bg-white border-[#E6E2D8] text-[#141413]"
            }`}
          >
            {item.word}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {current.tests.map((t) => (
          <div key={t.name} className="rounded-xl bg-white border border-[#E6E2D8] p-3.5 flex items-start gap-3">
            <span className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${t.passed ? "bg-[#EBF5F0] text-[#047857]" : "bg-[#FBF2EE] text-[#9A4326]"}`}>
              {t.passed ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
            </span>
            <div>
              <div className="text-sm font-bold text-[#141413]">{t.name}</div>
              <div className="text-xs text-[#57534E]">{t.note}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="rounded-xl bg-[#EBF5F0] border border-[#059669]/25 px-4 py-3 text-sm text-[#065F46]">
        <strong>Kết luận ({current.word}): {current.category}.</strong> {current.conclusion}
      </div>
    </div>
  );
}

const RHETORIC_SAMPLES = [
  {
    quote: "Thấy một mặt trời trong lăng rất đỏ",
    device: "Ẩn dụ",
    relation: "Tương đồng phẩm chất (soi sáng, đem lại niềm tin)",
    effect: "Tôn vinh vai trò lớn lao của Bác Hồ một cách trang trọng, gợi hình.",
  },
  {
    quote: "Áo nâu liền với áo xanh / Nông thôn cùng với thị thành đứng lên",
    device: "Hoán dụ",
    relation: "Tương cận (trang phục và nơi ở gọi thay con người)",
    effect: "Nhấn mạnh khối đoàn kết rộng lớn giữa nông dân và công nhân.",
  },
  {
    quote: "Lom khom dưới núi tiều vài chú / Lác đác bên sông chợ mấy nhà",
    device: "Đảo ngữ kết hợp từ láy",
    relation: "Đưa từ láy gợi hình lên đầu câu",
    effect: "Khắc sâu sự thưa thớt, tĩnh lặng của cảnh chiều Đèo Ngang.",
  },
];

export function RhetoricIdentifierWidget() {
  const [idx, setIdx] = useState<number>(0);
  const [picked, setPicked] = useState<string>("");

  const items = [
    {
      tab: "Đoạn trích 1 · Hoán dụ",
      excerpt:
        "“Áo nâu liền với áo xanh / Nông thôn cùng với thị thành đứng lên.” (Tố Hữu — Việt Bắc)",
      question:
        "Biện pháp tu từ nổi bật trong hai dòng thơ trên là gì và nhằm biểu đạt nội dung nào?",
      options: [
        {
          key: "A",
          text: "Hoán dụ: lấy trang phục (“áo nâu”, “áo xanh”) và địa bàn (“nông thôn”, “thị thành”) để chỉ tầng lớp nhân dân.",
        },
        {
          key: "B",
          text: "Ẩn dụ: so sánh ngầm màu áo với sự thay đổi của thiên nhiên Việt Bắc.",
        },
        {
          key: "C",
          text: "Nhân hóa: gán hành động “đứng lên” cho các sự vật vô tri.",
        },
        {
          key: "D",
          text: "Nói quá: phóng đại quy mô cuộc kháng chiến toàn dân.",
        },
      ],
      correct: "A",
      explanation:
        "Trang phục và nơi cư trú có quan hệ gần gũi (tương cận) với con người: áo nâu chỉ nông dân, áo xanh chỉ công nhân; kết hợp “nông thôn – thị thành” biểu đạt khối đoàn kết toàn dân.",
    },
    {
      tab: "Đoạn trích 2 · Đảo ngữ & Từ láy",
      excerpt:
        "“Lom khom dưới núi, tiều vài chú / Lác đác bên sông, chợ mấy nhà.” (Bà Huyện Thanh Quan)",
      question:
        "Việc đảo các từ láy “lom khom”, “lác đác” lên đầu mỗi câu thơ có tác dụng gì?",
      options: [
        {
          key: "A",
          text: "Nhấn mạnh dáng vẻ nhỏ bé, thưa thớt của con người và cảnh vật lúc chiều tà.",
        },
        {
          key: "B",
          text: "Tạo nhịp điệu dồn dập, thể hiện không khí lao động tấp nập.",
        },
        {
          key: "C",
          text: "Liên kết câu bằng phép lặp từ vựng trực tiếp.",
        },
        {
          key: "D",
          text: "Chuyển đổi mục đích phát ngôn từ trần thuật sang nghi vấn.",
        },
      ],
      correct: "A",
      explanation:
        "Đảo vị ngữ chứa từ láy gợi hình lên đầu câu giúp tô đậm sự vắng vẻ, thưa thớt của không gian Đèo Ngang.",
    },
  ];

  const current = items[idx];
  const isRight = picked === current.correct;

  return (
    <div className="rounded-2xl bg-[#FAF9F5] border border-[#E6E2D8] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap gap-2">
        {items.map((item, i) => (
          <button
            key={item.tab}
            type="button"
            onClick={() => {
              setIdx(i);
              setPicked("");
            }}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
              i === idx
                ? "bg-[#047857] border-[#047857] text-white"
                : "bg-white border-[#E6E2D8] text-[#141413]"
            }`}
          >
            {item.tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <blockquote className="lg:col-span-5 rounded-xl bg-white border border-[#E6E2D8] p-4 font-serif text-sm sm:text-base text-[#141413] italic leading-relaxed">
          {current.excerpt}
        </blockquote>

        <div className="lg:col-span-7 space-y-2.5">
          <div className="text-xs sm:text-sm font-semibold text-[#141413]">
            {current.question}
          </div>
          <div className="space-y-1.5">
            {current.options.map((opt) => {
              const selected = picked === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setPicked(opt.key)}
                  className={`w-full rounded-xl border px-3 py-2 text-left text-xs leading-relaxed cursor-pointer transition-colors ${
                    selected
                      ? "bg-[#ECFDF5] border-[#047857] text-[#065F46] font-semibold"
                      : "bg-white border-[#E6E2D8] text-[#141413] hover:bg-[#F2EFE9]/60"
                  }`}
                >
                  <span className="font-mono font-bold mr-2">{opt.key}.</span>
                  {opt.text}
                </button>
              );
            })}
          </div>

          {picked && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
                isRight
                  ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]"
                  : "bg-[#FBF2EE] border-[#F0D5C8] text-[#9A4326]"
              }`}
            >
              <strong>
                {isRight ? "Chính xác." : `Đáp án đúng: ${current.correct}.`}
              </strong>{" "}
              {current.explanation}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const GENRES = [
  { key: "Thơ", axis: "Nhân vật trữ tình, vần nhịp, hình ảnh cô đọng", question: "Nhận diện cảm hứng chủ đạo và biện pháp tu từ." },
  { key: "Truyện–Tiểu thuyết", axis: "Cốt truyện, tình huống, điểm nhìn trần thuật", question: "Phân tích tâm lí nhân vật và vai trò ngôi kể." },
  { key: "Kí", axis: "Tính xác thực người thật việc thật + cái tôi tác giả", question: "Phân biệt yếu tố tự sự thực tế với cảm xúc trữ tình." },
  { key: "Kịch", axis: "Xung đột kịch và lời thoại hành động trực tiếp", question: "Xác định cao trào mâu thuẫn giữa hai tuyến nhân vật." },
];

export function LiteraryGenreMatrixWidget() {
  const [idx, setIdx] = useState<number>(0);
  const g = GENRES[idx];
  return (
    <div className="rounded-2xl bg-[#FAF9F5] border border-[#E6E2D8] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap gap-2">
        {GENRES.map((item, i) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setIdx(i)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
              i === idx ? "bg-[#047857] border-[#047857] text-white" : "bg-white border-[#E6E2D8] text-[#141413]"
            }`}
          >
            {item.key}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl bg-white border border-[#E6E2D8] p-4">
          <div className="text-xs font-bold text-[#047857] uppercase mb-1">Trục đặc trưng</div>
          <div className="text-[#141413] font-medium">{g.axis}</div>
        </div>
        <div className="rounded-xl bg-[#F2EFE9] border border-[#E6E2D8] p-4">
          <div className="text-xs font-bold text-[#57534E] uppercase mb-1">Câu hỏi HSA hay gặp</div>
          <div className="text-[#141413] font-medium">{g.question}</div>
        </div>
      </div>
    </div>
  );
}

const READING_OPTIONS = [
  { key: "A", text: "Lo lắng về chất lượng dịch vụ.", ok: false, reason: "Bẫy bịa cảm xúc: đoạn trích không có chi tiết phàn nàn nào." },
  { key: "B", text: "Chỉ đưa số liệu khô khan, không có sắc thái đánh giá.", ok: false, reason: "Bẫy trung lập cứng: tác giả chủ đích chọn các chi tiết vinh danh." },
  { key: "C", text: "Nghi ngờ tính xác thực của bảng xếp hạng quốc tế.", ok: false, reason: "Bẫy đảo ngược thái độ: văn bản hoàn toàn tin tưởng dẫn lại giải thưởng." },
  { key: "D", text: "Tự hào, lạc quan về vị thế ngày càng tăng.", ok: true, reason: "Đáp án đúng: bám sát chuỗi từ ngữ tích cực (\"vinh danh\", \"cao nhất\")." },
];

export function ReadingTrapAnalyzerWidget() {
  const [selected, setSelected] = useState<string>("D");
  const cur = READING_OPTIONS.find((o) => o.key === selected) ?? READING_OPTIONS[3];
  return (
    <div className="rounded-2xl bg-[#FAF9F5] border border-[#E6E2D8] p-4 sm:p-5 space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {READING_OPTIONS.map((o) => (
          <button
            key={o.key}
            type="button"
            onClick={() => setSelected(o.key)}
            className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-left text-xs font-semibold cursor-pointer ${
              selected === o.key
                ? o.ok
                  ? "bg-[#047857] border-[#047857] text-white"
                  : "bg-[#C96442] border-[#C96442] text-white"
                : "bg-white border-[#E6E2D8] text-[#141413]"
            }`}
          >
            <span className="font-mono mr-1.5">{o.key}.</span>{o.text}
          </button>
        ))}
      </div>
      <div className={`rounded-xl border px-4 py-3 text-xs sm:text-sm ${cur.ok ? "bg-[#EBF5F0] border-[#059669]/25 text-[#065F46]" : "bg-[#FBF2EE] border-[#E9C6B8] text-[#9A4326]"}`}>
        <strong>{cur.ok ? "Chính xác:" : "Nhận diện bẫy:"}</strong> {cur.reason}
      </div>
    </div>
  );
}

const EN_PATTERNS = [
  {
    name: "No sooner... than",
    original: "As soon as the manager announced the policy, employees protested.",
    transformed: "No sooner had the manager announced the policy than the employees protested.",
    note: "Đảo 'had' lên trước chủ ngữ ở mệnh đề đầu, nối với 'than' (không dùng 'when').",
  },
  {
    name: "Not until... did",
    original: "Scientists did not realize the problem until 1990.",
    transformed: "Not until 1990 did scientists realize the problem.",
    note: "Chỉ đảo trợ động từ ở mệnh đề chính phía sau.",
  },
  {
    name: "Subjunctive",
    original: "Every citizen must participate in recycling.",
    transformed: "It is essential that every citizen participate in recycling.",
    note: "Giữ nguyên động từ nguyên thể không chia '-s' sau 'that'.",
  },
];

export function EnglishTransformWidget() {
  const [idx, setIdx] = useState<number>(0);
  const p = EN_PATTERNS[idx];
  return (
    <div className="rounded-2xl bg-[#FAF9F5] border border-[#E6E2D8] p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap gap-2">
        {EN_PATTERNS.map((item, i) => (
          <button
            key={item.name}
            type="button"
            onClick={() => setIdx(i)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
              i === idx ? "bg-[#047857] border-[#047857] text-white" : "bg-white border-[#E6E2D8] text-[#141413]"
            }`}
          >
            {item.name}
          </button>
        ))}
      </div>
      <div className="rounded-xl bg-white border border-[#E6E2D8] p-4 space-y-2 text-sm">
        <div className="text-xs text-[#57534E]">Câu gốc: <span className="text-[#141413] italic">{p.original}</span></div>
        <div className="text-xs text-[#047857] font-semibold">Câu chuẩn B2: <span className="text-[#141413] font-bold">{p.transformed}</span></div>
        <div className="text-xs text-[#9A4326] bg-[#FBF2EE] rounded-lg px-3 py-2">{p.note}</div>
      </div>
    </div>
  );
}

const SCIENCE_SUBJECTS = [
  { id: "li", name: "Vật lí", group: "Tự nhiên", tip: "Đổi đơn vị chuẩn SI trước khi điền số." },
  { id: "hoa", name: "Hóa học", group: "Tự nhiên", tip: "Đọc kỹ dữ liệu phổ/phương trình cân bằng." },
  { id: "sinh", name: "Sinh học", group: "Tự nhiên", tip: "Ghi nhớ quy tắc làm tròn trong xác suất di truyền." },
  { id: "su", name: "Lịch sử", group: "Xã hội", tip: "Bám sát mốc thời gian và nguồn tư liệu." },
  { id: "dia", name: "Địa lí", group: "Xã hội", tip: "Đọc kỹ đơn vị trục biểu đồ trước khi nhận xét." },
];

export function ScienceSelectorWidget() {
  const [selected, setSelected] = useState<string[]>(["li", "hoa", "sinh"]);

  function toggleSubject(id: string) {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  }

  return (
    <div className="rounded-2xl bg-[#FAF9F5] border border-[#E6E2D8] p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap gap-2">
        {SCIENCE_SUBJECTS.map((sub) => {
          const active = selected.includes(sub.id);
          return (
            <button
              key={sub.id}
              type="button"
              onClick={() => toggleSubject(sub.id)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-sm font-semibold border cursor-pointer ${
                active ? "bg-[#047857] border-[#047857] text-white" : "bg-white border-[#E6E2D8] text-[#141413]"
              }`}
            >
              {sub.name}
            </button>
          );
        })}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
        {SCIENCE_SUBJECTS.filter((s) => selected.includes(s.id)).map((s) => (
          <div key={s.id} className="rounded-xl bg-white border border-[#E6E2D8] p-3 space-y-1">
            <div className="font-bold text-[#141413]">{s.name} · ~16–17 câu</div>
            <div className="text-[#047857] font-medium">20 phút gợi ý</div>
            <div className="text-[#57534E]">{s.tip}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
