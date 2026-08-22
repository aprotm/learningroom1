import { NextRequest, NextResponse } from "next/server";
import { questionBank } from "@/lib/questionBankService";
import { getCurrentSession } from "@/lib/auth";
import { ExamGenerationConfig } from "@/types/questionBank";

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    // Allow admin or student to generate exams
    if (!session) {
      return NextResponse.json({ error: "Unauthorized. Please login to generate exams." }, { status: 401 });
    }

    const body: ExamGenerationConfig = await req.json();

    if (!body.title || !body.sections || body.sections.length === 0) {
      return NextResponse.json({ error: "Invalid exam generation config" }, { status: 400 });
    }

    const exam = await questionBank.generateAndPublishExam(body);

    return NextResponse.json({
      success: true,
      exam,
      examId: exam.id,
      redirectTo: `/exam/${exam.id}`,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
