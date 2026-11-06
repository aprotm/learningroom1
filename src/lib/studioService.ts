import { healUnclosedDelimiters } from "./latexHelper";
import fs from "fs";
import path from "path";
import { getTursoClient, isTursoActive, initTursoSchema } from "./turso";

export interface StudioQuestion {
  id: string;
  num_id: number;
  book: string;
  subject: string;
  status: "Ready_For_Web" | "Needs_Solution_Processing" | "Flagged_Review";
  category?: string;
  category_name?: string;
  subcategory?: string;
  subcategory_title?: string;
  passage?: string | null;
  group_id?: string;
  group_range?: string;
  question: string;
  type: string;
  options: string[];
  answer: string;
  solution: string;
  images: string[];
  solution_images: string[];
  existing_answer_hint?: string | null;
  is_flagged: boolean;
  created_at: string;
  updated_at: string;
}

export interface StudioSummary {
  total: number;
  ready: number;
  needs_text: number;
  needs_img: number;
  flagged: number;
  subjects: Record<
    string,
    { total: number; ready: number; needs_text: number; needs_img: number; flagged: number }
  >;
  categories: Record<
    string,
    Record<
      string,
      {
        name: string;
        total: number;
        ready: number;
        subcategories: Record<string, { title: string; total: number; ready: number }>;
      }
    >
  >;
}

export interface StudioBatchItem {
  idx: number;
  batch_type: "text" | "image";
  first_id: string;
  last_id: string;
  count: number;
  subject: string;
  book: string;
  solved: number;
  total: number;
  flagged: number;
  isDone: boolean;
  isPartial: boolean;
  prompt_full: string;
  prompt_half1: string;
  prompt_half2: string;
  questions: Array<{
    id: string;
    type: string;
    question: string;
    options?: string[];
    passage?: string;
    hint_answer?: string;
    _images?: string[];
  }>;
}

const FALLBACK_JSON_PATH = path.join(process.cwd(), "src", "data", "db", "studio_questions.json");
let cachedFallbackData: any[] | null = null;

function getFallbackData(): any[] {
  if (cachedFallbackData && cachedFallbackData.length > 0) return cachedFallbackData;
  try {
    if (fs.existsSync(FALLBACK_JSON_PATH)) {
      cachedFallbackData = JSON.parse(fs.readFileSync(FALLBACK_JSON_PATH, "utf8"));
      return cachedFallbackData || [];
    }
  } catch (err) {
    console.error("Failed to load studio_questions.json fallback:", err);
  }
  return [];
}

function parseJsonSafe<T>(str: any, fallback: T): T {
  if (typeof str !== "string") return str || fallback;
  try {
    return JSON.parse(str) as T;
  } catch {
    return fallback;
  }
}

