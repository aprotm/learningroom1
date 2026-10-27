import { getAllExams } from "@/lib/examService";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PrecisionExamView } from "@/app/draft-precision/PrecisionExamView";
import { getCurrentSession } from "@/lib/auth";

export const revalidate = 60;

export default async function HomePage() {
  const session = await getCurrentSession();
  let publishedExams: any[] = [];
  try {
    const exams = await getAllExams();
    publishedExams = exams.filter(
      (e) => e.isPublished && !e.id.match(/-(?:en|soc|sci|sprint|random)-\d{4}$/) && !e.id.startsWith("drill_")
    );
  } catch (err) {
    console.error("Failed to load exams on HomePage:", err);
    publishedExams = [];
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] math-grid-paper flex flex-col font-sans selection:bg-[#1D4ED8] selection:text-white">
      {/* Global Header Navigation with Session & User Dropdown */}
      <Header />

      {/* Main Experience: Narrative Architecture & Smart Exam Catalog */}
      <div className="flex-1">
        <PrecisionExamView 
          initialExams={publishedExams} 
          showHeader={false} 
          showFooter={false} 
          session={session}
        />
      </div>

      {/* Official Footer */}
      <Footer />
    </div>
  );
}
