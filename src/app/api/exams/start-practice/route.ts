import { NextRequest, NextResponse } from "next/server";
import { questionBank } from "@/lib/questionBankService";
import { ExamGenerationConfig } from "@/types/questionBank";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const mode = body.mode || "full-group-1"; // 'full-group-1' | 'full-group-2' | 'full-group-3' | 'quantitative' | 'qualitative' | 'english' | 'science'
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);

    let config: ExamGenerationConfig;

    if (mode === "full-group-1" || mode === "full-english") {
      // Nhóm 1: Tiếng Anh (50 câu)
      config = {
        id: `hsa-full-en-${randomSuffix}`,
        title: `Đề Thi ĐGNL Chuẩn HSA (Phần 3: Tiếng Anh) #${randomSuffix}`,
        category: "full",
        durationMinutes: 195,
        maxGroupsPerSection: 2,
        sections: [
          {
            id: "sec-1",
            title: "Phần 1: Tư duy định lượng (Toán học)",
            sectionType: "quantitative",
            count: 50,
            durationMinutes: 75,
            maxGroups: 1,
          },
          {
            id: "sec-2",
            title: "Phần 2: Tư duy định tính (Ngữ văn - Ngôn ngữ)",
            sectionType: "qualitative",
            count: 50,
            durationMinutes: 60,
            maxGroups: 2,
          },
          {
            id: "sec-3",
            title: "Phần 3 (Tự chọn): Tiếng Anh",
            sectionType: "english",
            count: 50,
            durationMinutes: 60,
            maxGroups: 2,
          },
        ],
      };
    } else if (mode === "full-group-2" || mode === "full-science" || mode === "full-natural") {
      // Nhóm 2: Vật lý, Hóa học, Sinh học (50 câu)
      config = {
        id: `hsa-full-nat-${randomSuffix}`,
        title: `Đề Thi ĐGNL Chuẩn HSA (Phần 3: Vật lý, Hóa học, Sinh học) #${randomSuffix}`,
        category: "full",
        durationMinutes: 195,
        maxGroupsPerSection: 2,
        sections: [
          {
            id: "sec-1",
            title: "Phần 1: Tư duy định lượng (Toán học)",
            sectionType: "quantitative",
            count: 50,
            durationMinutes: 75,
            maxGroups: 1,
          },
          {
            id: "sec-2",
            title: "Phần 2: Tư duy định tính (Ngữ văn - Ngôn ngữ)",
            sectionType: "qualitative",
            count: 50,
            durationMinutes: 60,
            maxGroups: 2,
          },
          {
            id: "sec-3",
            title: "Phần 3 (Tự chọn): Vật lý, Hóa học, Sinh học",
            sectionType: "science",
            count: 50,
            durationMinutes: 60,
            maxGroups: 2,
          },
        ],
      };
    } else if (mode === "full-group-3" || mode === "full-social") {
      // Nhóm 3: Sinh học, Lịch sử, Địa lí (50 câu)
      config = {
        id: `hsa-full-soc-${randomSuffix}`,
        title: `Đề Thi ĐGNL Chuẩn HSA (Phần 3: Sinh học, Lịch sử, Địa lí) #${randomSuffix}`,
        category: "full",
        durationMinutes: 195,
        maxGroupsPerSection: 2,
        sections: [
          {
            id: "sec-1",
            title: "Phần 1: Tư duy định lượng (Toán học)",
            sectionType: "quantitative",
            count: 50,
            durationMinutes: 75,
            maxGroups: 1,
          },
          {
            id: "sec-2",
            title: "Phần 2: Tư duy định tính (Ngữ văn - Ngôn ngữ)",
            sectionType: "qualitative",
            count: 50,
            durationMinutes: 60,
            maxGroups: 2,
          },
          {
            id: "sec-3",
            title: "Phần 3 (Tự chọn): Sinh học, Lịch sử, Địa lí",
            sectionType: "science",
            count: 50,
            durationMinutes: 60,
            maxGroups: 2,
          },
        ],
      };
    } else if (mode === "quantitative") {
      config = {
        id: `hsa-math-${randomSuffix}`,
        title: `Đề Luyện Tư Duy Định Lượng (Toán học) #${randomSuffix}`,
        category: "quantitative",
        durationMinutes: 75,
        maxGroupsPerSection: 1,
        sections: [
          {
            id: "sec-1",
            title: "Tư duy định lượng (Toán học)",
            sectionType: "quantitative",
            count: 50,
            durationMinutes: 75,
            maxGroups: 1,
          },
        ],
      };
    } else if (mode === "qualitative") {
      config = {
        id: `hsa-lit-${randomSuffix}`,
        title: `Đề Luyện Tư Duy Định Tính (Ngữ văn) #${randomSuffix}`,
        category: "qualitative",
        durationMinutes: 60,
        maxGroupsPerSection: 2,
        sections: [
          {
            id: "sec-1",
            title: "Tư duy định tính (Ngữ văn)",
            sectionType: "qualitative",
            count: 50,
            durationMinutes: 60,
            maxGroups: 2,
          },
        ],
      };
    } else if (mode === "english") {
      config = {
        id: `hsa-eng-${randomSuffix}`,
        title: `Đề Luyện Tiếng Anh HSA #${randomSuffix}`,
        category: "english",
        durationMinutes: 60,
        maxGroupsPerSection: 2,
        sections: [
          {
            id: "sec-1",
            title: "Tiếng Anh",
            sectionType: "english",
            count: 50,
            durationMinutes: 60,
            maxGroups: 2,
          },
        ],
      };
    } else if (mode === "sprint-15" || mode === "quick-sprint") {
      config = {
        id: `hsa-sprint-${randomSuffix}`,
        title: `Sprint 15 Phút: Luyện Phản Xạ Nhanh HSA #${randomSuffix}`,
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
            maxGroups: 1,
          },
        ],
      };
    } else if (mode === "group-passage") {
      config = {
        id: `hsa-passage-${randomSuffix}`,
        title: `Chuyên Đề Chùm Ngữ Liệu & Đọc Hiểu HSA #${randomSuffix}`,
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
            maxGroups: 3,
          },
        ],
      };
    } else {
      config = {
        id: `hsa-sci-${randomSuffix}`,
        title: `Đề Luyện Khoa Học HSA #${randomSuffix}`,
        category: "science",
        durationMinutes: 60,
        maxGroupsPerSection: 2,
        sections: [
          {
            id: "sec-1",
            title: "Khoa học Tự nhiên & Xã hội",
            sectionType: "science",
            count: 50,
            durationMinutes: 60,
            maxGroups: 2,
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
