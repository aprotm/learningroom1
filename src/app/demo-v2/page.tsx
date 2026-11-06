import { getAllExams } from "@/lib/examService";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CleanTechHomePage } from "@/components/home/CleanTechHomePage";
import { getCurrentSession } from "@/lib/auth";
import { getDailyQuizQuestions } from "@/lib/dailyQuizService";
import type { ExamSummary } from "@/types/exam";

export const revalidate = 0; // Dynamic for real-time demo preview

export default async function DemoV2Page() {
  const session = await getCurrentSession();
  let publishedExams: ExamSummary[] = [];
  try {
    const exams = await getAllExams();
    publishedExams = exams.filter(
      (e) => e.isPublished && !e.id.match(/-(?:en|soc|sci|sprint|random)-\d{4}$/) && !e.id.startsWith("drill_")
    );
  } catch (err) {
    console.error("Failed to load exams on DemoV2Page:", err);
    publishedExams = [];
  }

  // Deterministic daily questions for all 4 HSA tabs: Toán, Ngữ văn, Khoa học, Tiếng Anh
  let dailyQuestions;
  try {
    dailyQuestions = getDailyQuizQuestions(new Date());
  } catch (err) {
    console.error("Failed to generate daily questions on DemoV2Page:", err);
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] math-grid-paper flex flex-col font-sans selection:bg-[#1D4ED8] selection:text-white">
      {/* Global Header Navigation with Session & User Dropdown */}
      <Header />

      {/* Main Experience: Upgraded Clean Tech Studio HomePage */}
      <div className="flex-1">
        <CleanTechHomePage 
          initialExams={publishedExams} 
          session={session}
          dailyQuestions={dailyQuestions}
        />
      </div>

      {/* Official Footer */}
      <Footer />
    </div>
  );
}
