import { NextRequest, NextResponse } from "next/server";
import { questionBank } from "@/lib/questionBankService";
import { ExamGenerationConfig } from "@/types/questionBank";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const session = await getCurrentSession();
    const rateKey = session ? `exam_gen:${session.userId || (session as any).id}` : `exam_gen:ip_${ip}`;

    // Rate limit: max 8 exams per 5 minutes per user/IP to prevent disk/resource DoS
    const rate = db.rateLimit.consume(rateKey, 8, 5 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Bạn đang tạo đề quá nhanh! Vui lòng thử lại sau ${rate.retryAfterSeconds} giây.` },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const body = await req.json().catch(() => ({}));
    const mode = body.mode || "full-group-1"; // 'full-group-1' | 'full-group-2' | 'full-group-3' | 'quantitative' | 'qualitative' | 'english' | 'science'
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);

    let config: ExamGenerationConfig;

    if (mode === "full-group-1" || mode === "full-english") {
      // Nhóm 1: Tiếng Anh (50 câu)
      config = {
        id: `hsa-full-en-${randomSuffix}`,
        title: "Đề Thi ĐGNL Chuẩn HSA (Phần 3: Tiếng Anh)",
        category: "full",
        durationMinutes: 195,
        maxGroupsPerSection: 3,
        sections: [
          {
            id: "sec-1",
            title: "Phần 1: Tư duy định lượng (Toán học)",
            sectionType: "quantitative",
            count: 50,
            durationMinutes: 75,
            minGroups: 2,
            maxGroups: 3,
          },
          {
            id: "sec-2",
            title: "Phần 2: Tư duy định tính (Ngữ văn - Ngôn ngữ)",
            sectionType: "qualitative",
            count: 50,
            durationMinutes: 60,
            minGroups: 2,
            maxGroups: 3,
          },
          {
            id: "sec-3",
            title: "Phần 3 (Tự chọn): Tiếng Anh",
            sectionType: "english",
            count: 50,
            durationMinutes: 60,
            minGroups: 2,
            maxGroups: 3,
          },
        ],
      };
    } else if (mode === "full-group-2" || mode === "full-science" || mode === "full-natural") {
      // Nhóm 2: Vật lý, Hóa học, Sinh học (50 câu)
      config = {
        id: `hsa-full-nat-${randomSuffix}`,
        title: "Đề Thi ĐGNL Chuẩn HSA (Phần 3: Vật lý, Hóa học, Sinh học)",
        category: "full",
        durationMinutes: 195,
        maxGroupsPerSection: 3,
        sections: [
          {
            id: "sec-1",
            title: "Phần 1: Tư duy định lượng (Toán học)",
            sectionType: "quantitative",
            count: 50,
            durationMinutes: 75,
            minGroups: 2,
            maxGroups: 3,
          },
          {
            id: "sec-2",
            title: "Phần 2: Tư duy định tính (Ngữ văn - Ngôn ngữ)",
            sectionType: "qualitative",
            count: 50,
            durationMinutes: 60,
            minGroups: 2,
            maxGroups: 3,
          },
          {
            id: "sec-3",
            title: "Phần 3 (Tự chọn): Vật lý, Hóa học, Sinh học",
            sectionType: "science",
            count: 50,
            durationMinutes: 60,
            minGroups: 2,
            maxGroups: 3,
          },
        ],
      };
    } else if (mode === "full-group-3" || mode === "full-social") {
      // Nhóm 3: Sinh học, Lịch sử, Địa lí (50 câu)
      config = {
        id: `hsa-full-soc-${randomSuffix}`,
        title: "Đề Thi ĐGNL Chuẩn HSA (Phần 3: Sinh học, Lịch sử, Địa lí)",
        category: "full",
        durationMinutes: 195,
        maxGroupsPerSection: 3,
        sections: [
          {
            id: "sec-1",
            title: "Phần 1: Tư duy định lượng (Toán học)",
            sectionType: "quantitative",
            count: 50,
            durationMinutes: 75,
            minGroups: 2,
            maxGroups: 3,
          },
          {
            id: "sec-2",
            title: "Phần 2: Tư duy định tính (Ngữ văn - Ngôn ngữ)",
            sectionType: "qualitative",
            count: 50,
            durationMinutes: 60,
            minGroups: 2,
            maxGroups: 3,
          },
          {
            id: "sec-3",
            title: "Phần 3 (Tự chọn): Sinh học, Lịch sử, Địa lí",
            sectionType: "science",
            count: 50,
            durationMinutes: 60,
            minGroups: 2,
            maxGroups: 3,
          },
        ],
      };
    } else if (mode === "quantitative") {
      config = {
        id: `hsa-math-${randomSuffix}`,
        title: `Đề Thi ĐGNL Chuẩn HSA (Phần 1: Tư Duy Định Lượng) #${randomSuffix}`,
        category: "quantitative",
        durationMinutes: 75,
        sections: [
          {
            id: "sec-1",
            title: "Phần 1: Tư duy định lượng (Toán học & Xử lý số liệu)",
            sectionType: "quantitative",
            count: 50,
            durationMinutes: 75,
            exactMcqCount: 35,
            exactFibCount: 15,
          },
        ],
      };
    } else if (mode === "qualitative") {
      config = {
        id: `hsa-lit-${randomSuffix}`,
        title: `Đề Thi ĐGNL Chuẩn HSA (Phần 2: Tư Duy Định Tính) #${randomSuffix}`,
        category: "qualitative",
        durationMinutes: 60,
        sections: [
          {
            id: "sec-1",
            title: "Phần 2: Tư duy định tính (Ngữ văn - Ngôn ngữ)",
            sectionType: "qualitative",
            count: 50,
            durationMinutes: 60,
            minGroups: 5,
            maxGroups: 5,
          },
        ],
      };
    } else if (mode === "english") {
      config = {
        id: `hsa-eng-${randomSuffix}`,
        title: `Đề Thi ĐGNL Chuẩn HSA (Phần 3: Tiếng Anh) #${randomSuffix}`,
        category: "english",
        durationMinutes: 60,
        sections: [
          {
            id: "sec-1",
            title: "Phần 3 (Tự chọn): Tiếng Anh",
            sectionType: "english",
            count: 50,
            durationMinutes: 60,
            minGroups: 3,
            maxGroups: 3,
          },
        ],
      };
    } else if (mode === "sprint-15" || mode === "quick-sprint") {
      config = {
        id: `hsa-sprint-${randomSuffix}`,
        title: "Sprint 15 Phút: Luyện Phản Xạ Nhanh HSA",
        category: "full",
        durationMinutes: 15,
        maxGroupsPerSection: 1,
        sections: [
          {
            id: "sec-1",
            title: "Sprint 15 Câu Tăng Tốc",
            sectionType: "quantitative",
            count: 15,
            durationMinutes: 15,
            minGroups: 1,
            maxGroups: 1,
          },
        ],
      };
    } else if (mode === "group-passage" || mode === "reading-30") {
      config = {
        id: `hsa-passage-${randomSuffix}`,
        title: "Chuyên Đề Chùm Ngữ Liệu & Đọc Hiểu HSA",
        category: "qualitative",
        durationMinutes: 30,
        maxGroupsPerSection: 3,
        sections: [
          {
            id: "sec-1",
            title: "Đọc Hiểu Văn Bản & Phân Tích Chùm",
            sectionType: "qualitative",
            count: 20,
            durationMinutes: 30,
            minGroups: 2,
            maxGroups: 3,
          },
        ],
      };
    } else if (mode === "science" || mode === "science-3" || mode === "science-natural" || mode === "science-social") {
      let subjects: string[] = Array.isArray(body.subjects) && body.subjects.length > 0 ? body.subjects : [];
      if (subjects.length === 0) {
        subjects = mode === "science-social" ? ["sinh-hoc", "lich-su", "dia-li"] : ["vat-li", "hoa-hoc", "sinh-hoc"];
      }

      config = {
        id: `hsa-sci-${randomSuffix}`,
        title: `Đề Thi ĐGNL Chuẩn HSA (Phần 3: Khoa Học) #${randomSuffix}`,
        category: "science",
        durationMinutes: 60,
        sections: [
          {
            id: "sec-1",
            title: `Phần 3 (Tự chọn): Khoa học (${subjects.join(", ")})`,
            sectionType: "science",
            count: 50,
            durationMinutes: 60,
            subjects,
          },
        ],
      };
    } else {
      config = {
        id: `hsa-sci-${randomSuffix}`,
        title: "Đề Luyện Chuyên Đề: Khoa Học HSA",
        category: "science",
        durationMinutes: 60,
        maxGroupsPerSection: 3,
        sections: [
          {
            id: "sec-1",
            title: "Khoa học Tự nhiên & Xã hội",
            sectionType: "science",
            count: 50,
            durationMinutes: 60,
            minGroups: 2,
            maxGroups: 3,
          },
        ],
      };
    }

    const exam = await questionBank.generateAndPublishExam(config);

    return NextResponse.json({
      success: true,
      examId: exam.id,
      redirectTo: `/exam/${exam.id}`,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
