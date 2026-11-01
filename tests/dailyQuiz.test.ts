import {
  HSA_SCIENCE_SUBJECTS,
  getCalendarDayNumber,
  getScheduledScienceSubject,
  getScienceSubjectWithFallback,
  getDailyQuizQuestions,
  BUILTIN_SCIENCE_FALLBACKS
} from "@/lib/dailyQuizService";
import { preprocessLatex, normalizeMarkdownQuotes } from "@/lib/latexHelper";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${msg}`);
  }
}

async function runTests() {
  console.log("=== 1. DETERMINISTIC DATE ROTATION TESTS ===");
  const baseDate = new Date(2026, 9, 30); // Oct 30, 2026
  const subjectA = getScheduledScienceSubject(baseDate);
  const subjectA_repeat = getScheduledScienceSubject(baseDate);
  console.log("Oct 30, 2026 rotated subject:", subjectA);
  assert(subjectA === subjectA_repeat, "Subject must be identical on repeated calls with the same date");

  const sequence: string[] = [];
  for (let i = 0; i < 5; i++) {
    const d = new Date(2026, 9, 30 + i);
    sequence.push(getScheduledScienceSubject(d));
  }
  console.log("5-day rotation sequence:", sequence.join(" -> "));
  assert(new Set(sequence).size === 5, "5 consecutive days must cycle through all 5 unique HSA Science subjects");

  console.log("\n=== 2. CIRCULAR FALLBACK LOGIC TESTS ===");
  // Test case 2.1: Find a date that schedules 'Vật lí'
  let dateForPhys = new Date(2026, 9, 30);
  for (let i = 0; i < 5; i++) {
    const d = new Date(2026, 9, 30 + i);
    if (getScheduledScienceSubject(d) === "Vật lí") {
      dateForPhys = d;
      break;
    }
  }
  console.log("Date scheduling 'Vật lí':", dateForPhys.toISOString());

  // Bank only has 'Hóa học'
  const mockBankOnlyChem = [
    { subject: "Hóa học", text: "Câu hỏi mẫu môn Hóa học" }
  ];
  const fbResult = getScienceSubjectWithFallback(dateForPhys, mockBankOnlyChem);
  console.log("Fallback when only Chemistry has questions:", fbResult);
  assert(fbResult.scheduledSubject === "Vật lí", "Scheduled subject should be Vật lí");
  assert(fbResult.subject === "Hóa học", "Fallback should resolve to the next available subject (Hóa học)");
  assert(fbResult.fallbackOccurred === true, "fallbackOccurred flag should be true when scheduled subject is absent");

  // Test case 2.2: Bank is completely empty for all subjects
  const emptyBank: Array<{ subject?: string }> = [];
  const fbEmpty = getScienceSubjectWithFallback(dateForPhys, emptyBank);
  console.log("Fallback when bank is completely empty:", fbEmpty);
  assert(fbEmpty.subject === "Vật lí", "When bank is empty, return scheduled subject for builtin fallback");

  console.log("\n=== 3. DAILY QUESTIONS GENERATION TESTS ===");
  const daily = getDailyQuizQuestions(baseDate);
  const tabs = Object.keys(daily);
  console.log("Daily quiz tabs resolved:", tabs);
  assert(tabs.includes("math"), "Must have math tab");
  assert(tabs.includes("lit"), "Must have lit tab");
  assert(tabs.includes("science"), "Must have science tab");
  assert(tabs.includes("eng"), "Must have eng tab");
  console.log("Science daily item:", {
    id: daily.science.id,
    badge: daily.science.badge,
    scienceSubject: daily.science.scienceSubject,
    hasImage: daily.science.hasImage
  });
  assert(daily.science.badge === "Phần 3: Khoa Học", "Badge must strictly follow HSA Part 3 format");
  assert(!!daily.science.scienceSubject, "scienceSubject must be specified");

  console.log("\n=== 4. MARKDOWN QUOTE & EMPHASIS NORMALIZATION TESTS ===");
  // Test italic quote (as seen in user report image)
  const italicQuote = `*"Although renewable energy has seen exponential growth, fossil fuels still account for over 70% of global energy consumption due to existing infrastructure inertia."*`;
  const normItalic = normalizeMarkdownQuotes(italicQuote);
  console.log("Input:", italicQuote);
  console.log("Output:", normItalic);
  assert(normItalic.startsWith("<em>") && normItalic.endsWith("</em>"), "Italic quote must be wrapped in <em>");
  assert(!normItalic.includes("*\""), "Must not leave trailing/leading raw asterisk quotes");

  // Test bold quote with curly quotes
  const boldCurly = `**“Cảnh ngày xuân là một trong những đoạn trích đặc sắc”**`;
  const normBoldCurly = normalizeMarkdownQuotes(boldCurly);
  console.log("Bold curly input:", boldCurly);
  console.log("Bold curly output:", normBoldCurly);
  assert(normBoldCurly.startsWith("<strong>") && normBoldCurly.endsWith("</strong>"), "Bold curly quote must be wrapped in <strong>");

  // Test preservation of LaTeX math formulas
  const mixedLatex = `Định luật Ôm cho toàn mạch: $I = \\frac{\\mathcal{E}}{R + r}$. Chú ý câu trích: *"Cường độ dòng điện tỉ lệ nghịch với điện trở toàn phần"*.`;
  const normMixed = preprocessLatex(mixedLatex);
  console.log("Mixed LaTeX output:", normMixed);
  assert(normMixed.includes("\\mathcal{E}") && normMixed.includes("R + r"), "LaTeX math formula tokens must remain intact");
  assert(normMixed.includes("<em>\"Cường độ dòng điện"), "Quote inside prose must be properly emphasized");

  // Test trailing comma / period inside asterisks
  const punctInQuote = `Câu thơ *"Mùa xuân nho nhỏ",* của Thanh Hải và nhận định **"Bền vững".**`;
  const normPunct = normalizeMarkdownQuotes(punctInQuote);
  console.log("Punctuation inside asterisks output:", normPunct);
  assert(normPunct.includes('<em>"Mùa xuân nho nhỏ",</em>'), "Trailing comma inside asterisk must be preserved in <em>");
  assert(normPunct.includes('<strong>"Bền vững".</strong>'), "Trailing period inside asterisk must be preserved in <strong>");

  // Test triple asterisks (bold + italic)
  const tripleQuote = `Khái niệm ***"quang điện ngoài"*** là gì?`;
  const normTriple = normalizeMarkdownQuotes(tripleQuote);
  console.log("Triple asterisks quote output:", normTriple);
  assert(normTriple.includes('<strong><em>"quang điện ngoài"</em></strong>'), "Triple asterisks must be converted to strong em");

  console.log("\n>>> ALL VERIFICATION SUITE TESTS PASSED 100%! <<<");
}

runTests().catch((err) => {
  console.error("Test Suite Failed:", err);
  process.exit(1);
});
