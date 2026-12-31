"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQ_ITEMS = [
  {
    q: "Cấu trúc đề thi ĐGNL ĐHQGHN gồm bao nhiêu câu và tính thời gian thế nào?",
    a: "Đề thi toàn phần gồm 150 câu hỏi trong 195 phút, chia thành 3 phần độc lập: Phần 1 Tư duy định lượng (50 câu / 75 phút, gồm 35 câu trắc nghiệm và 15 câu điền đáp án ngắn), Phần 2 Tư duy định tính (50 câu / 60 phút, gồm 25 câu đơn và 5 chùm ngữ liệu × 5 câu), Phần 3 Tự chọn (50 câu / 60 phút, chọn Khoa học B1 hoặc Tiếng Anh B2).",
  },
  {
    q: "Nên chọn Phần 3 Khoa học (B1) hay Tiếng Anh (B2)?",
    a: "Nếu bạn có thế mạnh về 3 trong 5 môn Vật lí, Hóa học, Sinh học, Lịch sử, Địa lí và định hướng xét tuyển các ngành cần tổ hợp khoa học, Tuyến B1 phù hợp hơn. Nếu nền tảng ngoại ngữ tốt và muốn tối ưu tốc độ đọc hiểu tiếng Anh, Tuyến B2 giúp tập trung ôn 1 môn thay vì 3 môn.",
  },
  {
    q: "15 câu điền đáp án ngắn ở Phần Toán chấm theo định dạng nào?",
    a: "Thí sinh nhập trực tiếp số nguyên, số thập phân hoặc phân số tối giản theo yêu cầu đề bài. Trên HSARoom, ô nhập đáp số hỗ trợ kiểm tra tương đương và hiển thị chi tiết từng bước biến đổi cùng bẫy tính toán sau khi nộp.",
  },
  {
    q: "Điểm thi HSA có thể dùng để xét tuyển những trường đại học nào?",
    a: "Bạn có thể tra cứu trực tiếp danh mục ngành và mức điểm chuẩn tham khảo ngay ở công cụ Tra cứu điểm chuẩn phía trên trang chủ để lọc theo trường, tổ hợp và mức điểm mục tiêu của mình.",
  },
  {
    q: "Sổ lỗi sai và chuỗi luyện tập hằng ngày được lưu trữ ra sao?",
    a: "Các câu trả lời sai trong phiên luyện được tự động tổng hợp vào Sổ lỗi sai để bạn làm lại có trọng tâm. Khi đăng nhập tài khoản thí sinh, lịch sử làm bài và tiến độ theo phân môn sẽ được lưu tập trung trong Bảng tiến độ.",
  },
  {
    q: "Tôi có thể luyện thử đề và tra cứu sổ tay công thức miễn phí không?",
    a: "Có. Bạn có thể làm câu hỏi mỗi ngày ngay trên trang chủ, duyệt kho đề thi thử, tra cứu Sổ tay công thức và đọc các chuyên đề đang mở mà không cần trả phí.",
  },
] as const;

export function HsaFaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      aria-labelledby="faq-heading"
      className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8"
    >
      <div className="space-y-2.5 text-center">
        <h2
          id="faq-heading"
          className="font-serif text-2xl sm:text-4xl font-semibold text-[#141413] tracking-[-0.02em]"
        >
          Câu hỏi thường gặp
        </h2>
        <p className="text-base text-[#57534E]">
          Giải đáp nhanh về cấu trúc bài thi HSA và cách sử dụng HSARoom hiệu quả.
        </p>
      </div>

      <div className="rounded-2xl bg-white border border-[#E6E2D8] divide-y divide-[#E6E2D8] overflow-hidden">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.q}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-[#FAF9F5] transition-colors cursor-pointer"
              >
                <span className="text-base font-semibold text-[#141413] leading-snug">
                  {item.q}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#57534E] shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                    isOpen ? "rotate-180 text-[#047857]" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-6 pb-5 text-sm sm:text-[15px] text-[#57534E] leading-[1.68]">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
