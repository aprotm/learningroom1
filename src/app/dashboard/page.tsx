import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAllExams } from "@/lib/examService";
import { StudentDashboardView } from "@/components/dashboard/StudentDashboardView";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const dynamic = "force-dynamic";

export default async function StudentDashboardPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/auth/login?from=/dashboard");
  }

  const stats = await db.attempts.getUserStats(session.userId).catch((e: unknown) => {
    console.error("Error in getUserStats:", e);
    return { totalExamsTaken: 0, highestScore: 0, averageScore: 0, totalDurationSeconds: 0 };
  });

  const attempts = await db.attempts.getByUserId(session.userId).catch((e: unknown) => {
    console.error("Error in getByUserId:", e);
    return [];
  });

  const leaderboard = await db.attempts.getLeaderboard(10).catch((e: unknown) => {
    console.error("Error in getLeaderboard:", e);
    return [];
  });

  const availableExams = await getAllExams().catch((e: unknown) => {
    console.error("Error in getAllExams:", e);
    return [];
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col font-sans selection:bg-[#10B981] selection:text-white">
      <Header />
      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-6 flex-1">
        <StudentDashboardView
          session={session}
          stats={stats}
          attempts={attempts}
          leaderboard={leaderboard}
          availableExams={availableExams}
        />
      </main>
      <Footer />
    </div>
  );
}
