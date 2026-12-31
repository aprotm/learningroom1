import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface ProblemMethodRow {
  part: string;
  constraint: string;
  challenge: string;
  solution: string;
  href: string;
  linkLabel: string;
}

const ROWS: ProblemMethodRow[] = [
  {
    part: "Phần 1 · Tư duy định lượng",
    constraint: "50 câu / 75 phút (35 MCQ + 15 điền đáp án ngắn)",
    challenge:
      "15 câu điền số không có phương án A–D để loại trừ hay thử ngược; nhầm dấu hoặc nhập lệch định dạng phân số là mất điểm trực tiếp.",
    solution:
      "Luyện trực tiếp trên ô nhập đáp số chuẩn máy tính, kèm lời giải từng bước và lưu ý bẫy tính toán thường gặp.",
    href: "/exams?category=quantitative",
    linkLabel: "Luyện phần định lượng",
  },
  {
    part: "Phần 2 · Tư duy định tính",
    constraint: "50 câu / 60 phút (25 câu đơn + 5 chùm × 5 câu)",
    challenge:
      "Đọc ngữ liệu dài trên màn hình máy tính dễ đứt mạch khi phải cuộn lên xuống liên tục để đối chiếu với 5 câu hỏi con.",
    solution:
      "Giao diện chia đôi 2 cột y hệt phòng máy: ngữ liệu cố định bên trái, câu hỏi bên phải, lời giải trích dẫn trực tiếp căn cứ.",
    href: "/exams?category=qualitative",
    linkLabel: "Luyện phần định tính",
  },
  {
    part: "Cơ chế khóa giờ toàn phần",
    constraint: "75 phút → 60 phút → 60 phút độc lập",
    challenge:
      "Hết giờ mỗi phần hệ thống tự động đóng lại, thí sinh không thể quay về sửa các câu bỏ sót từ phần trước.",
    solution:
      "Thi thử theo đúng nhịp khóa giờ từng phần, tự động gom câu sai vào Sổ lỗi sai để ôn lại có trọng tâm thay vì làm lại lan man.",
    href: "/exams?category=full",
    linkLabel: "Thử đề toàn phần 150 câu",
  },
];

export function HsaProblemMethodSection() {
  return (
    <section
      aria-labelledby="problem-method-heading"
      className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8"
    >
      <div className="rounded-2xl bg-[#F2EFE9] border border-[#E6E2D8] p-6 sm:p-10">
        <div className="max-w-2xl space-y-3 pb-8 border-b border-[#E6E2D8]">
          <h2
            id="problem-method-heading"
            className="font-serif text-2xl sm:text-4xl font-semibold text-[#141413] tracking-[-0.02em] leading-[1.2]"
          >
            Những rào cản thực tế khi thi HSA trên máy — và cách HSARoom tháo gỡ
          </h2>
          <p className="text-base text-[#57534E] leading-[1.65]">
            Ôn đúng kiến thức là điều kiện cần. Quen nhịp phòng máy 195 phút, thao tác điền số và cách đọc chùm ngữ liệu mới giúp giữ vững phong độ khi vào thi thật.
          </p>
        </div>

        <div className="divide-y divide-[#E6E2D8]">
          {ROWS.map((row) => (
            <div
              key={row.part}
              className="py-7 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start"
            >
              <div className="lg:col-span-4 space-y-1.5">
                <h3 className="text-lg font-bold text-[#141413] tracking-[-0.015em]">
                  {row.part}
                </h3>
                <p className="text-xs font-mono font-medium text-[#57534E] tabular-nums">
                  {row.constraint}
                </p>
              </div>

              <div className="lg:col-span-4 space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider text-[#C96442]">
                  Khó khăn thường gặp
                </div>
                <p className="text-sm text-[#57534E] leading-[1.65]">
                  {row.challenge}
                </p>
              </div>

              <div className="lg:col-span-4 space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-[#047857]">
                  Cách HSARoom giải quyết
                </div>
                <p className="text-sm text-[#141413] leading-[1.65]">
                  {row.solution}
                </p>
                <Link
                  href={row.href}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#047857] hover:text-[#065F46] transition-colors"
                >
                  <span>{row.linkLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
