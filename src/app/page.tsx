import { getAllExams } from "@/lib/examService";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PrecisionExamView } from "@/app/draft-precision/PrecisionExamView";

export const revalidate = 60;

export default async function HomePage() {
  const exams = await getAllExams();
  const publishedExams = exams.filter((e) => e.isPublished);

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col font-sans selection:bg-[#005fff] selection:text-white">
      {/* Global Header Navigation with Session & User Dropdown */}
      <Header />

      {/* Main Experience: Narrative Architecture & Smart Exam Catalog */}
      <div className="flex-1">
        <PrecisionExamView 
          initialExams={publishedExams} 
          showHeader={false} 
          showFooter={false} 
        />
      </div>

      {/* Official Footer */}
      <Footer />
    </div>
  );
}
