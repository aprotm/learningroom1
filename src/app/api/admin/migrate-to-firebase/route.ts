import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { getCurrentSession } from "@/lib/auth";
import { firestore, isFirebaseConfigured } from "@/lib/firebase";
import { Exam } from "@/types/exam";
import { BankQuestion } from "@/types/questionBank";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export async function POST() {
  try {
    // 1. Check Admin Auth
    const session = await getCurrentSession();
    if (session?.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Admin privileges required." },
        { status: 401 }
      );
    }

    const fsDb = firestore;

    // 2. Check if Firebase is configured
    if (!fsDb) {
      return NextResponse.json(
        {
          success: false,
          error: "Chưa cấu hình Firebase Credentials (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY) trong biến môi trường.",
          isFirebaseConfigured: false,
        },
        { status: 400 }
      );
    }

    const DB_DIR = path.join(process.cwd(), "src", "data", "db");
    const EXAMS_DIR = path.join(process.cwd(), "src", "data", "exams");
    const QUESTION_BANK_FILE = path.join(DB_DIR, "question_bank.json");
    const USERS_FILE = path.join(DB_DIR, "users.json");
    const ATTEMPTS_FILE = path.join(DB_DIR, "attempts.json");

    let migratedQuestions = 0;
    let migratedExams = 0;
    let migratedUsers = 0;
    let migratedAttempts = 0;

    // 3. Migrate Question Bank (in batches of 400)
    try {
      const rawQB = await fs.readFile(QUESTION_BANK_FILE, "utf-8");
      const questions: BankQuestion[] = JSON.parse(rawQB);

      const batchSize = 400;
      for (let i = 0; i < questions.length; i += batchSize) {
        const chunk = questions.slice(i, i + batchSize);
        const batch = fsDb.batch();
        chunk.forEach((q) => {
          const docRef = fsDb.collection("questions").doc(q.id);
          batch.set(docRef, q, { merge: true });
        });
        await batch.commit();
        migratedQuestions += chunk.length;
      }
    } catch (e: any) {
      console.warn("Questions migration warning:", e.message);
    }

    // 4. Migrate Exams
    try {
      const files = await fs.readdir(EXAMS_DIR).catch(() => [] as string[]);
      const jsonFiles = files.filter((f) => f.endsWith(".json"));

      const batch = fsDb.batch();
      for (const file of jsonFiles) {
        try {
          const raw = await fs.readFile(path.join(EXAMS_DIR, file), "utf-8");
          const exam: Exam = JSON.parse(raw);
          const docRef = fsDb.collection("exams").doc(exam.id);
          batch.set(docRef, exam, { merge: true });
          migratedExams++;
        } catch {}
      }
      if (migratedExams > 0) {
        await batch.commit();
      }
    } catch (e: any) {
      console.warn("Exams migration warning:", e.message);
    }

    // 5. Migrate Users
    try {
      const rawUsers = await fs.readFile(USERS_FILE, "utf-8");
      const users = JSON.parse(rawUsers);
      const batch = fsDb.batch();
      users.forEach((u: any) => {
        const docRef = fsDb.collection("users").doc(u.id);
        batch.set(docRef, u, { merge: true });
        migratedUsers++;
      });
      if (migratedUsers > 0) {
        await batch.commit();
      }
    } catch (e: any) {
      console.warn("Users migration warning:", e.message);
    }

    // 6. Migrate Attempts
    try {
      const rawAttempts = await fs.readFile(ATTEMPTS_FILE, "utf-8");
      const attempts = JSON.parse(rawAttempts);
      const batch = fsDb.batch();
      attempts.slice(0, 500).forEach((att: any) => {
        const docRef = fsDb.collection("attempts").doc(att.id);
        batch.set(docRef, att, { merge: true });
        migratedAttempts++;
      });
      if (migratedAttempts > 0) {
        await batch.commit();
      }
    } catch (e: any) {
      console.warn("Attempts migration warning:", e.message);
    }

    return NextResponse.json({
      success: true,
      message: "Đã đồng bộ toàn bộ dữ liệu lên Firebase Firestore thành công!",
      stats: {
        questions: migratedQuestions,
        exams: migratedExams,
        users: migratedUsers,
        attempts: migratedAttempts,
      },
      isFirebaseConfigured: true,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Lỗi khi đồng bộ lên Firebase" },
      { status: 500 }
    );
  }
}

export async function GET() {
  const session = await getCurrentSession();
  if (session?.role !== "admin") {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    isFirebaseConfigured: Boolean(firestore),
  });
}
