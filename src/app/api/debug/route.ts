import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  const info: Record<string, any> = {
    deploymentVersion: "v_deploy_d3e5c09e",
    cwd: process.cwd(),
    nodeVersion: process.version,
    platform: process.platform,
    env: {
      NODE_ENV: process.env.NODE_ENV,
      VERCEL: process.env.VERCEL,
      VERCEL_ENV: process.env.VERCEL_ENV,
      VERCEL_REGION: process.env.VERCEL_REGION,
    },
    paths: {},
  };

  const checkDirs = [
    process.cwd(),
    path.join(process.cwd(), "src"),
    path.join(process.cwd(), "src", "data"),
    path.join(process.cwd(), "src", "data", "exams"),
    path.join(process.cwd(), "src", "data", "db"),
  ];

  for (const d of checkDirs) {
    try {
      const exists = fs.existsSync(d);
      info.paths[d] = {
        exists,
        files: exists ? fs.readdirSync(d).slice(0, 10) : null,
      };
    } catch (e: any) {
      info.paths[d] = { error: e.message };
    }
  }

  // Test require/import of examService
  try {
    const { getAllExams } = await import("@/lib/examService");
    const exams = await getAllExams();
    info.examsCount = exams.length;
  } catch (e: any) {
    info.examServiceError = {
      message: e.message,
      stack: e.stack,
    };
  }

  // Test require/import of questionBankService
  try {
    const { questionBank } = await import("@/lib/questionBankService");
    const stats = await questionBank.getStats();
    info.questionBankStats = stats;
  } catch (e: any) {
    info.questionBankError = {
      message: e.message,
      stack: e.stack,
    };
  }

  return NextResponse.json(info);
}
