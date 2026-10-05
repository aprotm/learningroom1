import { NextRequest, NextResponse } from "next/server";
import { questionBank } from "@/lib/questionBankService";
import { getCurrentSession } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const q = await questionBank.getQuestionById(id);
    if (!q) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }

    const session = await getCurrentSession();
    const isAdmin = session?.role === "admin";

    if (!isAdmin) {
      // Zero Client-Side Answer Leak & Psychometrics Confidentiality: Sanitize for non-admin
      const { correctAnswerId, explanation, keyImageUrl, psychometrics, ...safeQuestion } = q as any;
      return NextResponse.json(safeQuestion);
    }

    return NextResponse.json(q);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized. Admin required." }, { status: 403 });
    }

    const { id } = await params;
    const body = await req.json();
    const updated = await questionBank.updateQuestion(id, body);
    if (!updated) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, question: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized. Admin required." }, { status: 403 });
    }

    const { id } = await params;
    const deleted = await questionBank.deleteQuestion(id);
    if (!deleted) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
