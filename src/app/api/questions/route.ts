import { NextRequest, NextResponse } from "next/server";
import { questionBank } from "@/lib/questionBankService";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { BankSection, QuestionPsychometrics } from "@/types/questionBank";

export async function GET(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { error: "Forbidden. Admin access required." },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }
    const isAdmin = true;

    const { searchParams } = new URL(req.url);
    const section = searchParams.get("section") as BankSection | null;
    const subject = searchParams.get("subject") || undefined;
    const topic = searchParams.get("topic") || undefined;
    const search = searchParams.get("search") || undefined;
    const type = searchParams.get("type") || undefined;
    const pTier = isAdmin ? (searchParams.get("pTier") || undefined) : undefined;
    
    // Non-admin can query at most 30 questions at a time
    const rawLimit = parseInt(searchParams.get("limit") || "20", 10);
    const limit = isNaN(rawLimit) ? 20 : Math.max(1, isAdmin ? rawLimit : Math.min(rawLimit, 30));
    const rawOffset = parseInt(searchParams.get("offset") || "0", 10);
    const offset = isNaN(rawOffset) || rawOffset < 0 ? 0 : rawOffset;

    const [result, stats, psychometricsMap] = await Promise.all([
      questionBank.getAllQuestions({
        section: section || undefined,
        subject,
        topic,
        search,
        type,
        limit: pTier ? 2000 : limit,
        offset: pTier ? 0 : offset,
        includeExplanationInSearch: isAdmin,
      }),
      questionBank.getStats(),
      isAdmin ? db.questionStats.getAll() : Promise.resolve({} as Record<string, QuestionPsychometrics>),
    ]);

    let questions = result.questions;

    if (isAdmin) {
      // Attach psychometrics data
      questions = questions.map((q) => {
        const stat = psychometricsMap[q.id] || psychometricsMap[q.id.replace(/^bq-[^-]+-/, "")];
        return {
          ...q,
          psychometrics: stat || q.psychometrics,
        };
      });

      // Filter by psychometric difficulty tier if requested
      if (pTier) {
        questions = questions.filter((q) => {
          const p = q.psychometrics;
          const attempts = p?.totalAttempts || 0;
          const pVal = p?.difficultyIndex ?? 0;
          if (pTier === "UNATTEMPTED") return attempts === 0;
          if (attempts === 0) return false;
          if (pTier === "EASY") return pVal >= 0.75;
          if (pTier === "MEDIUM") return pVal >= 0.50 && pVal < 0.75;
          if (pTier === "HARD") return pVal >= 0.25 && pVal < 0.50;
          if (pTier === "VERY_HARD") return pVal < 0.25;
          return true;
        });
      }
    }

    const total = pTier && isAdmin ? questions.length : result.total;
    const paginatedQuestions = pTier && isAdmin ? questions.slice(offset, offset + limit) : questions;

    // Strict Level 2 Sanitization for non-admin: strip answer keys, explanations, and psychometrics
    const safeQuestions = isAdmin
      ? paginatedQuestions
      : paginatedQuestions.map((q) => {
          const { correctAnswerId, explanation, keyImageUrl, ...safeQ } = q as any;
          delete safeQ.psychometrics;
          return safeQ;
        });

    return NextResponse.json({
      success: true,
      questions: safeQuestions,
      total,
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