function buildCopyPrompt(chunkQs: any[], label: string, isDinhTinh: boolean): string {
  const idsList = chunkQs.map((q) => q.id);
  const compactItems = chunkQs.map((q) => {
    const item: any = {
      id: q.id,
      type: q.type || "trắc nghiệm",
    };
    if (q.subcategory_title) item.context = q.subcategory_title;
    if (q.passage) item.passage = q.passage;
    item.question = q.question;
    if (q.options && q.options.length) item.options = q.options;
    if (q.hint_answer || q.answer) item.hint_answer = q.hint_answer || q.answer;
    if (q._images && q._images.length) item._images = q._images;
    return item;
  });

  const header = isDinhTinh
    ? `Bạn là Chuyên gia Giải đề thi Đánh giá năng lực ĐHQGHN (HSA) phần Tư duy Định tính (Ngôn ngữ - Văn học) của hệ thống HSARoom.
Hãy giải chính xác 100% và viết lời giải sư phạm cho ${chunkQs.length} câu hỏi dưới đây (${label}).
Danh sách ID bắt buộc phải có đủ (${idsList.length} câu): ${idsList.join(", ")}

YÊU CẦU ĐỊNH DẠNG ĐẦU RA (BẮT BUỘC):
1. Chỉ trả về duy nhất 1 mảng JSON hợp lệ theo mẫu:
[
  {
    "id": "BDTKxxxx",
    "answer": "A (hoặc B/C/D)",
    "solution": "**Phương pháp:**\\n- Nêu căn cứ ngữ pháp / thể loại / phương thức biểu đạt / ngữ cảnh...\\n\\n**Lời giải chi tiết:**\\n- Phân tích chi tiết và đối chiếu từng phương án:\\n+ A sai vì ...\\n+ B đúng vì ...\\n\\n**Kết luận:**\\nChọn đáp án B."
  }
]
2. Tuân thủ chuẩn 3 bước: **Phương pháp:**, **Lời giải chi tiết:**, **Kết luận:**.
3. Không viết ríu rít. Mỗi ý phân tích phải xuống dòng (\\n) rõ ràng.

DỮ LIỆU CÂU HỎI CẦN GIẢI:
`
    : `Bạn là Chuyên gia Giải đề thi Đánh giá năng lực ĐHQGHN (HSA) phần Tư duy Định lượng (Toán học & Xử lí số liệu) của hệ thống HSARoom.
Hãy giải đầy đủ ${chunkQs.length} câu hỏi trong danh sách dưới đây (${label}).
Danh sách ID bắt buộc phải có đủ (${idsList.length} câu): ${idsList.join(", ")}

YÊU CẦU ĐỊNH DẠNG ĐẦU RA (BẮT BUỘC):
1. Chỉ trả về duy nhất 1 mảng JSON hợp lệ theo mẫu:
[
  {
    "id": "BEMPKxxxx",
    "answer": "A (hoặc B/C/D với trắc nghiệm; hoặc con số như 19, -2.5 với câu điền khuyết)",
    "solution": "**Phương pháp:**\\n- Nêu dạng toán và phương pháp giải.\\n\\n**Lời giải chi tiết:**\\n- Bước 1: ...\\n$$\\n...\\n$$\\n- Bước 2: ...\\n\\n**Kết luận:**\\nChọn đáp án A."
  }
]
2. Không viết ríu rít nhiều phép suy ra (=>, <=>) trên cùng 1 dòng. Mỗi bước biến đổi phải xuống dòng (\\n).
3. Mọi công thức Toán học phải bọc trong $...$ hoặc $$...$$. Trong chuỗi JSON dùng 2 dấu gạch chéo (\\\\frac, \\\\sqrt, \\\\pi).

DỮ LIỆU CÂU HỎI CẦN GIẢI:
`;

  return header + JSON.stringify(compactItems, null, 2);
}

