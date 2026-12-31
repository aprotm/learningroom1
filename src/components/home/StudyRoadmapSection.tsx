import Link from "next/link";
import { ArrowRight } from "lucide-react";

const STAGES = [
  {
    step: "1",
    title: "Đánh giá đúng xuất phát điểm",
    description:
      "Làm 1 đề toàn phần 150 câu theo đúng khóa giờ để xác định phân môn mạnh và phân môn đang mất nhiều thời gian.",
    href: "/exams?category=full",
    linkLabel: "Chọn đề 150 câu đầu tiên",
  },
  {
    step: "2",
    title: "Vá lỗ hổng có trọng tâm",
    description:
      "Mở Sổ lỗi sai để làm lại chính những câu từng nhầm, kết hợp tra nhanh Sổ tay công thức và chuyên đề trọng điểm.",
    href: "/mistakes",
    linkLabel: "Mở Sổ lỗi sai",
  },
  {
    step: "3",
    title: "Rèn sức bền phòng máy",
    description:
      "Luyện đều từng phần khóa giờ 75p–60p–60p và đối chiếu mục tiêu điểm chuẩn ở bảng 432 ngành xét tuyển.",
    href: "/exams",
    linkLabel: "Vào kho đề thi thử",
  },
] as const;

export function StudyRoadmapSection() {
  return (
    <section
      aria-labelledby="roadmap-heading"
      className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            <h2
              id="roadmap-heading"
              className="font-serif text-2xl sm:text-4xl font-semibold text-[#141413] tracking-[-0.02em] leading-[1.2]"
            >
              Nên bắt đầu ôn từ đâu?
            </h2>
            <p className="text-base text-[#57534E] leading-[1.65]">
              Thay vì làm đề dồn dập không định hướng, bạn có thể đi theo 3 bước rõ ràng dưới đây trên cùng một nền tảng.
            </p>
          </div>

          <ol className="space-y-5">
            {STAGES.map((stage) => (
              <li
                key={stage.step}
                className="flex items-start gap-4 pb-5 border-b border-[#E6E2D8] last:border-b-0 last:pb-0"
              >
                <span className="w-8 h-8 rounded-full bg-[#EBF5F0] text-[#047857] border border-[#059669]/25 font-mono text-sm font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                  {stage.step}
                </span>
                <div className="space-y-1.5">
                  <h3 className="text-base sm:text-lg font-bold text-[#141413]">
                    {stage.title}
                  </h3>
                  <p className="text-sm text-[#57534E] leading-[1.65]">
                    {stage.description}
                  </p>
                  <Link
                    href={stage.href}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#047857] hover:text-[#065F46] transition-colors pt-0.5"
                  >
                    <span>{stage.linkLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-2xl overflow-hidden border border-[#E6E2D8] bg-[#F2EFE9] shadow-[0_1px_2px_rgba(20,20,19,0.04),0_12px_28px_-18px_rgba(20,20,19,0.12)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/Images/editorial/roadmap-three-stages.jpg"
              alt="Minh họa lộ trình ba bậc tiến bộ khi luyện thi Đánh giá năng lực HSA"
              className="w-full h-auto object-cover aspect-video"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
