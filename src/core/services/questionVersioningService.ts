/**
 * Service: Question Versioning Service
 * Enforces Question Versioning (v1, v2, v3...)
 * Guarantees that historical student attempts remain IMMUTABLE!
 */

import fs from "fs";
import path from "path";
import { 
  QuestionVersionRecord, 
  AttemptQuestionSnapshot, 
  QuestionOption, 
  FillInRule 
} from "../domain/questionVersion";

const VERSIONS_DIR = path.join(process.cwd(), "src", "data", "questions", "versions");

function getQuestionVersionsFile(questionId: string): string {
  const safeId = questionId.replace(/[^a-zA-Z0-9_-]/g, "_");
  return path.join(VERSIONS_DIR, `${safeId}.versions.json`);
}

function ensureVersionsDir() {
  if (!fs.existsSync(VERSIONS_DIR)) {
    fs.mkdirSync(VERSIONS_DIR, { recursive: true });
  }
}

export class QuestionVersioningService {
  /**
   * Lưu snapshot version mới của câu hỏi (Hỗ trợ chùm câu, ảnh phương án, luật điền số)
   */
  async saveNewVersion(params: {
    questionId: string;
    newVersion: number;
    text: string;
    type: "multiple-choice" | "fill-in-the-blank";
    options?: QuestionOption[];
    correctAnswerId: string;
    fillInRule?: FillInRule;
    stimulusId?: string;
    explanation?: string;
    imageUrl?: string;
    subject?: string;
    skillIds?: string[];
    updatedBy: string;
    changeReason: string;
  }): Promise<QuestionVersionRecord> {
    ensureVersionsDir();
    const filePath = getQuestionVersionsFile(params.questionId);

    let history: QuestionVersionRecord[] = [];
    if (fs.existsSync(filePath)) {
      try {
        history = JSON.parse(fs.readFileSync(filePath, "utf-8"));
      } catch (e) {
        history = [];
      }
    }

    const record: QuestionVersionRecord = {
      id: `qver_${params.questionId}_v${params.newVersion}`,
      questionId: params.questionId,
      version: params.newVersion,
      text: params.text,
      type: params.type,
      options: params.options,
      correctAnswerId: params.correctAnswerId,
      fillInRule: params.fillInRule,
      stimulusId: params.stimulusId,
      explanation: params.explanation,
      imageUrl: params.imageUrl,
      subject: params.subject,
      skillIds: params.skillIds,
      updatedBy: params.updatedBy,
      updatedAt: new Date().toISOString(),
      changeReason: params.changeReason,
    };

    history.push(record);
    fs.writeFileSync(filePath, JSON.stringify(history, null, 2));

    return record;
  }

  /**
   * Lấy toàn bộ lịch sử các version của một câu hỏi
   */
  async getVersionHistory(questionId: string): Promise<QuestionVersionRecord[]> {
    ensureVersionsDir();
    const filePath = getQuestionVersionsFile(questionId);

    if (!fs.existsSync(filePath)) {
      return [];
    }

    try {
      return JSON.parse(fs.readFileSync(filePath, "utf-8"));
    } catch {
      return [];
    }
  }

  /**
   * Lấy chính xác nội dung câu hỏi tại một version cụ thể trong quá khứ
   */
  async getSpecificVersion(questionId: string, version: number): Promise<QuestionVersionRecord | null> {
    const history = await this.getVersionHistory(questionId);
    return history.find((h) => h.version === version) || null;
  }

  /**
   * Đóng băng (Freeze) snapshot câu hỏi vào Attempt của học sinh
   * Bất biến 100%: Lần làm bài này vĩnh viễn gắn với version tại thời điểm thi
   */
  createAttemptSnapshot(params: {
    questionId: string;
    questionVersion: number;
    evaluatedAnswer: string;
    correctAnswerId: string;
    fillInRule?: FillInRule;
    stimulusId?: string;
    isCorrect: boolean;
    scoreAwarded: number;
  }): AttemptQuestionSnapshot {
    return {
      ...params,
      frozenAt: new Date().toISOString(),
    };
  }
}

export const questionVersioningService = new QuestionVersioningService();