function processQuestionsInMemory(allRows: any[], params: any) {
  const page = Math.max(1, params.page || 1);
  const limit = Math.max(10, Math.min(params.limit || 50, 100));

  let totalCount = 0;
  let readyCount = 0;
  let needsTextCount = 0;
  let needsImgCount = 0;
  let flaggedCount = 0;

  const subjectsSummary: Record<string, { total: number; ready: number; needs_text: number; needs_img: number; flagged: number }> = {
    Tu_Duy_Dinh_Luong: { total: 0, ready: 0, needs_text: 0, needs_img: 0, flagged: 0 },
    Tu_Duy_Dinh_Tinh: { total: 0, ready: 0, needs_text: 0, needs_img: 0, flagged: 0 },
  };
  const categoriesSummary: Record<string, Record<string, any>> = {};

  for (const r of allRows) {
    const subj = String(r.subject || "Tu_Duy_Dinh_Luong");
    const st = String(r.status || "Needs_Solution_Processing");
    const isFl = Boolean(r.is_flagged) || st === "Flagged_Review";
    const imgs = parseJsonSafe<string[]>(r.images, []);
    const hasImg = imgs.length > 0;
    const isRdy = st === "Ready_For_Web" && !isFl;

    totalCount++;
    if (isFl) flaggedCount++;
    else if (isRdy) readyCount++;
    else if (hasImg) needsImgCount++;
    else needsTextCount++;

    if (!subjectsSummary[subj]) {
      subjectsSummary[subj] = { total: 0, ready: 0, needs_text: 0, needs_img: 0, flagged: 0 };
    }
    subjectsSummary[subj].total++;
    if (isFl) subjectsSummary[subj].flagged++;
    else if (isRdy) subjectsSummary[subj].ready++;
    else if (hasImg) subjectsSummary[subj].needs_img++;
    else subjectsSummary[subj].needs_text++;

    const cat = String(r.category || "Khac");
    const catName = String(r.category_name || cat);
    const subcat = String(r.subcategory || "");
    const subcatTitle = String(r.subcategory_title || subcat);

    if (!categoriesSummary[subj]) categoriesSummary[subj] = {};
    if (!categoriesSummary[subj][cat]) {
      categoriesSummary[subj][cat] = {
        name: catName,
        subcategories: {},
        total: 0,
        ready: 0,
      };
    }
    categoriesSummary[subj][cat].total++;
    if (isRdy) categoriesSummary[subj][cat].ready++;

    if (subcat) {
      if (!categoriesSummary[subj][cat].subcategories[subcat]) {
        categoriesSummary[subj][cat].subcategories[subcat] = {
          title: subcatTitle,
          total: 0,
          ready: 0,
        };
      }
      categoriesSummary[subj][cat].subcategories[subcat].total++;
      if (isRdy) categoriesSummary[subj][cat].subcategories[subcat].ready++;
    }
  }

  // Filtering
  let filtered = allRows.filter((r) => {
    if (params.book && r.book !== params.book) return false;
    if (params.subject && params.subject !== "all" && r.subject !== params.subject) return false;
    if (params.category && r.category !== params.category) return false;
    if (params.subcategory && r.subcategory !== params.subcategory) return false;

    const isFl = Boolean(r.is_flagged) || r.status === "Flagged_Review";
    const isRdy = r.status === "Ready_For_Web" && !isFl;
    const imgs = parseJsonSafe<string[]>(r.images, []);
    const hasImg = imgs.length > 0;

    if (params.status && params.status !== "all") {
      if (params.status === "Flagged_Review") {
        if (!isFl) return false;
      } else if (params.status === "Ready_For_Web") {
        if (!isRdy) return false;
      } else if (params.status === "needs_text") {
        if (isFl || isRdy || hasImg) return false;
      } else if (params.status === "needs_img") {
        if (isFl || isRdy || !hasImg) return false;
      } else {
        if (r.status !== params.status) return false;
      }
    }

    if (params.search) {
      const qkw = params.search.trim().toLowerCase();
      const inId = String(r.id || "").toLowerCase().includes(qkw);
      const inQ = String(r.question || "").toLowerCase().includes(qkw);
      const inA = String(r.answer || "").toLowerCase().includes(qkw);
      if (!inId && !inQ && !inA) return false;
    }

    return true;
  });

  filtered.sort((a, b) => {
    if (a.subject !== b.subject) return String(a.subject).localeCompare(String(b.subject));
    return Number(a.num_id || 999999) - Number(b.num_id || 999999);
  });

  const totalFiltered = filtered.length;
  const offset = (page - 1) * limit;
  const paged = filtered.slice(offset, offset + limit);

  const questions: StudioQuestion[] = paged.map((r) => {
    const raw = parseJsonSafe<any>(r.raw_data, {});
    return {
      id: String(r.id),
      num_id: Number(r.num_id || 999999),
      book: String(r.book),
      subject: String(r.subject),
      status: r.status as any,
      category: r.category ? String(r.category) : undefined,
      category_name: r.category_name ? String(r.category_name) : undefined,
      subcategory: r.subcategory ? String(r.subcategory) : undefined,
      subcategory_title: r.subcategory_title ? String(r.subcategory_title) : undefined,
      passage: r.passage ? String(r.passage) : null,
      group_id: raw.group_id || undefined,
      group_range: raw.group_range || undefined,
      question: String(r.question || ""),
      type: String(r.type || "trắc nghiệm"),
      options: parseJsonSafe<string[]>(r.options, []),
      answer: String(r.answer || ""),
      solution: String(r.solution || ""),
      images: parseJsonSafe<string[]>(r.images, []),
      solution_images: parseJsonSafe<string[]>(r.solution_images, []),
      existing_answer_hint: r.existing_answer_hint ? String(r.existing_answer_hint) : null,
      is_flagged: Boolean(r.is_flagged) || r.status === "Flagged_Review",
      created_at: String(r.created_at || ""),
      updated_at: String(r.updated_at || ""),
    };
  });

  return {
    summary: {
      total: totalCount,
      ready: readyCount,
      needs_text: needsTextCount,
      needs_img: needsImgCount,
      flagged: flaggedCount,
      subjects: subjectsSummary,
      categories: categoriesSummary,
    },
    questions,
    totalQuestions: totalFiltered,
    totalPages: Math.max(1, Math.ceil(totalFiltered / limit)),
    currentPage: page,
  };
}

