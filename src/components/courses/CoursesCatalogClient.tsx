"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Sparkles,
  Clock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Compass,
  Layers,
  Sigma,
  BookMarked,
  Atom,
  ChevronRight,
  GraduationCap,
} from "lucide-react";

// Multi-subject, Multi-topic Curriculum Structure for HSA Platform
export const CURRICULUM_DATA = [
  {
    id: "dinh-luong",
    name: "Tư duy Định lượng",
    shortName: "Toán học",
    icon: Sigma,
    badge: "7 Chuyên đề",
    description: "Các phương pháp đếm nhanh, tối ưu hóa thời gian và tư duy hình học giải quyết 50 câu toán HSA trong 75 phút.",
    topics: [
      {
        id: "chuyen-de-01-bat-phuong-trinh",
        title: "Bất phương trình & Hệ BPT bậc nhất hai ẩn",
        category: "Đại số & Quy hoạch tuyến tính",
        intro:
          "Xác định miền nghiệm nửa mặt phẳng, định lí cực biên và kỹ thuật giải bài toán tối ưu quy hoạch tuyến tính thực tế trong đề thi HSA.",
        status: "active",
        badge: "Trọng tâm ĐGNL",
        totalLessons: 1,
        liveLessons: 1,
        practiceQuestions: 9,
        lessons: [
          {
            id: "cd-01-full",
            displayNumber: "Chuyên đề 1",
            title: "Bất phương trình bậc nhất hai ẩn",
            subtitle: "Quy hoạch tuyến tính & Đồ thị miền nghiệm",
            desc: "Nắm vững quy tắc vẽ miền nghiệm đa giác, 3 bước tối ưu hóa hàm mục tiêu F(x; y) và giải trọn vẹn 9 ví dụ thực tế.",
            time: "15 phút đọc & luyện",
            level: "Cơ bản đến Vận dụng",
            practiceCount: "9 ví dụ tương tác",
            href: "/courses/chuyen-de-01",
            status: "live",
            badge: "Học ngay",
          },
        ],
      },
      {
        id: "chuyen-de-02-ham-so-va-do-thi",
        title: "Hàm số bậc nhất & bậc hai (Hàm số và đồ thị)",
        category: "Đại số & Khảo sát hàm số",
        intro:
          "Khảo sát parabol, đỉnh I, trục đối xứng, dấu tam thức bậc hai và kỹ thuật giải bài toán ứng dụng thực tế (cổng vòm, quỹ đạo) trong đề thi HSA.",
        status: "active",
        badge: "Trọng tâm ĐGNL",
        totalLessons: 1,
        liveLessons: 1,
        practiceQuestions: 13,
        lessons: [
          {
            id: "cd-02-full",
            displayNumber: "Chuyên đề 2",
            title: "Hàm số bậc nhất & bậc hai",
            subtitle: "Khảo sát parabol & Mô hình thực tế",
            desc: "Nắm vững lý thuyết tam thức bậc hai, 4 công thức tham số m toàn cục và 13 ví dụ thực chiến kèm đồ họa TikZ chuẩn mực.",
            time: "20 phút đọc & luyện",
            level: "Cơ bản đến Vận dụng cao",
            practiceCount: "13 ví dụ tương tác",
            href: "/courses/chuyen-de-02",
            status: "live",
            badge: "Học ngay",
          },
        ],
      },
      {
        id: "chuyen-de-03-he-thuc-luong",
        title: "Hệ thức lượng trong tam giác & Vectơ",
        category: "Hình học phẳng & Vectơ",
        intro:
          "Hệ thức lượng Định lí Cosin, Sin, 5 công thức diện tích, công thức trung tuyến, tích vô hướng và các bài toán trắc địa, cơ học thực tế.",
        status: "active",
        badge: "Trọng tâm ĐGNL",
        totalLessons: 1,
        liveLessons: 1,
        practiceQuestions: 13,
        lessons: [
          {
            id: "cd-03-full",
            displayNumber: "Chuyên đề 3",
            title: "Hệ thức lượng trong tam giác & Vectơ",
            subtitle: "Định lí Cosin, Sin & Tích vô hướng",
            desc: "Nắm trọn 9 mục lý thuyết nền tảng, 5 công thức diện tích và 13 ví dụ mẫu thực chiến HSA kèm hình vẽ LaTeX TikZ chuẩn mực.",
            time: "35 phút đọc & luyện",
            level: "Cơ bản đến Vận dụng cao",
            practiceCount: "13 ví dụ tương tác",
            href: "/courses/chuyen-de-03",
            status: "live",
            badge: "Học ngay",
          },
        ],
      },
      {
        id: "ham-hop-so-do-v-ghep-truc",
        title: "Hàm hợp: Sơ đồ V & Ghép trục",
        category: "Ứng dụng đạo hàm & Khảo sát hàm số",
        intro:
          "Một quy trình đếm xuyên suốt bảy bài: đọc mốc của f, phác hàm trong, kẻ đường ngang và đếm chỗ cắt xuyên. Mỗi bài thêm đúng một khúc mới.",
        status: "active",
        badge: "Chuyên đề trọng tâm",
        totalLessons: 7,
        liveLessons: 5,
        practiceQuestions: 23,
        lessons: [
          {
            id: "so-do-v-l1",
            displayNumber: "Bài 1",
            title: "Đạo hàm hàm hợp",
            subtitle: "Nền tảng hai cửa",
            desc: "Viết đạo hàm tích và tách thành đúng hai họ phương trình u'(x) = 0 và u(x) = t_i. Đọc mốc chuẩn xác, không nhầm sang tung độ.",
            time: "5 phút đọc",
            level: "Thông hiểu",
            practiceCount: "5 câu luyện tập",
            href: "/courses/so-do-v-l1",
            status: "live",
            badge: "Đang học",
          },
          {
            id: "so-do-v-l2",
            displayNumber: "Bài 2",
            title: "Sơ đồ V phần 1",
            subtitle: "Đếm cực trị với u bậc 2",
            desc: "Nắm vững quy trình 4 bước sơ đồ V đếm cực trị hàm hợp f(u(x)). Nhận diện và hóa giải bẫy điểm chạm tiếp xúc.",
            time: "6 phút đọc",
            level: "Vận dụng",
            practiceCount: "4 câu luyện tập",
            href: "/courses/so-do-v-l2",
            status: "live",
            badge: "Đang học",
          },
          {
            id: "so-do-v-l3",
            displayNumber: "Bài 3",
            title: "Sơ đồ V phần 2",
            subtitle: "Khi đề cho đồ thị đã biến đổi",
            desc: "Khi đề cho đồ thị đã biến đổi f(ax+b) hay f(|x|): tìm lại mốc cực trị thật của f rồi chạy đúng quy trình quen thuộc.",
            time: "7 phút đọc",
            level: "Vận dụng cao",
            practiceCount: "5 câu luyện tập",
            href: "/courses/so-do-v-l3",
            status: "live",
            badge: "Đang học",
          },
          {
            id: "so-do-v-l4",
            displayNumber: "Bài 4",
            title: "Sơ đồ V phần 3",
            subtitle: "Dấu giá trị tuyệt đối ở đầu ra",
            desc: "Mở rộng luật đếm của sơ đồ V với 3 nguồn cho hàm |f(u(x))|, xử lý điểm tiếp xúc và bẫy đếm trùng tại đỉnh parabol.",
            time: "8 phút đọc",
            level: "Vận dụng cao",
            practiceCount: "4 câu luyện tập",
            href: "/courses/so-do-v-l4",
            status: "live",
            badge: "Đang học",
          },
          {
            id: "so-do-v-l5",
            displayNumber: "Bài 5",
            title: "Sơ đồ V phần 4",
            subtitle: "Khi dấu tuyệt đối chui vào trong hàm",
            desc: "Gấp đồ thị theo trục tung để tạo hàm mới F(t) = f(|t|), xét góc nhọn tại t = 0 và đếm cực trị của f(|u|) và |f(|u|)|.",
            time: "8 phút đọc",
            level: "Vận dụng cao",
            practiceCount: "5 câu luyện tập",
            href: "/courses/so-do-v-l5",
            status: "live",
            badge: "Đang học",
          },
          {
            id: "so-do-v-l6",
            displayNumber: "Bài 6",
            title: "Sơ đồ V phần 5",
            subtitle: "Tìm tham số m (mở rộng)",
            desc: "Định m để hàm hợp có số điểm cực trị thỏa mãn điều kiện cho trước trên khoảng (a; b).",
            time: "8 phút đọc",
            level: "Vận dụng cao",
            practiceCount: "6 câu luyện tập",
            href: "#",
            status: "upcoming",
            badge: "Sắp ra mắt",
          },
          {
            id: "so-do-v-l7",
            displayNumber: "Bài 7",
            title: "Sơ đồ V hay ghép trục?",
            subtitle: "Chọn phương pháp theo dáng đề",
            desc: "Ma trận so sánh thực chiến: khi nào dùng sơ đồ V đếm nhanh, khi nào bắt buộc ghép trục để kiểm soát đơn điệu.",
            time: "6 phút đọc",
            level: "Tổng kết chuyên đề",
            practiceCount: "8 câu luyện tập",
            href: "#",
            status: "upcoming",
            badge: "Sắp ra mắt",
          },
        ],
      },
      {
        id: "toa-do-hoa-oxyz",
        title: "Tọa độ hóa Oxyz trong Hình không gian",
        category: "Hình học không gian & Véctơ",
        intro: "Kỹ thuật gắn hệ trục tọa độ Oxyz vào hình chóp, lăng trụ để chuyển bài toán góc, khoảng cách phức tạp thành đại số thuần túy.",
        status: "upcoming",
        badge: "Sắp ra mắt",
        totalLessons: 6,
        liveLessons: 0,
        practiceQuestions: 12,
        lessons: [
          {
            id: "oxyz-l1",
            displayNumber: "Bài 1",
            title: "Quy tắc 3 tia vuông góc",
            subtitle: "Chọn gốc O tối ưu",
            desc: "Phát hiện chân đường cao và góc tam diện vuông để dựng hệ trục Oxyz trong 15 giây.",
            time: "6 phút đọc",
            level: "Thông hiểu",
            practiceCount: "4 câu",
            href: "#",
            status: "upcoming",
            badge: "Sắp ra mắt",
          },
          {
            id: "oxyz-l2",
            displayNumber: "Bài 2",
            title: "Khoảng cách 2 đường chéo nhau",
            subtitle: "Công thức tích có hướng",
            desc: "Hóa giải dạng câu hỏi phân loại 8+ mà không cần kẻ đường vuông góc chung.",
            time: "7 phút đọc",
            level: "Vận dụng",
            practiceCount: "4 câu",
            href: "#",
            status: "upcoming",
            badge: "Sắp ra mắt",
          },
        ],
      },
      {
        id: "tich-phan-ung-dung",
        title: "Tích phân & Ứng dụng thực tế",
        category: "Nguyên hàm & Tích phân",
        intro: "Phương pháp phân mảnh hình học, bài toán diện tích mặt cắt parabol và mô hình vật lí chuyển động biến đổi.",
        status: "upcoming",
        badge: "Sắp ra mắt",
        totalLessons: 5,
        liveLessons: 0,
        practiceQuestions: 10,
        lessons: [],
      },
      {
        id: "mu-logarit-nang-cao",
        title: "Phương trình & Bất phương trình Mũ - Logarit",
        category: "Hàm số Mũ & Logarit",
        intro: "Kỹ thuật đánh giá hàm đặc trưng, bẫy điều kiện xác định và ứng dụng Casio tìm quan hệ biến.",
        status: "upcoming",
        badge: "Sắp ra mắt",
        totalLessons: 5,
        liveLessons: 0,
        practiceQuestions: 10,
        lessons: [],
      },
      {
        id: "xac-suat-thong-ke",
        title: "Xác suất có điều kiện & Thống kê HSA",
        category: "Đại số & Xác suất",
        intro: "Cấu trúc đề mới 2025: Xác suất biến cố giao, xác suất có điều kiện và đọc bảng phân bố tần số ghép nhóm.",
        status: "upcoming",
        badge: "Sắp ra mắt",
        totalLessons: 4,
        liveLessons: 0,
        practiceQuestions: 8,
        lessons: [],
      },
    ],
  },
  {
    id: "dinh-tinh",
    name: "Tư duy Định tính",
    shortName: "Ngữ văn",
    icon: BookMarked,
    badge: "2 Chuyên đề",
    description: "Chiến thuật xử lý 50 câu đọc hiểu, phân tích ngữ nghĩa, cấu trúc ngữ pháp và nhận diện văn bản văn học, khoa học.",
    topics: [
      {
        id: "doc-hieu-van-ban-hsa",
        title: "Kỹ thuật xử lý 5 dạng câu hỏi Đọc hiểu",
        category: "Đọc hiểu văn bản đa văn cảnh",
        intro: "Chiến thuật định vị từ khóa, phân tích ý đồ tác giả và né các bẫy suy diễn thái quá trong đề thi HSA.",
        status: "upcoming",
        badge: "Sắp ra mắt",
        totalLessons: 5,
        liveLessons: 0,
        practiceQuestions: 15,
        lessons: [],
      },
      {
        id: "tieng-viet-ngu-phap",
        title: "Ngữ pháp, liên kết câu & Biện pháp tu từ",
        category: "Tiếng Việt ứng dụng",
        intro: "Phân loại câu sai logic, lỗi dùng từ, câu mơ hồ ngữ nghĩa và các phép biến đổi câu đặc trưng.",
        status: "upcoming",
        badge: "Sắp ra mắt",
        totalLessons: 4,
        liveLessons: 0,
        practiceQuestions: 12,
        lessons: [],
      },
    ],
  },
  {
    id: "khoa-hoc",
    name: "Khoa học Tự nhiên & Xã hội",
    shortName: "Khoa học",
    icon: Atom,
    badge: "3 Chuyên đề",
    description: "Bộ chuyên đề phân loại cao cho phần thi tự chọn: Vật lí, Hóa học, Sinh học, Lịch sử, Địa lí.",
    topics: [
      {
        id: "vat-li-dao-dong-song",
        title: "Vật lí: Đồ thị dao động & Sóng cơ HSA",
        category: "Vật lí 12",
        intro: "Kỹ thuật đọc trục thời gian, pha dao động và phân tích năng lượng sóng qua đồ thị hình sin.",
        status: "upcoming",
        badge: "Sắp ra mắt",
        totalLessons: 5,
        liveLessons: 0,
        practiceQuestions: 15,
        lessons: [],
      },
      {
        id: "hoa-hoc-don-chat-este",
        title: "Hóa học: Kỹ thuật Đồng đẳng hóa & Dồn chất",
        category: "Hóa học Hữu cơ",
        intro: "Quy đổi hỗn hợp este phức tạp, peptit và axit béo về các cụm nguyên tố cơ bản để giải quyết trong 2 phút.",
        status: "upcoming",
        badge: "Sắp ra mắt",
        totalLessons: 5,
        liveLessons: 0,
        practiceQuestions: 15,
        lessons: [],
      },
    ],
  },
];

