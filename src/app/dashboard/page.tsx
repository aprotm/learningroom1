import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAllExams } from "@/lib/examService";
import { logout } from "@/actions/auth";
import Link from "next/link";
import { StudentDashboardView } from "@/components/dashboard/StudentDashboardView";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const dynamic = "force-dynamic";

export default async function StudentDashboardPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/auth/login?from=/dashboard");
  }

  // If Admin visits dashboard, redirect to Admin panel
  if (session.role === "admin") {
    redirect("/admin/exams");
  }

  const [stats, attempts, leaderboard, availableExams] = await Promise.all([
    db.attempts.getUserStats(session.userId),
    db.attempts.getByUserId(session.userId),
    db.attempts.getLeaderboard(10),
    getAllExams(),
  ]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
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