export async function getStudioQuestions(params: {
  book?: string;
  subject?: string;
  status?: string;
  category?: string;
  subcategory?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<{
  summary: StudioSummary;
  questions: StudioQuestion[];
  totalQuestions: number;
  totalPages: number;
  currentPage: number;
}> {
  // 1. Try querying Turso Cloud first
  try {
    const client = getTursoClient();
    if (client && isTursoActive()) {
      await initTursoSchema(client);

      const page = Math.max(1, params.page || 1);
      const limit = Math.max(10, Math.min(params.limit || 50, 100));
      const offset = (page - 1) * limit;

      const summaryRows = await client.execute(`
        SELECT 
          subject,
          status,
          category,
          category_name,
          subcategory,
          subcategory_title,
          images,
          is_flagged
        FROM studio_questions
        WHERE book = COALESCE(?, book)
      `, [params.book || null]);

      let totalCount = 0;
      let readyCount = 0;
      let needsTextCount = 0;
      let needsImgCount = 0;
      let flaggedCount = 0;

      const subjectsSummary: Record<string, { total: number; ready: number; needs_text: number; needs_img: number; flagged: number }> = {
        Tu_Duy_Dinh_Luong: { total: 0, ready: 0, needs_text: 0, needs_img: 0, flagged: 0 },
        Tu_Duy_Dinh_Tinh: { total: 0, ready: 0, needs_text: 0, needs_img: 0, flagged: 0 },
      };
      const categoriesSummary: Record<string, Record<string, any>> = {};

      for (const row of summaryRows.rows) {
        const subj = String(row.subject || "Tu_Duy_Dinh_Luong");
        const st = String(row.status || "Needs_Solution_Processing");
        const isFl = Boolean(row.is_flagged) || st === "Flagged_Review";
        const imgs = parseJsonSafe<string[]>(row.images, []);
        const hasImg = imgs.length > 0;
        const isRdy = st === "Ready_For_Web" && !isFl;

        totalCount++;
        if (isFl) flaggedCount++;
        else if (isRdy) readyCount++;
        else if (hasImg) needsImgCount++;
        else needsTextCount++;

        if (!subjectsSummary[subj]) {
          subjectsSummary[subj] = { total: 0, ready: 0, needs_text: 0, needs_img: 0, flagged: 0 };
        }
        subjectsSummary[subj].total++;
        if (isFl) subjectsSummary[subj].flagged++;
        else if (isRdy) subjectsSummary[subj].ready++;
        else if (hasImg) subjectsSummary[subj].needs_img++;
        else subjectsSummary[subj].needs_text++;

        const cat = String(row.category || "Khac");
        const catName = String(row.category_name || cat);
        const subcat = String(row.subcategory || "");
        const subcatTitle = String(row.subcategory_title || subcat);

        if (!categoriesSummary[subj]) categoriesSummary[subj] = {};
        if (!categoriesSummary[subj][cat]) {
          categoriesSummary[subj][cat] = {
            name: catName,
            subcategories: {},
            total: 0,
            ready: 0,
          };
        }
        categoriesSummary[subj][cat].total++;
        if (isRdy) categoriesSummary[subj][cat].ready++;

        if (subcat) {
          if (!categoriesSummary[subj][cat].subcategories[subcat]) {
            categoriesSummary[subj][cat].subcategories[subcat] = {
              title: subcatTitle,
              total: 0,
              ready: 0,
            };
          }
          categoriesSummary[subj][cat].subcategories[subcat].total++;
          if (isRdy) {
            categoriesSummary[subj][cat].subcategories[subcat].ready =
              (categoriesSummary[subj][cat].subcategories[subcat].ready || 0) + 1;
          }
        }
      }

      const conditions: string[] = [];
      const args: any[] = [];

      if (params.book) {
        conditions.push("book = ?");
        args.push(params.book);
      }
      if (params.subject && params.subject !== "all") {
        conditions.push("subject = ?");
        args.push(params.subject);
      }
      if (params.status && params.status !== "all") {
        if (params.status === "Flagged_Review") {
          conditions.push("(status = 'Flagged_Review' OR is_flagged = 1)");
        } else if (params.status === "Ready_For_Web") {
          conditions.push("(status = 'Ready_For_Web' AND is_flagged = 0)");
        } else if (params.status === "needs_text") {
          conditions.push("(status = 'Needs_Solution_Processing' AND is_flagged = 0 AND (images = '[]' OR images IS NULL))");
        } else if (params.status === "needs_img") {
          conditions.push("(status = 'Needs_Solution_Processing' AND is_flagged = 0 AND images != '[]' AND images IS NOT NULL)");
        } else {
          conditions.push("status = ?");
          args.push(params.status);
        }
      }
      if (params.category) {
        conditions.push("category = ?");
        args.push(params.category);
      }
      if (params.subcategory) {
        conditions.push("subcategory = ?");
        args.push(params.subcategory);
      }
      if (params.search) {
        conditions.push("(id LIKE ? OR question LIKE ? OR answer LIKE ?)");
        const kw = `%${params.search.trim()}%`;
        args.push(kw, kw, kw);
      }

      const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

      const countRes = await client.execute({
        sql: `SELECT COUNT(*) as filtered_total FROM studio_questions ${whereClause}`,
        args,
      });
      const filteredTotal = Number(countRes.rows[0]?.filtered_total || 0);

      const listRes = await client.execute({
        sql: `
          SELECT * FROM studio_questions 
          ${whereClause}
          ORDER BY subject ASC, num_id ASC
          LIMIT ? OFFSET ?
        `,
        args: [...args, limit, offset],
      });

      const questions: StudioQuestion[] = listRes.rows.map((r: any) => {
        const raw = parseJsonSafe<any>(r.raw_data, {});
        return {
          id: String(r.id),
          num_id: Number(r.num_id || 999999),
          book: String(r.book),
          subject: String(r.subject),
          status: r.status as any,
          category: r.category ? String(r.category) : undefined,
          category_name: r.category_name ? String(r.category_name) : undefined,
          subcategory: r.subcategory ? String(r.subcategory) : undefined,
          subcategory_title: r.subcategory_title ? String(r.subcategory_title) : undefined,
          passage: r.passage ? String(r.passage) : null,
          group_id: raw.group_id || undefined,
          group_range: raw.group_range || undefined,
          question: String(r.question || ""),
          type: String(r.type || "trắc nghiệm"),
          options: parseJsonSafe<string[]>(r.options, []),
          answer: String(r.answer || ""),
          solution: String(r.solution || ""),
          images: parseJsonSafe<string[]>(r.images, []),
          solution_images: parseJsonSafe<string[]>(r.solution_images, []),
          existing_answer_hint: r.existing_answer_hint ? String(r.existing_answer_hint) : null,
          is_flagged: Boolean(r.is_flagged) || r.status === "Flagged_Review",
          created_at: String(r.created_at || ""),
          updated_at: String(r.updated_at || ""),
        };
      });

      return {
        summary: {
          total: totalCount,
          ready: readyCount,
          needs_text: needsTextCount,
          needs_img: needsImgCount,
          flagged: flaggedCount,
          subjects: subjectsSummary,
          categories: categoriesSummary,
        },
        questions,
        totalQuestions: filteredTotal,
        totalPages: Math.max(1, Math.ceil(filteredTotal / limit)),
        currentPage: page,
      };
    }
  } catch (tursoErr) {
    console.warn("Turso error in getStudioQuestions, using bundled JSON fallback:", tursoErr);
  }

  // 2. Safe Fallback to bundled JSON data
  const fallback = getFallbackData();
  return processQuestionsInMemory(fallback, params);
}

export async function updateStudioQuestion(
  id: string,
  patch: {
    question?: string;
    options?: string[];
    answer?: string;
    solution?: string;
    is_flagged?: boolean;
    group_id?: string;
    group_range?: string;
    passage?: string;
  }
): Promise<{ success: boolean; question: StudioQuestion }> {
  const client = getTursoClient();
  const now = new Date().toISOString();

  let current: any = null;
  if (client && isTursoActive()) {
    try {
      const existingRes = await client.execute({
        sql: `SELECT * FROM studio_questions WHERE id = ? LIMIT 1`,
        args: [id],
      });
      if (existingRes.rows.length > 0) {
        current = existingRes.rows[0];
      }
    } catch (err) {
      console.warn("Turso fetch error in update:", err);
    }
  }

  if (!current) {
    const fallback = getFallbackData();
    current = fallback.find((r) => r.id === id);
  }

  if (!current) {
    throw new Error(`Question ${id} not found.`);
  }

  const rawData = parseJsonSafe<any>(current.raw_data, {});
  const newQuestion = patch.question !== undefined ? patch.question : String(current.question || "");
  const newOptions = patch.options !== undefined ? patch.options : parseJsonSafe<string[]>(current.options, []);
  const newAnswer = patch.answer !== undefined ? patch.answer.trim() : String(current.answer || "").trim();
  const newSolution = patch.solution !== undefined ? patch.solution.trim() : String(current.solution || "").trim();
  const isFlagged = patch.is_flagged !== undefined ? Boolean(patch.is_flagged) : Boolean(current.is_flagged);

  if (patch.group_id !== undefined) rawData.group_id = patch.group_id;
  if (patch.group_range !== undefined) rawData.group_range = patch.group_range;
  const newPassage = patch.passage !== undefined ? patch.passage : (current.passage ? String(current.passage) : null);

  let newStatus: string = "Needs_Solution_Processing";
  if (isFlagged) {
    newStatus = "Flagged_Review";
  } else if (newAnswer.length > 0 && newSolution.length > 10) {
    newStatus = "Ready_For_Web";
  } else {
    newStatus = "Needs_Solution_Processing";
  }

  if (client && isTursoActive()) {
    try {
      await client.execute({
        sql: `
          UPDATE studio_questions SET
            question = ?,
            options = ?,
            answer = ?,
            solution = ?,
            passage = ?,
            status = ?,
            is_flagged = ?,
            raw_data = ?,
            updated_at = ?
          WHERE id = ?
        `,
        args: [
          newQuestion,
          JSON.stringify(newOptions),
          newAnswer,
          newSolution,
          newPassage,
          newStatus,
          isFlagged ? 1 : 0,
          JSON.stringify(rawData),
          now,
          id,
        ],
      });
    } catch (err) {
      console.warn("Turso execute update failed:", err);
    }
  }

  // Also update in-memory fallback cache
  if (cachedFallbackData) {
    const target = cachedFallbackData.find((r) => r.id === id);
    if (target) {
      target.question = newQuestion;
      target.options = JSON.stringify(newOptions);
      target.answer = newAnswer;
      target.solution = newSolution;
      target.passage = newPassage;
      target.status = newStatus;
      target.is_flagged = isFlagged ? 1 : 0;
      target.updated_at = now;
    }
  }

  return {
    success: true,
    question: {
      id,
      num_id: Number(current.num_id || 999999),
      book: String(current.book),
      subject: String(current.subject),
      status: newStatus as any,
      category: current.category ? String(current.category) : undefined,
      category_name: current.category_name ? String(current.category_name) : undefined,
      subcategory: current.subcategory ? String(current.subcategory) : undefined,
      subcategory_title: current.subcategory_title ? String(current.subcategory_title) : undefined,
      passage: newPassage,
      group_id: rawData.group_id,
      group_range: rawData.group_range,
      question: newQuestion,
      type: String(current.type || "trắc nghiệm"),
      options: newOptions,
      answer: newAnswer,
      solution: newSolution,
      images: parseJsonSafe<string[]>(current.images, []),
      solution_images: parseJsonSafe<string[]>(current.solution_images, []),
      existing_answer_hint: current.existing_answer_hint ? String(current.existing_answer_hint) : null,
      is_flagged: isFlagged,
      created_at: String(current.created_at || now),
      updated_at: now,
    },
  };
}

export async function importAiBatch(rawJsonString: string): Promise<{
  success: boolean;
  totalParsed: number;
  updatedCount: number;
  updatedIds: string[];
  skippedIds: string[];
}> {
  let cleaned = (rawJsonString || "").trim();
  const mFence = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (mFence) cleaned = mFence[1].trim();
  else {
    const mArr = cleaned.match(/(\[\s*\{[\s\S]*\}\s*\])/);
    if (mArr) cleaned = mArr[1].trim();
  }

  const parsed = JSON.parse(cleaned);
  const arr = Array.isArray(parsed) ? parsed : parsed.questions || [parsed];

  const now = new Date().toISOString();
  const updatedIds: string[] = [];
  const skippedIds: string[] = [];
  const updateStatements: any[] = [];

  for (const item of arr) {
    const rawId = item.id || item["id "] || item.ID;
    if (!rawId) continue;
    const id = String(rawId).trim();

    const ans = String(item.answer || item.dap_an || "").trim();
    let sol = String(item.solution || item.loi_giai || "").trim();

    if (!ans && !sol) {
      skippedIds.push(id);
      continue;
    }

    sol = sol.replace(/\\n/g, "\n");
    sol = healUnclosedDelimiters(sol);
    sol = sol.replace(/<\s*(\/)?\s*(u|b|i|strong|em|mark)\s*>/gi, "<$1$2>");
    sol = sol.replace(/!\[([^\]]*)\]\(Images\/([^)]+)\)/g, "![$1](/Images/$2)");
    const newStatus = ans.length > 0 && sol.length > 10 ? "Ready_For_Web" : "Needs_Solution_Processing";

    updateStatements.push({
      sql: `
        UPDATE studio_questions SET
          answer = CASE WHEN ? != '' THEN ? ELSE answer END,
          solution = CASE WHEN ? != '' THEN ? ELSE solution END,
          status = CASE WHEN is_flagged = 1 THEN 'Flagged_Review' ELSE ? END,
          updated_at = ?
        WHERE id = ?
      `,
      args: [ans, ans, sol, sol, newStatus, now, id],
    });
    updatedIds.push(id);

    // Update in-memory fallback
    if (cachedFallbackData) {
      const target = cachedFallbackData.find((r) => r.id === id);
      if (target) {
        if (ans) target.answer = ans;
        if (sol) target.solution = sol;
        if (!target.is_flagged) target.status = newStatus;
        target.updated_at = now;
      }
    }
  }

  const client = getTursoClient();
  if (client && isTursoActive() && updateStatements.length > 0) {
    try {
      const CHUNK_SIZE = 40;
      for (let i = 0; i < updateStatements.length; i += CHUNK_SIZE) {
        const chunk = updateStatements.slice(i, i + CHUNK_SIZE);
        await client.batch(chunk, "write");
      }
    } catch (err) {
      console.warn("Turso batch update failed:", err);
    }
  }

  return {
    success: true,
    totalParsed: arr.length,
    updatedCount: updatedIds.length,
    updatedIds,
    skippedIds,
  };
}