export function CoursesCatalogClient() {
  const [selectedSubjectId, setSelectedSubjectId] = useState("dinh-luong");
  const [selectedTopicId, setSelectedTopicId] = useState("chuyen-de-02-ham-so-va-do-thi");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const topicParam = params.get("topic");
      const subjectParam = params.get("subject");
      if (subjectParam && CURRICULUM_DATA.some((s) => s.id === subjectParam)) {
        setSelectedSubjectId(subjectParam);
      }
      if (topicParam) {
        setSelectedTopicId(topicParam);
      }
    }
  }, []);

  const currentSubject =
    CURRICULUM_DATA.find((s) => s.id === selectedSubjectId) || CURRICULUM_DATA[0];

  const currentTopic =
    currentSubject.topics.find((t) => t.id === selectedTopicId) || currentSubject.topics[0];

  return (
    <main className="max-w-[1720px] w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-8 sm:py-10 flex-1 space-y-8">
      {/* Top Hub Title & System Overview */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200/80 pb-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black border border-blue-100">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" /> Hệ Thống Khóa Học Chuyên Đề HSA
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <GraduationCap className="w-9 h-9 text-blue-600" />
            Khóa Học & Phương Pháp Trọng Tâm
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
            Lộ trình chuyên đề giải nhanh chuẩn kỳ thi ĐGNL ĐHQGHN (HSA). Phân tầng kiến thức theo môn thi,
            kỹ thuật giải đề then chốt và hệ thống câu hỏi luyện tập có đồ thị chuẩn khảo thí.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-white px-4 py-2.5 rounded-2xl border border-slate-200 shadow-2xs self-start md:self-auto shrink-0">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Hệ thống: <strong>3 Phân môn</strong></span>
            <span className="text-slate-300">|</span>
            <span><strong>10 Chuyên đề</strong></span>
          </div>
        </div>
      </div>

      {/* 1. Subject Navigation Tabs (Toán - Văn - Khoa học) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {CURRICULUM_DATA.map((subject) => {
          const Icon = subject.icon;
          const isSelected = subject.id === selectedSubjectId;

          return (
            <button
              key={subject.id}
              onClick={() => {
                setSelectedSubjectId(subject.id);
                setSelectedTopicId(subject.topics[0]?.id || "");
              }}
              className={`flex items-center gap-2.5 px-5 py-3 rounded-2xl font-bold text-sm transition-all shrink-0 cursor-pointer ${
                isSelected
                  ? "bg-slate-900 text-white shadow-md shadow-slate-900/10 scale-102"
                  : "bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 border border-slate-200/80"
              }`}
            >
              <Icon className={`w-4 h-4 ${isSelected ? "text-blue-400" : "text-slate-400"}`} />
              <span>{subject.name}</span>
              <span
                className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                  isSelected
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {subject.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* 2. Master-Detail Layout: Left Topics Nav & Right Lessons Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* CỘT TRÁI (3.5 cols): DANH MỤC TOPIC / CHUYÊN ĐỀ TRONG MÔN */}
        <aside className="lg:col-span-4 xl:col-span-3.5 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-600" />
                <h2 className="text-xs font-black uppercase tracking-wider text-slate-500">
                  Chuyên đề {currentSubject.shortName} ({currentSubject.topics.length})
                </h2>
              </div>
              <span className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                HSA 2025-2026
              </span>
            </div>

            {/* Topic Item List */}
            <div className="space-y-2">
              {currentSubject.topics.map((topic, idx) => {
                const isCurrent = topic.id === currentTopic.id;

                return (
                  <button
                    key={topic.id}
                    onClick={() => setSelectedTopicId(topic.id)}
                    className={`w-full text-left p-3.5 rounded-2xl transition-all border flex flex-col gap-2 cursor-pointer ${
                      isCurrent
                        ? "bg-blue-50/80 border-blue-300 dark:bg-blue-950/20 shadow-xs ring-1 ring-blue-500/20"
                        : "bg-white hover:bg-slate-50 border-slate-100 hover:border-slate-200"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                          isCurrent
                            ? "bg-blue-600 text-white"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        Chuyên đề {idx + 1}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          topic.status === "active"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {topic.badge}
                      </span>
                    </div>

                    <div>
                      <div
                        className={`text-sm font-black leading-snug line-clamp-2 ${
                          isCurrent ? "text-blue-900 dark:text-blue-200" : "text-slate-800"
                        }`}
                      >
                        {topic.title}
                      </div>
                      <div className="text-[11px] text-slate-500 font-medium mt-0.5 line-clamp-1">
                        {topic.category}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-100/80">
                      <span>{topic.totalLessons} bài học</span>
                      {topic.liveLessons > 0 ? (
                        <span className="text-emerald-600 font-bold">
                          {topic.liveLessons} bài đã mở
                        </span>
                      ) : (
                        <span>Sắp ra mắt</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Helper Box */}
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/70 text-xs text-amber-900 space-y-1">
            <div className="font-bold flex items-center gap-1.5 text-amber-800">
              <Compass className="w-4 h-4 text-amber-600" /> Hướng dẫn chọn lộ trình
            </div>
            <p className="text-amber-800/90 leading-relaxed text-[11px]">
              Chọn chuyên đề ở cột danh mục để nạp toàn bộ lộ trình bài học tương ứng mà không cần phải cuộn tìm kiếm.
            </p>
          </div>
        </aside>

        {/* CỘT PHẢI (8.5 cols): CHI TIẾT CHUYÊN ĐỀ ĐANG CHỌN & LƯỚI BÀI HỌC */}
        <section className="lg:col-span-8 xl:col-span-8.5 space-y-6">
          {/* Topic Banner Header */}
          <div className="bg-white rounded-3xl border-2 border-blue-100 shadow-md p-6 sm:p-8 space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-blue-50/60 via-indigo-50/20 to-transparent pointer-events-none -z-0" />

            <div className="relative z-10 flex flex-col md:flex-row md:items-start justify-between gap-5 border-b border-slate-100 pb-6">
              <div className="space-y-2.5 max-w-3xl">
                {/* Breadcrumb Hierarchy */}
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 flex-wrap">
                  <span className="text-blue-700 font-bold bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-100">
                    {currentSubject.name}
                  </span>
                  <span>/</span>
                  <span className="text-slate-700 font-bold bg-slate-100 px-2 py-0.5 rounded-lg">
                    {currentTopic.category}
                  </span>
                </div>

                <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 tracking-tight">
                  {currentTopic.title}
                </h2>

                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {currentTopic.intro}
                </p>
              </div>

              {/* Progress / Stats Card */}
              <div className="bg-slate-50 border border-slate-200/80 p-4 rounded-2xl shrink-0 self-start md:self-auto space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Lộ trình {currentTopic.totalLessons} bài học</span>
                </div>
                <div className="text-xs font-medium text-slate-500 space-y-1">
                  <div>
                    Trạng thái:{" "}
                    <strong className="text-blue-600">
                      {currentTopic.liveLessons > 0
                        ? `${currentTopic.liveLessons}/${currentTopic.totalLessons} bài Live`
                        : "Đang biên tập"}
                    </strong>
                  </div>
                  {currentTopic.practiceQuestions > 0 && (
                    <div>
                      Bài tập:{" "}
                      <strong className="text-indigo-600">
                        {currentTopic.practiceQuestions} câu tương tác
                      </strong>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Lessons Grid for the Selected Topic */}
            {currentTopic.lessons.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {currentTopic.lessons.map((lesson) => {
                  const isLive = lesson.status === "live";
                  const isReady = lesson.status === "ready";
                  const isUpcoming = lesson.status === "upcoming";

                  return (
                    <div
                      key={lesson.id}
                      className={`rounded-3xl border transition-all p-5 sm:p-6 flex flex-col justify-between ${
                        isLive
                          ? "bg-white border-blue-200/90 shadow-sm hover:shadow-md hover:border-blue-400 ring-1 ring-blue-500/10"
                          : isReady
                          ? "bg-white border-slate-200/90 shadow-xs hover:shadow-sm hover:border-slate-300"
                          : "bg-slate-50/70 border-slate-200/60 opacity-60 grayscale-[0.2]"
                      }`}
                    >
                      <div className="space-y-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-xs font-black px-2.5 py-1 rounded-lg ${
                              isLive
                                ? "bg-blue-600 text-white"
                                : isReady
                                ? "bg-slate-100 text-slate-700"
                                : "bg-slate-200 text-slate-500"
                            }`}
                          >
                            {lesson.displayNumber}
                          </span>
                          <span
                            className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                              isLive
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                                : isReady
                                ? "bg-blue-50 text-blue-700 border border-blue-200/60"
                                : "bg-slate-100 text-slate-500 border border-slate-200/60"
                            }`}
                          >
                            {lesson.badge}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-base font-black text-slate-900 leading-snug">
                            {lesson.title}
                          </h3>
                          <p className="text-xs font-bold text-blue-600/90 mt-0.5">
                            {lesson.subtitle}
                          </p>
                          <p className="text-xs text-slate-500 mt-2 line-clamp-3 leading-relaxed">
                            {lesson.desc}
                          </p>
                        </div>

                        <div className="flex items-center gap-2.5 text-xs text-slate-500 pt-2 border-t border-slate-100 flex-wrap">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" /> {lesson.time}
                          </span>
                          <span>•</span>
                          <span>{lesson.level}</span>
                          <span>•</span>
                          {isLive || (isReady && lesson.href !== "#") ? (
                            <Link
                              href={`${lesson.href}#practice-section`}
                              className="font-bold text-indigo-600 hover:text-indigo-700 hover:underline flex items-center gap-1"
                            >
                              <span>🎯 {lesson.practiceCount}</span>
                            </Link>
                          ) : (
                            <span>{lesson.practiceCount}</span>
                          )}
                        </div>
                      </div>

                      <div className="mt-5 pt-4 border-t border-slate-100">
                        {isLive || (isReady && lesson.href !== "#") ? (
                          <div className="flex items-center gap-2">
                            <Link
                              href={lesson.href}
                              className="inline-flex items-center justify-center gap-1.5 flex-1 py-2.5 px-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs transition-all shadow-xs"
                            >
                              <span>Học lý thuyết</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>

                            <Link
                              href={`${lesson.href}#practice-section`}
                              className="inline-flex items-center justify-center gap-1.5 flex-1 py-2.5 px-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-black text-xs transition-all shadow-sm shadow-indigo-500/20"
                            >
                              <span>🎯 Luyện tập</span>
                            </Link>
                          </div>
                        ) : isReady ? (
                          <button
                            disabled
                            className="w-full py-2.5 px-4 rounded-2xl bg-blue-50 text-blue-600 border border-blue-200/60 font-bold text-xs cursor-not-allowed"
                          >
                            Sẵn sàng xuất bản
                          </button>
                        ) : (
                          <div className="flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-2xl bg-slate-100 text-slate-400 font-bold text-xs cursor-not-allowed select-none">
                            <Lock className="w-3.5 h-3.5 text-slate-400" />
                            <span>Sắp ra mắt</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-12 px-6 text-center bg-slate-50/80 rounded-2xl border border-dashed border-slate-300 space-y-3">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                  <Lock className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-800">
                  Chuyên đề đang trong quá trình biên tập & thẩm định
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Nội dung bài học và ngân hàng câu hỏi đồ thị cho chuyên đề này đang được hội đồng chuyên môn hoàn thiện theo chuẩn HSA.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
