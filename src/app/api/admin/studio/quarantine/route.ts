import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getCurrentSession } from "@/lib/auth";

const EXAMS_DIR = path.join(process.cwd(), "src", "data", "exams");
const QB_PATH = path.join(process.cwd(), "src", "data", "db", "question_bank.json");
const QUARANTINE_FILE = path.join(process.cwd(), "src", "data", "quarantined_questions.json");

interface QuarantinedItem {
  id: string;
  examFiles: string[];
  questionNumber?: number;
  subject: string;
  topic?: string;
  reason: "missing_figure" | "katex_error" | "pending_review";
  reasonText: string;
  textSnippet: string;
  optionsCount: number;
  hasImageUrl: boolean;
  quarantinedAt: string;
  status: "QUARANTINED" | "RESOLVED";
}

function loadQuarantinedList(): QuarantinedItem[] {
  try {
    if (fs.existsSync(QUARANTINE_FILE)) {
      return JSON.parse(fs.readFileSync(QUARANTINE_FILE, "utf8"));
    }
  } catch (err) {
    console.error("Error loading quarantine file:", err);
  }
  return [];
}

function saveQuarantinedList(list: QuarantinedItem[]) {
  fs.writeFileSync(QUARANTINE_FILE, JSON.stringify(list, null, 2), "utf8");
}

export async function GET(request: Request) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized. Admin required." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const reason = searchParams.get("reason");
    const search = searchParams.get("search")?.toLowerCase();

    let list = loadQuarantinedList();

    if (reason && reason !== "all") {
      list = list.filter((item) => item.reason === reason);
    }

    if (search) {
      list = list.filter(
        (item) =>
          item.id.toLowerCase().includes(search) ||
          item.textSnippet.toLowerCase().includes(search) ||
          item.examFiles.some((f) => f.toLowerCase().includes(search))
      );
    }

    const stats = {
      total: list.length,
      missing_figure: list.filter((i) => i.reason === "missing_figure").length,
      katex_error: list.filter((i) => i.reason === "katex_error").length,
      pending_review: list.filter((i) => i.reason === "pending_review").length,
    };

    return NextResponse.json({
      success: true,
      items: list,
      stats,
    });
  } catch (error: any) {
    console.error("Quarantine API GET Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch quarantine list" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized. Admin required." }, { status: 403 });
    }

    const body = await request.json();
    const { action, questionId, imageUrl, text, explanation, reason } = body;

    let list = loadQuarantinedList();

    if (action === "unquarantine") {
      if (!questionId) {
        return NextResponse.json({ success: false, error: "Missing questionId" }, { status: 400 });
      }

      // Update question in all referenced exam files
      const item = list.find((q) => q.id === questionId);
      const targetFiles = item ? item.examFiles : fs.readdirSync(EXAMS_DIR).filter((f) => f.endsWith(".json"));

      for (const file of targetFiles) {
        const filePath = path.join(EXAMS_DIR, file);
        if (!fs.existsSync(filePath)) continue;

        try {
          const exam = JSON.parse(fs.readFileSync(filePath, "utf8"));
          let changed = false;
          const sections = exam.sections || (exam.questions ? [{ questions: exam.questions }] : []);

          for (const sec of sections) {
            if (!Array.isArray(sec.questions)) continue;
            for (const q of sec.questions) {
              if (q.id === questionId) {
                q.is_quarantined = false;
                delete q.quarantine_reason;
                delete q.quarantine_notes;
                if (imageUrl !== undefined) q.imageUrl = imageUrl;
                if (text !== undefined) q.text = text;
                if (explanation !== undefined) q.explanation = explanation;
                changed = true;
              }
            }
          }

          if (changed) {
            fs.writeFileSync(filePath, JSON.stringify(exam, null, 2), "utf8");
          }
        } catch (err) {
          console.error(`Failed to update exam ${file}:`, err);
        }
      }

      // Update question in question_bank.json
      if (fs.existsSync(QB_PATH)) {
        try {
          const qb = JSON.parse(fs.readFileSync(QB_PATH, "utf8"));
          let qbChanged = false;
          for (const q of qb) {
            if (q.id === questionId) {
              q.is_quarantined = false;
              delete q.quarantine_reason;
              delete q.quarantine_notes;
              if (imageUrl !== undefined) q.imageUrl = imageUrl;
              if (text !== undefined) q.text = text;
              if (explanation !== undefined) q.explanation = explanation;
              qbChanged = true;
            }
          }
          if (qbChanged) {
            fs.writeFileSync(QB_PATH, JSON.stringify(qb, null, 2), "utf8");
          }
        } catch (err) {
          console.error("Failed to update question_bank.json:", err);
        }
      }

      // Remove from quarantine manifest
      list = list.filter((q) => q.id !== questionId);
      saveQuarantinedList(list);

      return NextResponse.json({
        success: true,
        message: `Đã khôi phục thành công câu hỏi ${questionId} trở lại kho đề trực tiếp`,
      });
    }

    if (action === "quarantine") {
      if (!questionId) {
        return NextResponse.json({ success: false, error: "Missing questionId" }, { status: 400 });
      }

      // Mark in source exam files
      const examFiles = fs.readdirSync(EXAMS_DIR).filter((f) => f.endsWith(".json"));
      const matchedFiles: string[] = [];
      let foundSnippet = "";
      let foundSubject = "Toán học";

      for (const file of examFiles) {
        const filePath = path.join(EXAMS_DIR, file);
        try {
          const exam = JSON.parse(fs.readFileSync(filePath, "utf8"));
          let changed = false;
          const sections = exam.sections || (exam.questions ? [{ questions: exam.questions }] : []);

          for (const sec of sections) {
            if (!Array.isArray(sec.questions)) continue;
            for (const q of sec.questions) {
              if (q.id === questionId) {
                q.is_quarantined = true;
                q.quarantine_reason = reason || "manual_review";
                q.quarantine_notes = "Cách ly thủ công từ Admin Studio";
                matchedFiles.push(file);
                foundSnippet = (q.text || "").slice(0, 150);
                foundSubject = q.subject || exam.category || "Toán học";
                changed = true;
              }
            }
          }

          if (changed) {
            fs.writeFileSync(filePath, JSON.stringify(exam, null, 2), "utf8");
          }
        } catch {}
      }

      // Add to manifest
      const existing = list.find((q) => q.id === questionId);
      if (existing) {
        existing.status = "QUARANTINED";
        existing.reason = reason || "manual_review";
      } else {
        list.push({
          id: questionId,
          examFiles: matchedFiles,
          subject: foundSubject,
          reason: reason || "pending_review",
          reasonText: reason === "missing_figure" ? "Thiếu hình vẽ minh họa" : "Chờ thẩm định học thuật",
          textSnippet: foundSnippet,
          optionsCount: 4,
          hasImageUrl: false,
          quarantinedAt: new Date().toISOString(),
          status: "QUARANTINED",
        });
      }
      saveQuarantinedList(list);

      return NextResponse.json({
        success: true,
        message: `Đã đưa câu hỏi ${questionId} vào diện cách ly`,
      });
    }

    return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    console.error("Quarantine API POST Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update quarantine status" },
      { status: 500 }
    );
  }
}
