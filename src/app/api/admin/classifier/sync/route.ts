import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { questionBank } from "@/lib/questionBankService";
import { 
  getClassificationMapping, 
  getTaxonomyConfig, 
  resolveQuestionTopic, 
  getTopicDistribution 
} from "@/lib/classifierService";

export async function GET(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized. Admin required." }, { status: 403 });
    }

    const mapping = getClassificationMapping();
    const taxonomyConfig = getTaxonomyConfig();
    const stats = await questionBank.getStats();

    return NextResponse.json({
      success: true,
      stats: {
        totalQuestionsInBank: stats.total,
        mappedQuestionsInTool: mapping.size,
        byTopicInBank: stats.byTopic || {},
        taxonomy: taxonomyConfig.taxonomy,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized. Admin required." }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const forceReclassifyAll = Boolean(body.forceAll);

    // Fetch all questions from the bank
    const { questions } = await questionBank.getAllQuestions({ limit: 100000 });
    let updatedCount = 0;

    for (const q of questions) {
      if (forceReclassifyAll || !q.topic || q.topic === "Unknown") {
        const newTopic = resolveQuestionTopic(
          q.id,
          q.text,
          q.section,
          q.subject,
          q.explanation
        );

        if (newTopic && newTopic !== q.topic) {
          await questionBank.updateQuestion(q.id, { topic: newTopic });
          updatedCount++;
        }
      }
    }

    const updatedStats = await questionBank.getStats();

    return NextResponse.json({
      success: true,
      message: `Đã đồng bộ thành công chuyên đề cho ${updatedCount} câu hỏi trong Ngân hàng đề thi!`,
      updatedCount,
      byTopic: updatedStats.byTopic,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