export async function getStudioBatches(subject: string = "all"): Promise<{
  text_batches: StudioBatchItem[];
  image_batches: StudioBatchItem[];
}> {
  let rows: any[] = [];
  try {
    const client = getTursoClient();
    if (client && isTursoActive()) {
      const hasSubject = Boolean(subject && subject !== "all");
      const cond = hasSubject ? `WHERE subject = ?` : "";
      const args = hasSubject ? [subject] : [];
      const res = await client.execute({
        sql: `
        SELECT id, num_id, subject, book, status, type, question, options, passage, answer, solution, images, existing_answer_hint, is_flagged
        FROM studio_questions
        ${cond}
        ORDER BY subject ASC, num_id ASC
      `,
        args,
      });
      rows = res.rows as any[];
    }
  } catch (tursoErr) {
    console.warn("Turso error in getStudioBatches, using fallback:", tursoErr);
  }

  if (rows.length === 0) {
    const fallback = getFallbackData();
    rows = subject && subject !== "all" ? fallback.filter((r) => r.subject === subject) : fallback;
  }

  const textQs: any[] = [];
  const imgQs: any[] = [];

  for (const r of rows) {
    const imgs = parseJsonSafe<string[]>(r.images, []);
    const item = {
      id: String(r.id),
      num_id: Number(r.num_id),
      subject: String(r.subject),
      book: String(r.book),
      status: String(r.status),
      type: String(r.type || "trắc nghiệm"),
      question: String(r.question || ""),
      options: parseJsonSafe<string[]>(r.options, []),
      passage: r.passage ? String(r.passage) : undefined,
      answer: String(r.answer || ""),
      solution: String(r.solution || ""),
      _images: imgs,
      hint_answer: r.existing_answer_hint ? String(r.existing_answer_hint) : undefined,
      is_flagged: Boolean(r.is_flagged),
    };

    if (imgs.length > 0) {
      imgQs.push(item);
    } else {
      textQs.push(item);
    }
  }

  function chunkIntoBatches(list: any[], batchType: "text" | "image", batchSize = 50): StudioBatchItem[] {
    const batches: StudioBatchItem[] = [];
    for (let i = 0; i < list.length; i += batchSize) {
      const chunk = list.slice(i, i + batchSize);
      const isDT = chunk.some((q) => q.subject === "Tu_Duy_Dinh_Tinh" || q.id.startsWith("BDTK"));
      const firstId = chunk[0].id;
      const lastId = chunk[chunk.length - 1].id;
      const label = `Lô #${batches.length + 1}: ${firstId} ➔ ${lastId}`;

      const half = Math.ceil(chunk.length / 2);
      const chunk1 = chunk.slice(0, half);
      const chunk2 = chunk.slice(half);

      const solved = chunk.filter((q) => q.status === "Ready_For_Web" || (q.answer && q.solution && q.solution.length > 10)).length;
      const flagged = chunk.filter((q) => q.status === "Flagged_Review" || q.is_flagged).length;

      batches.push({
        idx: batches.length,
        batch_type: batchType,
        first_id: firstId,
        last_id: lastId,
        count: chunk.length,
        subject: chunk[0].subject,
        book: chunk[0].book,
        solved,
        total: chunk.length,
        flagged,
        isDone: solved === chunk.length && chunk.length > 0,
        isPartial: solved > 0 && solved < chunk.length,
        prompt_full: buildCopyPrompt(chunk, label, isDT),
        prompt_half1: buildCopyPrompt(chunk1, `${label} (Nửa đầu ${chunk1.length} câu)`, isDT),
        prompt_half2: buildCopyPrompt(chunk2, `${label} (Nửa sau ${chunk2.length} câu)`, isDT),
        questions: chunk,
      });
    }
    return batches;
  }

  return {
    text_batches: chunkIntoBatches(textQs, "text", 50),
    image_batches: chunkIntoBatches(imgQs, "image", 25),
  };
}
