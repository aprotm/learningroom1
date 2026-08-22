import { NextRequest, NextResponse } from "next/server";
import { questionBank } from "@/lib/questionBankService";
import { getCurrentSession } from "@/lib/auth";
import { BankSection } from "@/types/questionBank";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const section = searchParams.get("section") as BankSection | null;
    const subject = searchParams.get("subject") || undefined;
    const search = searchParams.get("search") || undefined;
    const type = searchParams.get("type") || undefined;
    const limit = parseInt(searchParams.get("limit") || "50", 10);
    const offset = parseInt(searchParams.get("offset") || "0", 10);

    const [result, stats] = await Promise.all([
      questionBank.getAllQuestions({
        section: section || undefined,
        subject,
        search,
        type,
        limit,
        offset,
      }),
      questionBank.getStats(),
    ]);

    return NextResponse.json({
      success: true,
      questions: result.questions,
      total: result.total,
      stats,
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

    const body = await req.json();
    const rawQuestions = Array.isArray(body) ? body : body.questions;

    if (!rawQuestions || !Array.isArray(rawQuestions) || rawQuestions.length === 0) {
      return NextResponse.json({ error: "Invalid questions payload" }, { status: 400 });
    }

    const result = await questionBank.addQuestions(rawQuestions);
    return NextResponse.json({ success: true, ...result });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
